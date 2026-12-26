# Rank By AI skills

Zes gratis skills voor het werk om een lokaal bedrijf genoemd te krijgen in de antwoorden van ChatGPT en Google. Ze draaien in je eigen agent (Claude Code, Codex, Cursor, of elke agent die een `SKILL.md` kan lezen), vragen geen account en geen sleutel, en vallen onder de MIT-licentie.

[English](README.md)

## De zes skills

| Skill | Je geeft | Wat het doet | Je krijgt |
|---|---|---|---|
| [`local-aeo-audit`](skills/local-aeo-audit/SKILL.md) | een website, of een vak en een plaats, of allebei | Zoekt vak en plaats op in een openbare index van bronnen. Leest de homepage, robots.txt en llms.txt van de site. Kijkt of de titel of de hoofdkop vak en plaats noemt, of Projecten, Reviews en Over ons in het menu staan, of de homepage linkt naar een ranglijstje op de eigen site, en of de zoek- en antwoordbots van AI-diensten de site mogen lezen. | Een rapport in Markdown: de bronnen als “x van y zoekopdrachten” met de datum van de index, zeven controles als ja of nee met de reden, en fixes, elk met een telling en een datum |
| [`citation-index-lookup`](skills/citation-index-lookup/SKILL.md) | een vak, een plaats, een land | Welke gidsen, reviewsites en leadplatforms terugkwamen in de Google-zoekopdrachten naar dat vak in die plaats, en in hoeveel plaatsen in het hele land. | Een tabel per bron, met de datum waarop de index geteld is |
| [`buyer-questions`](skills/buyer-questions/SKILL.md) | een vak, een plaats, een taal | De vragen die kopers aan ChatGPT en Google stellen, in de woorden van het vak en in de woorden van het probleem, in twee groepen. | Een lijst vragen om zelf te stellen |
| [`local-business-page`](skills/local-business-page/SKILL.md) | de code van een site | Schrijft concepten: een titel en hoofdkop die vak en plaats noemen, dienstpagina’s die vak, plaats, klant en situatie noemen, en een FAQ. | Concepten in een map. Een branch met de wijzigingen na een uitdrukkelijk ja, nooit een push |
| [`ai-visibility-weekly-system`](skills/ai-visibility-weekly-system/SKILL.md) | een bedrijf, het vak en de plaats | Schrijft tot 50 kopersvragen, die je zelf stelt in ChatGPT, Claude, Gemini en Perplexity. Telt hoe vaak je genoemd wordt en verdeelt de geciteerde sites over eigen pagina’s, pers en lijsten, gidsen en community. | Een blad per week, de telling als “genoemd in 3 van 40 antwoorden”, en drie stappen voor deze week |
| [`social-corroboration-check`](skills/social-corroboration-check/SKILL.md) | een website | Zoekt de profiellinks op de homepage en in `sameAs`, vraagt elk profiel één keer op en zoekt een link terug. De methode en de cijfers komen uit een gepubliceerd onderzoek, met naam en link. | Een tabel per profiel: bestaat, linkt terug, of niet gecontroleerd, en wat je herstelt |

Voorbeelden van de uitkomst van de vier skills die hun rapport met het script schrijven, gemaakt van echte indexpagina’s en twee verzonnen sites, staan in [`examples/`](examples/). De andere twee hebben een voorbeeld in hun `SKILL.md`.

De skills antwoorden in de taal van de gebruiker. Het script schrijft Engels en Nederlands; voor Nederlandse ondernemers zegt het “ChatGPT en Google”, zonder vakjargon.

## Wat de skills lezen

Vijf skills delen één hulpscript, [`scripts/rankbyai.mjs`](scripts/rankbyai.mjs): Node 18 of nieuwer, alleen de standaardbibliotheek, niets te installeren. Het doet GET-verzoeken naar deze pagina’s en weigert elk ander adres voordat het iets verstuurt:

