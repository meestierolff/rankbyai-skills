import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LIFETIME_URL, OWNER_URL } from '../scripts/lib/copy.mjs';
import { audit, lookup, questions, trades } from '../scripts/lib/skills.mjs';
import { page } from '../scripts/lib/drafts.mjs';
import { makeExamples } from './make-examples.mjs';
import { ALMERE_SITE, NOW, UTRECHT_SITE, fakeNet, routes, siteCodeCopy } from './helpers.mjs';
import {
  BANNED, COMPETITOR_HASHES, JARGON_NL, LEAD_FILE, OLD_BRAND_HASHES, PERCENT, PII_PATTERNS, SECRET_PATTERNS,
  bannedHits, copyText, generatorQuestions, stringLiterals, hashedNameHits, isText, lastParagraph, mentionsOutside, notesIn, read, repoFiles, sha,
} from './textrules.mjs';

/** Every report the four skills can end in: each skill, both languages, each audience, and the edge states. */
async function allReports() {
  const out = [];
  for (const lang of ['en', 'nl']) {
    for (const audience of ['owner', 'agency', 'both']) {
      const r = async (name, fn, table) => out.push({ name: `${name} ${lang} ${audience}`, lang, audience, md: (await fn(fakeNet(table).net)).markdown });
      await r('audit', (net) => audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang, audience, now: NOW }));
      await r('audit good site', (net) => audit({ net, site: UTRECHT_SITE, trade: 'dakdekker', place: 'Utrecht', cc: 'nl', lang, audience, now: NOW }));
      await r('audit site alone', (net) => audit({ net, site: ALMERE_SITE, lang, audience, now: NOW }));
      await r('audit index alone', (net) => audit({ net, trade: 'aannemer', place: 'Almere', cc: 'nl', lang, audience, now: NOW }));
      await r('lookup', (net) => lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'nl', lang, audience }));
      await r('lookup not in index', (net) => lookup({ net, trade: 'glazenwasser', place: 'Almere', cc: 'nl', lang, audience }));
      await r('lookup place missing', (net) => lookup({ net, trade: 'dakdekker', place: 'Atlantis', cc: 'nl', lang, audience }));
      await r('lookup unreadable', (net) => lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'be', lang, audience }));
      await r('lookup cited', (net) => lookup({ net, trade: 'seo agency', place: 'Aberdeen', cc: 'us', lang, audience }));
      await r('questions', (net) => questions({ net, trade: 'aannemer', place: 'Almere', lang, qlang: 'nl', audience }));
      await r('questions no problem words', (net) => questions({ net, trade: 'glazenwasser', place: 'Almere', lang, qlang: 'nl', audience }));
      await r('page', (net) => page({ net, dir: siteCodeCopy(), trade: 'aannemer', place: 'Almere', lang, qlang: 'nl', audience, now: NOW }));
      await r('audit home unreadable', (net) => audit({ net, site: 'https://gone.example', trade: 'aannemer', place: 'Almere', cc: 'nl', lang, audience, now: NOW }));
      await r('audit home redirect refused', (net) => audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang, audience, now: NOW }), { ...routes(), [`${ALMERE_SITE}/`]: { status: 302, type: 'text/html', location: 'http://169.254.169.254/latest/', body: '' } });
      await r('questions generator unreadable', (net) => questions({ net, trade: 'loodgieter', place: 'Almere', lang, qlang: 'nl', audience }));
      await r('page dry run', (net) => page({ net, dir: siteCodeCopy(), trade: 'aannemer', place: 'Almere', lang, qlang: 'nl', audience, dryRun: true, now: NOW }));
      await r('page generator unreadable', (net) => page({ net, dir: siteCodeCopy(), trade: 'loodgieter', place: 'Almere', lang, qlang: 'nl', audience, now: NOW }));
    }
  }
  return out;
}

/**
 * The operator playbook skill is a reference for SEO work, not copy that speaks to buyers: its search formats and
 * thresholds need "best", "first", "only" and percentages, and it credits its author's company and names the backlink
 * tool its script runs on. It keeps the rules on keys, personal data and the old brand (as in the app repo's plugin test).
 */
const PLAYBOOK_DIR = 'plugins/rankbyai/skills/jacky-chou-seo-ai-playbook/';

/** The text our own copy lives in: READMEs, skills, the script's sentences and the sample outputs. */
function copyFiles() {
  return repoFiles().filter((f) => !f.startsWith(PLAYBOOK_DIR)).filter((f) => (/\.md$/.test(f) && !f.startsWith('tests/fixtures/')) || f === 'scripts/lib/copy.mjs' || f === 'scripts/lib/drafts.mjs' || /plugin\.json$|marketplace\.json$/.test(f));
}

