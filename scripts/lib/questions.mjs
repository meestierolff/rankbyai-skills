/**
 * Reading the prompt generator's Markdown (/ai-prompt-generator?trade=…&place=…&lang=nl|en): the questions in two
 * groups, "In the words of the trade" and "In the words of the problem", each line `- question (angle)`.
 */

export const TRADE_HEADING = 'In the words of the trade';
export const PROBLEM_HEADING = 'In the words of the problem';

export function generatorUrl(base, { trade, place, lang }) {
  const q = new URLSearchParams({ trade: String(trade).trim(), place: String(place).trim(), lang: lang === 'nl' ? 'nl' : 'en' });
  return `${base}/ai-prompt-generator?${q}`;
}

function group(lines, heading) {
  const start = lines.findIndex((l) => l.trim() === `### ${heading}`);
  if (start < 0) return null;
  const out = [];
  for (let i = start + 1; i < lines.length && !/^#{2,3} /.test(lines[i]); i++) {
    const m = lines[i].match(/^- (.+) \(([a-z_]+)\)$/);
    if (m) out.push({ text: m[1], angle: m[2] });
  }
  return out;
}

/** The two groups, or null when the page does not hold the generator's questions. */
export function parseQuestions(md) {
  const lines = String(md ?? '').split('\n');
  const trade = group(lines, TRADE_HEADING);
  const problem = group(lines, PROBLEM_HEADING);
  if (!trade || !trade.length) return null;
  return { trade, problem: problem ?? [] };
}
