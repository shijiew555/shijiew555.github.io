#!/usr/bin/env python3
"""Rebuild the generated parts of works/index.html and blog/index.html from blog/<slug>/card.md files.

Usage: python3 scripts/cards.py
Only the text between the <!-- cards:... --> and <!-- /cards:... --> markers changes.
Card order is set by WORKS and POSTS below. Cards that are not post-backed (no card.md) are kept by hand outside the markers.
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIELDS = ("title", "date", "summary", "work_title", "work_meta", "work_tags", "work_body", "github", "status")
# Strongest work first.
WORKS = ["awp-odc-earthquake", "pi05-blackwell", "helion-autotuner", "sheaf-diffusion-kernel",
         "distserve", "torch-tpu", "scc24-reproducibility"]
# Blog list order, top first.
POSTS = ["intent-based-ml-systems", "blackwell-gluon", "agents-tpu-vs-gpu", "helion-autotuner",
         "pi05-blackwell", "awp-odc-earthquake", "sheaf-diffusion-kernel", "torch-tpu",
         "distserve", "scc24-reproducibility"]


def parse(path):
    """Return a list of field dicts, one per card block. A new block starts at each `title:` line."""
    blocks, cur, key = [], {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^(\w+): ?(.*)$", line)
        if m and m.group(1) in FIELDS:
            if m.group(1) == "title" and cur:
                blocks.append(cur)
                cur = {}
            key = m.group(1)
            cur[key] = m.group(2).strip()
        elif line.strip() and key:
            cur[key] += " " + line.strip()
    if cur:
        blocks.append(cur)
    return blocks


def text(s):
    # ponytail: card text is plain prose; backticks are dropped, everything else is escaped.
    return html.escape(s.replace("`", ""), quote=False)


def card(slug, c):
    planned = c["status"] == "planned"
    gh, icon, paper = c["github"], "", ""
    if gh != "none":
        if "github.com" in gh:
            icon = f' <a class="gh" href="{gh}" aria-label="GitHub"><svg aria-hidden="true"><use href="#gh"/></svg></a>'
        else:
            paper = f' <a href="{gh}">Paper</a>'
    status = ' <span class="status">Planned</span>' if planned else ""
    tags = "".join(f"<li>{text(t.strip())}</li>" for t in c["work_tags"].split(",")[:7])
    more = "" if planned else f'\n      <a class="more" href="../blog/{slug}/index.html">Read the post</a>'
    return (f'    <article class="card">\n'
            f'      <h3>{text(c["work_title"])}{icon}</h3>\n'
            f'      <p class="meta">{text(c["work_meta"])}{status}</p>\n'
            f'      <p>{text(c["work_body"])}{paper}</p>\n'
            f'      <ul class="tags">{tags}</ul>{more}\n'
            f'    </article>')


def replace(page, name, body):
    p = ROOT / page
    s = p.read_text(encoding="utf-8")
    rx = re.compile(rf"(<!-- cards:{name} -->\n).*?(\s*<!-- /cards:{name} -->)", re.S)
    if not rx.search(s):
        raise SystemExit(f"{page}: missing <!-- cards:{name} --> markers")
    p.write_text(rx.sub(lambda m: m.group(1) + body + m.group(2), s, count=1), encoding="utf-8")


def main():
    cards = {s: parse(ROOT / "blog" / s / "card.md") for s in POSTS}
    for s, blocks in cards.items():
        for c in blocks:
            missing = [f for f in FIELDS if f not in c]
            assert not missing, f"{s}/card.md missing {missing}"
            for k, v in c.items():
                if "<!--" in v:
                    print(f"warning: {s}/card.md {k} has a note; it is left out of the HTML: {v[v.index('<!--'):]}")
                    c[k] = re.sub(r"\s*<!--.*?-->", "", v)
    done, planned = [], []
    for s in WORKS:
        for c in cards[s]:
            (planned if c["status"] == "planned" else done).append(card(s, c))
    replace("works/index.html", "planned", "\n".join(planned))
    replace("works/index.html", "work", "\n".join(done))
    items = []
    for s in POSTS:
        c = cards[s][0]
        items.append(f'    <li><time datetime="{c["date"]}">{c["date"]}</time>'
                     f'<h2><a href="{s}/index.html">{text(c["title"])}</a></h2><p>{text(c["summary"])}</p></li>')
    replace("blog/index.html", "posts", "\n".join(items))
    print("OK")


if __name__ == "__main__":
    main()
