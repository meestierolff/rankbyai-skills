import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { Net } from '../scripts/lib/net.mjs';
import { run } from '../scripts/rankbyai.mjs';
import { makeExamples, RUNS } from './make-examples.mjs';
import { ALMERE_SITE, BASE, ROOT, routes, withStubbedGlobalFetch } from './helpers.mjs';

/** The public pages the skills may read, and the user's own site: nothing else. */
const ALLOWED = [
  /^https:\/\/rankbyai\.live\/ai-index\/[a-z]{2}(\/[a-z0-9-]+)?$/,
  /^https:\/\/rankbyai\.live\/ai-prompt-generator\?trade=[^&]+&place=[^&]+&lang=(nl|en)$/,
  /^https:\/\/bouwbedrijf-almere\.example\/(robots\.txt|llms\.txt)?$/,
];

describe('network calls', () => {
  it('each skill, on its example, calls the public Rank By AI pages and the user’s site, and nothing else', async () => {
    const { calls } = await makeExamples();
    const expected = {
      'local-aeo-audit': [`${BASE}/ai-index/nl/aannemer`, `${ALMERE_SITE}/`, `${ALMERE_SITE}/robots.txt`, `${ALMERE_SITE}/llms.txt`],
      'citation-index-lookup': null,
      'buyer-questions': null,
      'local-business-page': null,
    };
    for (const r of RUNS) {
      const urls = calls[r.file];
      assert.ok(urls.length >= 1, r.file);
      for (const u of urls) assert.ok(ALLOWED.some((re) => re.test(u)), `${r.file} called ${u}`);
      if (r.skill === 'local-aeo-audit') assert.deepEqual(urls, expected[r.skill]);
      if (r.skill === 'citation-index-lookup' || r.skill === 'buyer-questions' || r.skill === 'local-business-page') assert.equal(urls.length, 1, `${r.file}: ${urls}`);
    }
  });

  it('uses GET for every call', async () => {
    const { calls } = await withStubbedGlobalFetch(routes(), () => run(['audit', '--site', ALMERE_SITE, '--trade', 'aannemer', '--place', 'Almere', '--cc', 'nl']));
    assert.equal(calls.length, 4);
    for (const c of calls) assert.equal(c.method, 'GET');
  });

  it('refuses anything but the public pages and the user’s own site, before sending it', async () => {
    let sent = 0;
    const net = new Net({ base: BASE, fetch: async () => { sent++; return new Response(''); } });
    net.allowSite(ALMERE_SITE);
    for (const url of [
      'https://api.dataforseo.com/v3/serp/google/organic/live/advanced',
      'https://api.firecrawl.dev/v1/scrape',
      'https://api.openai.com/v1/responses',
      `${BASE}/api/mcp`,
      `${BASE}/dashboard`,
      `${BASE}/ai-index/nl/dakdekker?x=1`,
      `${ALMERE_SITE}/contact`,
      'https://werkspot.nl/',
    ]) {
      assert.equal(net.allowed(url), false, url);
      await assert.rejects(net.get(url), /Refused/);
    }
    assert.equal(sent, 0);
  });

  it('does not follow a redirect from the index to another site', async () => {
    const table = { [`${BASE}/ai-index/nl/dakdekker`]: { status: 302, type: 'text/html', location: 'https://elsewhere.example/x', body: '' } };
    const { result, calls } = await withStubbedGlobalFetch(table, () => run(['lookup', 'dakdekker', 'Utrecht', '--cc', 'nl']));
    assert.deepEqual(calls.map((c) => c.url), [`${BASE}/ai-index/nl/dakdekker`]);
    assert.match(result.out, /could not be read/);
  });

  it('takes the base URL from --base for testing, and still reads nothing else', async () => {
    const table = { 'http://localhost:3000/ai-index/nl/dakdekker': routes()[`${BASE}/ai-index/nl/dakdekker`] };
    const { result, calls } = await withStubbedGlobalFetch(table, () => run(['lookup', 'dakdekker', 'Utrecht', '--cc', 'nl', '--base', 'http://localhost:3000']));
    assert.deepEqual(calls.map((c) => c.url), ['http://localhost:3000/ai-index/nl/dakdekker']);
    assert.match(result.out, /2 of 2 searches/);
  });

  it('the scripts hold no paid API, no key, no POST and no child process', () => {
    const dir = join(ROOT, 'scripts');
    const files = [join(dir, 'rankbyai.mjs'), ...readdirSync(join(dir, 'lib')).map((f) => join(dir, 'lib', f))];
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      assert.doesNotMatch(src, /dataforseo|firecrawl|openai\.com|perplexity\.ai\/|api\.x\.ai|anthropic\.com/i, f);
      assert.doesNotMatch(src, /child_process|execSync|spawn\(/, f);
      assert.doesNotMatch(src, /method:\s*['"](POST|PUT|PATCH|DELETE)/i, f);
      assert.doesNotMatch(src, /Authorization|api[_-]?key/i, f);
      for (const m of src.matchAll(/process\.env\.([A-Z_]+)/g)) assert.equal(m[1], 'RANKBYAI_BASE', f);
    }
  });
});
