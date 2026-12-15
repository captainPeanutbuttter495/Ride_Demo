// Copies the app's shared pure logic (../src/lib) into src/shared, so Cloud
// Functions compile and deploy it with the rest of their code.
//
// src/lib is the only copy anyone edits. src/shared is generated output:
// it is wiped and rebuilt on every run, and it is gitignored.
// Runs automatically before `npm run build` and `npm test` (prebuild/pretest).

import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const functionsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(functionsDir, "..", "src", "lib");
const targetDir = join(functionsDir, "src", "shared");

const HEADER =
  "// GENERATED from src/lib by functions/scripts/copy-shared.mjs. Do not edit:\n" +
  "// edit src/lib in the app instead. Changes here are overwritten on the next build.\n\n";

if (!existsSync(sourceDir)) {
  console.error(`copy-shared: source folder not found: ${sourceDir}`);
  process.exit(1);
}

rmSync(targetDir, { recursive: true, force: true });

// Copy everything except tests: they belong to the app's Jest run.
cpSync(sourceDir, targetDir, {
  recursive: true,
  filter: (path) => !/\.test\.tsx?$/.test(path),
});

let count = 0;
for (const file of listFiles(targetDir)) {
  if (!file.endsWith(".ts")) continue;
  writeFileSync(file, HEADER + readFileSync(file, "utf8"));
  count += 1;
}

console.log(
  `copy-shared: ${count} file(s) from src/lib to ${relative(functionsDir, targetDir)}`,
);

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}
