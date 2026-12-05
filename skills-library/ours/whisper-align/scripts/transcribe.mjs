#!/usr/bin/env node
/**
 * Transcribe narration with Whisper (whisper.cpp) -> Remotion Caption[]
 *
 * node transcribe.mjs <audio> [--model base.en] [--out captions.json]
 *
 * Uses @remotion/install-whisper-cpp (already a dependency of this repo).
 * First run downloads whisper.cpp + a model. NOT runnable in the cloud sandbox
 * (model host is blocked); run it on a normal computer or on RunPod.
 * Run from the repo root so `./whisper.cpp` (gitignored) is the install folder.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

const args = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const audio = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!audio) {
  console.error("usage: transcribe.mjs <audio> [--model base.en] [--out captions.json]");
  process.exit(1);
}
const model = flag("--model", "base.en");
const out = flag("--out", null);
const whisperPath = path.join(process.cwd(), "whisper.cpp");
const version = process.env.WHISPER_CPP_VERSION ?? "1.5.5";

// whisper.cpp needs 16 kHz mono wav
const wav = path.join(os.tmpdir(), `whisper-${Date.now()}.wav`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", audio, "-ar", "16000", "-ac", "1", wav]);

await installWhisperCpp({ to: whisperPath, version });
await downloadWhisperModel({ model, folder: whisperPath });

const whisperCppOutput = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: version,
  model,
  tokenLevelTimestamps: true,
});
fs.rmSync(wav, { force: true });

const { captions } = toCaptions({ whisperCppOutput });
const json = JSON.stringify(captions, null, 2);
if (out) {
  fs.writeFileSync(out, json + "\n");
  console.log(`wrote ${captions.length} captions -> ${out}`);
} else {
  console.log(json);
}
