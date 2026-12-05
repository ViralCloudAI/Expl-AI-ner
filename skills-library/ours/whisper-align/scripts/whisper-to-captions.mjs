#!/usr/bin/env node
/**
 * Whisper JSON -> Remotion Caption[]
 *
 * node whisper-to-captions.mjs <whisper.json> [--script script.txt] [--out captions.json]
 *
 * Accepts OpenAI-whisper / faster-whisper / whisperX style JSON:
 *   { segments: [ { words: [ { word, start, end, probability? } ] } ] }
 * (also a bare array of such words). Times are seconds.
 */
import fs from "node:fs";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const input = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!input) {
  console.error("usage: whisper-to-captions.mjs <whisper.json> [--script script.txt] [--out captions.json]");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(input, "utf8"));
const words = [];
const segments = Array.isArray(data) ? [{ words: data }] : data.segments ?? [];
for (const seg of segments) {
  const ws = seg.words ?? [];
  ws.forEach((w, i) =>
    words.push({
      text: String(w.word ?? w.text ?? "").trim(),
      start: Number(w.start),
      end: Number(w.end),
      p: w.probability ?? w.score ?? null,
      lastInSegment: i === ws.length - 1,
    }),
  );
}
const clean = words.filter((w) => w.text && Number.isFinite(w.start) && Number.isFinite(w.end));
if (!clean.length) {
  console.error("no word-level timestamps found. Re-run Whisper with word timestamps enabled.");
  process.exit(1);
}

const scriptPath = flag("--script");
if (scriptPath) {
  const scriptWords = fs.readFileSync(scriptPath, "utf8").split(/\s+/).filter(Boolean);
  if (scriptWords.length === clean.length) {
    clean.forEach((w, i) => (w.text = scriptWords[i]));
    console.log(`script applied: ${scriptWords.length} words`);
  } else {
    console.warn(`WARNING: script has ${scriptWords.length} words but Whisper heard ${clean.length}; keeping Whisper's words.`);
  }
}

const captions = clean.map((w, i) => ({
  text: i === 0 ? w.text : ` ${w.text}`,
  startMs: Math.round(w.start * 1000),
  endMs: Math.round(w.end * 1000),
  timestampMs: Math.round(((w.start + w.end) / 2) * 1000),
  confidence: w.p,
  ...(w.lastInSegment || /[.!?]$/.test(w.text) ? { pageBreakAfter: true } : {}),
}));

const out = flag("--out");
const json = JSON.stringify(captions, null, 2);
if (out) {
  fs.writeFileSync(out, json + "\n");
  console.log(`wrote ${captions.length} captions -> ${out}`);
} else {
  console.log(json);
}
