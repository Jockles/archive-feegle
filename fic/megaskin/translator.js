// Add Translations: paste a work, pick words, add translations and easter eggs,
// and get the HTML from the Just the Translations chapter back out.
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var box = $("tb-box"), out = $("tb-html"), startBox = $("tb-start"), panel = $("tb-panel"), KEEP = "translation-builder";

  // only the formatting AO3 allows is kept (the same as the Fic Builder's story box)
  var TAGS = { P: "p", DIV: "p", BR: "br", EM: "em", I: "em", STRONG: "strong", B: "strong", U: "u", S: "s", STRIKE: "s", DEL: "s",
    A: "a", BLOCKQUOTE: "blockquote", H1: "h2", H2: "h2", H3: "h3", H4: "h4", H5: "h4", H6: "h4", UL: "ul", OL: "ol", LI: "li", HR: "hr" };
  var BLOCKS = /^(p|blockquote|h2|h3|h4|ul|ol|hr)$/;
  function clean(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    function walk(node) {
      var o = "";
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { o += esc(n.nodeValue.replace(/​/g, "").replace(/[\s ]+/g, " ")); return; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|META|TITLE|LINK|XML)$/.test(n.tagName)) return;
        if (n.tagName === "IMG") {
          var src = n.getAttribute("src") || "";
          if (/^https?:/i.test(src)) o += '<img src="' + esc(src) + '" alt="' + esc(n.getAttribute("alt") || "") + '">';
          return;
        }
        var tag = TAGS[n.tagName], inner = walk(n), st = n.getAttribute("style") || "";
        if (n.tagName === "SPAN" && n.classList.contains("fake-link")) { o += '<span class="fake-link">' + inner + "</span>"; return; }
        // the same skin's still picture that turns into a GIF (two pictures, in a paragraph or a gif-container)
        var gs = /^(DIV|P)$/.test(n.tagName) && n.querySelectorAll("img.gif-static"), ga = gs && n.querySelectorAll("img.gif-animated");
        if (gs && gs.length === 1 && ga.length === 1 && !n.textContent.trim()) {
          var im = function (x) { var src = x.getAttribute("src") || ""; return /^https?:/i.test(src) ? '<img src="' + esc(src) + '" alt="' + esc(x.getAttribute("alt") || "") + '">' : ""; };
          var still = im(gs[0]), gif = im(ga[0]);
          if (still && gif) { o += "<p>" + tlLink(still, gif, "pic") + "</p>"; return; }
        }
        // the other hover translation skin's markup: hover-word, original, replacement
        if (n.tagName === "SPAN" && n.classList.contains("hover-word")) {
          var ho = n.querySelector(".original"), hr = n.querySelector(".replacement");
          var hw = ho && hr ? [walk(ho).trim(), walk(hr).trim()] : ["", ""];
          o += !ho || !hr ? inner : hw[0] && hw[1] ? tlLink(hw[0], hw[1], "") : hw[0] || hw[1]; return;
        }
        // Google Docs and Word mark bold, italic, underline and crossed-out words with styles
        if (!tag || tag === "strong" && /font-weight:\s*(normal|400)/.test(st)) {
          if (/font-weight:\s*(bold|[6-9]00)/.test(st)) inner = "<strong>" + inner + "</strong>";
          if (/font-style:\s*italic/.test(st)) inner = "<em>" + inner + "</em>";
          if (/text-decoration[^;]*underline/.test(st)) inner = "<u>" + inner + "</u>";
          if (/text-decoration[^;]*line-through/.test(st)) inner = "<s>" + inner + "</s>";
          o += inner; return;
        }
        if (tag === "br" || tag === "hr") { o += "<" + tag + ">"; return; }
        if (tag === "a" && n.classList.contains("tl")) {
          var or = n.querySelector(".orig"), tn = n.querySelector(".tltn");
          if (!or || !tn) { o += inner; return; }
          var tc = tn.cloneNode(true); tc.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
          // the words stay inline
          var inline = function (x) { return x.replace(/<\/?(p|h2|h3|h4|blockquote|ul|ol|li|hr|br)>/g, " ").replace(/\s+/g, " ").trim(); };
          var ow = inline(walk(or)), tw = inline(walk(tc));
          o += ow && tw ? tlLink(ow, tw, n.classList.contains("pic") ? "pic" : n.classList.contains("egg") ? "egg" : "") : ow; return;
        }
        if (tag === "a") {
          var href = n.getAttribute("href") || "";
          o += /^(https?:|mailto:)/i.test(href) ? '<a href="' + esc(href) + '">' + inner + "</a>" : inner; return;
        }
        o += "<" + tag + ">" + inner + "</" + tag + ">";
      });
      return o;
    }
    return walk(d);
  }
  // kind: "" for a translation, "egg" for an easter egg, "pic" for a picture that swaps
  function tlLink(shown, hidden, kind) {
    return '<a class="tl' + (kind ? " " + kind : "") + '" href="#t"><span class="orig">' + shown + '</span><span class="tltn"><span class="hide"> (</span>' + hidden + '<span class="hide">)</span></span></a>';
  }
  function start() { var n = parseInt(startBox.value, 10); return n > 0 ? n : 0; }

  // the HTML: one paragraph a line, loose words put in paragraphs, translations numbered in order
  var count = 0;
  function makeHTML() {
    var d = document.createElement("div"), lines = [], loose = "";
    d.innerHTML = clean(box.innerHTML);
    function flush() {
      if (loose.replace(/<br>/g, "").trim()) lines.push("<p>" + loose.trim().replace(/^(<br>)+|(<br>)+$/g, "") + "</p>");
      loose = "";
    }
    d.childNodes.forEach(function (n) {
      var tag = n.nodeType === 1 ? n.tagName.toLowerCase() : "";
      if (BLOCKS.test(tag)) {
        flush();
        if (tag !== "hr" && !n.textContent.trim() && !n.querySelector("img")) return;
        if (/^(ul|ol|blockquote)$/.test(tag) && n.querySelector("li, p")) {
          lines.push("<" + tag + ">");
          n.childNodes.forEach(function (k) { if (k.nodeType === 1 && (k.textContent.trim() || k.querySelector("img"))) lines.push("  " + k.outerHTML); });
          lines.push("</" + tag + ">");
        } else lines.push(n.outerHTML);
      } else loose += n.nodeType === 1 ? n.outerHTML : esc(n.nodeValue);
    });
    flush();
    var n = start(); count = 0;
    return lines.join("\n").replace(/href="#t\d*"/g, function () { n += 1; count += 1; return 'href="#t' + n + '"'; });
  }

  // HTML pasted or typed into the HTML box is read back into the box above
  function readBack(html) {
    var nums = [];
    html.replace(/href="#t(\d+)"/g, function (a, n) { nums.push(+n); });
    if (nums.length) startBox.value = Math.min.apply(null, nums) - 1;
    box.innerHTML = clean(html) || "<p><br></p>";
  }

  function update(fromOut) {
    var html = makeHTML();
    if (!fromOut) out.value = html;
    $("tb-preview").innerHTML = html;
    var s = start();
    $("tb-count").textContent = !count ? "No translations yet." :
      (count === 1 ? "1 translation, #t" + (s + 1) : count + " translations, #t" + (s + 1) + " to #t" + (s + count)) + ".";
    try { localStorage.setItem(KEEP, JSON.stringify({ html: box.innerHTML, start: startBox.value })); } catch (e) {}
  }

  // ---- translations and easter eggs ----
  var saved = null, editing = null;
  function closePanel() { panel.hidden = true; saved = editing = null; }
  function openPanel(egg) {
    var sel = document.getSelection(), r = sel.rangeCount ? sel.getRangeAt(0) : null;
    if (!r || !box.contains(r.commonAncestorContainer)) { r = null; }
    var at = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    var a = at && at.closest && at.closest("a.tl");
    if (a && box.contains(a) && a.classList.contains("pic")) { openPic(a, true); return; }
    if (a && box.contains(a)) {
      // the cursor is in one: change it or take it off
      editing = a; saved = null;
      var tn = a.querySelector(".tltn").cloneNode(true); tn.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
      $("tb-words").textContent = a.querySelector(".orig").textContent;
      $("tb-tl").value = tn.textContent;
      $("tb-egg").checked = a.classList.contains("egg");
      $("tb-off").hidden = false;
    } else {
      if (!r || r.collapsed || !r.toString().trim()) { $("tb-msg").textContent = "Select some words first."; return; }
      // keep it to one paragraph: a selection that runs on stops at the end of the first one
      var BLK = "p, h2, h3, h4, li, blockquote, div";
      var blockOf = function (n) { var e = n.nodeType === 1 ? n : n.parentNode; e = e && e.closest(BLK); return e && e !== box && box.contains(e) ? e : null; };
      var sb = blockOf(r.startContainer);
      if (!sb && r.startContainer === box) { var f = box.childNodes[r.startOffset]; if (f && f.nodeType === 1 && f.matches(BLK)) { sb = f; r.setStart(f, 0); } }
      if (sb && !sb.contains(r.endContainer)) r.setEnd(sb, sb.childNodes.length);
      if (!r.toString().trim()) { $("tb-msg").textContent = "Select some words first."; return; }
      saved = r.cloneRange(); editing = null;
      $("tb-words").textContent = r.toString().trim();
      $("tb-tl").value = "";
      $("tb-egg").checked = egg;
      $("tb-off").hidden = true;
    }
    $("tb-msg").textContent = "";
    panel.hidden = false;
    $("tb-tl").focus();
  }
  function addTl() {
    var hid = $("tb-tl").value.trim(), egg = $("tb-egg").checked;
    if (editing) {
      if (!hid) unwrap(editing);
      else { editing.querySelector(".tltn").innerHTML = '<span class="hide"> (</span>' + esc(hid) + '<span class="hide">)</span>'; editing.classList.toggle("egg", egg); }
    } else if (saved && hid) {
      var w = document.createElement("span");
      w.innerHTML = tlLink("", esc(hid), egg ? "egg" : "");
      var link = w.firstChild, words = saved.extractContents();
      // only the words go in: any paragraph caught up in them is opened out
      words.querySelectorAll("p, h2, h3, h4, li, blockquote, div").forEach(function (x) { while (x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
      // a translation inside a translation is taken off, keeping its words
      words.querySelectorAll("a.tl").forEach(function (x) { var o = x.querySelector(".orig"); x.replaceWith.apply(x, o ? Array.prototype.slice.call(o.childNodes) : []); });
      link.querySelector(".orig").appendChild(words);
      saved.insertNode(link);
    } else return;
    closePanel();
    update();
  }
  function unwrap(a) {
    var o = a.querySelector(".orig");
    if (o) while (o.firstChild) a.parentNode.insertBefore(o.firstChild, a);
    a.remove();
  }
  // ---- pictures: a plain picture, or a picture swap (a still that turns into a GIF) ----
  var picAt = null, picEditing = null, picSwap = false;
  function openPic(el, swap) {
    closePanel();
    var sel = document.getSelection();
    picAt = sel.rangeCount && box.contains(sel.getRangeAt(0).commonAncestorContainer) ? sel.getRangeAt(0).cloneRange() : null;
    picEditing = el || null; picSwap = swap;
    var i1 = el && (el.tagName === "IMG" ? el : el.querySelector(".orig img")), i2 = el && el.tagName !== "IMG" && el.querySelector(".tltn img");
    $("tb-still").value = i1 ? i1.getAttribute("src") : "";
    $("tb-gif").value = i2 ? i2.getAttribute("src") : "";
    $("tb-alt").value = i1 ? i1.getAttribute("alt") : "";
    $("tb-gif-row").hidden = !swap;
    $("tb-pic-what").textContent = swap ? "A still picture that turns into a GIF (or any other picture) when readers hover over or tap it." : "A picture in the story.";
    $("tb-still-label").textContent = swap ? "Link to the still picture:" : "Link to the picture:";
    $("tb-pic-off").hidden = !el;
    $("tb-msg").textContent = $("tb-pic-msg").textContent = "";
    $("tb-pic").hidden = false;
    $("tb-still").focus();
  }
  function closePic() { $("tb-pic").hidden = true; picAt = picEditing = null; }
  function img(src, alt) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '">'; }
  function addPic() {
    var still = $("tb-still").value.trim(), gif = $("tb-gif").value.trim(), alt = $("tb-alt").value.trim();
    if (!/^https?:/i.test(still) || picSwap && !/^https?:/i.test(gif)) { $("tb-pic-msg").textContent = "Picture links need to start with https://"; return; }
    var w = document.createElement("span");
    w.innerHTML = picSwap ? tlLink(img(still, alt), img(gif, alt), "pic") : img(still, alt);
    var el = w.firstChild;
    if (picEditing) picEditing.replaceWith(el);
    else {
      // a picture gets its own paragraph, after the one the cursor is in
      var at = picAt && (picAt.startContainer.nodeType === 1 ? picAt.startContainer : picAt.startContainer.parentNode);
      var blk = at && at.closest && at.closest("p, h2, h3, h4, li, blockquote");
      if (!blk || !box.contains(blk)) blk = box.lastElementChild;
      var para = document.createElement("p"); para.appendChild(el);
      if (blk && !blk.textContent.trim() && !blk.querySelector("img")) blk.replaceWith(para);
      else if (blk) blk.parentNode.insertBefore(para, blk.nextSibling);
      else box.appendChild(para);
    }
    closePic();
    update();
  }
  $("tb-pic-add").onclick = addPic;
  $("tb-pic-off").onclick = function () { if (picEditing) picEditing.remove(); closePic(); update(); };
  $("tb-pic-cancel").onclick = closePic;
  $("tb-pic").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); addPic(); }
    if (e.key === "Escape") closePic();
  });

  $("tb-add").onclick = addTl;
  $("tb-off").onclick = function () { if (editing) unwrap(editing); closePanel(); update(); };
  $("tb-cancel").onclick = closePanel;
  $("tb-tl").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); addTl(); }
    if (e.key === "Escape") closePanel();
  });

  // ---- the formatting buttons ----
  document.querySelector(".tb-bar").addEventListener("mousedown", function (e) { if (e.target.closest("button")) e.preventDefault(); });
  document.querySelector(".tb-bar").addEventListener("click", function (e) {
    var bt = e.target.closest("button[data-cmd]");
    if (!bt) return;
    var cmd = bt.getAttribute("data-cmd");
    if (cmd === "tl" || cmd === "egg") { closePic(); openPanel(cmd === "egg"); return; }
    if (cmd === "img" || cmd === "pic") { openPic(null, cmd === "pic"); return; }
    if (!box.contains(document.getSelection().anchorNode)) box.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    if (cmd === "removeFormat") {
      var s = document.getSelection(), r = s.rangeCount ? s.getRangeAt(0) : null;
      if (r) box.querySelectorAll("a.tl").forEach(function (a) { if (r.intersectsNode(a)) unwrap(a); });
      document.execCommand("removeFormat", false, null);
      document.execCommand("unlink", false, null);
    } else if (cmd === "link") {
      var url = prompt("The web address for the link:", "https://");
      if (url && /^(https?:|mailto:)/i.test(url.trim())) document.execCommand("createLink", false, url.trim());
    } else if (/^(h3|blockquote|p)$/.test(cmd)) document.execCommand("formatBlock", false, cmd);
    else document.execCommand(cmd, false, null);
    update();
  });

  // ---- the box ----
  box.addEventListener("click", function (e) {
    if (e.target.tagName !== "IMG") return;
    var a = e.target.closest("a.tl.pic");
    openPic(a || e.target, !!a);
  });
  box.addEventListener("focus", function () { document.execCommand("defaultParagraphSeparator", false, "p"); });
  box.addEventListener("input", function () { update(); });
  // pasted writing is tidied first. HTML code (like a chapter's HTML from AO3) is read as HTML.
  box.addEventListener("paste", function (e) {
    e.preventDefault();
    var d = e.clipboardData, html = d.getData("text/html"), text = d.getData("text/plain");
    if (!html && /<\/(p|a|em|strong|i|b)>|<br\s*\/?>/i.test(text)) html = text;
    // pasted into an empty box, its translations keep their numbers
    var nums = []; (html || "").replace(/href="#t(\d+)"/g, function (a, n) { nums.push(+n); });
    if (nums.length && !box.textContent.trim()) startBox.value = Math.min.apply(null, nums) - 1;
    if (!html) html = text.split(/\r?\n\s*\r?\n/).map(function (p) { return "<p>" + esc(p).replace(/\r?\n/g, "<br>") + "</p>"; }).join("");
    document.execCommand("insertHTML", false, clean(html));
    update();
  });
  out.addEventListener("input", function () { readBack(out.value); update(true); });
  startBox.addEventListener("input", function () { update(); });

  $("tb-copy").onclick = function () {
    out.select();
    var done = function () { $("tb-copied").textContent = "Copied."; setTimeout(function () { $("tb-copied").textContent = ""; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(out.value).then(done, function () { document.execCommand("copy"); done(); });
    else { document.execCommand("copy"); done(); }
  };
  $("tb-clear").onclick = function () {
    if (!confirm("Clear the box and start again?")) return;
    box.innerHTML = "<p><br></p>"; startBox.value = 0; closePanel(); update();
  };

  // carry on where you left off
  try {
    var k = JSON.parse(localStorage.getItem(KEEP) || "null");
    if (k) { box.innerHTML = clean(k.html) || "<p><br></p>"; startBox.value = k.start || 0; }
  } catch (e) {}
  update();
})();
