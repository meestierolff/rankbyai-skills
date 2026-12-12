/**
 * Every network call the skills make goes through Net.get: GET only, and only to
 *   - the public index and prompt generator pages under the base URL (/ai-index…, /ai-prompt-generator), or
 *   - the user's own site: the home page they gave, /robots.txt and /llms.txt.
 * Anything else is refused before it is sent. No key, no account, no paid call.
 *
 * A redirect of the home page is followed to the same host, or to its www or bare counterpart, and never from https
 * to http. A counterpart host must not resolve to a loopback, private or link-local address. A host the user typed
 * is theirs to choose, local or not.
 */
import { lookup as dnsLookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export const DEFAULT_BASE = 'https://rankbyai.live';
const UA = 'rankbyai-skills/1.0 (open source skill; reads public pages only)';
const MAX_REDIRECTS = 5;
/** The most of one answer that is read. Past it the download stops: a page cannot fill the memory. */
export const MAX_BYTES = 2_000_000;

/**
 * The body as text, at most `maxBytes` of it. The stream is read piece by piece and cancelled once the limit is
 * reached, so a large or endless answer is never held whole. An answer without a stream (a stub) is read as text.
 */
export async function readCapped(res, maxBytes = MAX_BYTES) {
  const reader = res.body?.getReader?.();
  if (!reader) return String(await res.text()).slice(0, maxBytes);
  const decoder = new TextDecoder();
  let out = '';
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const room = maxBytes - bytes;
      const piece = value.byteLength > room ? value.subarray(0, room) : value;
      bytes += piece.byteLength;
      out += decoder.decode(piece, { stream: true });
      if (bytes >= maxBytes) {
        await reader.cancel().catch(() => {});
        break;
      }
    }
  } finally {
    reader.releaseLock?.();
  }
  return out + decoder.decode();
}

/** The base URL: the flag, then RANKBYAI_BASE, then the default. Only its origin is used. */
export function baseOrigin(flag) {
  const raw = flag || process.env.RANKBYAI_BASE || DEFAULT_BASE;
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`Not a URL: ${raw}`);
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error(`Not an http(s) URL: ${raw}`);
  return u.origin;
}

/** A site as the user typed it ("example.nl", "https://www.example.nl/") as a URL. */
export function siteUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) throw new Error('No site given.');
  const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error(`Not an http(s) URL: ${raw}`);
  u.hash = '';
  return u;
}

