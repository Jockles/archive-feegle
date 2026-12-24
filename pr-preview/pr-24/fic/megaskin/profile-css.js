// Turns one character's profile details into megaskin profile CSS.
// Shared by the Profile Maker and the Fic Builder, so both always write the same CSS.
//
// MegaskinProfile.css(p) takes:
//   name, slug, pic, piccol, initials (letters in their circle), namecol, handle, email, wanum (a WhatsApp phone number, shown only where the HTML has a wa-no span),
//   apps: { tw: {mode, pic, col, ini, name, handle}, ig: {...}, tb: {...}, gm: {mode, pic, col, ini, name}, dc: {...} }
//     (mode "pic" for a picture, or "circle" for a circle with a colour and initials; empty ini means the profile's own),
//   namecoldark (the name colour in dark mode, or empty for the same as namecol),
//   dccol (a colour, or empty for none), dccoldark (Discord's colour in dark mode, or empty for the same), dctag, dctagemoji and dctagpic (a Discord server tag: 3 or 4 letters, with an emoji or a picture before them), tbsq (true/false),
//   saved: [{owner, as, pic, ini, col}] (what they're saved as on someone's phone, with an optional picture, or initials and a circle colour), accounts: [{acc, app, pic, name, handle, sq, namecol, namecoldark, wanum}] (namecol: a WhatsApp or Discord account's own name colour),
//   tbchecks ("", "2", "4", "6", "8", "10" or "12" Tumblr checkmarks; an extra Tumblr's checks is "" for the same, "0" for none, or a number),
//   alts: [{n, mode, pic, col, ini, name, handle, namecol, namecoldark, pre, email, wanum, dccol, dccoldark, dctag, dctagemoji, dctagpic,
//     apps: {tw: {mode, pic, col, ini, name, handle}, ...} (the alt different on one app, like the main apps),
//     ticks: {tw, twc, ig} (true or false, or left out for the same as the main one), tbsq (the same), tbchecks ("" for the same, "0" for none, or a number)}] (generic alts: alt-1, alt-pro and so on, a whole
//     other look that works in any app; an empty box keeps the main one. An older profile's alt-pfp1 is n "1" with pre "alt-pfp"
//     (or "alt-pfp-"), and keeps that class until it's switched to alt-1; pre is left out for the new alt- names),
//   ticks: {tw, twc, ig} (blue ticks on Twitter/X, Classic Twitter and Instagram; an extra account's tick is "yes", "no" or "" for the same as the main one),
//   walls: { wa: {mode, pic, col, g1, g2, grad}, twdm: {...}, igdm: {...} } (their phone's wallpaper in each chat app: mode ""
//     for the app's own, "image" (pic, with col behind it while it loads), "colour" (col) or "gradient" (g1 to g2, or grad as typed)),
//   wallcol and wallpic (older: WhatsApp's wallpaper, a colour and a picture or gradient, read when walls.wa isn't given),
//   (every picture can be a link or a gradient, like linear-gradient(135deg, #f6b26b, #e06666)),
//   only (optional: the app classes in use, so rules for other apps are left out), without (optional: app classes to leave out)
// and returns { css, slug, p, name }.
(function () {
  var APPS = [
    { key: "imsg", label: "iMessage", sel: ["imsg"], nohandle: true },
    { key: "wa", label: "WhatsApp", sel: ["wa"], nohandle: true },
    { key: "gr", label: "Grindr", sel: ["gr"], nohandle: true },
    { key: "tw", label: "Twitter/X", sel: ["tw", "tw-reply", "twdm", "twc12", "twc16"], namesel: ["tw", "tw-reply", "twdm", "twc12", "twc16"] },
    { key: "ig", label: "Instagram", sel: ["ig", "igdm"] },
    { key: "tb", label: "Tumblr", sel: ["tb"] },
    { key: "gm", label: "Email", sel: ["gm", "mail"], nohandle: true },
    { key: "dc", label: "Discord", sel: ["dc"] },
    { key: "fb", label: "Facebook", sel: ["fb", "fb-feed", "fbm"], nohandle: true },
    { key: "rd", label: "Reddit", sel: ["rd", "rd-feed"] }
  ];

  // where a blue tick goes on each app: [app class, the box it's in, name or handle]
  var TICKS = {
    tw: [["tw", "who", "name"], ["tw-reply", "who", "name"], ["twdm", "chat-name", "name"]],
    twc: [["twc12", "who", "name"], ["twc16", "who", "name"]],
    ig: [["ig", "who", "handle"], ["igdm", "chat-name", "handle"]]
  };
  var TICK_ON = "background-image: url(https://images.squidge.org/images/2026/11/15/verified-blue.png); padding-right: 1.3em;";
  var TICK_OFF = "background-image: none; padding-right: 0;";
  // the ticks an extra account on an app can have
  var TICK_APPS = { tw: ["tw", "twc"], ig: ["ig"] };
  // the private padlock: the apps it's on, for Twitter/X and Instagram
  // the icons in front of a Twitter/X account line (the mask is the skin's own, for Parody, Fan and Commentary)
  var LABEL_ICONS = {
    robot: "https://images.squidge.org/images/2026/12/15/tw-label-robot.png",
    flag: "https://images.squidge.org/images/2026/12/15/tw-label-flag.png",
    podium: "https://images.squidge.org/images/2026/12/15/tw-label-podium.png",
    ballot: "https://images.squidge.org/images/2026/12/15/tw-label-ballot.png",
    official: "https://images.squidge.org/images/2026/12/15/tw-label-official.png"
  };
  var LABEL_MASK = "https://images.squidge.org/images/2026/11/17/tw-fan-mask.png";
  var LOCKS = { tw: ["tw", "tw-reply", "twc12", "twc16"], ig: ["ig", "igdm"] };

  // Tumblr checkmarks after the blog's name: how many, the picture with that many, and the room it needs
  var CHECKS = { "2": "2.15em", "4": "3.95em", "6": "5.75em", "8": "7.55em", "10": "9.35em", "12": "11.15em" };
  function checks(n) { return CHECKS[n] ? "background-image: url(https://images.squidge.org/images/2026/11/16/tb-checks-" + n + ".png); padding-right: " + CHECKS[n] + ";" : "background-image: none; padding-right: 0;"; }

  // keep values safe inside CSS
  // a CSS string, kept to plain ASCII: anything else (é, Привет, emoji) is written as a hex escape,
  // like "Rose \1F338\20 Kim". A space right after an escape is written as \20 too, and an escape
  // gets one space after it before ordinary text, so a name never needs two spaces in a row
  // (AO3 could squash them into one)
  function str(v) {
    var out = "", esc = false;
    for (var ch of v.replace(/[\r\n]+/g, " ")) {
      var n = ch.codePointAt(0);
      if (n > 126 || n < 32 || (esc && ch === " ")) { out += "\\" + n.toString(16).toUpperCase(); esc = true; continue; }
      var bit = ch === "\\" ? "\\\\" : ch === '"' ? '\\"' : ch;
      if (esc && bit.charAt(0) !== "\\") out += " "; // ends the escape before ordinary text
      out += bit;
      esc = false;
    }
    return '"' + out + '"';
  }
  // reads a CSS string's escapes back: \1F338 (with its optional space) and \" or \\
  function unstr(v) {
    return v.replace(/\\([0-9a-fA-F]{1,6})[ \t\n]?|\\([\s\S])/g, function (m, hex, c) {
      if (!hex) return c;
      var n = parseInt(hex, 16);
      return n > 0 && n <= 0x10FFFF && (n < 0xD800 || n > 0xDFFF) ? String.fromCodePoint(n) : "\uFFFD";
    });
  }
  function url(v) {
    v = (v || "").trim();
    if (!/^https?:\/\/[^\s"'()<>\\]+$/i.test(v)) return null;
    return "url(" + v + ")";
  }
  // a picture: a link, or a gradient like linear-gradient(135deg, #f6b26b, #e06666)
  function grad(v) {
    v = (v || "").trim();
    if (!/^(repeating-)?(linear|radial|conic)-gradient\([#%.,()\s\w-]+\)$/i.test(v)) return null;
    var n = 0;
    for (var i = 0; i < v.length; i++) { if (v[i] === "(") n++; else if (v[i] === ")" && --n < 0) return null; }
    return n === 0 ? v : null;
  }
  function picture(v) { return url(v) || grad(v); }
  // a generic alt's class: alt- then its name, like alt-1 or alt-pro
  var ALT = "alt-";
  function altName(v) { return String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""); }
  function slugify(v) { return (v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+/, "").replace(/-+$/, ""); }
  // the phone owner's own circle at the top of a timeline sits in the feed box, not in a post: pictures and initials go there too
  var FEEDS = { tw: "tw-feed", twc16: "twc16-feed", ig: "ig-feed" };
  function feeds(classes, tail) {
    if (!/^\.pfp(?![a-z0-9-])/.test(tail)) return classes;
    var out = [];
    classes.forEach(function (c) { out.push(c); if (FEEDS[c] && classes.indexOf(FEEDS[c]) < 0) out.push(FEEDS[c]); });
    return out;
  }
  function list(classes, tail) {
    return feeds(classes, tail).map(function (c) { return "#workskin ." + c + " " + tail; }).join(", ");
  }
  function app(key) { return APPS.filter(function (a) { return a.key === key; })[0]; }
  function t(v) { return (v || "").trim(); }
  // black or white text for a #rrggbb colour: the one with more contrast (WCAG)
  function ink(col) {
    var m = /^#?([0-9a-f]{6})$/i.exec(t(col)); if (!m) return "#ffffff";
    var l = [0, 2, 4].map(function (i) { var v = parseInt(m[1].substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var L = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "#000000" : "#ffffff";
  }
  function h(v) { return t(v).replace(/^@/, ""); }
  // Reddit user flairs, one for each subreddit word: #workskin .flair-hockey .flair.pfp-luca::after.
  // A background colour gets black or white text to match, unless a text colour is picked
  function flairs(fl, k, use) {
    var out = [], done = [];
    if (!use("rd")) return out;
    (fl || []).forEach(function (f) {
      var sub = slugify(f.sub), tx = t(f.text), bg = t(f.bg), fg = t(f.fg);
      if (!sub || !tx || done.indexOf(sub) >= 0) return;
      done.push(sub);
      var b = "content: " + str(tx) + ";";
      if (hex(bg)) b += " background-color: " + bg + "; color: " + (hex(fg) ? fg : ink(bg)) + ";";
      else if (hex(fg)) b += " color: " + fg + ";";
      out.push("#workskin .flair-" + sub + " .label" + k + "::after { " + b + " }");
    });
    return out;
  }
  // the first letters of a name's first two words, like HP
  // the first letter of the first two words that start with a letter or number, so emoji and symbols are skipped
  function initialsOf(v) { return t(v).split(/\s+/).filter(function (w) { return /^[\p{L}\p{N}]/u.test(w); }).slice(0, 2).map(function (w) { return String.fromCodePoint(w.codePointAt(0)); }).join("").toUpperCase(); }

  // the chat apps that can have a phone wallpaper
  var WALLS = ["imsg", "wa", "twdm", "igdm"];
  function hex(v) { return /^#[0-9a-f]{6}$/i.test(t(v)); }
  function wallOf(d, k) {
    var w = (d.walls || {})[k];
    if (w) return w;
    if (k !== "wa") return null;
    // older profiles: one WhatsApp wallpaper, a colour and a picture or gradient
    var g = grad(d.wallpic);
    if (g) return { mode: "gradient", grad: g };
    if (url(d.wallpic)) return { mode: "image", pic: d.wallpic, col: d.wallcol || d.wallcolDefault || "" };
    if (d.wallcol) return { mode: "colour", col: d.wallcol };
    return null;
  }
  // a gradient from two colours, top to bottom, unless one was typed out
  function wallGrad(w) { return grad(w.grad) || (hex(w.g1) && hex(w.g2) ? "linear-gradient(" + t(w.g1) + ", " + t(w.g2) + ")" : null); }
  function wallRule(w, k) {
    if (!w) return "";
    var u = url(w.pic);
    if (w.mode === "image" && u) return "background-color: " + (hex(w.col) ? t(w.col) : k === "wa" ? "#dfeaf6" : "#1c1c1c") + "; background-image: " + u + "; background-size: cover; background-position: center;";
    if (w.mode === "colour" && hex(w.col)) return "background: " + t(w.col) + ";";
    if (w.mode === "gradient" && wallGrad(w)) return "background: " + wallGrad(w) + ";";
    return "";
  }
  // a wallpaper rule read back: which kind it is, and its values
  function wallBack(body) {
    var b = (body.match(/background:\s*([^;]+)/) || [])[1] || "", u = (body.match(/background-image:\s*url\(([^)]+)\)/) || [])[1];
    if (u) return { mode: "image", pic: u.trim(), col: (body.match(/background-color:\s*([^;]+)/) || [])[1] || "" };
    b = b.trim();
    if (grad(b)) {
      var two = b.match(/^linear-gradient\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)$/i), cols = b.match(/#[0-9a-f]{6}/gi) || [];
      return two ? { mode: "gradient", g1: two[1], g2: two[2], grad: "" } : { mode: "gradient", g1: cols[0] || "", g2: cols[1] || cols[0] || "", grad: b };
    }
    if (hex(b)) return { mode: "colour", col: b };
    return null;
  }

  // on a wallpaper in iMessage, Twitter/X or Instagram DMs, the small grey words between messages get a see-through
  // fill so they can be read on any colour or picture (the skin itself shapes them as chips on every background;
  // WhatsApp's are on chips already)
  function chips(k, c) {
    var on = "#workskin div.mob." + k + "." + c + " ", dk = "#workskin div.mob." + k + ".theme-dark." + c + " ";
    var sel = function (pre, l) { return l.map(function (x) { return pre + x; }).join(", "); };
    // iMessage: the names over group messages and the "replied" line too, and the outlined quote over a reply is filled in
    if (k === "imsg") {
      var iw = [".mob-sys", ".who", ".status", ".edited", ".imsg-edited-in", ".reply"];
      return [sel(on, iw) + " { background-color: rgba(255, 255, 255, 0.85); }",
        on + "p.quote { background-color: rgba(255, 255, 255, 0.85); color: #6c6c70; }",
        sel(dk, iw) + " { background-color: rgba(0, 0, 0, 0.65); color: #e7e9ea; }",
        dk + "p.quote { background-color: rgba(0, 0, 0, 0.65); color: #aeaeb2; }"];
    }
    var ig = k === "igdm", words = [".mob-sys", ".edited", ".status", "p.who"].concat(ig ? [".igdm-shared", ".reply"] : [".reply"]);
    var L = [sel(on, words) + " { background-color: rgba(255, 255, 255, 0.85); opacity: 1; }",
      sel(dk, words) + " { background-color: rgba(0, 0, 0, 0.65); color: #e7e9ea; }"];
    // X DMs: the outlined quote over a reply is filled in too
    if (!ig) L.push(on + "p.quote { background-color: rgba(255, 255, 255, 0.85); color: #536471; }", dk + "p.quote { background-color: rgba(0, 0, 0, 0.65); color: #aeaeb2; }");
    if (!ig) L.push(sel(on, [".footer", ".nav"]) + " { background-color: #ffffff; }", sel(dk, [".footer", ".nav"]) + " { background-color: #000000; }");
    return L;
  }

  // the copied CSS has no spaces it doesn't need: one rule per line, none around { } : ; , > + ~, and no last ;.
  // Strings, url() and comments stay as they are (the same as the Megaskin's own tools/minify_css.py)
  function strEnd(s, i) {
    var q = s.charAt(i), j = i + 1;
    while (j < s.length && s.charAt(j) !== q) j += s.charAt(j) === "\\" ? 2 : 1;
    return j + 1;
  }
  function squash(s, tight) {
    var o = "", i = 0, n = s.length, j;
    while (i < n) {
      var c = s.charAt(i);
      if (c === '"' || c === "'") { j = strEnd(s, i); o += s.slice(i, j); i = j; continue; }
      if (s.substr(i, 4) === "url(") { j = s.indexOf(")", i); if (j < 0) j = n - 1; o += s.slice(i, j + 1); i = j + 1; continue; }
      if (/\s/.test(c)) {
        j = i; while (j < n && /\s/.test(s.charAt(j))) j++;
        var prev = o.slice(-1), nx = s.charAt(j);
        if (prev && nx && tight.indexOf(prev) < 0 && tight.indexOf(nx) < 0) o += " ";
        i = j; continue;
      }
      o += c; i++;
    }
    return o;
  }
  function tidyComment(c) { return c.split("\n").map(function (l) { return l.replace(/\s+$/, ""); }).filter(function (l) { return l.trim(); }).join("\n"); }
  function minBody(b) {
    var parts = [], buf = "", i = 0, n = b.length, depth = 0, j;
    function flush() {
      var pc = buf.trim(); buf = "";
      if (!pc) return;
      var k = pc.indexOf(":"); if (k < 0) throw new Error("no colon");
      parts.push(pc.slice(0, k).trim() + ":" + squash(pc.slice(k + 1).trim(), ","));
    }
    while (i < n) {
      var c = b.charAt(i);
      if (b.substr(i, 2) === "/*") { j = b.indexOf("*/", i) + 2; if (j < 2) throw new Error("open comment"); flush(); parts.push({ c: tidyComment(b.slice(i, j)) }); i = j; continue; }
      if (c === '"' || c === "'") { j = strEnd(b, i); buf += b.slice(i, j); i = j; continue; }
      if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      if (c === ";" && !depth) { flush(); i++; continue; }
      buf += c; i++;
    }
    flush();
    return parts.map(function (x, k) { return (k && typeof parts[k - 1] === "string" ? ";" : "") + (typeof x === "string" ? x : x.c); }).join("");
  }
  function minify(text) {
    var out = [], buf = "", i = 0, n = text.length, j;
    while (i < n) {
      var c = text.charAt(i);
      if (text.substr(i, 2) === "/*") {
        if (buf.trim()) throw new Error("comment inside a selector");
        buf = ""; j = text.indexOf("*/", i) + 2; if (j < 2) throw new Error("open comment");
        out.push(tidyComment(text.slice(i, j))); i = j; continue;
      }
      if (c === '"' || c === "'") { j = strEnd(text, i); buf += text.slice(i, j); i = j; continue; }
      if (c === "{") {
        var depth = 1; j = i + 1;
        while (depth) {
          if (j >= n) throw new Error("open rule");
          var e = text.charAt(j);
          if (e === '"' || e === "'") { j = strEnd(text, j); continue; }
          if (text.substr(j, 2) === "/*") { j = text.indexOf("*/", j) + 2; if (j < 2) throw new Error("open comment"); continue; }
          depth += e === "{" ? 1 : e === "}" ? -1 : 0; j++;
        }
        var pre = buf.trim(); buf = "";
        if (pre.charAt(0) === "@") throw new Error("@ rule");
        out.push(squash(pre, ",>+~") + "{" + minBody(text.slice(i + 1, j - 1)) + "}");
        i = j; continue;
      }
      buf += c; i++;
    }
    if (buf.trim()) throw new Error("stray CSS");
    return out.join("\n");
  }
  // a selector written either way (spaced or not), with spaces around > ~ + as the reading expects
  function canon(sel) { return sel.replace(/\s*([>~+])\s*/g, " $1 ").replace(/\(\s*>\s*/g, "(> ").replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ").trim(); }

  // a WhatsApp-only name colour, over the main one. Its rule starts with the quote, which is how it's told apart
  // from the main colour when it's read back. In dark mode it stays unless it has a dark one, as long as
  // something else would set a dark colour (dark: the main or alt has one)
  function waCol(x, k, dark) {
    var out = [], c = t(x.wacol), cd = t(x.wacoldark);
    if (!hex(c)) return out;
    out.push("#workskin .wa .quote:has(" + k + ") b, #workskin .wa .who" + k + " { color: " + c + "; }", "#workskin .wa .quote:has(" + k + ") { border-left-color: " + c + "; }");
    var dc = hex(cd) ? cd : dark ? c : "";
    if (dc) out.push("#workskin .wa.theme-dark .quote:has(" + k + ") b, #workskin .wa.theme-dark .who" + k + " { color: " + dc + "; }", "#workskin .wa.theme-dark .quote:has(" + k + ") { border-left-color: " + dc + "; }");
    return out;
  }

  function css(d) {
    var name = t(d.name);
    var slug = slugify(d.slug) || "character";
    var p = "pfp-" + slug;
    var apps = d.apps || {};
    var L = [];
    // an app's rules are only written when its class is in use
    function use(c) { return (!d.only || d.only.indexOf(c) >= 0) && (!d.without || d.without.indexOf(c) < 0); }
    function sel(a, names) { return (names ? a.namesel || a.sel : a.sel).filter(use); }
    L.push("/* PROFILE: " + (name || slug).replace(/\*\//g, "") + " */");
    var pic = picture(d.pic);
    // no circle colour (piccol empty) leaves background-color out
    // initials on it in black or white, whichever is easier to read on that colour
    var circle = (d.piccol ? " background-color: " + d.piccol + "; color: " + ink(d.piccol) + ";" : "") + (pic ? " background-image: " + pic + ";" : "");
    if (circle) L.push("#workskin .pfp." + p + " {" + circle + " }");
    // initials in the circle, for when there's no picture
    var ini = t(d.initials);
    if (ini) L.push("#workskin .pfp." + p + "::before { content: " + str(ini) + "; }");
    // apps with the same picture, name or handle share one rule, with one app per line
    function same(get, names, tail, body) {
      var done = [];
      APPS.forEach(function (a) {
        var v = get(a), cls = sel(a, names);
        if (!v || !cls.length || done.indexOf(v) >= 0) return;
        done.push(v);
        var all = [], n = 0;
        APPS.forEach(function (b) { if (get(b) === v && sel(b, names).length) { all = all.concat(sel(b, names)); n++; } });
        L.push((n > 1 ? feeds(all, tail).map(function (c) { return "#workskin ." + c + " " + tail; }).join(",\n") : list(all, tail)) + " { " + body(v) + " }");
      });
    }
    // each app is a picture or a circle: "circle" mode, or (in older profiles) a colour with no picture
    function circ(a) { var x = apps[a.key] || {}; return x.mode === "circle" || (x.mode !== "pic" && !picture(x.pic) && /^#[0-9a-f]{6}$/i.test(t(x.col))); }
    function appPic(a) { return circ(a) ? null : picture((apps[a.key] || {}).pic); }
    same(appPic, false, ".pfp." + p, function (u) { return "background-image: " + u + ";"; });
    // a circle on an app, in its own colour, with its initials in black or white to match (and no main picture over it)
    same(function (a) {
      if (!circ(a)) return "";
      var c = t((apps[a.key] || {}).col); c = /^#[0-9a-f]{6}$/i.test(c) ? c : "";
      return pic || c ? (pic ? "none" : "") + "|" + c : "";
    }, false, ".pfp." + p, function (v) {
      var c = v.split("|")[1];
      return (v.charAt(0) === "n" ? "background-image: none;" + (c ? " " : "") : "") + (c ? "background-color: " + c + "; color: " + ink(c) + ";" : "");
    });
    // initials in an app's circle: typed ones, or the profile's own (from the name, when the main look is a picture)
    function appIni(a) {
      if (!circ(a)) return "";
      var x = apps[a.key] || {}, v = t(x.ini) || ini || (pic ? initialsOf(t(x.name) || name) : "");
      return v === ini ? "" : v;
    }
    same(appIni, false, ".pfp." + p + "::before", function (v) { return "content: " + str(v) + ";"; });
    // the initials don't show over a picture on an app
    if (ini) {
      var hide = [];
      APPS.forEach(function (a) { if (appPic(a)) hide = hide.concat(sel(a)); });
      if (hide.length) L.push(list(hide, ".pfp." + p + "::before") + " { display: none; }");
    }
    if (use("wa") || use("dc")) L.push("#workskin .wa .who." + p + ", #workskin .wa .quote:has(." + p + ") b, #workskin .dc .who." + p + ", #workskin .dc .chat-name." + p + " { color: " + d.namecol + "; }");
    // a WhatsApp reply quoting them: the line down its side in their colour too
    if (use("wa")) L.push("#workskin .wa .quote:has(." + p + ") { border-left-color: " + d.namecol + "; }");
    // a different name colour in dark mode (Discord keeps its own colour, if it has one, unless that has a dark one too)
    if (d.namecoldark && (use("wa") || use("dc"))) {
      L.push("#workskin .wa.theme-dark .who." + p + ", #workskin .wa.theme-dark .quote:has(." + p + ") b" + (d.dccol ? "" : ", #workskin .dc.theme-dark .who." + p + ", #workskin .dc.theme-dark .chat-name." + p) + " { color: " + d.namecoldark + "; }");
      if (use("wa")) L.push("#workskin .wa.theme-dark .quote:has(." + p + ") { border-left-color: " + d.namecoldark + "; }");
    }
    if (d.tbsq && use("tb")) L.push("#workskin .tb .pfp." + p + " { border-radius: 15%; }");
    if (d.dccol && use("dc")) L.push("#workskin .dc .who." + p + ", #workskin .dc .chat-name." + p + " { color: " + d.dccol + "; }");
    if (d.dccol && d.dccoldark && use("dc")) L.push("#workskin .dc.theme-dark .who." + p + ", #workskin .dc.theme-dark .chat-name." + p + " { color: " + d.dccoldark + "; }");
    if (use("wa")) waCol(d, "." + p, !!d.namecoldark).forEach(function (x) { L.push(x); });
    // a server tag: the letters, with an emoji before them, or a picture (which needs room on the left)
    var tagpic = url(d.dctagpic), tag = t(d.dctag), tagtext = t((tagpic ? "" : t(d.dctagemoji) + " ") + tag);
    if ((tag || tagpic) && use("dc")) {
      if (tagtext) L.push("#workskin .dc .dc-tag." + p + "::before { content: " + str(tagtext) + "; }");
      if (tagpic) L.push("#workskin .dc .dc-tag." + p + " { background-image: " + tagpic + "; padding-left: 1.125rem; }");
    }
    if (name) L.push("#workskin .name." + p + "::before { content: " + str(name) + "; }");
    same(function (a) { return t((apps[a.key] || {}).name); }, true, ".name." + p + "::before", function (n) { return "content: " + str(n) + ";"; });
    var hd = h(d.handle);
    if (hd) L.push("#workskin .handle." + p + "::after { content: " + str(hd) + "; }");
    same(function (a) { return a.nohandle ? "" : h((apps[a.key] || {}).handle); }, true, ".handle." + p + "::after", function (hh) { return "content: " + str(hh) + ";"; });
    // blue ticks: after the name on Twitter/X, after the handle on Instagram
    var ticks = d.ticks || {};
    function tickSel(g, k) {
      return TICKS[g].filter(function (x) { return use(x[0]); }).map(function (x) { return "#workskin ." + x[0] + " ." + x[1] + " ." + x[2] + k + "::after"; });
    }
    var on = [];
    ["tw", "twc", "ig"].forEach(function (g) { if (ticks[g]) on = on.concat(tickSel(g, "." + p)); });
    if (on.length) L.push(on.join(", ") + " { " + TICK_ON + " }");
    if (CHECKS[d.tbchecks] && use("tb")) L.push("#workskin .tb .handle." + p + "::after { " + checks(d.tbchecks) + " }");
    flairs(d.flairs, "." + p, use).forEach(function (x) { L.push(x); });
    // a private account's padlock on Twitter/X and Instagram, and the "Fan account" line under a Twitter/X name
    var locks = d.lock || {};
    // the padlock needs no HTML of its own: it goes before the time after a Twitter/X handle, and after an Instagram name
    function lockSel(g, k) {
      if (g === "tw") return use("tw") ? ["#workskin .tw-handle:has(> .handle" + k + ") ~ .time::before"] : [];
      return (use("ig") ? ["#workskin .ig .who:has(> .handle" + k + ")::after"] : []).concat(use("igdm") ? ["#workskin .igdm .chat-name:has(> .handle" + k + ")::after"] : []);
    }
    var lon = [];
    ["tw", "ig"].forEach(function (g) { if (locks[g]) lon = lon.concat(lockSel(g, "." + p)); });
    if (lon.length) L.push(lon.join(", ") + ' { content: ""; }');
    function labelSel(k) { return "#workskin .tw .label" + k + "::after, #workskin .tw-reply .label" + k + "::after"; }
    // the icon: one of LABEL_ICONS by name, or a picture link
    function labelIcon(ic) { ic = t(ic); return LABEL_ICONS[ic] || (/^https?:\/\//.test(ic) ? ic : ""); }
    function labelBody(v, ic, reset) {
      var u = labelIcon(ic);
      return "content: " + str(t(v)) + ";" + (u ? " background-image: url(" + u + ");" : reset ? " background-image: url(" + LABEL_MASK + ");" : "");
    }
    if (t(d.twlabel) && use("tw")) L.push(labelSel("." + p) + " { " + labelBody(d.twlabel, d.twlabelicon) + " }");
    // an alt or extra account with its own padlock or line, when it's different from the main one
    function lockDiff(want, g, k, out) {
      if (typeof want !== "boolean" || want === !!locks[g]) return;
      var ls = lockSel(g, k); if (ls.length) out.push(ls.join(", ") + " { content: " + (want ? '""' : "none") + "; }");
    }
    function labelDiff(v, ic, k, out) {
      if (typeof v !== "string" || !use("tw") || (t(v) === t(d.twlabel) && (!t(v) || labelIcon(ic) === labelIcon(d.twlabelicon)))) return;
      // with the main line's icon showing, a line of its own with the mask puts the mask back
      out.push(labelSel(k) + " { " + (t(v) ? labelBody(v, ic, !!(t(d.twlabel) && labelIcon(d.twlabelicon))) : "content: none;") + " }");
    }
    // generic alts: another look (picture or circle, name, handle, colours) for any app, from where alt-1 or
    // alt-pro is added next to the profile in the HTML. Anything left empty keeps the main look
    // a WhatsApp phone number: it only shows where the HTML asks for it (the wa-no span). On an unsaved message
    // (.unsaved) they show their own WhatsApp name and picture, even on a phone that has them saved as someone else,
    // so those lines are only needed when the profile has someone's phone saving them ("saved as")
    var U = [], waA = app("wa"), wx = apps.wa || {}, waName = t(wx.name) || name;
    var savedAny = (d.saved || []).some(function (s) { return slugify(s.owner); });
    var savedIni = (d.saved || []).some(function (s) { return slugify(s.owner) && !picture(s.pic) && (hex(s.col) || t(s.ini) || (t(s.as) && ini)); });
    var waLook = circ(waA) ? { col: hex(wx.col) ? t(wx.col) : d.piccol, ini: t(wx.ini) || ini || initialsOf(waName) }
      : appPic(waA) || pic ? { img: appPic(waA) || pic } : { col: d.piccol, ini: ini };
    function unsaved(k, no, nm, look) {
      if (!t(no) || !use("wa")) return;
      U.push("#workskin .wa-no" + k + "::after { content: " + str(t(no)) + "; }");
      if (!savedAny) return;
      var on = "#workskin .wa .unsaved ";
      if (nm) U.push(on + ".name" + k + "::before { content: " + str(nm) + "; }");
      if (look.img) U.push(on + ".pfp" + k + " { background-image: " + look.img + "; }");
      else if (look.col) U.push(on + ".pfp" + k + " { background-image: none; background-color: " + look.col + "; color: " + ink(look.col) + "; }");
      if (savedIni) U.push(on + ".pfp" + k + "::before { " + (!look.img && look.ini ? "display: flex; content: " + str(look.ini) : "content: none") + "; }");
    }
    unsaved("." + p, d.wanum, waName, waLook);
    var altPic = false, anyIni = !!ini || APPS.some(function (a) { return !!appIni(a); }), altDone = [];
    (d.alts || []).forEach(function (x) {
      var n = altName(x.n);
      if (!n || altDone.indexOf(n) >= 0) return;
      altDone.push(n);
      // an alt from an older profile keeps its old class (alt-pfp1), so the HTML that uses it still works
      var cls = (x.pre === "alt-pfp" || x.pre === "alt-pfp-" ? x.pre : ALT) + n;
      var k = "." + p + "." + cls, out = [], u = picture(x.pic), col = t(x.col), an = t(x.name), ah = h(x.handle);
      col = /^#[0-9a-f]{6}$/i.test(col) ? col : "";
      var round = x.mode === "circle" || (x.mode !== "pic" && !u && !!(col || t(x.ini)));
      if (!round && u) {
        altPic = true;
        out.push("#workskin .pfp" + k + " { background-image: " + u + "; }");
        if (anyIni) out.push("#workskin .pfp" + k + "::before { display: none; }");
      } else if (round) {
        out.push("#workskin .pfp" + k + " { background-image: none;" + (col ? " background-color: " + col + "; color: " + ink(col) + ";" : "") + " }");
        var ai = t(x.ini) || initialsOf(an) || ini || initialsOf(name);
        if (ai) out.push("#workskin .pfp" + k + "::before { display: flex; content: " + str(ai) + "; }");
      }
      if (an) out.push("#workskin .name" + k + "::before { content: " + str(an) + "; }");
      if (ah) out.push("#workskin .handle" + k + "::after { content: " + str(ah) + "; }");
      [["", t(x.namecol)], [".theme-dark", t(x.namecoldark)]].forEach(function (c) {
        if (!/^#[0-9a-f]{6}$/i.test(c[1])) return;
        var w = [], th = c[0];
        if (use("wa")) w.push("#workskin .wa" + th + " .who" + k, "#workskin .wa" + th + " .quote:has(" + k + ") b");
        if (use("dc")) w.push("#workskin .dc" + th + " .who" + k, "#workskin .dc" + th + " .chat-name" + k);
        if (w.length) out.push(w.join(", ") + " { color: " + c[1] + "; }");
        if (use("wa")) out.push("#workskin .wa" + th + " .quote:has(" + k + ") { border-left-color: " + c[1] + "; }");
      });
      // everything else the main profile has: an email address, a Discord colour and server tag, blue ticks,
      // a rounded square and checkmarks on Tumblr. Empty (or the same as the main one) keeps the main one
      var ae = t(x.email);
      if (ae) out.push("#workskin .email" + k + "::after { content: " + str(ae) + "; }");
      var adc = t(x.dccol), adcd = t(x.dccoldark);
      if (/^#[0-9a-f]{6}$/i.test(adc) && use("dc")) {
        out.push("#workskin .dc .who" + k + ", #workskin .dc .chat-name" + k + " { color: " + adc + "; }");
        if (/^#[0-9a-f]{6}$/i.test(adcd)) out.push("#workskin .dc.theme-dark .who" + k + ", #workskin .dc.theme-dark .chat-name" + k + " { color: " + adcd + "; }");
      }
      if (use("wa")) waCol(x, k, !!(t(x.namecoldark) || d.namecoldark)).forEach(function (y) { out.push(y); });
      var atp = url(x.dctagpic), atg = t(x.dctag);
      if ((atg || atp) && use("dc")) {
        out.push("#workskin .dc .dc-tag" + k + "::before { content: " + str(t((atp ? "" : t(x.dctagemoji) + " ") + atg)) + "; }");
        if (atp) out.push("#workskin .dc .dc-tag" + k + " { background-image: " + atp + "; padding-left: 1.125rem; }");
        else if (url(d.dctagpic)) out.push("#workskin .dc .dc-tag" + k + " { background-image: none; padding-left: 0.25rem; }");
      }
      var aon = [], aoff = [];
      ["tw", "twc", "ig"].forEach(function (g) {
        var v = (x.ticks || {})[g];
        if (typeof v !== "boolean" || v === !!ticks[g]) return;
        (v ? aon : aoff).push.apply(v ? aon : aoff, tickSel(g, k));
      });
      if (aon.length) out.push(aon.join(", ") + " { " + TICK_ON + " }");
      if (aoff.length) out.push(aoff.join(", ") + " { " + TICK_OFF + " }");
      if (typeof x.tbsq === "boolean" && x.tbsq !== !!d.tbsq && use("tb")) out.push("#workskin .tb .pfp" + k + " { border-radius: " + (x.tbsq ? "15%" : "50%") + "; }");
      var ack = x.tbchecks;
      if (ack != null && ack !== "" && (CHECKS[ack] || ack === "0") && ack !== (CHECKS[d.tbchecks] ? d.tbchecks : "0") && use("tb")) out.push("#workskin .tb .handle" + k + "::after { " + checks(ack) + " }");
      flairs(x.flairs, k, use).forEach(function (y) { out.push(y); });
      ["tw", "ig"].forEach(function (g) { lockDiff((x.lock || {})[g], g, k, out); });
      labelDiff(x.twlabel, x.twlabelicon, k, out);
      // different on one app, for this alt: a picture or circle, name or handle on that app only.
      // Apps with the same one share a rule
      var xa = x.apps || {};
      function per(get, names, tail) {
        var done = [];
        APPS.forEach(function (a) {
          var v = get(a, xa[a.key] || {});
          if (!v || done.indexOf(v) >= 0 || !sel(a, names).length) return;
          done.push(v);
          var all = [];
          APPS.forEach(function (b) { if (get(b, xa[b.key] || {}) === v) all = all.concat(sel(b, names)); });
          out.push(list(all, tail) + " { " + v + " }");
        });
      }
      per(function (a, y) { return y.mode !== "circle" && picture(y.pic) ? "background-image: " + picture(y.pic) + ";" : ""; }, false, ".pfp" + k);
      per(function (a, y) { return y.mode !== "circle" && picture(y.pic) && (anyIni || round) ? "display: none;" : ""; }, false, ".pfp" + k + "::before");
      per(function (a, y) {
        if (y.mode !== "circle") return "";
        var c = t(y.col); c = /^#[0-9a-f]{6}$/i.test(c) ? c : "";
        return "background-image: none;" + (c ? " background-color: " + c + "; color: " + ink(c) + ";" : "");
      }, false, ".pfp" + k);
      per(function (a, y) {
        if (y.mode !== "circle") return "";
        var v = t(y.ini) || t(x.ini) || initialsOf(t(y.name) || an) || ini || initialsOf(name);
        return v ? "display: flex; content: " + str(v) + ";" : "";
      }, false, ".pfp" + k + "::before");
      per(function (a, y) { return t(y.name) ? "content: " + str(t(y.name)) + ";" : ""; }, true, ".name" + k + "::before");
      per(function (a, y) { return !a.nohandle && h(y.handle) ? "content: " + str(h(y.handle)) + ";" : ""; }, true, ".handle" + k + "::after");
      // its own WhatsApp number, with its WhatsApp name and picture for unsaved messages
      var aw = (x.apps || {}).wa || {}, awu = aw.mode !== "circle" && picture(aw.pic);
      unsaved(k, x.wanum, t(aw.name) || an || waName, awu ? { img: awu } : aw.mode === "circle" ? { col: hex(aw.col) ? t(aw.col) : col || d.piccol, ini: t(aw.ini) || t(x.ini) || initialsOf(t(aw.name) || an) || ini }
        : round ? { col: col || d.piccol, ini: t(x.ini) || initialsOf(an) || ini || initialsOf(name) } : u ? { img: u } : waLook);
      if (!out.length) return;
      L.push("/* " + (name || slug).replace(/\*\//g, "") + "'s generic alt: " + cls + " */");
      L.push.apply(L, out);
    });
    // on someone's phone (after the alts, so it still shows with one): the name they're saved as, and a picture, or a plain circle with its own colour and initials
    (d.saved || []).forEach(function (s) {
      var o = slugify(s.owner), as = t(s.as), u = picture(s.pic), col = t(s.col), si = t(s.ini);
      if (!o) return;
      var on = "#workskin .pov-" + o + " .pfp." + p;
      if (as) L.push("#workskin .pov-" + o + " .name." + p + "::before { content: " + str(as) + "; }");
      if (u) {
        L.push(on + " { background-image: " + u + "; }");
        if (ini) L.push(on + "::before { display: none; }");
        return;
      }
      if (/^#[0-9a-f]{6}$/i.test(col)) L.push(on + " { background-image: none; background-color: " + col + "; color: " + ink(col) + "; }");
      // the initials: typed ones, or the saved name's first letters when the circle shows letters there
      if (!si && as && (ini || col)) si = initialsOf(as);
      // (shown again over an alt's picture, which hides the main initials)
      if (si) L.push(on + "::before { " + (altPic ? "display: flex; " : "") + "content: " + str(si) + "; }");
    });
    var e = t(d.email);
    if (e) L.push("#workskin .email." + p + "::after { content: " + str(e) + "; }");
    // extra accounts: one entry for each app an account is on. Entries with the same acc- name are one account,
    // and apps where it has the same picture, name or handle share one rule
    var accs = [];
    (d.accounts || []).forEach(function (x) {
      var acc = slugify(x.acc), a = app(x.app);
      if (!acc || !a || !sel(a, true).length) return;
      var g = accs.filter(function (y) { return y.acc === "acc-" + acc; })[0];
      if (!g) { g = { acc: "acc-" + acc, list: [] }; accs.push(g); }
      g.list.push({ x: x, a: a });
    });
    accs.forEach(function (g) {
      var acc = g.acc, k = "." + p + "." + acc, out = [];
      // the same value on several apps goes in one rule
      function share(get, tail, body) {
        var done = [];
        g.list.forEach(function (e) {
          var v = get(e);
          if (!v || done.indexOf(v) >= 0) return;
          done.push(v);
          var all = [];
          g.list.forEach(function (f) { if (get(f) === v) all = all.concat(sel(f.a, true)); });
          out.push(list(all, tail) + " { " + body(v) + " }");
        });
      }
      share(function (e) { return picture(e.x.pic); }, ".pfp" + k, function (u) { return "background-image: " + u + ";"; });
      g.list.forEach(function (e) {
        var shape = e.a.key !== "tb" || !use("tb") ? "" : e.x.sq ? "15%" : d.tbsq ? "50%" : "";
        if (shape) out.push("#workskin .tb .pfp" + k + " { border-radius: " + shape + "; }");
      });
      share(function (e) { return t(e.x.name); }, ".name" + k + "::before", function (n) { return "content: " + str(n) + ";"; });
      g.list.forEach(function (e) {
        var x = e.x;
        // a tick on this account when the main one has none, or none when the main one has one
        (TICK_APPS[e.a.key] || []).forEach(function (tg) {
          var want = x.tick === "yes" ? true : x.tick === "no" ? false : !!ticks[tg];
          var ts = tickSel(tg, k);
          if (want !== !!ticks[tg] && ts.length) out.push(ts.join(", ") + " { " + (want ? TICK_ON : TICK_OFF) + " }");
        });
        // Tumblr checkmarks on this blog, when it's different from the main one
        var ck = e.a.key === "tb" && use("tb") && x.checks && (CHECKS[x.checks] || x.checks === "0") && x.checks !== (CHECKS[d.tbchecks] ? d.tbchecks : "0");
        if (ck) out.push("#workskin .tb .handle" + k + "::after { " + checks(x.checks) + " }");
        if (LOCKS[e.a.key]) lockDiff(x.lock === "yes" ? true : x.lock === "no" ? false : undefined, e.a.key, k, out);
        if (e.a.key === "tw") labelDiff(x.twlabel, x.twlabelicon, k, out);
        if (e.a.key === "gm" && h(x.handle)) out.push("#workskin .email" + k + "::after { content: " + str(h(x.handle)) + "; }");
      });
      share(function (e) { return e.a.key === "gm" ? "" : h(e.x.handle); }, ".handle" + k + "::after", function (hh) { return "content: " + str(hh) + ";"; });
      // a WhatsApp or Discord account's own name colour, light and dark, like a generic alt's
      g.list.forEach(function (e) {
        var ak = e.a.key;
        if ((ak !== "wa" && ak !== "dc") || !use(ak)) return;
        [["", t(e.x.namecol)], [".theme-dark", hex(e.x.namecol) ? t(e.x.namecoldark) : ""]].forEach(function (c) {
          if (!hex(c[1])) return;
          var w = "#workskin ." + ak + c[0];
          out.push(w + " .who" + k + ", " + (ak === "wa" ? w + " .quote:has(" + k + ") b" : w + " .chat-name" + k) + " { color: " + c[1] + "; }");
        });
      });
      // a WhatsApp account's own number
      g.list.forEach(function (e) { if (e.a.key === "wa") unsaved(k, e.x.wanum, t(e.x.name) || waName, picture(e.x.pic) ? { img: picture(e.x.pic) } : waLook); });
      if (!out.length) return;
      var labels = g.list.map(function (e) { return e.a.label; });
      var what = g.list.length === 1 && g.list[0].a.key === "gm" ? "email address" : (labels.length > 1 ? labels.slice(0, -1).join(", ") + " and " + labels[labels.length - 1] : labels[0]) + " account";
      L.push("/* " + (name || slug).replace(/\*\//g, "") + "'s extra " + what + ": " + acc + " */");
      L.push.apply(L, out);
    });
    // their phone's wallpaper in iMessage, WhatsApp, Twitter/X DMs and Instagram DMs (a bg- word on a chat still beats it)
    WALLS.forEach(function (k) {
      var w = wallOf(d, k), v = wallRule(w, k);
      if (!v || !use(k)) return;
      L.push("#workskin .mob." + k + ".pov-" + slug + " { " + v + " }");
      if (k !== "wa") L.push.apply(L, chips(k, "pov-" + slug));
    });
    if (U.length) { L.push("/* " + (name || slug).replace(/\*\//g, "") + "'s WhatsApp number" + (savedAny ? ", and their own WhatsApp name and picture when it's unsaved" : "") + " */"); L.push.apply(L, U); }
    // anything written by hand in "Extra additions", as it is, at the end
    var ex = t(d.extra);
    if (ex) { L.push("/* " + (name || slug).replace(/\*\//g, "") + ": extra additions */"); L.push(ex); }
    // without its spaces, unless something typed by hand in Extra additions can't be read that way
    var out = L.join("\n");
    try { out = minify(out); } catch (e) { /* kept as it is */ }
    return { css: out, slug: slug, p: p, name: name || slug };
  }

  // The other way round: read one profile back out of some CSS (the skin, or pasted profiles),
  // so it can be edited. Anything it doesn't recognise is left out.
  function parse(text, slug) {
    text = ownOnly(text, slug);
    var d = { name: "", slug: slug, pic: "", piccol: "#888888", initials: "", namecol: "#666666", handle: "", email: "",
      apps: {}, wanum: "", namecoldark: "", wacol: "", wacoldark: "", dccol: "", dccoldark: "", dctagpic: "", dctag: "", dctagemoji: "", tbsq: false, tbchecks: "", ticks: {}, flairs: [], lock: {}, twlabel: "", twlabelicon: "", alts: [], saved: [], accounts: [], wallcol: "", wallpic: "", walls: {} };
    var me = new RegExp("\\.pfp-" + slug + "(?![a-z0-9-])");
    var wall = new RegExp("\\.mob\\.(imsg|wa|twdm|igdm)\\.pov-" + slug + "(?![a-z0-9-])");
    var appOf = {};
    APPS.forEach(function (a) {
      d.apps[a.key] = {};
      a.sel.concat(a.namesel || []).forEach(function (c) { appOf[c] = a.key; if (FEEDS[c]) appOf[FEEDS[c]] = a.key; });
    });
    function prop(body, name) { var m = body.match(new RegExp("(?:^|;)\\s*" + name + ":\\s*([^;]+)")); return m ? m[1].trim() : ""; }
    function content(body) { var m = body.match(/content:\s*"((?:[^"\\]|\\.)*)"/); return m ? unstr(m[1]) : ""; }
    function link(body) {
      var m = body.match(/background-image:\s*url\(([^)]+)\)/); if (m) return m[1].trim();
      var g = prop(body, "background-image"); return grad(g) || "";
    }
    // one entry for each app an extra account is on
    function account(acc, app) {
      app = app || "ig";
      var x = d.accounts.filter(function (a) { return a.acc === acc && a.app === app; })[0];
      if (!x) { x = { acc: acc, app: app, pic: "", name: "", handle: "", sq: false }; d.accounts.push(x); }
      return x;
    }
    var rules = text.replace(/\/\*[\s\S]*?\*\//g, "").split("}");
    function handle(r) {
      var i = r.indexOf("{"); if (i < 0) return;
      var sel = canon(r.slice(0, i)), body = r.slice(i + 1).trim();
      if (wall.test(sel) && !me.test(sel)) {
        var wk = sel.match(wall)[1], wb = wallBack(body);
        if (wb && !/\s\./.test(sel.replace(/^#workskin\s+/, ""))) d.walls[wk] = wb;
        if (wk === "wa" && wb) {
          // the older way of keeping it, which the Fic Builder still reads
          d.wallpic = wb.mode === "image" ? wb.pic : wb.mode === "gradient" ? wallGrad(wb) : "";
          d.wallcol = wb.mode === "gradient" ? "" : wb.col || "";
        }
        return;
      }
      if (!me.test(sel)) return;
      var sels = sel.split(",").map(function (x) { return x.trim(); });
      var first = sels[0];
      var apps = [];
      sels.forEach(function (x) { var m = x.match(/^#workskin \.([a-z-]+) /); if (m && appOf[m[1]] && apps.indexOf(appOf[m[1]]) < 0) apps.push(appOf[m[1]]); });
      var acc = (first.match(/\.acc-([a-z0-9-]+)/) || [])[1];
      // an alt on an extra account, or a rule with :hover and the like, isn't something the boxes make, so it's kept as it is
      if (acc && /\.alt-[a-z0-9-]+/.test(first)) return;
      if (/(^|[^:]):(?!:|has\()[a-z-]/.test(first)) return;
      // a phone's own rule (pov-) is only a "saved as" line in its plain form; with an app, an alt or an account it's kept as it is
      if (/\.pov-/.test(first) && !/^#workskin \.pov-[a-z0-9-]+ \.(name|pfp)\.pfp-[a-z0-9-]+(::before)?$/.test(first)) return;
      // a generic alt (alt-pro), or an older profile's picture that changes (alt-pfp1, read as alt-1)
      // a Reddit user flair for one subreddit, on the main profile or a generic alt
      if (/\.flair-/.test(first)) {
        var fm = first.match(/^#workskin \.flair-([a-z0-9-]+) \.(?:label|flair)\.pfp-[a-z0-9-]+(\.alt-(pfp-?(?=\d))?([a-z0-9-]+))?::after$/);
        if (!fm || sels.length > 1 || acc || !content(body)) return;
        var fl = { sub: fm[1], text: content(body), bg: prop(body, "background-color"), fg: prop(body, "color") };
        if (!hex(fl.bg)) fl.bg = "";
        if (!hex(fl.fg) || (fl.bg && fl.fg.toLowerCase() === ink(fl.bg))) fl.fg = "";
        var fo = d;
        if (fm[2]) {
          var fn = fm[3] ? fm[4].replace(/^-+/, "") : fm[4];
          fo = d.alts.filter(function (x) { return x.n === fn; })[0];
          if (!fo) { fo = { n: fn, mode: "", pic: "", col: "", ini: "", name: "", handle: "", namecol: "", namecoldark: "" }; if (fm[3]) fo.pre = "alt-" + fm[3]; d.alts.push(fo); }
        }
        fo.flairs = (fo.flairs || []).filter(function (x) { return x.sub !== fl.sub; }).concat([fl]);
        return;
      }
      // a private padlock (Twitter/X, Instagram) or a Twitter/X "Fan account" line, on the profile, an alt or an extra account
      // (the .lock and .tw-account-label forms were only used for a day, before publishing; they're still read)
      if (/\.(lock|tw-account-label|label)\.pfp-|:has\(> \.handle\.pfp-[a-z0-9.-]+\)( ~ \.time::before|::after)$/.test(first)) {
        var P = "\\.pfp-[a-z0-9-]+(?:\\.(alt|acc)-([a-z0-9-]+))?";
        var lres = [
          [new RegExp("^#workskin \\.tw-handle:has\\(> \\.handle" + P + "\\) ~ \\.time::before$"), "lock", "tw"],
          [new RegExp("^#workskin \\.ig \\.who:has\\(> \\.handle" + P + "\\)::after$"), "lock", "ig"],
          [new RegExp("^#workskin \\.igdm \\.chat-name:has\\(> \\.handle" + P + "\\)::after$"), "lock", "ig"],
          [new RegExp("^#workskin \\.(?:tw|tw-reply) \\.label" + P + "::after$"), "label", "tw"],
          [new RegExp("^#workskin (?:\\.(?:tw|tw-reply|ig|igdm) )?\\.tw-account-label" + P + "::after$"), "label", "tw"],
          [new RegExp("^#workskin \\.(?:tw|tw-reply) \\.lock" + P + "::after$"), "lock", "tw"],
          [new RegExp("^#workskin \\.(?:ig|igdm) \\.lock" + P + "::after$"), "lock", "ig"],
          [new RegExp("^#workskin \\.lock" + P + "::after$"), "lock", "both"]
        ];
        // a label's icon, by its name in LABEL_ICONS (the mask is none), or the picture link
        var iconOf = function (b) {
          var u = (b.match(/background-image:\s*url\(([^)]+)\)/) || [])[1]; if (!u) return "";
          u = u.trim().replace(/^["']|["']$/g, "");
          if (u === LABEL_MASK) return "";
          var nm = Object.keys(LABEL_ICONS).filter(function (n) { return LABEL_ICONS[n] === u; })[0];
          return nm || u;
        };
        var lms = sels.map(function (x) {
          for (var i = 0; i < lres.length; i++) { var m = x.match(lres[i][0]); if (m) return [x, lres[i][2], lres[i][1], m[1], m[2]]; }
          return null;
        });
        // one rule can cover several accounts or alts (each selector is read on its own), but only one kind of line
        if (lms.some(function (x) { return !x; }) || lms.some(function (x) { return x[2] !== lms[0][2]; })) return;
        if (!/content:/.test(body)) return;
        var lon2 = !/content:\s*none/.test(body), lk = lms[0][2] === "lock";
        lms.forEach(function (x) {
          var lgs = x[1] === "both" ? ["tw", "ig"] : [x[1]];
          if (x[3] === "acc") {
            if (lk) lgs.forEach(function (g) { account(x[4], g).lock = lon2 ? "yes" : "no"; });
            else { account(x[4], "tw").twlabel = lon2 ? content(body) : ""; account(x[4], "tw").twlabelicon = lon2 ? iconOf(body) : ""; }
            return;
          }
          var lo = d;
          if (x[3] === "alt") {
            var lam = ("alt-" + x[4]).match(/\.?alt-(pfp-?(?=\d))?([a-z0-9-]+)/), ln = lam[1] ? lam[2].replace(/^-+/, "") : lam[2];
            lo = d.alts.filter(function (y) { return y.n === ln; })[0];
            if (!lo) { lo = { n: ln, mode: "", pic: "", col: "", ini: "", name: "", handle: "", namecol: "", namecoldark: "" }; if (lam[1]) lo.pre = "alt-" + lam[1]; d.alts.push(lo); }
          }
          if (lk) { lo.lock = lo.lock || {}; lgs.forEach(function (g) { lo.lock[g] = lon2; }); }
          else { lo.twlabel = lon2 ? content(body) : ""; lo.twlabelicon = lon2 ? iconOf(body) : ""; }
        });
        return;
      }
      // a WhatsApp phone number (the unsaved name and picture lines that go with it are made from the rest, so they're not read)
      if (/^#workskin \.wa \.unsaved /.test(first)) return;
      if (/^#workskin \.wa-no\.pfp-[a-z0-9-]+(\.acc-[a-z0-9-]+)?::after$/.test(first) && sels.length === 1) {
        if (acc) account(acc, "wa").wanum = content(body); else d.wanum = content(body);
        return;
      }
      var am = first.match(/\.alt-(pfp-?(?=\d))?([a-z0-9-]+)/);
      if (am && !acc) {
        if (am[1]) d.oldAlts = true; // written before generic alts: the Fic Builder offers the new version to copy
        var an = am[1] ? am[2].replace(/^-+/, "") : am[2], al = d.alts.filter(function (x) { return x.n === an; })[0];
        if (!al) { al = { n: an, mode: "", pic: "", col: "", ini: "", name: "", handle: "", namecol: "", namecoldark: "" }; if (am[1]) al.pre = "alt-" + am[1]; d.alts.push(al); }
        if (/^#workskin \.wa-no\.[^ ]*::after$/.test(first) && sels.length === 1) { al.wanum = content(body); return; }
        var aw = first.match(/^#workskin \.wa(\.theme-dark)? \.quote:has\([^)]*\) b$/);
        if (aw && prop(body, "color")) { al["wacol" + (aw[1] ? "dark" : "")] = prop(body, "color"); if (aw[1] && al.wacoldark === al.wacol) al.wacoldark = ""; return; }
        if (/\.quote:has/.test(first)) return;
        // a blue tick on (or off) the alt, and Tumblr checkmarks, before its name and handle
        if (/\.(who|chat-name) \.(name|handle)\.[^ ]*::after/.test(first) && /background-image/.test(body)) {
          al.ticks = al.ticks || {};
          sels.forEach(function (x) {
            var m = x.match(/^#workskin \.([a-z0-9-]+) /); if (!m) return;
            Object.keys(TICKS).forEach(function (g) { if (TICKS[g].some(function (y) { return y[0] === m[1]; })) al.ticks[g] = /verified/.test(body); });
          });
          return;
        }
        if (/^#workskin \.tb \.handle\.[^ ]*::after/.test(first) && /background-image/.test(body)) { var acm = body.match(/tb-checks-(\d+)\.png/); al.tbchecks = acm ? acm[1] : "0"; return; }
        if (/^#workskin \.tb \.pfp\./.test(first) && prop(body, "border-radius")) { al.tbsq = prop(body, "border-radius") === "15%"; return; }
        if (/\.email\.[^ ]*::after/.test(first)) { al.email = content(body); return; }
        if (/\.dc-tag\./.test(first)) {
          if (/::before/.test(first)) {
            var atm = content(body).match(/^(\S+) (.+)$/);
            if (atm && !/[A-Za-z0-9]/.test(atm[1])) { al.dctagemoji = atm[1]; al.dctag = atm[2]; } else al.dctag = content(body);
          } else if (link(body)) al.dctagpic = link(body);
          return;
        }
        if (/\.(who|chat-name)\./.test(first) && prop(body, "color")) {
          var adk = /\.theme-dark /.test(first) ? "dark" : "";
          // a rule only for Discord is the alt's Discord colour
          al[(sels.every(function (x) { return /^#workskin \.dc[ .]/.test(x); }) ? "dccol" : "namecol") + adk] = prop(body, "color");
          return;
        }
        // a rule on some apps only is this alt's "different on one app"
        if (apps.length && /\.(name|handle|pfp)\.[^ ]*/.test(first)) {
          al.apps = al.apps || {};
          apps.forEach(function (ak) {
            var y = al.apps[ak] = al.apps[ak] || { mode: "", pic: "", col: "", ini: "", name: "", handle: "" };
            if (/\.name\.[^ ]*::before/.test(first)) y.name = content(body);
            else if (/\.handle\.[^ ]*::after/.test(first)) y.handle = content(body);
            else if (/\.pfp\.[^ ]*::before/.test(first)) { if (content(body)) y.ini = content(body); }
            else if (/background-image:\s*none/.test(body)) { y.mode = "circle"; y.col = prop(body, "background-color"); }
            else if (link(body)) { y.mode = "pic"; y.pic = link(body); }
          });
          return;
        }
        if (/\.name\.[^ ]*::before/.test(first)) { al.name = content(body); return; }
        if (/\.handle\.[^ ]*::after/.test(first)) { al.handle = content(body); return; }
        if (/\.pfp\.[^ ]*::before/.test(first)) { if (content(body)) al.ini = content(body); return; }
        if (/\.pfp\./.test(first)) {
          if (/background-image:\s*none/.test(body)) { al.mode = "circle"; al.col = prop(body, "background-color"); }
          else if (link(body)) { al.mode = "pic"; al.pic = link(body); }
        }
        return;
      }
      var pov = (first.match(/\.pov-([a-z0-9-]+) \.(name|pfp)\./) || []);
      if (pov[1]) {
        var sv = d.saved.filter(function (x) { return x.owner === pov[1]; })[0];
        if (!sv) { sv = { owner: pov[1], as: "", pic: "", ini: "", col: "" }; d.saved.push(sv); }
        if (pov[2] === "name") sv.as = content(body);
        else if (/::before/.test(first)) sv.ini = content(body);
        else if (/background-image:\s*none/.test(body)) sv.col = prop(body, "background-color");
        else sv.pic = link(body);
        return;
      }
      // the initials, or a line that hides them on an app with a picture (that's written again for you)
      if (/\.pfp\.pfp-[a-z0-9-]+::before/.test(first)) {
        if (!apps.length && !acc && content(body)) d.initials = content(body);
        // an app's own initials in its circle
        else if (!acc && content(body)) apps.forEach(function (k) { d.apps[k].ini = content(body); });
        return;
      }
      if (/\.dc-tag\./.test(first)) {
        if (/::before/.test(first)) {
          var tm = content(body).match(/^(\S+) (.+)$/);
          if (tm && !/[A-Za-z0-9]/.test(tm[1])) { d.dctagemoji = tm[1]; d.dctag = tm[2]; } else d.dctag = content(body);
        } else d.dctagpic = link(body);
        return;
      }
      // a blue tick, or one taken off an extra account
      if (/\.(who|chat-name) \.(name|handle)\.pfp-[a-z0-9.-]*::after/.test(first) && /background-image/.test(body)) {
        var has = /verified/.test(body), gs = [];
        sels.forEach(function (x) {
          var m = x.match(/^#workskin \.([a-z0-9-]+) /); if (!m) return;
          Object.keys(TICKS).forEach(function (g) { if (TICKS[g].some(function (y) { return y[0] === m[1]; }) && gs.indexOf(g) < 0) gs.push(g); });
          if (m[1] === "post") ["tw", "twc"].forEach(function (g) { if (gs.indexOf(g) < 0) gs.push(g); }); // an older way of writing it
        });
        if (acc) {
          // the tick goes on the account's entry for that app
          (gs.indexOf("ig") >= 0 ? ["ig"] : []).concat(gs.some(function (g) { return g !== "ig"; }) ? ["tw"] : []).forEach(function (ap) { account(acc, ap).tick = has ? "yes" : "no"; });
        } else gs.forEach(function (g) { d.ticks[g] = has; });
        return;
      }
      // Tumblr checkmarks, or none on an extra blog
      if (/^#workskin \.tb \.handle\.pfp-[a-z0-9.-]*::after/.test(first) && /background-image/.test(body)) {
        var cm = body.match(/tb-checks-(\d+)\.png/), n = cm ? cm[1] : "0";
        if (acc) account(acc, "tb").checks = n;
        else d.tbchecks = n === "0" ? "" : n;
        if (!content(body)) return;
      }
      // a WhatsApp-only name colour (its rule starts with the quote)
      var mw = !acc && first.match(/^#workskin \.wa(\.theme-dark)? \.quote:has\(\.pfp-[a-z0-9-]+\) b$/);
      if (mw && prop(body, "color")) { d["wacol" + (mw[1] ? "dark" : "")] = prop(body, "color"); if (mw[1] && d.wacoldark === d.wacol) d.wacoldark = ""; return; }
      if (/\.who\.|\.dc-name\./.test(first) && prop(body, "color")) {
        var dark = /\.theme-dark /.test(first) ? "dark" : "";
        // an extra account's colour stays with that account, on each app it's written for
        if (acc) {
          ["wa", "dc"].forEach(function (ak) { if (sels.some(function (x) { return x.indexOf("#workskin ." + ak + " ") === 0 || x.indexOf("#workskin ." + ak + ".") === 0; })) account(acc, ak)["namecol" + dark] = prop(body, "color"); });
          return;
        }
        if (/\.wa(\.theme-dark)? \.who\./.test(first)) d["namecol" + dark] = prop(body, "color"); else d["dccol" + dark] = prop(body, "color");
        return;
      }
      var kind = /\.name\.[^ ]*::before/.test(first) ? "name" : /\.handle\.[^ ]*::after/.test(first) ? "handle" :
        /\.email\.[^ ]*::after/.test(first) ? "email" : /\.pfp\.pfp-/.test(first) ? "pfp" : "";
      if (kind === "email" && acc) { account(acc, "gm").handle = content(body); return; }
      if (!kind) return;
      if (acc) {
        // a rule for several apps fills in the account on each of them
        (apps.length ? apps : ["ig"]).forEach(function (ap) {
          var x = account(acc, ap);
          if (kind === "pfp") { if (link(body)) x.pic = link(body); if (prop(body, "border-radius") === "15%") x.sq = true; }
          else if (content(body)) x[kind] = content(body);
        });
        return;
      }
      if (!apps.length) {
        if (kind === "pfp") {
          // a picture rule with no picture or colour in it (like an outline) is someone's own addition
          if (!/background/.test(body)) return;
          d.pic = link(body); if (prop(body, "background-color")) { d.piccol = prop(body, "background-color"); d.piccolSet = true; }
        }
        else if (content(body)) d[kind] = content(body);
        return;
      }
      apps.forEach(function (k) {
        if (kind === "pfp") {
          if (k === "tb" && prop(body, "border-radius") === "15%") d.tbsq = true;
          else {
            if (link(body)) { d.apps[k].pic = link(body); d.apps[k].mode = "pic"; }
            if (prop(body, "background-color")) d.apps[k].col = prop(body, "background-color");
            if (/background-image:\s*none/.test(body) || (!link(body) && prop(body, "background-color"))) d.apps[k].mode = "circle";
          }
        } else if (kind !== "email" && content(body)) d.apps[k][kind] = content(body);
      });
    }
    // a rule for this profile that fills in nothing is kept for the "Extra additions" box, unless the Profile Maker
    // writes that line itself (like the line that hides initials under a picture)
    var unread = [];
    rules.forEach(function (r) {
      var before = JSON.stringify(d);
      handle(r);
      var i = r.indexOf("{");
      if (i >= 0 && me.test(r.slice(0, i)) && JSON.stringify(d) === before) unread.push({ sel: r.slice(0, i).trim(), body: r.slice(i + 1).trim() });
    });
    // initials that were only filled in for you (from the name) are left empty, so they follow the name
    APPS.forEach(function (a) {
      var x = d.apps[a.key];
      if (x.ini && !d.initials && d.pic && x.ini === initialsOf(t(x.name) || d.name)) x.ini = "";
    });
    d.alts.forEach(function (x) {
      if (!x.mode) x.mode = x.pic ? "pic" : "";
      if (x.ini && x.ini === (initialsOf(x.name) || d.initials || initialsOf(d.name))) x.ini = "";
    });
    d.extra = "";
    if (unread.length) {
      // what the boxes write: each selector, with the properties it sets
      var norm = function (x) { return canon(x); }, made = {};
      var props = function (b) { return (b.match(/(?:^|;)\s*([a-z-]+)\s*:/g) || []).map(function (m) { return m.replace(/[;:\s]/g, ""); }); };
      css(d).css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").forEach(function (r) {
        var i = r.indexOf("{"); if (i < 0) return;
        var ps = props(r.slice(i + 1));
        r.slice(0, i).split(",").forEach(function (x) { x = norm(x); made[x] = (made[x] || []).concat(ps); });
      });
      d.extra = unread.map(function (u) {
        var ps = props(u.body);
        var keep = u.sel.split(",").map(norm).filter(function (x) { return x && (!made[x] || ps.some(function (q) { return made[x].indexOf(q) < 0; })); });
        if (!keep.length) return "";
        // written without spaces, like the rest of the copied CSS
        var line = keep.join(", ") + " { " + u.body + " }";
        try { line = minify(line); } catch (e) { /* kept as it is */ }
        return line;
      }).filter(Boolean).join("\n");
    }
    return d;
  }

  // A rule written for several profiles at once keeps only this profile's selectors, so the others' don't get
  // read as this one's. A skin copied back out of AO3 needs more: AO3 joins rules that say the same thing (even
  // ones for different profiles or alts) and puts each rule's selectors in A-Z order. Those rules are split back
  // into the ones the boxes write, with their selectors in the order they're read in.
  function ownOnly(css, slug) {
    var whose = function (sel) { var m = sel.match(/\.pfp-([a-z0-9-]+)(?![a-z0-9-])/) || sel.match(/\.pov-([a-z0-9-]+)(?![a-z0-9-])/); return m ? m[1] : ""; };
    var ao3 = /\{\n  [a-z-]+: /.test(css) && !/\/\*/.test(css), appSel = {}, main = {};
    APPS.forEach(function (a) { a.sel.forEach(function (c) { appSel[c] = 1; if (FEEDS[c]) appSel[FEEDS[c]] = 1; }); });
    function keyOf(x) {
      var dark = /\.theme-dark(?![a-z0-9-])/.test(x) ? "D" : "", who = (x.match(/\.(alt|acc)-[a-z0-9-]+/g) || []).sort().join("");
      if (/\.quote:has\(|\.(who|chat-name|dc-name)\.pfp-/.test(x)) return "col" + dark + who;
      if (/\.(who|chat-name) \.(name|handle)\.pfp-/.test(x)) return "tick" + who;
      var m = x.match(/^#workskin \.([a-z0-9-]+)(?:\.theme-[a-z]+)? (.*)$/);
      return "t:" + dark + (m && appSel[m[1]] ? m[2] : x);
    }
    function rank(x) { return /^#workskin \.wa(\.theme-dark)? \.who\./.test(x) ? 0 : /^#workskin \.wa(\.theme-dark)? \.quote/.test(x) ? 1 : /^#workskin \.dc(\.theme-dark)? \.who\./.test(x) ? 2 : /\.chat-name\./.test(x) ? 3 : 4; }
    return css.replace(/(\/\*[\s\S]*?\*\/)|((?:[^{}\/]|\/(?!\*))+)\{([^{}]*)\}/g, function (all, c, sel, body) {
      if (c) return all;
      var parts = [], depth = 0, cur = "";
      for (var i = 0; i < sel.length; i++) {
        var ch = sel.charAt(i);
        if (ch === "(") depth++;
        if (ch === ")") depth--;
        if (ch === "," && !depth) { parts.push(cur); cur = ""; } else cur += ch;
      }
      parts.push(cur);
      var mine = parts.filter(function (x) { return whose(x) === slug; }).map(function (x) { return x.trim(); });
      if (!mine.length || (!ao3 && mine.length === parts.length)) return all;
      if (!ao3) return sel.match(/^\s*/)[0] + mine.join(", ") + " {" + body + "}";
      var groups = [], by = {};
      mine.forEach(function (x) { var k = keyOf(x); if (!by[k]) { by[k] = []; groups.push(k); } by[k].push(x); });
      return sel.match(/^\s*/)[0] + groups.map(function (k) {
        var g = by[k];
        if (/^col/.test(k)) {
          g.sort(function (a, b) { return rank(a) - rank(b); });
          // a WhatsApp-only colour after the main one is the WhatsApp name colour, which is written quote first
          var waOnly = g.every(function (x) { return /^#workskin \.wa[ .]/.test(x); });
          if (waOnly && main[k] && rank(g[0]) === 0) g.push(g.shift());
          if (rank(g[0]) === 0) main[k] = true;
        }
        return g.join(", ") + " {" + body + "}";
      }).join("\n");
    });
  }

  // the example profiles' CSS minus the profiles named in slugs, so a profile made or pasted with the same name
  // (like your own Ilya) fully replaces the example one in a preview. A rule belongs to its pfp- profile,
  // or to its pov- profile if it has none (like a phone's wallpaper).
  function dropProfiles(css, slugs) {
    slugs = (slugs || []).filter(function (s) { return /^[a-z0-9-]+$/.test(s || ""); });
    if (!slugs.length) return css;
    var whose = function (sel) { var m = sel.match(/\.pfp-([a-z0-9-]+)/) || sel.match(/\.pov-([a-z0-9-]+)/); return m ? m[1] : ""; };
    return css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sel, body) {
      // split the selectors at commas, but not ones inside brackets like :has(a, b)
      var parts = [], depth = 0, cur = "";
      for (var i = 0; i < sel.length; i++) {
        var ch = sel.charAt(i);
        if (ch === "(") depth++;
        if (ch === ")") depth--;
        if (ch === "," && !depth) { parts.push(cur); cur = ""; } else cur += ch;
      }
      parts.push(cur);
      var keep = parts.filter(function (s) { return slugs.indexOf(whose(s)) < 0; });
      return keep.length ? keep.join(",") + "{" + body + "}" : "";
    });
  }

  // A whole skin with one profile's CSS swapped for new CSS, and everything else left exactly as it was
  // (comments, spacing, AO3's own layout). The profile's rules go (a rule it shares with someone else keeps
  // their selectors), and the new CSS goes where the longest unbroken run of them was, with any comments just
  // above it that name the character. If the skin doesn't have the profile yet, it goes at the end, with the profiles.
  function swapProfile(skin, slugs, fresh, names) {
    slugs = (slugs || []).filter(function (s) { return /^[a-z0-9-]+$/.test(s || ""); });
    var whose = function (sel) { var m = sel.match(/\.pfp-([a-z0-9-]+)(?![a-z0-9-])/) || sel.match(/\.pov-([a-z0-9-]+)(?![a-z0-9-])/); return m ? m[1] : ""; };
    var named = (names || []).concat(slugs).filter(function (x) { return x && x.trim(); }).map(function (x) {
      return new RegExp("(^|[^a-z0-9])" + x.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9])", "i");
    });
    function skip(t, i) { // past a string or comment at i, or i itself
      var c = t.charAt(i);
      if (c === '"' || c === "'") return strEnd(t, i);
      if (t.substr(i, 2) === "/*") { var e = t.indexOf("*/", i + 2); return e < 0 ? t.length : e + 2; }
      return i;
    }
    // split a selector list at the commas that aren't inside brackets or strings
    function parts(sel) {
      var out = [], depth = 0, cur = "", i = 0;
      while (i < sel.length) {
        var j = skip(sel, i); if (j > i) { cur += sel.slice(i, j); i = j; continue; }
        var ch = sel.charAt(i);
        if (ch === "(" || ch === "[") depth++;
        if (ch === ")" || ch === "]") depth--;
        if (ch === "," && !depth) { out.push(cur); cur = ""; } else cur += ch;
        i++;
      }
      out.push(cur);
      return out;
    }
    // the pieces of the CSS: comments and rules, with what each rule turns into
    function pieces(t) {
      var items = [], i = 0, n = t.length;
      while (i < n) {
        if (/\s/.test(t.charAt(i))) { i++; continue; }
        if (t.substr(i, 2) === "/*") { var ce = skip(t, i); items.push({ c: t.slice(i, ce), s: i, e: ce }); i = ce; continue; }
        var s = i, b = -1;
        while (i < n) {
          var j = skip(t, i); if (j > i) { i = j; continue; }
          if (t.charAt(i) === "{") { b = i; break; }
          if (t.charAt(i) === ";" && t.charAt(s) === "@") break;
          i++;
        }
        if (b < 0) { i = Math.min(n, i + 1); items.push({ s: s, e: i, keep: true }); continue; }
        var depth = 1; i = b + 1;
        while (i < n && depth) {
          var k = skip(t, i); if (k > i) { i = k; continue; }
          depth += t.charAt(i) === "{" ? 1 : t.charAt(i) === "}" ? -1 : 0; i++;
        }
        var sel = t.slice(s, b), it = { s: s, e: i, b: b };
        if (sel.charAt(0) === "@") { // an @media block: only the rules inside it change
          var inner = t.slice(b + 1, i - 1), done = swapIn(inner, null);
          it.keep = done === inner; if (!it.keep) it.text = sel + "{" + done + "}";
        } else {
          var ps = parts(sel), mine = ps.filter(function (x) { return slugs.indexOf(whose(x)) >= 0; });
          if (!mine.length) it.keep = true;
          else if (mine.length === ps.length) it.all = true;
          else {
            var kept = ps.filter(function (x) { return slugs.indexOf(whose(x)) < 0; }).map(function (x) { return x.replace(/\s+$/, ""); });
            kept[0] = kept[0].replace(/^\s+/, "");
            it.text = kept.join(",") + sel.match(/\s*$/)[0] + t.slice(b, i);
          }
        }
        items.push(it);
      }
      return items;
    }
    function swapIn(t, fresh) {
      var items = pieces(t), best = null, run = null;
      items.forEach(function (it, k) {
        if (it.all) { if (run) { run.last = k; run.n++; } else run = { first: k, last: k, n: 1 }; if (!best || run.n > best.n) best = run; }
        else if (it.c === undefined) run = null;
      });
      if (fresh === null) best = null;
      if (best) while (best.first > 0 && items[best.first - 1].c !== undefined && named.some(function (r) { return r.test(items[best.first - 1].c); })) best.first--;
      var out = "", at = 0;
      items.forEach(function (it, k) {
        if (best && k >= best.first && k <= best.last) {
          if (k === best.first) { out += t.slice(at, it.s) + fresh; }
          at = it.e; return;
        }
        if (it.all) { out += t.slice(at, it.s); at = it.e; while (at < t.length && /\s/.test(t.charAt(at))) at++; return; }
        if (it.text !== undefined) { out += t.slice(at, it.s) + it.text; at = it.e; }
      });
      out += t.slice(at);
      if (fresh && !best) out = out.replace(/\s+$/, "") + "\n\n" + fresh + "\n";
      return out;
    }
    if (!slugs.length) return skin;
    return swapIn(skin, fresh || "");
  }
  // how long AO3 counts a skin: every line break counts twice
  function ao3Length(text) { return text.length + (text.match(/\n/g) || []).length; }

  window.MegaskinProfile = { APPS: APPS, css: css, parse: parse, slugify: slugify, ink: ink, LABEL_ICONS: LABEL_ICONS, LABEL_MASK: LABEL_MASK, initials: initialsOf, unstr: unstr, ALT: ALT, altName: altName, url: url, pic: picture, dropProfiles: dropProfiles, WALLS: WALLS, swapProfile: swapProfile, ao3Length: ao3Length, minify: minify };
})();
