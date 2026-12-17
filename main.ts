// First Row Wins: fastest whole-line CSV dedupe.
// First occurrence wins, original order is preserved, one Set lookup
// per whole line: no parsing, no sorting, no second pass.
// Input: first .csv file in /input when present, otherwise stdin.
// Output: stdout, plus $MAKEFUN_OUTPUT_DIR/entry.csv when set.
import * as fs from "node:fs";
import * as path from "node:path";

function readInput(): string {
  try {
    if (fs.statSync("/input").isDirectory()) {
      const csv = fs
        .readdirSync("/input")
        .filter((name: string) => name.toLowerCase().endsWith(".csv"))
        .sort()[0];
      if (csv !== undefined) {
        return fs.readFileSync(path.join("/input", csv), "utf-8");
      }
    }
  } catch {
    // No /input directory: fall through to stdin.
  }
  return fs.readFileSync(0, "utf-8");
}

function dedupe(text: string): string {
  if (text.length === 0) return "";
  const lines: string[] = text.split("\n");
  // A trailing newline produces a final empty piece that is not a row.
  if (lines[lines.length - 1] === "") lines.pop();
  const seen = new Set<string>(); // whole lines, exactly as read
  const kept: string[] = [];
  for (const line of lines) {
    if (!seen.has(line)) {
      seen.add(line);
      kept.push(line);
    }
  }
  return kept.length === 0 ? "" : kept.join("\n") + "\n";
}

// Run it, write it, done: stdout always, entry.csv when asked.
const result: string = dedupe(readInput());
process.stdout.write(result);

const outDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "entry.csv"), result);
}
