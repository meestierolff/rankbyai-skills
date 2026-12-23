#!/usr/bin/env python3
"""The 20-point unslop filter of the operator playbook (4.4), as patterns, line by line.

    python3 unslop-check.py post.md [more.md ...]

Prints file:line: the words found, and the line. Code blocks are skipped. Exit code 1 when anything is found.
Reads the files, changes nothing. The patterns are this skill's own list; a hit is a prompt to rewrite, not proof.
"""
import re
import sys

RULES = [
    ("dashes or curly quotes", r"[\u2013\u2014\u2018\u2019\u201c\u201d]"),
    ("not just X, but Y", r"\bnot (?:just|only|merely) [^.]{1,60}?\bbut\b|\bit'?s not [^.,]{1,40}, it'?s\b"),
    ("AI vocabulary", r"\b(?:delve\w*|pivotal|tapestry|landscape|testament|underscor\w*|foster\w*|garner\w*|interplay|intricate|crucial|vibrant|showcas\w*|moreover|furthermore|additionally)\b"),
    ("metaphor nouns", r"\b(?:paradigm|bedrock|substrate|flywheel|north star|nexus|locus)\b"),
    ("fancy verbs", r"\b(?:utili[sz]\w*|leverag\w*|facilitat\w*|commenc\w*|serves as|stands as|boasts|in order to|due to the fact that)\b"),
    ("puffery", r"\b(?:groundbreaking|revolutionary|game-changing|seamless\w*|blazing-fast|world-class|cutting-edge|robust|next-generation)\b"),
    ("unnamed sources", r"\b(?:experts (?:believe|say|agree)|industry reports|studies show|many teams find)\b"),
    ("chatbot leftovers", r"\b(?:in this (?:article|guide|post),? we'?ll|let'?s dive|i hope this helps|as we have seen|in conclusion)\b"),
    ("fast-paced world", r"\bin today'?s (?:fast-paced|digital|ever-changing)\b"),
    ("vague adverbs", r"\b(?:significantly|easily|seamlessly|effortlessly)\b"),
    ("false range", r"\bfrom [a-z]+ to fortune 500\b"),
    ("emoji in a heading", r"^#{1,6} .*[\U0001F300-\U0001FAFF\u2600-\u27BF]"),
]
PATTERNS = [(name, re.compile(rx, re.I)) for name, rx in RULES]


def long_sentence(line: str) -> bool:
    return any(len(s.split()) > 30 for s in re.split(r"(?<=[.!?])\s+", line))


def main(files: list[str]) -> int:
    hits = 0
    for path in files:
        fence = False
        with open(path, encoding="utf-8") as fh:
            for no, line in enumerate(fh, 1):
                if line.lstrip().startswith(("```", "~~~")):
                    fence = not fence
                    continue
                if fence:
                    continue
                found = [name for name, rx in PATTERNS if rx.search(line)]
                if long_sentence(line):
                    found.append("sentence over 30 words")
                if found:
                    hits += 1
                    print(f"{path}:{no}: {', '.join(found)}: {line.strip()[:140]}")
    print(f"{hits} lines with hits")
    return 1 if hits else 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("usage: python3 unslop-check.py post.md [more.md ...]", file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))
