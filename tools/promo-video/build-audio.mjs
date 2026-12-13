/**
 * Builds the narration track and the film timeline.
 *
 * TTS order: edge-tts (best quality) → piper (offline model) → espeak-ng.
 * The timeline is measured from the narration, so the picture always fits
 * the voice instead of the other way round.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const out = path.join(repo, "out");
fs.mkdirSync(out, { recursive: true });

const spec = JSON.parse(fs.readFileSync(path.join(here, "narration.json"), "utf8"));

const VOICE = process.env.VOICE || spec.voice || "en-US-AndrewNeural";
const RATE = process.env.RATE || spec.rate || "-4%";
const PIPER_MODEL = process.env.PIPER_MODEL || "";
const FPS = Number(spec.fps || 30);
const WIDTH = Number(spec.width || 1920);
const HEIGHT = Number(spec.height || 1080);
const LEAD = Number(spec.lead ?? 0.7);
const TAIL = Number(spec.tail ?? 1.5);
const MUSIC_VOLUME = Number(process.env.MUSIC_VOLUME || 0.42);

function ffmpeg(args) {
  const result = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", ...args],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
  if (result.status !== 0) {
    throw new Error("ffmpeg failed: " + result.stderr.toString().trim());
  }
}

function ffprobeDuration(file) {
  const result = spawnSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    file
  ]);
  if (result.status !== 0) throw new Error("ffprobe failed for " + file);
  const value = Number(result.stdout.toString().trim());
  if (!Number.isFinite(value)) throw new Error("no duration for " + file);
  return value;
}

function synthesize(text, file) {
  if (process.env.SKIP_TTS === "1") return "none";

  const edge = spawnSync(
    "edge-tts",
    ["--voice", VOICE, "--rate=" + RATE, "--text", text, "--write-media", file],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
  if (edge.status === 0 && fs.existsSync(file) && fs.statSync(file).size > 1200) {
    return "edge-tts";
  }

  if (PIPER_MODEL && fs.existsSync(PIPER_MODEL)) {
    const piper = spawnSync(
      "piper",
      ["--model", PIPER_MODEL, "--output_file", file],
      { input: text }
    );
    if (piper.status === 0 && fs.existsSync(file) && fs.statSync(file).size > 1200) {
      return "piper";
    }
  }

  const espeak = spawnSync(
    "espeak-ng",
    ["-v", "en-us", "-s", "150", "-p", "42", "-w", file, text],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
  if (espeak.status === 0 && fs.existsSync(file) && fs.statSync(file).size > 500) {
    return "espeak-ng";
  }

  return "none";
}

function timecode(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const hh = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const mm = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  const mmm = String(ms % 1000).padStart(3, "0");
  return `${hh}:${mm}:${ss},${mmm}`;
}

/* ---------- narration ---------- */

const lines = spec.scenes.map((scene, index) => {
  const media = path.join(out, `line-${index}.mp3`);
  if (fs.existsSync(media)) fs.rmSync(media);

  let engine = "none";
  try {
    engine = synthesize(scene.text, media);
  } catch (error) {
    console.warn(`TTS failed for "${scene.id}":`, error.message);
  }

  const wav = path.join(out, `line-${index}.wav`);
  let seconds = 0;

  if (engine !== "none") {
    ffmpeg(["-i", media, "-ar", "48000", "-ac", "1", wav]);
    seconds = ffprobeDuration(wav);
  }

  console.log(
    `${scene.id.padEnd(8)} ${engine.padEnd(9)} ${seconds.toFixed(2)}s  "${scene.text}"`
  );

  return { ...scene, wav, seconds, engine };
});

const hasVoice = lines.some((line) => line.seconds > 0);

/* ---------- timeline ---------- */

let cursor = 0;
const scenes = lines.map((line) => {
  const narration = line.seconds;
  const dur = Math.max(Number(line.base || 4.8), LEAD + narration + TAIL);

  const scene = {
    id: line.id,
    start: Number(cursor.toFixed(3)),
    dur: Number(dur.toFixed(3)),
    narration: Number(narration.toFixed(3)),
    narrationStart: Number((cursor + (narration ? LEAD : 0)).toFixed(3))
  };

  cursor += dur;
  return scene;
});

