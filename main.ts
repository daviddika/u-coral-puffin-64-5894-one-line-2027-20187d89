// Entry point for the 2027 one-line prediction.
//
// This is a deliberately boring little program. It reads the one-line entry
// that lives in entry.txt beside this file, checks that the line is fit to
// submit, and then reproduces it exactly — same bytes, no edits — in the
// harness output folder. The entry itself is never rewritten, trimmed, or
// re-wrapped here; validation only ever reads it.
//
// Run it like this:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// Without MAKEFUN_OUTPUT_DIR the destination is /output/entry.txt.
// Note the order of operations: the entry is fully checked before anything
// is written, so a rejected entry leaves no output file behind at all.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// A one-line prediction may be at most 200 characters long.
const CHARACTER_LIMIT = 200;

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ENTRY_PATH = join(SCRIPT_DIR, "entry.txt");

function complainAndExit(reason: string): never {
  process.stderr.write(`entry rejected: ${reason}\n`);
  process.exit(1);
}

function loadEntry(): Buffer {
  try {
    return readFileSync(ENTRY_PATH);
  } catch {
    complainAndExit(`could not open ${ENTRY_PATH}; make sure entry.txt sits next to main.ts`);
  }
}

function checkEntry(plain: string): void {
  const body = plain.trim();
  if (body === "") {
    complainAndExit("entry.txt holds no text once whitespace is trimmed away");
  }
  const count = Array.from(body).length;
  if (count > CHARACTER_LIMIT) {
    complainAndExit(`entry runs ${count} characters; the limit is ${CHARACTER_LIMIT}`);
  }
  if (body.includes("\n") || body.includes("\r")) {
    complainAndExit("entry spans more than one line after trimming");
  }
}

function main(): void {
  const rawBytes = loadEntry();
  checkEntry(rawBytes.toString("utf8"));

  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(targetDir, { recursive: true });
  const targetPath = join(targetDir, "entry.txt");
  writeFileSync(targetPath, rawBytes);
  chmodSync(targetPath, 0o644);
}

main();
