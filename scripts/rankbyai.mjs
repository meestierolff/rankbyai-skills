#!/usr/bin/env node
/**
 * The skills' helper: Node 18 or later, standard library only, no key and no account.
 *
 *   node scripts/rankbyai.mjs lookup <trade> <place> --cc nl          citation-index-lookup
 *   node scripts/rankbyai.mjs trades --cc nl                          the trades the index holds (a list, no report)
 *   node scripts/rankbyai.mjs questions <trade> <place> [--qlang nl]  buyer-questions
 *   node scripts/rankbyai.mjs audit [--site <url>] [--trade <t> --place <p> --cc nl]   local-aeo-audit
 *   node scripts/rankbyai.mjs page --trade <t> --place <p> [--dir .] [--out <folder>] [--services "a;b"] [--dry-run]
 *                                                                     local-business-page (drafts in a folder, nothing else)
 *
 * Everywhere: --lang en|nl (the report's language), --audience owner|agency|both (who the note at the end speaks
 * to), --base <url> or RANKBYAI_BASE (default https://rankbyai.live), --no-note (when two outputs are combined).
 * It reads the public index pages, the public prompt generator and the user's own site, with GET, and nothing else.
 */
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { page } from './lib/drafts.mjs';
import { Net } from './lib/net.mjs';
import { AUDIENCES, audit, lookup, questions, trades } from './lib/skills.mjs';

const USAGE = `Usage:
  node scripts/rankbyai.mjs lookup <trade> <place> --cc <country>
  node scripts/rankbyai.mjs trades --cc <country>
  node scripts/rankbyai.mjs questions <trade> <place> [--qlang nl|en]
  node scripts/rankbyai.mjs audit [--site <url>] [--trade <trade> --place <place> --cc <country>]
  node scripts/rankbyai.mjs page --trade <trade> --place <place> [--dir <site code>] [--out <folder>] [--services "a;b"] [--dry-run]
Options: --lang en|nl  --audience owner|agency|both  --base <url>  --no-note`;

const FLAGS = new Set(['dry-run', 'no-note', 'help']);

export function parseArgs(argv) {
  const pos = [];
  const opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, inline] = a.slice(2).split(/=(.*)/s);
      if (FLAGS.has(k)) opt[k] = true;
      else if (inline !== undefined) opt[k] = inline;
      else if (i + 1 < argv.length) opt[k] = argv[++i];
      else throw new Error(`--${k} needs a value.`);
    } else pos.push(a);
  }
  return { cmd: pos[0], pos: pos.slice(1), opt };
}

export async function run(argv, { now = new Date() } = {}) {
  const { cmd, pos, opt } = parseArgs(argv);
  if (!cmd || opt.help) return { code: cmd ? 0 : 2, out: USAGE };
  const lang = opt.lang === 'nl' ? 'nl' : 'en';
  const audience = AUDIENCES.includes(opt.audience) ? opt.audience : 'both';
  const net = new Net({ base: opt.base });
  const common = { net, lang, audience, noNote: Boolean(opt['no-note']) };
  const trade = opt.trade ?? pos[0];
  const place = opt.place ?? pos[1];
  let result;
  switch (cmd) {
    case 'lookup':
    case 'index':
      result = await lookup({ ...common, trade, place, cc: opt.cc });
      break;
    case 'trades':
      result = await trades({ net, lang, cc: opt.cc ?? pos[0] });
      break;
    case 'questions':
      result = await questions({ ...common, trade, place, qlang: opt.qlang });
      break;
    case 'audit':
      result = await audit({ ...common, site: opt.site, trade: opt.trade, place: opt.place, cc: opt.cc, now });
      break;
    case 'page':
      result = await page({ ...common, trade, place, dir: opt.dir ?? '.', out: opt.out, qlang: opt.qlang, dryRun: Boolean(opt['dry-run']), services: String(opt.services ?? '').split(';').map((s) => s.trim()).filter(Boolean), now });
      break;
    default:
      return { code: 2, out: `Unknown command: ${cmd}\n\n${USAGE}` };
  }
  return { code: 0, out: result.markdown, calls: net.calls };
}

const isMain = (() => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (isMain) {
  run(process.argv.slice(2)).then(
    ({ code, out }) => {
      process.stdout.write(out.endsWith('\n') ? out : `${out}\n`);
      process.exitCode = code;
    },
    (e) => {
      process.stderr.write(`${e?.message ?? e}\n`);
      process.exitCode = 1;
    },
  );
}
