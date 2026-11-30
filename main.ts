// Ember Clash: Dawn Duel — hand-in program.
// Copies the playable folder and its screenshots into the output
// directory, then asks the vendored library to seal them in a dossier.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const rootHere = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  cpSync(join(rootHere, name), join(outDir, name), { recursive: true });
}

function run(): void {
  // The output folder may already hold a previous hand-in; mkdir is enough
  // because cpSync overwrites the trees we copy in below.
  mkdirSync(outDir, { recursive: true });
  copyTree("game");
  copyTree("screenshots");
  const sealed = buildDossier(rootHere, caps);
  writeFileSync(join(outDir, "dossier.json"), sealed);
}

try {
  run();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
