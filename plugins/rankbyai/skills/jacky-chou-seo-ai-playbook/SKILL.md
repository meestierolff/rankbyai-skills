---
name: jacky-chou-seo-ai-playbook
description: Jacky Chou's SEO Operator Playbook (2027 edition) in Rank By AI's own words, for Rank By AI users, covering the technical and AI-bot gate, triage and scorecard, on-page blueprint, Search Console workflows, internal linking, content velocity and unslop, age-phased links, indexing, CTR, AI search (GEO/AEO), parasites and Reddit, local and Maps, e-commerce and Amazon, migrations, recovery, 30/60/90 tracks, scripts and templates, with a risk level per tactic and the Rank By AI MCP tools that do the work. Use when the user asks for an SEO or AI-search audit, a fix order, a link or content plan, a local, store or migration plan, or how to work a site the way an SEO operator does.
---

# SEO operator playbook (2027)

Source: Jacky Chou's SEO Operator Playbook, 2027 edition (Indexsy). This skill retells it in Rank By AI's own words: the order of work, every threshold and every formula are his; the sentences are ours, and the scripts and templates are our own versions. Risky tactics keep the risk label the playbook gives them. Jacky Chou and Indexsy did not make, check or endorse this skill. Rank By AI's working rule stays on top of all of it: replies on Reddit and posts on X are drafts (`save_draft`), and the user posts them from their own account.

## Rank By AI tools per step

