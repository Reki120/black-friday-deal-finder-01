// Black Friday Deal Finder — make.fun bounty black-friday-deal-finder-01 (Node 22, standard library only).
//
// The site is this directory's app/ folder: plain static files a browser opens at app/index.html (ES modules and
// CSS, no build step). Every deal it shows lives in app/data.js — product, store, store link, sale price, usual
// price, when the price was checked and where it was read — so the page loads nothing over the network and each
// deal simply links out to its store. This program hands the entry in: it copies app/ and screenshots/ from
// beside this file to the output directory and writes dossier.json with the vendored make.fun library.
// vendor/makefun-frontend.ts is copied from the kit unchanged.
//
// Run locally:  node serve.ts        (site on http://localhost:8080)
// Hand in:      MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Deal finder handed in: app/ and screenshots/ copied to ${out}, dossier.json written.`);
