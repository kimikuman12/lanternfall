// LANTERNFALL — the river that runs uphill at night.
// A complete fishing game: 7 modes, 12 waters, 96 species that rise to
// lantern light and climb the waterfall, 24 baits, 48 contracts, 6 river
// bosses and 12 ranks. The game itself is static files under game/
// (game/index.html plays offline in a desktop browser, keyboard and mouse,
// no network request); this program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, byte for byte
// as the grader rebuilds it. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Screenshots are real renders of the game's own painting code: in a
// browser at game/index.html?shot=hero|map|log|boss&seed=1, or headlessly
// with `node tools/render-shots.mjs`, which runs the same scene code on a
// standard-library rasterizer. Play it with any static server, e.g.
// `python3 -m http.server -d game 8080`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';
// @ts-ignore: plain JS game data, shared with the browser game.
import { WATERS, SPECIES, BAITS, CONTRACTS, BOSSES, MODES, RANKS } from './game/src/data.js';

// The catalogue the title claims, verified from the game's own data
// before anything is handed in: 7 modes, 12 waters, 96 species,
// 24 baits, 48 contracts, 6 bosses, 12 ranks.
const catalogue = {
  modes: MODES.length, waters: WATERS.length, species: SPECIES.length,
  baits: BAITS.length, contracts: CONTRACTS.length, bosses: BOSSES.length,
  ranks: RANKS.length,
};
const expected = { modes: 7, waters: 12, species: 96, baits: 24, contracts: 48, bosses: 6, ranks: 12 };
for (const [key, want] of Object.entries(expected)) {
  if (catalogue[key as keyof typeof catalogue] !== want) {
    console.error(`main.ts: catalogue check failed: ${key} is ${catalogue[key as keyof typeof catalogue]}, expected ${want}`);
    process.exit(1);
  }
}

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text, screenshot count and
// size, and the game tree's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`LANTERNFALL handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