describe('the one note at the end', () => {
  it('every report ends with exactly one note, labelled as from Rank By AI, with a link carrying ?ref=skill', async () => {
    for (const r of await allReports()) {
      assert.equal(notesIn(r.md), 1, r.name);
      const last = lastParagraph(r.md);
      assert.equal(notesIn(last), 1, `${r.name}: the note is the last paragraph`);
      const links = last.match(/https:\/\/rankbyai\.live\/\S*/g) ?? [];
      assert.ok(links.length >= 1, r.name);
      for (const l of links) assert.match(l, /\?ref=skill$/, r.name);
      if (r.audience === 'owner') assert.deepEqual(links, [OWNER_URL], r.name);
      if (r.audience === 'agency') assert.deepEqual(links, [LIFETIME_URL], r.name);
      if (r.audience === 'both') assert.deepEqual(links, [OWNER_URL, LIFETIME_URL], r.name);
      assert.ok(last.length < 600, `${r.name}: the note is short (${last.length} characters)`);
    }
  });

  it('the two skills without a script report end their example with one neutral line, and name Rank By AI nowhere else in it', () => {
    const LINE = /^Live data and automation: \[Rank By AI MCP\]\(https:\/\/rankbyai\.live\/mcp\?ref=skill&utm_source=github&utm_medium=skill&utm_campaign=RB01[01]\)$/;
    for (const s of ['ai-visibility-weekly-system', 'social-corroboration-check']) {
      const example = read(`skills/${s}/SKILL.md`).split('\n## Example\n')[1].match(/```markdown\n([\s\S]*?)\n```/)[1];
      assert.match(lastParagraph(example), LINE, s);
      assert.equal(example.match(/rank\s?by\s?ai/gi).length, 2, `${s}: the name and its address in that line, nothing more`);
      assert.match(read(`skills/${s}/SKILL.md`), /Live data en automatisering:/, `${s}: the line in Dutch`);
    }
  });

  it('Rank By AI is named nowhere outside the note and the source lines (counted: 0)', async () => {
    for (const r of await allReports()) assert.equal(mentionsOutside(r.md), 0, `${r.name}\n${r.md}`);
  });

  it('the list of trades is a helper, not a report: no note, and Rank By AI only in its source line', async () => {
    for (const lang of ['en', 'nl']) {
      const md = (await trades({ net: fakeNet().net, lang, cc: 'nl' })).markdown;
      assert.match(md, /aannemer/);
      assert.equal(notesIn(md), 0, lang);
      assert.equal(mentionsOutside(md), 0, `${lang}\n${md}`);
      assert.deepEqual(bannedHits(md), [], lang);
      assert.doesNotMatch(md, PERCENT, lang);
    }
  });

  it('the count is real: a mention in the body is found', () => {
    assert.equal(mentionsOutside('# Title\n\nTry Rank By AI for this.\n\nSource: Rank By AI’s citation index.\n\n---\n\n*Note from Rank By AI, the maker of this skill.* x'), 1);
    assert.equal(notesIn('*Note from Rank By AI, the maker of this skill.* a\n\n*Note from Rank By AI, the maker of this skill.* b'), 2);
  });

  it('the drafts for the business’s own site never name Rank By AI', async () => {
    const { files } = await makeExamples();
    const drafts = Object.entries(files).filter(([f]) => f.includes('-drafts/'));
    assert.ok(drafts.length >= 8);
    for (const [f, text] of drafts) assert.doesNotMatch(text, /rankbyai/i, f);
  });
});

