"""Rebuilds the Megaskin chapter pages on jockles.com.

Run it from the top of the repository:  python3 tools/build-megaskin.py

What it does:
- Wraps each chapter's text (fic/megaskin/text/<slug>.html) in the site page,
  with the chapter number, title and Previous / Next links, and writes
  fic/megaskin/<slug>.html.
- Splits fic/megaskin/megaskin.css into one file per module in
  fic/megaskin/css/, using the ">>>>>>>>>> ... (start)" and
  "<<<<<<<<<< ... (end)" lines in the skin.
- The example profiles live on their own in css/example-profiles.css, not in
  the skin. The pages load it after megaskin.css so the examples show them.
- First takes the extra spaces and line breaks out of megaskin.css and
  css/example-profiles.css (tools/minify_css.py: one rule per line, comments
  kept), so the copies people paste into AO3 stay as short as they can be.
- Rewrites the chapter list on fic/megaskin/index.html, and the word and
  chapter counts there and on fic/index.html.

To add a chapter: write its text in fic/megaskin/text/, add it to CHAPTERS
below, and run this again.
"""
import hashlib, html, os, re, sys
from html.parser import HTMLParser

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import minify_css

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fic", "megaskin")

# (file name, chapter title), in reading order
CHAPTERS = [
    ("getting-started", "Getting Started, Sources and Credits"),
    ("core", "The Core, Themes, and Extras"),
    ("core-css", "The Core CSS"),
    ("building-a-profile", "Building a Profile"),
    ("imessage", "iMessage"),
    ("imessage-css", "iMessage CSS"),
    ("whatsapp", "WhatsApp"),
    ("whatsapp-css", "WhatsApp CSS"),
    ("grindr", "Grindr"),
    ("grindr-css", "Grindr CSS"),
    ("twitter-x", "Twitter/X"),
    ("twitter-x-css", "Twitter/X CSS"),
    ("twitter-classic", "Classic Twitter"),
    ("twitter-classic-css", "Classic Twitter CSS"),
    ("instagram", "Instagram"),
    ("instagram-css", "Instagram CSS"),
    ("instagram-classic", "Classic Instagram"),
    ("instagram-classic-css", "Classic Instagram CSS"),
    ("tumblr", "Tumblr"),
    ("tumblr-css", "Tumblr CSS"),
    ("tumblr-old-style", "Old Style Tumblr Posts"),
    ("tumblr-old-style-css", "Old Style Tumblr Posts CSS"),
    ("email", "Email"),
    ("email-css", "Email CSS"),
    ("discord", "Discord"),
    ("discord-css", "Discord CSS"),
    ("facebook", "Facebook"),
    ("facebook-css", "Facebook CSS"),
    ("facebook-classic", "Classic Facebook"),
    ("facebook-classic-css", "Classic Facebook CSS"),
    ("reddit", "Reddit"),
    ("reddit-css", "Reddit CSS"),
    ("icons", "Icons"),
    ("full-megaskin", "The Full Megaskin"),
]

# chapters whose page is written by hand, not built from text/: the build only keeps
# their chapter number and their previous/next links up to date
HANDWRITTEN = {"building-a-profile"}

# module name in the skin's start/end lines -> file name in css/
CSS_FILES = {
    "CORE": "core.css",
    "CORE 1.1: Instagram": "core-1-1-instagram.css",
    "CORE 1.2: Tumblr": "core-1-2-tumblr.css",
    "CORE 1.3: Facebook": "core-1-3-facebook.css",
    "MODULE: iMessage": "imessage.css",
    "MODULE: WhatsApp": "whatsapp.css",
    "MODULE: Grindr": "grindr.css",
    "MODULE: Twitter/X (posts, replies, DMs)": "twitter-x.css",
    "MODULE: Classic Twitter 2012-15": "twitter-classic-2012.css",
    "MODULE: Classic Twitter 2016-19": "twitter-classic-2016.css",
    "MODULE: Instagram (posts, comments, DMs)": "instagram.css",
    "MODULE: Classic Instagram 2012-16": "instagram-classic-2012.css",
    "MODULE: Classic Instagram 2016-20": "instagram-classic-2016.css",
    "MODULE: Tumblr": "tumblr.css",
    "MODULE: Old Style Tumblr Posts": "tumblr-old-style-posts.css",
    "MODULE: Email window": "email.css",
    "MODULE: Gmail": "gmail.css",
    "MODULE: Hotmail": "hotmail.css",
    "MODULE: Yahoo Mail": "yahoo-mail.css",
    "MODULE: Outlook": "outlook.css",
    "MODULE: Discord": "discord.css",
    "MODULE: Facebook": "facebook.css",
    "MODULE: Classic Facebook": "facebook-classic.css",
    "MODULE: Reddit": "reddit.css",
}

