# Rank By AI plugin

Connects your AI assistant to [Rank By AI](https://rankbyai.live), which measures whether ChatGPT, Perplexity and Gemini name a local business, shows which sites their answers cite, and plans, writes and reports the work.

The folder holds:

- `.mcp.json`: the Rank By AI MCP server, `https://rankbyai.live/api/mcp` (remote, Streamable HTTP), with its public OAuth addresses for OpenAI's directory. The day you connect it, your client opens a Rank By AI sign-in (OAuth 2.1 with PKCE) and you approve it for your workspace. The plugin stores no keys.
- Ten skills, each a folder with a `SKILL.md`:
  - `rankbyai-setup`: add a business, its profile and its buyer questions, see the sites AI answers lean on in its town, and get the starting work list.
  - `ai-visibility-audit`: where the business is named and where it is not, why, and the few changes most likely to help.
  - `local-sources`: get onto the directories, lists, review sites and forums the answers cite, and record the proof.
  - `daily-article`: the day's page for a search the site nearly wins, as a draft in the business's own website system.
  - `monthly-report`: the month's report from stored counts and the work done, for the client page.
  - `weekly-prompt-panel`: the same buyer questions in ChatGPT, Claude, Gemini and Perplexity every week, on your own keys, and the cited sites that miss the business as a to-do list.
  - `ai-boost-loop`: the AI Boost cycle done yourself: count, find the gaps, repair, and count again.
  - `verify-ai-visibility`: after a change to a site, the site read again as the AI crawlers, the counts beside the ones from before, and a report with PASS, FAIL or NOT MEASURED per check.
  - `study-cascade`: one study as a blog post, a docs page, a YouTube script, LinkedIn, Facebook and X, each a draft with the study's own figures.
  - `rankbyai-operator-playbook`: how Rank By AI works a site, step by step, with a risk level per tactic: the technical and AI-bot gate, the triage and the ten-row scorecard, on-page structure, Search Console workflows, internal links, content pace, links by age, indexing, AI search, Reddit drafts, local, store, migrations and recovery, with the Rank By AI tools for each step. Its `scripts/` and `templates/` folders read public pages or your own files and change nothing.
- `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json` and `.cursor-plugin/plugin.json`: the manifests for Claude Code, Codex and Cursor.

## What is sent where

Your assistant sends tool calls (business names, towns, questions, drafts, ids) to `https://rankbyai.live/api/mcp` over HTTPS, signed with the token from your sign-in or your API key. Rank By AI asks the AI assistants and Google Maps through their official APIs, on its own engine or on your own API keys. Tools that cost money, or use one of the month's measurements, say what they would do and start after you confirm. Rank By AI publishes nothing by itself: a page goes to your website system as a draft unless you let agents publish. See the [privacy policy](https://rankbyai.live/privacy) and the [terms](https://rankbyai.live/terms).

### Other AI models

Some of what you get back is written by other AI models, not by Rank By AI. A measurement passes your buyer questions to ChatGPT (run by OpenAI), Gemini (Google) and Perplexity (Perplexity AI), and, when you choose them, Google's AI Overviews and AI Mode (Google) and Claude (Anthropic), through DataForSEO or your own API keys, and returns their answers to you as data. Page drafts, reply drafts and summaries are written by Anthropic's Claude models (Claude Haiku 5.5) through Vercel's AI Gateway, or by your own Anthropic or OpenAI key when you add one.

## What the server's tools can do

Most tools just read. The ones below act outside your workspace, cost money or cannot be undone. Each one says so in its own description, and its MCP annotations mark it (`destructiveHint`, `openWorldHint`).

- **Send or publish.** `send_draft` puts a page, article or guide in the business's own website system: a WordPress draft, a Webflow draft item, a GitHub draft pull request, or a signed message to the owner's webhook. By default it stays unpublished and the owner publishes it there. It goes live when the owner has switched on "Agents may publish website pages" in the app's Settings: WordPress publishes it, Webflow creates a live item, the webhook gets `page.publish`, and GitHub gets a pull request ready to merge. `mark_published` records where a page can be seen and, for a page on the business's own site with Bing connected, tells Bing and IndexNow its address. `request_feature` posts a request that every customer can read, without saying who asked. No tool sends email: `add_prospect` and `draft_report` return texts and email drafts that you send yourself. Reddit replies are drafts; Rank By AI posts them on done-for-you plans alone, after the customer consents in the app, and never from a tool call.
- **Make something readable by others.** `create_client_link` makes a page, which can be read but not changed, with the business's measurements, work and reports; anyone with the link can read it, and a new link ends the old one. `add_prospect` with `make_report` makes a report page about a business under your name.
- **Delete or replace.** `delete_business` deletes a business with its questions, measurements, pages, actions and reports, and its client page stops working. It cannot be undone, and the tool tells the assistant to ask you before. `sync_grids` replaces the stored grids with the engine's latest. `draft_report` with `save: true` replaces that month's saved report.
- **Cost money.** `weekly_prompt_panel` asks on your own API keys alone, shows the cost and starts with `confirm: true`; `weekly: true` repeats it each week for at most the cost shown, until `weekly: false`. `run_measurement` and `run_grid` use the plan's measurements and grids for the month, or bill your own API keys at the provider. Without `confirm` they return what they would do and the price, and start nothing; with `confirm: true` they start. `find_local_businesses` uses your own Firecrawl key (10 credits a page). The older tool names, which still answer here, work the same way: without `confirm: true` they start nothing, and the ones that cost money run on your own keys alone; on the plan's account they point to `run_measurement` or `run_grid`.
- **Pay or change access.** No tool takes a payment, changes a plan, or creates users, invites or keys. Payment happens on the website through Stripe, and team members and API keys are managed in the app.

## Install

You need a Rank By AI account: [rankbyai.live](https://rankbyai.live). Instead of signing in, a client can send an API key from the app (Account, API keys) in the `Authorization` header.

### Claude Code

In a session:

```
/plugin marketplace add meestierolff/rankbyai-skills
/plugin install rankbyai@rankbyai
```

Or from the shell: `claude plugin marketplace add meestierolff/rankbyai-skills`, then `claude plugin install rankbyai@rankbyai`.

The server alone, without the skills:

```
claude mcp add --transport http rankbyai https://rankbyai.live/api/mcp
```

### Codex

```
codex plugin marketplace add meestierolff/rankbyai-skills
```

Then install Rank By AI from the plugin list. The server alone goes in `~/.codex/config.toml`:

```toml
[mcp_servers.rankbyai]
url = "https://rankbyai.live/api/mcp"
```

Sign in with `codex mcp login rankbyai`. To use the skills without the plugin, copy the folders under `skills/` to `~/.agents/skills/`.

### Cursor

Add the server to `.cursor/mcp.json` in a project, or `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "rankbyai": {
      "url": "https://rankbyai.live/api/mcp"
    }
  }
}
```

Copy the folders under `skills/` to `.cursor/skills/` in the project. Skills work in Cursor's agent mode.

### Claude (claude.ai and the desktop app)

In Claude's settings, under Connectors, add a custom connector named Rank By AI with the address `https://rankbyai.live/api/mcp`, and sign in when Claude asks. The skills can be uploaded under Capabilities, Skills, one folder each as a zip.

### ChatGPT

In ChatGPT's developer mode you can add `https://rankbyai.live/api/mcp` yourself as an app with OAuth. The Rank By AI plugin for the ChatGPT directory is in review; this README will say so here once it is listed.

### Grok (the xAI API)

The xAI Responses API calls remote MCP servers as a tool. Send your Rank By AI API key as `authorization`:

```json
{
  "model": "grok-4.7",
  "input": [{ "role": "user", "content": "Which of my businesses are not named for their buyer questions?" }],
  "tools": [{
    "type": "mcp",
    "server_url": "https://rankbyai.live/api/mcp",
    "server_label": "rankbyai",
    "authorization": "YOUR_RANKBYAI_API_KEY"
  }]
}
```

Post it to `https://api.x.ai/v1/responses` with your xAI key. `allowed_tools` limits the tools Grok sees; without it, it sees them all.

### Any other MCP client

Add `https://rankbyai.live/api/mcp` as a remote server (Streamable HTTP). The client finds the sign-in at `https://rankbyai.live/.well-known/oauth-protected-resource/api/mcp`.

## Try it

- "Set up my business in Rank By AI and show me the sites AI answers lean on in my town."
- "Which buyer questions is my business not named for, and who is named instead?"
- "Write today's page from my work queue."
- "Ask my buyer questions in four assistants this week and give me the sites to work on."
- "Turn this study into posts for my blog, LinkedIn and YouTube."
- "I changed my site last week. Check that the AI crawlers can read it and show me before and after."
- "Draft this month's report for my client."

## Links

- [How the MCP server works](https://rankbyai.live/mcp)
- [Privacy policy](https://rankbyai.live/privacy)
- [Terms](https://rankbyai.live/terms)
- [Contact](https://rankbyai.live/contact)

This plugin folder is licensed under the MIT License; see [LICENSE](LICENSE).
