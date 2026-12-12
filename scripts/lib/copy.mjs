/**
 * Every sentence the skills print, in English and Dutch. Kept in one file so the text checks in tests/ can read all
 * of it: counts and no percentages, no promise of a place, no urgency, and Rank By AI named in a source line or in the
 * one note at the end, nowhere else. Dutch for owners says "ChatGPT en Google", never the jargon. Apostrophe: ’.
 */
import { joinList, quote } from './text.mjs';

export const LIFETIME_URL = 'https://rankbyai.live/lifetime?ref=skill';
export const OWNER_URL = 'https://rankbyai.live/?ref=skill';

const KIND_NL = {
  'lead platform': 'offerteplatform', directory: 'bedrijvengids', 'review site': 'reviewsite', 'list or ranking': 'lijst of ranking',
  'comparison site': 'vergelijkingssite', 'social or forum': 'social of forum', institution: 'instelling', news: 'nieuws', 'other site': 'andere site',
};

const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;

/** Why a redirect of the home page was not followed, by the code the network module gives. */
const REDIRECT_WHY_EN = {
  'not-web': 'not a web address', downgrade: 'from https to http', login: 'an address with a login in it', 'other-site': 'another site',
  'other-port': 'another port', private: 'an address on a private network', 'no-dns': 'a host that does not resolve',
  'not-read': 'not one of the pages these skills read', invalid: 'not a valid address',
};
const REDIRECT_WHY_NL = {
  'not-web': 'geen webadres', downgrade: 'van https naar http', login: 'een adres met een login erin', 'other-site': 'een andere site',
  'other-port': 'een andere poort', private: 'een adres op een privénetwerk', 'no-dns': 'een host die niet bestaat',
  'not-read': 'geen van de pagina’s die deze skills lezen', invalid: 'geen geldig adres',
};

