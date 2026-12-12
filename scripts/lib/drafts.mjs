/**
 * local-business-page: drafts for a business's own site, written into one folder and nowhere else. It reads the
 * site's code (never changes it), asks the public prompt generator for buyer questions, and writes Markdown drafts
 * with [ask the owner: …] where a fact is needed. No git, no publishing: a branch is the agent's step, after a yes.
 * The drafts are the business's text: they never name Rank By AI.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { copyFor } from './copy.mjs';
import { generatorUrl, parseQuestions } from './questions.mjs';
import { isoDay, longDate, quote, tradeSlug } from './text.mjs';
import { toMarkdown, noteLines } from './skills.mjs';

/** Where a site's home page usually lives, by framework. The first one that exists is read. */
const HOME_FILES = [
  'index.html', 'index.htm', 'public/index.html', 'src/index.html', 'site/index.html',
  'app/page.tsx', 'app/page.jsx', 'app/page.js', 'src/app/page.tsx', 'src/app/page.jsx',
  'pages/index.tsx', 'pages/index.jsx', 'pages/index.js', 'src/pages/index.astro', 'src/pages/index.tsx', 'src/pages/index.vue', 'src/routes/+page.svelte',
  'content/_index.md', 'content/index.md', 'index.md',
];

const stripTags = (s) => s.replace(/<[^>]{0,300}>/g, ' ').replace(/\{[^}]{0,200}\}/g, ' ').replace(/\s+/g, ' ').trim();