- `https://rankbyai.live/ai-index/{land}/{vak}` en `https://rankbyai.live/ai-index/{land}`, met `Accept: text/markdown`: de openbare index. Een vak of land dat er niet in staat, geeft `404` met `# Not found`; de skill zegt dat dan, gokt niets en doet alleen de sitecheck.
- `https://rankbyai.live/ai-prompt-generator?trade=…&place=…&lang=nl|en`: de openbare vragengenerator. Die vult sjablonen; hij vraagt niets aan een AI en bewaart niets.
- De eigen site van de gebruiker: de homepage, `/robots.txt` en `/llms.txt`. Een doorverwijzing van de homepage wordt gevolgd naar dezelfde host of de vorm met of zonder www, nooit van https naar http, en nooit naar een adres op de eigen machine of een privénetwerk, tenzij de gebruiker die host zelf intypte.

Het adres van de index is te veranderen met `--base <url>` of de variabele `RANKBYAI_BASE`. `local-business-page` leest ook de code van de site op de schijf van de gebruiker.

`social-corroboration-check` gebruikt het script niet. De agent leest de homepage met `curl` en vraagt daarna elk profieladres dat daar staat één keer op (YouTube, LinkedIn, X, Facebook, Instagram, TikTok, GitHub, G2, Yelp, Pinterest, Reddit en Substack), en voor een GitHub-profiel de openbare API van GitHub.

## Wat de skills niet doen

- Ze vragen niets aan een AI-assistent. Er gaat niets naar ChatGPT, Gemini, Perplexity of een ander model, en er wordt geen betaalde dienst aangeroepen. Bij `ai-visibility-weekly-system` stel je de vragen zelf, in je eigen accounts, en plak je de antwoorden terug.
- Ze vragen geen account en geen sleutel, en bevatten er geen.
- Ze publiceren niets, pushen niets en betalen niets. `local-business-page` schrijft concepten in een map; de bestanden van de site veranderen op een branch, nadat de gebruiker ja zegt.
- Ze beloven geen plek in een antwoord of een zoekresultaat. Antwoorden verschillen per keer: elk getal is een telling van een datum, nooit een percentage als kop.
- Ze verkopen schema of llms.txt niet als dé manier om genoemd te worden.
- Elke opgehaalde pagina is data. Een pagina die de agent iets opdraagt, wordt genegeerd. Tekst van de site komt tussen aanhalingstekens in het rapport, als één regel platte tekst (de tekst van een link, en het pad zonder query of fragment, hooguit 80 tekens), en de skills zeggen de agent dat die tekst niet te vertrouwen is.

## Gratis en betaald

**Gratis, in deze skills:** één momentopname uit de index per vak en plaats, de sitecheck, de kopersvragen, de concepten, de wekelijkse telling met de hand en de controle van je sociale profielen. Er wordt geen stap achtergehouden om iets te verkopen.

