#!/usr/bin/env node
// Links inside the body text, per page of a live site (operator playbook 3.5). Reads the sitemap and at most MAX pages
// (default 200), four at a time; changes nothing. Menu, header, footer and aside are left out, so only links in the
// text count. Prints JSON: orphan money pages (fewer than 3 such links), and per page its inbound count, click depth
// from the home page and whether one link to it sits in the upper 40% of a linking page's text.
//   node internal-link-graph.mjs https://example.com > link-graph.json
// Node 18 or later (global fetch). MONEY=regex overrides which paths are money pages.

const start = process.argv[2]
if (!start) { console.error('usage: node internal-link-graph.mjs https://example.com'); process.exit(2) }
const origin = new URL(start).origin
const host = new URL(start).hostname.replace(/^www\./, '')
const MAX = Number(process.env.MAX ?? 200)
const MONEY = new RegExp(process.env.MONEY ?? '^/(pricing|prices|plans|prijzen|tarieven|collections?|products?|use-cases|vs|alternatives|tools|features|services|diensten)(/|$)|-alternative$', 'i')
const UA = 'Mozilla/5.0 (compatible; internal-link-graph/1.0; run by the site owner)'

const get = async (url) => {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(10_000) })
    return r.ok ? { url: r.url, text: await r.text() } : null
  } catch { return null }
}
const key = (u) => { try { const x = new URL(u, origin); return x.hostname.replace(/^www\./, '') === host ? (x.pathname.replace(/\/+$/, '') || '/') : null } catch { return null } }
const strip = (html, tag) => html.replace(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, 'gi'), ' ')
/** The body text of a page: script, style, nav, header, footer and aside taken out; main or article when the page has one. */
const bodyOf = (html) => {
  let b = html
  for (const t of ['script', 'style', 'noscript', 'nav', 'header', 'footer', 'aside']) b = strip(b, t)
  const main = b.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? b.match(/<article\b[\s\S]*?<\/article>/i)?.[0]
  return main ?? b
}
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"'#]+)["']/gi)].map((m) => ({ href: m[1], at: m.index }))

const locs = async (url, depth = 0) => {
  const r = await get(url)
  if (!r) return []
  const found = [...r.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, '&'))
  if (/<sitemapindex/i.test(r.text) && depth < 1) return (await Promise.all(found.slice(0, 10).map((u) => locs(u, depth + 1)))).flat()
  return found
}
const robots = (await get(`${origin}/robots.txt`))?.text ?? ''
const maps = [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1])
const urls = [...new Set([`${origin}/`, ...(await locs(maps[0] ?? `${origin}/sitemap.xml`)).filter((u) => key(u))])].slice(0, MAX)

const pages = new Map()
for (let i = 0; i < urls.length; i += 4) {
  for (const r of await Promise.all(urls.slice(i, i + 4).map(get))) {
    if (!r || !key(r.url)) continue
    const body = bodyOf(r.text)
    const all = hrefs(r.text).map((l) => key(l.href)).filter(Boolean)
    const inText = hrefs(body).map((l) => ({ to: key(l.href), share: l.at / Math.max(1, body.length) })).filter((l) => l.to)
    pages.set(key(r.url), { all: [...new Set(all)], inText })
  }
}
// Click depth over every link (the menu counts for depth), breadth first from the home page.
const depth = new Map([['/', 0]])
for (const queue = ['/']; queue.length;) {
  const at = queue.shift()
  for (const to of pages.get(at)?.all ?? []) if (!depth.has(to)) { depth.set(to, depth.get(at) + 1); queue.push(to) }
}
const inbound = new Map()
for (const [from, p] of pages) for (const l of p.inText) if (l.to !== from) {
  const row = inbound.get(l.to) ?? { from: new Set(), upper: false }
  row.from.add(from); if (l.share <= 0.4) row.upper = true
  inbound.set(l.to, row)
}
const rows = [...pages.keys()].map((route) => ({
  route, money: MONEY.test(route), contextualInbound: inbound.get(route)?.from.size ?? 0,
  linkInUpper40: inbound.get(route)?.upper ?? false, clickDepth: depth.get(route) ?? null,
  verdict: (inbound.get(route)?.from.size ?? 0) < 3 ? 'orphan' : (inbound.get(route)?.from.size ?? 0) < 10 ? 'underlinked' : 'healthy',
})).sort((a, b) => a.contextualInbound - b.contextualInbound)
console.log(JSON.stringify({
  site: origin, read: pages.size, listed: urls.length,
  orphanMoneyPages: rows.filter((r) => r.money && r.contextualInbound < 3).map((r) => r.route),
  deeperThan3: rows.filter((r) => r.money && (r.clickDepth === null || r.clickDepth > 3)).map((r) => r.route),
  pages: rows,
}, null, 2))
