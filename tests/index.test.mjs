import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { classifyIndex, findPlace, parseCountry, parseSector } from '../scripts/lib/indexmd.mjs';
import { parseQuestions } from '../scripts/lib/questions.mjs';
import { lookup, questions, trades } from '../scripts/lib/skills.mjs';
import { longDate, parseLongDate, tradeSlug } from '../scripts/lib/text.mjs';
import { BASE, fakeNet, fixture } from './helpers.mjs';

describe('the index, as the site writes it', () => {
  it('makes the trade slug the way the site does', () => {
    assert.equal(tradeSlug('dakdekker'), 'dakdekker');
    assert.equal(tradeSlug('CV installateur'), 'cv-installateur');
    assert.equal(tradeSlug('  Café / Bar  '), 'cafe-bar');
    assert.equal(tradeSlug('Rénovation énergétique'), 'renovation-energetique');
  });

  it('reads a trade page: the date, the table across the country and the row per place', () => {
    const s = parseSector(fixture('index-nl-dakdekker.md'));
    assert.equal(s.trade, 'dakdekker');
    assert.equal(s.country, 'the Netherlands');
    assert.equal(s.countedOn, '2026-12-08');
    assert.equal(s.places, 109);
    assert.deepEqual(s.across[0], { site: 'trustoo.nl', kind: 'lead platform', places: 107, of: 109 });
    const row = findPlace(s, 'utrecht');
    assert.equal(row.place, 'Utrecht');
    assert.equal(row.searches, 2);
    assert.equal(row.date, '2026-12-05');
    assert.deepEqual(row.sites[0], { site: 'trustoo.nl', searchesIn: 2, of: 2, position: 2 });
    assert.equal(row.businesses, 11);
  });

  it('matches a place exactly: Utrecht is never Utrecht provincie', () => {
    const s = parseSector(fixture('index-nl-dakdekker.md'));
    assert.equal(findPlace(s, 'Utrecht').searches, 2);
    assert.equal(findPlace(s, 'Utrecht provincie').searches, 1);
    assert.equal(findPlace(s, 'Utrech'), null);
    assert.equal(findPlace(s, 'Atlantis'), null);
  });

  it('reads the answers that cited a source, and a page counted "not yet"', () => {
    const s = parseSector(fixture('index-us-cited.md'));
    assert.equal(s.countedOn, null);
    assert.equal(s.places, 0);
    assert.equal(s.cited.answers, 273);
    assert.equal(s.cited.withSources, 221);
    assert.equal(s.cited.date, '2026-11-23');
    assert.deepEqual(s.cited.rows[0], { site: 'clutch.co', kind: 'directory', answers: 125, of: 273 });
    assert.deepEqual(s.rows, []);
  });

  it('reads a country page: its trades with their slugs', () => {
    const c = parseCountry(fixture('index-nl.md'));
    assert.equal(c.countedOn, '2026-12-10');
    const d = c.list.find((t) => t.trade === 'dakdekker');
    assert.equal(d.slug, 'dakdekker');
    assert.equal(d.searches, 181);
    assert.ok(c.list.some((t) => t.slug === 'cv-installateur'));
  });

  it('tells four states apart, and never takes an unreadable page for "not in the index"', () => {
    assert.equal(classifyIndex({ ok: true, status: 200, text: fixture('index-nl-dakdekker.md') }), 'found');
    assert.equal(classifyIndex({ ok: false, status: 404, text: fixture('index-nl-notfound.md') }), 'not-found');
    assert.equal(classifyIndex({ ok: false, status: 404, text: '<!doctype html><title>404</title>' }), 'unreadable');
    assert.equal(classifyIndex({ ok: true, status: 200, text: '<!doctype html><html>an old app</html>' }), 'unreadable');
    assert.equal(classifyIndex({ ok: false, status: null, text: '', error: 'getaddrinfo ENOTFOUND' }), 'unreadable');
  });

  it('writes the index date the way the site does, in both languages', () => {
    assert.equal(parseLongDate('8 December 2026'), '2026-12-08');
    assert.equal(parseLongDate('not yet'), null);
    assert.equal(longDate('2026-12-08', 'en'), '8 December 2026');
    assert.equal(longDate('2026-12-08', 'nl'), '8 december 2026');
  });
});