/** Is this IP address loopback, private, link-local, unique-local, unspecified or shared (carrier-grade NAT)? */
export function isPrivateAddress(ip) {
  const a = String(ip).toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '');
  const v = isIP(a);
  if (v === 4) {
    const [p, q] = a.split('.').map(Number);
    return p === 0 || p === 10 || p === 127 || (p === 169 && q === 254) || (p === 172 && q >= 16 && q <= 31) || (p === 192 && q === 168) || (p === 100 && q >= 64 && q <= 127);
  }
  if (v !== 6) return false;
  const mapped = a.match(/^::ffff:(?:0:)?(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateAddress(mapped[1]);
  const hex = a.match(/^::ffff:(?:0:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (hex) {
    const n = (parseInt(hex[1], 16) << 16) | parseInt(hex[2], 16);
    return isPrivateAddress([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'));
  }
  if (a === '::' || a === '::1') return true;
  const first = parseInt(a.split(':')[0] || '0', 16);
  return (first & 0xfe00) === 0xfc00 || (first & 0xffc0) === 0xfe80;
}

const bare = (host) => host.toLowerCase().replace(/^www\./, '');
/** The host as the URL parser writes it, without IPv6 brackets. */
const hostOf = (u) => u.hostname.replace(/^\[|\]$/g, '');

/** A redirect target, as the owner may see it in the report: the host, nothing from the path or the query. */
export function shownHost(url) {
  try {
    return new URL(url).host.replace(/[^a-z0-9.:\-[\]]/gi, '').slice(0, 80) || 'another address';
  } catch {
    return 'another address';
  }
}

const INDEX_PATH = /^\/ai-index(\/[a-z]{2}(\/[a-z0-9-]+)?)?$/;
const SITE_PATHS = new Set(['/robots.txt', '/llms.txt']);

export class Net {
  /**
   * @param {{ base: string, fetch?: typeof fetch, lookup?: (host: string) => Promise<Array<{ address: string }>> }} opts
   *   `fetch` defaults to globalThis.fetch at call time and `lookup` to node:dns, so a test can stub both.
   */
  constructor({ base, fetch, lookup } = {}) {
    this.base = baseOrigin(base);
    this.fetchImpl = fetch;
    /** DNS, for the private-address check of a redirect to a www or bare counterpart. A test passes a stub. */
    this.lookup = lookup ?? ((host) => dnsLookup(host, { all: true, verbatim: true }));
    /** Hosts the user typed themselves: theirs to choose, even on their own network. */
    this.typedHosts = new Set();
    /** Origins of the user's site, with the exact home URL they gave (and where it redirected). */
    this.siteOrigins = new Set();
    this.siteHomes = new Set();
    /** Every URL requested, in order: what the tests count. */
    this.calls = [];
  }

  /**
   * Allow the user's site: its home URL, and /robots.txt and /llms.txt on the same origin. `typed` marks the address
   * the user gave, as opposed to one a redirect led to.
   */
  allowSite(url, { typed = false } = {}) {
    const u = new URL(url);
    this.siteOrigins.add(u.origin);
    this.siteHomes.add(u.href);
    if (typed) this.typedHosts.add(hostOf(u).toLowerCase());
  }

  /**
   * Why a redirect of the home page from `from` to `next` is not followed (a code: not-web, downgrade, login,
   * other-site, other-port, private, no-dns), or null when it may be. `start` is the address the user gave.
   */
  async homeRedirectProblem(start, from, next) {
    const s = new URL(start);
    const f = new URL(from);
    const n = new URL(next);
    if (n.protocol !== 'https:' && n.protocol !== 'http:') return 'not-web';
    if (n.username || n.password) return 'login';
    const startHost = hostOf(s).toLowerCase();
    const nextHost = hostOf(n).toLowerCase();
    if (nextHost !== startHost && bare(nextHost) !== bare(startHost)) return 'other-site';
    if (f.protocol === 'https:' && n.protocol === 'http:') return 'downgrade';
    const port = (u) => u.port || (u.protocol === 'https:' ? '443' : '80');
    if (port(n) !== port(s) && !(port(s) === '80' && port(n) === '443')) return 'other-port';
    if (this.typedHosts.has(nextHost)) return null;
    if (isIP(nextHost)) return isPrivateAddress(nextHost) ? 'private' : null;
    let addresses;
    try {
      addresses = await this.lookup(nextHost);
    } catch {
      return 'no-dns';
    }
    const list = (Array.isArray(addresses) ? addresses : [addresses]).map((x) => (typeof x === 'string' ? x : x?.address));
    if (!list.length || list.some((ip) => !ip || isPrivateAddress(ip))) return 'private';
    return null;
  }

  /** Is this URL one the skills may read? */
  allowed(url) {
    let u;
    try {
      u = new URL(url);
    } catch {
      return false;
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (u.origin === this.base) {
      if (INDEX_PATH.test(u.pathname) && !u.search) return true;
      if (u.pathname === '/ai-prompt-generator') return true;
    }
    if (this.siteOrigins.has(u.origin)) {
      if (SITE_PATHS.has(u.pathname) && !u.search) return true;
      if (this.siteHomes.has(u.href)) return true;
    }
    return false;
  }

  /**
   * GET a page. Redirects are followed by hand, at most five, and each hop must be allowed too. For the user's home
   * page (`home: true`) a redirect may move to another path or origin of their own choosing; that origin then counts
   * as their site.
   * @returns {Promise<{ ok: boolean, status: number|null, url: string, type: string, text: string, error?: string, redirect?: { host: string, why: string } }>}
   */
  async get(url, { accept = 'text/markdown', home = false, maxBytes = MAX_BYTES, timeoutMs = 15_000 } = {}) {
    let current = url;
    if (!this.allowed(current)) throw new Error(`Refused: ${current} is not one of the public pages these skills read.`);
    const doFetch = this.fetchImpl ?? globalThis.fetch;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      this.calls.push(current);
      let res;
      try {
        res = await doFetch(current, {
          method: 'GET',
          headers: { Accept: accept, 'User-Agent': UA },
          redirect: 'manual',
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (e) {
        return { ok: false, status: null, url: current, type: '', text: '', error: e?.name === 'TimeoutError' ? 'no answer within 15 seconds' : String(e?.message || e) };
      }
      const location = res.headers?.get?.('location');
      if (res.status >= 300 && res.status < 400 && location) {
        let next;
        try {
          next = new URL(location, current).href;
        } catch {
          return { ok: false, status: res.status, url: current, type: '', text: '', error: 'redirect not followed: invalid', redirect: { host: 'another address', why: 'invalid' } };
        }
        const refused = (why) => ({ ok: false, status: res.status, url: current, type: '', text: '', error: `redirect to ${shownHost(next)} not followed: ${why}`, redirect: { host: shownHost(next), why } });
        if (home) {
          const why = await this.homeRedirectProblem(url, current, next);
          if (why) return refused(why);
          this.allowSite(next);
        }
        if (!this.allowed(next)) return refused('not-read');
        current = next;
        continue;
      }
      const text = await readCapped(res, maxBytes);
      return { ok: res.status >= 200 && res.status < 300, status: res.status, url: current, type: res.headers?.get?.('content-type') ?? '', text };
    }
    return { ok: false, status: null, url: current, type: '', text: '', error: 'too many redirects' };
  }
}
