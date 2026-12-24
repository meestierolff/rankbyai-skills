#!/usr/bin/env node
// Links inside the body text, per page of a live site (operator playbook 3.5). Reads the sitemap and at most MAX pages
// (default 200), four at a time; changes nothing. Menu, header, footer and aside are left out, so only links in the
// text count. Prints JSON: orphan money pages (fewer than 3 such links), and per page its inbound count, click depth
// from the home page and whether one link to it sits in the upper 40% of a linking page's text.
//   node internal-link-graph.mjs https://example.com > link-graph.json
// Node 18 or later. MONEY=regex overrides which paths are money pages.
// It connects to the site you name and to its www or bare form, on the same port, and nowhere else: a sitemap, a page
// or a redirect that names another host, another port or a private address is left out and counted in `leftOut`.

import { lookup } from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import { isIP } from 'node:net'

const start = process.argv[2]
const home = (() => { try { return new URL(start ?? '') } catch { return null } })()
if (!home || !/^https?:$/.test(home.protocol)) { console.error('usage: node internal-link-graph.mjs https://example.com'); process.exit(2) }
const origin = home.origin
const host = home.hostname.replace(/^www\./, '')
const MAX_BYTES = 5_000_000
const MAX = Number(process.env.MAX ?? 200)
const MONEY = new RegExp(process.env.MONEY ?? '^/(pricing|prices|plans|prijzen|tarieven|collections?|products?|use-cases|vs|alternatives|tools|features|services|diensten)(/|$)|-alternative$', 'i')
const UA = 'Mozilla/5.0 (compatible; internal-link-graph/1.0; run by the site owner)'

const isPrivate = (ip) => {
  const a = ip.toLowerCase().replace(/^::ffff:/, '')
  if (isIP(a) === 4) {
    const [p, q] = a.split('.').map(Number)
    return p === 0 || p === 10 || p === 127 || (p === 169 && q === 254) || (p === 172 && q >= 16 && q <= 31) || (p === 192 && q === 168) || (p === 100 && q >= 64 && q <= 127)
  }
  return a === '::' || a === '::1' || /^f[cd]|^fe[89ab]/.test(a) || a !== ip.toLowerCase()
}
const port = (u) => u.port || (u.protocol === 'https:' ? '443' : '80')
const found = new Map()
/**
 * The addresses of a host, looked up once and kept for the whole run: what was checked is what is connected to, also
 * when the name answers something else a moment later. None for a private address, except of the host you typed: that
 * one is yours to choose, on your own network too.
 */
const addressesOf = (name) => {
  if (!found.has(name)) found.set(name, lookup(name.replace(/^\[|\]$/g, ''), { all: true }).then(
    (l) => (name === home.hostname || !l.some((x) => isPrivate(x.address)) ? l.sort((a, b) => a.family - b.family) : []), () => []))
  return found.get(name)
}
const request = (u, list, signal) => new Promise((resolve, reject) => {
  (u.protocol === 'https:' ? https : http).get(u, {
    signal, headers: { 'user-agent': UA },
    lookup: (_name, opts, done) => (opts.all ? done(null, list) : done(null, list[0].address, list[0].family)),
  }, resolve).on('error', reject)
})
/** Is this address on the site you named: http(s), its host or the www or bare form of it, and the same port? */
const onSite = async (u) => {
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return false
  if (u.hostname.replace(/^www\./, '') !== host) return false
  if (port(u) !== port(home) && !(!u.port && !home.port)) return false
  return (await addressesOf(u.hostname)).length > 0
}
let leftOut = 0
/** At most MAX_BYTES of the answer, so a page cannot fill the memory. */
const read = async (r) => {
  const parts = []; let size = 0
  for await (const part of r) { parts.push(part); size += part.length; if (size >= MAX_BYTES) break }
  return Buffer.concat(parts).subarray(0, MAX_BYTES).toString('utf8')
}
const get = async (url) => {
  try {
    let at = new URL(url)
    const signal = AbortSignal.timeout(10_000)
    for (let hop = 0; hop < 6; hop++) {
      if (!(await onSite(at))) { leftOut++; return null }
      const r = await request(at, await addressesOf(at.hostname), signal)
      const to = r.statusCode >= 300 && r.statusCode < 400 ? r.headers.location : null
      if (!to && r.statusCode === 200) return { url: at.href, text: await read(r) }
      r.destroy()
      if (!to) return null
      at = new URL(to, at)
    }
  } catch { /* no answer, or not an address */ }
  return null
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
/** The sitemap robots.txt names, or /sitemap.xml when it names none or one that gives nothing. */
const listed = async (named) => {
  const own = `${origin}/sitemap.xml`
  const list = named && named !== own ? await locs(named) : []
  return list.length ? list : locs(own)
}
const urls = [...new Set([`${origin}/`, ...(await listed(maps[0])).filter((u) => key(u))])].slice(0, MAX)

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
  site: origin, read: pages.size, listed: urls.length, leftOut,
  orphanMoneyPages: rows.filter((r) => r.money && r.contextualInbound < 3).map((r) => r.route),
  deeperThan3: rows.filter((r) => r.money && (r.clickDepth === null || r.clickDepth > 3)).map((r) => r.route),
  pages: rows,
}, null, 2))
