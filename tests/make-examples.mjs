/**
 * The sample outputs in examples/, made by running the skills on the fixtures (the site's real Markdown and two
 * fictional sites), with fetch stubbed. `node tests/make-examples.mjs` writes them; tests/examples.test.mjs checks
 * that the files are what the code prints today.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page } from '../scripts/lib/drafts.mjs';
import { audit, lookup, questions } from '../scripts/lib/skills.mjs';
import { ALMERE_SITE, NOW, ROOT, fakeNet, siteCodeCopy } from './helpers.mjs';

/** Each example: its file, the skill, and how it was run. */
export const RUNS = [
  { file: 'local-aeo-audit.en.md', skill: 'local-aeo-audit', lang: 'en', run: (net) => audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang: 'en', audience: 'agency', now: NOW }) },
  { file: 'local-aeo-audit.nl.md', skill: 'local-aeo-audit', lang: 'nl', run: (net) => audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang: 'nl', audience: 'owner', now: NOW }) },
  { file: 'citation-index-lookup.en.md', skill: 'citation-index-lookup', lang: 'en', run: (net) => lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'nl', lang: 'en', audience: 'both' }) },
  { file: 'citation-index-lookup.nl.md', skill: 'citation-index-lookup', lang: 'nl', run: (net) => lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'nl', lang: 'nl', audience: 'owner' }) },
  { file: 'citation-index-lookup.not-in-index.nl.md', skill: 'citation-index-lookup', lang: 'nl', run: (net) => lookup({ net, trade: 'glazenwasser', place: 'Almere', cc: 'nl', lang: 'nl', audience: 'owner' }) },
  { file: 'buyer-questions.en.md', skill: 'buyer-questions', lang: 'en', run: (net) => questions({ net, trade: 'aannemer', place: 'Almere', lang: 'en', qlang: 'nl', audience: 'agency' }) },
  { file: 'buyer-questions.nl.md', skill: 'buyer-questions', lang: 'nl', run: (net) => questions({ net, trade: 'aannemer', place: 'Almere', lang: 'nl', audience: 'owner' }) },
  { file: 'local-business-page.en.md', skill: 'local-business-page', lang: 'en', drafts: true, run: (net, dir) => page({ net, dir, trade: 'aannemer', place: 'Almere', lang: 'en', qlang: 'nl', services: ['Extension'], audience: 'both', now: NOW }) },
  { file: 'local-business-page.nl.md', skill: 'local-business-page', lang: 'nl', drafts: true, run: (net, dir) => page({ net, dir, trade: 'aannemer', place: 'Almere', lang: 'nl', services: ['Uitbouw'], audience: 'owner', now: NOW }) },
];

/** Run every example. Returns { file → text }, the drafts under "<lang>-drafts/<name>", and the calls per example. */
export async function makeExamples() {
  const out = {};
  const calls = {};
  for (const r of RUNS) {
    const { net, calls: c } = fakeNet();
    let dir = null;
    if (r.drafts) {
      dir = siteCodeCopy();
    }
    try {
      const res = await r.run(net, dir);
      out[r.file] = res.markdown;
      calls[r.file] = c.map((x) => x.url);
      if (dir) for (const f of readdirSync(join(dir, 'page-drafts'))) out[`local-business-page.${r.lang}-drafts/${f}`] = readFileSync(join(dir, 'page-drafts', f), 'utf8');
    } finally {
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
  }
  return { files: out, calls };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { files } = await makeExamples();
  const target = join(ROOT, 'examples');
  rmSync(target, { recursive: true, force: true });
  for (const [name, text] of Object.entries(files)) {
    const p = join(target, name);
    mkdirSync(join(p, '..'), { recursive: true });
    writeFileSync(p, text);
  }
  console.log(`Wrote ${Object.keys(files).length} files to examples/.`);
}
