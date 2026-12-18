// Cat Resignation: Three Hairballs on the Rug, None on the Tile.
// make.fun entry: one line, at most 25 words, in which a house cat
// formally resigns its job of living with its human.
// Writes entry.txt to $MAKEFUN_OUTPUT_DIR (fallback /output).
// A read-only output directory exits 0.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I hereby resign, effective immediately: three hairballs this month, all on the rug, none on the tile—signed, sealed, placed exactly where you'll step barefoot.";

// Gate guards: 1-200 characters (kit gate), at most 25 words and one
// line / one sentence (brief), all required scene parts present, and
// the relationship arithmetic reconciles (three on the rug, none on
// the tile: every hairball this month landed on the rug).
function guard(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(`gate: length ${text.length} outside 1-200`);
  }
  if (!text.trim()) throw new Error("gate: whitespace only");
  if (text.includes("\n")) throw new Error("gate: more than one line");
  const words = text.trim().split(/\s+/).length;
  if (words > 25) throw new Error(`gate: ${words} words over 25`);
  const sentences = (text.match(/[.!?]/g) || []).length;
  if (sentences !== 1) throw new Error(`gate: ${sentences} sentences, want 1`);
  const required = [
    "I hereby resign", // the resignation as a legal act, plain anchor
    "effective immediately", // canonical no-notice formula, played straight
    "three hairballs this month", // witnessed action, counted
    "all on the rug", // exact place the object landed
    "none on the tile", // the road not taken: 3 on rug, 0 on tile
    "signed, sealed", // the hairballs are the letter
    "placed exactly where you'll step barefoot", // aimed, not accidental;
    // concrete cost landing on the owner, and "barefoot" stays last
  ];
  for (const part of required) {
    if (!text.includes(part)) throw new Error(`missing part: ${part}`);
  }
  // Formal-register guard: the deadpan legal frame must stay intact and
  // must not soften into asking permission or serving a notice period —
  // a cat neither requests acceptance nor works its notice.
  const formalMarkers = ["hereby", "effective immediately", "signed, sealed"];
  for (const marker of formalMarkers) {
    if (!text.includes(marker)) {
      throw new Error(`formal register broken: missing ${marker}`);
    }
  }
  if (/please accept|notice period|last day/i.test(text)) {
    throw new Error("formal register softened: permission/notice wording");
  }
  // Arithmetic guard, parsed from the text itself (not constants): the
  // counted hairballs must reconcile as rug + tile, with "all" pinning
  // every one of them to the rug and "none" pinning the tile to zero.
  const numberWords: Record<string, number> = {
    none: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
  };
  const totalMatch = text.match(/(\w+) hairballs this month/);
  const tileMatch = text.match(/(\w+) on the tile/);
  if (!totalMatch || !(totalMatch[1] in numberWords)) {
    throw new Error("hairball total not parseable from text");
  }
  if (!tileMatch || !(tileMatch[1] in numberWords)) {
    throw new Error("tile count not parseable from text");
  }
  const total = numberWords[totalMatch[1]];
  const onTile = numberWords[tileMatch[1]];
  const onRug = text.includes("all on the rug") ? total : -1;
  if (onRug < 0 || onRug + onTile !== total) {
    throw new Error(
      `hairball arithmetic broken: ${onRug} rug + ${onTile} tile != ${total}`,
    );
  }
}

function main(): void {
  guard(ENTRY);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const file = join(dir, "entry.txt");
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, ENTRY + "\n", "utf8");
    // Verify-after-write: read back and compare byte for byte.
    const back = readFileSync(file, "utf8");
    if (back !== ENTRY + "\n") throw new Error("verify-after-write mismatch");
    guard(back.trim());
  } catch (err) {
    // Read-only output directory: nothing to write, still exit 0.
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") return;
    throw err;
  }
}

main();