describe('citation-index-lookup', () => {
  it('gives dakdekker in Utrecht, NL as a table of sites with counts “x of y searches” and the index date', async () => {
    const { net, calls } = fakeNet();
    const { markdown, data } = await lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'nl', lang: 'en' });
    assert.equal(data.state, 'found');
    assert.match(markdown, /^Source: Rank By AI’s citation index, counted on 8 December 2026\. https:\/\/rankbyai\.live\/ai-index\/nl\/dakdekker$/m);
    assert.match(markdown, /^\| Site \| Kind \| Came back in \| Highest position \|$/m);
    assert.match(markdown, /^\| trustoo\.nl \| lead platform \| 2 of 2 searches \| 2 \|$/m);
    assert.match(markdown, /^\| werkspot\.nl \| lead platform \| 2 of 2 searches \| 4 \|$/m);
    assert.match(markdown, /on 5 December 2026/);
    assert.match(markdown, /not a ranking promise/);
    assert.deepEqual(calls.map((c) => c.url), [`${BASE}/ai-index/nl/dakdekker`]);
  });

  it('says so, without guessing, for a trade the index does not hold', async () => {
    const { net } = fakeNet();
    const { markdown, data } = await lookup({ net, trade: 'glazenwasser', place: 'Almere', cc: 'nl', lang: 'nl' });
    assert.equal(data.state, 'not-found');
    assert.match(markdown, /^# glazenwasser in NL: niet in de index$/m);
    assert.match(markdown, /Er wordt niets gegokt\./);
    assert.doesNotMatch(markdown, /\| Site \|/);
    assert.doesNotMatch(markdown, /zoekopdrachten\b.*\| \d/);
  });

  it('says so, without guessing, for a place the index does not hold, and labels the country counts as country counts', async () => {
    const { net } = fakeNet();
    const { markdown, data } = await lookup({ net, trade: 'dakdekker', place: 'Atlantis', cc: 'nl', lang: 'en' });
    assert.equal(data.row, null);
    assert.match(markdown, /this place is not in the index/);
    assert.match(markdown, /No counts are given for Atlantis, and none are guessed\. The counts below are for the whole country\./);
    assert.doesNotMatch(markdown, /searches \|/);
  });

  it('calls an unreadable index unreadable (the old app answering 404 in HTML), not "not in the index"', async () => {
    const { net } = fakeNet();
    const { markdown, data } = await lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'be', lang: 'en' });
    assert.equal(data.state, 'unreadable');
    assert.match(markdown, /the index could not be read/);
    assert.doesNotMatch(markdown, /not in the index/);
  });

  it('lists the trades of a country to pick the right word, with no note (it is not a report)', async () => {
    const { net } = fakeNet();
    const { markdown, data } = await trades({ net, cc: 'nl' });
    assert.ok(data.list.length > 50);
    assert.match(markdown, /^\| dakdekker \| dakdekker \| 181 \| 109 \|$/m);
    assert.doesNotMatch(markdown, /maker of this skill/);
  });

  it('refuses a country that is not two letters', async () => {
    const { net, calls } = fakeNet();
    await assert.rejects(lookup({ net, trade: 'dakdekker', place: 'Utrecht', cc: 'netherlands' }), /two letters/);
    assert.equal(calls.length, 0);
  });
});

describe('buyer-questions', () => {
  it('gives the questions in the words of the trade and in the words of the problem, apart', async () => {
    const { net, calls } = fakeNet();
    const { markdown, data } = await questions({ net, trade: 'aannemer', place: 'Almere', lang: 'nl' });
    assert.equal(data.questions.trade.length, 10);
    assert.equal(data.questions.problem.length, 2);
    const trade = markdown.indexOf('## In de woorden van het vak');
    const problem = markdown.indexOf('## In de woorden van het probleem');
    assert.ok(trade > 0 && problem > trade);
    const between = markdown.slice(trade, problem);
    const after = markdown.slice(problem, markdown.indexOf('## Zo gebruik je ze'));
    assert.match(between, /- Welke aannemer in Almere raad je aan\? \(best\)/);
    assert.doesNotMatch(between, /uitbouwen/);
    assert.match(after, /- Ik wil mijn huis aan de achterkant uitbouwen\. Wie in Almere kan me daarmee helpen\? \(use_case\)/);
    assert.deepEqual(calls.map((c) => c.url), [`${BASE}/ai-prompt-generator?trade=aannemer&place=Almere&lang=nl`]);
  });

  it('says when the generator has no questions in the words of the problem, without making any up', async () => {
    const { net } = fakeNet();
    const { markdown, data } = await questions({ net, trade: 'glazenwasser', place: 'Almere', lang: 'nl' });
    assert.equal(data.questions.problem.length, 0);
    assert.match(markdown, /nog geen vragen in de woorden van het probleem/);
  });

  it('reads the generator in English too', () => {
    const q = parseQuestions(fixture('gen-roofer-austin-en.md'));
    assert.ok(q.trade.length >= 5);
    assert.ok(q.trade.every((x) => /Austin/.test(x.text)));
  });
});