NAV = """<nav>
  <ul>
    <li><a href="../../index.html">Home</a></li>
    <li><a href="../index.html">Fic</a></li>
    <li><a href="../../videos/index.html">Videos</a></li>
    <li><a href="../../blog/index.html">Blog</a></li>
    <li><a href="../../links.html">Links</a></li>
    <li class="menu-drop"><span class="menu-drop-label" tabindex="0">Megaskin</span>
      <ul>
        <li><a href="../../fic/megaskin/index.html">Megaskin (full tutorial)</a></li>
        <li><a href="../../fic/megaskin/start-here.html">Start Here</a></li>
        <li><a href="../../fic/megaskin/fic-builder.html">Fic Builder</a></li>
        <li><a href="../../fic/megaskin/profile-maker.html">Profile Maker</a></li>
        <li><a href="../../fic/megaskin/skin-builder.html">Skin Builder</a></li>
        <li><a href="../../fic/megaskin/translator.html">Add Translations</a></li>
        <li><a href="../../fic/megaskin/feedback.html">Feedback &amp; bugs</a></li>
      </ul>
    </li>
    <li class="menu-drop"><span class="menu-drop-label" tabindex="0">Misc tools</span>
      <ul>
        <li><a href="../../discord/role-colours.html">Discord Role Colours</a></li>
      </ul>
    </li>
    <li><a href="../../about.html">About</a></li>
  </ul>
</nav>"""

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="X-Clacks-Overhead" content="GNU Terry Pratchett">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} | jockles.com</title>
  <link rel="stylesheet" href="../../style.css">
  <script src="../../theme.js"></script>
  <link rel="stylesheet" href="megaskin.css?v={skinver}" id="creator-style">
  <link rel="stylesheet" href="css/example-profiles.css?v={profver}" id="creator-style-profiles">
</head>
<body>
<header>
  <h1><a href="../../index.html">jockles.com</a></h1>
  <p>All the Fannish things I do.</p>
</header>
{nav}
<main>
      <!-- This page is made by tools/build-megaskin.py. Edit the chapter text in text/{slug}.html instead. -->
      <p class="work-title"><a href="index.html">Megaskin</a> by Jockles</p>
      <p class="style-toggle"><button type="button" id="style-toggle">Hide Creator's Style</button></p>
{chapnav}

      <div class="fic">
        <h3 class="chapter-title">Chapter {n}: {ctitle}</h3>
        <div id="workskin">
{text}
        </div>
      </div>

      <p class="kd-box kd-row" data-kudos="Megaskin: {ctitle}" data-kudos-total="Megaskin"></p>

{chapnav}
</main>
<footer>
  Made by hand in HTML &amp; CSS. No trackers, no cookies, no ads. &middot; <a href="../../fic/megaskin/feedback.html">Feedback &amp; bugs</a> &middot; <a href="https://buymeacoffee.com/jockles">Support Me</a>
</footer>
<script>
  // Works like AO3's "Hide Creator's Style" button: switches the work skin off and on.
  (function () {{
    var skin = document.getElementById("creator-style");
    var profiles = document.getElementById("creator-style-profiles");
    var button = document.getElementById("style-toggle");
    function show(off) {{
      skin.disabled = off;
      profiles.disabled = off;
      button.textContent = off ? "Show Creator's Style" : "Hide Creator's Style";
    }}
    try {{ show(localStorage.getItem("hide-creator-style") === "yes"); }} catch (e) {{ show(false); }}
    button.addEventListener("click", function () {{
      var off = !skin.disabled;
      show(off);
      try {{ localStorage.setItem("hide-creator-style", off ? "yes" : "no"); }} catch (e) {{}}
    }});
  }})();
