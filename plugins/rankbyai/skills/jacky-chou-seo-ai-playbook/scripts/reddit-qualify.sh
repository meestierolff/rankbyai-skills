#!/bin/sh
# The four gates of the operator playbook (9.2) for one Reddit thread, from Reddit's public JSON. Reads, posts nothing.
#   sh reddit-qualify.sh https://www.reddit.com/r/SUB/comments/ID/slug/ [--ranks|--cited]
# Gate 1 is yours to answer: pass --ranks when the thread is in Google's top ten, --cited when an AI answer cites it.
# Needs curl and jq. A reply that passes is written as a draft and posted by you, from your own account.
# Reddit often refuses scripts: then open <thread url>.json and /r/SUB/about/rules.json in a browser, save them, and
# run with THREAD_JSON=thread.json RULES_JSON=rules.json.
set -u
url="${1:-}"; proof="${2:-}"
[ -n "$url" ] || { echo "usage: sh reddit-qualify.sh <thread url> [--ranks|--cited]" >&2; exit 2; }
case "$url" in https://www.reddit.com/r/*|https://old.reddit.com/r/*|https://new.reddit.com/r/*|https://reddit.com/r/*) ;; *) echo "not a Reddit thread: give its address, https://www.reddit.com/r/SUB/comments/ID/slug/" >&2; exit 2 ;; esac
UA="reddit-qualify/1.0 (a reader checking one thread)"
ask() { curl -q -sL --globoff --proto '=https' --proto-redir '=https' -A "$UA" --url "$1"; }
base="${url%%\?*}"; base="${base%/}"
if [ -n "${THREAD_JSON:-}" ]; then thread=$(cat "$THREAD_JSON"); else thread=$(ask "$base.json"); fi
printf '%s' "$thread" | jq -e . > /dev/null 2>&1 || { echo "Reddit sent no JSON for $base.json (it often refuses scripts): save it from a browser and pass THREAD_JSON=file" >&2; exit 1; }
sub=$(printf '%s' "$thread" | jq -r '.[0].data.children[0].data.subreddit // empty')
[ -n "$sub" ] || { echo "no thread data at $base.json" >&2; exit 1; }
case "$sub" in *[!A-Za-z0-9_-]*) echo "the thread names no usable subreddit" >&2; exit 1 ;; esac
if [ -n "${RULES_JSON:-}" ]; then rules=$(cat "$RULES_JSON"); else rules=$(ask "https://www.reddit.com/r/$sub/about/rules.json"); fi
printf '%s' "$rules" | jq -e . > /dev/null 2>&1 || { echo "no rules JSON for r/$sub: save it from a browser and pass RULES_JSON=file" >&2; rules='{}'; }
printf '%s' "$thread" | jq '.[0].data.children[0].data | {title, subreddit, archived, locked, score, num_comments}'
pass=0
g() { if [ "$2" = yes ]; then echo "PASS gate $1: $3"; pass=$((pass + 1)); else echo "FAIL gate $1: $3"; fi; }
case "$proof" in --ranks|--cited) g 1 yes "you say it ${proof#--}" ;; *) g 1 no "say --ranks or --cited once you checked" ;; esac
open=$(printf '%s' "$thread" | jq -r '.[0].data.children[0].data | if (.archived or .locked) then "no" else "yes" end')
g 2 "$open" "not archived and not locked"
banned=$(printf '%s' "$rules" | jq -r '[.rules[]? | ((.short_name // "") + " " + (.description // "")) | ascii_downcase | select(test("no (self[- ]?promo|promotion|advertis|spam|recommend|affiliate|links)"))] | length')
[ "${banned:-0}" -eq 0 ] && g 3 yes "no rule against recommendations found (read them yourself too)" || g 3 no "$banned rule(s) speak against promotion or recommendations"
asks=$(printf '%s' "$thread" | jq -r '.[0].data.children[0].data | ((.title // "") + " " + (.selftext // "")) | ascii_downcase | if test("recommend|suggest|which|what (is|are) the best|looking for|alternative|worth it|vs\\.?|\\?") then "yes" else "no" end')
g 4 "$asks" "the poster asks for a recommendation or a solution"
echo "$pass of 4 gates pass"
[ "$pass" -eq 4 ]
