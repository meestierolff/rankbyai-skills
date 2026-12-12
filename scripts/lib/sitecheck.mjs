/**
 * The site check: three GETs on the user's own site (the home page, /robots.txt, /llms.txt) and what they say.
 * It reports what it saw, as yes/no with the reason, never a score. The robots.txt rules and the crawler list follow
 * the free crawler checker on the site, so both give the same answer.
 */
import { siteUrl } from './net.mjs';
import { fold, mentions, safePath } from './text.mjs';

/* ------------------------------ robots.txt ------------------------------ */

export function parseRobots(text) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const rawLine of String(text ?? '').split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const field = m[1].toLowerCase();
    const value = m[2].trim();
    if (field === 'user-agent') {
      if (!cur || !lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (field === 'allow' || field === 'disallow') {
      if (cur) cur.rules.push({ allow: field === 'allow', path: value });
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return { groups };
}

const patternMatches = (pattern, path) => {
  if (!pattern) return false;
  const anchored = pattern.endsWith('$');
  const body = (anchored ? pattern.slice(0, -1) : pattern).split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${body}${anchored ? '$' : ''}`).test(path);
};

/** May this crawler fetch the path? Its own groups if it has any, else the `*` group. Longest rule wins; on a tie, allow. */
export function robotsAllows(robots, token, path = '/') {
  const t = token.toLowerCase();
  const own = robots.groups.filter((g) => g.agents.includes(t));
  const rules = (own.length ? own : robots.groups.filter((g) => g.agents.includes('*'))).flatMap((g) => g.rules);
  let winner = null;
  for (const r of rules) {
    if (!patternMatches(r.path, path)) continue;
    const len = r.path.length;
    if (!winner || len > winner.len || (len === winner.len && r.allow)) winner = { allow: r.allow, len };
  }
  return winner ? winner.allow : true;
}

/** The crawlers that matter for being found. Blocking a training crawler is a fair choice and never a fix. */
export const BOTS = [
  { token: 'Googlebot', who: 'Google Search and AI Overviews', purpose: 'search' },
  { token: 'Bingbot', who: 'Bing, Copilot, and the index ChatGPT search leans on', purpose: 'search' },
  { token: 'OAI-SearchBot', who: 'ChatGPT search', purpose: 'answers' },
  { token: 'ChatGPT-User', who: 'ChatGPT opening a page for a user', purpose: 'answers' },
  { token: 'PerplexityBot', who: 'Perplexity', purpose: 'answers' },
  { token: 'Claude-SearchBot', who: 'Claude search', purpose: 'answers' },
  { token: 'Claude-User', who: 'Claude opening a page for a user', purpose: 'answers' },
  { token: 'Applebot', who: 'Siri and Spotlight', purpose: 'search' },
  { token: 'GPTBot', who: 'OpenAI model training', purpose: 'training' },
  { token: 'ClaudeBot', who: 'Anthropic model training', purpose: 'training' },
  { token: 'Google-Extended', who: 'Gemini model training', purpose: 'training' },
  { token: 'CCBot', who: 'Common Crawl', purpose: 'training' },
];

/* ------------------------------ reading HTML in linear time ------------------------------ */
/* Someone else's page: walk it with indexOf and cap tag length, so a crafted page cannot make a regex run for seconds. */

const TAG_MAX = 1_000;

export function tagsOf(html, name, max = 500, lower = html.toLowerCase()) {
  const out = [];
  const needle = `<${name}`;
  let i = 0;
  while (out.length < max) {
    const j = lower.indexOf(needle, i);
    if (j < 0) break;
    const c = lower.charCodeAt(j + needle.length);
    if (!(c === 32 || c === 9 || c === 10 || c === 13 || c === 47 || c === 62)) { i = j + needle.length; continue; }
    const gt = lower.indexOf('>', j);
    if (gt < 0) break;
    if (gt - j > TAG_MAX) { i = gt - TAG_MAX; continue; }
    out.push({ tag: html.slice(j, gt + 1), start: j, end: gt + 1 });
    i = gt + 1;
  }
  return out;
}

export function elementsOf(html, name, max = 200, cap = 300_000, lower = html.toLowerCase()) {
  const out = [];
  let close = -1;
  for (const t of tagsOf(html, name, max, lower)) {
    if (close < t.end) close = lower.indexOf(`</${name}`, t.end);
    if (close < 0) break;
    if (close - t.end <= cap) out.push({ tag: t.tag, inner: html.slice(t.end, close) });
  }
  return out;
}

export function textOf(html) {
  let kept = html;
  for (const name of ['script', 'style', 'noscript', 'svg', 'template']) {
    const lower = kept.toLowerCase();
    let out = '';
    let i = 0;
    for (;;) {
      const j = lower.indexOf(`<${name}`, i);
      if (j < 0) { out += kept.slice(i); break; }
      const k = lower.indexOf(`</${name}`, j);
      if (k < 0) { out += kept.slice(i); break; }
      const gt = lower.indexOf('>', k);
      out += `${kept.slice(i, j)} `;
      i = gt < 0 ? kept.length : gt + 1;
    }
    kept = out;
  }
  let text = '';
  let i = 0;
  for (;;) {
    const lt = kept.indexOf('<', i);
    if (lt < 0) { text += kept.slice(i); break; }
    text += `${kept.slice(i, lt)} `;
    const gt = kept.indexOf('>', lt);
    if (gt < 0) break;
    i = gt + 1;
  }
  return text;
}

export const decode = (s) =>
  String(s ?? '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n) || 32)).replace(/\s+/g, ' ').trim();

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? '') : null;
};

/** The title, the main heading (the page's h1) and the links, each marked when it sits in a nav or header. */
export function readHome(html) {
  const page = String(html ?? '').slice(0, 1_500_000);
  const title = decode(elementsOf(page.slice(0, 200_000), 'title', 1, 10_000)[0]?.inner ?? '');
  const h1 = decode(textOf(elementsOf(page, 'h1', 5, 20_000)[0]?.inner ?? ''));
  const toLink = (e) => ({ text: decode(textOf(e.inner)) || attr(e.tag, 'aria-label') || attr(e.tag, 'title') || '', href: attr(e.tag, 'href') ?? '' });
  // The menu: the links in the nav elements, else in the header (a nav usually sits inside the header: read it once).
  const anchorsIn = (name, max) => elementsOf(page, name, max).flatMap((e) => elementsOf(e.inner, 'a', 200, 5_000).map(toLink));
  const navLinks = anchorsIn('nav', 20);
  const menu = navLinks.length ? navLinks : anchorsIn('header', 5);
  const links = elementsOf(page, 'a', 800, 5_000).map(toLink);
  return { title, h1, menu: menu.length ? menu : links, menuFound: menu.length > 0, links };
}

/* ------------------------------ the checks ------------------------------ */

/** What a link in the menu must say for each kind of proof (link text or address, Dutch or English). */
const PROOF = {
  projects: /\b(projecten|project|projects|portfolio|realisaties|referenties|ons werk|our work)\b/,
  reviews: /\b(reviews|review|beoordelingen|ervaringen|klantervaringen|testimonials|testimonial|recensies)\b/,
  about: /\b(over ons|over mij|about|about us|team|ons team|wie zijn wij|wie zijn we)\b/,
};

/** A page title or address that ranks a trade: the words buyers and list sites use. */
const RANKING = /\b(beste|best|top \d+|top\d+|nummer 1|number 1)\b/;

const pathWords = (href) => {
  try {
    return fold(decodeURIComponent(new URL(href, 'https://x.invalid/').pathname));
  } catch {
    return fold(href);
  }
};

const bareHost = (h) => h.toLowerCase().replace(/^www\./, '');

function sameSite(href, origin) {
  if (!href || /^(mailto|tel|javascript|data):/i.test(href) || href.startsWith('#')) return false;
  try {
    return bareHost(new URL(href, origin).hostname) === bareHost(new URL(origin).hostname);
  } catch {
    return false;
  }
}

/**
 * Run the check. Three GETs at most: the home page, then /robots.txt and /llms.txt on the origin it ended on.
 * Never throws for a site that does not answer: that is a result too.
 */
export async function checkSite(net, rawSite, { trade = '', place = '', now = new Date() } = {}) {
  const start = siteUrl(rawSite);
  net.allowSite(start.href, { typed: true });
  const home = await net.get(start.href, { accept: 'text/html,application/xhtml+xml', home: true });
  const finalUrl = home.url || start.href;
  const origin = new URL(finalUrl).origin;
  const isHtml = (r) => /html/i.test(r.type) || (!r.type && /<html|<!doctype html/i.test(r.text.slice(0, 2_000)));
  const readable = home.ok && isHtml(home);
  let robotsText = null;
  let llms = null;
  if (home.status !== null) {
    net.allowSite(`${origin}/`);
    const [r, l] = [await net.get(`${origin}/robots.txt`, { accept: 'text/plain' }), await net.get(`${origin}/llms.txt`, { accept: 'text/plain, text/markdown' })];
    const plain = (x) => x.ok && !/<html|<!doctype/i.test(x.text.slice(0, 500));
    robotsText = plain(r) ? r.text : null;
    llms = plain(l) && l.text.trim().length > 20;
  }

  const checks = [];
  const add = (c) => checks.push(c);
  add({ key: 'reach', good: readable, status: home.status, error: home.error ?? null, redirect: home.redirect ?? null, url: finalUrl });

  // Trade and place in the title or the main heading.
  if (!readable) add({ key: 'clarity', good: null, reason: 'unread' });
  else if (!trade || !place) add({ key: 'clarity', good: null, reason: 'no-input' });
  else {
    const page = readHome(home.text);
    const t = { trade: mentions(page.title, trade, { prefix: true }), place: mentions(page.title, place) };
    const h = { trade: mentions(page.h1, trade, { prefix: true }), place: mentions(page.h1, place) };
    add({ key: 'clarity', good: (t.trade && t.place) || (h.trade && h.place), title: page.title, h1: page.h1, inTitle: t, inHeading: h });
  }

  // Proof in the menu, and a ranking list on the site itself.
  if (!readable) {
    add({ key: 'menu', good: null, reason: 'unread' });
    add({ key: 'selfList', good: null, reason: 'unread' });
  } else {
    const page = readHome(home.text);
    const found = {};
    for (const [kind, re] of Object.entries(PROOF)) {
      const hit = page.menu.find((l) => re.test(fold(l.text)) || re.test(pathWords(l.href)));
      if (hit) found[kind] = hit.text || safePath(hit.href, origin);
    }
    const missing = Object.keys(PROOF).filter((k) => !found[k]);
    add({ key: 'menu', good: missing.length === 0, found, missing, fromNav: page.menuFound });
    const lists = page.links.filter((l) => {
      if (!sameSite(l.href, origin)) return false;
      const words = `${fold(l.text)} ${pathWords(l.href)}`;
      if (!RANKING.test(words)) return false;
      return trade ? mentions(words, trade, { prefix: true }) : true;
    });
    const seen = new Set();
    const unique = lists.filter((l) => (seen.has(l.href) ? false : seen.add(l.href)));
    // The page chose these links: the report gets their text (quoted) and a short path, never the raw address.
    const shown = unique.slice(0, 3).map((l) => ({ text: l.text, path: safePath(l.href, origin) }));
    add({ key: 'selfList', good: unique.length === 0, links: shown, seen: unique.length, of: page.links.length });
  }

  // Crawlers, robots.txt, llms.txt.
  if (home.status === null) {
    add({ key: 'crawlers', good: null, reason: 'unread' });
    add({ key: 'robots', good: null, reason: 'unread' });
    add({ key: 'llms', good: null, reason: 'unread' });
  } else {
    const robots = parseRobots(robotsText ?? '');
    const bots = BOTS.map((b) => ({ ...b, allowed: robotsAllows(robots, b.token, '/') }));
    const blocked = bots.filter((b) => b.purpose !== 'training' && !b.allowed);
    const trainingBlocked = bots.filter((b) => b.purpose === 'training' && !b.allowed);
    add({ key: 'crawlers', good: blocked.length === 0, blocked: blocked.map((b) => b.token), trainingBlocked: trainingBlocked.map((b) => b.token), of: bots.filter((b) => b.purpose !== 'training').length, hasRobots: robotsText !== null, bots });
    add({ key: 'robots', good: robotsText !== null ? true : null });
    add({ key: 'llms', good: llms ? true : null });
  }
  return { site: start.href, finalUrl, origin, readOn: now.toISOString().slice(0, 10), checks };
}
