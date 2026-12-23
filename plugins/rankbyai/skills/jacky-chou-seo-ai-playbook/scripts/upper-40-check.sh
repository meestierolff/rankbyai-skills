#!/bin/sh
# Where the first money link sits in each Markdown or MDX post, as a share of its text (operator playbook 3.5).
# PASS when it is in the upper 40%. Front matter is not counted. Reads the files, changes nothing.
#   sh upper-40-check.sh content/blog/*.mdx
# MONEY overrides the money paths (a regular expression on the path after the slash).
[ $# -gt 0 ] || { echo "usage: sh upper-40-check.sh post.md [more.md ...]" >&2; exit 2; }
MONEY="${MONEY:-pricing|prices|plans|prijzen|tarieven|collections|products|use-cases|vs|alternatives|tools|services|diensten}"
fail=0
for f in "$@"; do
  r=$(MONEY="$MONEY" node -e '
    const fs = require("fs")
    const text = fs.readFileSync(process.argv[1], "utf8").replace(/^---\n[\s\S]*?\n---\n/, "")
    const re = new RegExp("(\\]\\(|href=[\"\\x27{`]+)(https?://[^/)\"\\x27]+)?/(" + process.env.MONEY + ")\\b")
    const i = text.search(re)
    if (i < 0) { console.log("NONE"); process.exit(0) }
    const share = Math.round((i / text.length) * 100)
    console.log(share + "% " + (share <= 40 ? "PASS" : "FAIL"))
  ' "$f")
  echo "$r $f"
  case "$r" in *PASS*) ;; *) fail=$((fail + 1)) ;; esac
done
echo "$fail of $# posts without a money link in the upper 40%"
[ "$fail" -eq 0 ]
