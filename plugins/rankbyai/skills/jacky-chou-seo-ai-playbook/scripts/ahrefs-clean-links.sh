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
curl -q -sS --get --proto '=https' "https://api.ahrefs.com/v3/site-explorer/all-backlinks" \
  -H "Authorization: Bearer $AHREFS_API_KEY" \
  --data-urlencode "target=$target" --data-urlencode "mode=subdomains" \
  --data-urlencode "aggregation=1_per_domain" --data-urlencode "history=live" \
  --data-urlencode "select=url_from,url_to,anchor,domain_rating_source,traffic,positions,links_external" \
  --data-urlencode 'where={"and":[{"field":"is_dofollow","is":["eq",true]},{"field":"is_content","is":["eq",true]},{"field":"traffic","is":["gt",10]},{"field":"positions","is":["gte",5]}]}' \
  --data-urlencode "order_by=traffic:desc" --data-urlencode "limit=200" \
| jq --arg target "$target" '{target: $target, links: [.backlinks[]? | select((.links_external // 0) <= 150) | select(((.domain_rating_source // 0) >= 70 and (.traffic // 0) < 50) | not) | select(.url_from | test("/(tag|author|page)/") | not)]} | .count = (.links | length)'
