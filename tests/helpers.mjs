/**
 * A fake web for the tests: globalThis.fetch is never called. Each test builds a stub from the fixtures, which are
 * the site's real Markdown (generated from its code under the Rank By AI brand, trimmed) and two fictional sites on
 * the reserved .example domain.
 */
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Net } from '../scripts/lib/net.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const FIX = join(ROOT, 'tests', 'fixtures');
export const fixture = (name) => readFileSync(join(FIX, name), 'utf8');

export const BASE = 'https://rankbyai.live';
export const ALMERE_SITE = 'https://bouwbedrijf-almere.example';
export const UTRECHT_SITE = 'https://dakwerken-utrecht.example';
export const NOW = new Date('2026-12-12T09:00:00Z');

const md = (body, status = 200) => ({ status, type: 'text/markdown; charset=utf-8', body });
const html = (body, status = 200) => ({ status, type: 'text/html; charset=utf-8', body });
const txt = (body, status = 200) => ({ status, type: 'text/plain; charset=utf-8', body });
const notFoundMd = (path) => md(fixture('index-nl-notfound.md').replace('/ai-index/nl/glazenwasser-op-de-maan', path), 404);

/** Every URL the fake web answers. Anything else answers 404 with HTML, the way an unknown page would. */
export function routes() {
  return {
    [`${BASE}/ai-index/nl/aannemer`]: md(fixture('index-nl-aannemer.md')),
    [`${BASE}/ai-index/nl/dakdekker`]: md(fixture('index-nl-dakdekker.md')),
    [`${BASE}/ai-index/nl`]: md(fixture('index-nl.md')),
    [`${BASE}/ai-index/us/seo-agency`]: md(fixture('index-us-cited.md')),
    [`${BASE}/ai-index/nl/glazenwasser`]: notFoundMd('/ai-index/nl/glazenwasser'),
    [`${BASE}/ai-index/nl/roofer`]: notFoundMd('/ai-index/nl/roofer'),
    [`${BASE}/ai-prompt-generator?trade=aannemer&place=Almere&lang=nl`]: md(fixture('gen-aannemer-almere-nl.md')),
    [`${BASE}/ai-prompt-generator?trade=dakdekker&place=Utrecht&lang=nl`]: md(fixture('gen-dakdekker-utrecht-nl.md')),
    [`${BASE}/ai-prompt-generator?trade=glazenwasser&place=Almere&lang=nl`]: md(fixture('gen-glazenwasser-almere-nl.md')),
    [`${BASE}/ai-prompt-generator?trade=roofer&place=Austin&lang=en`]: md(fixture('gen-roofer-austin-en.md')),
    [`${ALMERE_SITE}/`]: html(fixture('site-almere/index.html')),
    [`${ALMERE_SITE}/robots.txt`]: txt(fixture('site-almere/robots.txt')),
    [`${UTRECHT_SITE}/`]: html(fixture('site-utrecht/index.html')),
    [`${UTRECHT_SITE}/robots.txt`]: txt(fixture('site-utrecht/robots.txt')),
    [`${UTRECHT_SITE}/llms.txt`]: txt(fixture('site-utrecht/llms.txt')),
  };
}

/** A stub fetch over `table`, recording every call with its method. */
export function stubFetch(table = routes()) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? 'GET' });
    const hit = table[String(url)];
    if (hit instanceof Error) throw hit;
    const r = hit ?? html('<!doctype html><html><body>Not found</body></html>', 404);
    return {
      status: r.status,
      headers: new Headers({ 'content-type': r.type, ...(r.location ? { location: r.location } : {}) }),
      text: async () => r.body ?? '',
    };
  };
  return { fetch, calls };
}

/**
 * A stub DNS: `dns` maps a host to its addresses. Every other host resolves to a public documentation address
 * (203.0.113.10), so a test never asks a real resolver.
 */
export function stubLookup(dns = {}) {
  return async (host) => (dns[host] ?? ['203.0.113.10']).map((address) => ({ address, family: address.includes(':') ? 6 : 4 }));
}

/** A Net over a stub: every call it makes goes to the stub and is recorded. DNS is stubbed too. */
export function fakeNet(table, dns) {
  const stub = stubFetch(table);
  const net = new Net({ base: BASE, fetch: stub.fetch, lookup: stubLookup(dns) });
  return { net, calls: stub.calls };
}

/** Run `fn` with globalThis.fetch replaced by a stub; restore it after. */
export async function withStubbedGlobalFetch(table, fn) {
  const stub = stubFetch(table);
  const real = globalThis.fetch;
  globalThis.fetch = stub.fetch;
  try {
    return { result: await fn(), calls: stub.calls };
  } finally {
    globalThis.fetch = real;
  }
}

/** A fresh temp folder holding the fixture site's code (one index.html), for the drafts skill. */
export function siteCodeCopy() {
  const dir = mkdtempSync(join(tmpdir(), 'rankbyai-skills-'));
  writeFileSync(join(dir, 'index.html'), fixture('site-code/index.html'));
  return dir;
}