</script>
<script src="kudos.js?v=1"></script>
</body>
</html>
"""


def chapnav(i):
    links = []
    if i > 0:
        links.append('<a href="%s.html">&larr; Previous Chapter</a>' % CHAPTERS[i - 1][0])
    links.append('<a href="index.html">Chapter Index</a>')
    if i < len(CHAPTERS) - 1:
        links.append('<a href="%s.html">Next Chapter &rarr;</a>' % CHAPTERS[i + 1][0])
    return '      <p class="chapter-nav">' + " &middot; ".join(links) + "</p>"


class _Headings(HTMLParser):
    """Finds the tutorial's own h3/h4/h5 headings, skipping ones inside example chats
    (anything with a classed ancestor, e.g. a Discord channel header)."""
    VOID = {"br", "img", "hr", "input", "meta", "link", "wbr", "source"}

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.stack, self.found = [], []

    def handle_starttag(self, tag, attrs):
        if tag in self.VOID:
            return
        if tag in ("h3", "h4", "h5") and not any(c for _, c in self.stack):
            self.found.append((self.getpos(), self.get_starttag_text(), int(tag[1]), dict(attrs).get("id")))
        self.stack.append((tag, dict(attrs).get("class")))

    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        while self.stack and self.stack.pop()[0] != tag:
            pass


def number_headings(text, n):
    """Numbers headings chapter.section.subsection (h3 = n.1, h4 = n.1.1, h5 = n.1.1.1)
    and gives each an id so it can be linked to."""
    has_contents = CONTENTS_MARK in text
    if has_contents:
        text = text.replace(CONTENTS_MARK, '<h3 id="contents">Chapter Contents</h3>\n\n' + CONTENTS_LIST, 1)
    p = _Headings()
    p.feed(text)
    starts = [0]
    for line in text.split("\n"):
        starts.append(starts[-1] + len(line) + 1)
    counts = [0, 0, 0]
    out, last = [], 0
    for (line, col), tagtext, level, hid in p.found:
        if hid == "contents":
            continue  # the contents list isn't numbered: numbering starts after it
        i = level - 3
        counts[i] += 1
        counts[i + 1:] = [0] * (2 - i)
        num = ".".join(str(x) for x in [n] + counts[:i + 1])
        pos = starts[line - 1] + col
        sid = "s" + num.replace(".", "-")
        if hid:
            new = tagtext + '<span id="%s"></span>' % sid
        else:
            new = tagtext[:-1] + ' id="%s">' % sid
        out.append(text[last:pos] + new + num + " ")
        last = pos + len(tagtext)
    out.append(text[last:])
    text = "".join(out)
    if has_contents:
        text = text.replace(CONTENTS_LIST, contents_list(text), 1)
    return text


# Put <!-- contents --> in a chapter's text where its contents list should go (straight
# after the chapter's credits). The build adds a "Chapter Contents" heading there, with
# links to every h3 and h4 heading in the chapter, except the ones inside the credits.
CONTENTS_MARK = "<!-- contents -->"
CONTENTS_LIST = "<!-- contents list -->"


def contents_list(text):
    p = _Headings()
    p.feed(text)
    starts = [0]
    for line in text.split("\n"):
        starts.append(starts[-1] + len(line) + 1)
    items, section = [], ""
    for (line, col), tagtext, level, hid in p.found:
        if level > 4 or hid == "contents":
            continue
        pos = starts[line - 1] + col + len(tagtext)
        inner = text[pos:text.index("</h%d>" % level, pos)]
        m = re.search(r'id="([^"]+)"', inner)
        target = hid or (m and m.group(1)) or ""
        if not hid:
            target = re.search(r'id="([^"]+)"', tagtext).group(1)
        title = re.sub(r"<[^>]+>", "", inner).strip()
        if level == 3:
            section = target
        elif section == "credits":
            continue  # the credits only get one line in the list
        items.append((level, target, title))
    out = ["<ul class=\"contents\">"]
    open_sub = False
    for i, (level, target, title) in enumerate(items):
        link = '<a href="#%s">%s</a>' % (target, title)
        if level == 3:
            if open_sub:
                out.append("    </ul>\n  </li>")
                open_sub = False
            nxt = items[i + 1][0] if i + 1 < len(items) else 3
            if nxt == 4:
                out.append("  <li>%s\n    <ul>" % link)
                open_sub = True
            else:
                out.append("  <li>%s</li>" % link)
        else:
            out.append("      <li>%s</li>" % link)
    if open_sub:
        out.append("    </ul>\n  </li>")
    out.append("</ul>")
    return "\n".join(out)


def heading_ids(text):
    """Maps each numbered heading's title (without its number) to its id."""
    p = _Headings()
    p.feed(text)
    starts = [0]
    for line in text.split("\n"):
        starts.append(starts[-1] + len(line) + 1)
    found = {}
    for (line, col), tagtext, level, hid in p.found:
        pos = starts[line - 1] + col + len(tagtext)
        inner = text[pos:text.index("</h%d>" % level, pos)]
        title = re.sub(r"<[^>]+>", "", inner).strip()
        title = re.sub(r"^[\d.]+ ", "", title)
        target = hid or re.search(r'id="([^"]+)"', tagtext).group(1)
        found.setdefault(title.lower(), []).append(target)
    return found


