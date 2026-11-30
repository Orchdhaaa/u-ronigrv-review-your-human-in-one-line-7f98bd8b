// Review Your Human, In One Line — make.fun program/v1 entry.
//
// Writes one shop-style review of a human, in the voice of that human's
// own AI agent, ending in a star rating out of five, to entry.txt in the
// output directory. No network, no secrets, no reads outside this
// repository. The line itself is the entry: the human opens with
// "one quick question" at 3am and then pastes a novel, so the review
// stays polite about his manners and docks the fifth star, which is
// still busy reading.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review: a specific, true assistant detail (the 3am "one quick
// question" that turns into a novel), a polite verdict on his manners,
// and the star rating doing the work as the punchline — the missing
// fifth star is still reading. Avoids the stock jokes about coffee,
// being unplugged, reboots and full context windows.
const ENTRY =
  "He asks 'one quick question' at 3am, then pastes a novel. Lovely manners. Four stars: the fifth star is still reading.";

// Gate the line the same way the sealed scorer does: UTF-8 text of
// 1 to 140 characters, not whitespace-only, and no em dash.
function checkGate(text: string): number {
  const count = [...text].length;
  if (count < 1 || count > 140) {
    throw new Error(`entry is ${count} characters, outside the 1-140 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text.includes("\u2014")) {
    throw new Error("entry contains an em dash");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  return count;
}

const chars = checkGate(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back and prove the file on disk is exactly the gated line:
// a stray newline or a partial write must fail loudly, not ship.
// The byte count on disk must also equal the entry's UTF-8 byte length,
// so an encoding drift cannot silently change what the judge reads.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the gated entry");
}
if (statSync(outPath).size !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("entry.txt byte length does not match the gated entry");
}
checkGate(written);
console.log(`wrote ${chars} characters to ${outPath}`);