/** The current title and main heading of the site's home page, read from its code. Read-only. */
export function readHomeFromCode(dir) {
  for (const f of HOME_FILES) {
    const p = join(dir, f);
    if (!existsSync(p) || !statSync(p).isFile()) continue;
    const text = readFileSync(p, 'utf8').slice(0, 300_000);
    const title = text.match(/<title[^>]{0,200}>([^<]{0,200})<\/title>/i)?.[1] ?? text.match(/\btitle\s*:\s*['"`]([^'"`]{1,200})['"`]/)?.[1] ?? '';
    const h1Html = text.match(/<h1[^>]{0,300}>([\s\S]{0,400}?)<\/h1>/i)?.[1];
    const h1Md = f.endsWith('.md') ? text.match(/^# (.{1,200})$/m)?.[1] : null;
    return { file: f, title: stripTags(title), h1: stripTags(h1Html ?? h1Md ?? '') };
  }
  return null;
}

const D = {
  en: {
    draft: 'Draft. Not published.',
    readmeTitle: (trade, place) => `# Drafts for ${trade} in ${place}`,
    readmeWhen: (date) => `Written on ${date}. Nothing was published, committed or pushed, and no file of the site was changed.`,
    readmeFill: 'Fill each [ask the owner: …] with the owner’s facts; make nothing up. AI answers and search results vary from one time to the next: a page that names the trade and the place helps them understand the business, and is never a promise of a place.',
    headingTitle: '# Title and main heading of the home page',
    now: (file, title, h1) => `Now (${file}): title ${quote(title || '—')}, main heading ${quote(h1 || '—')}.`,
    titleH: '## Title (up to 70 characters)',
    h1H: '## Main heading (h1)',
    openH: '## Opening lines',
    open: '[ask the owner: in one or two sentences, what the business does, for whom, and in which places]',
    name: '[business name]',
    serviceTitle: (service, place) => `# ${service} in ${place}`,
    meta: '[ask the owner: what, where, and how to get in touch, in up to 155 characters]',
    metaH: 'Meta description:',
    titleLine: 'Title:',
    forWhomH: '## For whom',
    forWhom: (place) => `[ask the owner: which customers, for example homeowners in ${place} with an older house]`,
    whenH: '## When people call',
    when: '[ask the owner: the situation, in the customer’s words]',
    askedH: 'Buyers ask it like this:',
    howH: '## How a job goes',
    how: '[ask the owner: the steps, from the call to the finished job]',
    priceH: '## What it costs',
    price: '[ask the owner: a price from, or how the price is set. Leave this section out if the owner gives no prices]',
    proofH: '## Projects and reviews',
    proof: (place) => `[ask the owner: two or three jobs in ${place} with photos, and where the reviews are]`,
    contactH: '## Contact',
    contact: '[ask the owner: how to reach the business, and the area it works in]',
    service: '[service]',
    faqTitle: '# Questions and answers',
    faqIntro: (trade, place) => `Draft. Questions as buyers put them to ChatGPT and Google about ${trade} in ${place}. Rewrite each one as a question to the business, and answer it with the owner’s facts.`,
    answer: '[answer from the owner]',
    noQuestions: '[no buyer questions: the prompt generator could not be read]',
  },
  nl: {
    draft: 'Concept. Nog niet gepubliceerd.',
    readmeTitle: (trade, place) => `# Concepten voor ${trade} in ${place}`,
    readmeWhen: (date) => `Geschreven op ${date}. Er is niets gepubliceerd, gecommit of gepusht, en geen bestand van de site is veranderd.`,
    readmeFill: 'Vul elke [vraag de eigenaar: …] in met de feiten van de eigenaar; verzin niets. Antwoorden van ChatGPT en Google verschillen per keer: een pagina die het vak en de plaats noemt, helpt ze het bedrijf te begrijpen, en is nooit een belofte van een plek.',
    headingTitle: '# Titel en hoofdkop van de homepage',
    now: (file, title, h1) => `Nu (${file}): titel ${quote(title || '—')}, hoofdkop ${quote(h1 || '—')}.`,
    titleH: '## Titel (tot 70 tekens)',
    h1H: '## Hoofdkop (h1)',
    openH: '## Openingszinnen',
    open: '[vraag de eigenaar: in één of twee zinnen wat het bedrijf doet, voor wie, en in welke plaatsen]',
    name: '[naam van het bedrijf]',
    serviceTitle: (service, place) => `# ${service} in ${place}`,
    meta: '[vraag de eigenaar: wat, waar, en hoe je contact opneemt, in hooguit 155 tekens]',
    metaH: 'Meta-omschrijving:',
    titleLine: 'Titel:',
    forWhomH: '## Voor wie',
    forWhom: (place) => `[vraag de eigenaar: welke klanten, bijvoorbeeld huiseigenaren in ${place} met een ouder huis]`,
    whenH: '## Wanneer mensen bellen',
    when: '[vraag de eigenaar: de situatie, in de woorden van de klant]',
    askedH: 'Kopers vragen het zo:',
    howH: '## Hoe een klus gaat',
    how: '[vraag de eigenaar: de stappen, van het telefoontje tot de oplevering]',
    priceH: '## Wat het kost',
    price: '[vraag de eigenaar: een vanaf-prijs, of hoe de prijs tot stand komt. Laat dit stuk weg als de eigenaar geen prijzen geeft]',
    proofH: '## Projecten en reviews',
    proof: (place) => `[vraag de eigenaar: twee of drie klussen in ${place} met foto’s, en waar de reviews staan]`,
    contactH: '## Contact',
    contact: '[vraag de eigenaar: hoe je het bedrijf bereikt, en het gebied waar het werkt]',
    service: '[dienst]',
    faqTitle: '# Vragen en antwoorden',
    faqIntro: (trade, place) => `Concept. Vragen zoals kopers ze aan ChatGPT en Google stellen over ${trade} in ${place}. Herschrijf elke vraag als een vraag aan het bedrijf, en beantwoord hem met de feiten van de eigenaar.`,
    answer: '[antwoord van de eigenaar]',
    noQuestions: '[geen vragen van kopers: de vragengenerator kon niet gelezen worden]',
  },
};

/** The questions worth a place in an FAQ: the problem's words, then the practical ones. Never the "who is the one to pick" kind. */
const FAQ_ANGLES = new Set(['use_case', 'budget']);

function draftsFor({ trade, place, lang, services, home, qs, date }) {
  const d = D[lang === 'nl' ? 'nl' : 'en'];
  const Trade = trade[0].toUpperCase() + trade.slice(1);
  const files = [];
  const svc = services.length ? services : [null];
  const problem = qs?.problem ?? [];
  const faq = qs ? [...problem, ...qs.trade.filter((q) => FAQ_ANGLES.has(q.angle))] : [];

  files.push({ name: '01-home-heading.md', what: 'heading', body: toMarkdown([
    d.headingTitle, '', d.draft, '',
    home ? d.now(home.file, home.title, home.h1) : null, home ? '' : null,
    d.titleH, '', `${Trade} in ${place} | ${d.name}`, '',
    d.h1H, '', `${Trade} in ${place}`, '',
    d.openH, '', d.open,
  ]) });
  svc.forEach((s, i) => {
    const label = s ?? d.service;
    const slug = s ? tradeSlug(s) : 'service';
    const letter = svc.length > 1 ? String.fromCharCode(97 + i) : '';
    files.push({ name: `02${letter}-service-${slug}.md`, what: 'service', service: label, body: toMarkdown([
      d.serviceTitle(label, place), '', d.draft, '',
      `${d.titleLine} ${label} in ${place} | ${d.name}`, `${d.metaH} ${d.meta}`, '',
      d.forWhomH, '', d.forWhom(place), '',
      d.whenH, '', d.when, '',
      ...(problem.length ? [d.askedH, '', ...problem.slice(0, 3).map((q) => `- ${q.text}`), ''] : []),
      d.howH, '', d.how, '',
      d.priceH, '', d.price, '',
      d.proofH, '', d.proof(place), '',
      d.contactH, '', d.contact,
    ]) });
  });
  files.push({ name: '03-faq.md', what: 'faq', body: toMarkdown([
    d.faqTitle, '', d.faqIntro(trade, place), '',
    ...(faq.length ? faq.flatMap((q) => [`## ${q.text}`, '', d.answer, '']) : [d.noQuestions]),
  ]) });
  files.unshift({ name: '00-read-me.md', what: 'readme', body: toMarkdown([
    d.readmeTitle(trade, place), '', d.readmeWhen(date), '',
    ...files.map((f) => `- ${f.name}`), '',
    d.readmeFill,
  ]) });
  return files;
}

/**
 * Write the drafts into `out` (default: <dir>/page-drafts). Refuses a folder that already holds files. With
 * `dryRun`, writes nothing. Never runs git and never sends anything but one GET to the prompt generator.
 */
export async function page({ net, dir = '.', out, trade, place, lang = 'en', qlang, services = [], audience = 'both', noNote = false, dryRun = false, now = new Date() }) {
  const c = copyFor(lang);
  if (!String(trade ?? '').trim() || !String(place ?? '').trim()) throw new Error('Give a trade and a place.');
  const siteDir = resolve(dir);
  if (!existsSync(siteDir) || !statSync(siteDir).isDirectory()) throw new Error(`Not a folder: ${dir}`);
  const target = out ? (isAbsolute(out) ? out : resolve(out)) : join(siteDir, 'page-drafts');
  if (existsSync(target) && (!statSync(target).isDirectory() || readdirSync(target).length)) throw new Error(`The folder ${target} already holds files. Pick another with --out.`);

  const home = readHomeFromCode(siteDir);
  const ql = (qlang ?? lang) === 'nl' ? 'nl' : 'en';
  const res = await net.get(generatorUrl(net.base, { trade, place, lang: ql }));
  const qs = res.ok ? parseQuestions(res.text) : null;
  const files = draftsFor({ trade, place, lang, services, home, qs, date: longDate(isoDay(now), lang) });

  if (!dryRun) {
    mkdirSync(target, { recursive: true });
    for (const f of files) writeFileSync(join(target, f.name), f.body, { flag: 'wx' });
  }
  // Inside the site's folder: say it as the site's own path (page-drafts/). Elsewhere: the full path the user chose.
  const inside = target.startsWith(`${siteDir}${sep}`);
  const shown = inside ? `${relative(siteDir, target).split(sep).join('/')}/` : target;
  const desc = (f) => (f.what === 'service' ? c.pageFiles.service(f.service) : c.pageFiles[f.what]);
  const lines = [
    c.pageTitle(trade, place), '',
    dryRun ? c.pageDry(shown, files.length) : c.pageWritten(shown, files.length), '',
    ...files.map((f) => `- ${f.name}: ${desc(f)}`), '',
    home ? c.pageNow(home.file, home.title, home.h1) : c.pageNoHome, '',
    qs ? null : c.pageNoQuestions, qs ? null : '',
    c.pageNext,
  ];
  const markdown = toMarkdown(noNote ? lines : [...lines, '', ...noteLines(c, 'page', audience)]);
  return { markdown, data: { out: target, written: !dryRun, files, home } };
}
