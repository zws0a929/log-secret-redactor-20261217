// Fastest Log Secret Redactor: mask API keys, emails and card numbers.
// Reads /input/<id>.in (the only file in /input), writes /output/<id>.out.
// argv[2]/argv[3] override the paths for local testing. Replacements run
// in the brief's exact order; every other character is left untouched.

import { readdirSync, readFileSync, writeFileSync, chmodSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

// Three single passes in the brief's order; V8's regex engine does the work.
function redact(text: string): string {
  return text
    .replace(KEY, "[KEY]")
    .replace(EMAIL, "[EMAIL]")
    .replace(CARD, "[CARD]");
}

function main(): void {
  let inPath = process.argv[2];
  let outPath = process.argv[3];
  if (!inPath || !outPath) {
    const name = readdirSync("/input").find((f) => f.endsWith(".in")) as string;
    inPath = join("/input", name);
    outPath = join("/output", name.slice(0, -3) + ".out");
  }
  const text = readFileSync(inPath, "utf8");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, redact(text), "utf8");
  chmodSync(outPath, 0o644);
}

main();
