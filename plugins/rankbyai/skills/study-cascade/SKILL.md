---
name: study-cascade
description: Turn one study with real figures into six drafts with Rank By AI, a blog post, a docs page, a YouTube script, LinkedIn, Facebook and X, all from the same source and checked by code. Use when the user has a study, a survey or a week of panel results and asks for posts about it, wants to repurpose research, or needs a content cascade.
---

# One study, six drafts

## Goal

One set of figures, told once per channel, each time with the number it is counted over and a link to the source. The drafts are made by code from what the study says: no figure is added. You may make them read better; the figures stay.

## Steps

1. Find the study. `generate_study_cascade` takes a `study_id`: the `run_ids` value of a `weekly_prompt_panel` week, `ai-index`, or the slug of a page under /studies. Or pass `study` yourself.
2. Check that these three are there, because `generate_study_cascade` refuses without them: `headline_figure` (the main count in words), `sample_size` (what it is counted over) and `source_url` (the public page with the study). A panel week has no public page: publish one, then pass its address.
3. Add `method`, `date`, the `findings` (one a line, each with its figure) and `question` in `study` of `generate_study_cascade`: the question a buyer types, word for word, which becomes the video's title.
4. A campaign makes the results countable. `list_campaigns` shows the ones there are and `create_campaign` makes one; pass its id as `campaign_id` to `generate_study_cascade`, and every link carries it.
5. Call `generate_study_cascade`, with `channels` when you do not need all six. It gives `blog`, `docs_page`, `youtube`, `linkedin`, `facebook` and `x_draft`.
6. Is it refused? The message says which piece breaks which rule. Change the study's text, never the rule: turn a percentage in the title into a count, take out a name, or add the source.
7. Rewrite for the reader, and compare each figure with the study afterwards. The rules in the description of `generate_study_cascade` hold for your version too.
8. Show the user all drafts. Keep the ones they want with `save_draft`. When a post is live, note it with `update_campaign` and an `event`.

## Per channel

| Draft | What to watch |
|---|---|
| `blog` | The answer in the opening lines, then the method, then the findings |
| `docs_page` | How it was measured, so that someone else can repeat it |
| `youtube` | A script of three to five minutes, with chapters. `generate_study_cascade` says in `script_minutes` how long it is |
| `linkedin`, `facebook` | Two sentences of problem, one finding, one link |
| `x_draft` | A draft for a person. `generate_study_cascade` never posts it, and neither do you |

## Rules

- No figure that is not in the study. An unknown figure is left out or becomes a question to the user.
- Always the number it is counted over, and the source.
- No percentage in a title or an opening line, no promise of a place in an answer, no name of a competitor.
- Post nothing yourself. A person posts, from their own account.

## Example

> `headline_figure`: “34 of 50 answers named no local business”. `sample_size`: 50. `source_url`: the page with the study.
>
> The LinkedIn draft from `generate_study_cascade` then opens with “34 of 50 answers named no local business.”, says what was asked and when, and ends with the link.

How we count ourselves: [the method of Rank By AI](https://rankbyai.live/methodology?ref=skill&utm_source=github&utm_medium=skill&utm_campaign=RB015)