| Step | Tools |
|---|---|
| 2.1 Intake: the business, its money pages | `list_businesses`, `get_overview`, `update_business_profile` |
| 2.2-2.3 Triage, verdict and scorecard | `check_site` (with `money_url`), `get_site_check` |
| 3.1 Technical and AI-bot gate | `check_site`, `get_site_check`, `get_ai_crawlers` |
| 3.3-3.4, 3.6 Search Console workflows, refresh, blitz | `get_search_performance` (`striking_distance`, `fan_out_queries`, `ctr_leaks`, `cannibalization`, `breakouts`, `refresh_candidates`, `blitz_candidate`), `pull_search_data`, `import_search_data` |
| 3.5 Internal links | `internal_link_audit` (with `money_urls`: links in the text to each money page, the upper 40%, clicks from home, anchors), `get_site_check` (starts the page scan it reads) |
| 4 Content and refresh | `page_freshness_audit` (3.4: old dates, dead links, pages without the brand), `velocity_check` (4.1, with `site_type`), `gap_score` (4.2), `unslop_check` (4.4, `text` or `draft_id`, `lang`), `get_work_queue`, `save_draft`, `plan_actions`, `get_playbook` |
| 5 Links by age | `link_plan` (with `domain_age_months`, `ever_hit`, `anchors`, `sites`) |
| 6 Indexing | `indexing_ladder` (the five steps for a stuck page, and the Find Us page from your `listings`) |
| 7.1 CTR arithmetic | `ctr_calculator` (with `monthly_volume`, `position`, `ctr_pct`; or `business_id` and `query` to read the click-through from Search Console) |
| 8 AI search | `weekly_prompt_panel` (8.2 step 1: the same questions every week, on your own keys), `citation_gap_todo` (the cited sites without you, sorted), `run_measurement`, `get_answers`, `get_visibility`, `list_cited_pages`, `list_cited_sources`, `list_citation_sources`, `get_source_plan`, `plan_source`, `get_perception`, `get_ai_traffic`, `plan_actions` (`operator_sets` citation_ladder: the list ladder as steps), `render_template` (comparison block, /vs/ page, press release), `generate_study_cascade` (one study as six drafts) |
| 9 Reddit and other hosts | `reddit_qualify` (the four gates, a reply checked and kept as a draft with `save`), `plan_actions` (`operator_sets` parasite_board), `get_channel_briefs`, `save_draft` (drafts only) |
| 10 Local and Maps | `local_check` (NAP against the page's JSON-LD and text, with `profile`; the review benchmark with `reviews`; the citation target with `leader_phone_results` and `population`), `service_city_check` (`pages`), `rank_and_rent` (`monthly_volume`, `order_value`), `run_grid` (the slot of the last grid; `other_slot`), `get_grids`, `plan_actions` (`operator_sets` local_citations), `find_local_businesses`, `update_business_profile` |
| 11 E-commerce | `store_check` (`url`; `keywords` for the page type of 11.1), `check_site` (Product and Offer markup), `get_site_check`, `plan_actions` (`operator_sets` amazon_on_google) |
| 12-13 Migrations and recovery | `check_redirects` (`rows` or `csv`, `http`, `old_brand` and `new_home`), `plan_actions` (`operator_sets` recovery) |
| 14 30/60/90-day tracks | `plan_actions` (`operator_sets` track: the track for the business; or track_a, track_b, track_c) |
| 15 What changed | `unslop_check` (its `recency` names an outdated tactic in the text) |
| 17 Reporting and closing | `draft_report` (`done_checklist`), `create_client_link`, `record_measurement`, `get_visibility` |

What a tool cannot see (backlinks, Merchant Center, a Google Business Profile's back end, live SERPs) the user reads in their own tools; write down where the number came from.

## Risk per tactic

The level a tactic carries, before you start it. **Playbook** means the label is the playbook's own; **ours** means the playbook gives none and this is Rank By AI's reading. Tell the user the level with every tactic you propose. From High up, start nothing without their yes in so many words, and never on a client's site without the client knowing.

| Tactic | Section | Risk | Label by | Tools |
|---|---|---|---|---|
| The technical and AI-bot gate, on-page structure | 3.1, 3.2 | Very low | ours | `check_site`, `get_site_check` |
| Search Console workflows, the monthly refresh | 3.3, 3.4 | Very low | ours | `get_search_performance`, `page_freshness_audit` |
| Links inside your own text | 3.5 | Very low | ours | `internal_link_audit` |
| One edited post a day at most | 4.1 | Low | ours | `velocity_check`, `unslop_check`, `save_draft` |
| Mass AI publishing on a money site | 4.1 | Very high | ours | `velocity_check` warns |
| Citations and foundation links | 5.3 | Very low | playbook | `plan_source`, `link_plan` |
| Niche edits on pages with traffic | 5.3 | Low | playbook | `link_plan`; a paid link is labelled as paid |
| Guest posts and list posts | 5.3, 8.2 | Low | playbook | `list_cited_pages`, `save_draft` |
| Press releases with your own research | 5.3, 8.2 | Low | playbook | `render_template`, `generate_study_cascade` |
| Awards, badges, free tools | 5.3 | Low | playbook | `link_plan` |
| Digital PR | 5.3 | Low | playbook | `save_draft` |
| Private blog networks | 5.3 | High | playbook | none; named, not described |
| DR-boost gigs | 5.3 | High, NEVER BUY | playbook | none |
| Bulk link gigs | 5.3 | Very high | playbook | none; never at a money site |
| Exact-match anchors over the cap | 5.2 | High | ours | `link_plan` counts them |
| Bot indexers for pages on other sites | 6 | Low | ours | `indexing_ladder` |
| Click campaigns in search | 7 | High | ours, from the playbook's warning that overdone CTR is the #1 cause of rankings hits | `ctr_calculator` counts, starts nothing |
| Proxy clicks on Maps | 7.1, 10.5 | Very high | ours; the playbook says never | none |
| Comparison blocks, honest /vs/ pages, YouTube | 8.2 | Low | ours | `render_template`, `save_draft` |
| A one-time push or a network for AI answers | 8.2 | High | playbook | none |
| Posts on LinkedIn, Medium, Facebook groups | 9.1 | Low | ours | `plan_actions`, `save_draft` |
| Sponsored news posts, labelled | 9.1 | Medium | ours | `plan_actions` |
| Reddit replies that pass the four gates | 9.2 | Medium | ours | `reddit_qualify`; always a draft |
| Asking every customer for a review | 10.2 | Very low | ours | `save_draft` |
| Fake, bought or gated reviews | 10.2 | Very high | ours; the playbook says never | none |
| Staged citations, weeks 0 to 6 | 10.3 | Very low, High from week 4 | playbook | `plan_actions` |
| Service-by-city pages | 10.4 | Medium | ours | `service_city_check` |
| Links to Amazon and Etsy listings | 11.5 | Low; the click work High | playbook, clicks ours | `plan_actions` |
| A clean one-hop migration | 12 | Medium | ours | `check_redirects` |
| Aged domains | 12 | Medium | ours | none |
| The migration move after a hit | 13.3 | High | playbook | `plan_actions` |
| The canonical ladder | 13.3 | Very high | playbook | `plan_actions` |

## Standing rules

- **No score out of 100.** Open with one plain sentence that names the bottleneck. `check_site` gives that sentence as its verdict.
- **Top down, always:** fatal, then revenue, then compounding, then fluff. Alt text, meta description length and edits under 30 words wait while anything fatal or revenue is open.
- **Recency wins.** A habit from 2022-2024 loses to the 2025-2026 rule that replaced it (section 15).
- **Verify, never guess.** Read the live HTML, pull the real Search Console and backlink numbers, look at the live results in a private window. Never write "likely" or "not verified": `check_site` says timeout when a page did not answer.
- **Ship work, not checklists:** diffs, templates and a queue of actions (`plan_actions`, `add_action`).

The equation the playbook works from, in order: an indexable page that answers 200 to Google, Bing and the AI crawlers, with its text on the server; the search intent and the page structure (title, one h1, a lead of 40 to 120 words, question headings, a real table); domain authority (branded links to the home page, branded searches, a narrow specialism); links inside the text, and links to the exact page as tiebreaker; real engagement; a monthly refresh; and lists on other sites that AI answers cite.

## 1. Route the work

- **Local business** (service area, Maps 3-pack, "near me", a Google Business Profile, rank and rent): section 10, with 2, 3, 5, 6 and 8.
- **Online store** (Shopify, WooCommerce, headless, Amazon or Etsy listings, ChatGPT Shopping): section 11, with 2, 3, 5, 6 and 8.
- **Both** (shops with a catalogue online): section 10 for every location and section 11 for the store.
- **Everything else** (SaaS, B2B, publishers, directories, agencies, parasite or Reddit work, a migration, a core-update hit): sections 2 to 9, 12, 13 and 14.

## 2. Intake, verdict, triage and scorecard

### 2.1 Intake (two minutes)

Before any advice: the domain, the one to three money pages, the conversion that counts (sale, demo, sign-up, call), the domain's age and its history of updates and penalties; from Search Console 90 days of query by page, manual actions, page indexing and sitemaps; from a backlink tool the traffic trend, referring domains, anchors, top pages and the five closest organic competitors; and from the code or CMS when there is access: the framework, robots.txt, the sitemap, dynamic routes and the header menu.

### 2.2 The four tiers (never turn the order round)

**Fatal** (fix now, nothing else ships until it is empty): a money page not indexed, a stray noindex, a status other than 200, a catch-all that answers 200 on any address, a wrong canonical; robots.txt or a firewall that refuses Googlebot, Bingbot, OAI-SearchBot or PerplexityBot; text, headings, menu links or prices that only a script writes; a manual action in Search Console; a penalty carried over by a 301 or a cross-domain canonical; cheap network, Fiverr or GSA links pointed straight at the money site, or mass AI publishing (over 100 to 1,000 posts a month). Local: no profile or a suspended one, a hidden address in a crowded trade, a wrong pin, a wrong primary category.

**Revenue** (weeks 1 to 4): the page has the wrong format for the live top ten (guide, list, collection, tool); the keyword is missing from the URL, the title, the one h1 or the opening 100 words; templates repeat the h1; money pages stuck at places 5 to 30 with old copy or old years; a money page with fewer than 3 links in body text, or two URLs competing for one search; click-through leaks on places 1 to 8; a weak call to action above the fold, a demo wall, earnings under $1 a click; citations or paid links that are not indexed; the brand missing from every list AI answers cite. Local and store: a review gap with the top three, missing service-by-city pages or "X for Y" collections, markup that disagrees with the page or the feed.

**Compounding** (the 30/60/90 roadmap, with an owner and a rhythm): branded links to the home page by age (2 to 5 a month) and closing the clean referring-domain gap; the monthly refresh; one edited post a day at most in a topic cluster, plus honest /vs/ pages and narrow persona lists; guest posts on other sites written for AI answers, YouTube reviews, open Reddit and Facebook-group threads; measured engagement work (section 7).

**Fluff** (one line at the bottom; untouched while fatal or revenue rows remain): alt text, meta description length or monthly rewrites, wording edits under 30 words, Core Web Vitals on pages without traffic, geotagged profile photos, extra schema for show, disavowing scraper spam Google already ignores.

### 2.3 The ten-row scorecard

A row that passes is marked PASS and left alone. `check_site` and `get_site_check` return these ten rows; a row no source can answer says NOT MEASURED.

| # | Check | Passes when | Fix |
|---|---|---|---|
| 1 | Technical and AI-bot gate | 200, its own canonical, 404 on a made-up path, menu, text and price in the server HTML, Bingbot and OAI-SearchBot get 200 | 3.1 |
| 2 | Money page indexed | Search Console's URL inspection says indexed; it shows for a site: search | 6 |
| 3 | Intent and structure | Same format as the top ten; one h1; keyword in title, URL and lead; question h2s; an HTML table | 3.2 |
| 4 | Links in the text | 3 or more body links into every money page (10+ is the aim), one in the upper 40% of the page, click depth 3 or less | 3.5 |
| 5 | Almost-there pages and freshness | Pages at places 5 to 30 refreshed every month; no old year in the copy | 3.3-3.4 |
| 6 | Pace and slop | One edited post a day at most, in line with the site's past; no machine tells; template pages show 3 or more items | 4 |
| 7 | Links from other sites | Months 1 to 9: all to the home page, brand or bare URL; exact anchors 5% or less; linking sites with 1,000+ visits a month | 5 |
| 8 | Indexed mentions | Links and citations you do not own are indexed; risky sites kept apart | 6 |
| 9 | Click work within caps | Organic CTR work at or under (volume × CTR ÷ 30) ÷ 2 a day, 1 a day when unsure; none on Maps | 7 |
| 10 | Named by others | In 5 or more cited "best X" lists on other sites, plus YouTube and open Reddit or Facebook threads | 8 |

## 3. Technical gate, on-page, Search Console and internal links

### 3.1 The technical gate (run it first, on production)

`check_site` runs these checks and stores what it saw. By hand, with curl:

1. robots.txt allows by default, and never closes /_next/, /static/, styles, scripts, Bingbot or the AI search crawlers.
2. Googlebot, Bingbot, OAI-SearchBot, PerplexityBot and ClaudeBot each get 200 on the home page and the pricing page (Bing's index feeds ChatGPT search and Copilot).
3. A made-up address answers 404. A 200 there is a fatal catch-all.
4. A redirect takes one hop at most, 301 or 308, never a chain.
5. The raw HTML has a canonical to the page itself and no stray noindex.
6. The menu is real links in the HTML, and the price is in the text once scripts are stripped.
7. One h1.

Rules that go with it:

- **noindex before Disallow.** For parameter pages (?q=, ?sort=, ?page=, ?via=) answer "noindex, follow" first; add the Disallow line only once Google has dropped them. A closed address cannot be read again to see its noindex.
- **Programmatic pages and directories.** Launch a new directory with its category and place hubs alone, a few thousand URLs; add single listings once the hubs rank (a new domain gets little crawl). A page that shows fewer than 3 results gets "noindex, follow" and leaves the sitemap. Slugs are names, never ids or hashes, and carry the transactional word (for rent, for sale, pricing, free). One count in the code feeds the h1, the FAQ and llms.txt, so the numbers never disagree. When the same FAQ text stands on more than 30% of the child pages, put each page's own facts in it (count, price range, top pick) or take it off.
- **Locale sprawl.** Keep a language folder (/de/, /fr/) only when it brings 5% or more of the default language's clicks and every template string is translated, with hreflang both ways and x-default. Otherwise noindex it, or send it home with two 301 rules of one hop (/fr to /, /fr/:path to /:path).
- **SafeSearch.** Compare the site: count with SafeSearch on and off. Put borderline user content behind a login or noindex, or mark adult pages alone with the rating meta tag, so clean pages are not filtered with them.
- **Stack.** Once a site proves itself, WordPress on clean hosting with a light theme (GeneratePress or Kadence), GenerateBlocks, Rank Math, a cache plugin and a year shortcode beats page builders and hand-coded static sites when people edit daily. Crawl right after any redesign for a stray noindex; never redesign in the fourth quarter.

### 3.2 On-page: the blueprint that works for Google and AI answers

Before-and-after tests in the playbook: structure moves clicks (question h2s, a real table on the server, more substance); wording edits under 30 words do nothing.

The page, top to bottom: server HTML, a title of 40 to 55 characters, one h1, a direct answer of 40 to 120 words, question h2s, a semantic HTML table, visible questions and answers.

In order of weight:

1. The main keyword in the title and in the one h1. Check that the home page h1 targets a commercial search with real volume, not "Welcome". The playbook's example: fixing a home page h1 and its structure moved a head term of 800,000 searches a month about 14 places, to the top, in 30 days, before links.
2. One h1 per page, strictly. Large brands get away with more; a site at DR 20 to 40 does not. Mind the spacing, so the phrase reads as one.
3. Match the live top ten: no thin product page against a list SERP, no essay against a category SERP.
4. Answer in the opening 40 to 120 words, without a run-up. On a list, name and link the pick at the top in the opening paragraph.
5. Headings that ask the buyer's question ("How much does X cost?"), each answered in one or two sentences, in a clean H1, H2, H3 order. Three or four h2s on a home page, the rest h3.
6. At least one real HTML table in the upper half, with thead and th scope="col": prices, tiers, specs, comparisons (not card grids). 58 to 75% of articles AI answers cite hold a real table.
7. The keyword in the slug (never change a ranking slug for a year), and the current year in every mention in the body, not just the title. Automate the title year.
8. No demo walls, no giant hero maps. Look at the page at 1366×768 and 390×844: something of value above the fold (a calculator, a lookup, a sample, a product grid), and card facts as text ("2 bedrooms, 1 bath"), not icons.
9. Basic schema: Article with dateModified, Organization, Product with Offer and AggregateRating, LocalBusiness, FAQPage. Stars lift click-through; schema alone does not move AI answers.

### 3.3 The four Search Console workflows

`get_search_performance` does the four workflows below on the stored Search Console figures, with these thresholds: `striking_distance` and `fan_out_queries` (1), `ctr_leaks` (2), `cannibalization` (3), `breakouts` (4). A workflow it cannot read says why (available false, with a reason), so an empty list always means nothing was found. Brand searches are left out and counted in `brand_left_out`; a small site is one under 10,000 impressions in the 28 days.

1. **Almost there (places 5 to 30).** 28 days of query by page, without brand searches, at places 5 to 30 with 100 or more impressions (30 or more on a small site), plus natural-language searches of 6 words or more with 20 or more impressions (AI fan-out). Group by URL and improve the page that already ranks; never publish a second URL for it.
2. **Click-through leaks (places 1 to 8).** 28 days, without brand, at place 8 or better with 200 or more impressions. Floors: place 1.0-1.5 under 14%; 1.6-2.5 under 7%; 2.6-3.5 under 4.5%; 3.6-5.5 under 2.5%; 5.6-8.0 under 1.2%. Look at the live results first (ads, AI Overviews), then rewrite the title (40 to 55 characters, the query near the front, one modifier: year, price, count, benefit) and the description (135 to 155 characters).
3. **Cannibalisation (90 days).** Skip a query where one URL holds place 2.5 or better and 85% or more of the clicks. Flag a query with 100 or more impressions where two or more URLs each take 15% or more of the impressions at an average place of 4 or worse. Fix with a merge and one 301, the canonical, or a new target for the weaker page.
4. **Breakouts.** Compare two 28-day windows, moved 3 days back for Search Console's lag: new queries with 50 or more impressions, or three times as many with 75 or more. Give them their own question h2 or a new page, fast.

### 3.4 The monthly five-minute refresh

`get_search_performance` lists the pages to take in `refresh_candidates`.

1. Take a page at places 11 to 30.
2. Score it in NeuronWriter (it replaced Surfer): aim for 70 to 80, near the top-three median; the median competitor's length is the floor.
3. Take the top three's headings and NeuronWriter's terms and entities.
4. Have Claude refresh it to about 1,500 words or more: keep the headings that win, add the missing question h2s, a table and an FAQ, drop "Final thoughts".
5. Rewrite the opening paragraph, update every year in the body, set today's date (Revive.so can do it monthly on healthy sites), and request indexing. Look at the place within days.

Never bump a date without rewriting the opening: that is detectable. Freshness lifts healthy and slightly dipped pages and AI citations (about 80% of pages ChatGPT cites changed in the last year); it never lifts a manual action.

### 3.5 Reverse internal linking: from traffic to money

Most blogs get 80% of their clicks and links on informational posts while the money pages sit four clicks deep with one footer link.

- **Four free steps:** take a money page at places 5 to 30; search site:yourdomain.com with the head term (without "best"); open the four or five pages Google already trusts for it; add links to the money page high in their text.
- **Thresholds (menu and footer not counted):** under 3 links in body text is an orphan (fix it before anything else); 3 to 9 is underlinked; 10 or more is healthy. Source pages: the top 20 informational posts by 90-day clicks (or referring domains). At least one new money link in the upper 40% of the text. Per post: 2 to 4 money links, one inline link per target, all followed, anchors of 3 to 7 descriptive words; 5 or more different anchors per target; one exact anchor at most 3 times across the site.
- **Callouts:** one crawlable box with a link to the matching tool, collection, /vs/ page or pricing, right after the problem is explained and before the manual fix. Every money page within 3 clicks of the home page.
- Tool: `internal_link_audit` reads the page scan's links in the text (menu, header, footer and aside left out) and gives each money page its count, status, upper-40% link and depth from the home page, and each linking post its money links. It reads the scan's sample (at most 20 pages), so a count is a floor.
- Script: scripts/upper-40-check.sh checks where the first money link sits in Markdown or MDX posts; scripts/internal-link-graph.mjs counts links in body text across a live site.

### 3.6 The 30-day blitz (one money page from page 2 to the top 3)

`get_search_performance` names the page in `blitz_candidate`: the page `check_site` took as the money page, or a price, shop or service page, at places 5 to 20, the most seen.

When effort is spread over a hundred URLs past place 10, put 30 days on one high-revenue page at places 5 to 20 on a domain Google trusts. Day 1: the full structural rewrite (title, one h1, a 40-word lead, question h2s, a table, proof, a link from the home page and the menu). Days 2 to 30, daily: a link from an older ranking post, a clean outside link or mention, one improvement taken from a competitor, a new indexing request, a share in a relevant thread, and a log line (date, change, place). Page-1 movement usually comes around days 14 to 20.

## 4. Content pace, gap heist, editing and unslop

### 4.1 Pace limits

- New site (DR under 20): about one edited post a week.
- Established money or client site: at most about one targeted post a day (10 to 30 a month), edited by hand, in line with its past.
- A partner's or third party's site: its own past daily rhythm.
- A disposable site: any volume, expect it to be hit within weeks to three months, and never link it to a money site.
- Tool: `velocity_check` counts publish dates against these limits (with `business_id` it adds the website drafts marked published) and warns from 100 posts in 30 days.

Mass AI publishing (100 to 1,000+ posts a month on a money site) lifts traffic for 3 to 6 months and then triggers a sitewide classifier that does not lift again. Skip autoblogging tools and wrapper writers (Koala, Arvow); prompt a frontier model (Claude, ChatGPT) with NeuronWriter's terms and a ranking competitor as example.

### 4.2 Competitor gap and clustering

1. Take 5 to 10 real peers from the backlink tool's organic competitors (without reddit.com, youtube.com, quora.com, wikipedia.org, medium.com, linkedin.com), with 50 or more keywords in common and 200 or more of their own.
2. Take their top pages with 50 or more visits; search your own sitemap or repo, so pages you have that do not rank go to the refresh list, and rank the gaps by: **score = (traffic value in USD × competitors ranking) ÷ (1 + median referring domains ÷ 10).**
3. Difficulty ceilings: DR 5 site KD 30 or less; niche site KD 20 or less; DR 50-65 KD 50 or less; DR 70+ ignores KD and goes for questions and formula searches (X calculator, X template, X vs Y). Ignore KGR.
4. Clustering by SERP overlap: compare the top-ten URLs of two keywords; 3 or more shared is one page; 2 means look at the format that dominates; under 2 is separate pages.

Tool: `gap_score` scores your rows with this formula, marks the ones over the difficulty ceiling for your `dr` (or `niche`), and clusters them by shared top-ten URLs. The rows come from your own backlink tool.

### 4.3 Editing for search and sales

1. Images you may use (Pexels, Canva, your own), never images taken from Google, never altered Amazon listing images.
2. Check the picks against the facts and put your best-converting offer at the top.
3. The main link or call to action in paragraph 1 or 2, a link at every product's first mention, a bold button under each centred image.
4. Buyer-guide layout in a narrow column: the direct answer, a quick-picks block (overall, budget, for a use) under a keyword h2, the numbered list with pros and cons, the buying guide at the end, then the FAQ.
5. Over one post a week: check with Originality.ai, rewrite what it flags, break walls of text into paragraphs of 2 or 3 sentences, keep the first-person lines.

### 4.4 The 20-point unslop filter

Strip these before publishing; scripts/unslop-check.py finds them line by line, and so does the tool `unslop_check` on a text or a saved draft (points 7, 10, 11, 13, 14 and 16 stay a read by hand).

1. No long or short dashes and no curly quotes: commas, full stops, colons, straight quotes.
2. No "not just X, but Y" and no "it's not X, it's Y".
3. No AI vocabulary: delve, pivotal, tapestry, landscape, testament, underscore, foster, garner, interplay, intricate, crucial, vibrant, showcase, moreover, furthermore, additionally.
4. Plain nouns for metaphors: paradigm to model, bedrock to foundation, substrate to base, flywheel to loop, north star to goal, nexus to centre.
5. Plain verbs: utilise or leverage to use, facilitate to help, commence to start, serves as or boasts to is or has, in order to to to.
6. No puffery (groundbreaking, revolutionary, game-changing, seamless, blazing-fast, world-class, cutting-edge, robust): give the number or the mechanism.
7. The competitor-swap test: a paragraph that could stand unchanged on a competitor's site goes, or gets your specs, prices or facts.
8. Name the source, or cut "experts believe", "industry reports suggest", "many teams find".
9. No chatbot leftovers ("in this guide we'll explore", "let's dive in", "in conclusion").
10. No trailing clauses on -ing that add nothing.
11. Active voice.
12. No vague adverbs (significantly, easily).
13. No bullet labels that repeat the bullet.
14. No padded threes.
15. No false ranges ("from startups to Fortune 500").
16. No synonym cycling for one thing.
17. Sentence case headings, no emoji in headings.
18. No sentence over 30 words.
19. No "I hope this helps" or "as we have seen".
20. No "in today's fast-paced world".

### 4.5 Topical authority and E-E-A-T

The December 2025 core update rewarded narrow specialists over generalists and big retailers; and since AI made prose cheap, domain authority breaks every tie. So: specialise narrowly and build the root domain's authority; never fill the menu with off-topic stubs. E-E-A-T is no direct lever and did not save sites hit by the helpful content update, but real About, Contact, Privacy and Terms pages, a phone and email, and real author bios matter for trust and for human quality raters (who look at sites with about 500,000+ visits a month and at money and health sites). Brands at $10,000+ a month with real press can aim for Wikipedia, Wikidata and the Knowledge Graph.

## 5. Links by age, anchor caps and fake DR

### 5.1 The 12-month calendar for a new site (also on aged domains)

- **Months 1-2, foundation alone:** social profiles, 50 to 350 business citations in the target country, 1 or 2 press releases; get about 100 of them indexed; let the pages settle through the first month. No niche edits, no guest posts.
- **Months 2-3, the home page:** home page alone, brand and bare https anchors alone, 2 to 5 links a month (about 10 in all).
- **Months 3-9:** 10 to 30 targeted posts a month with internal links to the money pages; still 2 to 5 brand or bare links a month to the home page (90% of natural links point there).
- **Months 9-12 and on:** 80% home page, 20% inner pages (90/10 if the domain was ever hit). Never move all links to an inner page at once. An aged DR 40-50 site can go to 10 to 20 links a month at 80/20.
- Tool: `link_plan` gives the site's month and phase, the next twelve months, a check of your anchor counts against 5.2, the link board of 5.3 with its risk labels, and the red flags of 5.4 for the sites you list. It orders nothing.

### 5.2 Anchor caps

- Year 1, home page: 100% brand (Brand, Brand Co) and bare https (https://brand.com, brand.com). No exact, no partial.
- Inner pages from month 9: bare URLs, brand-partial ("Brand's guide to X") and varied descriptive anchors; never one exact anchor ten times.
- Exact match across the site: 5% at most (down from 10%; aggressive exact anchors are the second cause of penalties, after overdone CTR).
- Exceptions: tier-2 links (exact works), Amazon /dp/ listings (exact works), English links to sites in another language (brand to the home page alone).

### 5.3 Link types and their risk

| Link type | Risk | Verdict | Use |
|---|---|---|---|
| Niche edits on pages with traffic | Low | Best return | The home page brand drip and inner tiebreakers; the linking page has 1,000+ organic visits a month from the target country |
| Guest posts | Low | Selective | Third-party list posts written for AI answers, and local guest posts; skip generic $300 pools |
| Citations and foundation links | Very low | Essential in months 1-2 | Diversity: 300 indexed citations and 10 guest posts beat 20 high-DR links on a young site |
| Press releases | Low | High value | Cheap diversity, local citations, research reports; index every syndicated copy |
| Awards, badges, free tools | Low | Links on autopilot | Award-badge outreach for directories and consumer brands; "Powered by Brand" on a widget, brand anchor alone |
| PBNs | High | Pass for organic, local use | Links without traffic weakened in 2025; local unlinked NAP, tier 2 or easy niches |
| Digital PR | Low | Poor SEO return | Brand diversity once at DR 50+ |
| Fiverr bulk, GSA, Money Robot | Very high | Tier 2/3 or parasites | Never at a money site; for indexing citations or pushing parasites |
| DR-boost gigs ($40-60) | High | NEVER BUY | 302 redirect spam; the DR falls back to 0 in about 3 months |

This skill names PBNs and AI-answer networks with their label and does not describe how to build one: a set of sites that hides who owns it misleads readers and AI answers alike.

### 5.4 Fake DR and the clean link gap

DR can be lifted overnight (0 to 50 through phantom 302s and sitewide footer networks), so vet every competitor and vendor:

- **Red flags of a link farm:** DR 40+ with under 100 organic keywords, all keywords outside the top ten, a jump from 0 to 40 within 30 days, masses of "net worth" and "how tall is" fluff, or over 150 outgoing links on the linking page.
- **The clean gap (backlink-tool filter):** followed, in the content, one per domain, linking page traffic over 10, 5 or more positions, 150 outgoing links or fewer. First the domains that link to two or more competitors and not to you. If a competitor holds the top three on 25 to 40 clean domains, that count is your real target. scripts/ahrefs-clean-links.sh pulls this list with your own Ahrefs key.
- **Vetting a PBN vendor:** ask for samples (a refusal is a privacy plus; public samples are a footprint, tier 2 at most), check the site: count, then put the sites they link out to into the backlink tool: rising targets mean it works, falling ones mean skip.
- **Tiers and disavow:** no tiers in ordinary SaaS, store or home-service niches; tiers in very hard niches (casino, VPN, CBD), on unindexed tier-1 links or on third-party citations alone (never a friend's site, never paid indexing of tier 2/3). No disavow of random scraper spam unless you fight a manual action for unnatural links.

## 6. Indexing, crawler traps and troubleshooting

A link or citation on a page Google has not indexed passes nothing.

- **Your own URLs:** Search Console, internal links and the sitemap (and Bing Webmaster Tools by importing from Search Console).
- **URLs on other sites** (citations, guest posts, niche edits, press releases, parasites): a bot indexer. IndexChex: about 45% indexed in 18 hours at about $0.0038 a URL, plus bulk index checks; SpeedyIndex (a Telegram bot): about 78% in 6 days at about $0.005 a URL. Skip expensive old indexers (IndexMeNow) and do not lean on the weakened Indexing API.
- **Two crawler traps:** submit your sitemap URL to a bot indexer, so Googlebot follows it to every URL it lists; and publish one clean HTML page, "Find Us on the Web", that lists every citation and profile as a plain followed link, linked from the footer, with one indexer credit on that page (indexed citations went from 67 to 236 in 24 hours). Do not submit that page in Search Console.
- **"Crawled, currently not indexed" in five steps** (Google finds the page unimportant; it is no bug): 0, confirm the gate passes (200, its own canonical, no noindex, in the sitemap, no soft 404); 1, links from your highest-traffic indexed pages, the home page and the top post (free, and the first fix); 2, share the URL on indexed X or Reddit posts; 3, run it through IndexChex or SpeedyIndex; 4, controlled bursts of real or referral visits; 5, as a last resort on pages that are not the brand, mixed links to the stuck URL. Some new exact-match domains never index: give it 2 to 3 months, then move on.
- Tool: `indexing_ladder` fills step 0 from the last site check and writes the Find Us page (plain followed links) from your listings and the listing drafts marked published.

## 7. CTR, behaviour signals and BrowserBlast

Google scores 13 months of Chrome behaviour (NavBoost clicks and pogo-sticking, per the antitrust documents) and uses engagement to set crawl frequency. Warning in the playbook's own words: overdone CTR is the #1 cause of rankings hits. Rank By AI runs no click campaign.

### 7.1 The halved formula (organic search alone)

Daily clicks = (monthly search volume × expected CTR at the current place) ÷ 30. Safe setting = daily clicks ÷ 2. Example: place 9 (1.9% CTR), 1,000 searches a month: 1,000 × 0.019 ÷ 30 = 0.63 a day, so 0.3 a day. The tool `ctr_calculator` does this sum with the caps below and the warning; it needs the click-through you see (or reads it from Search Console) and starts nothing.

Caps: unsure means 1 a day at most (0.5 is safer); never over 10 a day on one keyword; only pages already in the top 20 (the top 15 is better); past place 20, "brand + keyword" alone at 0.25 a day; Google Maps: no proxy CTR at all (it stopped working), real phones that travel to the pin alone (10.5). Do not trust a CTR tool's default volumes.

### 7.2 BrowserBlast and real engagement

- **BrowserBlast** (Indexsy's done-for-you geo-targeted human search sessions; organic search, never Maps): best at places 3 to 30, on DR 20+ aged domains (up to place 50 is possible; about 95% hit rate in the top 5). Pause during core updates. Risk: the playbook's warning above.
- **Blast to baseline:** 10,000 to 20,000 sessions in about an hour move a URL with 50 to 100 visits a day; they do not move pages with millions of visits.
- **Fix the page first:** a page that jumps from 14 to 3 and falls back to 8 has weak UX: add a video, the direct answer above the fold, and links, so the gain holds.
- **Reviving a dropped page:** rewrite the opening paragraph, a fresh date and click work within the caps (a "best X" page of 49,500 searches a month went from places 10-20 back to the top 3 in under 10 days).
- **Real signals that are safe:** an email to your own list that asks readers to search Google for the brand and the topic. Left out of this skill: clicking a rival's result to bounce from it, and job ads placed to create branded searches; both mislead other people.

## 8. AI search (GEO and AEO)

Two AI surfaces move real commercial traffic: Google's AI Overviews and AI Mode, and ChatGPT (which sends 8 to 10 times Perplexity's referrals). Across 26,283 URLs ChatGPT cited and 4.9 million AI citations, "best X" lists are the most cited format (about 40%+), and about 80% of cited pages were updated within the year (about 26% in the last two months). Since late November 2025 Google's AI leaves out own-site self-promoting lists, labelled sponsored posts and labelled press releases: agreement across independent sites decides.

### 8.1 What each engine leans on

| Engine | Cited most | Lever |
|---|---|---|
| ChatGPT | Third-party lists, news and press wires, Wikipedia, Bing and Google | Guest list posts, then research-report press releases |
| Google AI Overviews and AI Mode | Page-1 organic winners, YouTube (the top source), Reddit, third-party lists | Rank in the top ten, independent high-DR lists, a YouTube video, Reddit |
| Perplexity and Gemini | YouTube, fresh guides with HTML tables | YouTube, question h2s, HTML tables |
| Claude | Yelp (local), clean authoritative pages | Real reviews and clean agreement on other sites |

### 8.2 The citation playbook

1. **Track fixed questions** three or more times in a private window (answers differ per run). Open the sources of every answer and pitch or get onto those exact lists and threads. In Rank By AI: `run_measurement`, then `get_answers` and `list_cited_pages`.
2. **The list ladder, strongest to fastest:**
   - A guest list post with your brand at the top on a real site (DR 20+, 1,000+ visits a month): 5,000+ words, an h1 "Best X in [year]", an h3 per item, 5+ FAQs; cited in about 5 days, at the top by day 10. Needed in crowded SaaS and consumer niches.
   - LLM Blast (a one-time push to get the brand named) and an LLM PBN (100 aged domains with unlinked lists; cited within 24 hours on easy SaaS and local terms). Risk: High; see the note in 5.3.
   - A research-report press release: a 5,000-word study of the category, under your own name with your own data, sent through a wire such as AB Newswire (about $80) with "Best X" in the title alone and no list in the body. It reaches AI Mode in about an hour and fades from AI Overviews after about two days: pair it with guest posts. (The playbook puts it on a "neutral research brand"; a site that hides it is yours misleads, so this skill keeps your own name.)
   - LinkedIn company-page articles, "Best X (2027)", with a bullet block per product (wide tables break on LinkedIn and on wires).
   - Press-release privacy: wires copy to 500+ scraper sites for good. Always the public brand, "Media Relations", a role address on the brand's own domain (press, never a person's name) and the /contact URL; never personal names, company legal names, personal phones or street addresses. Template: templates/press-release.md, or `render_template` with press_release, which also refuses legal names, phones, personal emails and street addresses.
3. **Comparison blocks that stand alone** (so an answer does not mix up who does what): a heading with the brand and who it is for, a one-sentence verdict with a mechanism, benchmark or flat price, then website, best for, strengths, trade-offs and pricing with the date it was checked. Template: templates/comparison-block.md, or `render_template` with comparison_block.
4. **YouTube, honest /vs/ pages and narrow lists:** a YouTube video for every money search ("best X", "X vs Y"), embedded on the page. Honest /vs/[competitor] and /[competitor]-alternative pages: a two-sentence verdict in the opening 50 words (when the competitor wins, when you win), a switching table mined from 3+ independent 1-2 star complaints checked on live pricing pages, the price at 1, 5 and 25 seats, migration steps, a required "Where [competitor] is better" section, all /vs/ pages linked from a Compare column in the footer, no competitor logos or screenshots. Template: templates/vs-page.md, or `render_template` with vs_page (it works out the yearly savings). And 4 to 6 narrow persona lists per batch ("Best [category] for [stack or persona]"): narrow searches often have no competition and are cited within weeks.
Put the ladder on the action list with `plan_actions` and `operator_sets` citation_ladder: each step once, with its risk label; the first lists the pages the measured answers cite.
5. **Measure what pays:** cited AI Overview CTR averages 1.3 to 2.4%, and impressions dropped about tenfold when Google ended num=100. Track your share of answers, the lift in branded searches and conversions: `get_visibility`, `get_ai_traffic`, `get_search_performance`.

## 9. Parasite SEO and Reddit

### 9.1 Finding hosts that rank

After every Google update, search a watchlist of hard results (best bitcoin casino, best CBD oil, best gold IRA, best protein powder, best VPN). Put unfamiliar winners into the backlink tool (flat or rising traffic), filter their keywords on "best", and post only in sections that already rank.

- **Facebook groups** (DR 100, the preferred host in 2027): keep the numeric group URL; the meta title is the post up to its first full stop or question mark (no bold); 5+ real comments; good for local and for AI.
- **Medium, Quora, LinkedIn, Substack:** solid free hosts (especially outside English); Medium and LinkedIn are a safe step between Reddit and your site. Set canonical_url on Dev.to and Hashnode cross-posts that protect your own blog; leave it off on a standalone list meant for a second result.
- **Independent Discourse forums** on their own domain (about $100 a month) rank in "Discussions and forums"; hosted Discourse subdomains are hit.
- **Sponsored news posts** (labelled as sponsored): check first that site:publication.com/sponsored/ ranks in the top ten and is not noindex, buy one test post (never a five-pack), and ask for 2 internal links from older ranking articles on that site.
- **Your own redirect** (/recommends/brand) for the money link, so you can swap offers and track earnings a click. Index at once, wait 1 to 2 weeks; in the top 50, click work within the caps of 7.1; links only when stuck at 11 to 20 after 1.5 to 3 months (page 5 or lower is a dud). Never show live parasite URLs in public.

`plan_actions` with `operator_sets` parasite_board puts these hosts on the action list: each step is a row of the board (doing once posted, done with the live address, skipped when the host does not rank).

### 9.2 Reddit: four gates and comments that stay up

Rank By AI's rule: replies are drafts (`save_draft`); the user posts them. Since Reddit's moderation tightened in 2026, aim only at threads that already rank in Google's top ten or that AI answers cite ("best X", "X vs Y", "X recommendations", "is X worth it").

The four gates (read the thread's .json first; scripts/reddit-qualify.sh does it, and so does `reddit_qualify`, which takes the JSON pasted when reddit.com refuses it, checks a reply against the rules below and keeps it as a draft):

1. It ranks in the top ten or an AI answer cites it.
2. Not archived and not locked. (A locked thread: ask a new question in the same subreddit instead.)
3. The subreddit's rules (/r/sub/about/rules.json) allow product recommendations.
4. The poster really asks for a recommendation or a solution (not a rant or a meme).

Comments that stay up (removal runs at 10 to 20% across 10,000+ comments):

1. No URLs, no ".com", no affiliate links (Amazon Associates links break Reddit's rules and Amazon's). The plain brand name, and no link edited in later.
2. A practitioner's answer of 4 to 8 sentences: sentence 1 answers the poster's exact detail; the brand near the end, with the affiliation said where it applies; 1 or 2 real alternatives with honest trade-offs; no buzzwords, no long dashes, no exclamation marks.
3. At most 2 replies a day in all, never two in one subreddit on one day, from your own account under your own name.

Left out of this skill: timing or buying upvotes, staged reply chains between accounts, accounts run behind proxies, and links edited in once a comment has stuck. They are vote manipulation and hidden accounts, against Reddit's rules and misleading to its readers.

## 10. Local SEO and Google Maps

The order of work: a visible central pin; the primary category of the leader; a complete profile with services and prices; review velocity with service and city words; the exact NAP on indexed citations; service-by-city pages with LocalBusiness markup; local guest posts and press; real visits; third-party lists and trusted directories for local AI. The Map Pack takes 60 to 70% of local clicks (ads about 25%, organic below about 5%) and brings about ten times the leads of the website alone. Maps and organic are separate algorithms. Rank By AI: `local_check`, `service_city_check`, `rank_and_rent`, `run_grid` and `get_grids`; the Google Business Profile's back end it does not read.

### 10.1 The profile, proximity, categories and service areas

- **Weights in 2027:** reviews (count, 30-day velocity, words), proximity (a visible central pin; reach drops past about 9 miles), NAP on indexed citations, relevance (categories, services, landing page), local guest posts and press, real visits for directions.
- **A hidden address is about ten times harder:** without a Directions button the behaviour signals are gone. For privacy, show a building's street address with the unit hidden. For a service-area business, register citations at the exact registration address (its hidden centre). CTR does not help a service-area business.
- **A location:** rent a small real office with its own door and sign (about $200 to $600 a month) to verify honestly and to reach neighbouring towns. Left out of this skill: buying farmed profiles (the playbook marks it high-risk and against Google's terms; bans cluster at 10 to 14 days and about a month) and co-working tricks; a profile needs a real, staffed place.
- **Category and name:** copy the primary category of the top 1 to 3 in the pack, add every real secondary category. No keyword-only names ("Plumbing NYC" gets suspended or reverted); a brand with a partial keyword only when it is the legal trading name; settle the name, wait 5 to 7 days for no revert, then build citations.
- **Complete, and ready for AI Mode in Maps:** every field filled, written descriptions and from-prices or ranges for every money service (they answer "what do you charge"), real phone photos, correct holiday hours (closed listings drop), booking on, a post every week. Several locations: the full routine per profile, each profile linked to its own /city/ page with LocalBusiness markup on that page (never in a sitewide footer).

### 10.2 The review machine (the biggest Maps lever)

- **Benchmarks:** 10+ reviews on a new profile; at least 50% of the leader's count as floor; a steady 10 to 30 a month where leaders have 200+ (never 50 in a day). Fresh 30-day velocity beats a larger stale count.
- **The system:** ask every customer in person (and after free quotes); ask them to mention the service, the city and what stood out; QR codes on the counter, the invoice and the phone; regular email or text asks to the customer list; a bonus for staff per named review (never for customers: that breaks the rules); send some asks to Yelp (weighed heavily by ChatGPT and Claude); answer 100% of reviews within 8 hours with brand, service and city (work off a backlog at about one an hour). Ask every customer, not just the happy ones. Rank By AI: `local_check` with `reviews` (and `leader_reviews`, `last_30_days`, `replied_pct`, `reply_hours`) holds the profile to these benchmarks.
- **No fake or bought reviews:** reviewers from elsewhere do not move a local grid and carry FTC risk. A fake 1-star: apologise calmly, say there is no record of the customer, invite them to talk offline, and flag it for removal.

### 10.3 Competition, staged citations, the NAP block and local links

- **Sizing the competition:** search the pack leader's exact phone number in quotes; the count of results is the best proxy for its indexed citations. Beat it: a town under 100,000 people 50 to 100; a normal metro 300 to 500; a heavy metro 600 to 700, plus local guest posts and press. Rank By AI: `local_check` with `leader_phone_results` and `population` gives the count to beat.
- **The NAP rule:** write the exact legal or profile name, street, phone and canonical https URL once and paste them everywhere unchanged. Do not chase old broken citations; outweigh them with clean new indexed ones in the target country. By default unlinked NAP, or a bare nofollow link. Rank By AI: `local_check` holds the page's LocalBusiness JSON-LD and its text against the profile (give `profile` with the street and postal code as the profile writes them).
- **A six-week ladder, two weeks between steps:**
  1. Week 0: a citation package (LocalRank, about 350 to 500, or LocalSEO.to), and index them (99% of failed local campaigns forgot), plus the "Find Us on the Web" page (6).
  2. Week 2: a third-party directory boost (about 300 Yelp- and Foursquare-class citations, indexed).
  3. Week 4: aged network citations (unlinked or nofollow NAP; about 90 to 95% stay indexed). Risk: the PBN row of 5.3, High.
  4. Weeks 4 to 6: tiers on third-party citations alone (web 2.0 pages with the bare NAP and a map embed; never shared networks, money sites or the profile's own URL). Check citation indexing again at weeks 4 and 8: citations drop out and pull grids down.
  5. Week 6 on, monthly: local guest posts on real sites with 1,000+ visits (1 a month in a small town, 5 in a crowded metro) with the HTML NAP block, the profile's map embed and LocalBusiness JSON-LD, and a monthly indexed city press release ("Best [service] in [city]" in the title alone, no list in the body). Template: templates/nap-block.html.

`plan_actions` with `operator_sets` local_citations puts this ladder on the action list, each step with its risk label; Rank By AI orders none of it.

### 10.4 Service by city, and the site

- **The profile's landing page:** title = main service + city + brand; one h1 for the most profitable service; the exact NAP visible; the profile's map embed; checked LocalBusiness markup; cost questions with FAQ markup; booking or a call button at once.
- **Service pages:** one per service with its own results (if "tax prep" and "tax accountant" give the same top ten, one page).
- **The service-by-city matrix** (beats the 9-mile proximity limit and feeds AI): only places you really serve. Title = parent service + city, h1 = the second variant, length = the top three's average × 1.2, real local details (prices, parking, turnaround) so boilerplate never passes 30%. Link every page up to its parent service and its parent city hub; show the hubs in the menu or footer. Bio pages for practitioners (clinics, salons, law firms). All money pages before any blog: blogs do not move the pack. Rank By AI: `service_city_check` with up to 12 `pages`, each with its parent service and city hub.

### 10.5 Grids, real visits, local AI and rank and rent

- **Grid hygiene:** scan on the same weekday, at the same time, during opening hours (closed profiles drop on Maps). Centre 9×9 or 13×13 grids on dense buyer areas; promise only tight central grids (for example 15 pins in a 1 km radius). Rank By AI: `run_grid` with the same settings each time, then `get_grids`. `run_grid` shows the slot of the last grid for the search word, in the country's time zone, and with confirm refuses another weekday or time unless `other_slot` (a new baseline). It cannot read opening hours: outside 08:00 to 18:00 or on a Sunday it only warns.
- **Maps engagement:** proxy CTR no longer works on Maps and gets profiles suspended. Once qualified (10+ reviews, a visible address, indexed citations, top 10 to 20 at the grid's centre), the playbook uses staff on real phones who search "brand + keyword" in Maps, tap Directions and drive there. Its risk is not labelled in the playbook; Google's terms forbid faked engagement, so weigh it like the click work of 7.
- **The local AI stack:** the local foundation, then BBB, Yelp, the Chamber of Commerce and Bing Places, then third-party "Best [service] in [city]" lists, a monthly indexed city press release, and Facebook groups, YouTube, podcasts and open Reddit threads (the first three are far easier than Reddit in 2026).
- **Rank and rent:** organic-only rank and rent is 90% gone (about 5% of clicks). Do it with a profile (a rented central office, or markets outside the US), or build city or micro-niche directories, or networks paid per lead in languages other than English. Price it before building: **monthly rent ceiling = volume × 30% CTR × 15% form rate × 5% close rate × order value × 25% margin × 50% share**, with a floor of $500 a month (typically $1,000 to $2,000 flat, paid upfront; call tracking with whisper numbers; never interlink rank-and-rent sites of one niche). Rank By AI: `rank_and_rent`.

## 11. E-commerce and Amazon on Google

The order of work: the gate (200, the price on the server, clean facets); the page-type map; one h1 with the target term; internal links from blog to money pages; branded home page links (90/10, then 80/20); freshness every two months; click work on page-1 and page-2 URLs within the caps; third-party lists and a consistent feed for ChatGPT Shopping.

### 11.1 Which page a store keyword gets

- A core commercial head term ("waterproof hiking boots"): the home page (one h1, the title, 80 to 90% of the links).
- An attribute or audience modifier ("hiking boots for men"): a collection page.
- A SKU variant ("brown hiking boots for men"): a product or variant page with its own copy.
- "best X" or "best X for Y": look at the live top ten. Mostly brand, category and catalogue pages means a collection page (the big shift of December 2025); mostly publisher lists means a buyer guide on the blog (your product at the top, an FTC disclosure, rivals unlinked).
- "[brand] vs [competitor]": an honest /vs/ page with a spec and price table and switching triggers.
- Care and how-to: a blog post that links into the home page, the collection and the variant.
- A broad multi-brand term ("laptops") on a single-brand store: skip it; go for narrow sub-categories.
- An Amazon /dp/ or /s?k= page on Google's page 1: the Amazon routine (11.5).

Rank By AI: `store_check` with `keywords` (what the top ten mostly is, Amazon on page 1, a broad term on a one-brand store) gives each keyword its page type.

### 11.2 Shopify and WooCommerce fixes, facets

- One h1 per page: take the h1 off the theme's logo, so home, collections and product pages each have one.
- Remove unused apps and leftover Liquid code. Put the blog at store.com/blog (a reverse proxy beats a subdomain and the native Shopify blog); give every post a category.
- Headless (Hydrogen, Next.js): check the canonical on a hard reload; client-side routing often leaves the old one.
- **Collections:** money collections one click deep, in the server-rendered header menu. Layout: h1 the collection keyword, a 1 or 2 sentence intro, an h2 above the grid, h3 product titles. For collections at places 5 to 30, add about 800 to 1,000 words of buying copy, an HTML comparison table and a visible FAQ below the grid, then request indexing.
- **The three-product gate:** an attribute collection needs real demand and 3 or more active SKUs; fewer gets "noindex, follow" and leaves the sitemap.
- **Facets:** turn high-demand facets ("black leather boots") into real collections; "noindex, follow" before Disallow on ?sort_by=, ?page=, ?q= and tracking parameters; canonical or noindex for endless filter combinations; /collections/X/products/Y canonical to /products/Y.

### 11.3 Product pages, duplicate copy, schema and Merchant Center

- Write own copy for variants you actively target (a fact such as "rated 10,000 mm waterproof"). Amazon copy on Shopify product pages comes last, after fatal and revenue work, starting with product pages on page 2.
- Product, Offer and AggregateRating JSON-LD on every product page (stars lift click-through); never product markup on a collection page. Price, currency, stock and specs identical across the HTML, the JSON-LD and the Merchant Center feed: a mismatch costs ChatGPT Shopping and AI trust. Template: templates/product-schema.json.
- Rank By AI: `store_check` reads a product or collection page and robots.txt: one h1, no single-product markup on a collection, the three-product gate, each Offer's price, currency and stock against the page, and facet rules blocked before their noindex. Merchant Center it does not read.

### 11.4 Buying intent, silos, links and ChatGPT Shopping

- Never a blog with informational posts alone. Pair collections, "best X for Y" buyer guides and /vs/ pages with care and how-to posts (one edited post a day at most), refresh every "best X" about every two months, and put Black Friday pages live in September.
- Anchor routing from the blog: head term to the home page; gender or feature to the collection; colour or material to the variant page (in the upper 40% of the text).
- Store links: the calendar of section 5 (90/10 home page in months 1 to 9, 80/20 after; exact 5% or less; niche edits on sites with 1,000+ visits; citations in months 1 and 2; digital PR at DR 50+ alone; no PBN links to the store; no third-party affiliate deals on a client store, for the risk of a site-reputation action).
- ChatGPT Shopping: feed, schema and server price in step, OAI-SearchBot and Bingbot let in, then third-party guest list posts (and LLM Blast in crowded consumer categories, risk as in 8.2), YouTube review videos and open Reddit threads.
- Conversion: high-value Shopify stores convert at 0.5 to 1% against 10 to 15% on Amazon. Raise revenue per visitor with checkout tests, three-pack bundles with free shipping, $30 to $40 entry products with $80 to $100 upsells, and bold buy buttons under buyer-guide images.

### 11.5 Amazon and Etsy listings on Google (90%+ hit rate)

Google treats Amazon as trusted, and Etsy works the same way; one Amazon result per head-term SERP.

1. **Qualify:** the listing is on Amazon's page 1 for the term, or stop. Best odds (90%+) when another Amazon /dp/ listing is on Google's page 1 (look at its links: often under 10); medium odds with an Amazon /s?k= page there.
2. **The listing:** the exact keyword at the very front of the Amazon title (it becomes Google's title and the slug; never change it mid-campaign, it changes the URL and resets the place); the opening "About this item" bullet; FAQs and text in the lower description; never alter the images.
3. 10 to 100 niche edits straight to the /dp/ URL (never PBNs: they jump and die); exact anchors work here.
4. Wait 2 to 4 weeks, then click work on the /dp/ URL within the caps of 7 (it lifts the hit rate from 60-80% into the 90s).
5. After a week without a place: tier the niche edits of step 3, wait 2 to 4 weeks.
6. **The simmer rule:** when the competing listing has few links and yours still has not come up, stop spending and let it simmer 2 to 3 months; late jumps are common.

`plan_actions` with `operator_sets` amazon_on_google puts these steps on the action list; the click work of step 4 is not run by Rank By AI.

## 12. Expired domains, migrations and other languages

- **Aged domains:** clean domains of 15 to 20 years without link baggage beat link-heavy expired domains in tests. Sort auctions by historical organic traffic, not DR; check the Wayback Machine for spam years, look for update cliffs, test for two weeks. Rebuild a same-niche site 1:1 (Archivarix) and let it simmer 2 to 6 months. Never 301 or canonical a penalised domain into a money site: the penalty moves with it.
- **A clean one-hop migration** (rebrand, subdomain to subfolder):
  1. One inventory of every URL: the sitemap, the routes in the code, 16 months of Search Console URLs with clicks or impressions, the backlink tool's best-by-links, 12 months of analytics.
  2. Map every URL 1:1 (seo/redirect-map.csv): an exact match, a topical merge, or 410 for dead URLs without links or clicks. Never send inner pages to the home page in bulk. Every chain collapsed to one hop, 301 or 308.
  3. Keep the old domain registered with valid https and its redirects for good, its sitemap reachable for 60 days, and never closed in robots.txt. Add alternateName with the old brand to the Organization JSON-LD and "NewBrand (formerly OldBrand)" on /about. File the change of address for a full domain move, and email the top 30 to 50 referring domains (DR 20+, traffic over 0, under 90 words) to update their link.
  4. Zero failures before calling it done: scripts/verify-redirects.sh, or `check_redirects` with the map as `rows` or `csv` (and `old_brand` with `new_home` for the alternateName).
- **Other languages:** Google is weaker outside English (and Canada, the UK and Australia are easier than the US). Aim at non-English markets with spending power in subfolders (/de/), translate with DeepL or Claude (never raw Google Translate), and build English links to them with brand anchors to the home page alone.

## 13. Core updates, penalties, recovery

### 13.1 Find the truth first

1. Search Console and analytics before rank trackers (Google often breaks their scrapers). Only ad revenue fell? Look at ads.txt and robots.txt.
2. Manual actions in Search Console: if there is one, its scope (the whole domain or a folder such as /blogs/).
3. No manual action: one URL dropped right after click work is CTR damage (stop at once). The whole domain fell during a rollout: a core or spam update; sit on your hands for 1 to 2 weeks until it finishes (untouched sites often come back; panic edits start a new evaluation).

### 13.2 Reconsideration after a manual action

1. Delete the whole offending layer (AI spam, old spun posts, sold guest posts, low-value "best X" spam on a brand blog); check that what stays passes Originality.ai or GPTZero.
2. File the request with every removed URL (about 8 days a round).
3. Expect a shadow after it is lifted (manual penalties carry a window of about three years); keep refreshing dates so the domain stays alive.

### 13.3 The recovery ladder for a site that was hit

Assume a sitewide helpful-content or core hit is permanent; never buy a $5,000 to $10,000 "recovery audit".

1. Wait 1 to 2 weeks after the rollout; after a spam hit, prune deadwood without traffic.
2. A dip that is not a wipe-out: keep the monthly refresh and drip 5 branded home page niche edits a month for 5 months (real recovery climbs slowly).
3. **The migration move (80 to 90% recovery):** move only the pages that used to rank, 1:1, to a clean aged domain; take the old domain out with Search Console's removals and noindex; update the dates; no 301. Risk: high, the playbook's own last resorts start here.
4. **The Hail Mary canonical ladder:** stop links and click work; a cross-domain canonical from the formerly ranking pages alone, A to B (an aged domain with authority); if B is hit, 301 B to C; if C dies, give up and rebuild on a clean exact-match domain D with lightly rewritten copy and clean links. Risk: very high (the playbook calls it a Hail Mary).
5. **Portfolio rule:** no single site, client or programme over 50% of revenue.

`plan_actions` with `operator_sets` recovery puts this ladder on the action list, each step with its risk label.

### 13.4 Footprints

Never show live money URLs, profiles or winning parasites in public: rivals' spam reports bring manual actions fast. Left out of this skill: separate accounts reached through a VPN, and one Cloudflare account per domain to hide a network; they exist to hide who owns a set of sites.

## 14. 30/60/90-day tracks

`plan_actions` puts a business's starting list on its work queue; `get_playbook` says how each step is done and checked. With `operator_sets` track it adds the track below that fits the business (C for a store, A for a national business, else B); track_a, track_b or track_c picks one.

**Track A: SaaS, B2B, publisher, content site.**
- Days 1-30: pass the whole gate (robots, AI crawlers, soft 404s, server-rendered pricing and menu, canonicals); run the four Search Console workflows and set up rank tracking; upgrade the top three money pages (title, one h1, 40-word lead, question h2s, table); reverse internal links (top 20 posts to orphan money pages, upper 40%); refresh the top 5 to 10 pages at places 5 to 30; start month-1 foundation links (indexed) or 2 to 5 branded home page niche edits a month; set up tracked AI questions.
- Days 31-60: the competitor gap pages, honest /vs/ pages and 4 to 6 narrow persona lists (one a day at most, unslop 0 hits, linked on publishing); clean home page niche edits (1,000+ visits) and third-party guest list posts; YouTube videos for "best X" and "X vs Y", embedded; answer the top open Reddit and Facebook threads (drafts, posted by the user).
- Days 61-90: the 30-day blitz on the money page at places 5 to 20 that matters most; click work within the caps of 7 once the page and its video are in place; the monthly refresh on; check the anchor cap (5% or less exact) and link indexing; report real clicks and conversions.

**Track B: local business (Maps, local organic, local AI).**
- Days 1-30: a baseline grid during opening hours (`run_grid`) and the leader's phone-number count; fix the profile (visible central pin, the leader's primary category, every service with prices, photos, holiday hours, a weekly post); start the review machine (10 to 30 a month, service and city in the ask, 100% replies); fix the landing page (title, h1, NAP, map embed, LocalBusiness markup, cost FAQs) and publish the core service pages; order and index citations plus the footer page; week 2 the directory boost; week 4 the aged citations (High).
- Days 31-60: the service-by-city matrix and practitioner pages; tiers on third-party citations; monthly local guest posts with the NAP block; claim BBB, Yelp, the Chamber and Bing Places; third-party AI lists.
- Days 61-90: the monthly indexed city press release, Facebook groups, YouTube and podcasts; rescan the grid on the same weekday during opening hours and run the tracked AI questions again (`run_measurement`).

**Track C: store (Shopify, WooCommerce, Amazon).**
- Days 1-30: pass the gate (server price, AI crawlers, facets noindex before Disallow, canonicals); the home page h1 to the head term, no duplicate template h1s, fewer apps; the top 5 to 10 missing "X for Y" collections (with 800 to 1,000 words, a table and an FAQ below the grid on collections at 5 to 30); Product, Offer and AggregateRating JSON-LD in step with the HTML and Merchant Center; internal links from blog to money pages; start the branded home page links by age.
- Days 31-60: "best X for Y" buyer guides, honest /vs/ pages and supporting how-to posts (one a day at most); own copy for targeted variants; refresh every buyer guide; guest list posts and YouTube reviews for ChatGPT Shopping; qualify Amazon or Etsy SKUs on page 1 and start 10 to 100 exact niche edits.
- Days 61-90: click work within the caps on collections, guides and qualified Amazon listings at places 2 to 30; check anchors (5% or less exact), the clean link gap and the click-through leaks; one checkout or bundle test; measure real revenue in the store and analytics.

## 15. What changed in 2025-2026

`unslop_check` lists these under `recency` when a text still recommends the old habit.

| Old habit (2022-2024) | Rule now | Why |
|---|---|---|
| Topical authority hardly matters beside links | Specialise, and domain authority breaks every tie | The December 2025 core update hit generalists; AI made prose cheap |
| 100 to 2,000 AI posts a month across sites | About one edited post a day on money sites (one a week on a new one) | Mass AI lifts for 3 to 6 months, then a permanent sitewide classifier |
| Koala-style wrappers and Surfer SEO | Frontier models (Claude Code) and NeuronWriter | The same output without $400 to $500 a month of tools |
| Own-site "best X" lists win in Google AI | Independent high-DR lists on other sites win | Google AI removed self-promotion in late November 2025 |
| "best X" always needs a blog list | Look at the SERP: specialist collections often beat publishers | Google moved commercial "best of" intent toward brands and stores |
| 80/20 links early, 10% exact anchors | 100% home page, brand or bare, months 1 to 9 (80/20 after); exact 5% or less | Exact anchors and early inner-page links are the second cause of penalties |
| Proxy CTR always on, Search and Maps | The halved formula (1 a day when unsure) and BrowserBlast; no proxy CTR on Maps | Proxy CTR stopped moving Maps and gets local profiles suspended |
| Reviews matter little; citations rank 90% of Maps | Reviews lead (30-day velocity, words); citations are the foundation | Fresh review profiles beat larger stale leaders |
| Organic rank and rent is easy money | Organic-only is 90% gone; a profile is required, or build directories | The pack (60-70%) and ads (25%) leave little below |
| Upvotes at once and direct affiliate links on Reddit | An unlinked brand mention; Facebook groups and YouTube are easier | Instant removals, stricter moderation |
| Amazon on Google is links and 3 to 4 months of waiting | 10 to 100 exact niche edits, 2 to 4 weeks, click work, tiers, simmer 2 to 3 months | The hit rate rose from 60-80% to 90%+ |
| IndexMeNow or the Indexing API | IndexChex or SpeedyIndex and the footer crawler trap | The API crackdown of September 2024; a far lower cost per indexed link |
| Edit everything after a core-update drop | Sit on your hands 1 to 2 weeks until the rollout ends | Untouched sites come back; panic edits start a new evaluation |

## 16. Scripts and templates

Our own versions, in this skill's folder. Each reads public pages or your own files and changes nothing.

- scripts/internal-link-graph.mjs: reads a live site through its sitemap and counts, per page, the links inside the body text from other pages (menu, header and footer left out), the click depth from the home page and whether a money page gets a link in the upper 40%. Lists orphan money pages (under 3). Run: node internal-link-graph.mjs https://example.com > link-graph.json
- scripts/upper-40-check.sh: for Markdown or MDX posts, where the first money link sits as a share of the text, PASS at 40% or higher up. Run: sh upper-40-check.sh content/blog/*.mdx
- scripts/unslop-check.py: the 20-point filter of 4.4 as patterns, with file, line and the words found; exit code 1 when anything is found. Run: python3 unslop-check.py post.md
- scripts/reddit-qualify.sh: reads a thread's .json and its subreddit's rules.json and prints the four gates of 9.2 with PASS or FAIL; gate 1 is your answer (pass --ranks or --cited). Run: sh reddit-qualify.sh https://www.reddit.com/r/sub/comments/id/slug/ --cited
- scripts/verify-redirects.sh: checks a redirect map (old_url,new_url) hop by hop: one 301 or 308 to the new URL, a final 200, and no bulk redirect to the home page. Run: sh verify-redirects.sh seo/redirect-map.csv
- scripts/ahrefs-clean-links.sh: pulls a competitor's clean links with the filter of 5.4 on your own Ahrefs API key (it costs Ahrefs units on your plan). Run: AHREFS_API_KEY=… sh ahrefs-clean-links.sh competitor.com
- templates/press-release.md (8.2), templates/vs-page.md (8.2), templates/comparison-block.md (8.2), templates/nap-block.html (10.3), templates/product-schema.json (11.3) and templates/audit-prompt.txt: the audit prompt below, ready to paste.

The audit prompt asks for: the site read live (robots.txt, the crawlers' status, a made-up address, canonicals, one h1, server-rendered pricing and menu) and never "likely"; one plain verdict, no score; the ten rows; the four tiers ordered by revenue; a map of keywords to page types with the missing collections, service-area pages and /vs/ pages; the top ten almost-there and internal-link fixes; and a 30/60/90 plan for links by age, indexing and AI search.

## 17. Done before closing

`draft_report` with `done_checklist` gives this list, ticked where the stored site check can tell; the rest is checked by hand.

- [ ] A plain one-line verdict, no score; the fatal tier is empty.
- [ ] The live gate passes: 200, own canonical, 404 on a made-up address, one hop 301, server HTML for menu, text and price, Bingbot and OAI-SearchBot 200.
- [ ] Every money keyword has its page type from the SERP, with one h1.
- [ ] The structure ships: a lead of 40 to 120 words, question h2s, a real server table, visible questions and answers, unslop 0 hits.
- [ ] Links in the text from the pages with traffic: upper 40%, 3 or more into every money page.
- [ ] The link plan keeps to the age phase, 100% home page in months 1 to 9 then 80/20, exact 5% or less, sites with 1,000+ visits, indexed URLs.
- [ ] The AI layer runs: tracked questions, third-party lists, YouTube, open Reddit and Facebook threads, schema and feed in step.
- [ ] Local: a visible central profile, 10 to 30 reviews a month, indexed citations and the footer page, the service-by-city matrix, grids on the same day during opening hours.
- [ ] Store: facets noindex before Disallow, the three-product gate, Merchant Center in step, Amazon page-1 qualification checked.
- [ ] Check dates booked (18 hours to 6 days for indexing, days for on-page, 2 to 4 weeks for links, 2 weeks for AI) and the starting places written down.

## 18. The author's stack

The playbook closes with the products of its author, Jacky Chou, and his company Indexsy. Named here as the source names them, not as Rank By AI's advice; several sell the same outcome as Rank By AI's AI Boost.

- Done-for-you services (indexsy.com): BrowserBlast (search sessions for places 2 to 30), LLM Blast (a one-time push to be named in AI answers), LLM listicle guest posts, niche edits, local guest posts, local PBN citations, a full SEO audit, NoCall SEO (monthly done-for-you work).
- Software: LocalRank (local grids, reviews, citations), LocalSEO.to (local tools, one-time price), Looker.so (rank tracking and reports), Trackings.ai (AI answer tracking), IndexChex (indexing and index checks), CTR Software (self-serve click campaigns; size them with 7.1), WebDesign.so (local businesses without a site), Ranktack (an SEO agent), SimpleHost.so (WordPress hosting), Token Broker (model inference for programmatic work).
- Community and reading: Advise.so, Local Rank Academy, Marketing Letter, jackychou.com.

The tools of this skill: [Rank By AI MCP](https://rankbyai.live/mcp?ref=skill&utm_source=github&utm_medium=skill&utm_campaign=RB013)
