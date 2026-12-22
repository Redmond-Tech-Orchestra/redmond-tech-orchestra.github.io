// Engraves the Concerts page year strip with Viritura's score engine.
//
// Reads every scores/<year>.mnx beside this file and writes a note-only SVG to
// src/assets/year-nav/<year>.svg, plus clef.svg for the treble clef that opens
// the strip. Run from the repository root: npm run engrave:year-nav
//
// Each SVG keeps only the musical ink (notes, rests, beams, slurs, ties,
// articulations and tuplet numbers); the page draws its own staff. One SVG
// unit is one staff space, with the top staff line at y = 0. The viewBox is
// cropped to the ink horizontally and always spans 4 spaces above the top line
// to 4 spaces below the bottom line, so every strip lines up with the page's
// staff. Ink uses currentColor.

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { loadEngine } from "@viritura/score-engine";

const TOOL_DIR = new URL("./", import.meta.url);
const SCORES_DIR = new URL("scores/", TOOL_DIR);
const OUT_DIR = new URL("../../src/assets/year-nav/", TOOL_DIR);

/** Staff spaces kept above and below the five-line staff. */
const MARGIN_SP = 4;
const round = (n) => Number(n.toFixed(3));

/** Pin the excerpt's viewBox to the staff band so all strips share one height. */
function toStrip({ svg, viewBox }) {
  const box = [viewBox.x, -MARGIN_SP, viewBox.width, 4 + 2 * MARGIN_SP].map(round).join(" ");
  return `${svg
    .replace(/viewBox="[^"]*"/, `viewBox="${box}"`)
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" ')
    .trimEnd()}\n`;
}

const engine = await loadEngine();

const scores = (await readdir(SCORES_DIR)).filter((f) => /^\d{4}\.mnx$/.test(f)).sort();
if (!scores.length) throw new Error("no scores/<year>.mnx files to engrave");
await mkdir(OUT_DIR, { recursive: true });

for (const file of scores) {
  const year = file.slice(0, 4);
  const mnx = await readFile(new URL(file, SCORES_DIR), "utf8");
  await writeFile(new URL(`${year}.svg`, OUT_DIR), toStrip(await engine.toSvgExcerpt(mnx, { padding: 1 })));
  console.log(`engraved ${year}.svg`);
}
const firstScore = await readFile(new URL(scores[0], SCORES_DIR), "utf8");
const clef = await engine.toSvgExcerpt(firstScore, { include: ["clef"], padding: 0.5 });
await writeFile(new URL("clef.svg", OUT_DIR), toStrip(clef));
console.log("engraved clef.svg");

// Remove strips whose score was deleted.
for (const file of await readdir(OUT_DIR)) {
  const year = file.match(/^(\d{4})\.svg$/)?.[1];
  if (year && !scores.includes(`${year}.mnx`)) {
    await rm(new URL(file, OUT_DIR));
    console.log(`removed ${file}`);
  }
}
