#!/usr/bin/env python3
"""Fail if a page quotes a lab number that disagrees with data/stats.json.

Checks "N cases", "N rounds" and "N pages" next to the lab's own words.
A different number is allowed when the same line says why (for example
"first four rounds"), when it belongs to another document listed in
stats.json (the MCP lab), or on a known dated page. Run from the repo root:

    python3 scripts/check-numbers.py
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
S = json.loads((ROOT / "data" / "stats.json").read_text())
lab, book, mcp = S["ai_governance_lab"], S["who_approved_that_book"], S["mcp_lab"]
nhi = S.get("nhi_lab", {"cases": 0, "book_pages": 0})
nhi_all = nhi.get("cases_with_round_18", 0)
ca = S.get("ca_mfa_lab", {})
ca_cases = {ca.get(k) for k in ("cases", "cases_run_on_models", "cases_run1", "cases_run2", "cases_runs_1_and_2", "cases_before_run6", "cases_run_before_run6")} - {None}
legacy = [w.lower() for w in S["legacy_context_words"]]
good_cases = {lab["cases"], lab["cases_rounds_1_to_4"], lab["cases_rounds_5_to_13"], mcp["cases"], mcp["round_one_cases"], mcp["round_one_first_run_cases"], nhi["cases"], nhi_all} | ca_cases
good_pages = {nhi["book_pages"], lab["book_pages"], lab["addendum_pages"], book["pages"], book["print_interior_pages"], mcp["report_pages"]} | ({ca["book_pages"]} if ca.get("book_pages") else set())
cat = S.get("catalogue", {})  # /labs/cases/ and /library/, kept up to date by their build scripts
good_cases |= {cat.get("cases")} - {None}
pam = S.get("pam_lab", {})
good_cases |= {pam.get("cases"), pam.get("catalogue_rows")} - {None}
good_pages |= {pam.get("book_pages")} - {None}
atl = S.get("agent_token_lab", {})
good_pages |= {atl.get("book_pages"), atl.get("record_pages")} - {None}
good_cases |= {atl.get("record_second_run_cases")} - {None}
good_pages |= {cat.get("library_pages")} - {None}
good_rounds = {lab["rounds"]}
SKIP_DIRS = {".git", "node_modules", "worker", "_posts"}
# Dated or recorded text that is true as written: a video transcript and the correction log.
SKIP_FILES = {"ai-governance-lab/story/index.html", "ai-governance-lab/what-i-got-wrong/index.html"}
bad = []
for p in ROOT.rglob("*"):
    if not p.is_file() or p.suffix not in {".html", ".md", ".txt"}:
        continue
    rel = p.relative_to(ROOT).as_posix()
    if set(p.relative_to(ROOT).parts) & SKIP_DIRS or rel in SKIP_FILES:
        continue
    for n, line in enumerate(p.read_text(errors="ignore").splitlines(), 1):
        low = line.lower()
        if any(w in low for w in legacy):
            continue
        for m in re.finditer(r"(?<![\w-])(\d{1,3})(?:\s|&nbsp;|-)+(cases?|rounds?|pages?)\b(?!-)", line):
            num, kind = int(m.group(1)), m.group(2).rstrip("s") + "s"
            ok = {"cases": good_cases, "rounds": good_rounds, "pages": good_pages}[kind]
            if kind == "cases" and num < 40:
                continue          # small counts such as "12 cases" in one round
            if kind == "rounds" and num <= 12:
                continue          # "rounds 5 to 13" style ranges, "two rounds"
            if kind == "pages" and num < 40:
                continue          # "21 pages", "15-page" and similar other documents
            if num not in ok:
                bad.append(f"{rel}:{n}: '{m.group(0)}' is not in data/stats.json")
# The sign-in lab's totals before Run 6 (117 cases, 114 run) may only appear next to
# words that mark them as history. A bare 117 or 114 on a lab page is a stale total.
import glob as _glob
from html.parser import HTMLParser as _HTMLParser

class _Text(_HTMLParser):
    """Collect the text a visitor reads, leaving out script and style blocks."""
    def __init__(self):
        super().__init__(); self.skip = 0; self.out = []
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.skip += 1
    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip: self.skip -= 1
    def handle_data(self, data):
        if not self.skip: self.out.append(data)

def _visible_text(markup):
    p = _Text(); p.feed(markup); return " ".join(p.out)

for rel in sorted(_glob.glob("ca-mfa-lab/**/index.html", recursive=True)):
    txt = _visible_text(open(rel, encoding="utf-8").read())
    for m in re.finditer(r"\b(117|114)\b", txt):
        near = txt[max(0, m.start() - 160): m.end() + 160].lower()
        if not any(w in near for w in ("before run 6", "at that point", "earlier", "then had", "v1.4", "v1.5", "v1.6")):
            bad.append(f"{rel}: '{m.group(0)}' looks like the old total; the lab has 130 cases and 124 run")

# Case-study counts, in digits or words ("twenty case studies"), must match stats.json.
# 22 = the 21 pages under /case-studies/ plus the exam study listed with them.
WORDS = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen "
                                    "fourteen fifteen sixteen seventeen eighteen nineteen".split())}
for i, t in enumerate("twenty thirty forty".split()):
    WORDS[t] = 20 + 10 * i
    for j, u in enumerate("one two three four five six seven eight nine".split(), 1):
        WORDS[f"{t}-{u}"] = WORDS[f"{t} {u}"] = 20 + 10 * i + j
cs = S.get("case_studies")
NUM = r"\d{1,2}|(?:twenty|thirty|forty)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|" + "|".join(sorted(WORDS, key=len, reverse=True))
for p in ROOT.rglob("*"):
    if not cs or not p.is_file() or p.suffix not in {".html", ".md", ".txt", ".js", ".json"}:
        continue
    rel = p.relative_to(ROOT).as_posix()
    if set(p.relative_to(ROOT).parts) & (SKIP_DIRS | {"agent-skills", "data"}) or rel in SKIP_FILES:
        continue
    for n, line in enumerate(p.read_text(errors="ignore").splitlines(), 1):
        if any(w in line.lower() for w in legacy):
            continue
        for m in re.finditer(rf"(?<![\w-])({NUM})\s+(?:privacy-safe\s+|public-safe\s+)?case studies\b", line, re.I):
            w = m.group(1).lower()
            num = int(w) if w.isdigit() else WORDS.get(w)
            if num is not None and num >= 10 and num != cs:
                bad.append(f"{rel}:{n}: '{m.group(0)}' but data/stats.json says {cs} case studies")

for b in bad:
    print(b)
print(len(bad), "number mismatches")
sys.exit(1 if bad else 0)
