#!/bin/sh
# Checks a redirect map hop by hop (operator playbook 12): every old URL answers one 301 or 308 to its new URL, the
# new URL answers 200, and the map does not send many inner pages to the home page. Reads, changes nothing.
#   sh verify-redirects.sh seo/redirect-map.csv      (columns old_url,new_url; a header line is skipped)
# Also checks the http:// form of every https:// old URL, allowing HTTP_MAX_HOPS hops (default 1).
set -u
MAP="${1:-seo/redirect-map.csv}"; HTTP_MAX_HOPS="${HTTP_MAX_HOPS:-1}"
[ -r "$MAP" ] || { echo "no map at $MAP" >&2; exit 2; }
pass=0; fail=0; home=0; total=0
# -q leaves out ~/.curlrc; only http and https are asked, on the first address and on every redirect.
ask() { curl -q -s --globoff --proto '=http,https' --proto-redir '=http,https' -o /dev/null "$@"; }
one() { # old new max_hops
  case "$1" in http://*|https://*) ;; *) fail=$((fail + 1)); echo "FAIL $1 is not a web address (http:// or https://)"; return ;; esac
  first=$(ask -w '%{http_code} %{redirect_url}' --max-time 15 --url "$1")
  code=${first%% *}; loc=${first#* }
  last=$(ask -L -w '%{num_redirects} %{http_code} %{url_effective}' --max-time 30 --url "$1")
  hops=$(echo "$last" | cut -d' ' -f1); final=$(echo "$last" | cut -d' ' -f2); landed=$(echo "$last" | cut -d' ' -f3)
  case "$code" in 301|308) ok_code=1 ;; *) ok_code=0 ;; esac
  if [ "$ok_code" = 1 ] && [ "$landed" = "$2" ] && [ "$hops" -le "$3" ] && [ "$final" = 200 ] && { [ "$3" != 1 ] || [ "$loc" = "$2" ]; }; then
    pass=$((pass + 1))
  else
    fail=$((fail + 1)); echo "FAIL $1 first=$code hops=$hops final=$final landed=$landed expected=$2"
  fi
}
while IFS=, read -r old new || [ -n "${old:-}" ]; do
  old=$(printf '%s' "$old" | tr -d '\r'); new=$(printf '%s' "$new" | tr -d '\r')
  { [ -z "$old" ] || [ "$old" = old_url ]; } && continue
  total=$((total + 1))
  path=$(printf '%s' "$new" | sed -E 's#^https?://[^/]+##')
  { [ -z "$path" ] || [ "$path" = / ]; } && home=$((home + 1))
  one "$old" "$new" 1
  case "$old" in https://*) one "http://${old#https://}" "$new" "$HTTP_MAX_HOPS" ;; esac
done < "$MAP"
echo "$pass passed, $fail failed; $home of $total old URLs go to the home page"
[ "$total" -gt 0 ] && [ $((home * 10)) -gt "$total" ] && echo "WARN more than one in ten old URLs go to the home page: map them to their own page, or 410"
[ "$fail" -eq 0 ]