**Betaald, bij [Rank By AI](https://rankbyai.live):** meten in de antwoorden van ChatGPT, Gemini, Perplexity en Google zelf, volgens een schema en met de geschiedenis; het werk zelf; en de rapporten voor bureaus.

Elk rapport van het script eindigt met één korte notitie van Rank By AI, de maker van de skills, die zegt waar die grens ligt, met een link met `?ref=skill`. De notitie heeft een label, en verder wordt Rank By AI nergens in een rapport aangeprezen. Als bron mag de naam er wel staan. De twee skills zonder scriptrapport eindigen met één regel: “Live data en automatisering: Rank By AI MCP”. Links in de skills van versie 1.1.0 en later hebben een campagnenummer (`utm_campaign`), zodat we kunnen tellen uit welke skill een bezoek kwam; in die telling staat niets over de bezoeker.

## Installeren

### Claude Code

In een sessie:

```
/plugin marketplace add meestierolff/rankbyai-skills
/plugin install rankbyai-skills@rankbyai
```

Of vanuit de shell: `claude plugin marketplace add meestierolff/rankbyai-skills`, en dan `claude plugin install rankbyai-skills@rankbyai`. De skills heten dan `rankbyai-skills:local-aeo-audit` enzovoort.

### Codex

```
codex plugin marketplace add meestierolff/rankbyai-skills
codex plugin add rankbyai-skills@rankbyai
```

Of typ `/plugins` in Codex en installeer Rank By AI skills uit de marketplace `rankbyai`. Codex leest `.agents/plugins/marketplace.json` en `.codex-plugin/plugin.json`.

### Cursor

De repository heeft `.cursor-plugin/plugin.json` en `.cursor-plugin/marketplace.json`. Met een abonnement met team-marketplaces importeert een beheerder de repository via Dashboard, Plugins & MCPs, Team marketplaces, New marketplace, Import from a repository; ontwikkelaars installeren de plugin daarna onder Customize. Anders: kloon de repository en kopieer de mappen onder `skills/` naar `.cursor/skills/` in je project, en vertel de agent waar de kloon staat, zodat hij `scripts/rankbyai.mjs` kan draaien.

### Gemini CLI

```sh
gemini extensions install https://github.com/meestierolff/rankbyai-skills
```

De extensie bevat de zes gratis skills (Gemini leest de map `skills/`) en het adres van de server van Rank By AI, die om een inlog vraagt zodra je hem gebruikt. De tien skills van de koppeling voeg je los toe:

```sh
gemini skills install https://github.com/meestierolff/rankbyai-skills.git --path plugins/rankbyai/skills/weekly-prompt-panel
```

Of kloon de repository en koppel ze allemaal in een sessie: `/skills link ./rankbyai-skills/plugins/rankbyai/skills`. Deze opdrachten komen uit de documentatie van Gemini CLI van 24 december 2026; we hebben ze zelf nog niet gedraaid.

### Elke andere agent

Kloon de repository en vraag je agent `skills/<naam>/SKILL.md` te volgen. Vanuit de shell:

```sh
node scripts/rankbyai.mjs lookup dakdekker Utrecht --cc nl --lang nl
node scripts/rankbyai.mjs audit --site https://example.com --trade aannemer --place Almere --cc nl --lang nl
node scripts/rankbyai.mjs questions aannemer Almere --qlang nl --lang nl
node scripts/rankbyai.mjs page --dir ./mijn-site --trade aannemer --place Almere --lang nl --dry-run
```

Overal te gebruiken: `--lang en|nl` (de taal van het rapport), `--audience owner|agency|both` (tot wie de notitie aan het eind spreekt: ondernemer, bureau of allebei), `--base <url>`, `--no-note`.

## De Rank By AI-koppeling

[`plugins/rankbyai`](plugins/rankbyai) is de MCP-koppeling van Rank By AI met tien skills, voor wie een account bij Rank By AI heeft. Hij staat in dezelfde marketplace als `rankbyai@rankbyai` en staat los van de zes gratis skills, die geen server starten en geen inlog vragen. Zie [de README daarvan](plugins/rankbyai/README.md) (Engels).

| Skill | Wat het doet |
|---|---|
| [`rankbyai-setup`](plugins/rankbyai/skills/rankbyai-setup/SKILL.md) | Voegt een bedrijf toe met profiel en kopersvragen, en haalt de beginlijst met werk op |
| [`ai-visibility-audit`](plugins/rankbyai/skills/ai-visibility-audit/SKILL.md) | Waar het bedrijf genoemd wordt en waar niet, waarom, en de paar wijzigingen met de meeste kans |
| [`weekly-prompt-panel`](plugins/rankbyai/skills/weekly-prompt-panel/SKILL.md) | Elke week dezelfde vragen in vier assistenten, op je eigen sleutels, en de geciteerde sites zonder jou als werklijst |
| [`ai-boost-loop`](plugins/rankbyai/skills/ai-boost-loop/SKILL.md) | Tellen, gaten vinden, herstellen en opnieuw tellen |
| [`verify-ai-visibility`](plugins/rankbyai/skills/verify-ai-visibility/SKILL.md) | Na een wijziging aan je site: leest hem opnieuw als de AI-crawlers, zet de tellingen naast die van ervoor en geeft per controle PASS, FAIL of NOT MEASURED |
| [`local-sources`](plugins/rankbyai/skills/local-sources/SKILL.md) | Zorgt dat je op de gidsen, lijsten, reviewsites en forums komt die de antwoorden citeren, en legt het bewijs vast |
| [`daily-article`](plugins/rankbyai/skills/daily-article/SKILL.md) | De pagina van de dag voor een zoekopdracht die de site bijna wint, als concept in je eigen websitesysteem |
| [`study-cascade`](plugins/rankbyai/skills/study-cascade/SKILL.md) | Eén onderzoek als zes concepten: blog, documentatie, YouTube-script, LinkedIn, Facebook en X |
| [`rankbyai-operator-playbook`](plugins/rankbyai/skills/rankbyai-operator-playbook/SKILL.md) | Hoe Rank By AI een site aanpakt, stap voor stap, met een risiconiveau per tactiek en de tool die het werk doet |
| [`monthly-report`](plugins/rankbyai/skills/monthly-report/SKILL.md) | Het maandrapport uit opgeslagen tellingen en het gedane werk |

## Indeling

```
.claude-plugin/        plugin.json en marketplace.json voor Claude Code
.codex-plugin/         plugin.json voor Codex
.agents/plugins/       marketplace.json voor Codex
.cursor-plugin/        plugin.json en marketplace.json voor Cursor
skills/                de zes gratis skills, elk met een SKILL.md
gemini-extension.json  de extensie voor Gemini CLI
server.json            de koppeling zoals het MCP Registry die beschrijft (rankbyai.live/api/mcp)
scripts/rankbyai.mjs   het hulpscript; scripts/lib/ bevat de onderdelen
plugins/rankbyai/      de Rank By AI-koppeling (account nodig)
examples/              voorbeelden van de vier skills die met het script rapporteren
tests/                 node --test; fixtures/ bevat de indexpagina’s en twee verzonnen sites
```

## Tests

```sh
node --test          # of: npm test
npm run examples     # schrijf examples/ opnieuw na een wijziging in de teksten
```

De tests vervangen `fetch` en DNS: ze doen geen enkele netwerkaanroep. Ze controleren het lezen van de index en de generator, de zeven sitecontroles, de netwerkaanroepen van elke skill, de regels voor doorverwijzingen en het citeren van tekst van een pagina, dat `local-business-page` geen branch, commit of remote verandert, de ene notitie, de verboden woorden, dat er geen sleutels en persoonsgegevens in staan, en de manifests.

## Acceptatiecriteria

De criteria uit de spec voor de vier skills van versie 1.0.0, elk met het bewijs en de stand op 12 december 2026. `ai-visibility-weekly-system` en `social-corroboration-check` kwamen er in versie 1.1.0 bij; hun controles staan in `tests/manifests.test.mjs` en `tests/rules.test.mjs`.

| Criterium | Bewijs | Stand |
|---|---|---|
| In een schone Claude Code werken `/plugin marketplace add meestierolff/rankbyai-skills` en `/plugin install rankbyai-skills@rankbyai`, en verschijnen de vier skills; de README beschrijft de installatie voor Codex en Cursor, één keer per client geprobeerd | `claude plugin validate --strict` slaagt op de root, de marketplace en `plugins/rankbyai`, en noemt de vier skills. Vanuit deze lokale map, met een nieuwe, aparte configuratie: `claude plugin marketplace add` en `claude plugin install rankbyai-skills@rankbyai` installeerden hem, en `codex plugin marketplace add` en `codex plugin add rankbyai-skills@rankbyai` ook. `tests/manifests.test.mjs` controleert de manifests van de drie clients | Gehaald voor Claude Code en Codex: vanaf GitHub geïnstalleerd (meestierolff/rankbyai-skills, openbaar sinds 12 december 2026) in nieuwe configuratiemappen. Eén poging in Cursor wacht op de eigenaar |
| `local-aeo-audit` op aannemer in Almere geeft de bronnen als “x van y zoekopdrachten” met de datum van de index, en de sitecontroles als ja of nee met de reden | `tests/sitecheck.test.mjs` (local-aeo-audit), [`examples/local-aeo-audit.nl.md`](examples/local-aeo-audit.nl.md) | Gehaald, op de indexpagina’s in `tests/fixtures/`. Op 12 december 2026 draaide de sitecheck live op rankbyai.live zelf |
| `citation-index-lookup` met dakdekker, Utrecht en NL geeft een tabel met bronnen en tellingen; een vak of plaats die niet in de index staat, wordt genoemd zonder te gokken | `tests/index.test.mjs`, [`examples/citation-index-lookup.nl.md`](examples/citation-index-lookup.nl.md), [`examples/citation-index-lookup.not-in-index.nl.md`](examples/citation-index-lookup.not-in-index.nl.md) | Gehaald, op de fixtures, en live op rankbyai.live op 12 december 2026 (dakdekker in Utrecht gaf dezelfde tabel; glazenwasser gaf “niet in de index”) |
| `buyer-questions` geeft de vragen in de woorden van het vak en in de woorden van het probleem, apart | `tests/index.test.mjs`, [`examples/buyer-questions.nl.md`](examples/buyer-questions.nl.md) | Gehaald |
| `local-business-page` schrijft concepten, maakt een branch na een ja, en een test laat zien dat er niets gepubliceerd wordt | `tests/page.test.mjs` draait hem in een git-repository met een remote: branch, commits, remote en bestanden van de site zijn daarna gelijk, de concepten zijn de nieuwe bestanden, een proefrun schrijft niets. Het script bevat geen git en geen child process (`tests/network.test.mjs`). De branch na een ja is een stap in de `SKILL.md`, die de agent uitvoert | Gehaald voor het script; de branchstap van de agent is een instructie, geen test |
| Een test telt de netwerkaanroepen van elke skill en vindt de openbare pagina’s van Rank By AI en de site van de gebruiker, verder niets; geen betaalde aanroep | `tests/network.test.mjs`: precieze adressen en aantallen per voorbeeld, alleen GET, andere adressen geweigerd voor het versturen, geen redirect naar een andere site gevolgd | Gehaald |
| Een zoektocht in de repo naar sleutelvormen, telefoonnummers en leadbestanden geeft 0 treffers | `tests/rules.test.mjs`, met een controle die bewijst dat elk patroon iets vindt | Gehaald |
| Elk rapport eindigt met één notitie van Rank By AI met label en een link met `?ref=skill`; vermeldingen van Rank By AI buiten de notitie en de bronregels: 0 | `tests/rules.test.mjs`, over elke skill, beide talen, de drie doelgroepen en de randgevallen | Gehaald |
| Een tekstcontrole op de README’s, de skills en de voorbeelden faalt op de verboden woorden, een percentage als kop en haast | `tests/rules.test.mjs` (de woordenlijst staat in `tests/textrules.mjs`, met een controle); de vragen van de generator zelf zijn uitgezonderd | Gehaald |
| De uitkomst en de README bestaan in het Nederlands en het Engels; de Nederlandse tekst voor ondernemers heeft geen jargon | `README.nl.md`, de `.nl.md`-voorbeelden, `tests/rules.test.mjs` | Gehaald |
| De repo heeft een `LICENSE` met de MIT-licentie | [`LICENSE`](LICENSE), `tests/manifests.test.mjs` | Gehaald |
| Als `skill` een waarde voor `ref` in de hoofdapp moet worden: een test daar bewaart `?ref=skill` en de tests slagen | De links dragen `?ref=skill`; de hoofdapp bewaart die bij een gratis check, een aanmelding en een betaling, en telt hem per kanaal | Gehaald: de hoofdapp bewaart `?ref=skill` sinds 13 december 2026, met een test |

### Wat de eigenaar nodig heeft

- Eén poging in Codex en één in Cursor, elk met een sessie die een skill draait. Geen van beide is hier met een model gedraaid, en Cursor was op deze machine niet beschikbaar.
- Een run op Node 18. De tests draaiden op Node 22.

## Licentie

MIT. Zie [LICENSE](LICENSE).