const en = {
  lang: 'en',
  kind: (k) => k || '–',
  country: (c) => c,

  /* ---------- sources and the one note ---------- */
  sourceIndex: (date) => (date ? `Source: Rank By AI’s citation index, counted on ${date}.` : 'Source: Rank By AI’s citation index.'),
  sourceIndexNone: (trade, cc) => `Source: Rank By AI’s citation index, which has no page for ${trade} in ${cc}.`,
  sourceGenerator: (qlang) => `Source: Rank By AI’s prompt generator, made from templates in ${qlang === 'nl' ? 'Dutch' : 'English'}; nothing was sent to an AI and nothing was stored.`,
  noteLabel: 'Note from Rank By AI, the maker of this skill.',
  free: {
    index: 'This is one snapshot from the index.',
    audit: 'This is one snapshot from the index, plus a check of the site.',
    site: 'This is one check of the site.',
    questions: 'These questions come from templates; nothing was asked.',
    page: 'These are drafts; nothing was published.',
  },
  paid: {
    owner: `Rank By AI also measures the AI answers themselves on a schedule, keeps the history and does the work: ${OWNER_URL}`,
    agency: `For agencies, Rank By AI measures the AI answers themselves on a schedule, keeps the history and writes the client reports, with lifetime access on your own keys: ${LIFETIME_URL}`,
    both: `Rank By AI also measures the AI answers themselves on a schedule with history and does the work, for owners at ${OWNER_URL} and for agencies with lifetime access on their own keys at ${LIFETIME_URL}`,
  },
  varies: 'Answers and search results vary from one time to the next: these are counts from one date, not a ranking promise.',

  /* ---------- citation-index-lookup ---------- */
  lookupTitle: (trade, place, cc) => `# Where answers look for ${trade} in ${place} (${cc})`,
  placeIntro: (place, searches, trade, date) => `In ${place} the index ran ${plural(searches, 'Google search', 'Google searches')} for ${trade}, on ${date}. These sites came back:`,
  placeHead: ['Site', 'Kind', 'Came back in', 'Highest position'],
  cameBack: (k, n) => `${k} of ${n} ${n === 1 ? 'search' : 'searches'}`,
  noneBack: 'No directory, review site or platform came back in these searches.',
  businesses: (b) => `The businesses’ own sites in these searches: ${b}. The index counts them and names none.`,
  acrossTitle: (country) => `## Across ${country}`,
  acrossIntro: (places, trade) => `In how many of the ${places} places in the index each site came back for ${trade}:`,
  acrossHead: ['Site', 'Kind', 'Places'],
  ofPlaces: (k, n) => `${k} of ${n}`,
  citedTitle: '## What AI answers cited',
  citedIntro: (answers, engines, date, withSources) => `${plural(answers, 'AI answer', 'AI answers')} (${engines.join(', ') || 'engine not given'}, ${date}); ${withSources} of them cited a source:`,
  citedHead: ['Site', 'Kind', 'Cited in'],
  ofAnswers: (k, n) => `${k} of ${n} answers`,
  readTitle: '## How to read this',
  readLines: [
    'These are counts of what came back in Google searches on one date. AI assistants that search the web lean on pages like these. Answers and results vary from one time to the next: this is not a ranking promise.',
    'The public index does not say which businesses these pages list. To know whether a business is on them, open the pages and look.',
  ],
  placeMissingTitle: (trade, place, cc) => `# ${trade} in ${place} (${cc}): this place is not in the index`,
  noPlaces: (trade, country, place) => `The index has no counts per place for ${trade} in ${country} yet, so none for ${place}. Nothing is guessed.`,
  placeMissing: (trade, n, country, place, table = true) => `The index has ${trade} in ${n} places in ${country}, but not in ${place}. No counts are given for ${place}, and none are guessed.${table ? ' The counts below are for the whole country.' : ''}`,
  notFoundTitle: (trade, cc) => `# ${trade} in ${cc}: not in the index`,
  notFound: (trade, cc) => `The index holds no counts for ${trade} in ${cc}. Nothing is guessed. Ask for the list of trades the index holds for ${cc}, and pick one of those words.`,
  unreadableTitle: (what) => `# ${what}: the index could not be read`,
  unreadable: (status, error) => `The page answered ${status ? `HTTP ${status}` : 'nothing'}${error ? ` (${error})` : ''}, without the index’s figures. Nothing is guessed: try again later.`,
  redirect: ({ host, why }) => `a redirect to ${host} (${REDIRECT_WHY_EN[why] ?? why}), which was not followed`,

  /* ---------- trades (a helper list, not a report) ---------- */
  tradesTitle: (cc) => `# Trades in the index for ${cc}`,
  tradesHead: ['Trade', 'Slug', 'Searches', 'Places'],

  /* ---------- buyer-questions ---------- */
  questionsTitle: (trade, place) => `# Questions buyers ask about ${trade} in ${place}`,
  tradeWords: '## In the words of the trade',
  problemWords: '## In the words of the problem',
  noProblems: (place) => `The generator has no questions in the words of the problem for this trade yet. Write two yourself: what is wrong, the way a customer says it, then “who in ${place} can help?”.`,
  useTitle: '## How to use them',
  useLines: [
    'Ask each question yourself in ChatGPT, Gemini, Perplexity and Google, and count in how many answers a business is named. Answers vary from one time to the next: ask on more than one day before you read anything into it.',
    'Keep the two groups apart. Answers to questions in the words of the problem often name no business at all.',
    'Leave out questions that name your own business: they show how answers describe you, not whether buyers find you.',
  ],
  generatorUnreadable: (status) => `The prompt generator answered ${status ? `HTTP ${status}` : 'nothing'}, without questions. Nothing is guessed: try again later.`,

  /* ---------- local-aeo-audit ---------- */
  auditTitle: (host, trade, place) => (trade && place ? `# Check of ${host} for ${trade} in ${place}` : `# Check of ${host}`),
  auditIndexOnlyTitle: (trade, place) => `# Check for ${trade} in ${place}`,
  readOn: (date) => `Read on ${date}.`,
  whereTitle: (place) => `## Where answers look in ${place}`,
  noIndexInput: 'The index was not read: give the trade, the place and the country to see where answers look.',
  siteTitle: '## The site',
  noSite: 'No site was given, so the site was not checked.',
  answer: { yes: 'Yes', no: 'No', unknown: 'Could not tell', notNeeded: 'No, and not needed' },
  q: {
    reach: 'Could the home page be read?',
    clarity: 'Does the title or main heading name the trade and the place?',
    menu: 'Are Projects, Reviews and About in the menu?',
    selfList: 'Does the home page link to a ranking list on the site itself?',
    crawlers: 'May search and answer crawlers read the site?',
    robots: 'Is there a robots.txt?',
    llms: 'Is there an llms.txt?',
  },
  proof: { projects: 'Projects', reviews: 'Reviews', about: 'About' },
  why: {
    reachOk: (status) => `HTTP ${status}.`,
    reachBad: (status, error, redirect) => (status ? `It answered HTTP ${status}${redirect ? `, ${en.redirect(redirect)}` : ''}.` : `It did not answer${error ? ` (${error})` : ''}.`),
    unread: 'The home page could not be read.',
    noInput: 'Not checked: give the trade and the place.',
    names: (t) => (t.trade && t.place ? 'the trade and the place' : t.trade ? 'the trade, not the place' : t.place ? 'the place, not the trade' : 'neither'),
    clarity: (title, h1, nt, nh) =>
      `${title ? `The title ${quote(title)} names ${nt}` : 'There is no title'}; ${h1 ? `the main heading ${quote(h1)} names ${nh}` : 'there is no main heading (h1)'}.`,
    menuFound: (found) => `Found: ${joinList(found.map((x) => quote(x, 40)))}.`,
    menuMissing: (found, missing) => `Found: ${found.length ? joinList(found.map((x) => quote(x, 40))) : 'none of them'}. Missing: ${joinList(missing)}.`,
    menuNoNav: ' The page has no nav or header, so all its links were read.',
    selfListSeen: (text, path) => `The home page links to ${quote(text, 60)} (${quote(path, 80)}), a page on the site itself.`,
    selfListNone: 'No such link seen. The check reads the home page and nothing else.',
    crawlersOk: (hasRobots) => (hasRobots ? 'robots.txt lets them in.' : 'There is no robots.txt, so every crawler may read the site.'),
    crawlersBad: (list) => `robots.txt blocks ${joinList(list)}.`,
    training: (list) => ` It also blocks ${joinList(list)}, ${list.length === 1 ? 'a training crawler' : 'training crawlers'}: that is your own choice.`,
    robotsOk: 'Present.',
    robotsNone: 'Without one, every crawler may read the site.',
    llmsOk: 'Present. Good to have, not a reason to be named: no measured effect.',
    llmsNone: 'Good to have, not a reason to be named: no measured effect.',
  },
  fixesTitle: '## Fixes, in this order',
  noFixes: 'No fixes from this check.',
  fix: {
    reach: (what, date) => `Make the home page load for everyone, without a login or an error. The read on ${date} got ${what}: 1 of 1 reads failed.`,
    redirect: (status, { host, why }, date) =>
      why === 'downgrade'
        ? `Serve the home page over https: it sends visitors from https to http, and the check does not follow that step down. The read on ${date} got HTTP ${status}: 1 of 1 reads ended there.`
        : `The home page sends visitors on to ${host} (${REDIRECT_WHY_EN[why] ?? why}), and the check does not follow that. If ${host} is your own site, run the check again on that address; if not, find out why the home page sends people there. The read on ${date} got HTTP ${status}: 1 of 1 reads ended in that redirect.`,
    crawlers: (list, k, n, date) => `Let ${joinList(list)} read the site: change robots.txt, and keep blocking training crawlers if you like. ${k} of the ${n} search and answer crawlers are blocked (robots.txt read on ${date}).`,
    sources: (items, trade, place, date) =>
      `See whether the business is listed on ${joinList(items)}, from the searches for ${trade} in ${place} (searched on ${date}). A directory or review site usually takes a free profile; a lead platform sells leads, and whether that is worth paying for is your choice.`,
    sourceItem: (site, k, n) => `${site} (${k} of ${n} ${n === 1 ? 'search' : 'searches'})`,
    clarity: (trade, place, tn, hn, date) =>
      `Name the trade and the place in the title and the main heading, for example “${trade} in ${place} | [your business name]”. Now the title names ${tn} of the 2 and the main heading ${hn} of the 2 (read on ${date}).`,
    menu: (missing, foundCount, date) =>
      `Put ${joinList(missing)} in the menu: pages with your projects, your reviews and who you are give answers proof to lean on. ${foundCount} of 3 found (read on ${date}).`,
    selfList: (text, k, n, date) =>
      `Take the link to ${quote(text, 60)} off the home page, or turn that page into a plain page of your own work. A list on your own site that ranks you above others reads as an ad, not as proof. ${k} of the ${n} links on the home page ${k === 1 ? 'is' : 'are'} such a link (read on ${date}).`,
  },

  /* ---------- local-business-page ---------- */
  pageTitle: (trade, place) => `# Drafts for ${trade} in ${place}`,
  pageWritten: (out, k) => `Written to ${out} (${plural(k, 'file', 'files')}). Nothing was published, committed or pushed, and no file of the site was changed.`,
  pageDry: (out, k) => `Dry run: nothing was written. These ${plural(k, 'file', 'files')} would go to ${out}:`,
  pageFiles: {
    readme: 'what is here and how to use it',
    heading: 'a title and main heading that name the trade and the place',
    service: (s) => `a service page for ${s}`,
    faq: 'questions buyers ask, to answer with the owner’s facts',
  },
  pageNow: (file, title, h1) => `The site’s home page now (${file}): ${title ? `title ${quote(title)}` : 'no title'}, ${h1 ? `main heading ${quote(h1)}` : 'no main heading'}.`,
  pageNoHome: 'No home page file was found in the code, so the current title and heading are not shown.',
  pageNext: 'Fill each [ask the owner: …] with the owner’s facts; make nothing up. Nothing goes on a branch, and nothing goes live, without a yes.',
  pageNoQuestions: 'The prompt generator could not be read, so the FAQ draft has no buyer questions. Nothing is guessed.',
};