const total = Number(cursor.toFixed(3));
const posterScene = scenes.find((scene) => scene.id === "builder") || scenes[0];

const timeline = {
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  total,
  posterAt: Number((posterScene.start + posterScene.dur * 0.62).toFixed(3)),
  scenes
};

fs.writeFileSync(path.join(out, "timeline.json"), JSON.stringify(timeline, null, 2));

/* ---------- captions ---------- */

const srt = lines
  .map((line, index) => {
    const scene = scenes[index];
    if (!line.seconds) return "";
    return (
      `${index + 1}\n` +
      `${timecode(scene.narrationStart)} --> ${timecode(scene.narrationStart + line.seconds)}\n` +
      `${line.text}\n`
    );
  })
  .filter(Boolean)
  .join("\n");

fs.writeFileSync(path.join(out, "careerty-promotion.srt"), srt);
fs.writeFileSync(
  path.join(out, "timeline.txt"),
  `total ${total}s · ${Math.round(total * FPS)} frames · voice ${hasVoice ? "yes" : "silent"}\n`
);

/* ---------- music bed ---------- */

const music = path.join(out, "music.wav");
const chords = [
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
  [164.81, 196.0, 246.94]
];

const segment = Math.max(3.2, total / (chords.length * 2));
const terms = [];
let chordStart = 0;

for (let step = 0; step < chords.length * 2; step++) {
  const chord = chords[step % chords.length];
  const chordEnd = Math.min(total, chordStart + segment);
  for (const frequency of chord) {
    const f = frequency.toFixed(2);
    const a = chordStart.toFixed(2);
    const b = chordEnd.toFixed(2);
    terms.push(
      `0.085*sin(2*PI*${f}*t)*(between(t,${a},${b})*min(1,(t-${a})/1.4)*min(1,(${b}-t)/1.4))`
    );
  }
  chordStart = chordEnd;
}

try {
  ffmpeg([
    "-f", "lavfi",
    "-i", `aevalsrc=${terms.join("+")}:s=48000:d=${total.toFixed(2)}`,
    "-af", "lowpass=f=1700,aecho=0.8:0.7:480|830:0.26|0.15,volume=0.6",
    music
  ]);
} catch (error) {
  console.warn("Music bed failed, keeping narration only:", error.message);
}

/* ---------- mix ---------- */

const audio = path.join(out, "audio.m4a");

try {
  if (!hasVoice && !fs.existsSync(music)) throw new Error("nothing to mix");

  const inputs = [];
  const filters = [];
  const mixLabels = [];

  if (fs.existsSync(music)) {
    inputs.push("-i", music);
    filters.push(`[0:a]volume=${MUSIC_VOLUME}[m]`);
    mixLabels.push("[m]");
  }

  lines.forEach((line, index) => {
    if (!line.seconds) return;
    const inputIndex = inputs.length / 2;
    inputs.push("-i", line.wav);
    const delay = Math.round(scenes[index].narrationStart * 1000);
    filters.push(`[${inputIndex}:a]adelay=${delay}:all=1,volume=1[vo${index}]`);
    mixLabels.push(`[vo${index}]`);
  });

  const mix =
    mixLabels.length > 1
      ? `${mixLabels.join("")}amix=inputs=${mixLabels.length}:normalize=0:duration=longest,`
      : `${mixLabels[0]}anull,`;

  filters.push(
    `${mix}loudnorm=I=-16:TP=-1.5:LRA=11,` +
      `afade=t=in:st=0:d=0.5,afade=t=out:st=${(total - 1.4).toFixed(2)}:d=1.4[aout]`
  );

  ffmpeg([
    ...inputs,
    "-filter_complex", filters.join(";"),
    "-map", "[aout]",
    "-ar", "48000", "-ac", "2",
    "-c:a", "aac", "-b:a", "192k",
    audio
  ]);
} catch (error) {
  console.warn("Audio mix failed, writing a silent track:", error.message);
  ffmpeg([
    "-f", "lavfi",
    "-i", "anullsrc=r=48000:cl=stereo",
    "-t", total.toFixed(2),
    "-c:a", "aac", "-b:a", "192k",
    audio
  ]);
}

console.log(
  `timeline: ${total}s · ${scenes.length} scenes · narration ${hasVoice ? "on" : "off"}`
);