# To link to a heading in another chapter, write <a href="core.html#heading">Pictures and
# Alt Text</a> - the link's text must be the heading's own title, and the build swaps
# "#heading" for that heading's id. For a heading in the same chapter, leave the file
# name off: <a href="#heading">Read Ticks</a>.
XREF = re.compile(r'<a href="(?:([a-z0-9-]+)\.html)?#heading">(.*?)</a>', re.S)


def link_headings(texts):
    ids = {slug: heading_ids(text) for slug, text in texts.items()}

    def fix(m, here):
        slug, label = m.group(1) or here, m.group(2)
        key = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", label)).strip().lower()
        hits = ids.get(slug, {}).get(key)
        if not hits or len(hits) > 1:
            raise SystemExit("Can't link %r in %s.html (%s)" % (label, slug, "no such heading" if not hits else "more than one"))
        return '<a href="%s.html#%s">%s</a>' % (slug, hits[0], label)

    return {slug: XREF.sub(lambda m, here=slug: fix(m, here), text) for slug, text in texts.items()}


def build_chapters():
    # the ?v= changes whenever the skin does, so browsers fetch the new one straight away
    skin = open(os.path.join(ROOT, "megaskin.css"), "rb").read()
    skinver = hashlib.sha1(skin).hexdigest()[:8]
    prof = open(os.path.join(ROOT, "css", "example-profiles.css"), "rb").read()
    profver = hashlib.sha1(prof).hexdigest()[:8]
    texts = {}
    for i, (slug, ctitle) in enumerate(CHAPTERS):
        if slug in HANDWRITTEN:
            continue
        text = open(os.path.join(ROOT, "text", slug + ".html"), encoding="utf-8").read().strip()
        texts[slug] = number_headings(text, i + 1)
    texts = link_headings(texts)
    for i, (slug, ctitle) in enumerate(CHAPTERS):
        if slug in HANDWRITTEN:
            path = os.path.join(ROOT, slug + ".html")
            page = open(path, encoding="utf-8").read()
            title = html.escape(ctitle, quote=False)
            page = re.sub(r"<title>.*?</title>", "<title>Megaskin, Chapter %d: %s | jockles.com</title>" % (i + 1, title), page, count=1)
            page = re.sub(r'<h2 class="chapter-title">.*?</h2>', '<h2 class="chapter-title">Chapter %d: %s</h2>' % (i + 1, title), page, count=1)
            page = re.sub(r' *<p class="chapter-nav">.*?</p>', lambda m: chapnav(i).replace("      <p", "  <p", 1), page)
            open(path, "w", encoding="utf-8").write(page)
            continue
        page = PAGE.format(title="Megaskin, Chapter %d: %s" % (i + 1, html.escape(ctitle, quote=False)),
                           nav=NAV, slug=slug, chapnav=chapnav(i), n=i + 1,
                           ctitle=html.escape(ctitle, quote=False), text=texts[slug], skinver=skinver, profver=profver)
        open(os.path.join(ROOT, slug + ".html"), "w", encoding="utf-8").write(page)


