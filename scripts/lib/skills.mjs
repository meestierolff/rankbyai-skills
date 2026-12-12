/**
 * The skills as functions: each reads what it needs through a Net (public Rank By AI pages and the user's own site)
 * and renders one report in the user's language, ending with the one note. The CLI in ../rankbyai.mjs calls these;
 * the tests call them with a stubbed fetch.
 */
import { copyFor } from './copy.mjs';
import { classifyIndex, findPlace, parseCountry, parseSector } from './indexmd.mjs';
import { generatorUrl, parseQuestions } from './questions.mjs';
import { checkSite } from './sitecheck.mjs';
import { cell, isoDay, longDate, tradeSlug } from './text.mjs';

export const AUDIENCES = ['owner', 'agency', 'both'];

/* ------------------------------ rendering helpers ------------------------------ */

const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)];

export const toMarkdown = (lines) => `${lines.filter((l) => l !== null && l !== undefined && l !== false).join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;

/** The one note: labelled as from the maker, what was free, what is paid, the link with ?ref=skill. */
export function noteLines(c, kind, audience = 'both') {
  const who = AUDIENCES.includes(audience) ? audience : 'both';
  return ['---', '', `*${c.noteLabel}* ${c.free[kind]} ${c.paid[who]}`];
}

function finish(lines, c, kind, { audience, noNote }) {
  return toMarkdown(noNote ? lines : [...lines, '', ...noteLines(c, kind, audience)]);
}

const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/* ------------------------------ the index ------------------------------ */

/** Read one trade in one country. Four states: found, not-found (the index's own 404), unreadable, and found without the place. */
export async function readIndex(net, { trade, cc }) {
  const country = String(cc ?? '').trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(country)) throw new Error('Give the country as two letters, such as --cc nl.');
  const slug = tradeSlug(trade);
  if (!slug) throw new Error('Give a trade, such as dakdekker.');
  const url = `${net.base}/ai-index/${country}/${slug}`;
  const res = await net.get(url);
  const state = classifyIndex(res);
  return { state, url, res, cc: country.toUpperCase(), sector: state === 'found' ? parseSector(res.text) : null };
}

function kindsOf(sector) {
  const m = new Map();
  for (const r of sector.across) m.set(r.site, r.kind);
  for (const r of sector.cited?.rows ?? []) if (!m.has(r.site)) m.set(r.site, r.kind);
  return m;
}

function placeBlock(c, sector, row, trade, lang, max = 5) {
  const kinds = kindsOf(sector);
  const lines = [c.placeIntro(row.place, row.searches, trade, longDate(row.date, lang)), ''];
  if (row.sites.length) lines.push(...table(c.placeHead, row.sites.slice(0, max).map((s) => [s.site, c.kind(kinds.get(s.site)), c.cameBack(s.searchesIn, s.of), String(s.position)])));
  else lines.push(c.noneBack);
  lines.push('', c.businesses(row.businesses));
  return lines;
}

function acrossBlock(c, sector, trade, max = 5) {
  if (!sector.across.length) return [];
  return [
    c.acrossTitle(c.country(sector.country ?? '')), '',
    c.acrossIntro(sector.places, trade), '',
    ...table(c.acrossHead, sector.across.slice(0, max).map((r) => [r.site, c.kind(r.kind), c.ofPlaces(r.places, r.of)])), '',
  ];
}

function citedBlock(c, sector, lang, max = 10) {
  const x = sector.cited;
  if (!x || !x.rows.length) return [];
  return [
    c.citedTitle, '',
    c.citedIntro(x.answers, x.engines, longDate(x.date, lang), x.withSources), '',
    ...table(c.citedHead, x.rows.slice(0, max).map((r) => [r.site, c.kind(r.kind), c.ofAnswers(r.answers, r.of)])), '',
  ];
}

/** citation-index-lookup: which sites come back for a trade in a place, as counts, with the date. */
export async function lookup({ net, trade, place, cc, lang = 'en', audience = 'both', noNote = false }) {
  const c = copyFor(lang);
  const idx = await readIndex(net, { trade, cc });
  const lines = [];
  let row = null;
  if (idx.state === 'unreadable') {
    lines.push(c.unreadableTitle(`${trade} in ${place} (${idx.cc})`), '', `${c.sourceIndex(null)} ${idx.url}`, '', c.unreadable(idx.res.status, idx.res.redirect ? c.redirect(idx.res.redirect) : idx.res.error));
  } else if (idx.state === 'not-found') {
    lines.push(c.notFoundTitle(trade, idx.cc), '', `${c.sourceIndexNone(trade, idx.cc)} ${idx.url}`, '', c.notFound(trade, idx.cc));
  } else {
    const s = idx.sector;
    const name = s.trade ?? trade;
    const src = `${c.sourceIndex(s.countedOn ? longDate(s.countedOn, lang) : null)} ${idx.url}`;
    row = findPlace(s, place);
    if (!row) {
      const country = c.country(s.country ?? idx.cc);
      lines.push(c.placeMissingTitle(name, place, idx.cc), '', src, '', s.places ? c.placeMissing(name, s.places, country, place) : c.noPlaces(name, country, place), '', ...acrossBlock(c, s, name, 10), ...citedBlock(c, s, lang), c.readTitle, '', ...c.readLines.map((l) => `- ${l}`));
    } else {
      lines.push(
        c.lookupTitle(name, row.place, idx.cc), '', src, '',
        ...placeBlock(c, s, row, name, lang), '',
        ...acrossBlock(c, s, name),
        ...citedBlock(c, s, lang),
        c.readTitle, '', ...c.readLines.map((l) => `- ${l}`),
      );
    }
  }
  return { markdown: finish(lines, c, 'index', { audience, noNote }), data: { state: idx.state, url: idx.url, sector: idx.sector, row } };
}

/** A helper list, not a report: the trades the index holds for a country, to pick the right word. No note. */
export async function trades({ net, cc, lang = 'en' }) {
  const c = copyFor(lang);
  const country = String(cc ?? '').trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(country)) throw new Error('Give the country as two letters, such as --cc nl.');
  const url = `${net.base}/ai-index/${country}`;
  const res = await net.get(url);
  const state = classifyIndex(res);
  const CC = country.toUpperCase();
  if (state !== 'found') {
    const lines = state === 'not-found'
      ? [c.notFoundTitle('—', CC), '', `${c.sourceIndex(null)} ${url}`]
      : [c.unreadableTitle(CC), '', `${c.sourceIndex(null)} ${url}`, '', c.unreadable(res.status, res.redirect ? c.redirect(res.redirect) : res.error)];
    return { markdown: toMarkdown(lines), data: { state, url, list: [] } };
  }
  const x = parseCountry(res.text);
  const lines = [c.tradesTitle(CC), '', `${c.sourceIndex(x.countedOn ? longDate(x.countedOn, lang) : null)} ${url}`, '', ...table(c.tradesHead, x.list.map((t) => [t.trade, t.slug, String(t.searches), String(t.places)]))];
  return { markdown: toMarkdown(lines), data: { state, url, list: x.list } };
}

/* ------------------------------ buyer questions ------------------------------ */

/** buyer-questions: the generator's questions, in the words of the trade and in the words of the problem, apart. */
export async function questions({ net, trade, place, lang = 'en', qlang, audience = 'both', noNote = false }) {
  const c = copyFor(lang);
  const ql = (qlang ?? lang) === 'nl' ? 'nl' : 'en';
  if (!String(trade ?? '').trim() || !String(place ?? '').trim()) throw new Error('Give a trade and a place.');
  const url = generatorUrl(net.base, { trade, place, lang: ql });
  const res = await net.get(url);
  const parsed = res.ok ? parseQuestions(res.text) : null;
  const lines = [c.questionsTitle(trade, place), '', `${c.sourceGenerator(ql)} ${url}`, ''];
  if (!parsed) lines.push(c.generatorUnreadable(res.status));
  else {
    const row = (q) => `- ${q.text} (${q.angle})`;
    lines.push(c.tradeWords, '', ...parsed.trade.map(row), '', c.problemWords, '', ...(parsed.problem.length ? parsed.problem.map(row) : [c.noProblems(place)]), '');
    lines.push(c.useTitle, '', ...c.useLines.map((l) => `- ${l}`));
  }
  return { markdown: finish(lines, c, 'questions', { audience, noNote }), data: { url, questions: parsed } };
}

/* ------------------------------ the audit ------------------------------ */

function checkLines(c, sc) {
  const A = c.answer;
  const W = c.why;
  const by = Object.fromEntries(sc.checks.map((x) => [x.key, x]));
  const out = [];
  const line = (key, answer, why) => out.push(`- **${c.q[key]}** ${answer}. ${why}`.trim());
  const r = by.reach;
  line('reach', r.good ? A.yes : A.no, r.good ? W.reachOk(r.status) : W.reachBad(r.status, r.error, r.redirect));
  const cl = by.clarity;
  if (cl.good === null) line('clarity', A.unknown, cl.reason === 'no-input' ? W.noInput : W.unread);
  else line('clarity', cl.good ? A.yes : A.no, W.clarity(cl.title, cl.h1, W.names(cl.inTitle), W.names(cl.inHeading)));
  const m = by.menu;
  if (m.good === null) line('menu', A.unknown, W.unread);
  else {
    const found = Object.values(m.found);
    const missing = m.missing.map((k) => c.proof[k]);
    line('menu', m.good ? A.yes : A.no, `${m.good ? W.menuFound(found) : W.menuMissing(found, missing)}${m.fromNav ? '' : W.menuNoNav}`);
  }
  const s = by.selfList;
  if (s.good === null) line('selfList', A.unknown, W.unread);
  else if (s.links.length) line('selfList', A.yes, W.selfListSeen(s.links[0].text || s.links[0].path, s.links[0].path));
  else line('selfList', A.no, W.selfListNone);
  const cr = by.crawlers;
  if (cr.good === null) line('crawlers', A.unknown, W.unread);
  else line('crawlers', cr.good ? A.yes : A.no, `${cr.good ? W.crawlersOk(cr.hasRobots) : W.crawlersBad(cr.blocked)}${cr.trainingBlocked.length ? W.training(cr.trainingBlocked) : ''}`);
  const ro = by.robots;
  if (ro.reason === 'unread') line('robots', A.unknown, W.unread);
  else line('robots', ro.good ? A.yes : A.notNeeded, ro.good ? W.robotsOk : W.robotsNone);
  const ll = by.llms;
  if (ll.reason === 'unread') line('llms', A.unknown, W.unread);
  else line('llms', ll.good ? A.yes : A.no, ll.good ? W.llmsOk : W.llmsNone);
  return out;
}

function fixLines(c, { sc, idx, row, trade, place, lang }) {
  const F = c.fix;
  const fixes = [];
  const by = sc ? Object.fromEntries(sc.checks.map((x) => [x.key, x])) : {};
  const day = sc ? longDate(sc.readOn, lang) : null;
  // 1. The site cannot be read, or crawlers that answer questions are kept out.
  if (sc && !by.reach.good && by.reach.redirect) fixes.push(F.redirect(by.reach.status, by.reach.redirect, day));
  else if (sc && !by.reach.good) fixes.push(F.reach(by.reach.status ? `HTTP ${by.reach.status}` : by.reach.error || 'no answer', day));
  if (sc && by.crawlers.good === false) fixes.push(F.crawlers(by.crawlers.blocked, by.crawlers.blocked.length, by.crawlers.of, day));
  // 2. The sites answers lean on for this trade in this place.
  if (idx?.state === 'found' && row?.sites.length) {
    const top = [...row.sites].sort((a, b) => b.searchesIn - a.searchesIn || a.position - b.position).slice(0, 3);
    fixes.push(F.sources(top.map((s) => F.sourceItem(s.site, s.searchesIn, s.of)), idx.sector.trade ?? trade, row.place, longDate(row.date, lang)));
  }
  // 3. What the page says.
  if (sc && by.clarity.good === false) {
    const n = (t) => Number(t.trade) + Number(t.place);
    fixes.push(F.clarity(capital(trade), place, n(by.clarity.inTitle), n(by.clarity.inHeading), day));
  }
  if (sc && by.menu.good === false) fixes.push(F.menu(by.menu.missing.map((k) => c.proof[k]), Object.keys(by.menu.found).length, day));
  if (sc && by.selfList.good === false) fixes.push(F.selfList(by.selfList.links[0].text || by.selfList.links[0].path, by.selfList.seen, by.selfList.of, day));
  return fixes.length ? fixes.map((f, i) => `${i + 1}. ${f}`) : [c.noFixes];
}

/** local-aeo-audit: the index for the trade and place, plus the site check, plus fixes with a count and a date each. */
export async function audit({ net, site, trade, place, cc, lang = 'en', audience = 'both', noNote = false, now = new Date() }) {
  const c = copyFor(lang);
  const haveIndex = Boolean(trade && place && cc);
  if (!site && !haveIndex) throw new Error('Give a site, or a trade, a place and a country (or all of them).');
  const idx = haveIndex ? await readIndex(net, { trade, cc }) : null;
  const sc = site ? await checkSite(net, site, { trade, place, now }) : null;
  const row = idx?.state === 'found' ? findPlace(idx.sector, place) : null;
  const name = idx?.sector?.trade ?? trade;

  const lines = [];
  lines.push(sc ? c.auditTitle(new URL(sc.finalUrl).host, name, place) : c.auditIndexOnlyTitle(name, place), '');
  lines.push(`${c.readOn(longDate(isoDay(now), lang))} ${c.varies}`, '');

  lines.push(c.whereTitle(place || '…'), '');
  if (!idx) lines.push(c.noIndexInput, '');
  else if (idx.state === 'unreadable') lines.push(`${c.sourceIndex(null)} ${idx.url}`, '', c.unreadable(idx.res.status, idx.res.redirect ? c.redirect(idx.res.redirect) : idx.res.error), '');
  else if (idx.state === 'not-found') lines.push(`${c.sourceIndexNone(trade, idx.cc)} ${idx.url}`, '', c.notFound(trade, idx.cc), '');
  else {
    const s = idx.sector;
    lines.push(`${c.sourceIndex(s.countedOn ? longDate(s.countedOn, lang) : null)} ${idx.url}`, '');
    if (row) lines.push(...placeBlock(c, s, row, name, lang), '');
    else lines.push(s.places ? c.placeMissing(name, s.places, c.country(s.country ?? idx.cc), place, false) : c.noPlaces(name, c.country(s.country ?? idx.cc), place), '');
  }

  lines.push(c.siteTitle, '');
  if (!sc) lines.push(c.noSite, '');
  else lines.push(...checkLines(c, sc), '');

  lines.push(c.fixesTitle, '', ...fixLines(c, { sc, idx, row, trade: name, place, lang }));
  const kind = sc && idx ? 'audit' : sc ? 'site' : 'index';
  return { markdown: finish(lines, c, kind, { audience, noNote }), data: { index: idx ? { state: idx.state, url: idx.url, row } : null, site: sc } };
}