describe('words, numbers and claims', () => {
  it('the word check catches each banned word and urgency (positive control)', () => {
    for (const s of ['We are #1 here', 'gegarandeerd resultaat', 'the best choice', 'de beste keuze', 'be first in line', 'de eerste plek', 'the only tool', 'de enige', 'invisible to AI', 'onzichtbaar', 'the leading tool', 'top of ChatGPT', 'last chance', 'alleen vandaag', 'laatste kans', 'Wow!', 'a guarantee', 'met garantie']) {
      assert.ok(bannedHits(s, []).length > 0, s);
    }
    assert.ok(BANNED.length >= 15);
    assert.deepEqual(stringLiterals("if (!a) f('Wow!', /x'y/g) // it's"), ['Wow!'], 'the script copy is read as its strings, code and comments left out');
  });

  it('no banned word, urgency or exclamation mark in the READMEs, the skills, the script’s copy and the manifests', () => {
    const files = copyFiles();
    assert.ok(files.includes('README.md') && files.includes('README.nl.md') && files.includes('skills/local-aeo-audit/SKILL.md'));
    for (const f of files) assert.deepEqual(bannedHits(copyText(f)), [], f);
    assert.ok(copyText('scripts/lib/copy.mjs').includes('Note from Rank By AI, the maker of this skill.'), 'the copy is read');
  });

  it('no banned word in any report; the generator’s own questions (“Wie is de beste …”) are the exception, quoted as buyers ask', async () => {
    assert.ok(generatorQuestions().some((q) => /\bbeste\b/.test(q)), 'the exception is real');
    for (const r of await allReports()) assert.deepEqual(bannedHits(r.md), [], r.name);
  });

  it('counts, never percentages: no report and no copy has a number with %', async () => {
    assert.ok(PERCENT.test('named in 12% of answers'));
    for (const r of await allReports()) assert.doesNotMatch(r.md, PERCENT, r.name);
    for (const f of copyFiles()) assert.doesNotMatch(copyText(f), PERCENT, f);
  });

  it('says answers vary and makes no ranking promise', async () => {
    for (const r of await allReports()) {
      if (/^(page|questions)/.test(r.name)) continue;
      if (/unreadable|not in index/.test(r.name)) continue;
      assert.match(r.md, r.lang === 'nl' ? /verschillen per keer/ : /vary from one time to the next/, r.name);
    }
  });

  it('Dutch text for owners has no AEO or GEO: the Dutch README and every Dutch report', async () => {
    assert.ok(JARGON_NL.test('een AEO-audit'));
    assert.doesNotMatch(read('README.nl.md'), JARGON_NL);
    for (const r of (await allReports()).filter((x) => x.lang === 'nl')) assert.doesNotMatch(r.md, JARGON_NL, r.name);
  });

  it('Dutch copy uses the curly apostrophe ’', async () => {
    const dutch = [read('README.nl.md'), ...(await allReports()).filter((x) => x.lang === 'nl').map((x) => x.md)].join('\n');
    assert.match(dutch, /’/);
    assert.doesNotMatch(dutch.replace(/`[^`]*`|```[\s\S]*?```/g, '').replace(/https?:\/\/\S+/g, ''), /[a-z]'[a-z]/i);
  });
});

describe('what is not in the repo', () => {
  it('no product name of Rank By AI’s competitors, and not the old brand (names hashed, positive control included)', () => {
    const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
    assert.ok(COMPETITOR_HASHES.size >= 20);
    assert.ok(hashedNameHits(`try ${rot13('crrp')} now`, COMPETITOR_HASHES).length === 1, 'the check finds a name');
    assert.ok(hashedNameHits(`was ${rot13('anzrqol')} before`, OLD_BRAND_HASHES).length === 1, 'the check finds the old brand');
    assert.equal(sha('x').length, 64);
    for (const f of repoFiles().filter(isText)) {
      if (!f.startsWith(PLAYBOOK_DIR)) assert.deepEqual(hashedNameHits(read(f), COMPETITOR_HASHES), [], f);
      assert.deepEqual(hashedNameHits(read(f), OLD_BRAND_HASHES), [], f);
    }
  });

  it('no key-shaped string, no phone number, no email address, no postcode and no lead file (positive controls included)', () => {
    const controls = {
      'OpenAI-style key': `s${'k'}-${'a1B2'.repeat(6)}`,
      'Stripe key': `${'sk'}_live_${'a1'.repeat(8)}`,
      'Perplexity key': `${'pplx'}-${'a1'.repeat(10)}`,
      'Firecrawl key': `${'fc'}-${'0f'.repeat(10)}`,
      'xAI key': `${'xai'}-${'Z9'.repeat(10)}`,
      'app API key': `${'rb'}_live_${'k'.repeat(12)}`,
      'AWS key': `${'AKIA'}${'ABCD1234'.repeat(2)}`,
      'GitHub token': `${'ghp'}_${'x'.repeat(24)}`,
      'Google key': `${'AIza'}${'y'.repeat(32)}`,
      'Bearer token': `Authorization: ${'Bearer'} ${'t0ken.'.repeat(4)}`,
      'credentials in a URL': ['https://user:s3cret', 'host.example/'].join(String.fromCharCode(64)),
      'login:password': ['mees:hunter22', 'mail.example'].join(String.fromCharCode(64)),
      'private key': `-----BEGIN ${'RSA PRIVATE'} KEY-----`,
      'Dutch phone number': `bel ${'06'}-${'12345678'}`,
      'international phone number': `${'+31'} 20 ${'123'} ${'4567'}`,
      'US phone number': `(${'512'}) ${'555'}-${'0199'}`,
      'email address': ['info', 'bedrijf.nl'].join(String.fromCharCode(64)),
      'Dutch postcode': `${'1234'} ${'AB'} Almere`,
    };
    for (const [name, re] of [...SECRET_PATTERNS, ...PII_PATTERNS]) assert.match(controls[name], re, `control for ${name}`);
    for (const f of repoFiles()) assert.doesNotMatch(f, LEAD_FILE, f);
    assert.match('data/leads-NL.csv', LEAD_FILE);
    for (const f of repoFiles().filter(isText)) {
      const text = read(f);
      for (const [name, re] of [...SECRET_PATTERNS, ...PII_PATTERNS]) assert.doesNotMatch(text, re, `${name} in ${f}`);
    }
  });

  it('no path of this machine and no link to the old private repo', () => {
    for (const f of repoFiles().filter(isText)) {
      const text = read(f);
      assert.doesNotMatch(text, /\/Users\/|\/private\/tmp|\/var\/folders/, f);
      assert.doesNotMatch(text, /meestierolff\/rankbyai(?!-skills)/, f);
    }
  });
});