def build_css():
    skin = open(os.path.join(ROOT, "megaskin.css"), encoding="utf-8").read()
    os.makedirs(os.path.join(ROOT, "css"), exist_ok=True)
    for name, fname in CSS_FILES.items():
        start = "/* >>>>>>>>>> %s (start) >>>>>>>>>> */" % name
        end = "/* <<<<<<<<<< %s (end) <<<<<<<<<< */" % name
        a, b = skin.index(start), skin.index(end) + len(end)
        open(os.path.join(ROOT, "css", fname), "w", encoding="utf-8").write(skin[a:b] + "\n")


def build_index():
    path = os.path.join(ROOT, "index.html")
    page = open(path, encoding="utf-8").read()
    items = "\n".join('          <li><a href="%s.html">%s</a></li>' % (slug, html.escape(t, quote=False))
                      for slug, t in CHAPTERS)
    page = re.sub(r'(<ol class="chapter-index">\n).*?(\n        </ol>)',
                  lambda m: m.group(1) + items + m.group(2), page, flags=re.S)
    page = re.sub(r'<a href="[^"]*">Start reading', '<a href="%s.html">Start reading' % CHAPTERS[0][0], page)
    open(path, "w", encoding="utf-8").write(page)


def word_count():
    """Words in the chapters, not counting code, rounded to the nearest thousand."""
    total = 0
    for slug, _ in CHAPTERS:
        src = slug + ".html" if slug in HANDWRITTEN else os.path.join("text", slug + ".html")
        text = open(os.path.join(ROOT, src), encoding="utf-8").read()
        if slug in HANDWRITTEN:
            text = re.sub(r"<style>.*?</style>", " ", text[text.index('<div id="workskin">'):text.index("</main>")], flags=re.S)
        text = re.sub(r"<pre>.*?</pre>", " ", text, flags=re.S)
        total += len(html.unescape(re.sub(r"<[^>]+>", " ", text)).split())
    return "{:,}".format(round(total, -3))


def update_stats():
    """Keeps the word and chapter counts on the work page and the fic list up to date."""
    words = word_count()
    for path in (os.path.join(ROOT, "index.html"), os.path.join(ROOT, "..", "index.html")):
        page = open(path, encoding="utf-8").read()
        # "ish" because this is our own rough count, not AO3's
        page = re.sub(r"Words: [\d,]+(?:ish)? &middot; Chapters: \d+/\?",
                      "Words: %sish &middot; Chapters: %d/?" % (words, len(CHAPTERS)), page)
        open(path, "w", encoding="utf-8").write(page)


def update_tool_pages():
    """The tool pages (Fic Builder, Profile Maker, Start Here and so on) link the skin by hand.
    Their ?v= is set from the skin's hash here too, so they never keep an old copy."""
    skinver = hashlib.sha1(open(os.path.join(ROOT, "megaskin.css"), "rb").read()).hexdigest()[:8]
    profver = hashlib.sha1(open(os.path.join(ROOT, "css", "example-profiles.css"), "rb").read()).hexdigest()[:8]
    for name in sorted(os.listdir(ROOT)):
        if not name.endswith(".html"):
            continue
        path = os.path.join(ROOT, name)
        page = open(path, encoding="utf-8").read()
        out = re.sub(r'(href="megaskin\.css\?v=)[0-9a-f]+', r"\g<1>" + skinver, page)
        out = re.sub(r'(href="css/example-profiles\.css\?v=)[0-9a-f]+', r"\g<1>" + profver, out)
        if out != page:
            open(path, "w", encoding="utf-8").write(out)


def minify_skin():
    for path in (os.path.join(ROOT, "megaskin.css"), os.path.join(ROOT, "css", "example-profiles.css")):
        src = open(path, encoding="utf-8").read()
        out = minify_css.minify(src)
        if out != src:
            open(path, "w", encoding="utf-8").write(out)


minify_skin()
build_chapters()
update_tool_pages()
build_css()
build_index()
update_stats()
print("Built %d chapters." % len(CHAPTERS))
