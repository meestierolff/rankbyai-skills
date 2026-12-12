/** Small text helpers shared by the skills. */

/** A trade as the index writes it in a URL: lowercase, accents off, every run of other characters a hyphen. */
export const tradeSlug = (t) =>
  String(t ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** For comparing words: lowercase, accents off, every run of other characters one space. */
export const fold = (s) =>
  String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Does `text` contain `word`? With `prefix` (for a trade), a word that starts with it counts too, so the compound
 * "dakdekkersbedrijf" names "dakdekker". Without it (for a place), whole words only, so "Ede" is not "Edelweiss".
 */
export function mentions(text, word, { prefix = false } = {}) {
  const t = ` ${fold(text)} `;
  const w = fold(word);
  if (!w) return false;
  return t.includes(prefix ? ` ${w}` : ` ${w} `);
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

/** "8 December 2026" (how the index writes its date) as "2026-12-08"; null for "not yet" or anything else. */
export function parseLongDate(s) {
  const m = String(s ?? '').trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!m) return null;
  const month = MONTHS_EN.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
  if (month < 0) return null;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

/** "2026-12-08" as "8 December 2026" (en) or "8 december 2026" (nl). */
export function longDate(iso, lang = 'en') {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return lang === 'nl' ? 'onbekend' : 'unknown';
  const month = (lang === 'nl' ? MONTHS_NL : MONTHS_EN)[Number(m[2]) - 1];
  return `${Number(m[3])} ${month} ${m[1]}`;
}

/** A Date as "2026-12-12" (UTC). */
export const isoDay = (d) => d.toISOString().slice(0, 10);

/** A table cell: one line, pipes escaped. */
export const cell = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();

/** A quoted fragment of someone else's page: one line, at most `max` characters, in curly quotes. */
export function quote(s, max = 90) {
  // Text from a page is data. In the report it stays one line of plain text: no control or direction characters, and
  // nothing that Markdown would turn into a link, code or HTML.
  const one = String(s ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[“”]/g, '"')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/`/g, '’')
    .replace(/</g, '‹')
    .replace(/>/g, '›');
  const cut = one.length > max ? `${one.slice(0, max - 1)}…` : one;
  return `“${cut}”`;
}

/**
 * The path of a link from a page, for the report: no query, no fragment, URL-safe characters, at most `max`
 * characters. The page chose it, so it is shown as a short quoted path and nothing more.
 */
export function safePath(href, origin, max = 80) {
  let path;
  try {
    path = new URL(href, origin).pathname;
  } catch {
    return '/';
  }
  const clean = path.replace(/[^A-Za-z0-9\-._~/%]/g, '') || '/';
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/** "a, b and c" / "a, b en c". */
export function joinList(items, lang = 'en') {
  const and = lang === 'nl' ? 'en' : 'and';
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
}
