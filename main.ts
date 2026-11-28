// AURUM Black Friday deal finder — hand-in program (Node 22, standard library only).
// The site itself is the static files in app/ (index.html + ES modules + CSS, no build step,
// no network requests: every deal lives in app/deals.js and each card links out to its store).
// This program copies app/ and screenshots/ beside this file into /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the gate rebuilds it.
// vendor/makefun-frontend.ts is the kit's copy and stays unchanged.
//
// Local run (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Preview the site itself with: node serve.ts  ->  http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's (reference/gate.json): the text cap shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse (over 4 screenshots or one over 256 KiB;
// over 993 files/dirs in app/ or 16 MiB of app files, beside /output's own 1000-entry cap).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json written (${dossier.length} bytes)`);
