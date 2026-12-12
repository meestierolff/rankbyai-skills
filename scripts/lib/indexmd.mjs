/**
 * Reading the public index's Markdown (what /ai-index/{cc}/{trade} and /ai-index/{cc} answer to
 * `Accept: text/markdown`). The format is the site's own; these parsers read it and nothing else.
 */
import { fold, parseLongDate, tradeSlug } from './text.mjs';

/** Four states a page can be in. Only "found" carries counts; "unreadable" is never reported as "not in the index". */
export function classifyIndex(res) {
  if (res.ok && /^# Where AI answers (and searches )?look\b/m.test(res.text)) return 'found';
  if (res.status === 404 && /^# Not found\b/.test(res.text.trimStart())) return 'not-found';
  return 'unreadable';
}

/** The rows of the table that follows the first line matching `startsWith` in `section`. */
function tableRows(lines) {
  const rows = [];
  for (const line of lines) {
    if (!line.startsWith('|')) continue;
    if (/^\|\s*-{3}/.test(line)) continue;
    const cells = line.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
    rows.push(cells);
  }
  return rows.slice(1); // the header row
}

/** The lines of a "## " section whose heading starts with `heading`, without the heading. */
function section(md, heading) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (start < 0) return null;
  const out = [];
  for (let i = start + 1; i < lines.length && !lines[i].startsWith('## '); i++) out.push(lines[i]);
  return out;
}

const n = (s) => Number(String(s).replace(/[^\d.]/g, ''));

/** "trustoo.nl (2 of 2, best 2)" → { site, searchesIn, of, position } */
function siteInPlace(s) {
  const m = s.trim().match(/^(.+?) \((\d+) of (\d+), best (\d+)\)$/);
  return m ? { site: m[1], searchesIn: Number(m[2]), of: Number(m[3]), position: Number(m[4]) } : null;
}

/** One trade in one country. */
export function parseSector(md) {
  const head = md.match(/^# Where AI answers look for (.+) in (.+)$/m);
  const sum = md.match(/^> (\d+) searches for .+ in (\d+) places in .+\. Index counted on (.+)\.$/m);
  const page = md.match(/^Page: (\S+)$/m);
  const across = (tableRows(section(md, 'Across') ?? [])).map((r) => {
    const m = r[2]?.match(/^(\d+) of (\d+)$/);
    return { site: r[0], kind: r[1], places: m ? Number(m[1]) : null, of: m ? Number(m[2]) : null };
  });
  let cited = null;
  const c = section(md, 'What AI answers cited');
  if (c) {
    const line = c.find((l) => /^\d+ answers from /.test(l)) ?? '';
    const m = line.match(/^(\d+) answers from (.*) on (.+?); (\d+) of them cited a source\.$/);
    cited = {
      answers: m ? Number(m[1]) : null,
      engines: m ? m[2].split(',').map((x) => x.trim()).filter(Boolean) : [],
      date: m ? parseLongDate(m[3]) : null,
      withSources: m ? Number(m[4]) : null,
      rows: tableRows(c).map((r) => {
        const k = r[2]?.match(/^(\d+) of (\d+)$/);
        return { site: r[0], kind: r[1], answers: k ? Number(k[1]) : null, of: k ? Number(k[2]) : null };
      }),
    };
  }
  const places = tableRows(section(md, 'Per place') ?? []).map((r) => ({
    place: r[0],
    searches: n(r[1]),
    date: r[2] || null,
    sites: r[3] === 'none' ? [] : String(r[3] ?? '').split(';').map(siteInPlace).filter(Boolean),
    businesses: n(r[4]),
  }));
  return {
    trade: head ? head[1] : null,
    country: head ? head[2] : null,
    searches: sum ? Number(sum[1]) : null,
    places: sum ? Number(sum[2]) : null,
    countedOn: sum ? parseLongDate(sum[3]) : null,
    page: page ? page[1] : null,
    across,
    cited,
    rows: places,
  };
}

/** The row for a place, matched exactly (case and accents aside): "Utrecht" is never "Utrecht provincie". */
export function findPlace(sector, place) {
  const want = fold(place);
  return sector.rows.find((r) => fold(r.place) === want) ?? null;
}

/** A country's trades and places. */
export function parseCountry(md) {
  const sum = md.match(/^> (\d+) trades in (\d+) places\. Index counted on (.+)\.$/m);
  const trades = (section(md, 'Trades') ?? [])
    .map((l) => l.match(/^- \[(.+?)\]\((\S+?)\): (\d+) searches in (\d+) places(?:; most often back: (.+))?$/))
    .filter(Boolean)
    .map((m) => ({ trade: m[1], slug: m[2].split('/').pop() || tradeSlug(m[1]), url: m[2], searches: Number(m[3]), places: Number(m[4]), top: m[5] ?? null }));
  const places = (section(md, 'Places') ?? [])
    .map((l) => l.match(/^- (.+?): (\d+) trades, (\d+) searches(?:; back most: (.+))?$/))
    .filter(Boolean)
    .map((m) => ({ place: m[1], trades: Number(m[2]), searches: Number(m[3]), top: m[4] ? m[4].split(', ') : [] }));
  return { trades: trades.length, placesCount: sum ? Number(sum[2]) : null, countedOn: sum ? parseLongDate(sum[3]) : null, list: trades, places };
}