const nl = {
  lang: 'nl',
  kind: (k) => (k ? KIND_NL[k] ?? k : '–'),
  country: (c) => (c === 'the Netherlands' ? 'Nederland' : c === 'Belgium' ? 'België' : c === 'the United States' ? 'de Verenigde Staten' : c === 'the United Kingdom' ? 'het Verenigd Koninkrijk' : c === 'Australia' ? 'Australië' : c === 'New Zealand' ? 'Nieuw-Zeeland' : c),

  sourceIndex: (date) => (date ? `Bron: de AI-index van Rank By AI, geteld op ${date}.` : 'Bron: de AI-index van Rank By AI.'),
  sourceIndexNone: (trade, cc) => `Bron: de AI-index van Rank By AI, die geen pagina heeft voor ${trade} in ${cc}.`,
  sourceGenerator: (qlang) => `Bron: de vragengenerator van Rank By AI, gemaakt uit sjablonen in het ${qlang === 'nl' ? 'Nederlands' : 'Engels'}; er is niets aan een AI gevraagd en niets bewaard.`,
  noteLabel: 'Notitie van Rank By AI, de maker van deze skill.',
  free: {
    index: 'Dit is één momentopname uit de index.',
    audit: 'Dit is één momentopname uit de index, plus een check van de site.',
    site: 'Dit is één check van de site.',
    questions: 'Deze vragen komen uit sjablonen; er is niets gevraagd.',
    page: 'Dit zijn concepten; er is niets gepubliceerd.',
  },
  paid: {
    owner: `Rank By AI meet ook in de antwoorden van ChatGPT en Google zelf, volgens een schema en met de geschiedenis, en doet het werk: ${OWNER_URL}`,
    agency: `Voor bureaus meet Rank By AI in de AI-antwoorden zelf, volgens een schema en met de geschiedenis, en schrijft het de rapporten voor je klanten, met levenslange toegang op je eigen sleutels: ${LIFETIME_URL}`,
    both: `Rank By AI meet ook in de antwoorden van ChatGPT en Google zelf, volgens een schema en met de geschiedenis, en doet het werk, voor ondernemers op ${OWNER_URL} en voor bureaus met levenslange toegang op eigen sleutels op ${LIFETIME_URL}`,
  },
  varies: 'Antwoorden en zoekresultaten verschillen per keer: dit zijn tellingen van één datum, geen belofte van een plek.',

  lookupTitle: (trade, place, cc) => `# Waar antwoorden kijken voor ${trade} in ${place} (${cc})`,
  placeIntro: (place, searches, trade, date) => `In ${place} deed de index ${searches} ${searches === 1 ? 'zoekopdracht' : 'zoekopdrachten'} in Google naar ${trade}, op ${date}. Deze sites kwamen terug:`,
  placeHead: ['Site', 'Soort', 'Kwam terug in', 'Hoogste positie'],
  cameBack: (k, n) => `${k} van ${n} ${n === 1 ? 'zoekopdracht' : 'zoekopdrachten'}`,
  noneBack: 'Er kwam geen gids, reviewsite of platform terug in deze zoekopdrachten.',
  businesses: (b) => `De eigen sites van bedrijven in deze zoekopdrachten: ${b}. De index telt ze en noemt er geen.`,
  acrossTitle: (country) => `## In heel ${country}`,
  acrossIntro: (places, trade) => `In hoeveel van de ${places} plaatsen in de index elke site terugkwam voor ${trade}:`,
  acrossHead: ['Site', 'Soort', 'Plaatsen'],
  ofPlaces: (k, n) => `${k} van ${n}`,
  citedTitle: '## Wat AI-antwoorden als bron noemden',
  citedIntro: (answers, engines, date, withSources) => `${answers} AI-antwoorden (${engines.join(', ') || 'onbekend'}, ${date}); ${withSources} daarvan noemden een bron:`,
  citedHead: ['Site', 'Soort', 'Genoemd in'],
  ofAnswers: (k, n) => `${k} van ${n} antwoorden`,
  readTitle: '## Zo lees je dit',
  readLines: [
    'Dit zijn tellingen van wat terugkwam in zoekopdrachten in Google, op één datum. ChatGPT en Google leunen in hun antwoorden op zulke pagina’s. Antwoorden en resultaten verschillen per keer: dit is geen belofte van een plek.',
    'De openbare index zegt niet welke bedrijven op deze pagina’s staan. Wil je weten of een bedrijf erop staat, open dan de pagina’s en kijk.',
  ],
  placeMissingTitle: (trade, place, cc) => `# ${trade} in ${place} (${cc}): deze plaats staat niet in de index`,
  noPlaces: (trade, country, place) => `De index heeft nog geen tellingen per plaats voor ${trade} in ${country}, dus ook niet voor ${place}. Er wordt niets gegokt.`,
  placeMissing: (trade, n, country, place, table = true) => `De index heeft ${trade} in ${n} plaatsen in ${country}, maar niet in ${place}. Voor ${place} staan er geen tellingen, en er wordt niets gegokt.${table ? ' De tellingen hieronder gaan over het hele land.' : ''}`,
  notFoundTitle: (trade, cc) => `# ${trade} in ${cc}: niet in de index`,
  notFound: (trade, cc) => `De index heeft geen tellingen voor ${trade} in ${cc}. Er wordt niets gegokt. Vraag de lijst met vakken die de index voor ${cc} heeft, en kies een van die woorden.`,
  unreadableTitle: (what) => `# ${what}: de index kon niet gelezen worden`,
  unreadable: (status, error) => `De pagina gaf ${status ? `HTTP ${status}` : 'geen antwoord'}${error ? ` (${error})` : ''}, zonder de cijfers van de index. Er wordt niets gegokt: probeer het later nog eens.`,
  redirect: ({ host, why }) => `een doorverwijzing naar ${host} (${REDIRECT_WHY_NL[why] ?? why}), die niet gevolgd is`,

  tradesTitle: (cc) => `# Vakken in de index voor ${cc}`,
  tradesHead: ['Vak', 'Slug', 'Zoekopdrachten', 'Plaatsen'],

  questionsTitle: (trade, place) => `# Vragen die kopers stellen over ${trade} in ${place}`,
  tradeWords: '## In de woorden van het vak',
  problemWords: '## In de woorden van het probleem',
  noProblems: (place) => `De generator heeft voor dit vak nog geen vragen in de woorden van het probleem. Schrijf er zelf twee: wat er mis is, zoals een klant het zegt, en dan “wie in ${place} kan me helpen?”.`,
  useTitle: '## Zo gebruik je ze',
  useLines: [
    'Stel elke vraag zelf in ChatGPT en Google (en in Gemini en Perplexity), en tel in hoeveel antwoorden een bedrijf genoemd wordt. Antwoorden verschillen per keer: vraag het op meer dan één dag voor je er iets uit opmaakt.',
    'Houd de twee groepen apart. Antwoorden op vragen in de woorden van het probleem noemen vaak helemaal geen bedrijf.',
    'Laat vragen met de naam van je eigen bedrijf weg: die laten zien hoe antwoorden je beschrijven, niet of kopers je vinden.',
  ],
  generatorUnreadable: (status) => `De vragengenerator gaf ${status ? `HTTP ${status}` : 'geen antwoord'}, zonder vragen. Er wordt niets gegokt: probeer het later nog eens.`,

  auditTitle: (host, trade, place) => (trade && place ? `# Check van ${host} voor ${trade} in ${place}` : `# Check van ${host}`),
  auditIndexOnlyTitle: (trade, place) => `# Check voor ${trade} in ${place}`,
  readOn: (date) => `Gelezen op ${date}.`,
  whereTitle: (place) => `## Waar antwoorden kijken in ${place}`,
  noIndexInput: 'De index is niet gelezen: geef het vak, de plaats en het land om te zien waar antwoorden kijken.',
  siteTitle: '## De site',
  noSite: 'Er is geen site opgegeven, dus de site is niet gecheckt.',
  answer: { yes: 'Ja', no: 'Nee', unknown: 'Niet te zeggen', notNeeded: 'Nee, en niet nodig' },
  q: {
    reach: 'Kon de homepage gelezen worden?',
    clarity: 'Noemt de titel of de hoofdkop het vak en de plaats?',
    menu: 'Staan Projecten, Reviews en Over ons in het menu?',
    selfList: 'Linkt de homepage naar een ranglijst op de site zelf?',
    crawlers: 'Mogen de zoek- en antwoordcrawlers de site lezen?',
    robots: 'Is er een robots.txt?',
    llms: 'Is er een llms.txt?',
  },
  proof: { projects: 'Projecten', reviews: 'Reviews', about: 'Over ons' },
  why: {
    reachOk: (status) => `HTTP ${status}.`,
    reachBad: (status, error, redirect) => (status ? `De homepage gaf HTTP ${status}${redirect ? `, ${nl.redirect(redirect)}` : ''}.` : `De homepage gaf geen antwoord${error ? ` (${error})` : ''}.`),
    unread: 'De homepage kon niet gelezen worden.',
    noInput: 'Niet gecheckt: geef het vak en de plaats.',
    names: (t) => (t.trade && t.place ? 'het vak en de plaats' : t.trade ? 'het vak, niet de plaats' : t.place ? 'de plaats, niet het vak' : 'geen van beide'),
    clarity: (title, h1, nt, nh) =>
      `${title ? `De titel ${quote(title)} noemt ${nt}` : 'Er is geen titel'}; ${h1 ? `de hoofdkop ${quote(h1)} noemt ${nh}` : 'er is geen hoofdkop (h1)'}.`,
    menuFound: (found) => `Gevonden: ${joinList(found.map((x) => quote(x, 40)), 'nl')}.`,
    menuMissing: (found, missing) => `Gevonden: ${found.length ? joinList(found.map((x) => quote(x, 40)), 'nl') : 'geen van de drie'}. Mist: ${joinList(missing, 'nl')}.`,
    menuNoNav: ' De pagina heeft geen nav of header, dus alle links zijn gelezen.',
    selfListSeen: (text, path) => `De homepage linkt naar ${quote(text, 60)} (${quote(path, 80)}), een pagina op de site zelf.`,
    selfListNone: 'Geen zulke link gezien. De check leest de homepage en verder niets.',
    crawlersOk: (hasRobots) => (hasRobots ? 'robots.txt laat ze toe.' : 'Er is geen robots.txt, dus elke crawler mag de site lezen.'),
    crawlersBad: (list) => `robots.txt blokkeert ${joinList(list, 'nl')}.`,
    training: (list) => ` robots.txt blokkeert ook ${joinList(list, 'nl')}, ${list.length === 1 ? 'een trainingscrawler' : 'trainingscrawlers'}: dat is je eigen keuze.`,
    robotsOk: 'Aanwezig.',
    robotsNone: 'Zonder robots.txt mag elke crawler de site lezen.',
    llmsOk: 'Aanwezig. Fijn om te hebben, geen reden om genoemd te worden: er is geen gemeten effect.',
    llmsNone: 'Fijn om te hebben, geen reden om genoemd te worden: er is geen gemeten effect.',
  },
  fixesTitle: '## Wat je kunt doen, in deze volgorde',
  noFixes: 'Deze check geeft geen punten om te verbeteren.',
  fix: {
    reach: (what, date) => `Zorg dat de homepage voor iedereen laadt, zonder login of foutmelding. Op ${date} gaf de homepage ${what}: 1 van 1 keer mislukt.`,
    redirect: (status, { host, why }, date) =>
      why === 'downgrade'
        ? `Laat de homepage over https laden: hij stuurt bezoekers van https naar http, en de check volgt die stap terug niet. Op ${date} gaf de homepage HTTP ${status}: 1 van 1 keer eindigde daar.`
        : `De homepage stuurt bezoekers door naar ${host} (${REDIRECT_WHY_NL[why] ?? why}), en de check volgt dat niet. Is ${host} je eigen site, draai de check dan opnieuw op dat adres; zo niet, zoek uit waarom de homepage mensen daarheen stuurt. Op ${date} gaf de homepage HTTP ${status}: 1 van 1 keer die doorverwijzing.`,
    crawlers: (list, k, n, date) => `Laat ${joinList(list, 'nl')} de site lezen: pas robots.txt aan. Trainingscrawlers mag je blijven blokkeren. ${k} van de ${n} zoek- en antwoordcrawlers zijn geblokkeerd (robots.txt gelezen op ${date}).`,
    sources: (items, trade, place, date) =>
      `Kijk of het bedrijf op ${joinList(items, 'nl')} staat, uit de zoekopdrachten naar ${trade} in ${place} (gezocht op ${date}). Een gids of reviewsite heeft meestal een gratis profiel; een offerteplatform verkoopt leads, en of dat het geld waard is, kies je zelf.`,
    sourceItem: (site, k, n) => `${site} (${k} van ${n} ${n === 1 ? 'zoekopdracht' : 'zoekopdrachten'})`,
    clarity: (trade, place, tn, hn, date) =>
      `Noem het vak en de plaats in de titel en de hoofdkop, bijvoorbeeld “${trade} in ${place} | [naam van je bedrijf]”. Nu noemt de titel ${tn} van de 2 en de hoofdkop ${hn} van de 2 (gelezen op ${date}).`,
    menu: (missing, foundCount, date) =>
      `Zet ${joinList(missing, 'nl')} in het menu: pagina’s met je projecten, je reviews en wie je bent zijn bewijs waar antwoorden op kunnen leunen. ${foundCount} van de 3 gevonden (gelezen op ${date}).`,
    selfList: (text, k, n, date) =>
      `Haal de link naar ${quote(text, 60)} van de homepage, of maak van die pagina een gewone pagina met je eigen werk. Een lijstje op je eigen site dat jou boven anderen zet, leest als reclame, niet als bewijs. ${k} van de ${n} links op de homepage ${k === 1 ? 'is' : 'zijn'} zo’n link (gelezen op ${date}).`,
  },

  pageTitle: (trade, place) => `# Concepten voor ${trade} in ${place}`,
  pageWritten: (out, k) => `Geschreven in ${out} (${k} ${k === 1 ? 'bestand' : 'bestanden'}). Er is niets gepubliceerd, gecommit of gepusht, en geen bestand van de site is veranderd.`,
  pageDry: (out, k) => `Proefrun: er is niets geschreven. Deze ${k} ${k === 1 ? 'bestand' : 'bestanden'} zouden in ${out} komen:`,
  pageFiles: {
    readme: 'wat hier staat en hoe je het gebruikt',
    heading: 'een titel en hoofdkop met het vak en de plaats',
    service: (s) => `een dienstpagina voor ${s}`,
    faq: 'vragen van kopers, om te beantwoorden met de feiten van de eigenaar',
  },
  pageNow: (file, title, h1) => `De homepage van de site nu (${file}): ${title ? `titel ${quote(title)}` : 'geen titel'}, ${h1 ? `hoofdkop ${quote(h1)}` : 'geen hoofdkop'}.`,
  pageNoHome: 'In de code is geen homepagebestand gevonden, dus de huidige titel en kop staan er niet bij.',
  pageNext: 'Vul elke [vraag de eigenaar: …] in met de feiten van de eigenaar; verzin niets. Er komt niets op een branch, en er gaat niets live, zonder een ja.',
  pageNoQuestions: 'De vragengenerator kon niet gelezen worden, dus het FAQ-concept heeft geen vragen van kopers. Er wordt niets gegokt.',
};

export const COPY = { en, nl };
export const copyFor = (lang) => (lang === 'nl' ? nl : en);
