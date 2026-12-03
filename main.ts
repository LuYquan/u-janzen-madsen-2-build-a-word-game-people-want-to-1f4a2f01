// Fadeword entrypoint: copy game/ + screenshots/ to the output dir
// and write /output/dossier.json with buildDossier. Node 22, stdlib only.
import { buildDossier } from "./vendor/makefun-game.ts";
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
// The repo root is the directory holding this file.
const repo = fileURLToPath(new URL(".", import.meta.url));
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Clear the output dir's CONTENTS only. Never remove the dir itself:
// the grader mounts /output and rmSync on it throws EBUSY.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
cpSync(join(repo, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repo, "screenshots"), join(outDir, "screenshots"), { recursive: true });
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`Fadeword dossier written to ${join(outDir, "dossier.json")}`);








