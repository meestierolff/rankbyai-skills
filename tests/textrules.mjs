/**
 * The text rules the tests apply to the READMEs, the skills, the script's copy and every sample output. Each rule
 * has a positive control in tests/rules.test.mjs, so a broken pattern cannot pass by matching nothing.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseQuestions } from '../scripts/lib/questions.mjs';
import { FIX, ROOT } from './helpers.mjs';

/* ------------------------------ files ------------------------------ */

const SKIP_DIRS = new Set(['.git', 'node_modules']);

/** Every file in the repo, as a path relative to the root, with forward slashes. */
export function repoFiles(dir = ROOT) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...repoFiles(p));
    else out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out.sort();
}

export const isText = (f) => !/\.(png|jpe?g|gif|ico|webp)$/i.test(f);
export const read = (f) => readFileSync(join(ROOT, f), 'utf8');

/**
 * The string literals of a JavaScript source, without comments, regular expressions or `${…}` code. A small
 * tokenizer: enough for this repo's own scripts, which is all it reads.
 */
export function stringLiterals(src) {
  const out = [];
  let i = 0;
  let prev = '(';
  const stack = []; // open template literals waiting for their `${…}` to close, with the brace depth inside it
  let buf = null;
  const readString = (q) => {
    let s = '';
    for (i++; i < src.length && src[i] !== q; i++) s += src[i] === '\\' ? src[++i] ?? '' : src[i];
    i++;
    return s;
  };
  const readTemplate = () => {
    for (; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') { buf += src[++i] ?? ''; continue; }
      if (c === '`') { i++; out.push(buf); buf = null; return; }
      if (c === '$' && src[i + 1] === '{') { buf += ' '; stack.push({ buf, depth: 0 }); buf = null; i += 2; return; }
      buf += c;
    }
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2 || src.length; continue; }
    if (c === '/' && src[i + 1] === '/') { const n = src.indexOf('\n', i); i = n < 0 ? src.length : n; continue; }
    if (c === '/' && /[(,=:[!&|?{};+\-*%<>~^]/.test(prev)) {
      let inClass = false;
      for (i++; i < src.length; i++) {
        if (src[i] === '\\') { i++; continue; }
        if (src[i] === '[') inClass = true;
        else if (src[i] === ']') inClass = false;
        else if (src[i] === '/' && !inClass) break;
      }
      i++;
      while (/[a-z]/.test(src[i] ?? '')) i++;
      prev = 'r';
      continue;
    }
    if (c === "'" || c === '"') { out.push(readString(c)); prev = 's'; continue; }
    if (c === '`') { i++; buf = ''; readTemplate(); prev = 's'; continue; }
    if (stack.length && c === '{') stack[stack.length - 1].depth++;
    if (stack.length && c === '}') {
      const top = stack[stack.length - 1];
      if (top.depth === 0) { stack.pop(); buf = top.buf; i++; readTemplate(); prev = 's'; continue; }
      top.depth--;
    }
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}

/** The words a reader sees in a file: for Markdown and JSON the whole text, for the script's copy its strings. */
export function copyText(f) {
  const text = read(f);
  return f.endsWith('.mjs') ? stringLiterals(text).join('\n') : text;
}

/* ------------------------------ the note and the mentions ------------------------------ */

export const NOTE_LABEL = /\*(Note from Rank By AI, the maker of this skill\.|Notitie van Rank By AI, de maker van deze skill\.)\*/g;
export const SOURCE_LINE = /^(Source|Bron): /;

/** How many labelled notes a report holds. */
export const notesIn = (md) => (md.match(NOTE_LABEL) ?? []).length;

/** The last paragraph of a report. */
export const lastParagraph = (md) => md.trim().split(/\n\s*\n/).pop();

/** Mentions of Rank By AI outside the note and the source lines. */
export function mentionsOutside(md) {
  return md
    .split('\n')
    .filter((l) => !SOURCE_LINE.test(l) && !NOTE_LABEL.test(l))
    .join('\n')
    .match(/rank\s?by\s?ai/gi)?.length ?? 0;
}

/* ------------------------------ words we never use ------------------------------ */

export const BANNED = [
  /\bguarantee[ds]?\b/i, /\bgegarandeerd\b/i, /\bgarantie\b/i,
  /#1\b/, /\bnumber one\b/i, /\bnummer 1\b/i,
  /\bbest\b/i, /\bbeste\b/i,
  /\bfirst\b/i, /\beerste\b/i,
  /\bonly\b/i, /\benige\b/i,
  /\binvisible\b/i, /\bonzichtbaar\b/i,
  /\bleading\b/i, /\btop of\b/i,
  /\bonly today\b/i, /\blast chance\b/i, /\balleen vandaag\b/i, /\blaatste kans\b/i,
  /!/,
];

/** The generator's own questions: quoted as buyers ask them ("beste", "garantie"), so exempt from the word check. */
export function generatorQuestions() {
  const texts = new Set();
  for (const f of readdirSync(FIX).filter((x) => x.startsWith('gen-'))) {
    const q = parseQuestions(readFileSync(join(FIX, f), 'utf8'));
    for (const x of [...(q?.trade ?? []), ...(q?.problem ?? [])]) {
      texts.add(`- ${x.text} (${x.angle})`);
      texts.add(x.text);
    }
  }
  return [...texts].sort((a, b) => b.length - a.length);
}

/** Domains and URLs are data from the index (de10beste.nl): taken out before the word check. */
const DATA = /\bhttps?:\/\/\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:nl|com|be|co|org|net|live|uk|io|ai|example|txt)\b/gi;

/** Every banned word in `text`, with the line it is on. */
export function bannedHits(text, exempt = generatorQuestions()) {
  let t = text;
  for (const q of exempt) t = t.split(q).join(' ');
  t = t.replace(DATA, ' ');
  const hits = [];
  t.split('\n').forEach((line, i) => {
    for (const re of BANNED) if (re.test(line)) hits.push(`${i + 1}: ${re} in “${line.trim().slice(0, 120)}”`);
  });
  return hits;
}

/** A number with a percent sign. Counts, never percentages. */
export const PERCENT = /\d\s?%/;

/** The jargon Dutch text for owners does without. Case-sensitive: the skill id local-aeo-audit is code, not copy. */
export const JARGON_NL = /\b(AEO|GEO)\b/;

/* ------------------------------ names that do not belong in the repo ------------------------------ */

/**
 * SHA-256 of names that must not appear: products of Rank By AI's competitors, and the old brand. Hashed, so this
 * test does not carry the names it looks for. Tokens are lowercase letters and digits; two-word names are hashed
 * with one space.
 */
export const COMPETITOR_HASHES = new Set([
  '4e713814c69e38d52ce8f0bf52aa7edd3cea0c65362c9d0fb6726e0f77aeb51b',
  'd750f652e8f2dd920abb482669351410c4dbdec1f5bbf03aab354357f98ba3e7',
  '10545790035856ee3a1e7edc02b9ffdc46035ed2927c838f33502019affb3bf4',
  '43b013a36ce925ba97a15b5000622dcc1f2dacb0bc1eb9f8a50709c90b0fc877',
  '693975ca109c2d4d1119df95ff016c9c2c6971c3e7d02a72be5b3b5312273161',
  '20fe945b1d4a1481d5e9a994f4ee3ca3a2849e30e7345b5d4f09587083002c3b',
  '50b7110eceb6157fbb15dcef7c2a2fa7fdf4ef79a3b70cac16819adda5b09547',
  '59a2a03e3ad339ad1df0b50e47b0ab319c1984f780643dd7b687c83d62d67903',
  'ad382073e6cf24d3365c68794dfbb08f2dea18a50791c6c19fb2f249078c1108',
  '58f3fb85157fcec0e246475d428b36daffcabfd517bf862199e045c2cfffdc22',
  '6d0442b63b0f7eaf8b6d0910fa1b6d3abd1e6708532320f560378b81b97563de',
  '955db138ad1d81ce25380bbfe2ffae08df9a43c0a41a364df124db228a53d8e4',
  '191735028ff7faf7624d44536854633aba4bc7d6f2bba7e65bb3fb422bd4f476',
  '584ec4d9b0ef04d33f62c1575f19a780cc639d483d4387d82491f70fd233d058',
  '0b5a0ddf197f06c63e828ba99426dc58d82e322065b8c618ac95eb385475f36a',
  '1dcb00a016d32e0ae07206b2112b66707505965e0e428b75acb814de537ee1c6',
  '67496b2e59ec7ae64af5cf181e90f454d2e28dd96cdd8cb9f79458ee4c33b5ca',
  '800d63803f6655d54a2ca21ed52b44724f965a0652ee64aecd9f6f10fb2e3261',
  '180439a451023b39f59ce8021a5f326a559d786af42b728f1fe7d24aa0ab743a',
  'ac811aa0c42fd2e1465d0a6313c0466c97d1e9c947e3f110ce965095acc4162f',
  '6c51c1e5412af179155b02e574325f04beb3aacf75c89441efd361cbeeb7f96a',
  '21605c0df42c02590c7ca55050fcd0f850d4f8b1f5bd90992106be323c6a91d1',
  '8a2fcc00d1d35ca4d12ed93f0eb7bbb5c8bebe1468f27c86e404ba407f1fa37a',
  '00637afd623bf1d92c1f494cccf84cc026ba511fc82b9912ddca69041fb8bd7b',
  '9ce61c08eef981a244b712bd1a9290822c799651fa04a95e653348c136894d12',
]);
export const OLD_BRAND_HASHES = new Set(['673786398c7a7fd2fcde4875415ac37c615ede2b43893f31ec88371ff9438339']);

export const sha = (s) => createHash('sha256').update(s).digest('hex');

/** The tokens of a text (single words and pairs of words) whose hash is in `hashes`. */
export function hashedNameHits(text, hashes) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const hits = new Set();
  for (let i = 0; i < words.length; i++) {
    if (hashes.has(sha(words[i]))) hits.add(words[i]);
    if (i + 1 < words.length && hashes.has(sha(`${words[i]} ${words[i + 1]}`))) hits.add(`${words[i]} ${words[i + 1]}`);
  }
  return [...hits];
}

