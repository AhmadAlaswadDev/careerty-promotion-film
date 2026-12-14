/**
 * Validates every promotions/*.promo.json scenario.
 *
 * Run it after writing a promotion:
 *   node tools/check-promotions.mjs
 * It also runs in CI, so a broken scenario shows up as a failed check.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");
const dir = path.join(repo, "promotions");

const PRESETS = [
  "careerty-dark",
  "careerty-light",
  "shamel-b2b-dark",
  "mentor-warm",
  "letter-ink"
];

const KINDS = ["cover", "statement", "feature", "quote", "stat", "media", "cta"];

const MOTIONS = ["fade", "slide-up", "slide-left", "zoom", "blur", "wipe"];

const files = fs
  .readdirSync(dir)
  .filter((name) => name.endsWith(".promo.json"))
  .sort();

const problems = [];
let sceneCount = 0;

if (!files.length) {
  problems.push("promotions/ holds no *.promo.json scenario");
}

for (const file of files) {
  let scenario;
  try {
    scenario = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  } catch (error) {
    problems.push(`${file}: not valid JSON (${error.message})`);
    continue;
  }

  if (typeof scenario.name !== "string" || !scenario.name.trim()) {
    problems.push(`${file}: name is required`);
  }

  if (!PRESETS.includes(scenario.preset)) {
    problems.push(`${file}: preset must be one of ${PRESETS.join(", ")}`);
  }

  if (!Array.isArray(scenario.slots) || !scenario.slots.length) {
    problems.push(`${file}: slots must be a non-empty array`);
    continue;
  }

  if (scenario.slots.length > 12) {
    problems.push(`${file}: keep a promotion to 12 scenes or fewer`);
  }

  let seconds = 0;

  scenario.slots.forEach((slot, index) => {
    const at = `${file}: slots[${index}]`;

    if (!KINDS.includes(slot.kind)) {
      problems.push(`${at}.kind must be one of ${KINDS.join(", ")}`);
    }

    if (!MOTIONS.includes(slot.motion)) {
      problems.push(`${at}.motion must be one of ${MOTIONS.join(", ")}`);
    }

    const duration = Number(slot.duration);
    if (!(duration >= 1.5 && duration <= 12)) {
      problems.push(`${at}.duration must be 1.5 to 12 seconds`);
    }

    if (slot.kind !== "media" && !String(slot.title || "").trim()) {
      problems.push(`${at}.title is required`);
    }

    if (String(slot.title || "").length > 90) {
      problems.push(`${at}.title is longer than 90 characters`);
    }

    if (String(slot.body || "").length > 160) {
      problems.push(`${at}.body is longer than 160 characters`);
    }

    if (String(slot.eyebrow || "").length > 40) {
      problems.push(`${at}.eyebrow is longer than 40 characters`);
    }

    if (slot.media && !/^(https?:|\/|data:)/.test(String(slot.media))) {
      problems.push(`${at}.media must start with /media/, https:// or data:`);
    }

    seconds += Number(slot.duration) || 0;
  });

  sceneCount += scenario.slots.length;
  console.log(
    `${file.padEnd(30)} ${String(scenario.slots.length).padStart(2)} scenes  ` +
      `${String(Math.round(seconds)).padStart(3)}s  ${scenario.preset}`
  );
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach((problem) => console.error(`- ${problem}`));
  process.exit(1);
}

console.log(
  `\n${files.length} scenarios · ${sceneCount} scenes · all checks passed`
);
