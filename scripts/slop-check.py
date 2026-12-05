#!/usr/bin/env python3
"""Un-slop lint for scripts, captions and on-screen text. Stdlib only.

Fails (exit 1) on any `error` rule, so run it before making the voice:

  python3 scripts/slop-check.py src/videos/<slug>/script-segments.json --seconds 45
  python3 scripts/slop-check.py projects/<slug>/hooks.md projects/<slug>/caption.md
  python3 scripts/slop-check.py script.json --rules brands/make-believe-media.rules.json

Inputs
  *.json  script-segments.json: a list of beats; each beat a list of strings or of
          {"text", "speed"?, "gap"?, "voice"?, "fx"?, "slop_ok"?: [phrases]} objects.
          A top-level {"slop_ok": [...], "beats": [...]} wrapper is accepted too.
  other   plain text or Markdown. Lines inside ``` fences and <!-- comments --> are skipped,
          except `<!-- slop-ok: phrase one | phrase two -->`, which allows those phrases.

A deliberate cliche (the parody target, e.g. "And the reason will shock you.") is allowed
by listing it in slop_ok / slop-ok or with --allow "phrase". Say why in the script notes.

Also checked
  - em/en dashes in spoken text (TTS reads them as odd pauses; they are a top AI tell)
  - more than 2 "X, Y, and Z" triads in one script
  - one spoken segment over 22 words (no breath, captions overflow)
  - total words vs --seconds at --wps words per second of video (default 2.9: the five
    finished 45 s reels hold 110-143 words, 3.2-3.9 w/s while speaking)
  - more than 3 exclamation marks
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_RULES = os.path.join(HERE, "..", ".claude", "skills", "unslop", "rules.json")


def load_rules(paths):
    rules = []
    for p in paths:
        with open(p) as f:
            rules += json.load(f)["rules"]
    for r in rules:
        r["re"] = re.compile(r"(?<![\w'])(?:" + r["phrase"] + r")(?![\w])", re.I)
    return rules


def segments_from_json(path):
    data = json.load(open(path))
    allow = []
    if isinstance(data, dict):
        allow += data.get("slop_ok", [])
        data = data.get("beats", [])
    segs = []
    for b, beat in enumerate(data):
        if isinstance(beat, (str, dict)):
            beat = [beat]
        for s, seg in enumerate(beat):
            if isinstance(seg, str):
                segs.append((f"beat {b + 1}.{s + 1}", seg))
            else:
                allow += seg.get("slop_ok", [])
                segs.append((f"beat {b + 1}.{s + 1}", seg.get("text", "")))
    return segs, allow, True


def segments_from_text(path):
    segs, allow, fence = [], [], False
    for i, line in enumerate(open(path, encoding="utf-8"), 1):
        for m in re.finditer(r"<!--\s*slop-ok:\s*(.*?)-->", line):
            allow += [a.strip() for a in m.group(1).split("|") if a.strip()]
        if line.strip().startswith("```"):
            fence = not fence
            continue
        if fence:
            continue
        line = re.sub(r"<!--.*?-->", "", line)
        if line.strip():
            segs.append((f"line {i}", line.rstrip("\n")))
    return segs, allow, False


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+")
    ap.add_argument("--rules", action="append", default=[], help="extra rules JSON (e.g. a brand file)")
    ap.add_argument("--allow", action="append", default=[], help="phrase to allow (deliberate cliche)")
    ap.add_argument("--seconds", type=float, help="target length; checks the word budget")
    ap.add_argument("--wps", type=float, default=2.9, help="words per second of finished video, pauses included (default 2.9)")
    ap.add_argument("--quiet", action="store_true", help="only print errors")
    a = ap.parse_args()

    rules = load_rules([DEFAULT_RULES] + a.rules)
    errors = warns = 0

    def report(level, where, msg):
        nonlocal errors, warns
        if level == "error":
            errors += 1
        else:
            warns += 1
            if a.quiet:
                return
        print(f"  {level.upper():5} {where}: {msg}")

    for path in a.files:
        segs, allow, spoken = segments_from_json(path) if path.endswith(".json") else segments_from_text(path)
        allow = [x.lower() for x in allow + a.allow]
        print(f"{path}: {len(segs)} {'segments' if spoken else 'lines'}")
        words = triads = bangs = 0
        for where, text in segs:
            low = text.lower()
            for r in rules:
                for m in r["re"].finditer(text):
                    hit = m.group(0)
                    if any(al in low and (hit.lower() in al or al in hit.lower()) for al in allow):
                        continue
                    report(r["level"], where, f'"{hit}" [{r["id"]}] {r["hint"]}')
            if spoken and re.search(r"[—–]| -- | - ", text):
                report("error", where, "dash in spoken text [dash] Use a full stop, a comma or '...' for a pause.")
            elif not spoken and re.search(r"\w ?[\u2014\u2013] ?\w", text):
                report("warn", where, "em/en dash [dash] Top AI tell in captions. Use a full stop or a comma.")
            n = len(re.findall(r"[A-Za-z0-9']+", text))
            words += n
            if spoken and n > 22:
                report("warn", where, f"{n} words in one segment [long-seg] Split it: one breath, one caption.")
            triads += len(re.findall(r"\b\w+(?: \w+){0,3}, \w+(?: \w+){0,3},? and \w+", text))
            bangs += text.count("!")
        if triads > 2:
            report("warn", "script", f"{triads} 'X, Y and Z' triads [triads] Two items or four beat three. Keep one.")
        if bangs > 3:
            report("warn", "script", f"{bangs} exclamation marks [bangs] Let the line be funny or urgent on its own.")
        if spoken and a.seconds:
            budget = a.seconds * a.wps
            msg = f"{words} words for {a.seconds:g} s (budget ~{budget:.0f} at {a.wps} w/s)"
            if words > budget * 1.1:
                report("warn", "script", msg + " [length] Cut lines or the voice will rush.")
            elif not a.quiet:
                print(f"  OK    {msg}")
    print(f"slop-check: {errors} error(s), {warns} warning(s)")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
