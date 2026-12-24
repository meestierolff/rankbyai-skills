#!/bin/sh
# A competitor's clean links, with the filter of the operator playbook (5.4), on your own Ahrefs API v3 key.
# It spends Ahrefs API units of your plan; Rank By AI does not call it for you.
#   AHREFS_API_KEY=... sh ahrefs-clean-links.sh competitor.com > clean-links.json
# Followed, in the content, one per domain, live, linking page traffic over 10 and 5+ positions; then link farms out:
# over 150 outgoing links, DR 70+ with traffic under 50, and /tag/, /author/, /page/ addresses. Needs curl and jq.
set -u
target="${1:-}"
[ -n "$target" ] || { echo "usage: AHREFS_API_KEY=... sh ahrefs-clean-links.sh competitor.com" >&2; exit 2; }
case "$target" in -*|.*|*[!A-Za-z0-9.-]*) echo "give a domain, such as competitor.com, without https:// or a path" >&2; exit 2 ;; esac
[ -n "${AHREFS_API_KEY:-}" ] || { echo "set AHREFS_API_KEY to your own key" >&2; exit 2; }
# What a link must have: followed, inside the text, from a page people visit that holds places of its own.
wanted=$(jq -nc '{and: [["traffic","gt",10],["positions","gte",5],["is_content","eq",true],["is_dofollow","eq",true]] | map({field: .[0], is: .[1:]})}') || exit 1
fields="url_from,domain_rating_source,traffic,positions,links_external,anchor,url_to"
answer=$(curl -q -sS --get --proto '=https' -H "Authorization: Bearer $AHREFS_API_KEY" \
  --data-urlencode "where=$wanted" --data-urlencode "select=$fields" --data-urlencode "target=$target" \
  -d mode=subdomains -d history=live -d aggregation=1_per_domain -d limit=200 --data-urlencode "order_by=traffic:desc" \
  "https://api.ahrefs.com/v3/site-explorer/all-backlinks") || exit 1
printf '%s' "$answer" | jq --arg target "$target" '
  def farm: ((.domain_rating_source // 0) >= 70 and (.traffic // 0) < 50) or (.links_external // 0) > 150 or (.url_from | test("/(tag|author|page)/"));
  [.backlinks[]? | select(farm | not)] | {target: $target, count: length, links: .}'
