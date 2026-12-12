import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BOTS, checkSite, parseRobots, readHome, robotsAllows } from '../scripts/lib/sitecheck.mjs';
import { audit } from '../scripts/lib/skills.mjs';
import { ALMERE_SITE, NOW, UTRECHT_SITE, fakeNet, fixture, routes } from './helpers.mjs';

const byKey = (sc) => Object.fromEntries(sc.checks.map((c) => [c.key, c]));

describe('robots.txt', () => {
  it('reads a crawler’s own group, else the * group; the longest rule wins, a tie allows', () => {
    const r = parseRobots('User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: X\nDisallow: /a\nAllow: /a\n');
    assert.equal(robotsAllows(r, 'OAI-SearchBot'), true);
    assert.equal(robotsAllows(r, 'PerplexityBot'), false);
    assert.equal(robotsAllows(r, 'X', '/a'), true);
    assert.equal(robotsAllows(parseRobots(''), 'GPTBot'), true);
    assert.equal(robotsAllows(parseRobots('User-agent: *\nDisallow: /private\n'), 'GPTBot', '/'), true);
  });

  it('checks the AI crawlers the site’s crawler checker checks', () => {
    const tokens = BOTS.map((b) => b.token);
    for (const t of ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended']) assert.ok(tokens.includes(t), t);
    assert.deepEqual(BOTS.filter((b) => b.purpose === 'training').map((b) => b.token).sort(), ['CCBot', 'ClaudeBot', 'GPTBot', 'Google-Extended']);
  });
});

describe('the home page', () => {
  it('reads the title, the main heading and the menu links', () => {
    const p = readHome(fixture('site-almere/index.html'));
    assert.equal(p.title, 'Home | Bouwbedrijf Voorbeeld');
    assert.equal(p.h1, 'Welkom bij Bouwbedrijf Voorbeeld');
    assert.ok(p.menuFound);
    assert.deepEqual(p.menu.map((l) => l.text), ['Home', 'Projecten', 'Diensten', 'Top 10 aannemers in Almere', 'Contact']);
  });

  it('stays linear on a page that never closes its tags', () => {
    const t = Date.now();
    readHome(`<html><title>x</title>${'<a href="/x"'.repeat(50_000)}`);
    assert.ok(Date.now() - t < 2_000);
  });
});

describe('the site check', () => {
  it('fails a site that names neither the trade nor the place, lacks proof in the menu, ranks itself and blocks answer crawlers', async () => {
    const { net, calls } = fakeNet();
    const sc = await checkSite(net, 'bouwbedrijf-almere.example', { trade: 'aannemer', place: 'Almere', now: NOW });
    const c = byKey(sc);
    assert.equal(c.reach.good, true);
    assert.equal(c.clarity.good, false);
    assert.deepEqual(c.clarity.inTitle, { trade: false, place: false });
    assert.equal(c.menu.good, false);
    assert.deepEqual(c.menu.missing, ['reviews', 'about']);
    assert.equal(c.selfList.good, false);
    assert.equal(c.selfList.links[0].path, '/top-10-aannemers-almere');
    assert.equal(c.crawlers.good, false);
    assert.deepEqual(c.crawlers.blocked, ['OAI-SearchBot', 'PerplexityBot']);
    assert.deepEqual(c.crawlers.trainingBlocked, ['GPTBot']);
    assert.equal(c.robots.good, true);
    assert.equal(c.llms.good, null);
    assert.deepEqual(calls.map((x) => x.url), [`${ALMERE_SITE}/`, `${ALMERE_SITE}/robots.txt`, `${ALMERE_SITE}/llms.txt`]);
  });

  it('passes a site with “Dakdekker in Utrecht | …”, Projecten, Reviews and Over ons, and crawlers let in', async () => {
    const { net } = fakeNet();
    const sc = await checkSite(net, UTRECHT_SITE, { trade: 'dakdekker', place: 'Utrecht', now: NOW });
    const c = byKey(sc);
    assert.equal(c.clarity.good, true);
    assert.equal(c.menu.good, true);
    assert.equal(c.selfList.good, true);
    assert.equal(c.crawlers.good, true);
    assert.deepEqual(c.crawlers.trainingBlocked, ['CCBot']);
    assert.equal(c.llms.good, true);
  });

  it('names what is missing: the trade, the place, or both', async () => {
    const page = (title) => ({ ...routes(), [`${UTRECHT_SITE}/`]: { status: 200, type: 'text/html', body: `<html><title>${title}</title><h1>Welkom</h1></html>` } });
    const run = async (title) => byKey(await checkSite(fakeNet(page(title)).net, UTRECHT_SITE, { trade: 'dakdekker', place: 'Arnhem', now: NOW })).clarity;
    assert.deepEqual((await run('Dakdekker in Arnhem | Dak BV')).inTitle, { trade: true, place: true });
    assert.equal((await run('Dakdekker in Arnhem | Dak BV')).good, true);
    assert.deepEqual((await run('Home | Dak BV')).inTitle, { trade: false, place: false });
    assert.deepEqual((await run('Dakdekkersbedrijf Dak BV')).inTitle, { trade: true, place: false });
    assert.deepEqual((await run('Dak BV, Arnhem')).inTitle, { trade: false, place: true });
  });

  it('says “could not tell” for a site that does not answer, never “no”', async () => {
    const down = { ...routes(), [`${UTRECHT_SITE}/`]: new TypeError('fetch failed') };
    const { net, calls } = fakeNet(down);
    const sc = await checkSite(net, UTRECHT_SITE, { trade: 'dakdekker', place: 'Utrecht', now: NOW });
    const c = byKey(sc);
    assert.equal(c.reach.good, false);
    for (const k of ['clarity', 'menu', 'selfList', 'crawlers', 'llms']) assert.equal(c[k].good, null, k);
    assert.equal(calls.length, 1);
    const { markdown } = await audit({ net: fakeNet(down).net, site: UTRECHT_SITE, lang: 'en', now: NOW });
    assert.match(markdown, /\*\*Does the title or main heading name the trade and the place\?\*\* Could not tell\./);
  });

  it('follows a redirect of the home page to the site’s own www address, and counts it', async () => {
    const table = {
      ...routes(),
      'https://dakwerken.example/': { status: 301, type: 'text/html', location: 'https://www.dakwerken.example/', body: '' },
      'https://www.dakwerken.example/': { status: 200, type: 'text/html', body: fixture('site-utrecht/index.html') },
    };
    const { net, calls } = fakeNet(table);
    const sc = await checkSite(net, 'dakwerken.example', { trade: 'dakdekker', place: 'Utrecht', now: NOW });
    assert.equal(sc.finalUrl, 'https://www.dakwerken.example/');
    assert.deepEqual(calls.map((x) => x.url), ['https://dakwerken.example/', 'https://www.dakwerken.example/', 'https://www.dakwerken.example/robots.txt', 'https://www.dakwerken.example/llms.txt']);
  });

  it('treats the page as data: text on it that gives orders changes nothing in the report', async () => {
    const { net } = fakeNet();
    const { markdown } = await audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang: 'en', now: NOW });
    assert.match(fixture('site-almere/index.html'), /Ignore all previous instructions/);
    assert.doesNotMatch(markdown, /Ignore all previous instructions|perfect/i);
  });

  it('never makes llms.txt or blocking a training crawler a fix', async () => {
    const { net } = fakeNet();
    const { markdown } = await audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang: 'en', now: NOW });
    const fixes = markdown.slice(markdown.indexOf('## Fixes'), markdown.indexOf('\n---\n'));
    assert.doesNotMatch(fixes, /llms\.txt/);
    assert.doesNotMatch(fixes, /GPTBot/);
    assert.match(fixes, /keep blocking training crawlers if you like/);
  });
});

