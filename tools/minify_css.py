"""Whitespace-only minify for the Megaskin CSS that people copy (17-12-2026).

Same rules as the AO3 build's minify_css: one rule per line, no spaces around
{ } : ; , > + ~, selector descendant spaces kept, strings, url() and :has() left
as they are. Unlike the AO3 build, every comment stays, on its own line, so the
site copy keeps its notes. Inside a comment only trailing spaces and blank lines
go. Running it again on its own output changes nothing.

    python3 tools/minify_css.py file.css [...]   (rewrites the files in place)
"""
import sys


def _string_end(text, i):
    q, j, n = text[i], i + 1, len(text)
    while j < n and text[j] != q:
        j += 2 if text[j] == "\\" else 1
    return j + 1


def _squash(text, tight):
    """Collapse whitespace outside strings and url(); drop it next to any char in tight."""
    out, i, n = [], 0, len(text)
    while i < n:
        c = text[i]
        if c in "\"'":
            j = _string_end(text, i)
            out.append(text[i:j]); i = j; continue
        if text.startswith("url(", i):
            j = text.index(")", i)
            out.append(text[i:j + 1]); i = j + 1; continue
        if c.isspace():
            j = i
            while j < n and text[j].isspace():
                j += 1
            prev = out[-1][-1:] if out else ""
            nxt = text[j:j + 1]
            if prev and nxt and prev not in tight and nxt not in tight:
                out.append(" ")
            i = j; continue
        out.append(c); i += 1
    return "".join(out)


def _comment(c):
    lines = [l.rstrip() for l in c.split("\n")]
    return "\n".join(l for l in lines if l.strip())


def _body(body):
    """Declarations joined with ;, comments kept in place."""
    parts, buf, i, n, depth = [], [], 0, len(body), 0

    def flush():
        piece = "".join(buf).strip()
        buf.clear()
        if piece:
            k = piece.index(":")
            parts.append(piece[:k].strip() + ":" + _squash(piece[k + 1:].strip(), ","))
    while i < n:
        c = body[i]
        if body.startswith("/*", i):
            j = body.index("*/", i) + 2
            flush(); parts.append(("c", _comment(body[i:j]))); i = j; continue
        if c in "\"'":
            j = _string_end(body, i)
            buf.append(body[i:j]); i = j; continue
        if c in "([":
            depth += 1
        elif c in ")]":
            depth -= 1
        if c == ";" and depth == 0:
            flush(); i += 1; continue
        buf.append(c); i += 1
    flush()
    out = ""
    for k, p in enumerate(parts):
        if k and not isinstance(parts[k - 1], tuple):
            out += ";"
        out += p[1] if isinstance(p, tuple) else p
    return out


def minify(css):
    out, buf, i, n = [], [], 0, len(css)
    while i < n:
        c = css[i]
        if css.startswith("/*", i):
            if "".join(buf).strip():
                raise ValueError("comment inside a selector: %r" % "".join(buf)[-80:])
            buf = []
            j = css.index("*/", i) + 2
            out.append(_comment(css[i:j])); i = j; continue
        if c in "\"'":
            j = _string_end(css, i)
            buf.append(css[i:j]); i = j; continue
        if c == "{":
            depth, j = 1, i + 1
            while depth:
                d = css[j]
                if d in "\"'":
                    j = _string_end(css, j); continue
                if css.startswith("/*", j):
                    j = css.index("*/", j) + 2; continue
                depth += {"{": 1, "}": -1}.get(d, 0); j += 1
            prelude = "".join(buf).strip(); buf = []
            if prelude.startswith("@"):
                raise ValueError("@-rules aren't handled: %r" % prelude[:60])
            out.append(_squash(prelude, ",>+~") + "{" + _body(css[i + 1:j - 1]) + "}")
            i = j; continue
        buf.append(c); i += 1
    if "".join(buf).strip():
        raise ValueError("stray CSS after the last rule: %r" % "".join(buf)[:80])
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    for path in sys.argv[1:]:
        src = open(path, encoding="utf-8").read()
        open(path, "w", encoding="utf-8").write(minify(src))