/* ------------------------------ secrets, phone numbers, addresses ------------------------------ */

export const SECRET_PATTERNS = [
  ['OpenAI-style key', /\bsk-[A-Za-z0-9_-]{16,}/],
  ['Stripe key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{10,}/],
  ['Perplexity key', /\bpplx-[A-Za-z0-9]{16,}/],
  ['Firecrawl key', /\bfc-[A-Za-z0-9]{16,}/],
  ['xAI key', /\bxai-[A-Za-z0-9]{16,}/],
  ['app API key', /\b(?:nb|rb)_live_[A-Za-z0-9_-]{8,}/],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['Google key', /\bAIza[0-9A-Za-z_-]{30,}/],
  ['Bearer token', /\bBearer\s+[A-Za-z0-9._~+/-]{16,}/],
  ['credentials in a URL', /\/\/[^\s/:@]+:[^\s/@]+@/],
  ['login:password', /\b[\w.+-]{2,}:[^\s:@/]{6,}@[\w-]+\.[\w.-]+/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

export const PII_PATTERNS = [
  ['Dutch phone number', /(?:\+31|\b0031|\b0)[\s-]?(?:\(0\)[\s-]?)?[1-9](?:[\s-]?\d){8}\b/],
  ['international phone number', /\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}\b/],
  ['US phone number', /\(\d{3}\)\s?\d{3}-\d{4}\b/],
  ['email address', /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/],
  ['Dutch postcode', /\b[1-9]\d{3}\s?(?!SA|SD|SS)[A-Z]{2}\b/],
];

/** File names that look like lead lists or exports. */
export const LEAD_FILE = /(^|\/)[^/]*(lead|prospect|contacts?)[^/]*$|\.(csv|tsv|xlsx?|numbers)$/i;