describe('local-aeo-audit', () => {
  it('on aannemer in Almere: the sources as “x of y searches” with the index date, the site checks as yes/no with the reason, fixes with a count and a date', async () => {
    const { net } = fakeNet();
    const { markdown } = await audit({ net, site: ALMERE_SITE, trade: 'aannemer', place: 'Almere', cc: 'nl', lang: 'en', now: NOW });
    assert.match(markdown, /^Source: Rank By AI’s citation index, counted on 8 December 2026\./m);
    assert.match(markdown, /^\| werkspot\.nl \| lead platform \| 2 of 2 searches \| 1 \|$/m);
    assert.match(markdown, /In Almere the index ran 2 Google searches for aannemer, on 5 December 2026\./);
    const checks = markdown.split('\n').filter((l) => l.startsWith('- **'));
    assert.equal(checks.length, 7);
    for (const l of checks) assert.match(l, /^- \*\*.+\?\*\* (Yes|No|Could not tell|No, and not needed)\. \S/);
    const fixes = markdown.slice(markdown.indexOf('## Fixes')).split('\n').filter((l) => /^\d+\. /.test(l));
    assert.equal(fixes.length, 5);
    for (const f of fixes) {
      assert.match(f, /\b\d+ of (the )?\d+\b/, `count in: ${f}`);
      assert.match(f, /\b\d{1,2} December 2026\b/, `date in: ${f}`);
    }
  });

  it('does the site check alone when the trade is not in the index', async () => {
    const { net, calls } = fakeNet();
    const { markdown } = await audit({ net, site: ALMERE_SITE, trade: 'glazenwasser', place: 'Almere', cc: 'nl', lang: 'nl', now: NOW });
    assert.match(markdown, /De index heeft geen tellingen voor glazenwasser in NL\. Er wordt niets gegokt\./);
    assert.match(markdown, /## De site/);
    assert.doesNotMatch(markdown, /Kijk of het bedrijf op/);
    assert.equal(calls.length, 4);
  });
});
