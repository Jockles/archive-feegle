// The mini tools on Start Here: a small Skin Builder, Fic Builder and Profile Maker.
// Each one sits in its own tip box and only loads when that box is first opened.
// They use the same files as the full tools, so they make the same CSS and HTML.
// Nothing typed here is saved or sent anywhere.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  // the files the tools share with the full ones (keep these in step with fic-builder.html)
  var FILES = { skin: "skin-css.js?v=4", profile: "profile-css.js?v=51", fic: "fic-builder.js?v=441" };
  // every app, in chapter order: [picker key, name, the skin part it needs]
  var APPS = [["imsg", "iMessage", "iMessage"], ["wa", "WhatsApp", "WhatsApp"], ["gr", "Grindr", "Grindr"],
    ["tw", "Twitter/X", "Twitter/X"], ["ig", "Instagram", "Instagram"], ["tb", "Tumblr", "Tumblr"],
    ["mail", "Email", "Email window"], ["dc", "Discord", "Discord"], ["fb", "Facebook", "Facebook"], ["rd", "Reddit", "Reddit"]];

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function n(x) { return x.toLocaleString("en-GB"); }

  // the app picked at the top of the page
  function pickedApp() {
    var b = document.querySelector('[data-pick][aria-pressed="true"]');
    if (b) return b.getAttribute("data-pick");
    try { return localStorage.getItem("sh-app") || "imsg"; } catch (e) { return "imsg"; }
  }

  // loads a script once, then carries on
  function need(src, ready, done) {
    if (ready()) return done();
    var s = document.createElement("script");
    s.src = src;
    s.onload = function () { done(); };
    s.onerror = function () { done(true); };
    document.body.appendChild(s);
  }

  // copies a box's text, with a word to say it worked
  function copyBox(box, note) {
    var done = function () { note.textContent = "Copied."; setTimeout(function () { note.textContent = ""; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(done, function () { box.select(); });
    else { box.select(); try { document.execCommand("copy"); done(); } catch (e) {} }
  }

  // the tool's box only shows once its tip is opened, and its files load then
  function lazy(id, start) {
    var box = $(id);
    if (!box) return;
    var tip = box.closest("details"), started = false;
    var go = function () {
      if (started || (tip && !tip.open)) return;
      started = true;
      box.hidden = false;
      box.innerHTML = "<p>Loading…</p>";
      start(box, function () { box.innerHTML = ""; box.hidden = true; });
    };
    if (tip) tip.addEventListener("toggle", go);
    go();
  }

  // the tools' own look, so they fit inside the tip boxes, on a phone too
  var style = document.createElement("style");
  style.textContent = [
    ".sh-tool { margin: 10px 0 12px; max-width: 42rem; min-width: 0; }",
    ".sh-tool [hidden] { display: none !important; }",
    ".sh-panel { min-width: 0; }",
    ".sh-tool-group { border: 1px solid rgba(127, 127, 127, 0.45); border-radius: 6px; padding: 6px 12px 4px; margin: 0 0 12px; min-width: 0; }",
    ".sh-tool-group > legend { font-weight: bold; padding: 0 4px; }",
    ".sh-tool p { margin: 0 0 8px; }",
    ".sh-tool-apps { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 4px 12px; margin: 0 0 10px; }",
    ".sh-tool-row { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: flex-end; margin: 0 0 8px; }",
    ".sh-tool-row > label { flex: 1 1 150px; min-width: 0; }",
    ".sh-tool-row > label.sh-tool-ck { flex: 0 1 auto; }",
    ".sh-tool input[type=text], .sh-tool select, .sh-tool textarea { font: inherit; width: 100%; max-width: 100%; box-sizing: border-box; padding: 4px 6px; }",
    ".sh-tool input[type=color] { display: block; width: 5em; height: 2em; box-sizing: border-box; }",
    ".sh-tool textarea.sh-tool-out { min-height: 9em; font-family: monospace; font-size: 0.85em; }",
    ".sh-tool button { font: inherit; padding: 4px 10px; cursor: pointer; }",
    ".sh-tool-preview { margin: 10px 0; overflow-x: auto; }",
    ".sh-tool-msgs .sh-tool-row > select { flex: 0 0 7.5em; }",
    ".sh-tool-msgs .sh-tool-row > input { flex: 1 1 150px; }"
  ].join("\n");
  document.head.appendChild(style);

  // a ?'s pop-up help floats above the ? (or under it if there's no room), the same as on the full tools' pages
  function place(e) {
    var h = e.target.closest ? e.target.closest(".sh-tool .tut-help") : null, pop = h && h.firstElementChild;
    if (!pop) return;
    var r = h.getBoundingClientRect();
    pop.style.left = Math.max(16, Math.min(r.left, window.innerWidth - 16 - pop.offsetWidth)) + "px";
    pop.style.top = (r.top - pop.offsetHeight - 4 < 8 ? r.bottom + 4 : r.top - pop.offsetHeight - 4) + "px";
  }
  document.addEventListener("mouseover", place);
  document.addEventListener("focusin", place);

  // ---------- 1. the mini Skin Builder ----------
  lazy("sh-tool-skin", function (box, fail) {
    need(FILES.skin, function () { return !!window.MegaskinSkin; }, function (err) {
      if (err) return fail();
      var skinLink = document.querySelector('link[href^="megaskin.css"]');
      fetch((skinLink && skinLink.getAttribute("href")) || "megaskin.css").then(function (r) { return r.text(); }).then(function (text) {
        var MS = window.MegaskinSkin, SK = MS.read(text), mine = pickedApp();
        var partOf = function (label) { return SK.parts.filter(function (p) { return p.label === label || p.label.indexOf(label + " (") === 0; })[0]; };
        box.innerHTML = '<p>Tick the apps you want:</p><div class="sh-tool-apps">' +
          APPS.map(function (a) { return '<label><input type="checkbox" value="' + a[0] + '"' + (a[0] === mine ? " checked" : "") + "> " + esc(a[1]) + "</label>"; }).join("") + "</div>" +
          '<div class="sh-tool-row"><label>Light and dark <select class="sh-tool-mode"><option value="both">Both, to match the reader</option><option value="light">Only light</option><option value="dark">Only dark</option></select></label><label class="sh-tool-ck"><input type="checkbox" class="sh-tool-notes"> With the notes <span class="tut-help" tabindex="0"><span>AO3 takes the notes out when you paste a skin in, so you don\'t need them there. Keep them if you\'re saving the CSS for yourself and want the notes to show what each part does.</span></span></label></div>' +
          '<p><button type="button" class="sh-tool-copy">Copy the skin CSS</button> <span class="sh-tool-note" role="status"></span></p>' +
          '<textarea class="sh-tool-out" readonly aria-label="Your skin\'s CSS"></textarea>' +
          '<p class="sh-tool-size"></p>' +
          "<p>Using profiles? Paste them at the end of the skin. The older looks, like Classic Twitter, and the other email looks are in the full tool.</p>" +
          '<p><a href="skin-builder.html">Open the full Skin Builder</a></p>';
        var out = box.querySelector(".sh-tool-out");
        var make = function () {
          var picked = [];
          Array.prototype.forEach.call(box.querySelectorAll(".sh-tool-apps input:checked"), function (i) {
            var app = APPS.filter(function (a) { return a[0] === i.value; })[0], p = app && partOf(app[2]);
            if (p && p.needs && picked.indexOf(p.needs) < 0) picked.push(p.needs);
            if (p && picked.indexOf(p) < 0) picked.push(p);
          });
          picked.sort(function (a, b) { return a.id - b.id; });
          var css = MS.build(SK, picked, "", "Skin Builder").css, mode = box.querySelector(".sh-tool-mode").value;
          if (mode === "light") css = MS.lightOnly(css);
          if (mode === "dark") css = MS.darkOnly(css);
          // without the notes (the default) it keeps just the first note, the one that says what's in the skin
          if (!box.querySelector(".sh-tool-notes").checked || MS.ao3Size(css) > MS.AO3_MAX) {
            var top = css.indexOf("*/") + 2;
            css = css.slice(0, top) + "\n\n" + MS.noNotes(css.slice(top));
          }
          out.value = css;
          box.querySelector(".sh-tool-size").textContent = (picked.length ? "" : "Just the core, with no apps. ") + n(MS.ao3Size(css)) + " characters, of the " + n(MS.AO3_MAX) + " AO3 allows.";
        };
        box.addEventListener("change", make);
        box.querySelector(".sh-tool-copy").addEventListener("click", function () { copyBox(out, box.querySelector(".sh-tool-note")); });
        make();
      }).catch(function (e) { if (window.console) console.error(e); fail(); });
    });
  });

  // ---------- 2. the mini Fic Builder ----------
  // what each app makes: a chat (up to four messages), one post, or an email
  var FIC = { imsg: ["imsg", "chat"], wa: ["wa", "chat"], gr: ["gr", "chat"], tw: ["twone", "post"], ig: ["igone", "post"], tb: ["tbone", "post"],
    mail: ["mail", "mail"], dc: ["dc", "chat"], fb: ["fbone", "post"], rd: ["rdone", "post"] };
  // whose picture or circle shows in each app's preview: 0 is Person 1 (or the poster), 1 is Person 2
  var LOOK = { imsg: [], wa: [], gr: [1], tw: [0], ig: [0], tb: [0], mail: [], dc: [0, 1], fb: [0], rd: [] };
  var SCOTT = "https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png";
  lazy("sh-tool-fic", function (box, fail) {
    need(FILES.profile, function () { return !!window.MegaskinProfile; }, function (err) {
      if (err) return fail();
      need(FILES.fic, function () { return !!window.MegaskinFB; }, function (err2) {
        if (err2 || !window.MegaskinFB) return fail();
        var F = window.MegaskinFB;
        var COLOUR_WORDS = ["orange", "grey", "pink", "teal", "blue", "purple", "red", "green", "mustard", "sea blue"];
        var colours = function (f, on) { return '<select data-f="' + f + '">' + COLOUR_WORDS.map(function (w, i) { return '<option value="' + (i + 1) + '"' + (String(i + 1) === on ? " selected" : "") + ">" + w.charAt(0).toUpperCase() + w.slice(1) + "</option>"; }).join("") + "</select>"; };
        // a person: their name, and a picture link, or a circle colour with initials
        // a person: their name (and handle, for a post), and a picture link, or a circle colour with initials.
        // A post only has the one person, the poster.
        var person = function (i, name, pic, col, ini) {
          return '<div class="sh-tool-p' + i + '"><div class="sh-tool-row"><label><span class="sh-tool-who">Person ' + (i + 1) + '</span> <input type="text" data-f="name' + i + '" value="' + esc(name) + '"></label>' +
            (i ? "" : '<label class="sh-tool-handle">Handle <input type="text" data-f="handle0" value="kipgrady"></label>') +
            '<label class="sh-tool-pic' + i + '">Their picture link (optional) <input type="text" data-f="pic' + i + '" placeholder="https://..." value="' + esc(pic) + '"></label></div>' +
            '<div class="sh-tool-row sh-tool-circle' + i + '"><label><span class="sh-tool-nopic">No picture? </span>Circle colour ' + colours("col" + i, col) + '</label><label>Initials <input type="text" data-f="ini' + i + '" value="' + esc(ini) + '"></label></div></div>';
        };
        var row = function (k, who, text) {
          return '<div class="sh-tool-row"><select data-f="who' + k + '" aria-label="Who sends message ' + (k + 1) + '"><option value="0"' + (who === 0 ? " selected" : "") + '>Person 1</option><option value="1"' + (who === 1 ? " selected" : "") + ">Person 2</option></select>" +
            '<input type="text" data-f="text' + k + '" value="' + esc(text) + '" aria-label="Message ' + (k + 1) + '" placeholder="Message ' + (k + 1) + ' (leave empty to skip)"></div>';
        };
        box.innerHTML = '<div class="sh-tool-row"><label>App <select data-f="app">' + APPS.map(function (a) { return '<option value="' + a[0] + '">' + esc(a[1]) + "</option>"; }).join("") + "</select></label>" +
          '<label class="sh-tool-ck sh-tool-dark"><input type="checkbox" data-f="dark" checked> Dark mode</label></div>' +
          person(0, "Kip", "", "7", "KG") + person(1, "Scott", SCOTT, "5", "SH") +
          '<div class="sh-tool-row" data-extra="imsg"><label class="sh-tool-ck"><input type="checkbox" data-f="sms"> Green bubbles for Person 1 (a text, not an iMessage)</label></div>' +
          '<div class="sh-tool-row" data-extra="wa"><label>Wallpaper <select data-f="bg">' + [["", "Default"], ["lilac", "Lilac"], ["night", "Night"], ["sage", "Sage"], ["sunset", "Sunset"], ["ocean", "Ocean"]].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + "</select></label></div>" +
          '<div class="sh-tool-row" data-extra="gr"><label>How far away <input type="text" data-f="far" value="282 feet away"></label></div>' +
          '<div class="sh-tool-row" data-extra="tw"><label class="sh-tool-ck"><input type="checkbox" data-f="verified" checked> Verified tick</label></div>' +
          '<div class="sh-tool-row" data-extra="ig"><label class="sh-tool-ck"><input type="checkbox" data-f="story" checked> Story ring round their picture</label></div>' +
          '<div class="sh-tool-row" data-extra="tb"><label>Notes <input type="text" data-f="notes" value="4,812"></label></div>' +
          '<div class="sh-tool-row" data-extra="mail"><label>Signature <input type="text" data-f="sig" value="Sent from my phone"></label></div>' +
          '<div class="sh-tool-row" data-extra="dc"><label>Channel name <input type="text" data-f="chan" value="general"></label></div>' +
          '<div class="sh-tool-row" data-extra="fb"><label>Reaction emoji <input type="text" data-f="reacts" value="👍❤️😆"></label><label>How many <input type="text" data-f="reactN" value="214"></label></div>' +
          '<div class="sh-tool-row" data-extra="rd"><label>Subreddit (no r/) <input type="text" data-f="sub" value="hockey"></label><label>Its colour ' + colours("subcol", "4") + "</label></div>" +
          '<div class="sh-tool-msgs" data-for="chat"><p>The messages (it&rsquo;s Person 1&rsquo;s phone):</p>' + row(0, 0, "Are you up?") + row(1, 1, "I am now.") + row(2, 0, "Good. Look outside.") + row(3, 1, "") + "</div>" +
          '<div data-for="post">' +
          '<div class="sh-tool-row"><label>The post <input type="text" data-f="post" value="First post with the Megaskin!"></label></div>' +
          '<div class="sh-tool-row"><label>A picture link (optional) <input type="text" data-f="photo" placeholder="https://..."></label><label>Describe the picture <input type="text" data-f="photoAlt" placeholder="What it shows"></label></div></div>' +
          '<div data-for="mail"><div class="sh-tool-row"><label>Subject <input type="text" data-f="subject" value="Hello"></label></div>' +
          '<div class="sh-tool-row"><label>The email <textarea data-f="body" rows="4">Just testing the Megaskin.\n\nKip</textarea></label></div></div>' +
          '<div class="sh-tool-preview"></div>' +
          '<p><button type="button" class="sh-tool-copy">Copy the HTML</button> <span class="sh-tool-note" role="status"></span></p>' +
          '<textarea class="sh-tool-out" readonly aria-label="Your HTML"></textarea>' +
          "<p>It needs <span class='sh-tool-needs'>the CSS for iMessage</span> in your skin. More people, profiles, reactions, replies and everything else are in the full tool.</p>" +
          '<p><a href="fic-builder.html">Open the full Fic Builder</a></p>';
        var get = function (k) { return box.querySelector('[data-f="' + k + '"]'); };
        get("app").value = FIC[pickedApp()] ? pickedApp() : "imsg";
        var make = function () {
          var app = get("app").value, what = FIC[app], st = F.start();
          Array.prototype.forEach.call(box.querySelectorAll("[data-for]"), function (d) { d.hidden = d.getAttribute("data-for") !== what[1]; });
          // Grindr and the plain email window only come in one look
          box.querySelector(".sh-tool-dark").hidden = app === "gr" || app === "mail";
          // one or two extras for each app, to show there's more to change
          Array.prototype.forEach.call(box.querySelectorAll("[data-extra]"), function (d) { d.hidden = d.getAttribute("data-extra") !== app; });
          box.querySelector(".sh-tool-needs").textContent = "the CSS for " + APPS.filter(function (a) { return a[0] === app; })[0][1];
          // a post has just the poster, with their handle
          box.querySelector(".sh-tool-p1").hidden = what[1] === "post";
          box.querySelector(".sh-tool-handle").hidden = !/^(tw|ig|tb)$/.test(app); // Facebook and Reddit show just the name
          var whoLabels = box.querySelectorAll(".sh-tool-who");
          whoLabels[0].textContent = what[1] === "post" ? "Poster" : app === "mail" ? "From" : "Person 1";
          whoLabels[1].textContent = app === "mail" ? "To" : "Person 2";
          // only what shows in that app: some don't show pictures at all (Email, or the phone owner in Grindr),
          // Grindr keeps to circles as its pictures are so small, and Instagram and Tumblr show the handle, not the name
          var look = LOOK[app];
          [0, 1].forEach(function (i) {
            box.querySelector(".sh-tool-pic" + i).hidden = look.indexOf(i) < 0 || app === "gr";
            box.querySelector(".sh-tool-circle" + i).hidden = look.indexOf(i) < 0;
          });
          Array.prototype.forEach.call(box.querySelectorAll(".sh-tool-nopic"), function (d) { d.hidden = app === "gr"; });
          box.querySelector('[data-f="name0"]').parentNode.hidden = app === "ig" || app === "tb";
          var people = [0, 1].map(function (i) {
            var c = F.char(get("name" + i).value.trim() || "Person " + (i + 1)), pic = get("pic" + i).value.trim();
            c.colour = get("col" + i).value; c.initials = get("ini" + i).value.trim();
            if (i === 0 && what[1] === "post") c.handle = c.ighandle = c.tbhandle = get("handle0").value.trim();
            // Grindr's pictures are too small to show much, so it keeps to the circle colour and initials
            if (pic && app !== "gr") { c.pic = pic; c.alt = "Profile picture of " + c.name; }
            st.cast.push(c);
            return c;
          });
          var b = F.block(what[0]);
          st.blocks.push(b);
          b.pov = people[0].id;
          b.theme = get("dark").checked && app !== "gr" && app !== "mail" ? "theme-dark" : "";
          if (what[1] === "chat") {
            if (app === "imsg" || app === "wa" || app === "gr") b.title = people[1].name;
            if (app === "dc") b.title = get("chan").value.trim() || "general";
            if (app === "wa") b.bg = get("bg").value;
            if (app === "gr") b.sub = get("far").value.trim();
            for (var k = 0; k < 4; k++) {
              var tx = get("text" + k).value.trim();
              if (!tx) continue;
              var cm = F.msg(people[+get("who" + k).value].id, tx, "");
              if (app === "imsg" && cm.from === people[0].id) cm.sms = get("sms").checked;
              b.msgs.push(cm);
            }
          } else if (what[1] === "post") {
            var m = F.msg(people[0].id, get("post").value.trim(), "");
            var ph = get("photo").value.trim();
            if (ph) { m.photos = [{ url: ph, alt: get("photoAlt").value.trim() }]; m.hasPics = true; }
            if (app === "tw") m.verified = get("verified").checked;
            if (app === "ig") m.story = get("story").checked;
            if (app === "tb") m.notes = get("notes").value.trim();
            if (app === "fb") { m.fbReacts = get("reacts").value.trim(); m.fbN = get("reactN").value.trim(); }
            if (app === "rd") { b.rdSub = get("sub").value.trim() || "hockey"; b.rdSubCol = get("subcol").value; }
            b.msgs.push(m);
          } else {
            b.sig = get("sig").value.trim();
            b.mails[0].from = people[0].id;
            b.mails[0].to = people[1].name;
            b.subject = get("subject").value.trim();
            b.mails[0].body = get("body").value;
          }
          var html = F.html(st);
          box.querySelector(".sh-tool-preview").innerHTML = html;
          box.querySelector(".sh-tool-out").value = html;
        };
        box.addEventListener("input", make);
        box.addEventListener("change", make);
        box.querySelector(".sh-tool-copy").addEventListener("click", function () { copyBox(box.querySelector(".sh-tool-out"), box.querySelector(".sh-tool-note")); });
        // picking another app at the top of the page switches this one too
        Array.prototype.forEach.call(document.querySelectorAll("[data-pick]"), function (btn) {
          btn.addEventListener("click", function () { var k = btn.getAttribute("data-pick"); if (FIC[k]) { get("app").value = k; make(); } });
        });
        make();
      });
    });
  });

  // ---------- 3. the mini Profile Maker ----------
  lazy("sh-tool-profile", function (box, fail) {
    need(FILES.profile, function () { return !!window.MegaskinProfile; }, function (err) {
      if (err) return fail();
      need(FILES.fic, function () { return !!window.MegaskinFB; }, function (err2) {
        if (err2 || !window.MegaskinFB) return fail();
        var MP = window.MegaskinProfile, F = window.MegaskinFB;
        box.innerHTML = '<fieldset class="sh-tool-group"><legend>Who they are</legend><div class="sh-tool-row"><label>Name <input type="text" data-f="name" value="Charlie"></label><label>Handle <input type="text" data-f="handle" value="Jockles"></label></div></fieldset>' +
          '<fieldset class="sh-tool-group"><legend>Their picture</legend><div class="sh-tool-row"><label>Picture link (optional) <input type="text" data-f="pic" placeholder="https://..."></label></div>' +
          '<p>No picture? Their initials go in a circle instead:</p><div class="sh-tool-row"><label>Initials <input type="text" data-f="initials" value="C | J"></label><label>Circle colour <input type="color" data-f="piccol" value="#1d6a10"></label></div></fieldset>' +
          '<fieldset class="sh-tool-group"><legend>Name colour</legend><div class="sh-tool-row"><label>The colour of their name in group chats <input type="color" data-f="namecol" value="#5f9a4c"></label></div></fieldset>' +
          '<fieldset class="sh-tool-group"><legend>How it looks</legend>' +
          '<div class="sh-tool-preview"></div>' +
          '<p><button type="button" class="sh-tool-copy">Copy the profile CSS</button> <span class="sh-tool-note" role="status"></span></p>' +
          '<textarea class="sh-tool-out" readonly aria-label="Your profile\'s CSS"></textarea>' +
          "<p>This is a whole profile, the same as the full Profile Maker writes, and it works in every app. Paste it at the end of your skin.</p>" +
          "<p>Then, in the HTML, use the one class <code class='sh-tool-class'>pfp-charlie</code> wherever their name, handle or picture goes, in place of typing them.</p>" +
          "</fieldset>" +
          "<p>Different pictures or names in each app, more accounts, ticks, Discord tags and more are in the full tool.</p>" +
          '<p><a href="profile-maker.html">Open the full Profile Maker</a></p>';
        var get = function (k) { return box.querySelector('[data-f="' + k + '"]').value.trim(); };
        var style = document.createElement("style");
        document.head.appendChild(style);
        var make = function () {
          var name = get("name") || "Character";
          var out = MP.css({ name: name, slug: name, pic: get("pic"), piccol: get("piccol"), initials: get("initials"), namecol: get("namecol"), handle: get("handle"), apps: {} });
          box.querySelector(".sh-tool-out").value = out.css;
          box.querySelector(".sh-tool-class").textContent = out.p;
          // the preview: a WhatsApp group message (it shows the picture and the name colour) and a tweet, with their profile
          style.textContent = out.css;
          var st = F.start(), you = F.char("Kip"), them = F.char(name);
          you.colour = "7"; you.initials = "KG";
          them.kind = "new"; them.prof.slug = out.slug; them.prof.handle = get("handle");
          st.cast.push(you, them);
          var chat = F.block("wa");
          chat.pov = you.id; chat.group = true; chat.title = "The team"; chat.theme = "theme-dark";
          chat.msgs.push(F.msg(them.id, "Who's driving tonight?", ""));
          var tweet = F.block("twone");
          tweet.theme = "theme-dark";
          tweet.msgs.push(F.msg(them.id, "Game day!", ""));
          st.blocks.push(chat, tweet);
          box.querySelector(".sh-tool-preview").innerHTML = F.html(st);
        };
        box.addEventListener("input", make);
        box.querySelector(".sh-tool-copy").addEventListener("click", function () { copyBox(box.querySelector(".sh-tool-out"), box.querySelector(".sh-tool-note")); });
        make();
      });
    });
  });
})();
