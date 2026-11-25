#!/usr/bin/env python3
"""Check the static site for broken internal links, header/footer drift, em dashes, and missing metadata.

Usage: python3 scripts/check.py [site_root]
Exit code 0 means all checks pass. Exit code 1 means one or more checks failed.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote

SKIP_DIRS = {".git", ".claude", "docs", "reference", "scripts"}
SKIP_FILES = {"CLAUDE.md"}
TEXT_EXT = {".html", ".css", ".js", ".svg", ".md"}
BLOCK_RE = {
    name: re.compile(rf"<!-- {name} -->(.*?)<!-- /{name} -->", re.S)
    for name in ("header", "footer")
}


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.title, self.desc = [], False, False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ("href", "src"):
            if a.get(key):
                self.refs.append(a[key])
        if tag == "title":
            self.title = True
        if tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.desc = True


def site_files(root):
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root)
        if p.is_file() and p.name not in SKIP_FILES and not set(rel.parts[:-1]) & SKIP_DIRS:
            yield p


def normalize_block(text):
    # Pages at different depths use different "../" prefixes; compare with them removed.
    return re.sub(r'(href|src)="(\.\./)*', r'\1="', text).strip() if text else None


def check(root):
    errors = []
    blocks = {"header": {}, "footer": {}}
    for f in site_files(root):
        rel = f.relative_to(root)
        if f.suffix in TEXT_EXT:
            text = f.read_text(encoding="utf-8")
            for n, line in enumerate(text.splitlines(), 1):
                if "—" in line:
                    errors.append(f"{rel}:{n}: em dash")
        if f.suffix != ".html" or rel.parts[0] == "templates":
            continue
        p = Refs()
        p.feed(text)
        if not p.title:
            errors.append(f"{rel}: missing <title>")
        if not p.desc:
            errors.append(f"{rel}: missing <meta name=\"description\">")
        for ref in p.refs:
            u = urlparse(ref)
            if u.scheme or u.netloc or ref.startswith(("#", "mailto:")):
                continue
            target = (f.parent / unquote(u.path)).resolve()
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                errors.append(f"{rel}: broken link {ref}")
        for name, rx in BLOCK_RE.items():
            m = rx.search(text)
            if not m:
                errors.append(f"{rel}: missing <!-- {name} --> block")
            else:
                blocks[name].setdefault(normalize_block(m.group(1)), []).append(str(rel))
    for name, variants in blocks.items():
        if len(variants) > 1:
            groups = "; ".join(", ".join(v) for v in variants.values())
            errors.append(f"{name} differs between page groups: {groups}")
    return errors


def selftest():
    import tempfile

    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        good = '<title>t</title><meta name="description" content="d"><!-- header --><a href="{p}index.html">h</a><!-- /header --><!-- footer -->f<!-- /footer -->'
        (root / "index.html").write_text(good.format(p=""))
        (root / "a").mkdir()
        (root / "a" / "index.html").write_text(good.format(p="../"))
        assert check(root) == [], check(root)
        (root / "a" / "index.html").write_text(good.format(p="../") + '<a href="missing.html">x</a>—')
        errs = check(root)
        assert any("broken link" in e for e in errs) and any("em dash" in e for e in errs), errs


if __name__ == "__main__":
    selftest()
    root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
    errs = check(root)
    print("\n".join(errs) if errs else "OK")
    sys.exit(1 if errs else 0)
