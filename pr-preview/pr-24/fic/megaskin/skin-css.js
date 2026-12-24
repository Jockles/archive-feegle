// Puts a work skin together from megaskin.css: the core, the parts the picked apps need, and your profiles.
// Shared by the Skin Builder and the Fic Builder, so both always make the same skin.
//
// MegaskinSkin.read(text, examples) reads megaskin.css (and css/example-profiles.css, if it's given) and returns the skin's parts:
//   { text, examples, parts: [{ id, name, label, css, cores, needs, classes, beside }], cores: [{ num, label, css }] }
// MegaskinSkin.build(skin, picked, profiles, tool) returns { css, names }: picked is a list of parts, profiles is your profile CSS.
// MegaskinSkin.forHTML(skin, html) returns the parts some chats use, read from the classes in the HTML.
(function () {
  // the same lines tools/build-megaskin.py uses
  var START = "/* ---------- EXAMPLE PROFILES (start) ---------- */";
  var END = "/* ---------- EXAMPLE PROFILES (end) ---------- */";
  var YOURS = "/* ---------- YOUR PROFILES ---------- */\n";
  var EMPTY = "/* Paste your own profiles here, from the Profile Maker or the Fic Builder. */\n";

  function block(text, name) {
    var a = "/* >>>>>>>>>> " + name + " (start) >>>>>>>>>> */";
    var b = "/* <<<<<<<<<< " + name + " (end) <<<<<<<<<< */";
    var i = text.indexOf(a), j = text.indexOf(b);
    return i < 0 || j < 0 ? "" : text.slice(i, j + b.length);
  }

  function today() {
    var d = new Date();
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    return two(d.getDate()) + "-" + two(d.getMonth() + 1) + "-" + d.getFullYear();
  }

  // takes out every /* ... */ so the checks only look at the rules
  function noComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ""); }

  // the classes a module is for, from its title line: "(classes: igc12, beside ig and ig-feed)".
  // "beside" ones are other apps' classes that sit next to its own, so they don't call for those apps.
  function classesOf(css) {
    var m = css.slice(0, 600).match(/\(classes: (.+?)\) -{3,}/), own = [], beside = [];
    if (!m) return { own: own, beside: beside };
    m[1].split(";").forEach(function (seg) {
      seg.split(",").forEach(function (item) {
        item = item.trim();
        var words = function (s) { return s.split(/\s+|\band\b|\bor\b/).filter(function (w) { return /^[a-z][a-z0-9-]*$/.test(w) && w !== "and" && w !== "or"; }); };
        if (/^beside /.test(item)) { beside = beside.concat(words(item.slice(7))); return; }
        if (/^(add|needs) /.test(item)) return;
        var on = item.match(/^(\S+) on an? (.+)$/);
        if (on) { own.push(on[1]); beside = beside.concat(words(on[2])); return; }
        if (/^[a-z][a-z0-9-]*$/.test(item)) own.push(item);
      });
    });
    return { own: own, beside: beside };
  }

  // the apps are read from the skin's own start lines, so new ones show up by themselves
  function read(text, examples) {
    var parts = [], cores = [];
    var re = /\/\* >>>>>>>>>> MODULE: (.+?) \(start\) >>>>>>>>>> \*\//g, m;
    while ((m = re.exec(text))) {
      var name = "MODULE: " + m[1];
      parts.push({ id: parts.length, name: name, label: m[1], css: block(text, name) });
    }
    var cre = /\/\* >>>>>>>>>> (CORE (1\.\d+): (.+?)) \(start\) >>>>>>>>>> \*\//g, c;
    while ((c = cre.exec(text))) cores.push({ num: c[2], label: c[3], css: block(text, c[1]) });
    parts.forEach(function (p) {
      p.cores = []; var n, nre = /needs Core (1\.\d+)/g, head = p.css.slice(0, 1200);
      while ((n = nre.exec(head))) if (p.cores.indexOf(n[1]) < 0) p.cores.push(n[1]);
      var k = classesOf(p.css); p.classes = k.own; p.beside = k.beside;
    });
    // a module that says "needs the X module" on its title line needs X too
    parts.forEach(function (p) {
      var m = p.css.slice(0, 600).match(/needs the (.+?) module/);
      p.needs = !m ? null : parts.filter(function (q) { return q.label === m[1] || q.label.indexOf(m[1] + " (") === 0; })[0] || null;
    });
    return { text: text, examples: examples || "", parts: parts, cores: cores };
  }

  // the profiles found in some CSS
  function profileNames(css) {
    var names = [], m, re = /\.pfp-([a-z0-9-]+)/g;
    while ((m = re.exec(css))) if (names.indexOf(m[1]) < 0) names.push(m[1]);
    return names;
  }

  // a whole skin pasted in as profiles: keep only its profile rules (the ones with pfp-, pov- or acc- names)
  function onlyProfiles(css) {
    var out = [], last = "", re = /\.(?:pfp|pov|acc)-[a-z]/, who = /\.pfp-([a-z0-9-]+)|\.pov-([a-z0-9-]+)/;
    noComments(css).split("}").forEach(function (r) {
      var i = r.indexOf("{"); if (i < 0) return;
      var sel = r.slice(0, i).trim();
      if (!re.test(sel)) return;
      var m = sel.match(/\.pfp-([a-z0-9-]+)/) || sel.match(who), name = m ? m[1] || m[2] : last;
      if (name !== last) { out.push((out.length ? "\n" : "") + "/* PROFILE: " + name + " */"); last = name; }
      var body = r.slice(i + 1);
      out.push(/\n/.test(body.trim()) ? sel + " {" + body.replace(/\s+$/, "") + "\n}" : sel + " { " + body.trim() + " }");
    });
    return out.join("\n");
  }

  // the profiles in a whole skin: everything under its YOUR PROFILES line, just as it was, without the example profiles.
  // An older skin, or one copied back from AO3, has no such line: then every profile rule is picked out of it.
  function profilesIn(css) {
    var i = css.lastIndexOf(YOURS.trim());
    if (i >= 0) {
      var end = css.slice(i + YOURS.trim().length), a = end.indexOf(START), b = end.indexOf(END);
      if (a >= 0 && b > a) end = end.slice(0, a) + end.slice(b + END.length);
      if (noComments(end).indexOf("{") >= 0) return end;
    }
    return onlyProfiles(css);
  }

  // some profile CSS as separate pieces, in order: [{ key, label, css }]. A piece is one "PROFILE:" block, or the rules before the first one.
  // A rule that doesn't start with #workskin gets it. Pieces with no rules in them are left out.
  function profilePieces(css) {
    [START, END, YOURS.trim()].forEach(function (x) { css = css.split(x).join(""); });
    return css.split(/(?=\/\* PROFILE:)/).map(function (x) {
      x = eachRule(x.trim(), function (sel, body, sp) {
        sel = sel.split(",").map(function (one) {
          return /^\s*#workskin(?![\w-])/.test(one) ? one : one.match(/^\s*/)[0] + "#workskin " + one.trim();
        }).join(",");
        return sel + (sp ? " " : "") + body;
      });
      var names = profileNames(noComments(x)), said = x.match(/^\/\* PROFILE: (.+?) \*\//);
      if (!names.length) names = (noComments(x).match(/\.pov-[a-z0-9-]+/g) || []).slice(0, 1).map(function (n) { return n.slice(5); });
      // a piece with no label gets one, so it's still a piece of its own when the skin is opened again
      if (!said && noComments(x).indexOf("{") >= 0) x = "/* PROFILE: " + (names.join(", ") || "Your own CSS") + " */\n" + x;
      if (said && said[1] !== names.join(", ")) names = names.slice(0, 1);
      return { key: names.join(" "), label: said ? said[1].split(" - ")[0] : names.join(", ") || "Your own CSS", css: x };
    }).filter(function (x) { return noComments(x.css).indexOf("{") >= 0; });
  }

  // the tutorial's example profile for a profile class, as it is in example-profiles.css ("" if there isn't one)
  function example(skin, slug) {
    var t = skin.examples && skin.examples.indexOf(START) >= 0 ? skin.examples : skin.text, i = t.indexOf(START), j = t.indexOf(END);
    if (i < 0 || j < 0) return "";
    var me = new RegExp("#workskin \\.pfp\\.pfp-" + slug + "\\s*[{,]");
    return t.slice(i + START.length, j).split(/(?=\/\* PROFILE:)/).filter(function (x) { return me.test(x); }).map(function (x) { return x.trim(); })[0] || "";
  }

  // the skin: the core, the core parts the apps need, the apps, then your profiles at the end
  // (withExamples: the tutorial's example profiles go at the very end, for testing)
  function build(skin, picked, mine, tool, withExamples) {
    mine = (mine || "").trim();
    var names = profileNames(mine);
    var core = block(skin.text, "CORE");
    var i = core.indexOf(START), j = core.indexOf(END);
    if (i >= 0 && j >= 0) {
      core = core.slice(0, i) + YOURS + (mine ? mine + "\n" : EMPTY) + "\n" + core.slice(j + END.length).replace(/^\n+/, "");
    }
    var top = "/* Megaskin by Jockles: jockles.com/fic/megaskin\n" +
      "   Made with the " + (tool || "Skin Builder") + " on " + today() + ".\n" +
      "   Apps: " + (picked.length ? picked.map(function (p) { return p.label; }).join(", ") : "none, just the core") + "\n" +
      "   Profiles: " + (names.length ? names.join(", ") : "none") + " */\n\n";
    var head = skin.text.slice(0, skin.text.indexOf("/* >>>>>>>>>> CORE (start)"));
    // the numbered core parts the picked apps need ("needs Core 1.1" on an app's title lines)
    var parts = skin.cores.filter(function (c) { return picked.some(function (p) { return p.cores.indexOf(c.num) >= 0; }); });
    var out = top + head + core + "\n\n" + parts.map(function (c) { return c.css + "\n\n"; }).join("") + picked.map(function (p) { return p.css; }).join("\n\n");
    // your profiles go at the very end, then the example profiles if they're wanted
    if (mine) out = out.replace(/\s+$/, "") + "\n\n" + YOURS + mine;
    if (withExamples && skin.examples) out = out.replace(/\s+$/, "") + "\n\n" + skin.examples.trim();
    return { css: out.replace(/\s+$/, "") + "\n", names: names };
  }

  // the parts some chats need: each chat's box (a mob, or a feed) calls for the apps whose classes it has,
  // unless those classes only sit beside another app's own, on it or on the feed it's in (like ig beside igc12),
  // plus any module those need
  function forHTML(skin, html) {
    var want = [];
    var box = function (cl) { return cl.indexOf("mob") >= 0 || cl.some(function (x) { return /-feed$/.test(x); }); };
    var doc = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html");
    Array.prototype.forEach.call(doc.querySelectorAll("[class]"), function (el) {
      var cl = el.className.split(/\s+/);
      if (!box(cl)) return;
      // the classes of the boxes it sits in count for "beside" too
      var around = cl.slice();
      for (var up = el.parentElement; up; up = up.parentElement) {
        var ul = (up.className || "").split(/\s+/);
        if (box(ul)) around = around.concat(ul);
      }
      var hit = skin.parts.filter(function (p) { return p.classes.some(function (x) { return cl.indexOf(x) >= 0; }); });
      var near = skin.parts.filter(function (p) { return p.classes.some(function (x) { return around.indexOf(x) >= 0; }); });
      hit.filter(function (p) {
        var mine = p.classes.filter(function (x) { return cl.indexOf(x) >= 0; });
        return !mine.every(function (x) { return near.some(function (q) { return q !== p && q.beside.indexOf(x) >= 0 && q.classes.indexOf(x) < 0; }); });
      }).forEach(function (p) { while (p && want.indexOf(p) < 0) { want.push(p); p = p.needs; } });
    });
    return skin.parts.filter(function (p) { return want.indexOf(p) >= 0; });
  }

  // which modes some chats use: "light" with no dark chats, "dark" when every chat is dark, otherwise "both"
  function modeFor(html) {
    var mobs = [];
    html.replace(/class="([^"]*)"/g, function (m, c) { var cl = c.split(/\s+/); if (cl.indexOf("mob") >= 0) mobs.push(cl); return m; });
    if (!/theme-dark/.test(html)) return "light";
    return mobs.length && mobs.every(function (cl) { return cl.indexOf("theme-dark") >= 0; }) ? "dark" : "both";
  }

  // only light mode: take every selector with theme-dark out of its rule, and the rule too if none are left. Notes stay.
  function lightOnly(css) {
    var out = "", i = 0;
    while (i < css.length) {
      if (css.substr(i, 2) === "/*") { var e = css.indexOf("*/", i); e = e < 0 ? css.length : e + 2; out += css.slice(i, e); i = e; continue; }
      var o = css.indexOf("{", i), c = css.indexOf("/*", i);
      if (o < 0 || (c >= 0 && c < o)) { var end = c < 0 ? css.length : c; out += css.slice(i, end); i = end; continue; }
      var d = 0, k = o;
      for (; k < css.length; k++) { if (css[k] === "{") d++; else if (css[k] === "}" && --d === 0) break; }
      var sel = css.slice(i, o), body = css.slice(o, k + 1);
      if (sel.trim().charAt(0) === "@") { out += sel + body; i = k + 1; continue; }
      var lead = sel.match(/^\s*/)[0];
      var keep = sel.split(",").map(function (x) { return x.trim(); }).filter(function (x) { return x.indexOf("theme-dark") < 0; });
      if (keep.length) out += lead + keep.join(/\n/.test(sel.trim()) ? ",\n" : ", ") + (/\s$/.test(sel) ? " " : "") + body;
      i = k + 1;
    }
    return out.replace(/\n{3,}/g, "\n\n");
  }

  // walk the rules (notes and @ blocks are kept as they are): fn(selectors, body) returns the new rule text, or "" to drop it
  function eachRule(css, fn) {
    var out = "", i = 0;
    while (i < css.length) {
      if (css.substr(i, 2) === "/*") { var e = css.indexOf("*/", i); e = e < 0 ? css.length : e + 2; out += css.slice(i, e); i = e; continue; }
      var o = css.indexOf("{", i), c = css.indexOf("/*", i);
      if (o < 0 || (c >= 0 && c < o)) { var end = c < 0 ? css.length : c; out += css.slice(i, end); i = end; continue; }
      var d = 0, k = o;
      for (; k < css.length; k++) { if (css[k] === "{") d++; else if (css[k] === "}" && --d === 0) break; }
      var sel = css.slice(i, o), body = css.slice(o, k + 1);
      if (sel.trim().charAt(0) === "@") out += sel + body;
      else out += sel.match(/^\s*/)[0] + fn(sel.trim(), body, /\s$/.test(sel));
      i = k + 1;
    }
    return out.replace(/\n{3,}/g, "\n\n");
  }
  function norm(x) { return x.replace(/\s+/g, " ").trim(); }
  // only dark mode: a light setting goes when a dark rule (the same selector with theme-dark added) sets the same thing.
  // In a dark box the dark rule always wins over it, so nothing in a dark box changes.
  function darkOnly(css) {
    var dark = {};
    eachRule(css, function (sel, body) {
      var props = body.slice(1, -1).split(";").map(function (x) { return x.split(":")[0].trim(); }).filter(Boolean);
      sel.split(",").forEach(function (x) {
        if (x.indexOf(".theme-dark") < 0) return;
        var k = norm(x.replace(/\.theme-dark/g, ""));
        dark[k] = (dark[k] || []).concat(props);
      });
      return "";
    });
    function covered(sel, prop) {
      var p = dark[norm(sel)] || [];
      return p.indexOf(prop) >= 0 || (prop.indexOf("background") === 0 && p.indexOf("background") >= 0);
    }
    return eachRule(css, function (sel, body, sp) {
      var sels = sel.split(",");
      if (sel.indexOf("theme-dark") >= 0 || sels.some(function (x) { return !dark[norm(x)]; })) return sel + (sp ? " " : "") + body;
      var decls = body.slice(1, -1).split(";").filter(function (x) { return x.trim(); });
      var keep = decls.filter(function (x) {
        var prop = x.split(":")[0].trim();
        if (/!important/.test(x)) return true;
        return !sels.every(function (s1) { return covered(s1, prop); });
      });
      if (!keep.length) return "";
      if (keep.length === decls.length) return sel + (sp ? " " : "") + body;
      var multi = /\n/.test(body);
      return sel + (sp ? " " : "") + "{" + (multi ? keep.map(function (x) { return x.replace(/\s+$/, ""); }).join(";") + ";\n}" : " " + keep.map(function (x) { return x.trim(); }).join("; ") + "; }");
    });
  }

  // take out every note between /* and */, and the empty lines they leave
  function noNotes(css) {
    return css.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map(function (l) { return l.replace(/\s+$/, ""); })
      .filter(function (l) { return l; }).join("\n").replace(/\}\n/g, "}\n\n").trim() + "\n";
  }

  // AO3's box counts every line break as two characters.
  var AO3_MAX = 500000;
  function ao3Size(css) { return css.length + (css.match(/\n/g) || []).length; }

  window.MegaskinSkin = { read: read, build: build, forHTML: forHTML, modeFor: modeFor, example: example, onlyProfiles: onlyProfiles, profilesIn: profilesIn, profilePieces: profilePieces,
    profileNames: profileNames, noComments: noComments, lightOnly: lightOnly, darkOnly: darkOnly, noNotes: noNotes, ao3Size: ao3Size, AO3_MAX: AO3_MAX };
})();
