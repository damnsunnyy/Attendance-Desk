import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(root, "server", "src");
const files = [];

function collect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(target);
    else if (entry.isFile() && entry.name.endsWith(".js")) files.push(target);
  }
}

collect(sourceRoot);
let failed = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    failed = true;
    process.stderr.write(result.stderr || result.stdout);
    console.error(`Syntax check failed: ${path.relative(root, file)}`);
  }
}

const indexSource = readFileSync(path.join(sourceRoot, "index.js"), "utf8");
const seedSource = readFileSync(path.join(sourceRoot, "seed.js"), "utf8");
const unsafeDefaults = [
  "local-access-secret-change-me",
  "local-refresh-secret-change-me",
  "ChangeMe123!"
];

for (const value of unsafeDefaults) {
  if (indexSource.includes(value) || seedSource.includes(value)) {
    failed = true;
    console.error(`Unsafe credential fallback found in server source: ${value}`);
  }
}

if (!indexSource.includes("accessSecret.length<32") || !indexSource.includes("accessSecret===refreshSecret")) {
  failed = true;
  console.error("JWT startup guard must enforce distinct secrets of at least 32 characters.");
}
if (!seedSource.includes("password.length<16") || !seedSource.includes("replace-with")) {
  failed = true;
  console.error("Admin seed must reject placeholder or short passwords.");
}

if (failed) process.exit(1);
console.log(`Server checks passed (${files.length} JavaScript files syntax-checked; credential safeguards verified).`);
