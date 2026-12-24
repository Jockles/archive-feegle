// The Megaskin Fic Builder. Everything happens in the reader's browser:
// nothing typed here is sent anywhere. Work is kept in this browser's storage
// and can be saved to a file and opened again.
//
// How it fits together:
//   S            everything typed in: the cast and the chats (blocks)
//   ...HTML()    turn S into the HTML, one function per app
//   castCard(), blockCard(), msgRow()   draw the boxes on the left
//   data-bind    each box says which bit of S it fills in, e.g. "blocks.2.msgs.0.text"
//   data-act     each button says what it does, e.g. "msg-del:2:0" (block 2, message 0)
// Chats (iMessage, WhatsApp) are a list of messages.
// A Twitter/X thread or timeline is a list of tweets, kept in the same msgs list,
//   HELP         the help under each box, shown when Help text is pressed
// To add a new app: a newBlock() default, an ...HTML() function, a line in
// allHTML(), and a button on the page.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "megaskin-fic-builder";
  var MP = window.MegaskinProfile;
  var MS = window.MegaskinSkin;
  // false on other pages (like Start Here), which only use the HTML-making part through window.MegaskinFB
  var PAGE = !!$("fb-blocks");
  function on(type, f, o) { if (PAGE) document.addEventListener(type, f, o); }

  var EXAMPLES = [
    ["shane", "Shane"], ["ilya", "Ilya"], ["luca", "Luca"], ["rose", "Rose"],
    ["yuna", "Yuna"], ["hayden", "Hayden"], ["zim", "Jack Zimmerman"], ["holster", "Holster"], ["stan", "Stan"]
  ];
  var COLOURS = { 1: "#b8651f", 2: "#5f6368", 3: "#b03a6f", 4: "#1f8a72", 5: "#2f68c8",
    6: "#7b52c4", 7: "#c0392b", 8: "#4a8a25", 9: "#9a7412", 10: "#1f7fa3" };
  var COLOUR_NAMES = { 1: "orange", 2: "grey", 3: "pink", 4: "teal", 5: "blue", 6: "purple", 7: "red", 8: "green", 9: "mustard", 10: "sea blue" };
  var BACKGROUNDS = ["", "beige", "black", "blush", "dusk", "forest", "lilac", "navy", "night",
    "ocean", "plum", "sage", "sky", "slate", "sunset", "white"];
  var KINDS = {
    imsg: "iMessage chat",
    wa: "WhatsApp chat",
    gr: "Grindr chat",
    grprof: "Grindr profile",
    grgrid: "Grindr people nearby",
    twfeed: "Twitter/X timeline",
    twthread: "Twitter/X tweet and replies",
    twone: "Twitter/X single tweets",
    twdm: "Twitter/X DM",
    igfeed: "Instagram feed",
    igone: "Instagram single posts",
    igdm: "Instagram DM",
    tbfeed: "Tumblr dashboard",
    tbone: "Tumblr post",
    tbold: "Old style Tumblr post",
    mail: "Email",
    dc: "Discord channel",
    dcdm: "Discord DM",
    fbfeed: "Facebook feed",
    fbone: "Facebook posts",
    fbm: "Messenger chat",
    rdthread: "Reddit thread",
    rdfeed: "Reddit subreddit",
    rdone: "Reddit posts",
    text: "Story text",
    raw: "HTML, as it was"
  };
  // a box's name, by its look too: "Classic Twitter 2012-15 timeline", "Gmail". For headings and lists only, never saved
  function kindName(b) {
    var n = KINDS[b.type] || b.type, e = b.era || "", f = b.fbLook || "", l = b.look || "";
    var tw = { tw2012: "2012-15", tw2016: "2016-19", tw2020: "2020-23" }[e], ig = { igc12: "2012-16", igc16: "2016-20" }[e], fb = { fbc13: "2013-16", fbc17: "2017-19" }[f];
    if (tw && /^Twitter\/X /.test(n)) return (e === "tw2020" ? "" : "Classic ") + "Twitter " + tw + " " + n.slice(10); // the blue bird look is in the normal module, so it isn't "Classic"
    if (ig && /^Instagram /.test(n)) return "Classic Instagram " + ig + n.slice(9);
    if (fb && /^Facebook /.test(n)) return "Classic Facebook " + fb + n.slice(8);
    if (b.type === "mail") return l === "gm" ? "Gmail" : /^hm/.test(l) ? "Hotmail" : /^ym/.test(l) ? "Yahoo Mail" : /^ol/.test(l) ? "Outlook" : n;
    return n;
  }
  // email's Three quarter size, like a window on a computer: its class is only written here
  var MAIL_WINDOW = "window";
  // an opened email, on its own or answering an earlier one
  function isMail(b) { return b.type === "mail"; }
  function isChat(b) { return b.type === "imsg" || b.type === "wa" || b.type === "twdm" || b.type === "igdm" || b.type === "fbm" || b.type === "gr" || isDc(b); }
  // Discord: a server channel, or a DM (one-to-one or a group)
  function isDc(b) { return b.type === "dc" || b.type === "dcdm"; }
  function dcDmChan(ch) { return /^(dm|at-symbol|dm-none|group|group-none)$/.test(ch || ""); }

  // ---------- state ----------

  var S;
  var uid = 0;
  function nid(p) { uid += 1; return p + Date.now().toString(36) + uid; }

  // one empty box of differences for each app the Profile Maker knows
  // a phone wallpaper for each chat app: Default (the app's own), an image, a colour, or a gradient of two colours
  function wallsBlank() { var o = {}; MP.WALLS.forEach(function (k) { o[k] = { mode: "", pic: "", col: "#dfeaf6", g1: "#fdf1d6", g2: "#f6d5c2", grad: "" }; }); return o; }
  var WALL_DEF = { imsg: "#ffffff", wa: "#efeae2 url(https://images.squidge.org/images/2026/11/18/whatsapp-bck-light.jpg) center / cover", twdm: "#ffffff", igdm: "#ffffff" };
  // older saved work: its one WhatsApp wallpaper becomes the WhatsApp entry
  function oldWalls(p) {
    p.walls = wallsBlank();
    var w = p.walls.wa, g = MP.pic(p.wallpic) && !MP.url(p.wallpic);
    if (g) { w.mode = "gradient"; w.grad = p.wallpic; }
    else if (MP.url(p.wallpic)) { w.mode = "image"; w.pic = p.wallpic; w.imgcol = p.wallcolon ? p.wallcol : ""; }
    else if (p.wallcolon) { w.mode = "colour"; w.col = p.wallcol; }
  }
  function appsBlank() { var o = {}; MP.APPS.forEach(function (a) { o[a.key] = {}; }); return o; }
  function newProfile(name) {
    return { slug: "", slugTouched: false, pic: "", piccol: "#c06a1f", initials: "", namecol: "#d2782a", handle: "", email: "",
      apps: appsBlank(), namecoldarkon: false, namecoldark: "#9db4e8", dccolon: false, dccol: "#e8734a", dccoldarkon: false, dccoldark: "#f0a07e", dctag: "", dctagemoji: "", dctagpic: "", tbsq: false, tbchecks: "", ticks: {}, alts: [],
      saved: [], accounts: [], wallcolon: false, wallcol: "#dfeaf6", wallpic: "", walls: wallsBlank() };
  }
  function newChar(name, kind) {
    // pick the first colour no other one-off is using
    var used = S ? S.cast.filter(function (c) { return c.kind === "oneoff"; }).map(function (c) { return +c.colour; }) : [];
    var col = 1;
    for (var i = 1; i <= 10; i++) if (used.indexOf(i) < 0) { col = i; break; }
    return { id: nid("c"), name: name || "", kind: kind || "oneoff", example: "shane", colour: String(col),
      showInitials: true, initials: "", pic: "", alt: "", num: "", handle: "", prof: newProfile() };
  }
  function newMsg(from, text, time) {
    return { id: nid("m"), from: from || "", text: text || "", time: time || "", open: false,
      reacts: [], waReacts: "", waCount: "", tick: "read", edited: false, status: "", sms: false, big: false,
      replyTo: "", photos: [], link: null,
      // Twitter/X bits
      acc: "", verified: false, label: "", qName: "", qHandle: "", qText: "", note: "", date: "",
      reposts: "", likes: "", replies: "", liked: false, reposted: false, poll: "", pollinfo: "",
      vUrl: "", vTitle: "", vDesc: "", warn: false,
      views: "", saved: false, saveClick: false, likeClick: true, locked: false, noRepost: false, fan: "", fanMask: false, voice: "", call: "", missed: false, callLen: "", callTitle: "", callBack: false, contact: "", fwd: false, pollTap: false, pollVote: "0", pollShowVote: false, pollVoted: "0" };
  }
  // the group's picture in the WhatsApp header: a one-off circle, set up the same way
  function newGroupPic() { return { colour: "5", showInitials: true, initials: "", pic: "", alt: "", land: false }; }
  function newBlock(type) {
    var b = { id: nid("b"), type: type };
    var pov = S.cast[0] ? S.cast[0].id : "";
    b.pov = pov; b.group = false; b.title = ""; b.sub = type === "imsg" ? "iMessage" : type === "igdm" || type === "fbm" ? "Active now" : "online";
    b.theme = ""; b.width = ""; b.scroll = ""; b.bar = "empty"; b.barText = "";
    b.bg = ""; b.pics = true; b.header = "simple"; b.gp = newGroupPic(); b.script = ""; b.msgs = []; b.open = true;
    b.acc = "";
    b.html = ""; // story text, written in the rich text box
    b.nav = false; b.badge = ""; // Twitter/X DMs: the row of app buttons at the bottom
    b.era = ""; b.app = type === "twfeed" ? "app" : ""; b.tabs = ""; // Twitter/X: the 2020 look, and the X app screen around a timeline
    b.top = "new"; b.igStories = true; b.myStory = true; b.stories = ""; // Instagram feed: the top bar and the Stories row (on unless unticked)
    // Instagram DMs: pictures in the header (and who's in them), the blue tick, and the app screen around it
    // iMessage: their picture above their name (on unless unticked)
    if (type === "imsg" || type === "wa") b.headPic = true;
    if (type === "igdm") { b.headPic = true; b.faces = []; b.tick = false; b.bar = "none"; }
    // Discord: the kind of channel (# or a locked #, or @ for a DM), its description, and who's typing at the bottom
    if (type === "dc" || type === "dcdm") { b.chan = type === "dc" ? "hashtag" : "dm"; b.sub = ""; b.typers = []; }
    if (type === "mail") { newMail(b); b.mails = [newMailItem()]; }
    if (type === "fbone" || type === "fbfeed") b.fbLook = "";
    if (type === "gr") { b.sub = ""; b.online = true; }
    if (type === "grprof") { b.from = b.pov; b.pov = ""; b.sub = ""; b.grPortrait = true; b.grPills = []; b.grPics = []; b.grOnline = "Online Now"; }
    if (type === "grgrid") { b.grFilters = "Online (on)\nFresh\nAge\nPosition"; b.grRowTitle = "For You"; b.grTab = "1"; }
    if (isRd(b)) { b.pov = ""; b.rdSub = "hockey"; b.rdSubCol = "4"; b.rdSubIni = ""; b.rdJump = true; b.rdJoin = true; b.rdAbout = true; b.rdBtn = "joined"; b.rdSort = "Best"; }
    return b;
  }
  // load one of the tutorial's example chats (from fic-builder-examples.js)
  function loadExample(n) {
    var ex = window.FB_EXAMPLES[n], ids = {}, keep = S && S.stars;
    S = { v: 1, pasted: "", cast: [], blocks: [] };
    if (keep === false) S.stars = false; // the stars tick stays as it was
    ex.cast.forEach(function (p) {
      var c = newChar(p.name, p.profile ? "example" : "oneoff");
      if (p.profile) c.example = p.profile;
      c.open = false; // examples load with the cast folded up
      ["colour", "initials", "showInitials", "pic", "alt", "num", "land", "handle", "ighandle", "tbhandle", "tbsq", "picColour", "dctag"].forEach(function (k) { if (p[k] !== undefined) c[k] = p[k]; });
      if (p.accounts) c.addAcc = p.accounts; // more accounts for a profile, added once it loads
      S.cast.push(c);
      ids[p.name] = c.id;
    });
    // an example can have its own profiles (pasted in, like a fic's own profile CSS) and more than one chat
    if (ex.pasted) S.pasted = ex.pasted;
    (ex.chats || [{ chat: ex.chat, msgs: ex.msgs }]).forEach(function (one, n) {
      var b = exampleBlock(one.chat, one.msgs, ids);
      if (n) b.fold = true; // only the first chat starts open
      S.blocks.push(b);
    });
  }
  function exampleBlock(chat, msgs, ids) {
    var b = newBlock(chat.type === "dc" && dcDmChan(chat.chan) ? "dcdm" : chat.type);
    Object.keys(chat).forEach(function (k) { if (k !== "type" && k !== "gpFrom") b[k] = chat[k]; });
    b.pov = chat.pov === "" ? "" : ids[chat.pov] || (S.cast[0] && S.cast[0].id) || ""; // pov: "" is a post or page that is nobody's own screen
    if (chat.from) b.from = ids[chat.from];
    if (chat.faces) b.faces = chat.faces.map(function (n) { return ids[n]; });
    if (chat.typers) b.typers = chat.typers.map(function (n) { return ids[n]; });
    if (chat.dmWith) b.dmWith = ids[chat.dmWith];
    if (chat.mails) b.mails = chat.mails.map(function (e) { return Object.assign(newMailItem(), e, { from: ids[e.from] || "" }); });
    if (chat.callWith) b.callWith = ids[chat.callWith] || chat.callWith;
    if (chat.callVoiceWho) b.callVoiceWho = ids[chat.callVoiceWho] || chat.callVoiceWho;
    if (chat.callBarWho) b.callBarWho = ids[chat.callBarWho];
    if (chat.startFaceList) b.startFaceList = chat.startFaceList.map(function (x) { return { emoji: x.emoji || "", pic: x.pic || "", alt: x.alt || "" }; });
    if (chat.groupPics) b.groupPics = chat.groupPics.map(function (n) { return ids[n]; });
    if (chat.startBtnList) b.startBtnList = chat.startBtnList.map(function (x) { return { text: x.text, colour: x.colour || "" }; });
    if (chat.gpFrom) b.gp.from = ids[chat.gpFrom];
    b.msgs = msgs.map(function (line) {
      var x = line[2] || {};
      var m = newMsg(ids[line[0]] || line[0], line[1], x.time);
      Object.keys(x).forEach(function (k) { if (["reacts", "photos", "link", "reply", "time", "by", "contact", "postBy", "collabs", "faces", "tags", "dcReacts", "callFaces", "asks", "pollVoter"].indexOf(k) < 0 && k !== "tbChain") m[k] = x[k]; });
      // Tumblr: the reblog chain and asks name their blogs
      if (x.tbChain) m.tbChain = x.tbChain.map(function (e) { return Object.assign({}, e, { who: ids[e.who] || e.who }); });
      if (x.asks) m.asks = x.asks.map(function (e) { return Object.assign({}, e, { who: ids[e.who] || e.who }); });
      // Facebook: the comments, and the replies inside them
      if (x.cms) m.cms = x.cms.map(function cm(e) { return Object.assign(newFbComment(), e, { from: ids[e.from] || e.from, replies: (e.replies || []).map(cm) }); });
      if (x.pollVoter) m.pollVoter = ids[x.pollVoter];
      if (x.dcReacts) m.dcReacts = x.dcReacts.map(function (r) { var o = { emoji: r.emoji || "", count: r.count || "1", me: !!r.me }; if (r.pic) { o.pic = r.pic; o.alt = r.alt || ""; } return o; });
      if (x.by) m.by = ids[x.by];
      if (x.callFaces) m.callFaces = x.callFaces.map(function (n) { return ids[n]; });
      if (x.contact) m.contact = ids[x.contact];
      if (x.postBy) m.postBy = ids[x.postBy];
      if (x.collabs) m.collabs = x.collabs.map(function (g) { return { who: ids[g[0]], tick: !!g[1] }; });
      if (x.faces) m.faces = x.faces.map(function (n) { return ids[n]; });
      if (x.tags) m.tags = x.tags.map(function (g) { return { who: ids[g[0]], fol: g[1] || "following", tick: !!g[2], lock: !!g[3], gap: !!g[4], name: g[5] || "" }; });
      m.reacts = (x.reacts || []).map(function (r) { return { by: ids[r[0]], emoji: r[1] }; });
      m.photos = (x.photos || []).map(function (p) { return { url: p.url || "", alt: p.alt || "", desc: p.desc || "", land: !!p.land, spoiler: !!p.spoiler, title: p.title || "" }; });
      if (x.link) m.link = Object.assign({}, x.link, { url: x.link.url || "", showUrl: !!x.link.showUrl, title: x.link.title || "", desc: x.link.desc || "",
        img: x.link.img || "", alt: x.link.alt || "", video: x.link.video || "", imgdesc: x.link.imgdesc || "", site: x.link.site || "", author: x.link.author || "", siteCls: x.link.siteCls || "",
        thumb: x.link.thumb || "", caption: x.link.caption || "", dcVideo: !!x.link.dcVideo, bottom: x.link.bottom || "" });
      return m;
    });
    // a reply: WhatsApp quotes a message, a tweet replies to a person
    msgs.forEach(function (line, i) { if (line[2] && line[2].reply !== undefined) b.msgs[i].replyTo = b.msgs[line[2].reply][b.type === "twthread" ? "from" : "id"]; });
    return b;
  }
  // the first chat on a new page is the first example
  // (it's the page's first new chat, so it follows "Default to dark mode")
  function starter() { loadExample(0); S.blocks.forEach(darkStart); }
  // "Default to dark mode", at the top, ticked unless it's been unticked: every new chat or app box that's added starts dark.
  // Boxes already here and loaded examples keep their own setting. It's kept for the next visit, and isn't part of the saved work
  var DARK_KEY = "megaskin-fic-builder-dark";
  function darkDefault() { try { return localStorage.getItem(DARK_KEY) !== "0"; } catch (e) { return true; } }
  // (looks with no dark mode stay light; Grindr is only ever dark, with no class for it)
  function darkCan(b) {
    if (b.type === "text" || b.type === "raw" || isGr(b)) return false;
    if (/^tw(feed|thread|one)$/.test(b.type) && b.era === "tw2012") return false;
    if ((b.type === "igfeed" || b.type === "igone") && b.era === "igc12") return false;
    if (isMail(b)) { var ml = mailLook(b.look); if (!ml || !ml.can.dark) return false; }
    if (/^fb(feed|one)$/.test(b.type) && !fbDarkOk(b)) return false;
    return true;
  }
  function darkStart(b) { if (darkDefault() && !b.theme && darkCan(b)) b.theme = "theme-dark"; return b; }
  // a timeline saved before timelines always had the app screen becomes single tweets
  // work saved before: a timeline with no app screen is single tweets now, and the auto theme is gone (light)
  function oldFeed(b) { if (b.type === "twfeed" && !b.app) b.type = "twone"; if (b.theme === "theme-auto") b.theme = ""; if (b.type === "wa" && b.headPic === undefined) b.headPic = true; if (b.type === "igfeed" && b.igStories === undefined) b.igStories = true; if (b.type === "dc" && dcDmChan(b.chan)) b.type = "dcdm"; if (b.type === "tbone" && tbAllOld(b)) b.type = "tbold"; mailOld(b); }
  // Tumblr: every post in it is old style (each reblog in a box, inside the one after it)
  function tbAllOld(b) { return b.msgs.length > 0 && b.msgs.every(function (m) { return m.oldStyle; }); }
  // old style: the notes either add up the replies, reblogs and likes, or are just a total typed in
  function tbNotesWay(m) { return m.notesWay != null ? m.notesWay : t(m.notes) && !t(m.replies) && !t(m.reblogs) && !t(m.likes) ? "total" : ""; }
  function tbNotesSum(m) {
    var n = 0; [m.replies, m.reblogs, m.likes].forEach(function (x) { var v = parseInt(String(t(x)).replace(/,/g, ""), 10); if (v > 0) n += v; });
    return String(n).replace(/\B(?=(\d{3})+$)/g, ",");
  }
  function tbRunCls(el) { return el.className.replace(/ (old|side|buttons-top|date-top)\b/g, ""); }
  // a dashboard: the Tumblr dashboard kind, or two or more old-style posts with "Put these in a dashboard" ticked
  function tbDash(b) { return b.type === "tbfeed" || b.type === "tbold" && !!b.tbDash && b.msgs.length > 1; }
  function tbIsOld(b, m) { return b.type === "tbold" || !!m.oldStyle; }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function load() {
    try {
      var t = localStorage.getItem(KEY);
      if (t) { S = JSON.parse(t); if (S && S.cast && S.blocks) { S.blocks.forEach(oldFeed); if (S.pasted) S.pasted = joinPasted("", S.pasted); return; } }
    } catch (e) {}
    starter();
  }

  // ---------- helpers ----------

  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function char(id) { return S.cast.filter(function (c) { return c.id === id; })[0]; }
  // profiles pasted into the "Profiles you already have" box: [slug, name] for each
  function pastedProfiles(css) {
    css = css || S.pasted || "";
    var out = [];
    // a profile's own picture rule (not a rule that only changes it in one app or on one phone)
    var re = /#workskin \.pfp\.pfp-([a-z0-9-]+)\s*[{,]/g, m;
    while ((m = re.exec(css))) {
      var slug = m[1];
      if (out.some(function (p) { return p[0] === slug; })) continue;
      var n = css.match(new RegExp("#workskin \\.name\\.pfp-" + slug + "::before\\s*\\{\\s*content:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"")); // their main name
      out.push([slug, n ? MP.unstr(n[1]) : slug]);
    }
    return out;
  }
  // every existing profile: the skin's examples, then pasted ones
  function existing() {
    var mine = pastedProfiles();
    return mine.concat(EXAMPLES.filter(function (e) { return !mine.some(function (p) { return p[0] === e[0]; }); }));
  }
  // the "Which one" list: profiles from the profile CSS box, then the skin's examples marked "(example)",
  // unless "Only use my own profiles" is ticked (a character already using an example keeps it in their list)
  function profileChoices(c) {
    var mine = pastedProfiles();
    var ex = EXAMPLES.filter(function (e) { return !mine.some(function (p) { return p[0] === e[0]; }) && (!S.ownOnly || e[0] === c.example); });
    return mine.concat(ex.map(function (e) { return [e[0], e[1] + " (example)"]; }));
  }
  // add any pasted profile that isn't in the cast yet
  // profiles opened or pasted go after the ones already here, and a profile that comes again replaces its earlier copy
  // (a piece is one "PROFILE:" block; anything that isn't a profile is kept, once)
  function joinPasted(old, add) {
    var all = ((old || "").trim() + "\n\n" + (add || "").trim()).trim();
    var parts = all.split(/(?=\/\* PROFILE:)/).map(function (x) { return x.trim(); }).filter(Boolean), cut = false;
    var slugs = parts.map(function (x) { var o = [], re = /#workskin \.pfp\.pfp-([a-z0-9-]+)\s*[{,]/g, m; while ((m = re.exec(x))) if (o.indexOf(m[1]) < 0) o.push(m[1]); return o; });
    var keep = parts.filter(function (x, i) {
      for (var j = i + 1; j < parts.length; j++) {
        if (slugs[i].length ? slugs[i].every(function (k) { return slugs[j].indexOf(k) >= 0; }) : parts[j] === x) { cut = true; return false; }
      }
      return true;
    });
    return cut ? keep.join("\n\n") : all;
  }
  function addPasted() {
    pastedProfiles().forEach(function (p) {
      // someone already in the cast with the skin's example: the pasted one takes over, unless it's been changed here
      var had = S.cast.filter(function (c) { return c.kind === "example" && c.example === p[0]; })[0];
      if (had) { if (!changed(had)) loadProfile(had); return; }
      var c = newChar("", "example"); c.example = p[0]; c.open = false;
      S.cast.push(c);
    });
  }
  // fill in the profile boxes from an existing profile, pasted or from the skin
  var SKIN = "", EXCSS = "";
  function loadProfile(c) {
    var pasted = pastedProfiles().some(function (p) { return p[0] === c.example; });
    var source = pasted ? S.pasted : SKIN;
    if (!source) return; // the skin hasn't loaded yet
    var d = MP.parse(source, c.example), hex = /^#[0-9a-f]{6}$/i;
    c.name = d.name || c.name;
    // each app's look: the profile's own (empty), a picture, or a circle with its own colour and initials
    Object.keys(d.apps).forEach(function (k) { var x = d.apps[k]; x.look = x.mode === "circle" ? "circle" : x.pic ? "pic" : ""; if (!hex.test(x.col || "")) x.col = hex.test(d.piccol) ? d.piccol : "#888888"; });
    // generic alts: their name colours are ticked on where they have one
    (d.alts || []).forEach(function (x) {
      x.ncon = hex.test(x.namecol); x.ncdon = hex.test(x.namecoldark);
      if (!x.ncon) x.namecol = hex.test(d.namecol) ? d.namecol : "#666666";
      if (!x.ncdon) x.namecoldark = x.namecol;
      // loaded with no circle colour of its own: it keeps none until the colour is changed
      if (!hex.test(x.col)) { x.col = hex.test(d.piccol) ? d.piccol : "#888888"; x.colNone = x.col; }
      x.mode = x.mode || "pic";
      // everything else a main profile has: an empty box (or "Same") keeps the main one
      x.email = x.email || ""; x.dccolon = hex.test(x.dccol || ""); x.dccoldarkon = hex.test(x.dccoldark || "");
      if (!x.dccolon) x.dccol = hex.test(d.dccol) ? d.dccol : "#e8734a";
      if (!x.dccoldarkon) x.dccoldark = x.dccol;
      x.dctag = x.dctag || ""; x.dctagemoji = x.dctagemoji || ""; x.dctagpic = x.dctagpic || "";
      x.ticks = altTicksIn(x.ticks); x.tbsq = triIn(x.tbsq); x.tbchecks = x.tbchecks || "";
      // the alt on one app: its own look (an empty circle colour is the alt's own), name and handle
      var ac = x.mode === "circle" && hex.test(x.col) ? x.col : hex.test(d.piccol) ? d.piccol : "#888888";
      Object.keys(x.apps || {}).forEach(function (k) {
        var y = x.apps[k]; y.look = y.mode === "circle" ? "circle" : y.pic ? "pic" : "";
        if (!hex.test(y.col || "")) { y.col = ac; y.colNone = ac; }
      });
      x.apps = x.apps || {};
    });
    c.prof = { slug: c.example, pic: d.pic, piccol: hex.test(d.piccol) ? d.piccol : "#888888", nopiccol: !d.piccolSet, initials: d.initials || "", namecol: hex.test(d.namecol) ? d.namecol : "#666666", namecoldarkon: hex.test(d.namecoldark), namecoldark: hex.test(d.namecoldark) ? d.namecoldark : "#9db4e8",
      handle: d.handle, email: d.email, wanum: d.wanum || "", apps: d.apps, dccolon: !!d.dccol, dccol: d.dccol || "#e8734a", dccoldarkon: !!d.dccoldark, dccoldark: d.dccoldark || "#f0a07e", dctag: d.dctag || "", dctagemoji: d.dctag ? d.dctagemoji || "" : "", dctagpic: d.dctagpic || "", tbsq: d.tbsq, tbchecks: d.tbchecks || "", ticks: d.ticks || {}, flairs: d.flairs || [], lock: d.lock || {}, twlabel: d.twlabel || "", twlabelicon: d.twlabelicon || "", wacolon: !!d.wacol, wacol: d.wacol || (hex.test(d.namecol) ? d.namecol : "#1f7aec"), wacoldarkon: !!d.wacoldark, wacoldark: d.wacoldark || d.wacol || "#53bdeb", alts: d.alts || [], extra: d.extra || "",
      saved: d.saved, accounts: d.accounts, wallcolon: !!d.wallcol, wallcol: d.wallcol || "#dfeaf6", wallpic: d.wallpic, walls: wallsBlank() };
    MP.WALLS.forEach(function (k) {
      var w = d.walls[k]; if (!w) return;
      Object.keys(w).forEach(function (f) { if (w[f]) c.prof.walls[k][f] = w[f]; });
      if (w.mode === "image") { c.prof.walls[k].imgcol = w.col || ""; c.prof.walls[k].col = "#dfeaf6"; } // the colour behind a picture while it loads
    });
    (c.addAcc || []).forEach(function (x) { if (!accOf(c, x.acc, x.app)) c.prof.accounts.push({ acc: x.acc, app: x.app, pic: x.pic || "", name: x.name || "", handle: x.handle || "", sq: !!x.sq }); });
    c.loadedFrom = c.example;
    c.orig = JSON.stringify(profileData(c));
  }
  function isProfile(c) { return c && (c.kind === "new" || c.kind === "example"); }
  function slugOf(c) {
    if (!c) return "";
    if (c.kind === "example") return c.example;
    if (c.kind !== "new") return "";
    if (c.prof.slug && MP.slugify(c.prof.slug)) return MP.slugify(c.prof.slug);
    // made from the name: a second character whose name gives the same label (or none, like a name
    // that's only emoji) gets -2, -3... so two characters never share a profile
    var auto = function (o) { return o.kind === "new" && !MP.slugify(o.prof.slug || "") ? MP.slugify(o.name) || "character" : ""; };
    var base = auto(c), n = 1;
    S.cast.slice(0, S.cast.indexOf(c)).forEach(function (o) { if (auto(o) === base) n++; });
    return n > 1 ? base + "-" + n : base;
  }
  function nameOf(c) {
    if (!c) return "Someone";
    var al = altOf(c); if (al && t(al.name)) return t(al.name); // a generic alt's name, in the chat using it
    if (c.name.trim()) return c.name.trim();
    if (c.kind === "example") {
      var e = existing().filter(function (e) { return e[0] === c.example; })[0];
      return e ? e[1] : c.example;
    }
    return "Someone";
  }
  function initials(c) {
    if (c.initials.trim()) return c.initials.trim();
    return MP.initials(nameOf(c)); // skips words that start with an emoji or symbol
  }
  // whose phone the chat being made is on, so the hidden names match what they have someone saved as
  var povOwner = "";
  // a generic alt: "Luca: juniors" in a chat's settings writes alt-juniors next to Luca's profile class everywhere in that chat,
  // so its picture, name, handle and colour show there. "Luca: 1" is alt-1, or alt-pfp1 where their profile still has that older name.
  // An older alt-pfp1 (or alt-pfp-1) is kept as it was written: on the picture only
  var curAlts = {};
  function altsOf(b) {
    var o = {};
    t(b.altPics).split(/\n/).forEach(function (line) {
      var m = line.match(/^(.+?):\s*(?:alt-)?((pfp-?)(?=\d))?([a-z0-9]+(?:-[a-z0-9]+)*)\s*$/i), c = m && findChar(m[1]);
      if (!c || !isProfile(c)) return;
      var n = m[4].toLowerCase(), al = profAlt(c, n), pre = al ? al.pre || "" : m[2] ? "alt-" + m[3].toLowerCase() : "";
      o[c.id] = { n: n, cls: (pre || MP.ALT) + n, pic: !!pre };
    });
    return o;
  }
  function profAlt(c, n) { return c.prof ? (c.prof.alts || []).filter(function (x) { return MP.altName(x.n) === n; })[0] || null : null; }
  // the alt in use for someone in the chat being made, from their profile
  function altOf(c) {
    var a = c && curAlts[c.id];
    return a ? profAlt(c, a.n) : null;
  }
  // every class with their profile class in it gets the alt's class too
  function withAlts(html, alts) {
    alts = alts || curAlts;
    var ks = Object.keys(alts);
    if (!ks.length) return html;
    var add = {};
    ks.forEach(function (id) { var c = char(id); if (c && isProfile(c)) add["pfp-" + slugOf(c)] = alts[id]; });
    return html.replace(/ class="([^"]*)"/g, function (m, cls) {
      var l = cls.split(/\s+/), more = [];
      var own = l.some(function (k) { return /^alt-/.test(k); }) && alts === curAlts; // one message's own alt or account wins over the chat's alt
      l.forEach(function (k) { var a = add[k]; if (a && !own && (!a.pic || l.indexOf("pfp") >= 0) && l.indexOf(a.cls) < 0 && more.indexOf(a.cls) < 0) more.push(a.cls); });
      return more.length ? ' class="' + cls + " " + more.join(" ") + '"' : m;
    });
  }
  // who's talking in one message: one of the speaker's generic alts ("alt:juniors") or extra accounts on this app ("acc:burner"),
  // written on that message's name and picture (an alt in a chat's settings goes on every one)
  function msgAs(c, m, app) {
    var x = String(m.as || "").match(/^(alt|acc):(.+)$/);
    if (!x || !isProfile(c)) return null;
    if (x[1] === "alt") { var al = profAlt(c, x[2]); return al ? { n: x[2], cls: (al.pre || MP.ALT) + x[2], pic: !!al.pre, alt: true } : null; }
    var a = accOf(c, x[2], app); return a ? { n: x[2], cls: "acc-" + x[2], pic: false, acc: a } : null;
  }
  function asClasses(html, c, as) {
    var o = {}; o[c.id] = as;
    return withAlts(html, o);
  }
  // the choices for who's talking: the main profile, then each alt and each account on this app (none: no box)
  function asOptions(c, app) {
    if (!isProfile(c)) return [];
    var o = (c.prof.alts || []).filter(function (x) { return MP.altName(x.n); }).map(function (x) { var n = MP.altName(x.n); return ["alt:" + n, (t(x.name) || "alt-" + n) + " (alt-" + n + ")"]; });
    o = o.concat(c.prof.accounts.filter(function (a) { return a.app === app && MP.slugify(a.acc); }).map(function (a) { var n = MP.slugify(a.acc); return ["acc:" + n, (t(a.name) || t(a.handle) || "acc-" + n) + " (acc-" + n + ")"]; }));
    o = o.concat(extraAccs(c).filter(function (n) { return !o.some(function (x) { return x[0] === "acc:" + n; }); }).map(function (n) { return ["acc:" + n, "acc-" + n + " (from Advanced Profile Options)"]; }));
    return o.length ? [["", nameOf(c) + " (main profile)"]].concat(o) : [];
  }
  // reading: a name that's one of a profile's generic alts
  function altByName(name) {
    var r = null;
    S.cast.forEach(function (c) { if (!r && isProfile(c)) (c.prof.alts || []).forEach(function (x) { if (!r && t(x.name) && t(x.name) === name && name !== nameOf(c)) r = { c: c, as: "alt:" + MP.altName(x.n) }; }); });
    return r;
  }
  // reading: an alt or account class on a name or picture
  function asIn(el, c) {
    var n = el && el.querySelector("[class*=pfp-]"); if (!n) return "";
    var a = n.className.match(/(?:^|\s)alt-([a-z0-9]+(?:-[a-z0-9]+)*)(?=\s|$)/), k = n.className.match(/(?:^|\s)acc-([a-z0-9]+(?:-[a-z0-9]+)*)(?=\s|$)/);
    return a ? "alt:" + a[1] : k ? "acc:" + k[1] : "";
  }
  function shownName(c) {
    var sv = isProfile(c) && povOwner && c.prof && (c.prof.saved || []).filter(function (x) { return MP.slugify(x.owner) === povOwner && t(x.as); })[0];
    return sv ? t(sv.as) : nameOf(c);
  }
  function profileName(c) {
    // a profile's name span, with the typed name inside for readers with the style off
    return '<span class="name pfp-' + slugOf(c) + '"><span class="hide">' + esc(shownName(c)) + "</span></span>";
  }
  function plainName(c, wa) {
    // the label for readers with the style off
    return (wa && c && !isProfile(c) && c.num.trim() ? "~ " : "") + shownName(c);
  }
  // WhatsApp, someone the phone hasn't saved: "~", their own name, and their number (from their profile, or a one-off's Cast card)
  function waNumOf(c) { if (!c) return ""; if (!isProfile(c)) return t(c.num); var a = altOf(c); return t(a && a.wanum) || t(c.prof && c.prof.wanum); }
  // a one-off with a number typed has always shown it, so that stays the start for them; a profile starts saved
  function waNoDef(c) { return !!c && !isProfile(c) && !!t(c.num); }
  // is this message (or the typing dots) from someone unsaved? Chosen per message in a group, and by the header's tick one to one
  function waNo(b, m, c) { if (!b.group) return b.headNo === true || waNoDef(c); return m && typeof m.waNo === "boolean" ? m.waNo : waNoDef(c); }
  // the typing dots only say "~" when ticked, so chats made before this stay as they were
  function waNoStart(m, c) { return m && m.from === "typing" ? false : waNoDef(c); }
  function waNoM(b, m, c) { return m && m.from === "typing" ? (b.group ? m.waNo === true : b.headNo === true) : waNo(b, m, c); }
  function waOwnSpan(c) { return '<span class="name pfp-' + slugOf(c) + '"><span class="hide">' + esc(nameOf(c)) + "</span></span>"; }
  function waNoSpan(c) { return isProfile(c) ? '<span class="wa-no pfp-' + slugOf(c) + '"><span class="hide">' + esc(waNumOf(c)) + "</span></span>" : '<span class="wa-no">' + esc(waNumOf(c)) + "</span>"; }
  // the label for readers with the style off
  function waPlain(c, uns) { return uns ? "~ " + (isProfile(c) ? nameOf(c) : shownName(c)) : shownName(c); }
  function waName(c, uns) {
    // a name as WhatsApp shows it in a group: saved (a profile's name, or typed), or unsaved with a phone number
    if (uns === undefined) uns = waNoDef(c);
    if (isProfile(c)) return uns ? "~ " + waOwnSpan(c) + '<span class="hide"> </span>' + waNoSpan(c) : profileName(c);
    var n = esc(nameOf(c));
    if (uns) return "~ " + n + (waNumOf(c) ? '<span class="hide"> </span>' + waNoSpan(c) : "");
    return n;
  }
  // a one-off's colour class: colour1 to colour10 from the skin
  function colourClass(c) { return "colour" + c.colour; }
  function picUrl(v) { return MP.url(v) ? v.trim() : ""; }

  // inline extras inside any text: [[shown|translation]], {{shown|hidden}}, <<fake link>>, **bold**, *italics*
  // (\* is a star that stays a star)
  var tlCount = 0;
  // an X community note's link, after its words: a real one when it has an address, or else blue words that go nowhere
  function twNoteLink(m) {
    var w = t(m.noteLink), u = MP.url(m.noteHref) ? t(m.noteHref) : "";
    if (!w && !u) return "";
    return (t(m.note) ? " " : "") + (u ? '<a href="' + esc(u) + '">' + esc(w || u) + "</a>" : '<span class="fake-link">' + esc(w) + "</span>");
  }
  function fmt(text) {
    var s = typedTags(esc(text));
    if (stars()) s = s.replace(/\\\*/g, "\u0006").replace(/\\_/g, "\u0005").replace(/\\~/g, "\u000e");
    s = typedMarks(s); // typed as HTML, they always work
    if (shorts()) s = tlMarks(s);
    if (stars()) s = s.replace(/~~(.+?)~~/g, "<s>$1</s>");
    if (stars()) s = s.replace(/\*\*\*(.+?)\*\*\*/g, "<b><i>$1</i></b>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>").replace(/__(.+?)__/g, "<u>$1</u>");
    return (shorts() ? fakeLinks(s) : s).replace(/\u0006/g, "*").replace(/\u0005/g, "_").replace(/\u000e/g, "~");
  }
  // the markdown shortcuts, *italics*, **bold**, __underline__ and ~~strike through~~ (and ***both***), unless "Use markdown shortcuts" is off
  function stars() { return !S || S.stars !== false; }
  // the translation and link shortcuts, [[shown|meaning]], {{shown|hidden}} and <<fake link>>, unless "Use translation and link shortcuts" is off.
  // Off, those are plain words, and the buttons write the skin's own HTML into the box instead (see typedMarks)
  function shorts() { return !S || S.shorts !== false; }
  var TYPED_TL = /&lt;a class=&quot;tl( egg)?&quot;&gt;&lt;span class=&quot;orig&quot;&gt;((?:(?!&lt;\/span&gt;)[\s\S])+?)&lt;\/span&gt;&lt;span class=&quot;tltn&quot;&gt;((?:(?!&lt;\/span&gt;)[\s\S])+?)&lt;\/span&gt;&lt;\/a&gt;/g;
  var TYPED_FAKE = /&lt;span class=&quot;fake-link&quot;&gt;((?:(?!&lt;\/span&gt;)[\s\S])+?)&lt;\/span&gt;/g;
  // with the shortcuts off: a translation, easter egg or fake link typed (or put in by the buttons) as HTML in the box works as it is
  function typedMarks(s) {
    s = s.replace(TYPED_FAKE, '<span class="fake-link">$1</span>');
    return s.replace(TYPED_TL, function (m, egg, a, b) {
      tlCount += 1;
      return '<a class="tl' + (egg ? " egg" : "") + '" href="#t' + tlCount + '"><span class="orig">' + a + '</span><span class="tltn"><span class="hide"> (</span>' + b + '<span class="hide">)</span></span></a>';
    });
  }
  // what a box has in it that the preview shows differently, with the shortcuts off: "Translation, Fake link"
  function marksIn(v) {
    if (shorts() || !v) return "";
    var e = esc(v), has = [];
    if (/&lt;a class=&quot;tl&quot;&gt;/.test(e)) has.push("Translation");
    if (/&lt;a class=&quot;tl egg&quot;&gt;/.test(e)) has.push("Easter egg");
    if (/&lt;span class=&quot;fake-link&quot;&gt;/.test(e)) has.push("Fake link");
    return has.join(", ");
  }
  // <b>, <i>, <strong>, <em>, <u>, <s> and <sup> typed in the words work as they are, when each one is closed and they don't cross
  // (<del> and <strike> are written as <s>); anything else stays as typed, shown as plain text
  var TYPED = "b|i|em|strong|u|s|del|strike|sup";
  function typedTags(s) {
    var re = new RegExp("&lt;(" + TYPED + ")&gt;((?:(?!&lt;\\/?(?:" + TYPED + ")&gt;)[\\s\\S])*?)&lt;\\/\\1&gt;", "g"), before;
    do { before = s; s = s.replace(re, function (x, k, w) { k = /^(del|strike)$/.test(k) ? "s" : k; return "<" + k + ">" + w + "</" + k + ">"; }); } while (s !== before);
    return s;
  }
  // a star typed in the words (not bold or italics) goes back as \*, and two underscores as \_\_
  function starBack(v) { return stars() ? v.replace(/\*/g, "\\*").replace(/__/g, "\\_\\_").replace(/~~/g, "\\~\\~") : v; }
  function isTyped(n) { return n.nodeType === 1 && !n.attributes.length && new RegExp("^(" + TYPED + ")$", "i").test(n.tagName); }
  // and bold or italics back: stars for <b> and <i> (with the tick on), the tag as typed for the rest
  function tagBack(n, inner) {
    var k = n.tagName.toLowerCase();
    if (stars() && k === "b") return "**" + inner + "**";
    if (stars() && k === "i") return "*" + inner + "*";
    if (stars() && k === "u") return "__" + inner + "__";
    if (k === "del" || k === "strike") k = "s";
    if (stars() && k === "s") return "~~" + inner + "~~";
    return "<" + k + ">" + inner + "</" + k + ">";
  }
  // paragraphs: an empty line between two; each extra empty line is a line of space (a paragraph with just a space in it, which AO3 keeps)
  var SPACER = "<p>&nbsp;</p>", GAP = "\u0007";
  function paraBlocks(s) {
    var out = [], cur = [], blank = 0;
    t(s).split("\n").forEach(function (l) {
      if (!l.trim()) { blank++; return; }
      if (cur.length && blank) { out.push(cur.join("\n")); for (var i = 1; i < blank; i++) out.push(GAP); cur = []; }
      blank = 0; cur.push(l);
    });
    if (cur.length) out.push(cur.join("\n"));
    return out;
  }
  // and back: each line of space adds an empty line
  function isSpacer(p) { return is(p, "p") && !p.attributes.length && !p.children.length && p.textContent === "\u00a0"; }
  function paraJoin(list) { var s = ""; list.forEach(function (x) { s += x === GAP ? "\n" : (s ? "\n\n" : "") + x; }); return s; }
  function fakeLinks(s) { return s.replace(/&lt;&lt;(.+?)&gt;&gt;/g, '<span class="fake-link">$1</span>'); }
  // translations and easter eggs, in words already made safe for HTML
  function tlMarks(s) {
    // <<[[shown|meaning]]>> is the same as [[<<shown>>|meaning]]: the fake link goes on the shown words
    s = s.replace(/&lt;&lt;(\[\[[^\]|]+\|[^\]]+\]\]|\{\{[^}|]+\|[^}]+\}\})&gt;&gt;/g, function (m, x) { return x.slice(0, 2) + "&lt;&lt;" + x.slice(2, x.indexOf("|")) + "&gt;&gt;" + x.slice(x.indexOf("|")); });
    s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, function (m, a, b) {
      tlCount += 1;
      return '<a class="tl" href="#t' + tlCount + '"><span class="orig">' + a + '</span><span class="tltn"><span class="hide"> (</span>' + b + '<span class="hide">)</span></span></a>';
    });
    s = s.replace(/\{\{([^}|]+)\|([^}]+)\}\}/g, function (m, a, b) {
      tlCount += 1;
      return '<a class="tl egg" href="#t' + tlCount + '"><span class="orig">' + a + '</span><span class="tltn"><span class="hide"> (</span>' + b + '<span class="hide">)</span></span></a>';
    });
    return s;
  }
  // how long a tweet is, as readers see it (no translations or hover words): just to know, never a limit
  function twCount(text) {
    var v = plain(t(text));
    var n = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(v)).length : Array.from(v).length;
    return n + " " + plural(n, "character", "characters");
  }
  function twCountLine(P, m) { return '<p class="fb-note fb-count" data-count="' + P + '">' + twCount(m.text) + "</p>"; }
  function plain(text) {
    text = shorts() ? String(text || "").replace(/\[\[([^\]|]+)\|[^\]]+\]\]/g, "$1").replace(/\{\{([^}|]+)\|[^}]+\}\}/g, "$1").replace(/<<(.+?)>>/g, "$1")
      : String(text || "").replace(/<a class="tl(?: egg)?"><span class="orig">([\s\S]+?)<\/span><span class="tltn">[\s\S]+?<\/span><\/a>/g, "$1").replace(/<span class="fake-link">([\s\S]+?)<\/span>/g, "$1");
    return text
      .replace(/\\~/g, stars() ? "\u000e" : "\\~").replace(/~~(.+?)~~/g, stars() ? "$1" : "~~$1~~").replace(/\u000e/g, "~")
      .replace(new RegExp("<(" + TYPED + ")>([\\s\\S]*?)<\\/\\1>", "g"), "$2").replace(/\\_/g, stars() ? "\u0005" : "\\_").replace(/__(.+?)__/g, stars() ? "$1" : "__$1__").replace(/\u0005/g, "_")
      .replace(/\\\*/g, stars() ? "\u0006" : "\\*").replace(/\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*/g, function (x, a, b, c) { return stars() ? a || b || c : x; }).replace(/\u0006/g, "*");
  }
  // a typing row's person (picked in its second box): whoever was picked, or else the first person who isn't the POV character
  function typer(b, m) {
    if (!char(m.by)) { var o = others(b)[0] || S.cast.filter(function (c) { return c.id !== b.pov; })[0] || char(b.pov); m.by = o ? o.id : ""; }
    return char(m.by);
  }
  // the hidden words on the typing dots: on someone's own phone, the name they have that person saved as, like the header
  function typingHide(c, named) { return (named ? "<em>" + esc(shownName(c)) + "</em> " : "") + "is typing..."; }
  // the flashing cursor at the end of a half-typed message (the skin draws it, black or white to suit the chat)
  var CURSOR = '<span class="cursor">|</span>';
  // animated typing dots: "animated" on the typing line, then a picked colour (the usual colour needs no class)
  function animCls(on, col) { return on ? " animated" + (col === "grey" || col === "white" ? " dots-" + col : "") : ""; }
  function animColBack(el) { return el.classList.contains("dots-grey") ? "grey" : el.classList.contains("dots-white") ? "white" : ""; }
  var ANIM_COLS = [["", "Usual colour"], ["grey", "Grey"], ["white", "White"]];
  // a message bar: shown or not, and the words typed in it (filled in, the bar gets typed and a send button)
  function barOn(b) { return b.bar === "empty" || b.bar === "typed"; }
  function barTyped(b) { return barOn(b) && !!t(b.barText); }
  function sendBtn(up) { return '<span class="send ic ic-send">' + (up ? "&#8593;" : "&#10148;") + "</span>"; }
  function hideLabel(name) { return '<span class="hide"><em>' + esc(name) + ":</em> </span>"; }
  // pictures sent in a chat, built the same way in every chat app
  // The word after photos says how many: one, two, three, and none for four (WhatsApp has always written "four").
  function photoLines(pre, photos) {
    var n = photos.length, word = ["one", "two", "three", pre === "wa" ? "four" : ""][n - 1];
    var ph = photos.map(function (p) {
      var u = picUrl(p.url);
      return '<span class="photo">' + (u ? "<img " + (p.land ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(p.alt)) + '">' :
        '<span class="img-desc">[' + esc(t(p.desc)) + "]</span>") + "</span>";
    });
    if (n === 1) return ['<p class="photos one">' + ph[0] + "</p>"];
    return ['<p class="photos' + (word ? " " + word : "") + '">'].concat(ind(ph, 1), ["</p>"]);
  }
  // a bubble of pictures: the hidden name (from a hideLabel, or none), the pictures, then anything after them
  function chatGallery(pre, cls, lbl, photos, after, before, m) {
    var L = ['<div class="' + cls + '">'].concat(ind(before || [], 1));
    if (lbl) L.push("  " + lbl.replace('<span class="hide">', '<p class="hide">').replace(":</em> </span>", ":</em></p>"));
    return L.concat(ind(m ? videoLines(m, photos, pre) : photoLines(pre, photos), 1), after ? ["  " + after] : [], ["</div>"]);
  }
  // the video choices, worded the same in every app
  var VID_STILL = "A still with a play button (the first picture)", VID_REAL = "A video that really plays (its embed code or link)";
  // a video in a chat, either way: the real one (its embed code, then the description), or a still with a play button
  function realVideo(m) { return m.vidMode === "real" ? waVideoTag(m.dcVideoSrc, m.dcVideoTitle) : ""; }
  function videoLines(m, photos, pre) {
    var v = realVideo(m);
    if (v) return vertL(['<p class="photos one video">', "  " + v, "</p>"], isVert(m)).concat(t(m.vDesc) ? ['<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>"] : []);
    var L = photoLines(pre, photos);
    if (m.vidMode === "still" && photos.length === 1) L[0] = L[0].replace('<p class="photos one">', '<p class="photos one video">');
    return L;
  }
  function shownPhotos(m) { return (m.photos || []).filter(function (p) { return picUrl(p.url) || t(p.desc); }).slice(0, 4); }
  function ind(lines, n) { var pad = new Array(n + 1).join("  "); return lines.map(function (l) { return pad + l; }); }

  // ---------- HTML output ----------

  // light needs no class (theme-light is kept if the HTML had it), dark is theme-dark
  function themeCls(b) { return b.theme ? " " + b.theme : ""; }
  function themeOptions(b) { return [[b.theme === "theme-light" ? "theme-light" : "", "Light"], ["theme-dark", "Dark"]]; }
  // a chat's background: one of the skin's wallpapers (bg-sage), or its own colour (bg-c-RRGGBB) or gradient (bg-g-RRGGBB-RRGGBB),
  // whose rules go in the CSS with the profiles. Its own picture is a chat-wall picture in the HTML instead
  var WALLED = ["imsg", "wa", "twdm", "igdm"];
  function hexOr(v, d) { return /^#[0-9a-f]{6}$/i.test(v || "") ? v.toLowerCase() : d; }
  function bgWord(b) {
    if (b.bg === "colour") return "bg-c-" + hexOr(b.bgCol, "#dfeaf6").slice(1);
    if (b.bg === "gradient") return "bg-g-" + hexOr(b.bgG1, "#fdf1d6").slice(1) + "-" + hexOr(b.bgG2, "#f6d5c2").slice(1);
    return b.bg && b.bg !== "custom" ? "bg-" + b.bg : "";
  }
  function chatWall(b) { var w = b.bg === "custom" && picUrl(b.wall || ""); return w ? '  <p class="chat-wall"><img src="' + esc(w) + '" alt=""></p>' : ""; }
  // the rules for the chats' own colours and gradients
  function wallsCSS(html) {
    var L = [], seen = {};
    (html || "").replace(/\bbg-(c-[0-9a-f]{6}|g-[0-9a-f]{6}-[0-9a-f]{6})\b/g, function (m, w) {
      if (seen[w]) return m; seen[w] = 1;
      var v = w.charAt(0) === "c" ? "#" + w.slice(2) : "linear-gradient(#" + w.slice(2, 8) + ", #" + w.slice(9) + ")";
      L.push(WALLED.map(function (a) { return "#workskin div.mob." + a + ".bg-" + w; }).join(",") + "{background:" + v.replace(/, /g, ",") + "}"); // minified, like the rest of the skin
      return m;
    });
    return L.length ? "/* CHAT WALLPAPERS: this fic's own colours and gradients */\n" + L.join("\n") : "";
  }
  function bgBack(b, c) {
    if (/^bg-c-[0-9a-f]{6}$/.test(c)) { b.bg = "colour"; b.bgCol = "#" + c.slice(5); return true; }
    var g = c.match(/^bg-g-([0-9a-f]{6})-([0-9a-f]{6})$/); if (g) { b.bg = "gradient"; b.bgG1 = "#" + g[1]; b.bgG2 = "#" + g[2]; return true; }
    if (/^bg-/.test(c) && BACKGROUNDS.indexOf(c.slice(3)) > 0) { b.bg = c.slice(3); return true; }
    return false;
  }
  function containerClass(b, app) {
    var c = ["mob", app].concat(b.theme ? [b.theme] : []);
    if (WALLED.indexOf(app) >= 0 && bgWord(b)) c.push(bgWord(b));
    if (b.width) c.push(b.width);
    if (b.scroll) c.push(b.scroll);
    var pov = char(b.pov);
    if (isProfile(pov) && (app === "imsg" || app === "wa") && b.povCls !== false) c.push("pov-" + slugOf(pov)); // per-phone names and pictures: iMessage and WhatsApp only
    // Twitter/X and Instagram DMs: the POV character's wallpaper, when their profile has one for that app
    if (isProfile(pov) && (app === "twdm" || app === "igdm") && b.povCls !== false && ((profileData(pov).walls || {})[app] || {}).mode) c.push("pov-" + slugOf(pov));
    return c.join(" ");
  }
  function others(b) {
    var seen = [];
    b.msgs.forEach(function (m) { if (m.from !== b.pov && char(m.from) && seen.indexOf(m.from) < 0) seen.push(m.from); });
    return seen.map(char);
  }
  function headTitle(b) {
    if (b.title.trim()) return esc(b.title.trim());
    var o = others(b);
    if (b.group) return "Group chat";
    if (!o.length) return "Someone";
    return isProfile(o[0]) ? profileName(o[0]) : esc(nameOf(o[0]));
  }
  // two members' pictures, overlapping, at the top of a group (Instagram DMs, iMessage and Messenger)
  function twoFaces(b) {
    var f = b.group && b.gpTwo ? igdmFaces(b) : [];
    return f.length === 2 ? labeled('<span class="avatars">' + circle("avatar", f[0], null) + circle("avatar", f[1], null) + "</span>", b, true) : "";
  }
  function mobHead(b) {
    // iMessage can have the other person's picture above their name (one-to-one chats only)
    // (a group shows the group's own picture there, when it has one)
    var two = b.type === "imsg" ? twoFaces(b) : "";
    var o = b.type !== "imsg" || two ? [] : b.group ? (b.gpHead ? [groupPic(b)] : []) : b.headPic ? others(b) : [];
    // after the picture, a hidden comma, whatever kind of picture it is (older chats keep what they had:
    // a hidden space after initials, nothing after a picture of their own)
    var hsep = '<span class="hide">, </span>';
    var pic = !o.length ? "" : isProfile(o[0]) ? labeled(circle("avatar", o[0]), b) :
      picUrl(o[0].pic) ? labeled(circle("avatar", o[0]), b) + (b.headSepOld ? "" : hsep) :
      // initials: in their colour (older chats had a plain grey circle, and keep it)
      labeled(b.headGrey && !b.group ? '<span class="avatar">' + esc(initials(o[0])) + "</span>" : circle("avatar", o[0]), b, false, false) + (b.headSepOld ? '<span class="hide"> </span>' : hsep);
    if (two) pic = two;
    // WhatsApp, one to one with someone unsaved: the number is the chat's name
    var hn = b.type === "wa" && !b.group && b.headNo === true ? others(b)[0] : null;
    return '<p class="mob-header' + (hn ? " unsaved" : "") + '">' + pic + (hn ? waNoSpan(hn) : headTitle(b)) + '<span class="hide"> - </span>' +
      (b.sub.trim() ? "<span>" + esc(b.sub.trim()) + "</span>" : "") + "</p>";
  }

  // a voice message: the play button, the sound bars (drawn by the CSS) and how long it is, the same in every chat app
  function voiceSpans(m) { return '<span class="play ic ic-play">&#9654;</span><span class="wave"></span><span class="length">' + esc(t(m.voice)) + "</span>"; }
  // an edited message's words: with what it said before, the words become an easter egg hiding the old ones
  function editedWords(m, text) { return m.edited && t(m.editedFrom) && t(text) ? "{{" + t(text) + "|" + t(m.editedFrom) + "}}" : text; }
  function editedBack(m) { var ef = m.text.match(/^\{\{([^}|]+)\|([^}]+)\}\}$/); if (ef) { m.text = ef[1]; m.editedFrom = ef[2]; } }
  // reading one back: the three spans and nothing else (the hidden name already taken off)
  function voiceBack(ns) {
    ns = ns.filter(function (n) { return n.nodeType === 1 || n.nodeValue.trim(); });
    if (ns.length !== 3 || !is(ns[0], "span.play.ic.ic-play") || !is(ns[1], "span.wave") || ns[1].childNodes.length || !is(ns[2], "span.length")) no();
    return ns[2].textContent;
  }
  // an iMessage call: the same call box as WhatsApp, one part per line
  // (Instagram DMs and Messenger use the same box, with their own words)
  var CALL_WORDS = {
    imsg: { back: "Call Back", title: function (m) { return (m.missed ? "Missed " : "") + (m.call === "video" ? "FaceTime Video" : "FaceTime Audio"); },
      list: ["FaceTime Audio", "FaceTime Video", "Missed FaceTime Audio", "Missed FaceTime Video", "Phone call"] },
    igdm: { back: "Call back", title: function (m) { return (m.missed ? "Missed " : "") + (m.call === "video" ? "video call" : "audio call"); },
      list: ["Audio call started", "Audio call ended", "Video call started", "Missed audio call", "Missed video call"] },
    twdm: { back: "Call back", title: function (m) { return (m.missed ? "Missed " : "") + (m.call === "video" ? "video call" : "audio call"); },
      list: ["Audio call", "Video call", "Missed audio call", "Missed video call"] },
    fbm: { back: "Call back", title: function (m) { return (m.missed ? "Missed " : "") + (m.call === "video" ? "video call" : "audio call"); },
      list: ["Missed video call", "Missed audio call", "Video chat", "Audio call", "Video call"] }
  };
  function callTitle(m, app) { var w = CALL_WORDS[app].title(m); return w.charAt(0).toUpperCase() + w.slice(1); }
  // in a group, who rang, after the title, for readers with the style off
  function callFrom(name) { return name ? '<span class="hide"> from ' + esc(name) + "</span>" : ""; }
  // reading it back: the name, taken off the title line ("" when there's none)
  function callFromBack(p) {
    var l = p.lastChild;
    if (!l || l.nodeType !== 1 || !is(l, "span.hide") || !/^ from ./.test(l.textContent) || !is(l.previousSibling, "b")) return "";
    p.removeChild(l); return l.textContent.slice(6);
  }
  function ck0from(box) { var tp = kids(box)[1]; return tp ? callFromBack(tp) : ""; }
  function callBox(m, app, from) {
    var video = m.call === "video";
    return ['<div class="call' + (m.missed ? " missed" : "") + '">', '  <p class="ic ' + (video ? 'ic-video">&#127909;' : 'ic-phone">&#128222;') + "</p>",
      "  <p><b>" + esc(t(m.callTitle) || callTitle(m, app)) + "</b>" + callFrom(from) + "</p>"].concat(t(m.callLen) ? ['  <p class="length">' + esc(t(m.callLen)) + "</p>"] : [],
      m.callBack ? ['  <p class="call-back">' + CALL_WORDS[app].back + "</p>"] : [], ["</div>"]);
  }
  // reading one back: the div.call inside a div.msg (anything else in it, and it stays as it is)
  function callBack(box, m, app) {
    var ck = kids(box), ic = ck.shift(), vid = is(ic, "p.ic.ic-video"), miss = box.classList.contains("missed");
    if (!vid && !is(ic, "p.ic.ic-phone") || ic.classList.length !== 2 || box.classList.length !== (miss ? 2 : 1)) no();
    var tb = ck.shift(); m.callFrom = tb ? callFromBack(tb) : ""; var tk = tb && kids(tb); if (!is(tb, "p:not([class])") || tk.length !== 1 || !is(tk[0], "b") || inl(tb).length !== 1) no();
    m.call = vid ? "video" : "voice"; m.missed = miss;
    if (tk[0].textContent !== callTitle(m, app)) m.callTitle = tk[0].textContent;
    if (is(ck[0], "p.length")) m.callLen = ck.shift().textContent;
    if (is(ck[0], "p.call-back")) { if (ck.shift().textContent !== CALL_WORDS[app].back) no(); m.callBack = true; }
    if (ck.length) no();
  }
  function imsgHTML(b) {
    var L = [], last = "";
    L.push('<div class="' + containerClass(b, "imsg") + '">');
    if (chatWall(b)) L.push(chatWall(b));
    L.push("  " + mobHead(b));
    L.push('  <div class="mob-body">');
    var body = [];
    b.msgs.forEach(function (m) {
      if (m.from === "sys") { body.push('<p class="mob-sys">' + fmt(m.text) + "</p>"); last = ""; return; }
      if (m.from === "typing") {
        var tc = typer(b, m); if (!tc) return;
        var tOut = tc.id === b.pov, tWho = b.group && !tOut;
        if (tWho && last !== tc.id) body.push('<p class="who">' + (isProfile(tc) ? profileName(tc) : esc(nameOf(tc))) + "</p>");
        body.push('<p class="msg ' + (tOut ? "out" : "in") + ' typing-indicator' + animCls(m.anim, m.animCol) + '"><span class="hide">' + typingHide(tc, !tWho) + "</span><span></span><span></span><span></span></p>");
        last = ""; return;
      }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov, side = out ? "out" : "in";
      // talking as an alt or an extra account: its name, and its class on this message's name
      var as = msgAs(c, m, "imsg"), start = body.length, keep = curAlts, who = m.from + (as ? ":" + m.as : "");
      if (as && as.alt) { curAlts = Object.assign({}, curAlts); curAlts[c.id] = as; }
      // a reply: "Ilya replied" (unless it's taken off), then the message it answers, faded, in the colour of whoever sent it
      var q = m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo && char(x.from); })[0] || extQuote(m);
      // in a group the "Ilya replied" line already says who it is, so the name line is left out (older chats had both, and keep them)
      var saysWho = q && !m.call && !m.noReplyLine && !t(m.replyLine) && !m.whoOld && !as;
      var showWho = b.group && !out && last !== who && !saysWho;
      if (showWho) body.push('<p class="who">' + (isProfile(c) ? profileName(c) : esc(nameOf(c))) + '<span class="hide">:</span></p>');
      last = out ? "" : who;
      var label = b.group && !out ? "" : hideLabel(nameOf(c));
      if (q && !m.call) {
        if (!m.noReplyLine) body.push('<p class="reply ' + side + '">' + esc(t(m.replyLine) || (out ? "You replied" : nameOf(c) + " replied")) + "</p>");
        body.push(imsgQuote(q, q.from === b.pov ? "out" : "in", m.qOld));
      }
      var tStart = q && !m.call && !m.noThread ? body.length : -1; // the reply goes in an "imsg-thread", the curved line from the quote
      var bubbles = [];
      // a call: a box of its own, instead of the words and pictures
      if (m.call) bubbles.push({ cls: "msg " + side, call: callBox(m, "imsg", b.group ? shownName(c) : "") });
      else {
        if (m.text.trim()) bubbles.push({ cls: "msg " + side + (m.sms ? " sms" : ""), inner: fmt(m.text) });
        var pics = shownPhotos(m);
        if (pics.length || realVideo(m)) bubbles.push({ cls: "msg " + side + " gallery", pics: pics });
        if (t(m.voice)) bubbles.push({ cls: "msg " + side + " voice", inner: voiceSpans(m) });
      }
      var taps = (m.reacts || []).filter(function (r) { return r.emoji.trim(); });
      // tapbacks: the message becomes a div, with a reacts line for each one first, then the message
      bubbles.forEach(function (bb, i) {
        var rs = i === bubbles.length - 1 ? taps.map(function (r) {
          return '<p class="reacts' + (r.by === b.pov ? " me" : "") + '"><span class="hide">[' + esc(nameOf(char(r.by))) +
            " reacted </span>" + esc(r.emoji.trim()) + '<span class="hide">]</span></p>';
        }) : [];
        if (bb.call) body = body.concat(['<div class="' + bb.cls + '">'], ind(rs.concat(bb.call), 1), ["</div>"]);
        else if (bb.pics) body = body.concat(chatGallery("imsg", bb.cls, label, bb.pics, "", rs, m));
        else if (rs.length) body = body.concat(['<div class="' + bb.cls + '">'], ind(rs, 1), ["  <p>" + label + bb.inner + "</p>", "</div>"]);
        else body.push('<p class="' + bb.cls + '">' + label + bb.inner + "</p>");
      });
      if (hasLink(m) && !m.call) body = body.concat(chatLinkCard(m, side, m.text.trim() ? "" : nameOf(c)));
      if (tStart >= 0 && body.length > tStart) body = body.slice(0, tStart).concat(['<div class="' + (m.thOld ? "thread " : "imsg-thread ") + (q.from === b.pov ? "out" : "in") + '">'], ind(body.slice(tStart), 1), ["</div>"]);
      if (m.edited && !m.call) body.push('<p class="' + (out ? "edited" : "imsg-edited-in") + '">Edited</p>');
      if (m.status.trim()) body.push('<p class="status">' + esc(m.status.trim()) + "</p>");
      if (as) { body = body.slice(0, start).concat(asClasses(body.slice(start).join("\n"), c, as).split("\n")); curAlts = keep; }
    });
    L = L.concat(ind(body, 2));
    L.push("  </div>");
    if (barTyped(b)) L.push('  <p class="footer"><span class="plus">+</span><span class="hide"> </span><span class="msgbar typed">' + fmt(b.barText) + (b.cursor ? CURSOR : "") + '<span class="hide"> </span>' + (b.barMic ? '<span class="mic ic ic-mic">&#127908;</span>' : sendBtn(true)) + "</span></p>");
    else if (barOn(b)) L.push('  <p class="footer"><span class="plus">+</span><span class="hide"> </span><span class="msgbar">iMessage<span class="hide"> </span><span class="mic ic ic-mic">&#127908;</span></span></p>');
    L.push("</div>");
    return L.join("\n");
  }

  // the words after the delivered and sent ticks, for readers with the style off (older HTML without them still reads, and gets them)
  var WA_TICK_WORDS = { delivered: '<span class="hide"> Delivered</span>', sent: '<span class="hide"> Sent</span>' };
  function waPfp(c, uns) {
    if (isProfile(c)) return '<p class="avatar' + (uns ? " unsaved" : "") + '"><span class="pfp pfp-' + slugOf(c) + '"></span></p>';
    var u = picUrl(c.pic);
    if (u) return '<p class="avatar ' + colourClass(c) + '"><span class="pfp"><img ' + (c.land ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(c.alt.trim() || ("Profile picture of " + nameOf(c))) + '"></span></p>';
    return '<p class="avatar ' + colourClass(c) + '">' + (c.showInitials !== false ? esc(initials(c)) : "") + "</p>";
  }
  function groupPic(b) {
    var g = b.gp || newGroupPic(), pc = char(g.from);
    if (isProfile(pc)) return pc; // a group picture made as a profile, so it can be used in more than one chat or fic
    return { kind: "oneoff", name: b.title.trim() || "Group", colour: g.colour, showInitials: g.showInitials,
      initials: g.initials || (b.title.trim() || "G").charAt(0).toUpperCase(), pic: g.pic, alt: g.alt, land: g.land };
  }
  var FILM = String.fromCodePoint(127909); // the film WhatsApp puts before Video in a quote
  function waQuote(b, m) {
    var q = b.msgs.filter(function (x) { return x.id === m.replyTo; })[0] || extQuote(m);
    if (!q) return "";
    var qc = char(q.from); if (!qc) return "";
    var you = q.from === b.pov;
    // saved or not: as the message it quotes, or for one from before the chat, as it was read (or the usual for them)
    var qu = !you && (b.group && q.id === "ext" ? (typeof m.qNo === "boolean" ? m.qNo : waNoDef(qc)) : waNo(b, q, qc));
    var cls = you ? " colour8" : isProfile(qc) ? (qu ? " pfp-" + slugOf(qc) + " unsaved" : "") : (b.group ? " " + colourClass(qc) : "");
    var who = you ? "You" : isProfile(qc) && qu ? "~ " + waOwnSpan(qc) : waName(qc, qu);
    var txt = plain(q.text).trim(), th = !m.qPlain && imsgThumb(q);
    // a reply to a photo or video: a camera (or film) and its caption or the word, then a small square of it on the right
    if (th) return '<p class="quote' + cls + (th.video ? " video" : "") + '"><span class="hide">[Replying to </span><b>' + who + '</b><span class="hide">:</span><br>' + (th.video ? "&#127909; " : "&#128247; ") + esc(txt || (th.video ? "Video" : "Photo")) +
      '<span class="photo">' + (th.url ? "<img " + (th.land ? 'class="landscape" ' : "") + 'src="' + esc(th.url) + '" alt="' + esc(th.alt) + '">' : '<span class="img-desc">[' + esc(th.desc) + "]</span>") + '</span><span class="hide">]</span></p>';
    if (q.vidMode === "real") return '<p class="quote' + cls + '"><span class="hide">[Replying to </span><b>' + who + '</b><span class="hide">:</span><br>&#127909; ' + esc(txt || "Video") + '<span class="hide">]</span></p>';
    if (!txt && q.photos && q.photos.length) txt = "Photo";
    return '<p class="quote' + cls + '"><span class="hide">[Replying to </span><b>' + who + '</b><span class="hide">:</span><br>' + esc(txt) + '<span class="hide">]</span></p>';
  }
  function waHTML(b) {
    var L = [], last = "", lastSide = "", lastNo = false;
    L.push('<div class="' + containerClass(b, "wa") + '">');
    // a one-off wallpaper picture, just for this chat: it goes first, behind everything else
    if (chatWall(b)) L.push(chatWall(b));
    if (b.header === "bar") {
      var o = others(b), pc;
      if (b.group) pc = waPfp(groupPic(b));
      else pc = o[0] ? waPfp(o[0]) : '<span class="avatar colour5">?</span>';
      var sub = b.sub.trim();
      if (b.group && !sub) sub = o.map(nameOf).concat(["You"]).join(", ");
      // the back arrow, the picture, the name, the status line under it, then the buttons
      pc = b.headPic === false ? "" : labeled(pc.replace(/^<p /, "<span ").replace(/<\/p>$/, "</span>"), b);
      // one to one with someone unsaved: the number alone is the chat's name
      var hn = !b.group && b.headNo === true && o[0] ? o[0] : null;
      var subH = sub ? esc(sub) : "";
      L.push("  " + '<p class="mob-header' + (hn ? " unsaved" : "") + '"><span class="back"><span class="ic ic-back">&#8592;</span></span>' + pc +
        '<span class="chat-name">' + (hn ? waNoSpan(hn) : headTitle(b)) + "</span>" + (subH ? '<span class="hide"> - </span><span>' + subH + "</span>" : "") +
        '<span class="btns"><span class="ic ic-video">&#127909;</span><span class="ic ic-menu">&#8942;</span></span></p>');
    } else if (b.header !== "none") L.push("  " + mobHead(b));
    L.push('  <div class="mob-body">');
    var body = [];
    b.msgs.forEach(function (m) {
      if (m.from === "sys") { body.push('<p class="mob-sys">' + fmt(m.text) + "</p>"); last = ""; return; }
      if (m.from === "typing") {
        var tc = typer(b, m); if (!tc) return;
        // the same dots as every app, with the name hidden; in a group with pictures, in a row after their picture
        var tOut = tc.id === b.pov, tu = !tOut && waNoM(b, m, tc);
        var tb = ['<p class="msg ' + (tOut ? "out" : "in") + ' tail typing-indicator' + animCls(m.anim, m.animCol) + '"><span class="hide">' + (tu ? "<em>" + esc(waPlain(tc, true)) + "</em> is typing..." : typingHide(tc, true)) + "</span><span></span><span></span><span></span></p>"];
        if (b.group && !tOut && b.pics) tb = ['<div class="row">', "  " + waPfp(tc, tu)].concat(ind(tb, 1)).concat(["</div>"]);
        body = body.concat(tb);
        last = ""; return;
      }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov, side = out ? "out" : "in";
      // unsaved (a "~" and a number by the name) or saved; a change partway through someone's messages shows their name again
      var un = out ? waNoDef(c) : waNo(b, m, c);
      var first = last !== m.from || (b.group && !out && un !== lastNo);
      last = m.from; lastNo = un;
      var showWho = b.group && !out && first;
      var rows = b.group && b.pics && !out;
      var photos = shownPhotos(m);
      var link = m.link && (m.link.title.trim() || m.link.url.trim() || picUrl(m.link.img) || m.link.imgdesc.trim()) ? m.link : null;
      // a call or a shared contact is a bubble of its own, instead of the words and pictures
      var card = m.call ? "call" : char(m.contact) ? "contact" : "";
      if (card) { photos = []; link = null; }
      // a video in the message: a still (its picture, with a play button) or a real one that plays
      var vmode = m.vidMode || "", vreal = vmode === "real" && !card ? waVideoTag(m.dcVideoSrc, m.dcVideoTitle) : "";
      if (vreal) photos = [];
      // the little tail goes on the first message in a run, unless the writer moved it
      var tail = typeof m.tail === "boolean" ? m.tail : first;
      var cls = "msg " + side + (tail ? " tail" : "") + (card === "contact" ? " contact" : photos.length || vreal ? " gallery" : link && !card ? " share" : "");
      var label = hideLabel(waPlain(c, un));
      var inner = [];
      var open = '<div class="' + cls + '">';
      if (showWho && m.call) showWho = false; // a call has no words from anyone, so no name
      if (showWho) inner.push('<p class="who ' + (isProfile(c) ? "pfp-" + slugOf(c) + (un ? " unsaved" : "") : colourClass(c)) + '">' + waName(c, un) + '<span class="hide">:</span></p>');
      else if (photos.length || vreal || link || card === "contact") open += '<p class="hide"><em>' + esc(waPlain(c, un)) + ":</em></p>";
      if (m.fwd && !m.call) inner.push('<p class="fwd"><span class="ic ic-forward">&#8618;</span> Forwarded</p>');
      if (m.replyTo && !card) { var q = waQuote(b, m); if (q) inner.push(q); }
      var lab = showWho ? "" : label;
      if (card === "call") {
        var video = m.call === "video", miss = m.missed, icon = video ? "&#127909;" : "&#128222;";
        var what = (miss ? "Missed " : "") + (video ? "video call" : "voice call");
        // each part of the call on a line of its own
        inner.push('<div class="call' + (miss ? " missed" : "") + '">', '  <p class="ic ic-wa-' + (video ? "video" : "call") + "-" + (miss ? "missed" : out ? "out" : "in") + '">' + icon + "</p>",
          "  <p><b>" + what.charAt(0).toUpperCase() + what.slice(1) + "</b>" + callFrom(b.group ? waPlain(c, un) : "") + "</p>", '  <p class="length">' + esc(miss ? "Tap to call back" : t(m.callLen)) + "</p>", "</div>");
      } else if (card === "contact") {
        var cc = char(m.contact), pf = waPfp(cc);
        inner.push('<p class="wa-contact"><span' + pf.slice(2, -4) + "</span>" + hid(" ") + esc(nameOf(cc)) + "</p>");
      } else if (vreal) {
        inner = inner.concat(videoLines(m, [], "wa"));
        if (m.text.trim()) inner.push('<p class="caption">' + fmt(m.text) + "</p>");
      } else if (photos.length) {
        var pl = photoLines("wa", photos);
        if (vmode === "still" && photos.length === 1) pl[0] = pl[0].replace('<p class="photos one">', '<p class="photos one video">');
        inner = inner.concat(pl);
        if (m.text.trim()) inner.push('<p class="caption">' + fmt(m.text) + "</p>");
      } else if (link) {
        if (link.url.trim() && link.showUrl) inner.push('<p><span class="fake-link">' + esc(link.url.trim()) + "</span></p>");
        var lk = ['<div class="link-card">'], vid = picUrl(link.video || "");
        // older work had the video and its words in a div: it keeps it
        if (vid && link.oldDiv) {
          lk.push('  <div class="link-img video' + (isVert(link, "video") ? ' vertical">' : '">'), '    <p>' + frameOrVideo(vid, link.title.trim()).replace(FRAME_WH, isVert(link, "video") ? VERT_WH : FRAME_WH) + "</p>" +
            (link.imgdesc.trim() ? '\n    <p class="video-desc">[' + esc(link.imgdesc.trim()) + "]</p>" : ""), "  </div>");
          lk = lk.concat(ind(linkCardLines(Object.assign({}, link, { top: "none" }), false, true), 1));
        } else lk = lk.concat(ind(linkCardLines(link, false, true), 1)); // the same card as every chat's
        lk.push("</div>");
        inner.push(lk.join("\n"));
        if (m.text.trim()) inner.push('<p class="caption">' + fmt(m.text) + "</p>");
      } else if (t(m.voice)) {
        inner.push('<p class="voice">' + lab + voiceSpans(m) + "</p>");
      } else {
        inner.push("<p" + (m.big ? ' class="wa-big"' : "") + ">" + lab + fmt(m.text) + "</p>");
      }
      var tick = !out || card ? "" : m.tick === "read" ? ' <span class="wa-read ic ic-read">✓✓</span>' + hid(" Read") :
        m.tick === "delivered" ? ' <span class="ic ic-delivered">✓✓</span>' + WA_TICK_WORDS.delivered : m.tick === "sent" ? ' <span class="ic ic-sent">✓</span>' + WA_TICK_WORDS.sent : "";
      // a blank time with no ticks leaves the line out
      if (m.time.trim() || tick || (m.edited && !card)) inner.push('<p class="time">' + (m.edited && !card ? "Edited " : "") + esc(m.time.trim()) + tick + "</p>");
      if (card === "contact") inner.push('<p class="wa-contact-btn">Message</p>');
      var block = [open].concat(ind(inner.join("\n").split("\n"), 1)).concat(["</div>"]);
      if (rows) {
        block = ['<div class="row' + (first ? "" : " same") + '">'].concat(first ? ["  " + waPfp(c, un)] : []).concat(ind(block, 1)).concat(["</div>"]);
      }
      body = body.concat(block);
      var r = (m.waReacts || "").trim();
      if (r) {
        body.push('<p class="reacts' + (out ? " out" : rows ? " indent" : "") + '"><span class="hide">[Reactions: </span>' + esc(r) +
          (m.waCount.trim() ? ' <span class="count">' + esc(m.waCount.trim()) + "</span>" : "") + '<span class="hide">]</span></p>');
      }
      lastSide = side;
    });
    L = L.concat(ind(body, 2));
    L.push("  </div>");
    if (barOn(b)) {
      var typed = barTyped(b);
      L = L.concat(ind(['<p class="footer">', '  <span class="msgbar' + (typed ? " typed" : "") + '">', '    <span class="ic ic-emoji">&#9786;</span>',
        typed ? '    <span class="wa-placeholder">' + fmt(b.barText) + (b.cursor ? CURSOR : "") + "</span>" : '    <span class="wa-placeholder">Message</span>',
        '    <span class="ic ic-paperclip">&#128206;</span>'].concat(typed ? [] : ['    <span class="ic ic-camera">&#128247;</span>'])
        .concat(["  </span>", typed ? "  " + sendBtn() : '  <span class="mic ic ic-wa-mic">&#127908;</span>', "</p>"]), 1));
    }
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Twitter/X DMs ----------

  // a round picture as its own line (the picture beside a run of messages in a group)
  function pfpLine(c) { var h = circle("avatar", c); return "<p" + h.slice(5, -7) + "</p>"; }
  function dmName(c) { return isProfile(c) ? pSpan("name", c, null, twName(c)) : esc(nameOf(c)); }
  function twdmHTML(b) {
    var o = others(b), head = b.group ? groupPic(b) : o[0];
    var name = t(b.title) ? esc(t(b.title)) : b.group ? "Group chat" : head ? dmName(head) : "Someone";
    var L = ['<div class="' + containerClass(b, "twdm") + '">'].concat(chatWall(b) ? [chatWall(b)] : []).concat([
      '  <p class="mob-header"><span class="back"><span class="ic ic-back">&#8592;</span></span>' + labeled(head ? circle("avatar", head) : '<span class="avatar colour5">?</span>', b) +
      '<span class="chat-name">' + name + '</span><span class="btns"><span class="ic ic-video">&#127909;</span><span class="ic ic-phone">&#128222;</span></span></p>',
      '  <div class="mob-body">']);
    // in a group, each run of messages from one person goes in a row, with their picture and name first
    // (a profile's name from the profile, or typed as it is in the cast)
    function rowName(c) { return b.plainNames && isProfile(c) ? esc(nameOf(c)) : dmName(c); }
    var body = [], row = null;
    function close() { if (row) body = body.concat(['<div class="row">'], ind(row.lines, 1), ["</div>"]); row = null; }
    b.msgs.forEach(function (m) {
      if (m.from === "sys") { close(); body.push('<p class="mob-sys">' + fmt(m.text) + "</p>"); return; }
      if (m.from === "typing") {
        // typing dots: a message from whoever is typing, so in a group they go in that person's row
        var tc = typer(b, m); if (!tc) return;
        var tOut = tc.id === b.pov, tg = b.group && !tOut;
        if (!tg || (row && row.from !== tc.id)) close();
        if (tg && !row) row = { from: tc.id, first: true, lines: [pfpLine(tc), '<p class="who">' + rowName(tc) + '<span class="hide">:</span></p>'] };
        if (tg) row.first = false;
        (tg ? row.lines : body).push('<p class="msg ' + (tOut ? "out" : "in") + ' typing-indicator' + animCls(m.anim, m.animCol) + '"><span class="hide">' + typingHide(tc, true) + "</span><span></span><span></span><span></span></p>");
        return;
      }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov, side = out ? "out" : "in", grouped = b.group && !out;
      if (!grouped || (row && row.from !== m.from)) close();
      if (grouped && !row) row = { from: m.from, first: true, lines: [pfpLine(c), '<p class="who">' + rowName(c) + '<span class="hide">:</span></p>'] };
      var to = grouped ? row.lines : body;
      var q = m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo; })[0] || extQuote(m);
      if (q && char(q.from)) {
        var qt = plain(q.text).trim() || (q.vidMode ? "Video" : q.photos.length ? "Photo" : t(q.voice) ? "Voice message" : "");
        if (qt.length > 60 && q.id !== "ext") qt = qt.slice(0, 57).trim() + "...";
        to.push('<p class="reply ' + side + '">Replied to ' + (q.from === b.pov ? "you" : esc(nameOf(char(q.from)))) + "</p>",
          '<p class="quote ' + side + '">' + (m.qOld ? '<span class="hide">(</span>' : replyHide(q)) + esc(qt) + '<span class="hide">' + (m.qOld ? ")" : "]") + "</span></p>");
      }
      // a call: its box, the same as every chat's, instead of everything else
      if (m.call) { to.push('<div class="msg ' + side + '">'); ind(callBox(m, "twdm", b.group ? nameOf(c) : ""), 1).forEach(function (l) { to.push(l); }); to.push("</div>"); if (grouped) row.first = false; }
      var bubbles = [], pics = m.call ? [] : shownPhotos(m);
      if (m.call) {} else if (pics.length || realVideo(m)) bubbles.push([side + " gallery", pics]);
      if (t(m.text) && !m.call) bubbles.push([side, fmt(editedWords(m, m.text))]);
      if (t(m.voice) && !m.call) bubbles.push([side + " voice", voiceSpans(m)]);
      bubbles.forEach(function (bb) {
        // the first message under a name in a group needs no hidden name: the name is just above it
        var lbl = grouped && row.first ? "" : hideLabel(nameOf(c));
        if (typeof bb[1] !== "string") chatGallery("twdm", "msg " + bb[0], lbl, bb[1], "", null, m).forEach(function (l) { to.push(l); });
        else to.push('<p class="msg ' + bb[0] + '">' + lbl + bb[1] + "</p>");
        if (grouped) row.first = false;
      });
      if (hasLink(m) && !m.call) chatLinkCard(m, side, t(m.text) || pics.length ? "" : nameOf(c)).forEach(function (l) { to.push(l); });
      if (m.edited) to.push('<p class="edited ' + side + '">Edited</p>'); // under the message it's about
      if (t(m.waReacts)) to.push('<p class="reacts' + (out ? " out" : "") + '"><span class="hide">[Reactions: </span>' + esc(t(m.waReacts)) + (t(m.waCount) ? ' <span class="count">' + esc(t(m.waCount)) + "</span>" : "") + '<span class="hide">]</span></p>');
      // in a group, Sent or Seen goes under the row (older chats had it inside)
      if (t(m.status)) { if (grouped && !m.statusIn) { close(); to = body; } to.push('<p class="status">' + esc(t(m.status)) + "</p>"); }
    });
    close();
    L = L.concat(ind(body, 2));
    L.push("  </div>");
    if (barTyped(b)) L.push('  <p class="footer"><span class="plus">+</span><span class="hide"> </span><span class="msgbar typed">' + fmt(b.barText) + (b.cursor ? CURSOR : "") + '<span class="hide"> </span>' + (b.barMic ? '<span class="ic ic-mic">&#127908;</span>' : sendBtn()) + "</span></p>");
    else if (barOn(b)) L.push('  <p class="footer"><span class="plus">+</span><span class="hide"> </span><span class="msgbar">Message<span class="hide"> </span><span class="ic ic-mic">&#127908;</span></span></p>');
    if (b.nav) L.push('  <p class="nav"><span class="ic ic-tw-home">&#8962;</span> <span class="ic ic-tw-search">&#128269;</span> <span class="ic ic-x-grok">&#8856;</span> ' +
      '<span class="ic ic-tw-bell">&#128276;</span>' + (t(b.badge) ? '<span class="badge"><span class="hide"> (</span>' + esc(t(b.badge)) + '<span class="hide">)</span></span>' : "") +
      ' <span class="on ic ic-x-chat">&#128172;</span></p>');
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Discord ----------

  // a Discord name: a profile's Discord username (or its name, if it has no username), or the name as typed
  function dcHandle(c) { return appBit(c, "dc", "handle").replace(/^@/, "") || noAt(c.prof.handle); }
  // a profile's Discord name: its Discord username, or else a name just for Discord, or else its username, or else its name
  function dcByName(c) { return !rawBit(c, "dc", "handle") && !!rawBit(c, "dc", "name"); }
  function dcPlain(c) { return isProfile(c) ? (dcByName(c) ? appBit(c, "dc", "name") : dcHandle(c) || nameOf(c)) : nameOf(c); }
  function dcNameHTML(c) { return isProfile(c) ? (dcHandle(c) && !dcByName(c) ? pSpan("handle", c, null, dcHandle(c)) : pSpan("name", c, null, dcPlain(c))) : esc(nameOf(c)); }
  // the round picture: a colour (with initials, unless they're turned off), a picture, or a profile
  function dcAvatar(c, tag) {
    var h = circle("avatar", c);
    return tag === "p" ? "<p" + h.slice(5, -7) + "</p>" : h;
  }
  // a profile's Discord server tag (its picture and letters are in the profile CSS), unless the chat leaves tags off
  // tags go on name lines only, not in replies
  function dcTag(c, reply) {
    if (!b0 || b0.dcTags === false || reply) return "";
    // a profile's own tag, then a tag typed in the cast (a profile can have both, and then both show)
    var own = hasTag(c) ? '<span class="dc-tag pfp-' + slugOf(c) + '"></span>' : "";
    return own + (t(c.dctag) ? ' <span class="dc-tag">' + esc(t(c.dctag)) + "</span>" : "");
  }
  // a profile's server tag: its own, or the alt in use in this chat has one
  function hasTag(c) { var a = isProfile(c) && altOf(c); return isProfile(c) && !!(t(c.prof.dctag) || t(c.prof.dctagpic) || a && (t(a.dctag) || t(a.dctagpic))); }
  function anyTag(c) { return isProfile(c) && (t(c.prof.dctag) || t(c.prof.dctagpic) || (c.prof.alts || []).some(function (a) { return t(a.dctag) || t(a.dctagpic); })); }
  // their email address, or the alt's in this chat
  function emailOf(c) { var a = altOf(c); return a && t(a.email) || t(c.prof.email); }
  // a profile's address for a Gmail email: its extra account's, or its own. Empty when the profile has none, and then one can be typed
  function gmProfAddr(c, acc) { if (!isProfile(c)) return ""; var a = accOf(c, acc, "gm"); return a && t(a.handle) ? t(a.handle) : emailOf(c); }
  function dcColour(c) { return isProfile(c) ? "pfp-" + slugOf(c) : colourClass(c); }
  // Discord's own ways of marking up words: ||spoiler||, `code`, <@someone>, <@!you>, <@&role>, <#channel>, **bold** and *italics*
  // server emoji you reuse, one per line: :name: (or the name without colons, for alt text without them), the picture's link,
  // and, if it isn't the name, the alt text
  function dcEmojiMap(b) {
    var o = {};
    t(b && b.dcEmojis).split(/\n/).forEach(function (l) {
      var x = l.trim().match(/^(:?)([A-Za-z0-9_]+):?\s+(\S+)(?:\s+(.+))?$/);
      if (x) o[x[2]] = { url: x[3], alt: x[4] || (x[1] ? ":" + x[2] + ":" : x[2]) };
    });
    return o;
  }
  // :1:, :2:... is the message's own server emoji (added with "+ A server emoji"), and any other :name: is one from the chat's list
  var dcNow = null;
  function dcEmojiImg(name, cls) {
    var e = /^\d+$/.test(name) ? dcNow && (dcNow.dcEmo || [])[name - 1] : dcEmojiMap(b0)[name];
    return e && t(e.url) ? '<img class="' + cls + '" src="' + esc(picUrl(e.url)) + '" alt="' + esc(e.alt) + '">' : "";
  }
  function dcFmt(text) {
    return fmt(text).replace(/:([A-Za-z0-9_]+):/g, function (x, n) { return dcEmojiImg(n, "dc-inline-emoji") || x; })
      .replace(/`([^`]+)`/g, '<span class="dc-code">$1</span>')
      .replace(/\|\|(.+?)\|\|/g, '<span class="dc-spoiler-text">$1</span>')
      .replace(/&lt;@!(.+?)&gt;/g, '<span class="dc-mention me">@$1</span>')
      .replace(/&lt;@&amp;(.+?)&gt;/g, '<span class="dc-role-mention">@$1</span>')
      .replace(/&lt;@(.+?)&gt;/g, '<span class="dc-mention">@$1</span>')
      .replace(/&lt;#(.+?)&gt;/g, '<span class="dc-mention">#$1</span>');
  }
  function dcReacts(m) {
    var rs = (m.dcReacts || []).filter(function (r) { return t(r.emoji) || t(r.pic); });
    if (!rs.length) return "";
    return '<p class="reacts"><span class="hide">[Reactions: </span>' + rs.map(function (r) {
      var ce = t(r.emoji).match(/^:([A-Za-z0-9_]+):$/), img = t(r.pic) ? '<img class="dc-inline-emoji" src="' + esc(picUrl(r.pic)) + '" alt="' + esc(r.alt || "") + '">' : ce && dcEmojiImg(ce[1], "dc-inline-emoji");
      return '<span class="dc-reaction' + (r.me ? " me" : "") + '">' + (img || esc(t(r.emoji))) + ' <span class="count">' + esc(t(r.count) || "1") + "</span></span>";
    }).join(" ") + '<span class="hide">]</span></p>';
  }
  // a YouTube or Vimeo page link becomes the embed link those sites give (a page link in an iframe won't play)
  // a sensible size for a video's iframe when the work skin is off (the browser's own is 300 by 150)
  var FRAME_WH = 'width="560" height="315"', VERT_WH = 'width="315" height="560"';
  // a video's iframe, the way the chapters write it: the size, the link, no border, and full screen allowed
  function frameTag(url, title) { return '<iframe ' + FRAME_WH + ' src="' + esc(url) + '" frameborder="0" allowfullscreen title="' + esc(title) + '"></iframe>'; }
  // an upright (9:16) video: ticked, or (until it's ticked or not) a YouTube Shorts link
  var VERT_KEY = { dcVideoSrc: "vVert", vUrl: "vVert", video: "vVert", fbLVideo: "fbLVert", callVideoSrc: "callVert" };
  function isVert(o, srcK) { var k = VERT_KEY[srcK || "dcVideoSrc"]; return o[k] !== undefined ? !!o[k] : /\/shorts\//i.test(o[srcK || "dcVideoSrc"] || ""); }
  // the video's box marked vertical, and its frame made tall
  function vert(s, on) { return on ? s.replace(/(class="(?:[^"]* )?video)(?=[ "])/, "$1 vertical").replace(FRAME_WH, VERT_WH) : s; }
  function vertL(L, on) { return on ? vert(L.join("\n"), on).split("\n") : L; }
  // the tick, under the video's box (a Shorts link ticks it)
  function vertField(P, o, srcK) {
    var k = VERT_KEY[srcK || "dcVideoSrc"];
    if (o[k] === undefined && isVert(o, srcK)) o[k] = true;
    return field(P + "." + k, "Upright video (9:16, like Shorts or Reels)", { type: "check" });
  }
  function embedUrl(u) {
    var x = String(u || ""), m = x.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*?&)?v=|shorts\/|live\/)([\w-]{6,})/i) || x.match(/^https?:\/\/youtu\.be\/([\w-]{6,})/i);
    if (m) return "https://www.youtube.com/embed/" + m[1];
    m = x.match(/^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)(?:\/([0-9a-f]{6,}))?(?=[/?#]|$)/i);
    if (m) return "https://player.vimeo.com/video/" + m[1] + (m[2] ? "?h=" + m[2] : "");
    m = x.match(/^https?:\/\/(?:www\.)?archive\.org\/details\/([^/?#]+)/i);
    if (m) return "https://archive.org/embed/" + m[1];
    return x;
  }
  // a real video: its embed code (an iframe), a video file's link (a video tag), or any other link (an iframe)
  function dcVideoTag(src, title) {
    var x = t(src), m = x.match(/<(iframe|video)\b[^>]*?\ssrc="([^"]+)"/i);
    var url = picUrl(m ? m[2].replace(/&amp;/g, "&") : x); if (!url) return "";
    var kind = m ? m[1].toLowerCase() : /\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(url) ? "video" : "iframe";
    if (kind === "iframe") url = embedUrl(url);
    return kind === "video" ? '<video src="' + esc(url) + '" controls title="' + esc(t(title) || "Video") + '"></video>' : frameTag(url, t(title) || "Video");
  }
  // a video link: a video file goes in a video tag, and anything else in an iframe (like the chapters)
  function frameOrVideo(url, title) {
    if (/\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(url)) return '<video src="' + esc(url) + '" controls title="' + esc(title) + '"></video>';
    return frameTag(embedUrl(url), title);
  }
  // WhatsApp's real video: the embed code's iframe, as the video sites give it, or a video tag for a video file
  function waVideoTag(src, title) { return dcVideoTag(src, title); }
  function dcVideoBack(el, o, srcK, titleK) {
    var v = el.querySelector(":scope > iframe, :scope > video"); if (!v || el.children.length !== 1) no();
    o[srcK] = v.getAttribute("src"); o[titleK] = v.getAttribute("title") === "Video" ? "" : v.getAttribute("title") || "";
    var bx = el.closest(".video"); if (VERT_KEY[srcK]) o[VERT_KEY[srcK]] = !!(bx && bx.classList.contains("vertical"));
  }
  // a link card's video: none, a still, or a real one (older saves: a video link is a real one, the tick a still)
  function dcCardVid(l) { return l.vidMode !== undefined ? l.vidMode : t(l.video) ? "real" : l.dcVideo ? "still" : ""; }
  function dcCard(l) {
    var L = [];
    if (picUrl(l.thumb)) L.push('<p class="link-thumb"><img src="' + esc(picUrl(l.thumb)) + '" alt=""></p>');
    if (t(l.site)) L.push('<p class="link-desc">' + esc(t(l.site)) + "</p>");
    if (t(l.author)) L.push('<p class="link-desc"><b>' + esc(t(l.author)) + "</b></p>");
    if (t(l.title)) L.push('<p class="link-title">' + fmt(t(l.title)) + "</p>");
    if (t(l.caption)) L.push("<p>" + fmt(t(l.caption)) + "</p>");
    if (t(l.desc)) L.push('<p class="link-desc">' + esc(t(l.desc)) + "</p>");
    // a video that really plays (its embed link), or a picture (a still, with a play button, for a video)
    var vm = dcCardVid(l);
    if (vm === "real") { if (waVideoTag(l.video, l.alt)) L.push(vert('<p class="link-img video">' + waVideoTag(l.video, l.alt) + "</p>", isVert(l, "video"))); }
    else if (picUrl(l.img)) L.push('<p class="link-img' + (vm === "still" ? " video" : "") + '"><img src="' + esc(picUrl(l.img)) + '" alt="' + esc(t(l.alt)) + '"></p>');
    if (t(l.bottom)) L.push('<p class="bottom">' + fmt(t(l.bottom)) + "</p>");
    return ['<div class="link-card' + (l.siteCls ? " " + l.siteCls : "") + '">'].concat(ind(L, 1), ["</div>"]);
  }
  // the words of a message someone replied to, as Discord shows them in the line above
  function dcQuoteText(q) {
    var x = plain(q.text).replace(/\*\*|\*|\|\||`/g, "").replace(/<@[!&]?(.+?)>/g, "@$1").replace(/\s+/g, " ").trim();
    return x || (shownPhotos(q).length ? "Click to see attachment" : "");
  }
  // a NEW line, a date line, or both
  function dcSys(m) {
    if (m.from === "dcnew") return '<p class="mob-sys dc-new">' + (t(m.text) ? "<span>" + fmt(m.text) + '</span><span class="hide"> - </span>' : "") + '<span class="dc-new-tag">New</span></p>';
    if (m.from === "dcrenamed") return '<p class="mob-sys dc-renamed">' + dcFmt(t(m.text)) + (t(m.time) ? ' <span class="hide">(</span><span class="time">' + esc(t(m.time)) + '</span><span class="hide">)</span>' : "") + "</p>";
    if (m.from === "dccall") {
      // a call in a DM: the phone, the title, how long and when, then who was in it
      var fc = (m.callFaces || []).map(char).filter(Boolean);
      // each part is a line of its own, so AO3 doesn't wrap loose parts in a paragraph
      return ['<div class="call' + (m.ongoing ? " ongoing" : m.missed ? " missed" : "") + '">', '  <p class="ic ic-phone">&#128222;</p>',
        "  <p><b>" + fmt(t(m.text) || (m.ongoing ? "Ongoing Call" : m.missed ? "Missed call" : "Call Ended")) + "</b></p>",
        '  <p class="length">' + esc(t(m.callLen)) + "</p>"].concat(fc.length && !m.missed ? ['  <p class="faces">' + fc.map(function (c) {
          return isProfile(c) ? '<span class="face"><span class="pfp pfp-' + slugOf(c) + '"></span></span>' : circle("face", c);
        }).join("") + "</p>"] : []).concat(["</div>"]).join("\n");
    }
    if (m.from === "dcjoin") {
      var c = typer(b0, m), nm = c ? dcPlain(c) : "", tx = t(m.text) || "Welcome, " + nm + ".", i = tx.indexOf(nm);
      var who = (m.plainB ? "<b>" : '<b class="' + (c ? dcColour(c) : "") + '">') + (c ? dcNameHTML(c) : "") + "</b>";
      var line = i < 0 ? who + " " + fmt(tx) : fmt(tx.slice(0, i)) + who + fmt(tx.slice(i + nm.length));
      return '<p class="mob-sys dc-new-user">' + line + (t(m.time) ? ' <span class="hide">(</span><span class="time">' + esc(t(m.time)) + '</span><span class="hide">)</span>' : "") + "</p>";
    }
    return '<p class="mob-sys">' + fmt(m.text) + "</p>";
  }
  var b0 = null; // the Discord chat being made, for the join lines
  function dcTitle(b) {
    if (t(b.title)) return esc(t(b.title));
    if (!dcDm(b)) return "general";
    var o = dcWith(b); return o ? dcNameHTML(o) : "Someone";
  }
  // a DM: with the person's picture at the top, an @, or no header at all
  function dcDm(b) { return b.chan === "dm" || b.chan === "at-symbol" || b.chan === "dm-none"; }
  // the little picture at the top of a DM, with a dot for online, idle or do not disturb
  function dcHeadPic(b) {
    var c = dcWith(b), st = /^(online|idle|dnd)$/.test(b.dcStatus) ? " " + b.dcStatus : "";
    return c ? dcAvatar(c).replace('class="avatar', 'class="avatar' + st) : '<span class="avatar' + st + '"></span>';
  }
  // who a DM is with: whoever was picked, or else the first person in it who isn't the point-of-view character
  function dcWith(b) { return char(b.dmWith) || others(b)[0]; }
  // the start of a DM: the other person's picture, name and username, then the mutual servers and the buttons
  function dcStartHandle(b, c) { return t(b.startHandle) || (isProfile(c) ? dcHandle(c) : nameOf(c).toLowerCase().replace(/\s+/g, "")); }
  // the buttons at the start of a DM, each grey, blue or red (older saves typed them in one box, with commas)
  function dcBtns(b) {
    if (!b.startBtnList) b.startBtnList = t(b.startBtns).split(/\s*,\s*/).filter(Boolean).map(function (x) { return { text: x, colour: "" }; });
    delete b.startBtns;
    return b.startBtnList;
  }
  // the shared servers' icons: each an emoji, or a picture (older saves typed the emojis in one box)
  function dcFaces(b) {
    if (!b.startFaceList) b.startFaceList = emojis(b.startFaces).map(function (e) { return { emoji: e, pic: "", alt: "" }; });
    delete b.startFaces;
    return b.startFaceList;
  }
  function dcStart(b) {
    var c = dcWith(b); if (!c) return [];
    var nm = isProfile(c) ? appBit(c, "dc", "name") || nameOf(c) : nameOf(c);
    var L = ['<div class="dc-start">', "  " + dcAvatar(c, "p"),
      "  " + (isProfile(c) ? '<p class="who pfp-' + slugOf(c) + '">' + pSpan("name", c, null, nm) + "</p>" : '<p class="who ' + colourClass(c) + '">' + esc(nm) + "</p>"),
      "  " + (isProfile(c) ? '<p class="handle pfp-' + slugOf(c) + '"><span class="hide">' + esc(dcStartHandle(b, c)) + "</span></p>" : '<p class="handle">' + esc(dcStartHandle(b, c)) + "</p>"),
      "  <p>This is the beginning of your direct message history with <b>" + esc(nm) + "</b>.</p>"];
    var faces = dcFaces(b).filter(function (f) { return picUrl(f.pic) || t(f.emoji); }), btns = dcBtns(b).filter(function (x) { return t(x.text); }), sv = t(b.startServers);
    if (faces.length || sv || btns.length) L.push('  <p class="dc-servers">' + (faces.length ? '<span class="faces">' + faces.map(function (f) {
      return '<span class="face">' + (picUrl(f.pic) ? '<span class="pfp"><img src="' + esc(picUrl(f.pic)) + '" alt="' + esc(t(f.alt)) + '"></span>' : esc(t(f.emoji))) + "</span>";
    }).join("") + "</span>" + hid(" ") : "") +
      esc(sv) + (sv && btns.length ? '<span class="dc-dot"> • </span>' : "") + btns.map(function (x) { return '<span class="btn' + (/^(blue|red)$/.test(x.colour) ? " " + x.colour : "") + '">' + esc(t(x.text)) + "</span>"; }).join(btns.length > 1 ? hid(" - ") : "") + "</p>");
    L.push("</div>");
    return L;
  }
  // the back arrow, with the count of unread messages
  function dcBackHTML(b) {
    return b.dcBack ? '<span class="back"><span class="ic ic-back">&#8592;</span>' + (t(b.dcBadge) ? '<span class="badge"><span class="hide"> (</span>' + esc(t(b.dcBadge)) + '<span class="hide">)</span></span>' : "") + "</span>" : "";
  }
  // the buttons at the top right: call, video and search, or fewer
  // during a call: the call button turns green, or (when you're in it) a hang up button takes the place of call and video
  var DC_HEAD_BTNS = { phone: "&#128222;", video: "&#127909;", search: "&#128269;", hangup: "&#128222;" };
  // a voice call with no video: someone's round picture on a grey tile, with a green ring if they're talking
  function dcCallBox(b) { return b.callBox !== undefined ? !!b.callBox : !!t(b.callVideo); } // older saves: on if it had a picture
  function dcVoiceWho(b) { return b.callVoiceWho === "me" ? char(b.pov) : char(b.callVoiceWho) || dcWith(b); }
  function dcVoiceHTML(b) {
    var c = dcVoiceWho(b), sp = !!b.callSpeaking && !!c;
    return '<p class="call-video no-video">' + (c ? circle("avatar" + (sp ? " speaking" : ""), c) : '<span class="avatar"></span>') +
      '<span class="hide"> [Voice call' + (sp ? ": " + esc(dcPlain(c)) + " talking" : "") + "]</span></p>";
  }
  function dcHeadBtnsHTML(b) {
    if (!b.dcHeadBtns) return "";
    var xs = t(b.headSet || (b.type === "dc" ? "search" : "phone video search")).split(/\s+/); // a channel has just search
    if (b.dcCall === "in") xs = ["hangup"].concat(xs.filter(function (x) { return x === "search"; }));
    return '<span class="btns">' + xs.map(function (x) { return '<span class="ic ic-' + x + (x === "phone" && b.dcCall === "ongoing" ? " ongoing" : "") + '">' + DC_HEAD_BTNS[x] + "</span>"; }).join("") + "</span>";
  }
  // what they're playing, under the name at the top (in a group, in place of how many are online)
  function dcStatusHTML(b) {
    if (t(b.dcGame)) return '<span class="hide"> - </span><span class="status"><span class="ic ic-game">&#127918;</span> ' + esc(t(b.dcGame)) + "</span>";
    return b.chan === "group" && t(b.online) ? '<span class="hide"> - </span><span class="status">' + esc(t(b.online)) + "</span>" : "";
  }
  // a group's picture: one person's, or two overlapping
  function dcGroupPics(b, tag) {
    var ps = (b.groupPics || []).map(char).filter(Boolean);
    if (ps.length === 1) return dcAvatar(ps[0], tag);
    if (!ps.length) return "";
    return "<" + tag + ' class="avatars">' + ps.map(function (c) { return dcAvatar(c); }).join("") + "</" + tag + ">";
  }
  // the start of a group: its picture(s), name and welcome, then the big option buttons
  var DC_OPTS = { members: "&#128101;", link: "&#128279;" };
  function dcGroupOpts(b) {
    if (!b.startOpts) b.startOpts = [{ icon: "members", text: "Add Members", bottom: "" }, { icon: "link", text: "Copy Invite Link", bottom: "Invite links expire in 24 hours" }];
    return b.startOpts;
  }
  function dcGroupStart(b) {
    var L = ['<div class="dc-start group">'], pics = dcGroupPics(b, "p");
    if (pics) L.push("  " + pics);
    L.push('  <p class="who">' + esc(t(b.title) || "Group") + "</p>", "  <p>" + fmt(t(b.startText) || "Welcome to your new group message! Invite friends whenever you're ready") + "</p>");
    dcGroupOpts(b).filter(function (o) { return t(o.text); }).forEach(function (o) {
      L.push('  <p class="dc-option"><span class="ic ic-' + (DC_OPTS[o.icon] ? o.icon : "members") + '">' + (DC_OPTS[o.icon] || DC_OPTS.members) + "</span> " + esc(t(o.text)) +
        (t(o.bottom) ? ' <span class="bottom">' + esc(t(o.bottom)) + "</span>" : "") + "</p>");
    });
    L.push("</div>");
    return L;
  }
  // who or what the call is with: someone in the cast, or a name and picture typed in (a new group, a voice channel)
  function dcCallDefault(b) { return dcDm(b) ? dcWith(b) : b.chan === "group" || b.chan === "group-none" ? char((b.groupPics || [])[0]) : null; }
  function dcCallWho(b) {
    var c = b.callWith !== "custom" && (char(b.callWith) || dcCallDefault(b));
    return c || { kind: "oneoff", name: dcCallName(b), colour: b.callColour || "1", initials: t(b.callInitials), pic: t(b.callPic), alt: t(b.callPicAlt), showInitials: true };
  }
  function dcCallNameDefault(b) { return dcDm(b) ? (dcWith(b) ? dcPlain(dcWith(b)) : "Someone") : t(b.title) || (b.chan === "group" || b.chan === "group-none" ? "Group" : "General"); }
  function dcCallName(b) { return t(b.callName) || dcCallNameDefault(b); }
  function dcHTML(b) {
    b0 = b;
    var dm = dcDm(b), grp = b.chan === "group" || b.chan === "group-none", L = ['<div class="' + containerClass(b, "dc") + '">'];
    // the header: a back arrow (with a count of unread messages), the picture or symbol, the name, then the call and search buttons
    if (b.chan === "group") L.push('  <p class="mob-header">' + dcBackHTML(b) + (dcGroupPics(b, "span") ? labeled(dcGroupPics(b, "span"), b, (b.groupPics || []).map(char).filter(Boolean).length > 1) : "") + '<span class="chat-name">' + esc(t(b.title) || "Group") + "</span>" +
      dcStatusHTML(b) + dcHeadBtnsHTML(b) + "</p>");
    else if (b.chan !== "none" && b.chan !== "dm-none" && !grp) L.push('  <p class="mob-header' + (b.chan === "dm" ? '">' : " " + b.chan + '">') +
      dcBackHTML(b) + (b.chan === "dm" ? labeled(dcHeadPic(b), b, false, false) : "") + '<span class="hide">' + (dm ? "@" : "#") + ' </span><span class="chat-name' + (/^\d+$/.test(b.nameColour) ? " colour" + b.nameColour : "") +
        (dm && b.namePfp !== false && dcWith(b) && isProfile(dcWith(b)) ? " pfp-" + slugOf(dcWith(b)) : "") + '">' + dcTitle(b) + "</span>" +
      (!dm && t(b.sub) ? '<span class="hide"> - </span><span>' + esc(t(b.sub)) + "</span>" : "") +
      dcStatusHTML(b) + dcHeadBtnsHTML(b) + "</p>");
    // a video call: their video, over the top right of the chat
    // the call box over the top right: a grey box with someone's picture, a picture of their video, or a real video
    if (dcCallBox(b)) {
      if (b.callMode === "voice") L.push("  " + dcVoiceHTML(b));
      else if (b.callMode === "real") { var cv = dcVideoTag(b.callVideoSrc, b.callVideoTitle); if (cv) L.push('  <p class="call-video">' + cv + "</p>"); }
      else if (picUrl(b.callVideo || "")) L.push('  <p class="call-video"><img src="' + esc(picUrl(b.callVideo)) + '" alt="' + esc(t(b.callVideoAlt)) + '"></p>');
    }
    // a blank line between the rows and the lines between them, to make the code easier to read
    var body = [], row = null;
    function add(lines) { body = body.concat(body.length ? [""] : [], lines); }
    // a row by one of their extra accounts or generic alts ("Talking as"): its picture and name carry that class
    function close() {
      if (!row) return;
      var rc = char(row.from), as = row.as ? msgAs(rc, { as: row.as }, "dc") : null;
      add(['<div class="row">'].concat(ind(as ? asClasses(row.lines.join("\n"), rc, as).split("\n") : row.lines, 1), ["</div>"])); row = null;
    }
    if (dm && b.dcStart) add(dcStart(b));
    if (grp && b.dcStart) add(dcGroupStart(b));
    b.msgs.forEach(function (m) {
      dcNow = m;
      if (m.from === "sys" || m.from === "dcnew" || m.from === "dcjoin" || m.from === "dccall" || m.from === "dcrenamed") { close(); add([dcSys(m)]); return; }
      var c = char(m.from); if (!c) return;
      var q = m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo; })[0];
      if (q && !char(q.from)) q = null;
      // a reply to a message from before this chat starts
      if (!q && !m.replyTo && char(m.dcReplyWho)) q = { from: m.dcReplyWho, text: m.dcReplyText || "", photos: [] };
      // a new name line for someone else, a reply, or a time (no time carries on under the same name)
      if (!row || row.from !== m.from || row.as !== (m.as || "") || q || t(m.time)) {
        close();
        row = { from: m.from, as: m.as || "", first: true, lines: [] };
        if (q) {
          var qc = char(q.from);
          row.lines.push('<p class="reply' + (m.dcReplyMe ? " me" : "") + '">' + dcAvatar(qc) + '<span class="hide">Replying to </span><b class="who ' + dcColour(qc) + '">' + dcNameHTML(qc) + dcTag(qc, true) + '</b><span class="hide">:</span></p>',
            '<p class="quote">' + esc(dcQuoteText(q)) + "</p>");
        }
        row.lines.push(dcAvatar(c, "p"), '<p class="who ' + dcColour(c) + '">' + dcNameHTML(c) + dcTag(c) +
          (m.bot ? ' <span class="dc-bot"></span><span class="hide"> [Verified Bot] </span>' : "") +
          (t(m.time) ? '<span class="hide"> (</span><span class="time">' + esc(t(m.time)) + '</span><span class="hide">):</span>' : '<span class="hide">:</span>') + "</p>");
      }
      var lbl = hideLabel(dcPlain(c)), cls = "msg in" + (m.dcQuote ? " dc-quote" : "") + (m.jumbo ? " jumbo" : ""), pics = shownPhotos(m);
      // a server emoji on its own is a big one
      var big = t(m.text).match(/^:([A-Za-z0-9_]+):$/), words = (big && dcEmojiImg(big[1], "dc-emoji") ||
        dcFmt(m.edited && t(m.editedFrom) && t(m.text) ? "{{" + t(m.text) + "|" + t(m.editedFrom) + "}}" : m.text)) + (m.edited ? '<span class="edited"> (edited)</span>' : "");
      var vmode = m.vidMode !== undefined ? m.vidMode : t(m.dcVideoSrc) ? "real" : m.dcVideo ? "still" : "";
      var vtag = vmode === "real" ? waVideoTag(m.dcVideoSrc, m.dcVideoTitle) : "", pics = vmode === "real" ? [] : pics;
      var card = m.link && (picUrl(m.link.video || "") || t(m.link.site) || t(m.link.author) || t(m.link.title) || t(m.link.caption) || t(m.link.desc) || picUrl(m.link.img) || picUrl(m.link.thumb) || t(m.link.bottom));
      // a longer quote: its own box of paragraphs inside the message, with any words before and after it
      var quoted = t(m.dcQuoteText).split(/\n+/).map(t).filter(Boolean), after = t(m.dcAfter);
      // a voice message: short or long (medium has no word), and half or played once it's been listened to
      var vcls = "voice" + (m.voiceLen ? " " + m.voiceLen : "") + (m.voiceHeard ? " " + m.voiceHeard : "");
      var voice = t(m.voice) ? '<span class="play ic ic-play">&#9654;</span><span class="wave"></span><span class="length">' + esc(t(m.voice)) + "</span>" : "";
      if (m.fwd) {
        // a forwarded message: its own box, with Forwarded at the top and where it came from at the bottom
        var F = [];
        if (!row.first) F.push(lbl.replace('<span class="hide">', '<p class="hide">').replace(":</em> </span>", ":</em></p>"));
        F.push('<p class="fwd"><span class="ic ic-forward">&#8618;</span> Forwarded</p>');
        if (t(m.text)) F.push("<p>" + words + "</p>");
        if (quoted.length) F = F.concat(['<div class="dc-quote">'], ind(quoted.map(function (x) { return "<p>" + dcFmt(x) + "</p>"; }), 1), ["</div>"]);
        if (quoted.length && after) F.push("<p>" + dcFmt(after) + "</p>");
        if (card) F = F.concat(dcCard(m.link));
        if (pics.length) { var fk = 0; F = F.concat(photoLines("dc", pics).join("\n").replace(/<span class="photo">/g, function (x) { return pics[fk++].spoiler ? '<span class="photo dc-spoiler">' : x; }).split("\n")); }
        if (voice) F.push('<p class="' + vcls + '">' + voice + "</p>");
        if (t(m.fwdFrom)) F.push('<p class="bottom">' + esc(t(m.fwdFrom)) + "</p>");
        row.lines = row.lines.concat(['<div class="msg in dc-fwd">'], ind(F, 1), ["</div>"]);
        row.first = false;
        var frx = dcReacts(m); if (frx) row.lines.push(frx);
        return;
      }
      if (card || quoted.length) {
        var D = [];
        if (!row.first && !t(m.text)) D.push(lbl.replace('<span class="hide">', '<p class="hide">').replace(":</em> </span>", ":</em></p>"));
        if (t(m.text) || !quoted.length) D.push("<p>" + (row.first ? "" : lbl) + words + "</p>");
        if (quoted.length) D = D.concat(['<div class="dc-quote">'], ind(quoted.map(function (x) { return "<p>" + dcFmt(x) + "</p>"; }), 1), ["</div>"]);
        if (quoted.length && after) D.push("<p>" + dcFmt(after) + "</p>");
        if (card) D = D.concat(dcCard(m.link));
        row.lines = row.lines.concat(['<div class="' + cls + '">'], ind(D, 1), ["</div>"]);
      }
      else if (t(m.text) || !pics.length && !voice && !vtag) row.lines.push('<p class="' + cls + '">' + (row.first ? "" : lbl) + words + "</p>");
      // a real video: in the photos box, in place of the picture
      // a real video: in the photos box, like every chat, with its description after it
      if (vtag && !pics.length) row.lines = row.lines.concat(chatGallery("dc", "msg in gallery", lbl, [], null, null, { vidMode: "real", dcVideoSrc: m.dcVideoSrc, dcVideoTitle: m.dcVideoTitle, vDesc: m.vDesc, vVert: m.vVert }));
      if (pics.length) {
        var k = 0, gal = chatGallery("dc", "msg in gallery", lbl, pics).join("\n").replace(/<span class="photo">/g, function (x) { return pics[k++].spoiler ? '<span class="photo dc-spoiler">' : x; });
        if (vmode === "still") gal = gal.replace(/<p class="photos( [a-z]+)?">/, '<p class="photos$1 video">');
        row.lines = row.lines.concat(gal.split("\n"));
      }
      if (voice) row.lines.push('<p class="msg in ' + vcls + '">' + (row.first && !t(m.text) && !card && !quoted.length && !pics.length ? "" : lbl) + voice + "</p>");
      row.first = false;
      var rx = dcReacts(m); if (rx) row.lines.push(rx);
    });
    close();
    if (body.length) L = L.concat(['  <div class="mob-body">'], ind(body, 2).map(function (l) { return l.trim() ? l : ""; }), ["  </div>"]);
    if (barOn(b)) L.push('  <p class="footer"><span class="plus">+</span><span class="hide"> </span>' + (barTyped(b) ? '<span class="msgbar typed">' + fmt(b.barText) + (b.cursor ? CURSOR : "") + "</span>" : '<span class="msgbar">' +
      "Message " + (grp ? dcBarName(b) || "Group" : dm ? "@" + (dcBarName(b) || (dcWith(b) ? dcPlain(dcWith(b)) : "Someone")) : "#" + (dcBarName(b) || "general")) + "</span>") +
      // once there are words, the voice button gives way to the send button, last in the footer
      (b.dcFootBtns ? '<span class="btns"><span class="ic ic-gift">&#127873;</span><span class="ic ic-emoji">&#9786;</span>' + (barTyped(b) ? "" : '<span class="ic ic-voice">&#127908;</span>') + "</span>" : "") + (barTyped(b) ? sendBtn() : "") + "</p>");
    var ty = (b.typers || []).map(char).filter(Boolean);
    if (ty.length) L.push('  <p class="dc-typing typing-indicator' + animCls(b.typersAnim, b.typersAnimCol) + '"><span></span><span></span><span></span>' + (ty.length > 3 ? "Several people are typing..." :
      ty.map(function (c) { return "<b>" + esc(dcPlain(c)) + "</b>"; }).reduce(function (s, x, i, a) { return s + (i ? (i === a.length - 1 ? " and " : ", ") : "") + x; }, "") + (ty.length > 1 ? " are typing..." : " is typing...")) + "</p>");
    // in a call: their own profile box, then the call (who or what they're calling) with the mic, speaker and hang up buttons
    var me = b.callBar && (char(b.callBarWho) || char(b.pov) || S.cast[0]);
    if (me) {
      var st = /^(online|idle|dnd)$/.test(b.profDot) ? " " + b.profDot : "";
      if (b.profBox !== false) L.push('  <div class="dc-profile-bar">', "    " + dcAvatar(me, "p").replace('class="avatar', 'class="avatar' + st),
        '    <p class="who ' + dcColour(me) + '">' + dcNameHTML(me) + dcTag(me) + "</p>",
        '    <p class="status"><span class="ic ic-voice-channel">&#128264;</span>' + (t(b.profText) ? " • " + esc(t(b.profText)) : "") + "</p>", "  </div>");
      L.push('  <p class="call-bar">' + circle("avatar", dcCallWho(b)) + '<span class="hide"> </span>\n<span class="ic ic-voice-channel">&#128264;</span> ' + esc(dcCallName(b)) +
        '\n<span class="btns"><span class="ic ic-mic' + (b.callMuted ? " muted" : "") + '">&#127908;</span><span class="ic ic-speaker">&#128266;</span><span class="ic ic-hangup red">&#128222;</span></span></p>');
    }
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Twitter/X: names, handles and pictures ----------

  function t(v) { return String(v == null ? "" : v).trim(); }
  function noAt(v) { return t(v).replace(/^@/, ""); }
  // one of a profile's extra accounts on this app, picked on the post or chat
  function accOf(c, acc, app) {
    if (!isProfile(c) || !acc) return null;
    return c.prof.accounts.filter(function (a) { return MP.slugify(a.acc) === acc && a.app === app; })[0] ||
      // one that's only in their Extra additions: just its class, with their main picture, name and handle under it
      (extraAccs(c).indexOf(acc) >= 0 ? { acc: acc, app: app, pic: "", name: "", handle: "", sq: false, extra: true } : null);
  }
  // acc- names written by hand in someone's Extra additions
  function extraAccs(c) {
    var o = []; if (!isProfile(c)) return o;
    t(c.prof.extra).replace(/\.acc-([a-z0-9]+(?:-[a-z0-9]+)*)/g, function (m, n) { if (o.indexOf(n) < 0) o.push(n); return m; });
    return o;
  }
  function accCls(a) { return a ? " acc-" + MP.slugify(a.acc) : ""; }
  // the always-there label after a profile's name on Twitter/X: a fan or parody line from their profile fills it (or nothing)
  function profLabel(c, a) { return isProfile(c) ? '<span class="label pfp-' + slugOf(c) + accCls(a) + '"></span>' : ""; }
  // an app's own name or handle for a profile (a generic alt's, in a chat using one)
  function appBit(c, app, k) {
    var al = (k === "name" || k === "handle") && altOf(c), y = al && (al.apps || {})[app] || {};
    return t(y[k]) || (al && t(al[k])) || rawBit(c, app, k);
  }
  function rawBit(c, app, k) { return t(((c.prof.apps || {})[app] || {})[k]); }
  function twName(c, a) { return isProfile(c) ? (a && t(a.name)) || appBit(c, "tw", "name") || nameOf(c) : nameOf(c); }
  function twHandle(c, a) {
    if (isProfile(c)) return (a && noAt(a.handle)) || noAt(appBit(c, "tw", "handle")) || noAt(c.prof.handle) || slugOf(c);
    return noAt(c.handle) || nameOf(c).replace(/\s+/g, "");
  }
  // a profile's name or handle span, with a typed copy inside for readers with the style off
  function pSpan(kind, c, a, text) {
    return '<span class="' + kind + " pfp-" + slugOf(c) + accCls(a) + '"><span class="hide">' + esc(text) + "</span></span>";
  }
  function twNameHTML(c, a) { return isProfile(c) ? pSpan("name", c, a, twName(c, a)) : esc(nameOf(c)); }
  function twHandleHTML(c, a) { return isProfile(c) ? pSpan("handle", c, a, "@" + twHandle(c, a)) : "@" + esc(twHandle(c)); }
  // a round picture: from a profile, an uploaded picture, or initials in a colour
  function circle(cls, c, a) {
    if (isProfile(c)) return '<span class="' + cls + '"><span class="pfp pfp-' + slugOf(c) + accCls(a) + '"></span></span>';
    var u = picUrl(c.pic);
    if (u) return '<span class="' + cls + (c.picColour ? " " + colourClass(c) : "") + '"><span class="pfp"><img ' + (c.land ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(c.alt) || ("Profile picture of " + nameOf(c))) + '"></span></span>';
    return '<span class="' + cls + " " + colourClass(c) + '">' + (c.showInitials !== false ? esc(initials(c)) : "") + "</span>";
  }
  // a header's or a post's picture starts with hidden words, "Profile picture" (or the writer's own description),
  // then ", " unless hidden words already follow, so it reads with the style off. A picture with alt text needs none.
  // LAB_READ: while reading a chat back, the words found, handed out in order. LAB_OLD: older HTML without them.
  var LAB_OLD = false, LAB_READ = null, LAB_SPOTS = 0, LAB_LIST = null;
  function labeled(html, o, two, sep) {
    if ((html.match(/<img /g) || []).length >= (two ? 2 : 1)) return html;
    var def = two ? "Profile pictures" : "Profile picture";
    LAB_SPOTS++; if (LAB_LIST) LAB_LIST.push({ o: o, two: two });
    if (LAB_READ) { var x = LAB_READ.shift(); o.picDesc = x === undefined || x === def ? "" : x; }
    if (LAB_OLD) return html;
    var i = html.indexOf(">") + 1;
    return html.slice(0, i) + '<span class="hide">' + esc(t(o.picDesc) || def) + " </span>" + html.slice(i) + (sep === false ? "" : '<span class="hide">, </span>');
  }
  // the boxes for those words, one for each picture in the chat or post, under "Picture descriptions"
  function picDescBoxes(b, i) {
    var spots = [], keep = tlCount; LAB_LIST = spots;
    try { blockHTML(b); } finally { LAB_LIST = null; tlCount = keep; }
    if (!spots.length || b.labOld) return "";
    // where each picture's words are kept: on the chat, on a post, or on a blog in a post's reblogs
    function find(x, o, path, d) {
      if (x === o) return path;
      if (!x || typeof x !== "object" || d > 4) return null;
      for (var k in x) { if (x[k] && typeof x[k] === "object") { var r = find(x[k], o, path + "." + k, d + 1); if (r) return r; } }
      return null;
    }
    var P = "blocks." + i, h = ['<details class="fb-acct"' + (b.picOpen ? " open" : "") + ' data-open="' + P + '.picOpen"><summary class="hint">Picture descriptions</summary>'];
    spots.forEach(function (sp, n) {
      var path = sp.o === b ? P : find(b.msgs, sp.o, P + ".msgs", 0); if (!path) return;
      var post = path.match(/^blocks\.\d+\.msgs\.(\d+)/), what = sp.o === b ? "The picture at the top" : "The picture on post " + (+post[1] + 1) + (path.split(".").length > 4 ? " (" + esc(nameOf(char(sp.o.who)) || "a reblog") + ")" : "");
      h.push(field(path + ".picDesc", what, { ph: sp.two ? "Profile pictures" : "Profile picture" }));
    });
    h.push('<p class="hint">Readers with the work skin off hear or see these words before the picture. Leave a box empty for "Profile picture", or type what the picture shows.</p></details>');
    return h.join("");
  }
  // hidden words that make icons, numbers and names read clearly with the style off (older HTML without them is kept as it was)
  var OFF_OLD = false, OFF_SPOTS = 0;
  function hid(s) { OFF_SPOTS++; return OFF_OLD ? "" : '<span class="hide">' + s + "</span>"; }
  // reading back: take those words off again (the chat is built from the rest), and count them
  function wordsOff(els) {
    var n = 0;
    function prev(x, sel) { return is(x.previousElementSibling, sel) && x.previousSibling === x.previousElementSibling; }
    function next(x, sel) { return is(x.nextElementSibling, sel) && x.nextSibling === x.nextElementSibling; }
    function up(x, sel) { return !!x.parentElement && is(x.parentElement, sel); }
    var RULES = [
      [" Read", function (x) { return prev(x, "span.wa-read"); }],
      [" ", function (x) { return prev(x, "span.avatar") && up(x, "p.wa-contact") || prev(x, "span.faces") && up(x, "p.dc-servers") || next(x, "span.fb-names") || next(x, "span.more") || x.closest(".gr") && prev(x, "span.msgbar.typed") && next(x, "span.send"); }],
      [" · ", function (x) { return prev(x, "span.gr-pill") && next(x, "span.gr-pill") || prev(x, "span.online") && up(x, ".gr-info > p") || up(x, ".fb div.comment > p.bottom"); }],
      [" - ", function (x) { return next(x, "span.gr-name") || next(x, "span.card-title") || prev(x, "span.btn") && next(x, "span.btn"); }],
      [" (", function (x) { return next(x, "span.gr-count") || prev(x, "span.off") && next(x, "span.on") && !!x.closest(".tb-notes, .fb details.likes") || next(x, "span.tag") && up(x, ".fb p.main > span.who"); }],
      [" new messages)", function (x) { return prev(x, "span.gr-count"); }],
      [" views", function (x) { return up(x, "span.gr-views") && !x.nextSibling; }],
      [" view", function (x) { return up(x, "span.gr-views") && !x.nextSibling; }],
      [", ", function (x) { return up(x, "p.gr-filters"); }],
      [" Share", function (x) { return prev(x, "span.ic-tw-share") || prev(x, "span.ic-share-up"); }],
      [" Repost", function (x) { return prev(x, "span.ic-tw-repost") && !x.nextSibling; }],
      [" Bookmark", function (x) { return prev(x, "span.ic-tw-bookmark") && up(x, "p.stat"); }],
      [" once liked)", function (x) { return prev(x, "span.on") && !!x.closest(".tb-notes, .fb details.likes"); }],
      [")", function (x) { return prev(x, "span.tag") && up(x, ".fb p.main > span.who"); }],
      [": ", function (x) { return prev(x, "span.who") && up(x, ".fb p.main"); }],
      [" more", function (x) { return up(x, "span.more") && !x.nextSibling; }],
      [" [Reactions: ", function (x) { return up(x, ".fb p.main > span.reacts") && x === x.parentElement.firstChild; }],
      ["]", function (x) { return up(x, ".fb p.main > span.reacts") && !x.nextSibling; }],
      ["Attached: ", function (x) { return up(x, ".gm-body > p.mail-field") && x === x.parentElement.firstChild; }]
    ];
    els.forEach(function (e) {
      Array.prototype.slice.call(e.querySelectorAll("span.hide")).forEach(function (x) {
        if (x.closest(".rd")) return; // Reddit reads its own
        var w = x.textContent;
        // a voice message's hidden name: "Ilya: [Voice message] "
        if (x.lastChild && x.lastChild.nodeType === 3 && x.lastChild.nodeValue === " [Voice message] " && is(x.nextElementSibling, "span.play")) { x.lastChild.nodeValue = " "; n++; return; }
        // an old-style reblog chain: each blog's words start with its name
        if (/: $/.test(w) && !x.children.length && x.closest(".tb.old, .tb .old") && up(x, "div.text p:not([class])") && x === x.parentElement.firstChild) { x.remove(); n++; return; }
        if (RULES.some(function (r) { return r[0] === w && r[1](x); })) { x.remove(); n++; }
      });
    });
    return n;
  }
  // reading back: take the words off each picture (and the ", " after), in order
  function labelsOff(els) {
    var got = [];
    els.forEach(function (e) {
      Array.prototype.forEach.call(e.querySelectorAll(".avatar, .avatars, .tw-me"), function (a) {
        var h = a.firstChild; if (!h || !is(h, "span.hide") || !/ $/.test(h.textContent)) return;
        got.push(h.textContent.slice(0, -1)); h.remove();
        var n = a.nextSibling; if (n && is(n, "span.hide") && n.textContent === ", ") { n.remove(); a._sep = true; }
      });
    });
    return got;
  }
  function plural(n, one, many) { return t(n) === "1" ? one : many; }


  // ---------- Instagram posts ----------

  function igName(c, a) {
    if (isProfile(c)) return (a && noAt(a.handle)) || noAt(appBit(c, "ig", "handle")) || noAt(c.prof.handle) || slugOf(c);
    return noAt(c.ighandle) || nameOf(c).toLowerCase().replace(/\s+/g, ".");
  }
  // the username, from the profile (with a typed copy for readers with the style off) or typed
  // a name cut short with "…" (which counts as one) when it's longer than n, as the app does; AO3 won't let the skin do it
  function cutTo(s, n) { var ch = Array.from(s); return ch.length > n ? ch.slice(0, n - 1).join("") + "…" : s; }
  function igNameHTML(c, a) { return isProfile(c) ? pSpan("handle", c, a, igName(c, a)) : esc(igName(c)); }
  // an account name on a post's top line or in "In this photo" sits in a who span
  function igNameSpan(h) { return '<span class="who">' + h + "</span>"; }
  var TICK = '<span class="hide"> </span><span class="tick ic ic-verified">&#10003;</span>';
  var LOCK = '<span class="hide"> </span><span class="lock ic ic-lock">&#128274;</span>';
  function igCaption(text) {
    // #hashtags go blue, and a new line in the box is a new line in the caption
    return fmt(t(text)).replace(/(^|[\s(])(#[A-Za-z0-9_]+)/g, '$1<span class="fake-link">$2</span>').replace(/\n/g, "<br>");
  }
  // a comment line: "name: what they said", with the name from the cast if it's someone in it
  function igComment(line) {
    var sp = line.match(/^([^:]{1,40}):\s*(.*)$/);
    if (!sp) return '<p class="comment">' + igCaption(line) + "</p>";
    var c = findChar(sp[1]);
    return '<p class="comment"><b>' + (c ? igNameHTML(c, null) : esc(sp[1].trim())) + "</b> " + igCaption(sp[2]) + "</p>";
  }
  function igPhoto(ph, cls, tag) {
    var u = picUrl(ph.url);
    if (u) return "<" + tag + ' class="photo real' + cls + '"><img ' + (ph.land ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(ph.alt)) + '"></' + tag + ">";
    return "<" + tag + ' class="photo' + cls + '"><span class="img-desc">[' + esc(t(ph.desc) || "A photo") + "]</span></" + tag + ">";
  }
  // one photo, or a carousel: each photo after the first goes inside the one before it
  function igPhotos(m) {
    var ps = m.photos || [], cls = m.shape ? " " + ({ sq: "square", portrait: "portrait" }[m.shape] || "") : "";
    // a video: a still with a play button (the one photo), or the real video in place of the photos
    if (m.vidMode === "real" && t(m.dcVideoSrc)) return [vert('<p class="photo real video' + cls + '">' + waVideoTag(m.dcVideoSrc, m.dcVideoTitle) + "</p>", isVert(m))].concat(t(m.vDesc) ? ['<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>"] : []);
    if (!ps.length) return [];
    if (m.vidMode === "still" && ps.length === 1 && picUrl(ps[0].url)) return [igPhoto(ps[0], cls, "p").replace('class="photo real', 'class="photo real video')];
    if (ps.length === 1) return [igPhoto(ps[0], cls, "p")];
    var real = ps.every(function (ph) { return picUrl(ph.url); }), n = ps.length;
    var info = function (i) {
      var dots = ps.map(function (x, j) { return j === i ? "<b>&#8226;</b>" : "&#8226;"; }).join("");
      return '<p class="ig-carousel-info"><span class="hide">(</span><span class="ig-carousel-count">' + (i + 1) + "/" + n + '</span><span class="hide">) </span><span class="ig-carousel-dots">' + dots + "</span></p>";
    };
    var L = ['<div class="ig-carousel' + (real ? " real" : "") + '">', igPhoto(ps[0], cls, "p"), info(0)];
    ps.slice(1).forEach(function (ph, i) { L.push('<details class="ig-next"><summary>' + igPhoto(ph, cls, "span") + "</summary>", info(i + 1)); });
    L.push(new Array(n).join("</details>"), "</div>");
    return L;
  }
  // the "In this photo" list
  function igTagged(m, b) {
    var tags = (m.tags || []).filter(function (g) { return char(g.who); });
    if (!tags.length) return [];
    var L = ['<details class="ig-tagged"><summary><span>In this photo</span></summary><div class="ig-sheet">'];
    tags.forEach(function (g) {
      var c = char(g.who), fol = g.who === b.pov ? "none" : g.fol;
      var bt = fol === "follow" ? '<span class="ig-following blue">Follow</span>' : fol === "none" ? "" : '<span class="ig-following">Following</span>';
      // their full name under the username: the profile's, or typed; a hidden space keeps the two apart with the style off
      var nm = t(g.name) || (isProfile(c) ? appBit(c, "ig", "name") || nameOf(c) : nameOf(c));
      L.push('<p class="ig-person">' + bt + circle("avatar", c, null) + igNameSpan(isProfile(c) ? igNameHTML(c, null) : '<span class="handle">' + esc(igName(c)) + "</span>") +
        (g.tick ? TICK : "") + (g.lock ? LOCK : "") + (g.gap ? '<span class="hide"> </span>' : "") + '<span class="ig-person-name">' + esc(nm) + "</span></p>");
    });
    L.push("</div></details>");
    return L;
  }
  // a post's buttons, built like Twitter's: the icon, then the number bare after a space, then the hidden word
  var IG_ICONS = { heart: [9825, "like", "likes", "Like"], comment: [128172, "comment", "comments", "Comment"], repost: [8635, "repost", "reposts", "Repost"], share: [10148, "", "", "Share"], save: [128278, "", "", "Save"] };
  var IG_LOCKED = '<p class="stat reposts locked"><span class="ic ic-repost">&#8635;</span><span class="hide"> (can\'t be reposted)</span></p>';
  // each button's kind word, the same in every app
  var IG_KINDS = { heart: "likes", comment: "comments", repost: "reposts", share: "shares", save: "bookmarks" };
  function igStat(kind, n, cls) {
    var k = IG_ICONS[kind];
    return '<p class="stat ' + IG_KINDS[kind] + (cls || "") + '"><span class="ic ic-' + kind + '">&#' + k[0] + ";</span>" +
      (t(n) ? " " + esc(t(n)) + '<span class="hide"> ' + plural(n, k[1], k[2]) + "</span>" : '<span class="hide"> ' + k[3] + "</span>") + "</p>";
  }
  // the heart readers can click: it turns red and the number goes up by one
  function igLikeTog(n, open) {
    return '<details class="stat likes tog"' + (open ? " open" : "") + '><summary><span class="ic ic-heart">&#9825;</span>' +
      (t(n) ? '<span class="off"> ' + esc(t(n)) + '</span><span class="hide"> likes (</span><span class="on"> ' + esc(bumpCount(n)) + '</span><span class="hide"> once liked)</span>' : '<span class="hide"> Like</span>') + "</summary></details>";
  }
  function igSaveTog(open) { return '<details class="stat bookmarks tog right"' + (open ? " open" : "") + '><summary><span class="ic ic-save">&#128278;</span><span class="hide"> Save</span></summary></details>'; }
  // the other accounts on a collab post (posts saved before this had just one, in m.collab)
  function collabsOf(m) {
    if (!m.collabs) m.collabs = m.collab ? [{ who: m.collab, tick: !!m.collabTick }] : [];
    return m.collabs;
  }
  // how many posts (or the feed) have what the chosen old look didn't have yet
  function igLost(b) {
    var era = igEra(b); if (!era) return "";
    var n = b.msgs.filter(function (m) {
      if (t(m.reposts) || collabsOf(m).length || m.song) return true;
      return era === "igc12" && ((m.photos || []).length > 1 || m.story || m.follow || m.likesLine === "faces" || !m.noStats && (m.noShare === false || m.noSave === false) || m.saved);
    }).length;
    return n ? n + (n === 1 ? " post has things" : " posts have things") : "";
  }
  var OLD_LIKES = false; // the "312 likes" line, kept for an older Instagram look
  function igPostHTML(b, m) {
    var c = char(m.from); if (!c) return [];
    var a = accOf(c, m.acc, "ig"), cos = collabsOf(m).filter(function (g) { return char(g.who); }), L = [];
    // the account line: the menu goes first (it sits at the far right), then a Follow button for a suggested post
    var top = '<span class="menu ic ic-ig-lines">&#8801;</span>' + (m.follow === "button" ? '<span class="follow btn ic ic-ig-follow">Follow</span>' : "");
    // the name: the username, or the name typed in, cut short with "…" if it won't fit on one line at phone width
    var fullA = t(m.nameAs) || igName(c, a), lenA = Array.from(fullA).length;
    function shown(full, typed, n, html) { var x = m.noCut && !typed ? full : cutTo(full, n); return igNameSpan(typed || x !== full ? esc(x) : html); }
    // (a padlock the profile draws for this account isn't written a second time)
    function lockAfter(nameH) { return m.locked && !igDraws(c, nameH).lock ? LOCK : ""; }
    var nameA;
    // what comes after the names is split off by a hidden " - " (with the hidden names of "2 others" in front of it)
    var pend = "";
    function after(h) { top += '<span class="hide">' + pend + " - </span>" + h; pend = ""; }
    if (cos.length) {
      // a collab: only the first two pictures show, and with three or more it says "and 2 others"
      var co = char(cos[0].who), and = " and ";
      var nA = lenA, nB = 0, fullB = "";
      if (cos.length === 1) {
        // both names share the line: the longer one is cut first, but neither goes below 6
        fullB = t(cos[0].as) || igName(co); nB = Array.from(fullB).length;
        var room = 19 - (m.verified ? 2 : 0) - (cos[0].tick ? 2 : 0);
        while (nA + nB > room && (nA > 6 || nB > 6)) { if (nA >= nB && nA > 6 || nB <= 6) nA--; else nB--; }
      }
      top += labeled('<span class="avatars">' + circle("avatar", c, a) + circle("avatar", co, null) + "</span>", m, true) + (nameA = shown(fullA, t(m.nameAs), Math.max(nA, 6), igNameHTML(c, a))) + (m.verified ? TICK : "") + lockAfter(nameA) + and;
      if (cos.length === 1) top += shown(fullB, t(cos[0].as), Math.max(nB, 6), igNameHTML(co, null)) + (cos[0].tick ? TICK : "");
      else { top += cos.length + " others"; pend = " (" + cos.map(function (g) { return esc(igName(char(g.who))); }).join(", ") + ")"; }
    } else top += labeled(circle("avatar" + (m.story ? " story" : ""), c, a), m) + (nameA = shown(fullA, t(m.nameAs), m.follow === "link" ? 20 : m.verified ? 24 : 27, igNameHTML(c, a))) + (m.verified ? TICK : "") + lockAfter(nameA);
    if (m.follow === "link") after('<span class="follow">Follow</span>');
    if (t(m.under)) after("<span>" + (m.song ? "&#9835; " : "") + esc(t(m.under)) + "</span>");
    if (pend) top += '<span class="hide">' + pend + "</span>";
    L.push('<p class="top">' + top + "</p>");
    L = L.concat(igPhotos(m), igTagged(m, b));
    // the buttons: the heart, comments, reposts if there are any, share, and save
    var btns = [];
    if (m.likeClick !== false) btns.push(igLikeTog(m.likes, m.liked));
    else btns.push(igStat("heart", m.likes, m.liked ? " liked" : ""));
    btns.push(igStat("comment", m.cmCount));
    // a private post can't be reposted, so its repost button is faded out
    // (noRepost: the same with no padlock written, for an account whose profile draws its own)
    if (m.locked || m.noRepost) btns.push(t(m.reposts) ? igStat("repost", m.reposts, " locked") : IG_LOCKED);
    else if (t(m.reposts)) btns.push(igStat("repost", m.reposts));
    // 2012-16 had no share or save buttons, so they're left out there unless the post was given them
    var e12 = igEra(b) === "igc12";
    if (!(m.noShare !== undefined ? m.noShare : e12)) btns.push(igStat("share", ""));
    if (!(m.noSave !== undefined ? m.noSave : e12)) btns.push(igSaveTog(m.saved));
    if (!m.noStats) L = L.concat(['<div class="stats">'], btns, ["</div>"]); // a post can leave the buttons out
    var faces = (m.faces || []).map(char).filter(Boolean);
    if (m.likesLine === "faces" && faces.length) L.push('<p class="counts liked-by"><span class="faces">' + faces.map(function (f) { return circle("face", f, null); }).join("") +
      "</span>Liked by <b>" + (t(m.likedBy) ? esc(t(m.likedBy)) : igNameHTML(faces[0], null)) + "</b> and <b>others</b></p>");
    // "312 likes" under the buttons is from an older Instagram, so the builder leaves it out for now (OLD_LIKES),
    // unless a post read in from older HTML has it
    else if ((OLD_LIKES ? (m.likesLine || "count") === "count" : m.likesLine === "count") && (t(m.likes) || t(m.likesCount))) L.push('<p class="counts">' + esc(t(m.likesCount) || t(m.likes)) + " " + plural(t(m.likesCount) || m.likes, "like", "likes") + "</p>");
    // the name before the caption: from the profile, or typed
    if (t(m.text)) L.push('<p class="caption"><b>' + (t(m.capName) ? esc(t(m.capName)) : igNameHTML(c, a)) + "</b> " + igCaption(m.text) + (m.more ? (m.moreDots === false ? "" : "... ") + '<span class="ig-more">more</span>' : "") + "</p>");
    if (m.viewAll && t(m.cmCount)) L.push('<p class="ig-view-all">' + (t(m.cmCount) === "1" ? "View 1 comment" : "View all " + esc(t(m.cmCount)) + " comments") + "</p>");
    t(m.comments).split(/\n/).map(t).filter(Boolean).forEach(function (line) { L.push(igComment(line)); });
    if (t(m.time)) L.push('<p class="time">' + esc(t(m.time)) + "</p>");
    var open = b.type === "igone" ? '<div class="mob ig' + igCls(b) + ' post' + igTheme(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">' : '<div class="mob ig' + igCls(b) + ' post' + igTheme(b) + '">'; // a post in a feed has the feed's colours too
    return [open].concat(L, ["</div>"]);
  }
  // the Stories row: "Your story" first if ticked, then one circle per line ("close" for a green ring, "seen" for none)
  function igStories(b) {
    var me = char(b.pov), L = [];
    if (b.myStory && me) L.push('<p class="ig-story me">' + circle("avatar", me, povAcc(b)) + '<span class="ig-story-name">Your story</span></p>');
    t(b.stories).split(/\n/).map(t).filter(Boolean).forEach(function (line) {
      var ring = "", k = line.match(/^(.*?)\s*\((close|seen)\)$/i);
      if (k) { line = k[1]; ring = k[2].toLowerCase() === "close" ? " close" : " plain"; }
      var c = findChar(line);
      L.push('<p class="ig-story' + ring + '">' + (c ? circle("avatar", c, null) + '<span class="ig-story-name">' + esc(igName(c)) + "</span>" :
        '<span class="avatar">' + esc(line.charAt(0).toUpperCase()) + '</span><span class="ig-story-name">' + esc(line) + "</span>") + "</p>");
    });
    return L.length ? ['<div class="ig-stories">'].concat(L, ["</div>"]) : [];
  }
  // the old looks' buttons along the bottom: one tab each, "on" for the page they're on
  var IGC_TABS = {
    igc12: [["home", 8962, "Home"], ["explore", 10022, "Explore"], ["camera", 128247, "Camera"], ["news", 128172, "News"], ["me", 9786, "Profile"]],
    igc16: [["home", 8962, "Home"], ["search", 128269, "Search"], ["camera", 128247, "Camera"], ["heart", 9825, "Activity"], ["me", 9786, "Profile"]]
  };
  function igcTabs(b) {
    var tabs = IGC_TABS[igEra(b)].slice();
    if (igEra(b) === "igc16" && b.igAdd) tabs[2] = ["add", 43, "New post"];
    if (igEra(b) === "igc12" && b.igSearch) tabs[1] = ["search", 128269, "Search"];
    return tabs;
  }
  function igcNav(b) {
    var on = +b.igTab || 0;
    return ['<p class="nav">'].concat(igcTabs(b).map(function (x, k) {
      return '  <span class="tab' + (k === on ? " on" : "") + '"><span class="ic ic-' + x[0] + '">&#' + x[1] + ';</span><span class="hide"> ' + x[2] + "</span></span>";
    }), ["</p>"]);
  }
  function igFeedHTML(b) {
    var posts = b.msgs.map(function (m) { return igPostHTML(b, m).join("\n"); }).filter(Boolean);
    if (b.type === "igone") return posts.join("\n\n");
    var L = ['<div class="ig-feed' + igCls(b) + ' app' + igTheme(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">', '<div class="app-screen">'];
    // the button on the right: the old looks had the inbox (and before 2014 a refresh arrow)
    var era = igEra(b), ic = era ? b.igIcon || "inbox" : "heart";
    var ico = ic === "inbox" ? '<span class="icon ic ic-inbox">&#128229;</span>' : ic === "refresh" ? '<span class="icon ic ic-refresh">&#8635;</span>' : '<span class="icon ic ic-heart">&#9825;</span>';
    if (b.top !== "none") L.push('<p class="header">' + (era && b.igAppIcon ? '<span class="app-icon"></span>' : "") + '<span class="add">+</span><span class="logo' + (b.igScript ? " script" : "") + '">Instagram</span>' + ico +
      (b.top === "new" ? '<span class="badge"><span class="hide"> (new)</span></span>' : "") + "</p>");
    L = L.concat(b.igStories && era !== "igc12" ? igStories(b) : [], posts, ["</div>"]); // 2012-16 had no Stories row
    if (era && b.igNav) L = L.concat(igcNav(b));
    return L.concat(["</div>"]).join("\n");
  }

  // ---------- Tumblr ----------

  // a blog's name: from the profile, or typed (a one-off's name in small letters with dashes)
  function tbName(c, a) {
    if (isProfile(c)) return (a && noAt(a.handle)) || noAt(appBit(c, "tb", "handle")) || noAt(c.prof.handle) || slugOf(c);
    return noAt(c.tbhandle) || nameOf(c).toLowerCase().replace(/\s+/g, "-");
  }
  function tbNameHTML(c, a) { return isProfile(c) ? pSpan("handle", c, a, tbName(c, a)) : esc(tbName(c)); }
  // the checkmarks after a name: 2 to 12, or the two blue ones
  function tbChecks(n) {
    if (!t(n)) return "";
    return '<span class="tb-checks ic ic-checks-' + esc(t(n)) + '">' + new Array((n === "blue" ? 2 : +n || 0) + 1).join("&#10003;") + "</span>";
  }
  function tbAvatar(cls, c, a) { return circle(cls + (!isProfile(c) && c.tbsq ? " square" : ""), c, a); }
  // a blog's line (the post's top, or one in a reblog chain): the picture, the dots, a Follow button, then the name and the grey line
  function tbBlogLine(cls, x, detail) {
    var c = char(x.who); if (!c) return [];
    var a = accOf(c, x.acc, "tb");
    var L = [cls === "tb-blog" ? tbAvatar("avatar" + (x.reblog ? " reblog" : ""), c, a) : labeled(tbAvatar("avatar" + (x.reblog ? " reblog" : ""), c, a), x)];
    if (!x.noMenu) L.push('<span class="menu ic ic-more">&#8226;&#8226;&#8226;</span>');
    if (x.follow) L.push('<span class="follow">Follow</span>');
    // a reblog with nothing added: "blog (reblog icon) blog" in grey, in place of the bold name
    if (x.quiet) L.push('<span class="who">', '<span class="tb-reblogged">' + tbNameHTML(c, a) + ' <span class="ic ic-reblog">&#8644;</span><span class="hide"> reblogged</span> ' + esc(t(x.quiet)) + "</span>");
    else L.push('<span class="who">', "<b>" + tbNameHTML(c, a) + tbChecks(x.checks) + "</b>");
    if (detail) L.push('<span class="detail">' + detail + "</span>");
    L.push("</span>");
    return ['<p class="' + cls + '">'].concat(L, ["</p>"]);
  }
  // pictures in rows: "1 2" is one on its own, then two side by side; w after a number makes that row wide (16:9), t tall (4:5)
  function tbRowsOf(rows) {
    return t(rows).split(/\s+/).map(function (r) { var k = r.match(/^([123])([wt]?)$/i); return k ? { n: +k[1], shape: { w: "wide", t: "tall" }[k[2].toLowerCase()] || "" } : null; }).filter(Boolean);
  }
  // a Tumblr link post's card: the page's picture, its title (a real link if it has an address), a line about it and the site
  function tbLinkCard(x) {
    var u = picUrl(x.tbLImg), href = picUrl(x.tbLHref), L = [];
    if (u || t(x.tbLImgDesc)) L.push('<p class="link-img">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(t(x.tbLAlt)) + '">' : '<span class="img-desc">[' + esc(t(x.tbLImgDesc)) + "]</span>") + "</p>");
    if (t(x.tbLTitle)) L.push('<p class="link-title">' + (href ? '<a href="' + esc(href) + '">' + esc(t(x.tbLTitle)) + "</a>" : esc(t(x.tbLTitle))) + "</p>");
    if (t(x.tbLDesc)) L.push('<p class="link-desc">' + esc(t(x.tbLDesc)) + "</p>");
    if (t(x.tbLUrl)) L.push('<p class="link-url">' + esc(t(x.tbLUrl)) + "</p>");
    return L.length ? ['<div class="link-card">'].concat(ind(L, 1), ["</div>"]) : [];
  }
  function tbHasLink(x) { return !!(x && x.tbLink && (picUrl(x.tbLImg) || t(x.tbLImgDesc) || t(x.tbLTitle) || t(x.tbLDesc) || t(x.tbLUrl))); }
  // a video: the still (the first picture) with a play button, or the real video, in a photos box marked video
  function tbPhotos(m, only) {
    if (m.vidMode === "real" && t(m.dcVideoSrc)) return vertL(['<div class="photos video">', '<p class="tb-row">', '<span class="photo">' + waVideoTag(m.dcVideoSrc, m.dcVideoTitle) + "</span>", "</p>", "</div>"], isVert(m)).concat(t(m.vDesc) ? ['<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>"] : []);
    var ps = (only || m.photos || []).filter(function (p) { return picUrl(p.url) || t(p.desc); });
    if (!ps.length) return [];
    if (m.vidMode === "still") ps = ps.slice(0, 1);
    var sizes = tbRowsOf(m.rows), L = ['<div class="photos' + (m.vidMode === "still" ? " video" : "") + '">'], k = 0;
    while (k < ps.length) {
      var sz = sizes.length ? sizes.shift() : { n: 1, shape: "" }, n = Math.min(sz.n, ps.length - k), shape = n === 1 && sz.shape === "tall" ? "" : sz.shape;
      L.push('<p class="tb-row' + (n === 2 ? " two" : n === 3 ? " three" : "") + (shape ? " " + shape : "") + '">');
      ps.slice(k, k + n).forEach(function (p) {
        L.push('<span class="photo">' + (picUrl(p.url) ? "<img " + (p.land ? 'class="landscape" ' : "") + 'src="' + esc(picUrl(p.url)) + '" alt="' + esc(t(p.alt)) + '">' : '<span class="img-desc">[' + esc(t(p.desc)) + "]</span>") + "</span>");
      });
      L.push("</p>"); k += n;
    }
    return L.concat(["</div>"]);
  }
  // paragraphs, one per line; a line "[photos]" is where the pictures go (at the end if it isn't there)
  // a line "[picture 2]" puts just that picture there, on its own (the rest go together at [photos], or at the end)
  // a reblog's pictures: a new one gets a [picture N] line at the end of the words (gone: 0), and a removed one's line goes, with the others renumbered
  function tbMark(x, gone) {
    var lines = t(x.text) ? t(x.text).split(/\n/) : [];
    if (!gone) lines.push("[picture " + x.photos.length + "]");
    else lines = lines.filter(function (l) { return t(l) !== "[picture " + gone + "]"; }).map(function (l) {
      var k = t(l).match(/^\[picture (\d+)\]$/); return k && +k[1] > gone ? "[picture " + (k[1] - 1) + "]" : l;
    });
    x.text = lines.join("\n");
  }
  // Tumblr words (**bold** and *italics* are in fmt, like every app)
  function tbFmt(text) { return fmt(text); }
  function tbParas(text, x) {
    var L = [], put = false, lines = t(text) ? t(text).split(/\n/).map(t) : [], all = x && !(x.vidMode === "real" && t(x.dcVideoSrc)) && x.vidMode !== "still" ? x.photos || [] : [], used = [];
    lines.forEach(function (line) { var k = line.match(/^\[picture (\d+)\]$/); if (k && all[k[1] - 1]) used.push(all[k[1] - 1]); });
    var rest = x ? tbPhotos(x, used.length ? all.filter(function (p) { return used.indexOf(p) < 0; }) : null) : [];
    // a hidden line before the pictures, like [Gifset: 6 gifs], for readers with the style off
    if (rest.length && t(x.tbLead)) rest = ['<p class="hide">[' + esc(t(x.tbLead).replace(/^\[|\]$/g, "")) + "]</p>"].concat(rest);
    var card = tbHasLink(x) ? tbLinkCard(x) : [];
    lines.forEach(function (line) {
      var k = line.match(/^\[picture (\d+)\]$/);
      if (line === "[photos]") { L = L.concat(rest); put = true; }
      else if (k) { if (all[k[1] - 1]) L = L.concat(tbPhotos({}, [all[k[1] - 1]])); }
      else if (!line) L.push(SPACER); // an empty line is a line of space
      else if (/^# /.test(line)) L.push("<h2>" + tbFmt(line.slice(2)) + "</h2>"); // a heading
      else L.push("<p>" + tbFmt(line) + "</p>");
    });
    return (put ? L : L.concat(rest)).concat(card);
  }
  // an old-style chain: each reblog's name line, then the post they reblogged in a quoted box, then what they added
  function tbSaid(c, a) { return ['<p class="who">', isProfile(c) ? pSpan("handle", c, a, tbName(c, a)) : '<span class="fake-link">' + esc(tbName(c)) + "</span>", "</p>"]; }
  // each blog's name goes on top: the first post innermost, and each reblog puts its name above and what it added below
  // (the post's own blog is last: its name at the very top, its words at the very bottom)
  // an original post: just its words
  // a reblog chain: each blog's name, then a box holding the post they reblogged and what they added (the original post's words in a box of their own);
  // the newest blog's words go last, with no name or box (the top line says who)
  // (orig: an ask, quote or chat, which goes with the first post: innermost, before its words)
  function tbNest(chain, m, own, orig) {
    orig = orig || [];
    if (!chain.length) return orig.concat(own); // an original post: just its words (the top line says who)
    var unit = [];
    chain.forEach(function (e, i) {
      var c = char(e.who);
      unit = tbSaid(c, accOf(c, e.acc, "tb")).concat(['<div class="tb-quoted">'], unit, i ? [] : orig, tbNamed(tbParas(e.text, e), tbName(c, accOf(c, e.acc, "tb"))), ["</div>"]);
    });
    var mc = char(m.from);
    return unit.concat(mc ? tbNamed(own, tbName(mc, accOf(mc, m.acc, "tb"))) : own);
  }
  // the first paragraph of each blog's words starts with the blog's name, hidden, so a chain still says who wrote what with the style off
  function tbNamed(lines, name) {
    lines = lines.slice();
    for (var k = 0; k < lines.length; k++) if (lines[k].indexOf("<p>") === 0) { lines[k] = "<p>" + hid(esc(name) + ": ") + lines[k].slice(3); break; }
    return lines;
  }
  function tbAskPfp(c, a) { return tbAvatar("tb-ask-pfp", c, a); }
  function tbStat(kind, icon, ent, n, one, many, word) {
    return '<p class="stat ' + kind + '"><span class="ic ic-' + icon + '">&#' + ent + ";</span>" + (t(n) ? " " + esc(t(n)) + '<span class="hide"> ' + plural(n, one, many) + "</span>" : '<span class="hide"> ' + word + "</span>") + "</p>";
  }
  function tbPostHTML(b, m) {
    var L = [], c = char(m.from);
    // reblogged with nothing added: no words, pictures or video of their own
    // (old style always shows a reblog's top line that way, comment or not)
    // (ticked "without commentary" with reblogs above, any words of their own are left out)
    var dropOwn = !m.noTop && m.rbQuiet && t(m.rbFrom) && (m.tbChain || []).some(function (e) { return char(e.who); });
    var nothing = dropOwn || !t(m.text) && !(m.photos || []).some(function (p) { return picUrl(p.url) || t(p.desc); }) && !(m.vidMode === "real" && t(m.dcVideoSrc)) && !tbHasLink(m);
    // old style: every reblog's top line says who reblogged whom; unless it's typed in, it's the blog of the reblog before
    var lastE = (m.tbChain || []).filter(function (e) { return char(e.who); }).pop(), rbFrom = t(m.rbFrom) || (tbIsOld(b, m) && lastE ? tbName(char(lastE.who), accOf(char(lastE.who), lastE.acc, "tb")) : "");
    var quiet = !m.noTop && rbFrom && (tbIsOld(b, m) || m.rbQuiet && nothing);
    if (!m.noTop && c) L = L.concat(tbBlogLine("top", { who: m.from, acc: m.acc, reblog: m.reblog && !tbIsOld(b, m), follow: m.follow, checks: tbIsOld(b, m) ? "" : m.checks, noMenu: m.noMenu, quiet: quiet ? rbFrom : "" },
      (t(m.rbFrom) && !quiet ? "Reblogged <b>" + esc(t(m.rbFrom)) + "</b> &middot; " : "") + esc(t(m.time))));
    var T = [];
    if (t(m.title)) T.push('<p class="tb-title">' + tbFmt(t(m.title)) + "</p>");
    // old style posts have no link cards
    var chain = (m.tbChain || []).filter(function (e) { return char(e.who); }), old = tbIsOld(b, m), own = dropOwn ? [] : tbParas(m.text, old ? Object.assign({}, m, { tbLink: false }) : m);
    // old style: with nothing added, the post is just the one they reblogged, as it was
    // an ask belongs to the first post: on a reblogged post it goes in the first blog's box, under their name and above their answer
    // (askLast: HTML from before that, with the ask after the reblogs, builds back the way it was while it's read)
    var A = [];
    (m.asks || []).forEach(function (q) {
      var qc = char(q.who); if (!qc) return;
      var qa = accOf(qc, q.acc, "tb");
      A.push('<div class="tb-ask">', '<p class="tb-asker">' + tbAskPfp(qc, qa) + '<span class="hide"> </span><b>' + tbNameHTML(qc, qa) + "</b> " + esc(t(q.verb) || "asked") + ":</p>");
      A = A.concat(tbParas(q.text), ["</div>"]);
    });
    var askIn = !old && chain.length && !m.askLast;
    if (!old) chain.forEach(function (e, i) {
      T.push('<div class="tb-reblog">');
      T = T.concat(tbBlogLine("tb-blog", e, esc(t(e.time))), askIn && !i ? A : [], tbParas(e.text, e), ["</div>"]);
    });
    // a quote or chat: after any reblogs on a new-style post; with the first post on an old-style one
    var T0 = T; T = askIn ? [] : A;
    if (t(m.quote)) { T.push('<p class="quote">' + tbFmt(t(m.quote)) + "</p>"); if (t(m.source)) T.push('<p class="tb-source">&mdash; ' + tbFmt(t(m.source)) + "</p>"); }
    var chat = t(m.chat).split(/\n/).map(t).filter(Boolean);
    if (chat.length) T = T.concat(['<div class="tb-chat">'], chat.map(function (l) { var k = l.match(/^([^:]+):\s*(.*)$/); return k ? "<p><b>" + esc(k[1]) + ":</b> " + tbFmt(k[2]) + "</p>" : "<p>" + tbFmt(l) + "</p>"; }), ["</div>"]);
    if (old) { T = T0.concat(tbNest(chain, m, own, T)); own = []; } else T = T0.concat(T);
    // new style: what the newest blog added to a reblog goes in a box of its own, under its name, like every blog before it
    // (ownLoose: HTML from before that, with the words loose under the reblogs, builds back the way it was while it's read)
    if (!old && chain.length && own.length && c && !m.ownLoose) own = ['<div class="tb-reblog">'].concat(tbBlogLine("tb-blog", { who: m.from, acc: m.acc, checks: m.checks }, esc(t(m.time))), own, ["</div>"]);
    T = T.concat(own);
    // a poll goes last, after the words (old Tumblr had no polls, but one can still go on an old-style post)
    if (t(m.poll) && has(m, "hasPoll")) { pollTb = { who: char(m.pollVoter) }; try { T = T.concat(twPoll(m)); } finally { pollTb = null; } }
    if (T.length) L = L.concat(['<div class="text">'], T, ["</div>"]);
    var tags = t(m.tbTags).split(/\s*(?=#)/).map(t).filter(Boolean);
    if (tags.length) L.push('<p class="tb-tags">' + tags.map(esc).join(" &nbsp;") + "</p>");
    var foot = [];
    // where it came from: a blog, a website, or the app it was posted with
    if (t(m.via)) foot.push('<p class="tb-via">' + esc(t(m.via)) + "</p>");
    var notes = [];
    var nv = old && tbNotesWay(m) !== "total" ? tbNotesSum(m) : t(m.notes);
    if (nv === "0" && m.noStats) nv = ""; // no row: no "0 notes" either
    // a clickable like on an old-style post adds one to the notes too
    var nb = nv && old && m.tbLike && !m.noStats ? '<span class="off">' + esc(nv) + "</span>" + hid(" (") + '<span class="on">' + esc(bumpCount(nv)) + "</span>" + hid(" once liked)") + " notes" : esc(nv) + " " + plural(nv, "note", "notes");
    if (nv || t(m.notesDate)) notes.push('<p class="tb-notes">' + (nv ? "<b>" + nb + "</b>" : "") + (nv && t(m.notesDate) ? " " : "") + (t(m.notesDate) && !m.bareDate ? '<span class="tb-date">' + esc(t(m.notesDate)) + "</span>" : esc(t(m.notesDate))) + "</p>");
    var st = [];
    // old style: the notes start the row, then reblog and like buttons with no numbers
    // a like readers can click: the heart fills in, and the number goes up by one
    var tog = '<details class="stat likes tog"' + (m.liked ? " open" : "") + '><summary><span class="ic ic-heart">&#9825;</span>';
    var likeOld = m.tbLike ? tog + '<span class="hide"> like</span></summary></details>' : tbStat("likes", "heart", 9825, "", "", "", "like");
    var likeNew = m.tbLike ? tog + '<span class="off">' + (t(m.likes) ? " " + esc(t(m.likes)) : "") + '</span><span class="hide"> likes (</span><span class="on"> ' + esc(bumpCount(m.likes)) + '</span><span class="hide"> once liked)</span></summary></details>' : tbStat("likes", "heart", 9825, m.likes, "like", "likes", "Like");
    if (old && !m.noStats) { st = ['<div class="stats">'].concat(notes, [tbStat("reblogs", "reblog", 8644, "", "", "", "reblog"), likeOld, "</div>"]); notes = []; }
    foot = foot.concat(notes);
    if (old && !m.noStats) L = L.concat(foot, st);
    else if (!m.noStats) {
      st.push('<div class="stats">');
      if (!m.noReplies) st.push(tbStat("comments", "comment", 9993, m.replies, "reply", "replies", "Reply"));
      st.push(tbStat("reblogs", "reblog", 8644, m.reblogs, "reblog", "reblogs", "Reblog"), likeNew);
      if (!m.noShare) st.push('<p class="stat shares right"><span class="ic ic-share-up">&#8679;</span>' + hid(" Share") + "</p>");
      st.push("</div>");
      L = L.concat(m.viaFirst ? foot.concat(st) : st.concat(foot));
    } else L = L.concat(foot);
    if (!L.length) return [];
    L = L.map(function (l) { return l.replace(/·/g, "&middot;"); });
    // side: an old-style post with the picture outside the box, on the left
    // old: makes sure the skin shows the old look (left off if a hand-written post had none)
    var post = "post" + (old && !m.noOldWord ? " old" : "") + (old && m.side ? " side" : "") + (old && m.btnsTop ? " buttons-top" : "") + (old && m.dateTop ? " date-top" : "");
    var open = !tbDash(b) ? '<div class="mob tb ' + post + themeCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">' : '<div class="mob tb ' + post + themeCls(b) + '">';
    return [open].concat(L, ["</div>"]);
  }
  var TB_NAV = [["home", 8962], ["search", 128269], ["community", 128101], ["activity", 9889], ["profile", 128100]];
  var TB_TABS = ["Following", "For you", "Your tags"];
  function tbFeedHTML(b) {
    var posts = b.msgs.map(function (m) { return tbPostHTML(b, m).join("\n"); }).filter(Boolean);
    if (!tbDash(b)) return posts.join("\n\n");
    var L = ['<div class="tb-feed app' + themeCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">', '<div class="app-screen">'];
    if (b.top !== "none") L.push('<p class="header"><span class="logo">t</span><span class="icon ic ic-tb-shop">&#127978;</span></p>');
    if (b.tbTabs !== false) L.push('<p class="tabs">' + TB_TABS.map(function (x, k) { return '<span class="tab' + (k === (+b.tbTab || 0) ? " on" : "") + '">' + x + "</span>"; }).join("") + '<span class="icon ic ic-tb-filter">&#8801;</span></p>');
    L = L.concat(posts, ["</div>"]);
    if (b.tbNav !== false) L.push('<p class="nav">' + TB_NAV.map(function (x, k) { return '<span class="' + (k === (+b.tbNavOn || 0) ? "on " : "") + "ic ic-tb-" + x[0] + '">&#' + x[1] + ";</span>"; }).join("") + "</p>");
    return L.concat(["</div>"]).join("\n");
  }

  // ---------- Facebook posts ----------

  // a comment (or a reply, inside the comment it answers)
  function newFbComment(from) { return { id: nid("c"), from: from || "", text: "", time: "", author: false, reacts: "", more: "", replies: [] }; }
  var FB_AUD = [["🌐", "Public (globe)"], ["👥", "Friends"], ["🔒", "Only me"], ["", "None"]];
  // the words of a post or comment: the markdown shortcuts and typed tags,
  // and @Name for anyone in the cast goes bold and blue, like a tag (or <<@anything>> for anyone at all)
  function fbText(s) {
    var names = S.cast.map(nameOf).filter(Boolean).sort(function (a, b) { return b.length - a.length; }), tags = [];
    var esc2 = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    if (names.length) s = s.replace(new RegExp("<<.*?>>|@(" + names.map(esc2).join("|") + ")", "g"), function (x, n) { if (!n) return x; tags.push(n); return "\u0003" + (tags.length - 1) + "\u0004"; });
    // emoji and other symbols written as codes, like the chapters
    return symbols(mailFmt(s).replace(/\u0003(\d+)\u0004/g, function (x, k) { return '<span class="fake-link">@' + esc(tags[+k]) + "</span>"; }));
  }
  function fbTextBack(nodes) {
    return nodes.map(function (n) {
      if (is(n, "span.fake-link") && /^@/.test(n.textContent) && findCast(n.textContent.slice(1)) && !n.children.length) return n.textContent;
      if (isTyped(n)) return tagBack(n, fbTextBack(inl(n)));
      if (is(n, "br")) return "\n";
      return n.nodeType === 3 ? starBack(n.nodeValue) : textBack([n]);
    }).join("").replace(/^\s+|\s+$/g, "");
  }
  function findCast(name) { return S.cast.filter(function (c) { return nameOf(c) === name; })[0]; }
  // a name: a profile's name span, or typed words
  // a profile's own Facebook name (from the profile) goes in the hidden words, so readers with the style off see the same name
  function fbName(c) { var an = isProfile(c) && c.prof && c.prof.apps && c.prof.apps.fb && t(c.prof.apps.fb.name); return isProfile(c) ? pSpan("name", c, null, an || nameOf(c)) : esc(nameOf(c)); }
  function fbCommentHTML(cm) {
    var c = char(cm.from); if (!c) return [];
    var av = circle("avatar", c, null);
    var L = ['<div class="comment">', "  <p" + av.slice(5, -7) + "</p>", // the picture is a p, so AO3 keeps it where it is
      '  <p class="main"><span class="who">' + fbName(c) + (cm.author ? hid(" (") + '<span class="tag">Author</span>' + hid(")") : "") + "</span>" + hid(": ") + fbText(t(cm.text)).replace(/[ \t]*\n[ \t]*/g, "<br>") +
        (t(cm.reacts) ? '<span class="reacts">' + hid(" [Reactions: ") + symbols(esc(t(cm.reacts))) + hid("]") + "</span>" : "") + "</p>", // the reactions sit at the end of the words
      '  <p class="bottom">' + (t(cm.time) ? "<span>" + esc(t(cm.time)) + "</span>" + hid(" · ") : "") + "<span>Like</span>" + hid(" · ") + "<span>Reply</span></p>"];
    (cm.replies || []).forEach(function (r) { fbCommentHTML(r).forEach(function (l) { L.push("  " + l); }); });
    L.push("</div>");
    if (t(cm.more)) L.push('<p class="more">' + esc(t(cm.more)) + "</p>");
    return L;
  }
  // the numbers under the post: the reaction emoji, then the numbers (each with its hidden word for readers with the style off)
  function fbCounts(m) {
    var items = [];
    // the number of reactions carries its word (only some looks show it), then comments and shares
    if (t(m.fbN)) items.push('<span class="fb-total"> ' + esc(t(m.fbN)) + '<span class="word"> ' + plural(m.fbN, "Like", "Likes") + "</span></span>");
    if (t(m.fbC)) items.push("<span>" + esc(t(m.fbC)) + " " + plural(m.fbC, "comment", "comments") + "</span>");
    if (t(m.fbS)) items.push("<span>" + esc(t(m.fbS)) + " " + plural(m.fbS, "share", "shares") + "</span>");
    if (!t(m.fbReacts) && !t(m.fbNames) && !items.length) return "";
    var h = t(m.fbReacts) ? '<span class="reacts">' + emojiList(t(m.fbReacts)).map(function (e) { return "<span>" + symbols(esc(e)) + "</span>"; }).join("") + "</span>" : "";
    // who reacted, like "Kara Pang and 23 others" (2017-19 shows it, the other looks hide it)
    if (t(m.fbNames)) h += hid(" ") + '<span class="fb-names">' + symbols(esc(t(m.fbNames))) + "</span>";
    h += items.join('<span class="hide">, </span>');
    return '<p class="counts">' + h + "</p>";
  }
  // each emoji on its own, so the skin can overlap them (spaces between them are dropped)
  function emojiList(s) {
    s = s.replace(/\s+/g, "");
    if (typeof Intl !== "undefined" && Intl.Segmenter) return Array.from(new Intl.Segmenter().segment(s), function (x) { return x.segment; });
    return Array.from(s);
  }
  function fbStat(cls, icon, ic, word, n) { return '<p class="stat ' + cls + '"><span class="ic ic-' + ic + '">' + symbols(icon) + '</span><span class="word"> ' + word + '</span><span class="count">' + (t(n) ? " " + esc(t(n)) : "") + "</span></p>"; }
  // the number after a click on Like: one more, or one less if it starts liked (a number like 1.2K stays the same unless typed)
  function fbLikeOn(m) {
    if (t(m.fbOn)) return t(m.fbOn);
    var n = t(m.fbN); if (!/^\d[\d,]*$/.test(n)) return n;
    var v = +n.replace(/,/g, "") + (m.liked ? -1 : 1), out = String(Math.max(0, v));
    return /,/.test(n) ? out.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : out;
  }
  // Like is a details box: a click turns it blue (or grey again, if it starts liked) and changes the number
  // (without "Clickable like" it's a plain line, like the other two buttons)
  function fbLike(m) {
    if (m.likeClick === false) return '<p class="stat likes' + (m.liked ? " liked" : "") + '"><span class="ic ic-fb-like">&#128077;</span><span class="word"> Like</span><span class="count">' + (t(m.fbN) ? " " + esc(t(m.fbN)) : "") + "</span></p>";
    return '<details class="stat likes' + (m.liked ? " liked" : "") + ' tog"><summary><span class="ic ic-fb-like">&#128077;</span><span class="word"> Like</span><span class="count">' +
      (t(m.fbN) ? ' <span class="off">' + esc(t(m.fbN)) + "</span>" + hid(" (") + '<span class="on">' + esc(fbLikeOn(m)) + "</span>" + hid(" once liked)") : "") + "</span></summary></details>";
  }
  // a real video: the embed code's iframe (with a title), or a video tag for a video file (a title only if one is typed)
  function fbVideoTag(m) {
    var v = dcVideoTag(m.dcVideoSrc, m.dcVideoTitle);
    return /^<video/.test(v) && !t(m.dcVideoTitle) ? v.replace(' title="Video"', "") : v;
  }
  // a link card: the picture (or a video), the address, the title (a real link if there's one to go to) and a line about the page
  function fbLinkCard(m) {
    var L = ['<div class="link-card">'], u = picUrl(m.fbLImg), vt = m.fbLVid === "real" ? dcVideoTag(m.fbLVideo, m.fbLVTitle) : "", href = picUrl(m.fbLHref);
    if (vt) L.push(vert('  <p class="link-img video">' + vt + "</p>", isVert(m, "fbLVideo")));
    else if (u || t(m.fbLImgDesc)) L.push('  <p class="link-img' + (m.fbLVid === "still" ? " video" : "") + '">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(t(m.fbLAlt)) + '">' : '<span class="img-desc">[' + esc(t(m.fbLImgDesc)) + "]</span>") + "</p>");
    if (t(m.fbLUrl)) L.push('  <p class="link-url">' + esc(t(m.fbLUrl)) + "</p>");
    L.push('  <p class="link-title">' + (href ? '<a href="' + esc(href) + '">' + esc(t(m.fbLTitle)) + "</a>" : esc(t(m.fbLTitle))) + "</p>");
    if (t(m.fbLDesc)) L.push('  <p class="link-desc">' + esc(t(m.fbLDesc)) + "</p>");
    return L.concat(["</div>"]);
  }
  function fbLinkBack(el, m) {
    if (el.classList.length !== 1) no();
    var ks = kids(el); m.fbLink = true; m.fbLVid = "";
    if (is(ks[0], "p.link-img")) {
      var li = ks.shift(), lc = li.className.split(/\s+/).filter(function (c) { return c !== "vertical"; }), x = kids(li);
      if (lc.length > 2 || (lc.length === 2 && lc[1] !== "video") || x.length !== 1) no();
      if (is(x[0], "iframe") || is(x[0], "video")) { if (lc.length !== 2) no(); dcVideoBack(li, m, "fbLVideo", "fbLVTitle"); m.fbLVid = "real"; }
      else {
        if (lc.length === 2) m.fbLVid = "still";
        if (is(x[0], "img") && !x[0].className) { m.fbLImg = x[0].getAttribute("src") || ""; m.fbLAlt = x[0].getAttribute("alt") || ""; }
        else if (is(x[0], "span.img-desc")) m.fbLImgDesc = x[0].textContent.replace(/^\[|\]$/g, "");
        else no();
      }
    }
    if (is(ks[0], "p.link-url")) { var lu = ks.shift(); if (lu.classList.length !== 1 || lu.children.length) no(); m.fbLUrl = lu.textContent; }
    var tl = ks.shift(); if (!is(tl, "p.link-title") || tl.classList.length !== 1) no();
    var tk = kids(tl);
    if (tk.length === 1 && is(tk[0], "a") && tk[0].attributes.length === 1) { m.fbLHref = tk[0].getAttribute("href") || ""; m.fbLTitle = tk[0].textContent; if (tk[0].children.length) no(); }
    else if (!tl.children.length) m.fbLTitle = tl.textContent; else no();
    if (is(ks[0], "p.link-desc")) { var ld = ks.shift(); if (ld.classList.length !== 1 || ld.children.length) no(); m.fbLDesc = ld.textContent; }
    if (ks.length) no();
  }
  function fbPostHTML(b, m) {
    var c = char(m.from); if (!c) return [];
    var L = [], detail = [t(m.time), m.aud === undefined ? "🌐" : m.aud].filter(Boolean).join(" · ");
    L.push('<p class="top">' + labeled(circle("avatar", c, null), m) + '<span class="who">' + fbName(c) + '</span><span class="hide"> - </span>' + (detail ? '<span class="detail">' + symbols(esc(detail)) + "</span>" : "") + '<span class="menu">&#8943;</span></p>');
    var paras = paraBlocks(m.text).map(function (p) { return p === GAP ? SPACER : "<p>" + fbText(t(p)).replace(/\s*\n\s*/g, "<br>") + "</p>"; });
    // a coloured background: the words go big on the colour, in place of the text and the photo
    if (m.fbBg) L.push('<p class="fb-bg ' + m.fbBg + '">' + fbText(t(m.text)).replace(/[ \t]*\n[ \t]*/g, "<br>") + "</p>");
    if (paras.length && !m.fbBg) L = L.concat(['<div class="text">'], paras, ["</div>"]);
    var phs = m.fbBg ? [] : (m.photos || []).slice(0, m.fbCarousel ? 10 : 4);
    // a video: a still with a play button (the first photo), or one that really plays, then what happens in it
    if (!m.fbBg && m.vidMode) {
      var vcls = '<p class="photos one video' + (m.fbPortrait ? " portrait" : "") + '">', v1 = phs[0], vu = v1 && picUrl(v1.url), vt = rdFrame(fbVideoTag(m));
      if (m.vidMode === "real" && vt) L.push(vert(vcls + vt + "</p>", isVert(m)));
      else if (m.vidMode === "still" && v1) L.push(vcls + '<span class="photo">' + (vu ? '<img src="' + esc(vu) + '" alt="' + esc(t(v1.alt)) + '">' : '<span class="img-desc">[' + esc(t(v1.desc) || "A video") + "]</span>") + "</span></p>");
      if (t(m.vDesc)) L.push('<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>");
      phs = [];
    }
    // a carousel: one card per photo, side by side to scroll through, each with an optional title under it
    if (m.fbCarousel && phs.length) {
      L.push('<div class="carousel">');
      phs.forEach(function (ph) {
        var u = picUrl(ph.url);
        L.push('  <p class="card"><span class="photo">' + (u ? "<img" + (ph.land ? ' class="landscape"' : "") + ' src="' + esc(u) + '" alt="' + esc(t(ph.alt)) + '">' : '<span class="img-desc">[' + esc(t(ph.desc) || "A photo") + "]</span>") + "</span>" +
          (t(ph.title) ? hid(" - ") + '<span class="card-title">' + esc(t(ph.title)) + "</span>" : "") + "</p>");
      });
      L.push("</div>");
      phs = [];
    }
    if (phs.length === 1) phs.forEach(function (ph) {
      var u = picUrl(ph.url);
      L.push('<p class="photo">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(t(ph.alt)) + '">' : '<span class="img-desc">[' + esc(t(ph.desc) || "A photo") + "]</span>") + "</p>");
    });
    // two to four photos in tiles; three can have a tall one on the left, and the last can say how many more there are
    if (phs.length > 1) {
      L.push('<p class="photos ' + ["", "", "two", "three", "four"][phs.length] + (phs.length === 3 && m.fbTall ? " tall" : "") + '">');
      phs.forEach(function (ph, k) {
        var u = picUrl(ph.url), more = k === phs.length - 1 && t(m.fbMore) ? hid(" ") + '<span class="more">' + esc(t(m.fbMore)) + hid(" more") + "</span>" : "";
        L.push('  <span class="photo">' + (u ? "<img" + (ph.land ? ' class="landscape"' : "") + ' src="' + esc(u) + '" alt="' + esc(t(ph.alt)) + '">' : '<span class="img-desc">[' + esc(t(ph.desc) || "A photo") + "]</span>") + more + "</span>");
      });
      L.push("</p>");
    }
    if (m.fbLink && !m.fbBg) L = L.concat(fbLinkCard(m));
    var counts = fbCounts(m); if (counts) L.push(counts);
    L.push('<div class="stats">', fbLike(m), fbStat("comments", "💬", "comment", "Comment", m.fbC));
    if (!m.noShare) L.push(fbStat("shares", "↪", "forward", "Share", m.fbS)); // some posts can't be shared
    L.push("</div>");
    var cms = [];
    (m.cms || []).forEach(function (cm) { cms = cms.concat(fbCommentHTML(cm)); });
    if (m.sortOn || cms.length) L = L.concat(['<div class="comment-list">'], m.sortOn ? ['<p class="sort">' + esc(t(m.sortText) || "Most relevant") + " &#8964;</p>"] : [], cms, ["</div>"]);
    if (m.msgbar) L.push('<p class="footer">' + (t(m.msgTyped) ? '<span class="msgbar typed">' + symbols(esc(t(m.msgTyped))) + sendBtn() :
      '<span class="msgbar">' + symbols(esc(t(m.msgbarText) || "Write a comment…"))) + "</span></p>");
    // a post in the feed takes its theme from the feed
    return ['<div class="mob fb post' + (b.type === "fbfeed" ? "" : fbLookCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "")) + '">'].concat(L, ["</div>"]);
  }
  // the feed: the top bar, "What's on your mind?" with the POV character's picture, the posts, and the tabs along the bottom
  // Classic Facebook: the look goes on the post or feed, and only Facebook now has a dark mode
  var FB_LOOKS = [["", "Facebook now"], ["fbc13", "Classic Facebook 2013-16"], ["fbc17", "Classic Facebook 2017-19"]];
  function fbDarkOk(b) { return !b.fbLook; }
  function fbLookCls(b) { return (b.fbLook ? " " + b.fbLook : "") + (fbDarkOk(b) ? themeCls(b) : ""); }
  // the coloured backgrounds a post can have; own is the writer's colours, from the skin's marked rule
  var FB_BGS = [["", "None"], ["red", "Red"], ["purple", "Purple"], ["blue", "Blue"], ["black", "Black"], ["yellow", "Yellow"], ["pink", "Pink"],
    ["purple-pink", "Purple to pink"], ["orange-red", "Orange to red"], ["blue-teal", "Blue to teal"], ["own", "My own colours"]];
  // 2013-16: its own tabs, and Status, Photo and Check In under "What's on your mind?"
  var FB13_TABS = [["fb-feed", 128240, "News Feed"], ["fb-requests", 128101, "Requests"], ["fb-messages", 128172, "Messages"], ["fb-globe", 127760, "Notifications"], ["ig-lines", 8801, "More"]];
  var FB13_ACTS = [["fb-status", 9998, "Status"], ["camera", 128247, "Photo"], ["fb-checkin", 128205, "Check In"]];
  // 2017-19: News Feed, Watch, Marketplace, Notifications and Menu
  var FB17_TABS = [["fb-feed", 128240, "News Feed"], ["fb-video", 9654, "Watch"], ["fb-shop", 127978, "Marketplace"], ["tw-bell", 128276, "Notifications"], ["ig-lines", 8801, "Menu"]];
  function fbTabs(b) { return b.fbLook === "fbc13" ? FB13_TABS : b.fbLook === "fbc17" ? FB17_TABS : FB_TABS; }
  var FB_TABS = [["home", 8962, "Home"], ["ig-follow", 128101, "Friends"], ["video", 127909, "Video"], ["tw-bell", 128276, "Notifications"], ["me", 128100, "Profile"]];
  function fbHTML(b) {
    var posts = b.msgs.map(function (m) { return fbPostHTML(b, m).join("\n"); }).filter(Boolean);
    if (b.type !== "fbfeed") return posts.join("\n\n");
    var me = char(b.pov) || S.cast[0], fb13 = b.fbLook === "fbc13", fb17 = b.fbLook === "fbc17";
    var L = ['<div class="mob fb-feed app' + fbLookCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">', '<div class="app-screen">',
      fb13 ? '<p class="header"><span class="ic ic-search">&#128269;</span><span class="logo">News Feed</span><span class="ic ic-fb-friend-list">&#128101;</span></p>' :
      fb17 ? '<p class="header"><span class="ic ic-send">&#9992;</span><span class="logo"><span class="ic ic-search">&#128269;</span>Search</span><span class="ic ic-fb-messenger">&#128172;</span></p>' :
        '<p class="header"><span class="ic ic-ig-lines">&#8801;</span><span class="logo">facebook</span><span class="ic ic-add">+</span><span class="ic ic-search">&#128269;</span><span class="ic ic-x-chat-outline">&#128172;</span></p>',
      '<p class="fb-composer">' + (me ? circle("avatar", me, povAcc(b)) : "") + '<span class="msgbar">What\'s on your mind?</span><span class="ic ic-image">&#128444;</span>' +
        (fb13 ? FB13_ACTS.map(function (x) { return '<span class="fb-act"><span class="ic ic-' + x[0] + '">&#' + x[1] + ";</span>" + x[2] + "</span>"; }).join("") : "") + "</p>"];
    L = L.concat(posts, ["</div>"]);
    L.push('<p class="nav">' + fbTabs(b).map(function (x, k) { return "<span" + (k === (+b.fbTab || 0) ? ' class="on"' : "") + '><span class="ic ic-' + x[0] + '">&#' + x[1] + ";</span>" + x[2] + "</span>"; }).join("") + "</p>");
    return L.concat(["</div>"]).join("\n");
  }

  // the form for one post, in the order it shows: the top, the words, the photo, the numbers and buttons, the comments, the comment box
  function fbCommentRows(bi, mi, list, P, path) {
    var h = ['<ol class="fb-msgs">'];
    list.forEach(function (cm, k) {
      var Q = P + "." + k, pth = path.concat([k]).join("-"), c = char(cm.from);
      if (!cm.replies) cm.replies = [];
      h.push('<li class="fb-msg"><div class="fb-grid"><div>' + field(Q + ".from", "Who", { type: "select", re: true, options: castOptions() }) + "</div><div>" +
        field(Q + ".author", "Author badge", { type: "check" }) + "</div></div>" +
        field(Q + ".text", "What they said", { type: "area", rows: 2, ph: c ? "on my way with fruit" : "" }) +
        // (the time and the reactions show under the words)
        '<div class="fb-grid"><div>' + field(Q + ".time", "When", { ph: "1h" }) + "</div><div>" + field(Q + ".reacts", "Reactions", { ph: "emoji 2" }) + "</div></div>" +
        field(Q + ".more", "Line under it (optional)", { ph: "View 4 more replies" }) +
        (cm.replies.length ? '<p class="tut-lab"><b>Replies</b></p>' + fbCommentRows(bi, mi, cm.replies, Q + ".replies", path.concat([k])) : "") +
        "<p>" + btn("fbc-rep:" + bi + ":" + mi + ":" + pth, "+ Add a reply") + btn("fbc-up:" + bi + ":" + mi + ":" + pth, "&uarr;", "Move up") + btn("fbc-down:" + bi + ":" + mi + ":" + pth, "&darr;", "Move down") +
        btn("fbc-del:" + bi + ":" + mi + ":" + pth, "&times;", "Delete this comment") + "</p></li>");
    });
    return h.concat(["</ol>"]).join("");
  }
  function fbRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi, h = [];
    if (!m.cms) m.cms = [];
    if (m.aud === undefined) m.aud = "🌐";
    h.push('<li class="fb-msg"><div class="fb-row"><b>Post ' + (mi + 1) + "</b>" + rowTools(bi, mi, m, false) + "</div>");
    h.push('<div class="fb-grid"><div>' + field(P + ".from", "Who's posting", { type: "select", re: true, options: castOptions() }) + "</div><div>" +
      field(P + ".time", "When", { ph: "2h" }) + "</div><div>" + field(P + ".aud", "Who can see it", { type: "select", options: FB_AUD }) + "</div></div>");
    h.push(field(P + ".text", "The words", { type: "area", rows: 3, ph: "Night shoots all week. Someone please send snacks to set @Shane" }) + fmtButtons());
    h.push(field(P + ".fbBg", "Coloured background", { type: "select", re: true, options: FB_BGS }));
    if (!m.fbBg) {
      h.push(field(P + ".vidMode", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
      if (m.vidMode) {
        h.push(field(P + ".fbPortrait", "Filmed upright (portrait)", { type: "check" }));
        if (m.vidMode === "real") h.push('<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m));
        else h.push(pictureRows(P, bi, mi, m, 1));
        if (m.vidMode === "real" || m.photos.length) h.push(field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video (optional)" }));
      } else h.push(field(P + ".fbCarousel", "Photos in a carousel", { type: "check", re: true }));
      if (!m.vidMode) h.push(pictureRows(P, bi, mi, m, m.fbCarousel ? 10 : 4, m.fbCarousel || m.photos.length > 1, m.fbCarousel));
      if (m.photos.length > 1 && !m.fbCarousel && !m.vidMode) h.push('<div class="fb-grid">' + (m.photos.length === 3 ? "<div>" + field(P + ".fbTall", "Tall photo on the left", { type: "check" }) + "</div>" : "") +
        "<div>" + field(P + ".fbMore", "More photos", { ph: "+3" }) + "</div></div>");
    }
    if (!m.fbBg) {
      h.push(field(P + ".fbLink", "Link card", { type: "check", re: true }));
      if (m.fbLink) {
        h.push('<div class="fb-acct">' + field(P + ".fbLTitle", "Title", { ph: "Montreal sells out the Bell Centre for the home opener" }) + field(P + ".fbLUrl", "Address shown", { ph: "nhl.com" }) +
          field(P + ".fbLDesc", "A line about the page", { ph: "Fans packed the stands on Saturday night." }) + field(P + ".fbLHref", "Real link (optional)", { type: "url", ph: "https://..." }) +
          field(P + ".fbLVid", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
        if (m.fbLVid === "real") h.push('<div class="fb-row">' + field(P + ".fbLVideo", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".fbLVTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m, "fbLVideo"));
        else h.push(field(P + ".fbLImg", "Picture", { type: "url", ph: "Picture link" }) + field(P + ".fbLAlt", "", { ph: "Describe the picture (alt text)" }) + field(P + ".fbLImgDesc", "", { ph: "Or, with no picture, describe it in words" }));
        h.push("</div>");
      }
    }
    h.push('<div class="fb-grid"><div>' + field(P + ".fbReacts", "Reaction emoji", { ph: "emoji" }) + "</div><div>" + field(P + ".fbN", "Reactions", { ph: "214" }) + "</div><div>" +
      field(P + ".fbC", "Comments", { ph: "38" }) + "</div><div>" + field(P + ".fbS", "Shares", { ph: "12" }) + "</div><div>" + field(P + ".liked", "Liked", { type: "check", re: true }) + "</div><div>" + field(P + ".likeClick", "Clickable like", { type: "check", re: true }) + "</div><div>" + field(P + ".noShare", "Share button", { type: "check", inv: true }) + "</div></div>");
    h.push(field(P + ".fbNames", "Who reacted", { ph: "Kara Pang and 23 others" }));
    if (t(m.fbN) && m.likeClick !== false) h.push(field(P + ".fbOn", "Reactions after a click on Like", { ph: fbLikeOn(Object.assign({}, m, { fbOn: "" })) }));
    h.push('<h4 class="fb-h">Comments</h4>' + field(P + ".sortOn", "Sort line above them", { type: "check", re: true }) + (m.sortOn ? field(P + ".sortText", "", { ph: "Most relevant", wrap: true }) : ""));
    if (m.cms.length) h.push(fbCommentRows(bi, mi, m.cms, P + ".cms", []));
    h.push("<p>" + btn("fbc-add:" + bi + ":" + mi, "+ Add a comment") + "</p>");
    h.push(field(P + ".msgbar", "Write a comment box at the bottom", { type: "check", re: true }) + (m.msgbar ? field(P + ".msgbarText", "", { ph: "Write a comment…", wrap: true }) + field(P + ".msgTyped", "Typed in the bar", { ph: "Leave empty for an empty box" }) : ""));
    return h.concat(["</li>"]).join("");
  }
  // a comment's list and place, from its path ("0-2-1": the first comment's third reply's second reply)
  function fbcAt(m, pth) {
    var ks = String(pth).split("-").map(Number), list = m.cms;
    for (var i = 0; i < ks.length - 1; i++) list = list[ks[i]].replies;
    return { list: list, k: ks[ks.length - 1] };
  }

  // ---------- Reddit ----------

  // a thread (one post and its comments), a subreddit's page (its posts), or posts on their own
  function isRd(b) { return b.type === "rdthread" || b.type === "rdfeed" || b.type === "rdone"; }
  var RD_DASH = '<span class="hide"> - </span>';
  // hidden words so the box still reads with the style off (older HTML without them is kept as it was)
  var RD_OLD = false;
  function rdHide(s) { return RD_OLD ? "" : '<span class="hide">' + s + "</span>"; }
  var RD_UP = '<span class="ic ic-rd-up">&#8679;</span>', RD_DOWN = '<span class="ic ic-rd-down">&#8681;</span>', RD_MENU = '<span class="menu">&#8942;</span>';
  // every letter outside plain ASCII as a number, like the chapter writes it (café is caf&#233;)
  function allEnt(s) { return s.replace(/[^\x00-\x7f]/gu, function (c) { return "&#" + c.codePointAt(0) + ";"; }); }
  // a username: a profile's Reddit handle (with a typed copy for readers with the style off), or the one-off's name
  function rdName(c) { return isProfile(c) ? noAt(appBit(c, "rd", "handle")) || noAt(c.prof.handle) || slugOf(c) : nameOf(c); }
  // the skin puts "u/" before a profile's handle, so it's only in the hidden words
  function rdNameHTML(c) { return isProfile(c) ? pSpan("handle", c, null, "u/" + rdName(c)) : esc(nameOf(c)); }
  // the subreddit's round picture: a colour and a letter
  function rdSubAv(col, ini, sub) { return '<span class="avatar colour' + esc(t(col) || "4") + '">' + esc(t(ini) || (t(sub).charAt(0) || "r").toUpperCase()) + "</span>"; }
  // a vote count plus or minus some votes: it can go below zero, like -5 (a number like 1.2k stays the same unless typed)
  function rdAdd(n, d) {
    n = t(n).replace(/^\u2212/, "-"); if (!/^-?\d[\d,]*$/.test(n)) return n;
    var out = String(+n.replace(/,/g, "") + d);
    return /,/.test(n) ? out.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : out;
  }
  // clickable votes: the number with no vote, after an upvote, and after a downvote.
  // rdN is the number shown at the start, so a post that starts upvoted shows the upvoted number
  function rdNums(o) {
    var d = o.rdVoted === "upvoted" ? -1 : o.rdVoted === "downvoted" ? 1 : 0, off = rdAdd(o.rdN, d);
    return [t(o.rdOff) || off, t(o.rdPlus) || rdAdd(off, 1), t(o.rdMinus) || rdAdd(off, -1)];
  }
  // votes: up and down buttons that change the number when they're clicked (open to start voted), or a line that just shows it
  function rdVotes(cls, o) {
    if (o.rdClick) {
      var x = rdNums(o);
      return '<div class="' + cls + ' tog"><details class="rd-up"' + (o.rdVoted === "upvoted" ? " open" : "") + "><summary>" + RD_UP + '</summary></details><details class="rd-down"' + (o.rdVoted === "downvoted" ? " open" : "") + "><summary>" + RD_DOWN + "</summary></details>" +
        '<p class="count"><span class="off">' + esc(x[0]) + "</span>" + rdHide(" votes (") + '<span class="plus">' + esc(x[1]) + "</span>" + rdHide(" once upvoted, ") + '<span class="' + (o.rdMinusOld ? "rd-minus" : "minus") + '">' + esc(x[2]) + "</span>" + rdHide(" once downvoted)") + "</p></div>";
    }
    return '<p class="' + cls + (o.rdVoted ? " " + o.rdVoted : "") + '">' + RD_UP + '<span class="count">' + esc(t(o.rdN)) + "</span>" + rdHide(plural(o.rdN, " vote", " votes") + (o.rdVoted ? ", " + o.rdVoted : "") + " ") + RD_DOWN + "</p>";
  }
  // an embedded video, like the chapter's
  function rdFrame(v) { return v; } // every iframe now has its border and full screen from frameTag
  function rdText(s) { return fbText(t(s)).replace(/\s*\n\s*/g, "<br>"); }
  function rdPic(ph) {
    var u = picUrl(ph.url);
    return u ? "<img" + (ph.land ? ' class="landscape"' : "") + ' src="' + esc(u) + '" alt="' + esc(t(ph.alt)) + '">' : '<span class="img-desc">[' + esc(t(ph.desc) || "A photo") + "]</span>";
  }
  // photos, a gallery, a video or a link card, the same as Facebook's
  function rdMedia(m) {
    var L = [], phs = (m.photos || []).slice(0, m.fbCarousel ? 10 : 4);
    if (m.vidMode) {
      var vcls = '<p class="photos one video' + (m.fbPortrait ? " portrait" : "") + '">', vt = rdFrame(fbVideoTag(m));
      if (m.vidMode === "real" && vt) L.push(vert(vcls + vt + "</p>", isVert(m)));
      else if (m.vidMode === "still" && phs[0]) L.push(vcls + '<span class="photo">' + rdPic(Object.assign({}, phs[0], { land: false })) + "</span></p>");
      if (t(m.vDesc)) L.push('<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>");
    } else if (m.fbCarousel && phs.length) {
      L.push('<div class="carousel">');
      phs.forEach(function (ph) { L.push('  <p class="card"><span class="photo">' + rdPic(ph) + "</span>" + (t(ph.title) ? rdHide(" - ") + '<span class="card-title">' + esc(t(ph.title)) + "</span>" : "") + "</p>"); });
      L.push("</div>");
    } else if (phs.length === 1) L.push('<p class="photos one"><span class="photo">' + rdPic(phs[0]) + "</span></p>");
    else if (phs.length > 1) {
      L.push('<p class="photos ' + ["", "", "two", "three", "four"][phs.length] + (phs.length === 3 && m.fbTall ? " tall" : "") + '">');
      phs.forEach(function (ph, k) { L.push('  <span class="photo">' + rdPic(ph) + (k === phs.length - 1 && t(m.fbMore) ? rdHide(" ") + '<span class="more">' + esc(t(m.fbMore)) + rdHide(" more") + "</span>" : "") + "</span>"); });
      L.push("</p>");
    }
    if (m.fbLink) {
      // the real link goes on the title (or on the address, for a card with no title)
      var href = picUrl(m.fbLHref), onUrl = href && (m.fbLHrefUrl || !t(m.fbLTitle)), lu = picUrl(m.fbLImg), lv = m.fbLVid === "real" ? rdFrame(dcVideoTag(m.fbLVideo, m.fbLVTitle)) : "";
      var a = function (s) { return '<a href="' + esc(href) + '">' + s + "</a>"; };
      L.push('<div class="link-card">');
      if (lv) L.push(vert('  <p class="link-img video">' + lv + "</p>", isVert(m, "fbLVideo")));
      else if (lu || t(m.fbLImgDesc)) L.push('  <p class="link-img' + (m.fbLVid === "still" ? " video" : "") + '">' + (lu ? '<img src="' + esc(lu) + '" alt="' + esc(t(m.fbLAlt)) + '">' : '<span class="img-desc">[' + esc(t(m.fbLImgDesc)) + "]</span>") + "</p>");
      if (t(m.fbLUrl)) L.push('  <p class="link-url">' + (onUrl ? a(esc(t(m.fbLUrl))) : esc(t(m.fbLUrl))) + "</p>");
      if (t(m.fbLTitle)) L.push('  <p class="link-title">' + (href && !onUrl ? a(esc(t(m.fbLTitle))) : esc(t(m.fbLTitle))) + "</p>");
      if (t(m.fbLDesc)) L.push('  <p class="link-desc">' + esc(t(m.fbLDesc)) + "</p>");
      L.push("</div>");
    }
    return L;
  }
  // a post: the top line, the title, its flair, the words, any photos or link, then the votes and buttons
  // where: "thread" or "one" (the subreddit, then who posted it and when), or "feed" (on the subreddit's page: who and when)
  function rdPostHTML(b, m, where) {
    var c = char(m.from), L = ['<div class="post">'], top = [];
    var when = [c ? (isProfile(c) ? "" : "u/") + rdNameHTML(c) + rdUFlair(m) : "", esc(t(m.time))].filter(Boolean).join(" &#183; ");
    if (where === "feed" && m.rdHome) {
      // the home feed: the post's own subreddit, the time and views, and a Join button
      var sub = t(m.rdPSub) || t(b.rdSub);
      top = [labeled(rdSubAv(m.rdPSubCol || b.rdSubCol, m.rdPSubIni || (t(m.rdPSub) ? "" : b.rdSubIni), sub), m),
        '<span class="who"><b>r/' + esc(sub) + "</b>" + (m.rdSpace ? " " : "") + '<span class="detail">' + [esc(t(m.time)), t(m.views) ? esc(t(m.views)) + plural(m.views, " view", " views") : ""].filter(Boolean).join(" &#183; ") + "</span></span>"]
        .concat(m.rdJoinBtn ? ['<span class="rd-btn">Join</span>'] : [], [RD_MENU]);
    } else if (where === "feed") top = ['<span class="who"><span class="detail">' + when + "</span></span>", RD_MENU];
    // a hidden dash keeps "r/hockey" and "u/..." apart with the style off (older HTML without it is kept as it was)
    else if (!m.rdNoTop) top = [labeled(rdSubAv(b.rdSubCol, b.rdSubIni, b.rdSub), m), '<span class="who"><b>r/' + esc(t(b.rdSub)) + "</b>" + (m.rdNoDash ? "" : RD_DASH) + '<span class="detail">' + when + "</span></span>", RD_MENU];
    if (top.length) L = L.concat(['  <p class="top">'], ind(top, 2), ["  </p>"]);
    if (t(m.rdTitle)) L.push('  <p class="rd-title">' + esc(t(m.rdTitle)) + "</p>");
    if (t(m.rdFlair)) L.push('  <p class="rd-flair">' + rdHide("Flair: ") + esc(t(m.rdFlair)) + "</p>");
    if (t(m.text)) L = L.concat(['  <div class="text">'], paraBlocks(m.text).map(function (p) { return "    " + (p === GAP ? SPACER : "<p>" + rdText(p) + "</p>"); }), ["  </div>"]);
    L = L.concat(ind(rdMedia(m), 1));
    if (!m.rdNoStats) {
      L.push('  <div class="stats">', "    " + rdVotes("stat votes", m),
        '    <p class="stat comments"><span class="ic ic-comment">&#128172;</span>' + (t(m.rdC) ? '<span class="count">' + esc(t(m.rdC)) + "</span>" + rdHide(plural(m.rdC, " comment", " comments")) : "") + "</p>",
        m.rdAward ? '    <p class="stat award"><span class="ic ic-rd-award">&#127941;</span>' + rdHide(" Award") + "</p>" : '    <p class="stat crosspost"><span class="ic ic-rd-crosspost">&#8644;</span>' + rdHide(" Crosspost") + "</p>",
        '    <p class="stat share"><span class="ic ic-share">&#8618;</span>' + rdHide(" Share") + "</p>", "  </div>");
    }
    return L.concat(["</div>"]);
  }
  // a comment: the picture, the name (with OP or MOD), the time, the words, the buttons and votes, then its replies
  // a reply says who it's replying to, in hidden words (the nesting doesn't show with the style off)
  // user flair: a small label after someone's name. Their profile's, for this subreddit's flair word (flair-hockey on the box),
  // or typed in for this post or comment only. With the style off it reads "Flair: ..."
  var RD_FW = "";
  function rdFlairWord(b) { return MP.slugify(t(b.rdFlairSub)); }
  function profFlairs(c) {
    var o = {}, sl = isProfile(c) ? slugOf(c) : ""; if (!sl) return o;
    // the alt in use first, then their own, then any written by hand in their extra additions
    var al = altOf(c);
    (al && al.flairs || []).concat(c.prof.flairs || []).forEach(function (x) { if (x.sub && !(x.sub in o)) o[x.sub] = x.text || ""; });
    var re = new RegExp("\\.flair-([a-z0-9-]+) \\.(?:flair|label)\\.pfp-" + sl.replace(/[-]/g, "\\-") + "::after\\s*\\{[^}]*?content:\\s*\"((?:[^\"\\\\]|\\\\[\\s\\S])*)\"", "g"), m;
    while ((m = re.exec(t(c.prof.extra))) !== null) if (!(m[1] in o)) o[m[1]] = MP.unstr(m[2]);
    return o;
  }
  function rdUFlair(o) {
    var c = char(o.from), fw = RD_FW;
    if (o.rdUF === "typed" && t(o.rdUFText)) return rdHide(" ") + '<span class="flair">' + rdHide("Flair: ") + esc(t(o.rdUFText)) + "</span>";
    // a profile's label is always there (unless it's turned off): their flair for this subreddit's word fills it
    if (o.rdUF !== "none" && o.rdUF !== "typed" && isProfile(c)) { var tx = fw ? profFlairs(c)[fw] || "" : ""; return rdHide(" ") + '<span class="label pfp-' + slugOf(c) + '">' + (tx ? rdHide("Flair: " + esc(tx)) : "") + "</span>"; }
    return "";
  }
  // reading one back: the hidden space and the flair after a name, taken out of where they were
  // a profile with no CSS here yet picks up its flair for this subreddit from the hidden words
  function rdFlairLearn(sp, from) {
    var hd = sp.querySelector(":scope > span.hide"), m = hd && hd.textContent.match(/^Flair: ([\s\S]+)$/), sl = (sp.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/) || [])[1];
    var box = from && from.closest("[class*=flair-]"), fw = box && (box.className.match(/(?:^|\s)flair-([a-z0-9-]+)/) || [])[1];
    if (!m || !sl || !fw) return;
    var c = personBySlug(sl); if (!c.unknown || fw in profFlairs(c)) return;
    (c.prof.flairs = c.prof.flairs || []).push({ sub: fw, text: m[1] });
    c.orig = JSON.stringify(profileData(c));
  }
  function rdUFlairBack(sp, o, from) {
    if (!sp) return;
    var pv = sp.previousSibling;
    if (pv && pv.nodeType === 1 && is(pv, "span.hide") && pv.textContent === " ") pv.remove();
    if (/(?:^|\s)pfp-[a-z0-9-]/.test(sp.className)) { o.rdUF = ""; rdFlairLearn(sp, from); }
    else { var cl = sp.cloneNode(true), hd = cl.querySelector(":scope > span.hide"); if (hd) hd.remove(); o.rdUF = "typed"; o.rdUFText = cl.textContent; }
    sp.remove();
  }
  function rdWhoText(cm) { var c = char(cm.from); return cm.deleted || !c ? "[deleted]" : isProfile(c) ? "u/" + rdName(c) : nameOf(c); }
  function rdCommentHTML(cm, parent) {
    var c = char(cm.from); if (!c && !cm.deleted) return [];
    var av = cm.deleted ? '<span class="avatar">?</span>' : circle("avatar", c, null), who = cm.deleted ? "[deleted]" : rdNameHTML(c);
    var tag = !cm.deleted && cm.rdTag ? rdHide(" ") + '<span class="tag ' + cm.rdTag + '">' + cm.rdTag.toUpperCase() + "</span>" : "";
    var L = ['<div class="comment' + (cm.deleted ? " deleted" : "") + '">',
      '  <p class="top">' + av + rdHide(" ") + '<span class="who">' + who + "</span>" + tag + (cm.deleted ? "" : rdUFlair(cm)) + (t(cm.time) ? '<span class="hide"> &#183; </span><span class="detail">' + esc(t(cm.time)) + "</span>" : "") + (parent ? rdHide(", replying to " + esc(rdWhoText(parent))) : "") + "</p>",
      '  <div class="main">' + paraBlocks(cm.text).map(function (p) { return p === GAP ? SPACER : "<p>" + rdText(p) + "</p>"; }).join("") + "</div>",
      '  <div class="bottom">', '    <p class="menu"><span class="ic ic-menu">&#8942;</span></p>', '    <p class="reply"><span class="ic ic-reply">&#8617;</span><span class="word">Reply</span></p>'];
    if (!cm.noAward) L.push('    <p class="award"><span class="ic ic-rd-award">&#127941;</span>' + rdHide(" Award") + "</p>");
    L.push("    " + rdVotes("votes", cm), "  </div>");
    (cm.replies || []).forEach(function (r) { L = L.concat(ind(rdCommentHTML(r, cm), 1)); });
    return L.concat(["</div>"]);
  }
  // a picture over the bar, last in the header (the bar's colour shows if it doesn't load)
  function rdBanner(b) { var u = picUrl(b.rdBanner); return u ? ['    <img class="rd-banner" src="' + esc(u) + '" alt="">'] : []; }
  function rdBannerBack(b, hd) { var im = hd && hd.querySelector(":scope > img.rd-banner"); b.rdBanner = im ? im.getAttribute("src") || "" : ""; }
  function rdHTML(b) {
    RD_OLD = !!b.rdOld; RD_FW = rdFlairWord(b);
    var L, cls = (b.theme ? " " + b.theme : "") + (b.scroll ? " " + b.scroll : "") + (RD_FW ? " flair-" + RD_FW : ""), bar = b.type === "rdone" ? "" : (t(b.rdBar) ? " bar-" + (b.rdBar === "white" ? "white" : "colour" + b.rdBar) : "") + (b.rdPale ? " pale-bar" : ""); // the bar's colour (black unless one is picked), and black words and icons on it
    // on their own: a post, or a comment (with any replies)
    if (b.type === "rdone") return allEnt(b.msgs.map(function (m) {
      if (m.rdCm) return ['<div class="mob rd' + cls + '">'].concat(ind(rdCommentHTML((m.cms || [])[0] || {}), 1), ["</div>"]).join("\n");
      return ['<div class="mob rd post' + cls + '">'].concat(ind(rdPostHTML(b, m, "one"), 1), ["</div>"]).join("\n");
    }).join("\n\n"));
    if (b.type === "rdthread") {
      var me = char(b.pov), m = b.msgs[0], cms = [];
      L = ['<div class="mob rd app' + cls + bar + '">', '  <p class="header">', '    <span class="ic ic-close">&#10005;</span>',
        '    <span class="rd-sub"><b>r/' + esc(t(b.rdSub)) + "</b>" + (t(b.rdHere) ? rdHide(" - ") + '<span class="rd-here">' + esc(t(b.rdHere)) + "</span>" : "") + "</span>",
        '    <span class="ic ic-search">&#128269;</span>', '    <span class="ic ic-rd-filter">&#9881;</span>', '    <span class="ic ic-menu">&#8942;</span>']
        .concat(me ? ["    " + labeled(circle("avatar", me, povAcc(b)), b)] : [], rdBanner(b), ["  </p>", '  <div class="app-screen">']);
      if (m) {
        L = L.concat(ind(rdPostHTML(b, m, "thread"), 2));
        (m.cms || []).forEach(function (cm) { cms = cms.concat(rdCommentHTML(cm)); });
        if (cms.length) L = L.concat(['    <div class="comment-list">'], ind(cms, 3), ["    </div>"]);
      }
      L.push("  </div>");
      if (b.rdJump !== false) L.push('  <p class="rd-jump"><span class="ic ic-dropdown">&#8964;</span></p>');
      if (b.rdJoin !== false) L.push('  <p class="footer"><span class="rd-join' + (t(b.rdTyped) ? ' typed">' + (b.rdOn && m && t(m.rdTitle) ? '<span class="rd-on">Commenting on <b>' + esc(t(m.rdTitle)) + "</b></span>" + rdHide(": ") : "") + esc(t(b.rdTyped)) + rdHide(" ") + sendBtn() : '"><span class="ic ic-add">+</span>Join the conversation') + "</span></p>");
      return allEnt(L.concat(["</div>"]).join("\n"));
    }
    // a subreddit's page: the banner, the subreddit's details, how it's sorted, then the posts
    L = ['<div class="mob rd rd-feed app' + cls + bar + '">', '  <p class="header">', '    <span class="ic ic-back">&#8592;</span>', '    <span class="ic ic-search">&#128269;</span>',
      '    <span class="ic ic-share">&#8618;</span>', '    <span class="ic ic-menu">&#8942;</span>'].concat(rdBanner(b), ["  </p>", '  <div class="app-screen">']);
    if (b.rdAbout !== false) {
      var det = [t(b.rdMembers) ? esc(t(b.rdMembers)) + plural(b.rdMembers, " member", " members") : "", t(b.rdOnline) ? '<span class="rd-online">' + esc(t(b.rdOnline)) + " online</span>" : ""].filter(Boolean).join(" &#183; ");
      L.push('    <div class="rd-about">', '      <p class="top">', "        " + labeled(rdSubAv(b.rdSubCol, b.rdSubIni, b.rdSub), b),
        '        <span class="who"><b>r/' + esc(t(b.rdSub)) + "</b>" + (det ? (b.rdNoDash ? "" : RD_DASH) + '<span class="detail">' + det + "</span>" : "") + "</span>");
      if (b.rdBtn) L.push('        <span class="rd-btn' + (b.rdBtn === "joined" ? ' joined">Joined' : '">Join') + "</span>");
      L.push("      </p>");
      if (t(b.rdDesc)) L.push('      <p class="rd-desc">' + esc(t(b.rdDesc)) + "</p>");
      L.push("    </div>");
    }
    if (t(b.rdSort)) L.push('    <p class="sort"><span class="word">' + esc(t(b.rdSort)) + '</span><span class="ic ic-dropdown">&#8964;</span></p>');
    b.msgs.forEach(function (m) { L = L.concat(ind(rdPostHTML(b, m, "feed"), 2)); });
    return allEnt(L.concat(["  </div>", "</div>"]).join("\n"));
  }

  // ---------- Reddit: the boxes ----------

  function rdSettings(b, i) {
    var P = "blocks." + i, h = [];
    h.push('<div class="fb-grid"><div>' + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div><div>" +
      field(P + ".scroll", b.type === "rdone" ? "Long posts" : "Long threads", { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div></div>");
    if (b.type !== "rdone") {
      // picking white ticks the black words and icons for you (they can still be unticked)
      if ((b.rdBar || "") !== (b.rdBarWas || "")) { if (b.rdBar === "white") b.rdPale = true; b.rdBarWas = b.rdBar || ""; }
      h.push('<div class="fb-grid"><div>' + field(P + ".rdBar", b.type === "rdfeed" ? "Banner colour" : "Bar colour", { type: "select", re: true, options: [["", "Black"], ["white", "White"]].concat(Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; })) }) + "</div><div>" +
        field(P + ".rdPale", "Black text and icons on the bar", { type: "check" }) + "</div></div>" + field(P + ".rdBanner", "Header picture URL", { type: "url", ph: "https://..." }));
    }
    h.push('<div class="fb-grid"><div>' + field(P + ".rdSub", "Subreddit (no r/)", { ph: "hockey" }) + "</div><div>" + field(P + ".rdSubCol", "Its picture's colour", { type: "select", options: Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; }) }) + "</div><div>" +
      field(P + ".rdSubIni", "Letter on it", { ph: (t(b.rdSub).charAt(0) || "h").toUpperCase() }) + "</div></div>");
    // the word that picks each profile's user flair for this subreddit, from the ones the cast's profiles have
    var fws = []; S.cast.forEach(function (c) { Object.keys(profFlairs(c)).forEach(function (w) { if (fws.indexOf(w) < 0) fws.push(w); }); });
    h.push(field(P + ".rdFlairSub", "User flair word", { ph: fws[0] || t(b.rdSub) || "hockey", list: fws }));
    if (b.type === "rdthread") {
      h.push('<div class="fb-grid"><div>' + field(P + ".rdHere", "Line under the name", { ph: "2.1k people are here" }) + "</div><div>" +
        field(P + ".pov", "Whose picture is at the top right?", { type: "select", options: [["", "Nobody's"]].concat(castOptions()) }) + "</div></div>");
      h.push('<div class="fb-grid"><div>' + field(P + ".rdJump", "Jump arrow at the bottom", { type: "check" }) + "</div><div>" + field(P + ".rdJoin", "Join the conversation bar", { type: "check", re: true }) + "</div></div>");
      if (b.rdJoin !== false) h.push('<div class="fb-acct">' + field(P + ".rdTyped", "Typed in the bar", { ph: "Leave empty for 'Join the conversation'" }) + field(P + ".rdOn", "'Commenting on' the post's title above it", { type: "check" }) + "</div>");
    }
    if (b.type === "rdfeed") {
      h.push(field(P + ".rdAbout", "The subreddit's details at the top", { type: "check", re: true }));
      if (b.rdAbout !== false) h.push('<div class="fb-grid"><div>' + field(P + ".rdMembers", "Members", { ph: "2.1M" }) + "</div><div>" + field(P + ".rdOnline", "Online", { ph: "4.8k" }) + "</div><div>" +
        field(P + ".rdBtn", "Button", { type: "select", options: [["joined", "Joined"], ["join", "Join"], ["", "None"]] }) + "</div></div>" + field(P + ".rdDesc", "A line about it", { ph: "News, highlights and arguments about hockey" }));
      h.push(field(P + ".rdSort", "Sorted by", { ph: "Best" }));
    }
    return h.join("");
  }
  // the user flair after their name: none, their profile's for this subreddit, or typed in here
  function rdUFlairRow(b, Q, o) {
    var c = char(o.from), fw = rdFlairWord(b), pf = isProfile(c) ? profFlairs(c) : {};
    var opts = (isProfile(c) ? [["", "Their profile's" + (fw ? (pf[fw] ? ": " + pf[fw] : " (none for flair-" + fw + " yet)") : " (pick the flair word above)")], ["none", "None"]] : [["", "None"]]).concat([["typed", "Typed in"]]);
    return '<div class="fb-row">' + field(Q + ".rdUF", "User flair", { type: "select", re: true, options: opts }) + (o.rdUF === "typed" ? field(Q + ".rdUFText", "", { ph: "Habs fan", aria: "User flair" }) : "") + "</div>";
  }
  var RD_VOTED = [["", "Not voted"], ["upvoted", "Upvoted"], ["downvoted", "Downvoted"]];
  function rdVoteRow(Q, o) {
    return '<div class="fb-grid"><div>' + field(Q + ".rdN", "Votes", { ph: "892" }) + "</div><div>" + field(Q + ".rdVoted", "Their vote", { type: "select", re: true, options: RD_VOTED }) + "</div><div>" +
      field(Q + ".rdClick", "Readers can click it", { type: "check", re: true }) + "</div></div>" +
      (o.rdClick && t(o.rdN) ? '<div class="fb-grid"><div>' + field(Q + ".rdOff", "With no vote", { ph: rdAdd(o.rdN, o.rdVoted === "upvoted" ? -1 : o.rdVoted === "downvoted" ? 1 : 0) }) + "</div><div>" +
        field(Q + ".rdPlus", "After an upvote", { ph: rdNums({ rdN: o.rdN, rdVoted: o.rdVoted, rdOff: o.rdOff })[1] }) + "</div><div>" + field(Q + ".rdMinus", "After a downvote", { ph: rdNums({ rdN: o.rdN, rdVoted: o.rdVoted, rdOff: o.rdOff })[2] }) + "</div></div>" : "");
  }
  function rdRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi, h = [], feed = b.type === "rdfeed";
    if (!m.cms) m.cms = [];
    h.push('<li class="fb-msg"><div class="fb-row"><b>' + (m.rdCm ? "Comment" : "Post") + (b.type === "rdthread" ? "" : " " + (mi + 1)) + "</b>" + rowTools(bi, mi, m, false) + "</div>");
    if (b.type === "rdone") h.push(field(P + ".rdCm", "What it is", { type: "select", re: true, options: [["", "A post"], ["1", "A comment on its own"]] }));
    if (m.rdCm) {
      // a comment on its own, with any replies under it
      if (!m.cms.length) m.cms.push(newFbComment(m.from));
      return h.concat([rdCommentRows(bi, mi, m.cms.slice(0, 1), P + ".cms", []), "</li>"]).join("");
    }
    if (feed) h.push(field(P + ".rdHome", "Home feed style (its subreddit, time and views at the top)", { type: "check", re: true }));
    else if (b.type === "rdone") h.push(field(P + ".rdNoTop", "Top line", { type: "check", re: true, inv: true }));
    if (feed && m.rdHome) h.push('<div class="fb-grid"><div>' + field(P + ".rdPSub", "Its subreddit", { ph: t(b.rdSub) || "hockey" }) + "</div><div>" +
      field(P + ".rdPSubCol", "Its picture's colour", { type: "select", options: [["", "The same as above"]].concat(Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; })) }) + "</div><div>" +
      field(P + ".rdPSubIni", "Letter on it", { ph: "H" }) + "</div><div>" + field(P + ".time", "When", { ph: "6h" }) + "</div><div>" + field(P + ".views", "Views", { ph: "3.2k" }) + "</div><div>" +
      field(P + ".rdJoinBtn", "Join button", { type: "check" }) + "</div></div>");
    else h.push('<div class="fb-grid"><div>' + field(P + ".from", "Who posted it", { type: "select", re: true, options: castOptions() }) + "</div><div>" + field(P + ".time", "When", { ph: "4h" }) + "</div></div>" + rdUFlairRow(b, P, m));
    h.push(field(P + ".rdTitle", "Title", { ph: "Hollander and Rozanov were seen getting coffee together" }) + field(P + ".rdFlair", "Flair", { ph: "Rumour" }));
    h.push(field(P + ".text", "The words", { type: "area", rows: 3, ph: "Saw them at the café this morning." }) + fmtButtons());
    // photos, a gallery, a video and a link card work like Facebook's
    h.push(field(P + ".vidMode", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
    if (m.vidMode) {
      h.push(field(P + ".fbPortrait", "Filmed upright (portrait)", { type: "check" }));
      if (m.vidMode === "real") h.push('<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m));
      else h.push(pictureRows(P, bi, mi, m, 1));
      if (m.vidMode === "real" || m.photos.length) h.push(field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video (optional)" }));
    } else {
      h.push(field(P + ".fbCarousel", "Photos in a gallery", { type: "check", re: true }));
      h.push(pictureRows(P, bi, mi, m, m.fbCarousel ? 10 : 4, m.fbCarousel || m.photos.length > 1, m.fbCarousel));
      if (m.photos.length > 1 && !m.fbCarousel) h.push('<div class="fb-grid">' + (m.photos.length === 3 ? "<div>" + field(P + ".fbTall", "Tall photo on the left", { type: "check" }) + "</div>" : "") +
        "<div>" + field(P + ".fbMore", "More photos", { ph: "+3" }) + "</div></div>");
    }
    h.push(field(P + ".fbLink", "Link card", { type: "check", re: true }));
    if (m.fbLink) {
      h.push('<div class="fb-acct">' + field(P + ".fbLUrl", "Address shown", { ph: "nhl.com" }) + field(P + ".fbLTitle", "Title", { ph: "Hollander on pace for his best season yet" }) +
        field(P + ".fbLDesc", "A line about the page", { ph: "" }) + field(P + ".fbLHref", "Real link (optional)", { type: "url", ph: "https://..." }) +
        field(P + ".fbLVid", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
      if (m.fbLVid === "real") h.push('<div class="fb-row">' + field(P + ".fbLVideo", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".fbLVTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m, "fbLVideo"));
      else h.push(field(P + ".fbLImg", "Picture", { type: "url", ph: "Picture link" }) + field(P + ".fbLAlt", "", { ph: "Describe the picture (alt text)" }) + field(P + ".fbLImgDesc", "", { ph: "Or, with no picture, describe it in words" }));
      h.push("</div>");
    }
    h.push(field(P + ".rdNoStats", "Votes and buttons", { type: "check", re: true, inv: true }));
    if (!m.rdNoStats) h.push(rdVoteRow(P, m) + '<div class="fb-grid"><div>' + field(P + ".rdC", "Comments", { ph: "214" }) + "</div><div>" + field(P + ".rdAward", "Award button in place of crosspost", { type: "check" }) + "</div></div>");
    if (b.type === "rdthread") {
      h.push('<h4 class="fb-h">Comments</h4>');
      if (m.cms.length) h.push(rdCommentRows(bi, mi, m.cms, P + ".cms", []));
      h.push("<p>" + btn("fbc-add:" + bi + ":" + mi, "+ Add a comment") + "</p>");
    }
    return h.concat(["</li>"]).join("");
  }
  function rdCommentRows(bi, mi, list, P, path) {
    var h = ['<ol class="fb-msgs">'];
    list.forEach(function (cm, k) {
      var Q = P + "." + k, pth = path.concat([k]).join("-");
      if (!cm.replies) cm.replies = [];
      h.push('<li class="fb-msg"><div class="fb-grid"><div>' + (cm.deleted ? "<b>[deleted]</b>" : field(Q + ".from", "Who", { type: "select", re: true, options: castOptions() })) + "</div><div>" +
        field(Q + ".time", "When", { ph: "3h" }) + "</div><div>" + field(Q + ".deleted", "Deleted", { type: "check", re: true }) + "</div>" +
        (cm.deleted ? "" : "<div>" + field(Q + ".rdTag", "Tag", { type: "select", options: [["", "None"], ["op", "OP"], ["mod", "MOD"]] }) + "</div>") +
        "<div>" + field(Q + ".noAward", "Award button", { type: "check", inv: true }) + "</div></div>" +
        (cm.deleted ? "" : rdUFlairRow(S.blocks[bi], Q, cm)) + field(Q + ".text", "What they said", { type: "area", rows: 2, ph: "Rivals are allowed to get coffee" }) + rdVoteRow(Q, cm) +
        (cm.replies.length ? '<p class="tut-lab"><b>Replies</b></p>' + rdCommentRows(bi, mi, cm.replies, Q + ".replies", path.concat([k])) : "") +
        "<p>" + btn("fbc-rep:" + bi + ":" + mi + ":" + pth, "+ Add a reply") + btn("fbc-up:" + bi + ":" + mi + ":" + pth, "&uarr;", "Move up") + btn("fbc-down:" + bi + ":" + mi + ":" + pth, "&darr;", "Move down") +
        btn("fbc-del:" + bi + ":" + mi + ":" + pth, "&times;", "Delete this comment") + "</p></li>");
    });
    return h.concat(["</ol>"]).join("");
  }

  // ---------- Grindr ----------

  // a chat, someone's profile, or the grid of people nearby (Grindr is always dark)
  function isGr(b) { return b.type === "gr" || b.type === "grprof" || b.type === "grgrid"; }
  // Grindr's words keep their quote marks as they are, like the chapter writes them
  function grEsc(s) { return allEnt(String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")); }
  function grName(c) { return isProfile(c) ? pSpan("name", c, null, nameOf(c)) : grEsc(nameOf(c)); }
  function grPic(u, alt, desc, land) {
    u = picUrl(u);
    return '<span class="photo">' + (u ? "<img " + (land ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(alt)) + '">' : '<span class="img-desc">[' + (t(desc) ? grEsc(t(desc)) : "A photo") + "]</span>") + "</span>";
  }
  function grBox(b, cls) { return ["mob", "gr"].concat(cls ? [cls] : [], b.width ? [b.width] : [], b.scroll ? [b.scroll] : []).join(" "); }
  // a message with a photo, a video or a map is a gallery: no words, and no tail
  function grGallery(m) { return !!(m.photos.length || m.vidMode === "real" && t(m.dcVideoSrc)); }
  // the tail goes on the last message in a row: one with a time under it, or before someone else's
  // the name in Discord's "Message #..." bar: the title's plain words, without the marks of a fake link or translation typed in it
  function dcBarName(b) { var v = t(b.title); return /<<|\[\[|\{\{/.test(v) ? esc(plain(v)) : v; }
  function grTail(b, mi) {
    var m = b.msgs[mi], n = b.msgs[mi + 1];
    if (m.grTail) return m.grTail === "1";
    return !grGallery(m) && (!!t(m.time) || !n || n.from !== m.from || noteRow(n));
  }
  // the hidden label on the POV character's messages: their name, unless it's been changed
  function grMe(b) { var c = char(b.pov); return t(b.meLabel) || (c && nameOf(c)) || "Me"; }
  function grChatHTML(b) {
    var o = others(b), head = o[0], me = grMe(b);
    var name = t(b.title) ? grEsc(t(b.title)) : head ? grName(head) : "Someone";
    var L = ['<div class="' + grBox(b) + '">'];
    if (b.grHead !== false) {
      L.push('  <p class="mob-header">', '    <span class="back"><span class="ic ic-back">&#8592;</span></span>');
      if (head) L.push("    " + labeled(circle("avatar", head, null), b));
      L.push('    <span class="chat-name' + (b.online ? " online" : "") + '">' + name + "</span>" + (t(b.sub) ? '<span class="hide"> - </span>' : ""));
      if (t(b.sub)) L.push("    <span>" + grEsc(t(b.sub)) + "</span>");
      L.push('    <span class="btns"><span class="ic ic-gr-badge">&#127941;</span><span class="ic ic-gr-album">&#128444;</span><span class="ic ic-menu">&#8943;</span></span>', "  </p>");
    }
    L.push('  <div class="mob-body">');
    var body = [];
    b.msgs.forEach(function (m, mi) {
      if (m.from === "sys") { body.push('<p class="mob-sys">' + allEnt(fmt(m.text)) + "</p>"); return; }
      if (m.from === "grtap") { body.push('<p class="mob-sys gr-tap"><span class="ic ic-gr-flame">&#128293;</span> ' + allEnt(fmt(m.text)) + "</p>"); return; }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov, side = out ? "out" : "in", label = out ? me : nameOf(c), gal = grGallery(m);
      body.push('<div class="msg ' + side + (grTail(b, mi) ? " tail" : "") + (gal ? " gallery" : "") + (gal && m.grMap ? " gr-map" : "") + '">');
      if (gal) {
        body.push('  <p class="hide"><em>' + grEsc(label) + ":</em></p>");
        var ph = m.photos[0];
        // a video like every app's: photos one video, with its description inside the message (older ones had neither, and are kept as they were)
        body.push('  <p class="photos one' + (ph ? m.vidMode === "still" ? " video" : "" : m.grOldVid ? "" : " video") + '">' + (ph ? grPic(ph.url, ph.alt, ph.desc, ph.land) : rdFrame(fbVideoTag(m))) + "</p>");
        if (!ph && !m.grOldVid) body[body.length - 1] = vert(body[body.length - 1], isVert(m));
        if (!ph && !m.grOldVid && t(m.vDesc)) body.push('  <p class="video-desc">[' + grEsc(t(m.vDesc)) + "]</p>");
        if (m.grOnce) body.push('  <p class="gr-once"><span class="ic ic-gr-once">&#9201;</span> View Once</p>');
      } else {
        var q = m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo; })[0];
        if (q && char(q.from)) body.push('  <p class="quote"><b>Reply to "' + grEsc(q.from === b.pov ? me : nameOf(char(q.from))) + '"</b><br>' + grEsc(quoteOf(q)) + "</p>");
        else if (!q && t(m.grQText)) body.push('  <p class="quote"><b>Reply to "' + grEsc(t(m.grQWho)) + '"</b><br>' + grEsc(t(m.grQText)) + "</p>"); // a message from before the chat starts
        body.push("  <p>" + hideLabel(label) + allEnt(mailFmt(t(m.text))) + "</p>");
      }
      body.push("</div>");
      if (gal && !m.photos.length && m.grOldVid && t(m.vDesc)) body.push('<p class="video-desc">[' + grEsc(t(m.vDesc)) + "]</p>");
      if (t(m.time)) body.push('<p class="time ' + side + '">' + grEsc(t(m.time)) + (!out && m.grLike ? ' <span class="gr-like">Double tap to like</span>' : "") + "</p>");
    });
    L = L.concat(ind(body, 2), ["  </div>"]);
    if (barOn(b)) L.push('  <p class="footer">', '    <span class="msgbar' + (barTyped(b) ? ' typed">' + allEnt(mailFmt(t(b.barText))) + (b.cursor ? CURSOR : "") + "</span>" + hid(" ") + '<span class="send">Send</span>' : '">Say something...</span>'),
      '    <span class="btns"><span class="ic ic-camera">&#128247;</span><span class="ic ic-gr-album">&#128444;</span><span class="ic ic-gr-arrow">&#10148;</span></span>', "  </p>");
    return L.concat(["</div>"]).join("\n");
  }
  var GR_PILL_ICONS = { flame: '<span class="ic ic-gr-flame">&#128293;</span> ', eye: '<span class="ic ic-gr-eye">&#128065;</span> ' };
  function grProfHTML(b) {
    var c = char(b.from), L = ['<div class="' + grBox(b, "gr-profile") + '">', '  <p class="mob-header">', '    <span class="ic ic-close">&#10005;</span>'];
    if (t(b.grTag)) L.push('    <span class="btns"><span class="gr-tag">&#9733; ' + grEsc(t(b.grTag)) + "</span></span>");
    L.push("  </p>", '  <div class="gr-photo">');
    // more than one photo: the count word, one photo span per line, scrolled up and down
    var more = (b.grPics || []).slice(0, 3);
    if (!more.length) L.push('    <p class="photos one' + (b.grPortrait !== false ? " portrait" : "") + '">' + grPic(b.grImg, b.grAlt, b.grDesc, b.grLand) + "</p>");
    else {
      // a carousel that flips up and down: the first photo, then each one after it in a details inside the one before
      L.push('    <div class="gr-carousel ' + ["two", "three", "four"][more.length - 1] + '">', "      " + grPic(b.grImg, b.grAlt, b.grDesc, b.grLand).replace(/^<span class="photo">([\s\S]*)<\/span>$/, '<p class="photo">$1</p>'));
      more.forEach(function (x, k) { var pad = new Array(k + 4).join("  "); L.push(pad + '<details class="gr-next">', pad + "  <summary>" + grPic(x.grImg, x.grAlt, x.grDesc, x.grLand) + "</summary>"); });
      more.slice().reverse().forEach(function (x, k) { L.push(new Array(more.length - k + 3).join("  ") + "</details>"); });
      L.push("    </div>");
    }
    var pills = (b.grPills || []).filter(function (p) { return t(p.text); });
    if (pills.length) L.push('    <p class="gr-pills">' + pills.map(function (p) { return '<span class="gr-pill">' + (GR_PILL_ICONS[p.icon] || "") + grEsc(t(p.text)) + "</span>"; }).join(pills.length > 1 ? hid(" · ") : "") + "</p>");
    L.push("  </div>", '  <div class="gr-info">');
    var name = t(b.title) ? grEsc(t(b.title)) : c ? grName(c) : "";
    L.push('    <p class="chat-name">' + name + (t(b.grAge) ? ' <span class="gr-age">' + grEsc(t(b.grAge)) + "</span>" : "") + "</p>");
    if (t(b.grOnline) || t(b.sub)) L.push("    <p>" + (t(b.grOnline) ? '<span class="online">' + grEsc(t(b.grOnline)) + "</span>" + (t(b.sub) ? hid(" · ") : "") : "") + (t(b.sub) ? '<span class="ic ic-gr-arrow">&#10148;</span> ' + grEsc(t(b.sub)) : "") + "</p>");
    t(b.grLines).split("\n").forEach(function (l) { if (l.trim()) L.push("    <p>" + grEsc(l.trim()) + "</p>"); });
    L.push("  </div>");
    if (b.grFoot !== false) {
      L.push('  <p class="footer">');
      if (b.grMinus !== false) L.push('    <span class="gr-minus"><span class="ic ic-gr-minus">&#8722;</span></span>');
      // words typed in the bar show white; older fics could change the grey words instead
      L.push('    <span class="msgbar' + (t(b.barText) ? ' typed">' + grEsc(t(b.barText)) + (b.cursor ? CURSOR : "") : '">' + grEsc(t(b.grBarPh) || "Say something...")) + "</span>");
      if (b.grTapBtn !== false) L.push('    <span class="ic ic-gr-flame">&#128293;</span>');
      if (b.grChatBtn !== false) L.push('    <span class="ic ic-gr-chat">&#128172;</span>');
      L.push("  </p>");
    }
    return L.concat(["</div>"]).join("\n");
  }
  // the filters: one per line, with (on) after the one that's switched on
  function grFilters(b) { return t(b.grFilters).split("\n").map(function (l) { var on = /\s*\(on\)\s*$/.test(l); return { on: on, text: l.replace(/\s*\(on\)\s*$/, "").trim() }; }).filter(function (f) { return f.text; }); }
  var GR_NAV = [["gr-star", "&#9733;", "Favourites"], ["gr-mask", "&#127917;", "Right Now"], ["gr-chat", "&#128172;", "Inbox"], ["gr-xtra", "XTRA", "XTRA"]];
  function grTile(m) {
    return '<p class="gr-tile' + (m.grOnline ? " online" : "") + (m.grFav ? " fav" : "") + (m.grNew ? " new" : "") + '">' + grPic(m.grImg, m.grAlt, m.grDesc, m.grLand) +
      hid(" - ") + '<span class="gr-name">' + grEsc(t(m.grName)) + "</span>" + (t(m.grCount) ? hid(" (") + '<span class="gr-count">' + grEsc(t(m.grCount)) + "</span>" + hid(" new messages)") : "") + "</p>";
  }
  function grGridHTML(b) {
    var me = char(b.pov), L = ['<div class="' + grBox(b, "gr-grid") + '">', '  <p class="mob-header">'];
    if (me) L.push("    " + labeled(circle("avatar", me, null), b));
    L.push('    <span class="msgbar"><span class="ic ic-gr-explore">&#128640;</span>Explore</span>');
    if (t(b.grViews)) L.push('    <span class="gr-views"><span class="ic ic-gr-eye">&#128065;</span>' + grEsc(t(b.grViews)) + hid(plural(b.grViews, " view", " views")) + "</span>");
    L.push("  </p>");
    var fs = grFilters(b);
    if (b.grFilterBar !== false) L.push('  <p class="gr-filters"><span class="ic ic-gr-filter">&#9776;</span><span class="ic ic-gr-star">&#9733;</span>' + fs.map(function (f) { return "<span" + (f.on ? ' class="on"' : "") + ">" + grEsc(f.text) + "</span>"; }).join(fs.length > 1 ? hid(", ") : "") + "</p>");
    L.push('  <div class="mob-body">');
    var fy = b.msgs.filter(function (m) { return m.grRow === "foryou"; }), grid = b.msgs.filter(function (m) { return m.grRow !== "foryou"; });
    if (fy.length) {
      if (t(b.grRowTitle)) L.push('    <p class="gr-row-title">' + grEsc(t(b.grRowTitle)) + (t(b.grRowSub) ? " <span>" + grEsc(t(b.grRowSub)) + "</span>" : "") + "</p>");
      L.push('    <div class="gr-foryou">'); fy.forEach(function (m) { L.push("      " + grTile(m)); }); L.push("    </div>");
    }
    if (grid.length) { L.push('    <div class="gr-tiles">'); grid.forEach(function (m) { L.push("      " + grTile(m)); }); L.push("    </div>"); }
    L.push("  </div>");
    if (b.grBoost !== false) L.push('  <p class="gr-boost"><span class="ic ic-gr-boost">&#9889;</span></p>');
    if (b.grNav !== false) L.push('  <p class="nav">' + GR_NAV.map(function (n, k) { return '<span class="ic ic-' + n[0] + (String(k) === String(b.grTab) ? " on" : "") + '">' + n[1] + "</span>"; }).join("") + "</p>");
    return L.concat(["</div>"]).join("\n");
  }
  function grHTML(b) { return b.type === "grprof" ? grProfHTML(b) : b.type === "grgrid" ? grGridHTML(b) : grChatHTML(b); }

  // ---------- Grindr: the boxes ----------

  function grLook(b, P, what) {
    return '<div class="fb-grid"><div>' + field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div><div>" +
      field(P + ".scroll", what, { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div></div>";
  }
  function grChatSettings(b, i) {
    var P = "blocks." + i, h = [];
    h.push("<details" + (b.open ? " open" : "") + ' data-open="' + P + '.open"><summary>Chat settings</summary>');
    h.push('<div class="fb-grid"><div>' + field(P + ".pov", "Whose phone is it?", { type: "select", re: true, options: castOptions() }) + "</div><div>" + field(P + ".meLabel", "Hidden label on their messages", { ph: char(b.pov) ? nameOf(char(b.pov)) : "Me" }) + "</div></div>");
    h.push(grLook(b, P, "Long chats"));
    h.push('<div class="fb-grid"><div>' + field(P + ".title", "Name at the top", { ph: "The other person's name" }) + "</div><div>" + field(P + ".sub", "How far away", { ph: "282 feet away" }) + "</div><div>" +
      field(P + ".online", "Green online dot", { type: "check" }) + "</div></div>");
    h.push('<p class="hint">Grindr is always dark, so there\'s no light or dark choice.</p></details>');
    return h.join("");
  }
  function grProfSettings(b, i) {
    var P = "blocks." + i, h = [];
    if (!b.grPills) b.grPills = [];
    h.push(grLook(b, P, "Long profiles"));
    h.push('<div class="fb-grid"><div>' + field(P + ".from", "Whose profile", { type: "select", re: true, options: castOptions() }) + "</div><div>" + field(P + ".title", "Name shown", { ph: char(b.from) ? nameOf(char(b.from)) : "Luca" }) + "</div><div>" +
      field(P + ".grAge", "Age", { ph: "27" }) + "</div></div>");
    h.push(field(P + ".grTag", "Tag at the top right (after the star)", { ph: "For You 23:59" }));
    if (!b.grPics) b.grPics = [];
    h.push('<h4 class="fb-h">The photos</h4><p class="hint">Photo 1' + (b.grPics.length ? "" : " (add more and they scroll up and down, with page marks on the right)") + ":</p>" +
      field(P + ".grImg", "", { type: "url", ph: "Picture link" }) + field(P + ".grAlt", "", { ph: "Describe the picture (alt text)", wrap: true }) +
      field(P + ".grDesc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) + '<div class="fb-grid">' + (b.grPics.length ? "" : "<div>" + field(P + ".grPortrait", "Tall photo", { type: "check" }) + "</div>") + "<div>" + field(P + ".grLand", "Landscape picture", { type: "check" }) + "</div></div>");
    b.grPics.forEach(function (x, k) {
      var K = P + ".grPics." + k;
      h.push('<p class="hint">Photo ' + (k + 2) + ": " + btn("grpic-del:" + i + ":" + k, "&times;", "Remove") + "</p>" + field(K + ".grImg", "", { type: "url", ph: "Picture link" }) + field(K + ".grAlt", "", { ph: "Describe the picture (alt text)", wrap: true }) +
        field(K + ".grDesc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) + field(K + ".grLand", "Landscape picture", { type: "check" }));
    });
    if (b.grPics.length < 3) h.push(btn("grpic-add:" + i, "+ Photo"));
    h.push('<p class="hint">Pills over the photo:</p>');
    b.grPills.forEach(function (p, k) {
      var K = P + ".grPills." + k;
      h.push('<div class="fb-row">' + field(K + ".icon", "", { type: "select", options: [["flame", "Flame"], ["eye", "Eye"], ["", "No icon"]] }) + field(K + ".text", "", { ph: "Tapped you 1min ago" }) + btn("grpill-del:" + i + ":" + k, "&times;", "Remove") + "</div>");
    });
    h.push(btn("grpill-add:" + i, "+ Pill"));
    h.push('<h4 class="fb-h">The details</h4><div class="fb-grid"><div>' + field(P + ".grOnline", "Online line", { ph: "Online Now" }) + "</div><div>" + field(P + ".sub", "How far away", { ph: "282 feet away" }) + "</div></div>" +
      field(P + ".grLines", "More lines, one per line", { type: "area", rows: 2, ph: "Hockey fan · 5'11\" | 170 lb | Toned" }));
    h.push('<h4 class="fb-h">Footer</h4>' + field(P + ".grFoot", "Footer", { type: "check", re: true }));
    if (b.grFoot !== false) h.push('<div class="fb-grid"><div>' + field(P + ".grMinus", "Minus button", { type: "check" }) + "</div><div>" + field(P + ".barText", "Typed in the bar", { ph: "Leave empty for 'Say something...'" }) + (t(b.barText) ? field(P + ".cursor", "Flashing cursor", { type: "check" }) : "") + "</div><div>" +
      field(P + ".grTapBtn", "Tap button", { type: "check" }) + "</div><div>" + field(P + ".grChatBtn", "Chat button", { type: "check" }) + "</div></div>");
    return h.join("");
  }
  function grGridSettings(b, i) {
    var P = "blocks." + i, h = [];
    h.push(grLook(b, P, "Long grids"));
    h.push('<div class="fb-grid"><div>' + field(P + ".pov", "Whose phone is it? (their picture goes at the top)", { type: "select", options: [["", "Nobody's"]].concat(castOptions()) }) + "</div><div>" + field(P + ".grViews", "Views", { ph: "12" }) + "</div></div>");
    h.push(field(P + ".grFilterBar", "Filters", { type: "check", re: true }));
    if (b.grFilterBar !== false) h.push(field(P + ".grFilters", "Filters, one per line", { type: "area", rows: 2, ph: "Online (on)\nFresh\nAge" }));
    h.push('<div class="fb-grid"><div>' + field(P + ".grRowTitle", "For You row's title", { ph: "For You" }) + "</div><div>" + field(P + ".grRowSub", "After it", { ph: "Refreshes in 23:59" }) + "</div></div>");
    h.push('<div class="fb-grid"><div>' + field(P + ".grBoost", "Boost button", { type: "check" }) + "</div><div>" + field(P + ".grNav", "Buttons along the bottom", { type: "check", re: true }) + "</div>" +
      (b.grNav !== false ? "<div>" + field(P + ".grTab", "Page they're on", { type: "select", options: [["", "None"]].concat(GR_NAV.map(function (n, k) { return [String(k), n[2]]; })) }) + "</div>" : "") + "</div>");
    return h.join("");
  }
  function grRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi;
    return '<li class="fb-msg"><div class="fb-row"><b>' + (m.grRow === "foryou" ? "For You " : "") + "Person " + (mi + 1) + "</b>" + rowTools(bi, mi, m, false) + "</div>" +
      '<div class="fb-grid"><div>' + field(P + ".grName", "Name", { ph: "Luca" }) + "</div><div>" + field(P + ".grRow", "Where", { type: "select", re: true, options: [["", "The grid"], ["foryou", "The For You row"]] }) + "</div><div>" +
      field(P + ".grCount", "Unread messages", { ph: "3" }) + "</div></div>" +
      field(P + ".grImg", "", { type: "url", ph: "Picture link" }) + field(P + ".grAlt", "", { ph: "Describe the picture (alt text)", wrap: true }) + field(P + ".grDesc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) +
      '<div class="fb-grid"><div>' + field(P + ".grOnline", "Online", { type: "check" }) + "</div><div>" + field(P + ".grFav", "Favourite (star)", { type: "check" }) + "</div><div>" +
      field(P + ".grNew", "New (yellow frame)", { type: "check" }) + "</div><div>" + field(P + ".grLand", "Landscape picture", { type: "check" }) + "</div></div></li>";
  }

  // ---------- Messenger ----------

  // a Messenger chat: the header (with the green online dot if ticked), the messages and the message bar
  function fbmAvatar(b, c) {
    var h = c ? circle("avatar", c) : '<span class="avatar colour5">?</span>';
    return b.online ? h.replace(/^<span class="([^"]*)"/, '<span class="$1 online"') : h;
  }
  // who has seen a message: the names typed in its "Seen by" box, from the cast
  // (when two in the cast share a name, the one who's in this chat)
  function fbmSeen(m, b) {
    var here = function (c) { return b && (c.id === b.pov || (b.msgs || []).some(function (x) { return x.from === c.id; })); };
    return t(m.seenBy).split(/\s*,\s*/).map(function (n) { var cs = S.cast.filter(function (c) { return n && nameOf(c) === n; }); return cs.filter(here)[0] || cs[0]; }).filter(Boolean);
  }
  // Messenger's line over a reply: "You replied to Anna", "Anna replied to you", or to themself
  function fbmReplied(b, m, q) {
    var c = char(m.from), mine = q.from === b.pov;
    return m.from === b.pov ? (mine ? "You replied to yourself" : "You replied to " + nameOf(char(q.from))) : mine ? nameOf(c) + " replied to you" : q.from === m.from ? nameOf(c) + " replied to themself" : nameOf(c) + " replied to " + nameOf(char(q.from));
  }
  function fbmHTML(b) {
    var o = others(b), head = b.group ? groupPic(b) : o[0];
    var name = t(b.title) ? esc(t(b.title)) : b.group ? "Group chat" : head ? fbName(head) : "Someone";
    var fbmTwo = twoFaces(b);
    var L = ['<div class="' + containerClass(b, "fbm") + '">',
      '  <p class="mob-header"><span class="back"><span class="ic ic-back">&#8592;</span></span>' + (fbmTwo || labeled(fbmAvatar(b, head), b)) +
      '<span class="chat-name">' + name + (t(b.sub) ? '<span class="hide"> - </span><small>' + esc(t(b.sub)) + "</small>" : "") + "</span>" +
      '<span class="btns"><span class="ic ic-phone">&#128222;</span><span class="ic ic-video">&#127909;</span></span></p>',
      '  <div class="mob-body">'];
    // each run of someone else's messages can sit in a row with their picture (on unless unticked),
    // and a "seen" line with the readers' little pictures goes under the last message they saw
    var body = [], last = "", row = null, pics = b.pics !== false;
    function endRow() { if (row) { body.push('<div class="row">'); body = body.concat(ind(row, 1)); body.push("</div>"); row = null; } }
    b.msgs.forEach(function (m) {
      if (m.from === "sys") { endRow(); body.push('<p class="mob-sys">' + fmt(m.text) + "</p>"); last = ""; return; }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov;
      if (out || last !== m.from) endRow();
      var to = body;
      // (a reply's "Anna replied to Ben" line already says who it is, so the name line is left out; older chats had both, and keep them)
      var q0 = !m.call && (m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo && char(x.from); })[0] || extQuote(m));
      var named = b.group && !(q0 && !t(m.replyLine) && !m.whoOld);
      if (!out && pics) { if (!row) row = [pfpLine(c)].concat(named ? ['<p class="who">' + fbName(c) + "</p>"] : []); to = row; }
      // in a group, a name over each run of messages from someone else
      else if (named && !out && last !== m.from) body.push('<p class="who">' + fbName(c) + "</p>");
      last = m.from;
      var side = out ? "out" : "in", rx = t(m.waReacts) ? '<p class="reacts"><span class="hide">[' + (m.oldReact ? "Reaction" : "Reactions") + ': </span>' + symbols(esc(t(m.waReacts))) + (t(m.waCount) ? ' <span class="count">' + esc(t(m.waCount)) + "</span>" : "") + '<span class="hide">]</span></p>' : "";
      var voice = !m.call && t(m.voice), phs = m.call || voice ? [] : shownPhotos(m), gal = phs.length || !m.call && !voice && realVideo(m), card = !m.call && !voice && hasLink(m), said = !m.call && !voice && t(m.text);
      // above it: a reply's "You replied to Anna" line and the old message, pale, then Edited (all on the reply's side)
      var q = !m.call && (m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo && char(x.from); })[0] || extQuote(m));
      // (a reply to a photo or a video still: the picture itself, small and faded, as on iMessage)
      var qth = q && imsgThumb(q), qin = qth ? '<span class="photo">' + (qth.url ? '<img src="' + esc(qth.url) + '" alt="' + esc(qth.alt) + '">' : '<span class="img-desc">[' + esc(qth.desc) + "]</span>") + "</span>" : q ? esc(quoteOf(q)) : "";
      if (q) to.push('<p class="reply ' + side + '">' + esc(t(m.replyLine) || fbmReplied(b, m, q)) + "</p>", '<p class="quote ' + side + (qth && qth.video ? " video" : "") + '">' + replyHide(q) + qin + '<span class="hide">]</span></p>');
      if (m.edited && !m.call) to.push('<p class="edited ' + side + '">Edited</p>');
      // a voice message: its own bubble, the same as every chat's
      // (with a reaction it's a div, the reaction last inside it)
      if (voice && rx) to.push('<div class="msg ' + side + ' voice">', "  " + hideLabel(nameOf(c)) + voiceSpans(m), "  " + rx, "</div>");
      else if (voice) to.push('<p class="msg ' + side + ' voice">' + hideLabel(nameOf(c)) + voiceSpans(m) + "</p>");
      // the words, then the pictures (a gallery of their own), then a link card; the reaction goes on the last bubble
      if (!voice && (m.call || said || !gal && !card)) {
        to.push('<div class="msg ' + side + '">');
        if (m.call) ind(callBox(m, "fbm", b.group ? nameOf(c) : ""), 1).forEach(function (l) { to.push(l); }); // a call: its box instead of the words
        else to.push('  <p>' + hideLabel(nameOf(c)) + symbols(mailFmt(t(m.text))) + "</p>");
        if (rx && !gal) to.push("  " + rx);
        to.push("</div>");
      }
      if (gal) chatGallery("fbm", "msg " + side + " gallery", hideLabel(nameOf(c)), phs, rx, null, m).forEach(function (l) { to.push(l); });
      if (card) chatLinkCard(m, side, said || gal ? "" : nameOf(c), true).forEach(function (l) { to.push(l); });
      var seen = fbmSeen(m, b);
      if (seen.length) { endRow(); last = ""; body.push('<p class="status"><span class="hide">[Seen by </span>' + seen.map(function (x) { return circle("avatar", x); }).join('<span class="hide">, </span>') + '<span class="hide">]</span></p>'); }
    });
    endRow();
    L = L.concat(ind(body, 2));
    L.push("  </div>");
    if (barOn(b)) L.push('  <p class="footer"><span class="ic ic-camera">&#128247;</span><span class="ic ic-image">&#128444;</span><span class="ic ic-mic">&#127908;</span>' +
      (barTyped(b) ? '<span class="msgbar typed">' + mailFmt(t(b.barText)) + (b.cursor ? CURSOR : "") + "</span>" + sendBtn() : '<span class="msgbar">Aa</span><span class="ic ic-fb-like">&#128077;</span>') + "</p>");
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Instagram DMs ----------

  // the pictures at the top: the other person's, or two overlapping ones for a group (Instagram only shows two).
  // Each one is whoever was picked, or else the next person in the chat.
  function igdmFaces(b) {
    var n = b.group ? 2 : 1, picked = b.faces || [], auto = others(b), f = [];
    for (var i = 0; i < n; i++) {
      var c = char(picked[i]) || auto.filter(function (x) { return f.indexOf(x) < 0 && picked.indexOf(x.id) < 0; })[0];
      if (c && f.indexOf(c) < 0) f.push(c);
    }
    return f;
  }
  // the emojis typed in the Reactions box, one per emoji (an emoji can be more than one character, like ❤️)
  function emojis(v) {
    v = t(v).replace(/\s+/g, "");
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter().segment(v), function (x) { return x.segment; });
    return Array.from(v);
  }
  // reactions on a DM: while everyone used the same emoji, it shows the emoji and up to three faces (then +N);
  // once there's more than one kind, it shows the emojis and how many reacted, with no faces
  function igdmReacts(m, side) {
    var em = emojis(m.waReacts); if (!em.length) return "";
    var kinds = em.filter(function (e, i) { return em.indexOf(e) === i; });
    var who = (m.faces || []).map(char).filter(Boolean), total = t(m.waCount) || (who.length ? String(who.length) : "");
    var inner;
    if (kinds.length === 1 && who.length) {
      var names = who.map(nameOf), list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
      var more = (+total || who.length) - 3;
      inner = kinds[0] + '<span class="hide"> from ' + esc(list) + " </span>" + who.slice(0, 3).map(function (f) { return circle("avatar", f, null); }).join("") + (more > 0 ? "+" + more : "");
    } else inner = esc(kinds.length === 1 ? kinds[0] : em.join("")) + (total ? (m.countPlain ? " " + esc(total) : ' <span class="count">' + esc(total) + "</span>") : "");
    return '<p class="reacts' + (side === "out" ? " out" : "") + '"><span class="hide">[Reactions: </span>' + inner + '<span class="hide">]</span></p>';
  }
  // what a reply shows of the message it answers
  function igdmQuote(q) {
    var s = plain(q.text).trim() || (q.shared ? "Story" : "") || (q.vidMode ? "Video" : "") || ((q.photos || []).some(function (p) { return picUrl(p.url) || t(p.desc); }) ? "Photo" : q.hasPost ? "Post" : q.link ? t(q.link.title) || "Link" : "");
    return s.length > 60 ? s.slice(0, 57).trim() + "..." : s;
  }
  // a post shared into the chat, as a card: its picture, then who posted it and the caption
  // a post or reel shared into the chat, as a card: the share and save buttons, the account with its picture,
  // the picture, then the caption. As the faded quote above a reply, it has no buttons and says what's being replied to.
  // the line above a reply, like "Shane replied to you"
  function igdmReplied(b, m, q) {
    var c = char(m.from), mine = q.from === b.pov, nm = function (x) { return b.group ? igName(x) : nameOf(x); };
    return m.from === b.pov ? (mine ? "You replied to yourself" : "You replied to " + nm(char(q.from))) :
      mine ? nm(c) + " replied to you" : q.from === m.from ? nm(c) + " replied to themself" : nm(c) + " replied to " + nm(char(q.from));
  }
  function igdmPost(m, side, sender, quoted) {
    // a reel is one picture (a still from the video): the skin adds the play button and the reel sign
    var acc = char(m.postBy), u = picUrl(m.postImg || ""), reel = m.postReel;
    var who = acc ? igNameHTML(acc, null) : esc(t(m.postAcc) || "someone");
    var pic = acc ? circle("avatar", acc, null) : '<span class="avatar' + (m.postCol ? " colour" + m.postCol : "") + '">' + esc(t(m.postIni) || (t(m.postAcc) || "s").charAt(0).toUpperCase()) + "</span>";
    var L = [], btns = quoted ? "" : (m.postShare !== false ? '<span class="ic ic-share"></span>' : "") + (m.postSave !== false ? '<span class="ic ic-save"></span>' : "");
    if (btns) L.push('<p class="igdm-post-btns">' + btns + "</p>");
    var sep = m.postNoComma ? "" : ", ";
    L.push('<p class="top">' + labeled(pic, m, false, false) + (quoted ? '<span class="hide">' + sep + '[Replying to a ' + (reel ? "reel" : "post") + ' from </span><span class="who">' + who + '</span><span class="hide">]</span>' :
      '<span class="hide">' + sep + '<em>' + esc(sender) + "</em> shared a " + (reel ? "reel" : "post") + ' from </span><span class="who">' + who + '</span><span class="hide">:</span>') + "</p>");
    var more = reel ? [] : (m.postMore || []).filter(function (x) { return picUrl(x.url) || t(x.desc); });
    // more than one picture: a carousel, the same as a feed post's
    if (more.length) L = L.concat(igPhotos({ photos: [{ url: u, alt: m.postAlt || "", desc: m.postDesc || "", land: !!m.postLand }].concat(more), shape: "" }));
    else if (u) L.push('<p class="photo real"><img ' + (m.postLand && !reel ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(m.postAlt)) + '"></p>');
    else if (t(m.postDesc)) L.push('<p class="photo"><span class="img-desc">[' + esc(t(m.postDesc)) + "]</span></p>");
    if (t(m.postCap)) L.push('<p class="caption"><b>' + who + "</b> " + fmt(m.postCap) + "</p>");
    return ['<div class="post ' + (reel ? "reel " : "") + side + (quoted ? " quoted" : "") + '">'].concat(ind(L, 1), ["</div>"]);
  }
  // a link sent in the chat, as a card: the info and share buttons, the page's picture, its title and the website
  // which one thing a DM message shares, if any
  function igdmKind(m) { return m.link ? "link" : m.hasPost ? (m.postReel ? "reel" : "post") : m.shared ? "story" : ""; }
  // a link card in an iMessage or Twitter/X DM: the page's picture, its title and its website, each on a line.
  // A card on its own has a hidden name line first; one under the person's own words doesn't need it
  function hasLink(m) { var k = m.link; return !!(k && (t(k.title) || t(k.url) || picUrl(k.img || "") || picUrl(k.video || "") || t(k.imgdesc))); }
  // (fbm: Messenger's, with the picture's words in an img-desc, and the title a real link if it has an address)
  // what's on top of a chat link card: the one chosen, or (older saves) whatever is filled in
  function linkTop(k, fbm) {
    if (k.top) return k.top === "words" ? "img" : k.top;
    return !fbm && picUrl(k.video || "") ? "video" : picUrl(k.img || "") || t(k.imgdesc) ? (!fbm && k.vidMode === "still" ? "still" : "img") : "none";
  }
  function chatLinkCard(m, side, name, fbm) {
    var L = [];
    if (name) L.push('<p class="hide"><em>' + esc(name) + ":</em></p>");
    return ['<div class="link-card ' + side + '">'].concat(ind(L.concat(linkCardLines(m.link, fbm, !fbm)), 1), ["</div>"]);
  }
  // a link card's parts, the same in every chat: what's on top, the title (a real link, a fake one, or plain), the site's name, the address
  function linkCardLines(k, fbm, desc) {
    var u = picUrl(k.img || ""), L = [], top = linkTop(k, fbm);
    var href = picUrl(k.href || ""); // the title as a real link: it opens the address
    // its top: a video that plays (like a YouTube link sent in iMessage), a picture, or either one described in words
    var vt = top === "video" ? waVideoTag(k.video || "", t(k.title)) : "";
    if (vt) { L.push(vert('<p class="link-img video">' + vt + "</p>", isVert(k, "video"))); if (t(k.imgdesc)) L.push('<p class="video-desc">[' + esc(t(k.imgdesc)) + "]</p>"); }
    else if (top === "still" && u) L.push('<p class="link-img video"><img src="' + esc(u) + '" alt="' + esc(t(k.alt)) + '"></p>');
    else if (top === "still" && t(k.imgdesc)) L.push('<p class="link-img video"><span class="img-desc">[' + esc(t(k.imgdesc).replace(/^\[([\s\S]*)\]$/, "$1")) + "]</span></p>");
    else if (top === "img" && u) L.push('<p class="link-img"><img src="' + esc(u) + '" alt="' + esc(t(k.alt)) + '"></p>');
    // a picture described in words: the same fake picture as everywhere else (older iMessage saves wrote plain words, and keep them)
    else if (top === "img" && t(k.imgdesc)) L.push(fbm || !k.oldText ? '<p class="link-img"><span class="img-desc">[' + esc(fbm ? t(k.imgdesc) : t(k.imgdesc).replace(/^\[([\s\S]*)\]$/, "$1")) + "]</span></p>" : '<p class="link-img text">[' + esc(t(k.imgdesc).replace(/^\[([\s\S]*)\]$/, "$1")) + "]</p>");
    if (t(k.title)) L.push('<p class="link-title">' + (href ? '<a href="' + esc(href) + '">' + esc(t(k.title)) + "</a>" : k.fake ? '<span class="fake-link">' + esc(t(k.title)) + "</span>" : esc(t(k.title))) + "</p>");
    if (desc && t(k.desc)) L.push('<p class="link-desc">' + esc(t(k.desc)) + "</p>");
    if (t(k.url)) L.push('<p class="link-url">' + esc(t(k.url).replace(/^https?:\/\//, "").replace(/\/.*$/, "")) + "</p>");
    return L;
  }
  function chatLinkBack(d, list) {
    var ks = list || kids(d), name = "", k = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" };
    if (is(ks[0], "p.hide")) { var em = ks.shift().querySelector("em"); if (!em) no(); name = em.textContent.replace(/:$/, ""); }
    if (is(ks[0], "p.link-img.video") && ks[0].querySelector(":scope > img, :scope > span.img-desc")) { // a still with a play button: a picture, or described in words
      var st = ks.shift(), si = kids(st); if (si.length !== 1) no(); k.vidMode = "still"; k.top = "still";
      if (is(si[0], "img")) { k.img = si[0].getAttribute("src"); k.alt = si[0].getAttribute("alt") || ""; } else k.imgdesc = words(si[0]).replace(/^\[|\]$/g, "");
    } else if (is(ks[0], "p.link-img.video")) { var vo = {}; dcVideoBack(ks.shift(), vo, "video", "vt"); k.video = vo.video; k.vVert = vo.vVert; k.top = "video"; if (is(ks[0], "p.video-desc")) k.imgdesc = words(ks.shift()).replace(/^\[|\]$/g, ""); }
    else if (is(ks[0], "p.link-img.text")) { k.imgdesc = words(ks.shift()).replace(/^\[|\]$/g, ""); k.oldText = true; }
    else if (is(ks[0], "p.link-img") && is(kids(ks[0])[0], "span.img-desc")) k.imgdesc = words(ks.shift()).replace(/^\[|\]$/g, "");
    else if (is(ks[0], "p.link-img")) { var im = ks.shift().querySelector("img"); if (!im) no(); k.img = im.getAttribute("src"); k.alt = im.getAttribute("alt") || ""; }
    if (is(ks[0], "p.link-title")) { var tl = ks.shift(), ta = tl.querySelector(":scope > a"), tf = tl.querySelector(":scope > span.fake-link");
      if (ta) { k.href = ta.getAttribute("href") || ""; if (tl.children.length !== 1) no(); } else if (tf) { k.fake = true; if (tl.childNodes.length !== 1) no(); } k.title = tl.textContent; }
    if (is(ks[0], "p.link-desc")) k.desc = ks.shift().textContent;
    if (is(ks[0], "p.link-url")) k.url = ks.shift().textContent;
    if (ks.length) no();
    return { name: name, link: k };
  }
  // what a reply quotes: the words, or what was sent, cut short when it's long
  // a reply to a message that isn't in the chat (from before it starts): who sent it and its words, quoted like any other
  function extQuote(m) { return m.replyTo === "ext" && char(m.qWho) && t(m.qText) ? { id: "ext", from: m.qWho, text: m.qText, photos: [], voice: "", call: "", vidMode: "", link: null } : null; }
  // what kind of message it is, when it isn't words: for the Replying-to list and the quote
  function msgKindWord(q) { return q.call ? "call" : t(q.voice) ? "voice message" : q.vidMode ? "video" : q.photos.length ? "photo" : hasLink(q) ? "link" : q.shared ? "story" : q.hasPost ? "post" : ""; }
  // an iMessage reply's quote: a small faded copy of the first picture (or its words), with a play button for a video still, or else the words
  function imsgThumb(q) {
    var p = !q.vidMode || q.vidMode === "still" ? q.photos.filter(function (x) { return picUrl(x.url) || t(x.desc); })[0] : null;
    return p ? { url: picUrl(p.url), alt: t(p.alt), desc: picUrl(p.url) ? "" : t(p.desc), video: q.vidMode === "still", land: !!p.land } : null;
  }
  // the hidden words that start a quote, the same in every chat: "[Replying to Name: " (older work said "[Replying to: ", and keeps it)
  function replyHide(q, old, name) { return '<span class="hide">[Replying to' + (old ? "" : " " + esc(name || nameOf(char(q.from)))) + ": </span>"; }
  // reading them back: the name, or "" for the older words with none (anything else isn't a quote the builder made)
  function replyHideBack(p) { var h = p.querySelector(":scope > span.hide"), hm = h && h.textContent.match(/^\[Replying to(?: (.+))?: $/); if (!hm) no(); return hm[1] || ""; }
  function imsgQuote(q, side, old) {
    var th = imsgThumb(q);
    var inner = !th ? esc(quoteOf(q)) : '<span class="photo">' + (th.url ? '<img src="' + esc(th.url) + '" alt="' + esc(th.alt) + '">' : '<span class="img-desc">[' + esc(th.desc) + "]</span>") + "</span>";
    return '<p class="quote ' + side + (th && th.video ? " video" : "") + '">' + replyHide(q, old) + inner + '<span class="hide">]</span></p>';
  }
  // what a quote is matched by when read back: the picture, or the words
  function imsgQuoteKey(q) { var th = imsgThumb(q); return th ? "pic:" + (th.url || "[" + th.desc + "]") + (th.video ? ":v" : "") : quoteOf(q); }
  function quoteOf(q) {
    var kw = msgKindWord(q);
    var qt = plain(q.text).trim() || (kw === "photo" ? "Photo" : kw === "video" ? "Video" : kw === "voice message" ? "Voice message" : kw === "link" ? t(q.link.title) || t(q.link.url) : kw === "call" ? "Call" : "");
    return qt.length > 60 ? qt.slice(0, 57).trim() + "..." : qt;
  }
  function igdmLink(m, side, name) {
    var k = m.link, L = [];
    var btns = (m.linkInfo !== false ? '<span class="ic ic-info"></span>' : "") + (m.linkShare !== false ? '<span class="ic ic-share"></span>' : "");
    if (btns) L.push('<p class="igdm-post-btns">' + btns + "</p>");
    // older work had the hidden name inside the title (and once a picture in words as plain words), and the title always there: it keeps them
    if (k.oldLabel) {
      var u = picUrl(k.img || "");
      if (u) L.push('<p class="link-img"><img src="' + esc(u) + '" alt="' + esc(t(k.alt)) + '"></p>');
      else if (t(k.imgdesc)) L.push(k.oldText ? '<p class="link-img text">[' + esc(t(k.imgdesc)) + "]</p>" : '<p class="link-img"><span class="img-desc">[' + esc(t(k.imgdesc)) + "]</span></p>");
      L.push('<p class="link-title">' + (name ? hideLabel(name) : "") + esc(t(k.title)) + "</p>");
      L.push('<p class="link-url">' + esc(t(k.url).replace(/^https?:\/\//, "").replace(/\/.*$/, "")) + "</p>");
    } else {
      if (name) L.push('<p class="hide"><em>' + esc(name) + ":</em></p>");
      L = L.concat(linkCardLines(k, false, false));
    }
    return ['<div class="link-card ' + side + '">'].concat(ind(L, 1), ["</div>"]);
  }
  function igdmHTML(b) {
    var o = others(b), head = "";
    if (b.app) head += '<span class="back"><span class="ic ic-back">&#8592;</span></span><span class="hide"> </span>';
    var pic = false;
    if (b.headPic !== false && b.group && b.gpHead) { head += labeled(circle("avatar", groupPic(b), null), b); pic = true; } // a group with its own picture: one circle in place of the two faces
    else if (b.headPic !== false) {
      var f = igdmFaces(b); pic = f.length > 0;
      if (f.length === 2) head += labeled('<span class="avatars">' + circle("avatar", f[0], null) + circle("avatar", f[1], null) + "</span>", b, true);
      else if (f.length) head += labeled(circle("avatar", f[0], null), b);
    }
    // a long name in a chat between two is cut short with "…" to fit on one line at phone width (AO3 won't let the skin do it)
    var full = Array.from(t(b.title) || (b.group ? "Group chat" : o[0] ? igName(o[0]) : "Someone"));
    var room = (b.app ? (pic ? 18 : 25) : pic ? 28 : 34) + (b.tick ? 0 : 2);
    // the name, with its tick or (in a group) the little arrow, all in one chat-name span
    var nameHTML = !b.group && full.length > room ? esc(full.slice(0, room - 1).join("") + "…") : t(b.title) ? esc(t(b.title)) : b.group ? "Group chat" : o[0] ? igNameHTML(o[0], null) : "Someone";
    if (b.tick && !b.group) nameHTML += TICK;
    if (b.group && b.chev !== false) nameHTML += '<span class="igdm-drop"></span>'; // the little > after a group's name, drawn by the skin
    head += '<span class="chat-name">' + nameHTML + "</span>";
    var L = ['<div class="' + containerClass(b, "igdm") + '">'].concat(chatWall(b) ? [chatWall(b)] : []).concat([
      '  <p class="mob-header">' + head + '<span class="hide"> - </span>' + (t(b.sub) ? "<span>" + esc(t(b.sub)) + "</span>" : "") +
        (b.app ? '<span class="hide"> </span><span class="btns"><span class="ic ic-phone">&#128222;</span><span class="hide"> </span><span class="ic ic-video">&#127909;</span></span>' : "") + "</p>",
      '  <div class="mob-body">']);
    // in a group, each run of messages from one person goes in a row: their picture, their name, then the messages.
    // The name is just above the first one, so only the ones after it need the hidden name.
    var body = [], row = null;
    function close() { if (row) body = body.concat(['<div class="row">'], ind(row.lines, 1), ["</div>"]); row = null; }
    // names in a group are usernames, and in a chat between two they're the names typed in the cast
    function nm(x) { return b.group ? igName(x) : nameOf(x); }
    b.msgs.forEach(function (m) {
      if (m.from === "sys") { close(); body.push('<p class="mob-sys">' + fmt(m.text) + "</p>"); return; }
      if (m.from === "typing") {
        // typing dots: a message from whoever is typing, so in a group they go in that person's row
        var tc = typer(b, m); if (!tc) return;
        var tOut = tc.id === b.pov, tg = b.group && !tOut;
        if (!tg || (row && row.from !== tc.id)) close();
        if (tg && !row) row = { from: tc.id, first: true, lines: (b.pics !== false ? [circle("avatar", tc, null).replace(/^<span/, "<p").replace(/<\/span>$/, "</p>")] : []).concat(['<p class="who">' + igNameHTML(tc, null) + '<span class="hide">:</span></p>']) };
        if (tg) row.first = false;
        (tg ? row.lines : body).push('<p class="msg ' + (tOut ? "out" : "in") + ' typing-indicator' + animCls(m.anim, m.animCol) + '"><span class="hide">' + typingHide(tc, true) + "</span><span></span><span></span><span></span></p>");
        return;
      }
      var c = char(m.from); if (!c) return;
      var out = m.from === b.pov, grouped = b.group && !out, side = out ? "out" : "in";
      var q = m.replyTo && b.msgs.filter(function (x) { return x.id === m.replyTo && char(x.from); })[0] || extQuote(m);
      if (!grouped || (row && row.from !== m.from)) close();
      if (grouped && !row) {
        // the picture is a p of its own, so AO3 doesn't wrap it in one
        row = { from: m.from, first: true, lines: b.pics !== false ? [circle("avatar", c, null).replace(/^<span/, "<p").replace(/<\/span>$/, "</p>")] : [] };
        // a reply's "replied to" line takes the place of the name line
        if (!q) row.lines.push('<p class="who">' + igNameHTML(c, null) + '<span class="hide">:</span></p>');
      }
      var to = grouped ? row.lines : body;
      if (q && q.hasPost) {
        // a reply to a shared post: "You replied" or "Shane replied", then the card itself, faded
        to.push('<p class="reply ' + side + '">' + (out ? "You" : esc(nm(c))) + " replied" + (grouped && row.first ? '<span class="hide">:</span>' : "") + "</p>");
        igdmPost(q, side, "", true).forEach(function (l) { to.push(l); });
      } else if (q) {
        var mine = q.from === b.pov, said = t(m.replyLine) || igdmReplied(b, m, q), th = !m.qPlain && imsgThumb(q);
        // a reply to a photo or video: the picture itself, small and faded (a still gets a play button), as on iMessage
        var qin = th ? '<span class="photo">' + (th.url ? '<img src="' + esc(th.url) + '" alt="' + esc(th.alt) + '">' : '<span class="img-desc">[' + esc(th.desc) + "]</span>") + "</span>" : esc(q.id === "ext" ? t(q.text) : igdmQuote(q));
        to.push('<p class="reply ' + side + '">' + esc(said) + (grouped && row.first ? '<span class="hide">:</span>' : "") + "</p>",
          '<p class="quote ' + side + (mine ? " me" : "") + (th && th.video ? " video" : "") + '">' + replyHide(q, m.qOld, b.group ? igName(char(q.from)) : "") + qin + '<span class="hide">]</span></p>'); // a group's "replied to" line uses the handle, and so do the hidden words
      }
      // the hidden name: not on the first message under a name in a group, as the name is just above it
      function labelName() { var l = grouped ? (row.first ? "" : igName(c)) : nameOf(c); if (grouped) row.first = false; return l; }
      function label() { var l = labelName(); return l ? hideLabel(l) : ""; }
      // the bubbles: photos, then a shared post card, then the words. Reactions go on the last one.
      var parts = [];
      var pics = shownPhotos(m);
      if (m.call) parts.push(["call"]); // a call: a box of its own, instead of everything else
      else {
      if (pics.length || realVideo(m)) parts.push(["gallery"]);
      if (m.hasPost) parts.push(["post"]);
      if (m.link) parts.push(["link"]);
      // a shared story: the story in an outlined box, then the words sent with it (work saved before had only the box, in the text)
      var story = m.shared ? (m.storyText === undefined ? m.text : m.storyText) : "", said = m.shared && m.storyText === undefined ? "" : m.text;
      if (t(story)) parts.push(["igdm-shared" + (out ? (m.sharedMeOld ? " me" : " out") : ""), fmt(story)]); // the POV character's story box goes on the right (older HTML said "me", and keeps it)
      if (t(said)) parts.push(["msg " + side, fmt(editedWords(m, said))]);
      if (t(m.voice)) parts.push(["msg " + side + " voice", voiceSpans(m)]);
      }
      // the reactions pill is a line of its own, straight after the last bubble (or card)
      var rx = igdmReacts(m, side), last = -1;
      parts.forEach(function (x, i) { if (x[0].indexOf("igdm-shared") < 0) last = i; });
      parts.forEach(function (x, i) {
        if (x[0] === "call") { label(); to.push('<div class="msg ' + side + '">'); ind(callBox(m, "igdm", b.group ? igName(c) : ""), 1).forEach(function (l) { to.push(l); }); to.push("</div>"); }
        else if (x[0] === "link") igdmLink(m, side, labelName()).forEach(function (l) { to.push(l); });
        else if (x[0] === "gallery") chatGallery("igdm", "msg " + side + " gallery", label(), pics, "", null, m).forEach(function (l) { to.push(l); });
        else if (x[0] === "post") { label(); igdmPost(m, side, grouped ? igName(c) : nameOf(c)).forEach(function (l) { to.push(l); }); }
        else if (x[0] === "msg " + side && m.edited) to.push('<p class="edited ' + side + '">Edited</p>', '<p class="' + x[0] + '">' + label() + x[1] + "</p>");
        else to.push('<p class="' + x[0] + '">' + label() + x[1] + "</p>");
        if (i === last && rx) to.push(rx);
      });
      if (t(m.status)) to.push('<p class="status">' + esc(t(m.status)) + "</p>");
    });
    close();
    L = L.concat(ind(body, 2));
    L.push("  </div>");
    if (barOn(b)) L.push('  <p class="footer"><span class="igdm-cam ic ic-camera">&#128247;</span><span class="hide"> </span><span class="msgbar' + (barTyped(b) ? " typed\">" + fmt(b.barText) + (b.cursor ? CURSOR : "") +
      '<span class="hide"> </span>' + (b.barMic ? '<span class="ic ic-mic">&#127908;</span>' : sendBtn()) : '">Message...<span class="hide"> </span><span class="ic ic-mic">&#127908;</span>') + "</span></p>");
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Twitter/X posts ----------

  var POLL_SIZES = [0, 10, 20, 25, 30, 33, 40, 50, 60, 67, 70, 75, 80, 90, 100, 5]; // (5 last: a tie between two sizes goes to the one that comes first here)
  function twText(text) {
    // hashtags and @mentions go blue, and a new line in the box is a new line in the tweet
    return fmt(t(text)).replace(/(^|[\s(])([#@][A-Za-z0-9_]+)/g, '$1<span class="fake-link">$2</span>').replace(/\n/g, "<br>");
  }
  // the fan account mask: ticked by hand, or (for work saved before the tick box) when the line says Fan account
  function fanMask(m) { return m.fanMask === undefined ? /^fan account$/i.test(t(m.fan)) : !!m.fanMask; }
  // the poll's options, one per line, with a percentage at the end once there are results
  function pollOpts(m) {
    return t(m.poll).split(/\n/).map(t).filter(Boolean).map(function (line) {
      var p = line.match(/^(.*?)\s+(\d{1,3}(?:\.\d+)?)\s*%$/);
      return p ? { text: p[1], pct: +p[2] } : { text: line, pct: null };
    });
  }
  // the reader-picks poll: for each option they might pick, the percentages they then see
  // (m.pollPick[i][j] is option j's percentage once option i is picked; empty uses the poll's own)
  function pickPcts(m, opts, i) {
    var row = (m.pollPick || [])[i] || [];
    return opts.map(function (o, j) { var v = t(row[j]).replace(/%$/, ""); return /^\d{1,3}(\.\d+)?$/.test(v) ? +v : o.pct || 0; });
  }
  // a Tumblr poll: the bar is tb-bar, and the vote shows the voter's picture after it (set while a Tumblr post is written or read)
  // (Twitter/X got its 5% bar later: a poll read from older HTML that didn't use it keeps the sizes it had)
  var pollTb = null, pollNo5 = false, pollBarOld = false;
  function pollSize(pct, no5) { return POLL_SIZES.reduce(function (a, b) { return no5 && b === 5 ? a : Math.abs(b - pct) < Math.abs(a - pct) ? b : a; }); }
  function pollResults(opts, pcts, tap, vote, tick) {
    var top = Math.max.apply(null, pcts), won = false;
    return opts.map(function (o, i) {
      var pct = pcts[i], size = pollSize(pct, !pollTb && pollNo5);
      var win = !tap && !won && pct === top; if (win) won = true;
      var on = (tap || tick) && i === vote;
      if (pollTb) return '<p class="opt results' + (win ? " win" : "") + " p" + size + '">' + (pollBarOld ? '<span class="tb-bar">' + esc(o.text) + "</span>" : esc(o.text)) + '<span class="hide"> - </span>' + (on && pollTb.who ? circle("voted", pollTb.who, null) : "") + '<span class="pct">' + pct + "%</span></p>";
      var voted = on ? '<span class="hide"> - voted </span><span class="voted">&#10003;</span>' : "";
      return '<p class="opt results' + (win ? " win" : "") + " p" + size + '"><span class="tw-bar">' + esc(o.text) + voted + '</span><span class="hide"> - </span><span class="pct">' + pct + "%</span></p>";
    });
  }
  function pollKind(m) {
    if (!m.pollKind) m.pollKind = m.pollTap ? "tap" : pollOpts(m).some(function (o) { return o.pct !== null; }) ? "results" : "open";
    return m.pollKind;
  }
  function twPoll(m) { pollNo5 = !!m.pollNo5; pollBarOld = !!m.pollBarOld; try { return twPoll0(m); } finally { pollNo5 = false; pollBarOld = false; } }
  function twPoll0(m) {
    var opts = pollOpts(m);
    if (!opts.length) return [];
    var kind = pollKind(m), done = kind !== "open", tap = kind === "tap";
    var res = pollResults(opts, opts.map(function (o) { return o.pct || 0; }), tap, +(m.pollVote || 0));
    if (kind === "results" && m.pollShowVote) res = pollResults(opts, opts.map(function (o) { return o.pct || 0; }), false, +(m.pollVoted || 0), true);
    var info = t(m.pollinfo);
    if (!done) return opts.map(function (o) { return '<p class="opt">' + esc(o.text) + "</p>"; }).concat(info ? ['<p class="pollinfo">' + esc(info) + "</p>"] : []);
    if (!tap) return res.concat(info ? ['<p class="pollinfo">' + esc(info) + "</p>"] : []);
    // the line once tapped: the votes go up by one, unless it was typed
    var after = t(m.pollAfter) ? ['<p class="pollinfo">' + esc(t(m.pollAfter)) + "</p>"] : info ? ['<p class="pollinfo">' + esc(info.replace(/\d[\d,]*/, bumpCount)) + "</p>"] : [];
    if (m.pollVote === "pick") {
      // the reader picks: each option opens its own copy of the results, with the tick on it
      var L = ['<div class="poll">'];
      opts.forEach(function (o, i) {
        L.push('<details class="pick">', '  <summary class="opt">' + esc(o.text) + "</summary>", '  <div class="poll-results">');
        var own = t((m.pollPickInfo || [])[i]);
        L = L.concat(ind(pollResults(opts, pickPcts(m, opts, i), true, i).concat(own ? ['<p class="pollinfo">' + esc(own) + "</p>"] : after), 2));
        L.push("  </div>", "</details>");
      });
      return L.concat(info ? ['<p class="pollinfo">' + esc(info) + "</p>"] : []).concat(["</div>"]);
    }
    // tappable: the open poll first, and tapping it shows the results with one more vote
    return ['<details class="vote">', "<summary>"].concat(opts.map(function (o) { return '  <span class="opt">' + esc(o.text) + "</span>"; }))
      .concat(info ? ['  <span class="pollinfo">' + esc(info) + "</span>"] : []).concat(["</summary>"]).concat(ind(res, 1))
      .concat(ind(after, 1)).concat(["</details>"]);
  }
  // a tweet's video as a still: its picture with a play button over it, in every era
  function twStill(m) {
    var u = picUrl(m.vPic);
    return u ? ['<p class="photos video"><img ' + (m.vLand ? 'class="landscape" ' : "") + 'src="' + esc(u) + '" alt="' + esc(t(m.vAlt)) + '"></p>'] : [];
  }
  function twMedia(m, video, pics) {
    if (video && m.vidMode === "still") return twStill(m);
    var v = video ? picUrl(m.vUrl) : "";
    if (v) return vertL(['<div class="photos video">', "  <p>" + frameOrVideo(v, t(m.vTitle) || "Video") + "</p>"].concat(
      t(m.vDesc) ? ['  <p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>"] : [], ["</div>"]), isVert(m, "vUrl")); // the video in its own p, so AO3 keeps it where it is
    var ph = pics ? (m.photos || []).filter(function (p) { return picUrl(p.url) || t(p.desc); }).slice(0, 4) : [];
    if (!ph.length) return [];
    function img(p) { return '<img ' + (p.land ? 'class="landscape" ' : "") + 'src="' + esc(picUrl(p.url)) + '" alt="' + esc(p.alt) + '">'; }
    if (ph.length === 1) return ['<p class="photos">' + (picUrl(ph[0].url) ? img(ph[0]) : '<span class="img-desc">[' + esc(t(ph[0].desc)) + "]</span>") + "</p>"];
    return ['<p class="photos ' + ["two", "three", "four"][ph.length - 2] + '">'].concat(ph.map(function (p) {
      return '  <span class="photo">' + (picUrl(p.url) ? img(p) : '<span class="img-desc">[' + esc(t(p.desc)) + "]</span>") + "</span>";
    })).concat(["</p>"]);
  }
  // the row of buttons: replies, reposts, likes, views, bookmark and share
  function twStats(b, m) {
    var old = b.era === "tw2020";
    // each button's kind word, the same in every app
    var TW_KINDS = { reply: "comments", repost: "reposts", like: "likes", views: "views", bookmark: "bookmarks", share: "shares" };
    function stat(cls, icon, code, n, one, many) {
      return '  <p class="stat ' + TW_KINDS[icon] + cls + '"><span class="ic ic-tw-' + icon + '">&#' + code + ";</span>" +
        (t(n) ? " " + esc(t(n)) + '<span class="hide"> ' + plural(n, one, many) + "</span>" : { repost: hid(" Repost"), bookmark: hid(" Bookmark"), share: hid(" Share") }[icon] || "") + "</p>";
    }
    var L = ['<div class="stats">', stat("", "reply", 9993, m.replies, "reply", "replies")];
    if (m.locked || m.noRepost) L.push(stat(" locked", "repost", 8644, ""));
    else L.push(stat(m.reposted ? " reposted" : "", "repost", 8644, m.reposts, old ? "retweet" : "repost", old ? "retweets" : "reposts"));
    // a like readers can click goes up by one, and turns red
    if (m.likeClick) L.push('  <details class="stat likes tog"' + (m.liked ? " open" : "") + '><summary><span class="ic ic-tw-like">&#9825;</span><span class="off">' +
      (t(m.likes) ? " " + esc(t(m.likes)) : "") + '</span><span class="hide"> likes (</span><span class="on"> ' + esc(bumpCount(m.likes)) + '</span><span class="hide"> once liked)</span></summary></details>');
    else L.push(stat(m.liked ? " liked" : "", "like", 9825, m.likes, "like", "likes"));
    if (!old && t(m.views) !== "-") L.push(stat("", "views", 128202, m.views, "view", "views"));
    // a bookmark readers can click turns blue
    if (!old && m.saveClick) L.push('  <details class="stat bookmarks right tog"' + (m.saved ? " open" : "") + '><summary><span class="ic ic-tw-bookmark">&#128278;</span><span class="hide"> Bookmark</span></summary></details>');
    else if (!old) L.push(stat(" right" + (m.saved ? " saved" : ""), "bookmark", 128278, ""));
    L.push(stat(" right", "share", 8679, ""));
    return L.concat(["</div>"]);
  }
  // one tweet: kind is "feed" (on its own), "main" (top of a thread) or "reply"
  // the extras ticked on a tweet: [tick box, label]. Older tweets with no tick saved go by what's filled in
  var TW_ADDS = [["hasPoll", "Poll"], ["hasPics", "Pictures"], ["hasVideo", "Video"], ["hasLink", "Link card"], ["hasQuote", "Quote tweet"], ["hasNote", "Community note"]];
  function has(m, k) {
    if (m[k] !== undefined) return !!m[k];
    if (k === "hasPoll") return !!t(m.poll);
    if (k === "hasQuote") return !!(t(m.qText) || t(m.qName));
    if (k === "hasNote") return !!t(m.note);
    if (k === "hasPics") return (m.photos || []).length > 0;
    if (k === "hasLink") return twHasLink(m);
    return !!t(m.vUrl) || m.vidMode === "still" && !!t(m.vPic);
  }
  // a link card in a tweet: the page's picture (or a [description] of it), its title, a line about it and its website.
  // The address can go at the end of the words too, as a fake link, the way the app shows it
  function twHasLink(m) { var k = m.link; return !!(k && (t(k.url) || t(k.title) || picUrl(k.img || "") || t(k.imgdesc))); }
  function twLinkCard(m) {
    var k = m.link, u = picUrl(k.img || ""), L = [];
    if (u) L.push('<p class="link-img"><img src="' + esc(u) + '" alt="' + esc(t(k.alt)) + '"></p>');
    else if (t(k.imgdesc)) L.push('<p class="link-img"><span class="img-desc">[' + esc(t(k.imgdesc)) + "]</span></p>");
    if (t(k.title)) L.push('<p class="link-title">' + esc(t(k.title)) + "</p>");
    if (t(k.desc)) L.push('<p class="link-desc">' + esc(t(k.desc)) + "</p>");
    if (t(k.url)) L.push('<p class="link-url">' + esc(siteOf(k.url)) + "</p>");
    return ['<div class="link-card">'].concat(ind(L, 1), ["</div>"]);
  }
  function siteOf(v) { return t(v).replace(/^https?:\/\//, "").replace(/\/.*$/, ""); }
  // the tweet's words, with the link's address at the end when it's shown there
  function twWords(m, link) {
    var w = t(m.text), k = m.link;
    if (link && k && k.showUrl !== false && t(k.url)) w += (w ? " " : "") + "<<" + t(k.url) + ">>";
    return w;
  }
  // read a tweet's link card back, and take the address off the end of its words if it's there
  function twLinkBack(card, m) {
    var k = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" };
    kids(card).forEach(function (x) {
      if (is(x, "p.link-img")) {
        var im = x.querySelector(":scope > img"), d = x.querySelector(":scope > span.img-desc");
        if (im) { k.img = im.getAttribute("src"); k.alt = im.getAttribute("alt") || ""; } else if (d) k.imgdesc = words(d).replace(/^\[|\]$/g, ""); else no();
      } else if (is(x, "p.link-title")) k.title = x.textContent;
      else if (is(x, "p.link-desc")) k.desc = x.textContent;
      else if (is(x, "p.link-url")) k.url = x.textContent;
      else no();
    });
    var tail = (m.text || "").match(/(?:^|\s)<<([^<>]+)>>$/);
    if (tail && k.url && siteOf(tail[1]) === k.url) { k.url = tail[1]; k.showUrl = true; m.text = m.text.slice(0, m.text.length - tail[0].length).replace(/\s+$/, ""); }
    m.hasLink = true; m.link = k;
  }
  function twLinkFields(P, m) {
    if (!m.link) m.link = { url: "", showUrl: true, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" };
    return '<div class="fb-acct"><p class="hint">Link card:' + help(P + ".link.url") + "</p>" +
      field(P + ".link.url", "", { ph: "The address, like nhl.com/news/big-trade" }) + field(P + ".link.showUrl", "Put the address at the end of the words too", { type: "check" }) +
      field(P + ".link.title", "", { ph: "The page's title" }) + field(P + ".link.desc", "", { ph: "A line about the page (optional)" }) +
      field(P + ".link.img", "", { type: "url", ph: "The page's picture: https://..." }) + field(P + ".link.alt", "", { ph: "Describe the picture" }) +
      field(P + ".link.imgdesc", "", { ph: "No picture? Describe it here instead" }) + "</div>";
  }
  function tweetHTML(b, m, kind) {
    var c = char(m.from); if (!c) return [];
    var a = accOf(c, m.acc, "tw"), L = [];
    if (kind === "reply") {
      // replying to someone further up the thread: by default, whoever posted the tweet just above
      var i = b.msgs.indexOf(m), above = b.msgs.slice(0, i).filter(function (x) { return char(x.from); });
      var to = above.filter(function (x) { return x.from === m.replyTo; }).pop() || above[above.length - 1], qc = to && char(to.from);
      if (qc) L.push('<p class="reply">Replying to <span class="fake-link">@' + esc(twHandle(qc, accOf(qc, to.acc, "tw"))) + "</span></p>");
    }
    // (a padlock or grey line the profile draws for this account isn't written a second time)
    var pd = m.locked || t(m.fan) ? twDraws(c, a, m, kind) : {};
    // a typed name sits in its own span, so a long one ends in "..."
    L.push('<p class="top">' + labeled(circle("avatar", c, a), m, false, false) + '<span class="hide"> </span><span class="who">' + (isProfile(c) ? twNameHTML(c, a) : m.nameSpan ? "<span>" + esc(nameOf(c)) + "</span>" : esc(nameOf(c))) +
      (m.verified ? ' <span class="tick ic ic-verified">&#10004;</span>' : "") + '</span> <span class="tw-handle">' + twHandleHTML(c, a) + "</span>" +
      (m.locked && !pd.lock ? ' <span class="lock ic ic-tw-lock">&#128274;</span>' : "") + (t(m.time) ? ' <span class="time">· ' + esc(t(m.time)) + "</span>" : "") +
      (t(m.fan) && !pd.label ? ' <span class="' + (m.fanOld ? "tw-account-label" : "label") + '">' + (fanMask(m) ? '<span class="ic ic-tw-fan">&#127917;</span> ' : "") + esc(t(m.fan)) + "</span>" : "") + (m.noLabel ? "" : profLabel(c, a)) + "</p>");
    if (t(m.label)) L.push('<p class="tw-label">' + esc(t(m.label)) + "</p>");
    var lk = has(m, "hasLink") && twHasLink(m), tx = twWords(m, lk);
    if (tx) L.push((kind === "reply" ? "<p>" : '<p class="text">') + twText(tx) + "</p>");
    if (has(m, "hasPoll")) L = L.concat(twPoll(m));
    if (has(m, "hasVideo") || has(m, "hasPics")) L = L.concat(twMedia(m, has(m, "hasVideo"), has(m, "hasPics")));
    if (m.warn && has(m, "hasPics")) L.push('<p class="tw-warn"><b>Content warning: Sensitive content</b><br>The Tweet author flagged this Tweet as showing sensitive content.</p>');
    if (lk) L = L.concat(twLinkCard(m));
    if (has(m, "hasQuote") && (t(m.qText) || t(m.qName))) L.push('<p class="quote"><b>' + esc(t(m.qName)) + "</b>" + (noAt(m.qHandle) ? ' <span class="tw-handle">@' + esc(noAt(m.qHandle)) + "</span>" : "") + "<br>" + fmt(m.qText) + "</p>");
    if (has(m, "hasNote") && t(m.note)) L.push('<p class="tw-note">' + fmt(t(m.note)) + twNoteLink(m) + "</p>");
    if (t(m.date)) L.push('<p class="tw-date">' + esc(t(m.date)) + "</p>");
    L = L.concat(twStats(b, m));
    var open = kind === "feed" && !b.app ? '<div class="mob tw post' + themeCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">' : kind === "reply" ? '<div class="mob tw-reply post">' : '<div class="mob tw post">';
    return [open].concat(ind(L, 1)).concat(["</div>"]);
  }
  function twFeedHTML(b) {
    var tweets = b.msgs.map(function (m) { return tweetHTML(b, m, "feed").join("\n"); }).filter(Boolean);
    if (b.type === "twone") return tweets.join("\n\n"); // each tweet in its own box, not in a feed
    // the X app screen: the pov character's picture and the logo, then the tabs, then the tweets
    var me = char(b.pov) || S.cast[0], old = b.era === "tw2020";
    var L = ['<div class="tw-feed app' + (old ? " twc20" : "") + (b.povCls && isProfile(me) ? " pov-" + slugOf(me) : "") + themeCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">', '  <div class="app-screen">'];
    var bar = b.twTop !== "none"; // the top bar can be left off: just the tweets on the phone screen
    if (bar) L.push('  <p class="header">' + (me ? labeled(circle("tw-me", me, povAcc(b)), b) + " " : "") + '<span class="logo' + (!old && b.twBird ? " bird" : "") + '">' + (old || b.twBird ? "Twitter" : "X") + "</span></p>");
    if (bar && !old) L.push('  <p class="tabs"><span class="tab on">For you<span class="tw-drop"></span></span> <span class="tab">Following</span>' +
      t(b.tabs).split(/\n/).map(t).filter(Boolean).map(function (x) { return ' <span class="tab">' + esc(x) + "</span>"; }).join("") + ' <span class="add">+</span></p>');
    return L.concat(ind(tweets.join("\n\n").split("\n"), 1)).concat(["  </div>", "</div>"]).join("\n").replace(/\n  \n/g, "\n\n");
  }
  function twThreadHTML(b) {
    var L = ['<div class="tw-feed' + (b.era === "tw2020" ? " twc20" : "") + themeCls(b) + (b.width ? " " + b.width : "") + (b.scroll ? " " + b.scroll : "") + '">', '  <div class="app-screen">'];
    b.msgs.forEach(function (m, i) { L = L.concat(ind(tweetHTML(b, m, i ? "reply" : "main"), 2)); });
    L.push("  </div>");
    if (b.bar !== "none") L.push('  <p class="reply-bar"><span>Reply</span><span class="hide"> - </span>Tweet your reply</p>');
    L.push("</div>");
    return L.join("\n");
  }

  // ---------- Classic Twitter: 2012-15 and 2016-19 ----------
  // Instagram's old looks: igc12 (2012 to 2016) or igc16 (2016 to 2020), a class beside ig or ig-feed. 2012-16 had no dark mode
  function igEra(b) { return b.era === "igc12" || b.era === "igc16" ? b.era : ""; }
  function igCls(b) { return (igEra(b) ? " " + igEra(b) : ""); }
  function igTheme(b) { return igEra(b) === "igc12" ? "" : themeCls(b); }
  function twcYear(b) { return b.era === "tw2012" ? "12" : b.era === "tw2016" ? "16" : ""; }
  // the grey line over (2016) or under (2012) a tweet: a retweet, or (from 2018) a like
  function twcLabel(m) {
    var like = m.labelIcon === "like";
    return '<p class="tw-label"><span class="ic ic-tw-' + (like ? "like" : "repost") + '">&#' + (like ? 9825 : 8644) + ";</span> " + esc(t(m.label)) + "</p>";
  }
  function twcStats(b, m, yr) {
    var big = !!m.big, L = ['<div class="stats">'];
    // a number and its word in a timeline; on an opened tweet (and always for the last button), just the hidden name
    function stat(kind, cls, icon, code, n, word, hide) {
      return '  <p class="stat ' + kind + cls + '"><span class="ic ic-tw-' + icon + '">&#' + code + ";</span>" +
        (!big && t(n) ? " " + esc(t(n)) + '<span class="hide"> ' + word + "</span>" : big || kind === "shares" ? '<span class="hide"> ' + hide + "</span>" : "") + "</p>";
    }
    if (yr === "12") {
      L.push(stat("comments", "", "reply", 8617, "", "", "Reply"), stat("reposts", m.reposted ? " reposted" : "", "repost", 8644, "", "", "Retweet"));
      L.push('  <details class="stat likes tog"' + (m.liked ? " open" : "") + '><summary><span class="ic ic-tw-like">&#9734;</span><span class="hide"> Favorite</span></summary></details>');
      L.push(stat("shares", "", "share", 8943, "", "", "More"));
      return L.concat(["</div>"]);
    }
    L.push(stat("comments", "", "reply", 128172, m.replies, plural(m.replies, "reply", "replies"), "Reply"), stat("reposts", m.reposted ? " reposted" : "", "repost", 8644, m.reposts, plural(m.reposts, "retweet", "retweets"), "Retweet"));
    if (m.likeClick) L.push('  <details class="stat likes tog"' + (m.liked ? " open" : "") + '><summary><span class="ic ic-tw-like">&#9825;</span>' +
      (!big && t(m.likes) ? '<span class="off"> ' + esc(t(m.likes)) + '</span><span class="hide"> likes (</span><span class="on"> ' + esc(bumpCount(m.likes)) + '</span><span class="hide"> once liked)</span>' : '<span class="hide"> Like</span>') + "</summary></details>");
    else L.push(stat("likes", m.liked ? " liked" : "", "like", 9825, m.likes, plural(m.likes, "like", "likes"), "Like"));
    L.push(m.twcShare ? stat("shares", "", "share", 8679, "", "", "Share") : stat("shares", "", "mail", 9993, "", "", "Message"));
    return L.concat(["</div>"]);
  }
  // one Classic tweet: in a timeline or thread (inFeed), or a box of its own
  function twcTweetHTML(b, m, inFeed) {
    var c = char(m.from); if (!c) return [];
    var yr = twcYear(b), a = accOf(c, m.acc, "tw"), L = [], big = !!m.big;
    if (yr === "16" && t(m.label)) L.push(twcLabel(m));
    L.push('<p class="top">' + labeled(circle("avatar", c, a), m, false, false) + '<span class="hide"> </span><span class="who">' + (isProfile(c) ? pSpan("name", c, a, t(m.hideName) || twName(c, a)) : m.nameSpan ? "<span>" + esc(nameOf(c)) + "</span>" : esc(nameOf(c))) +
      (m.verified ? ' <span class="tick ic ic-verified">&#10004;</span>' : "") + '</span> <span class="tw-handle">' + (isProfile(c) ? pSpan("handle", c, a, "@" + (noAt(m.hideHandle) || twHandle(c, a))) : twHandleHTML(c, a)) + "</span>" +
      (!big && t(m.time) ? ' <span class="time">' + (yr === "16" ? "· " : "") + esc(t(m.time)) + "</span>" : "") +
      (yr === "16" && !m.noMenu ? ' <span class="menu ic ic-dropdown">&#8964;</span>' : "") + "</p>");
    if (yr === "16" && t(m.replying)) L.push('<p class="reply">Replying to ' + t(m.replying).split(/\s+/).map(function (h) { return '<span class="fake-link">@' + esc(noAt(h)) + "</span>"; }).join(" ") + "</p>");
    var lk = yr === "16" && has(m, "hasLink") && twHasLink(m), tx = twWords(m, lk);
    if (tx) L.push('<p class="text">' + twText(tx) + "</p>");
    // pictures from 2016 only (before then they were twitpic links)
    if (yr === "16" && has(m, "hasPics")) {
      // one to four pictures, or [descriptions] of them, the same as Twitter/X
      L = L.concat(twMedia(m, false, true));
    }
    // a video from 2016 too: a still with a play button, or a real one, straight in the photos
    if (yr === "16" && has(m, "hasVideo")) {
      if (m.vidMode === "still") L = L.concat(twStill(m));
      else if (t(m.vUrl)) L.push(vert('<p class="photos video">' + waVideoTag(t(m.vUrl), m.vTitle) + "</p>", isVert(m, "vUrl"))), t(m.vDesc) && L.push('<p class="video-desc">[' + esc(t(m.vDesc)) + "]</p>");
    }
    if (lk) L = L.concat(twLinkCard(m));
    if (yr === "12" && t(m.label)) L.push(twcLabel(m));
    if (yr === "12" && m.details) L.push('<p class="tw-details">Details</p>');
    if (yr === "16" && has(m, "hasQuote") && (t(m.qText) || t(m.qName))) L.push('<div class="quote">', '  <p class="top"><span class="who">' + esc(t(m.qName)) + '</span> <span class="tw-handle">@' + esc(noAt(m.qHandle)) + "</span></p>", '  <p class="text">' + twText(m.qText) + "</p>", "</div>");
    if (big && t(m.date)) L.push('<p class="tw-date">' + esc(t(m.date)) + "</p>");
    if (big && (t(m.reposts) || t(m.likes))) L.push('<p class="counts">' + [t(m.reposts) ? "<b>" + esc(t(m.reposts)) + "</b> Retweets" : "", t(m.likes) ? "<b>" + esc(t(m.likes)) + "</b> " + (yr === "12" ? "Favorites" : "Likes") : ""].filter(Boolean).join(" ") + "</p>");
    if (yr === "16" && !m.noStats || big || m.twcStats) L = L.concat(twcStats(b, m, yr));
    // 2012: the reply box is the last thing in an opened tweet
    if (yr === "12" && big && b.bar !== "none") L.push('<p class="reply-bar"><span>' + esc(t(b.barText) || "Reply to " + nameOf(c)) + "</span></p>");
    var cls = "mob twc" + yr + " post" + (big ? " big" : "") + (yr === "16" && m.chain ? " link" : "") + (inFeed ? "" : (yr === "16" ? themeCls(b) : "") + (b.scroll ? " " + b.scroll : ""));
    return ['<div class="' + cls + '">'].concat(ind(L, 1)).concat(["</div>"]);
  }
  // the 2012 bar along the bottom, and the 2016 one with a blue number on notifications
  function twcNav(b, yr) {
    if (yr === "12") return ['<p class="nav"><span class="tab on"><span class="ic ic-tw-home-filled">&#8962;</span> Home</span> <span class="tab"><span class="ic ic-tw-at">@</span> Connect</span> ' +
      '<span class="tab"><span class="ic ic-tw-hash">#</span> Discover</span> <span class="tab"><span class="ic ic-tw-me">&#9786;</span> Me</span></p>'];
    return ['<p class="nav"><span class="on ic ic-tw-home-filled">&#8962;</span> <span class="ic ic-tw-search">&#128269;</span> <span class="ic ic-tw-bell">&#128276;</span>' +
      (t(b.badge) ? '<span class="badge"><span class="hide"> (</span>' + esc(t(b.badge)) + '<span class="hide">)</span></span>' : "") + ' <span class="ic ic-tw-mail">&#9993;</span></p>'];
  }
  function twcFeedHTML(b) {
    var yr = twcYear(b);
    if (b.type === "twone") return b.msgs.map(function (m) { return twcTweetHTML(b, m, false).join("\n"); }).filter(Boolean).join("\n\n");
    var thread = b.type === "twthread", me = char(b.pov) || S.cast[0], title = esc(t(b.title) || (thread ? "Tweet" : "Home"));
    var L = ['<div class="twc' + yr + "-feed app" + (yr === "16" ? themeCls(b) : "") + (b.scroll ? " " + b.scroll : "") + '">', '  <div class="app-screen">'];
    if (b.header !== "none") {
      var back = '<span class="icon ic ic-back">&#8592;</span>';
      L.push("    " + (yr === "12" ? '<p class="header">' + (thread ? back : '<span class="icon ic ic-tw-me">&#9786;</span>') + '<span class="twc-title' + (b.twcBird ? " bird" : "") + '">' + title + '</span><span class="icon ic ic-tw-search">&#128269;</span><span class="icon ic ic-tw-compose">&#9998;</span></p>' :
        '<p class="header">' + (thread ? back : me ? labeled(circle("tw-me", me, povAcc(b)), b) : "") + '<span class="twc-title">' + title + "</span></p>"));
    }
    b.msgs.forEach(function (m) {
      L = L.concat(ind(twcTweetHTML(b, m, true), 2));
      // 2016: the reply box goes under the opened tweet
      if (yr === "16" && thread && m.big && b.bar !== "none") L.push('    <p class="reply-bar"><span>' + esc(t(b.barText) || "Tweet your reply") + "</span></p>");
    });
    L.push("  </div>");
    if (b.twcNav !== false) L = L.concat(ind(twcNav(b, yr), 1));
    return L.concat(["</div>"]).join("\n");
  }

  function bumpCount(v) {
    // one more like, keeping the commas: 2,431 becomes 2,432
    var n = t(v).replace(/,/g, "") || "0";
    if (!/^\d+$/.test(n)) return t(v); // 2.6k and so on stay as they are
    return String(+n + 1).replace(/\B(?=(\d{3})+(?!\d))/g, t(v).indexOf(",") >= 0 ? "," : "");
  }
  // translations and easter eggs share one count down the whole work, carrying on from any in earlier chapters
  function tlStart() { var n = parseInt(S.tlStart, 10); return n > 0 ? n : 0; }
  function allHTML() {
    tlCount = tlStart();
    return S.blocks.map(blockHTML).filter(Boolean).join("\n\n");
  }
  // an alt's yes/no options are "" (the same as the main one), "1" or "0" in the boxes, and true, false or left out in the profile
  function triIn(v) { return v === true ? "1" : v === false ? "0" : ""; }
  function triOut(v) { return v === "1" || v === true ? true : v === "0" || v === false ? false : undefined; }
  function altTicksIn(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { if (triIn(o[k])) r[k] = triIn(o[k]); }); return r; }
  function altTicksOut(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { var v = triOut(o[k]); if (v !== undefined) r[k] = v; }); return r; }
  // an alt's rows for one app, only the ones with something set. A circle colour left as it came (none of its own) isn't written
  function altAppsOut(x) {
    var o = {};
    Object.keys(x.apps || {}).forEach(function (k) {
      var y = x.apps[k] || {}, look = y.look || "", r = { mode: look, pic: look === "pic" ? t(y.pic) : "", col: look === "circle" && !(y.colNone !== undefined && y.col === y.colNone) ? y.col || "" : "",
        ini: look === "circle" ? t(y.ini) : "", name: t(y.name), handle: noAt(y.handle) };
      if (r.pic || r.name || r.handle || look === "circle") o[k] = r;
    });
    return o;
  }
  // what a profile has beyond these boxes: its alts, extra accounts and extra additions, all kept in the CSS as they are
  function profExtras(c) {
    var p = c.prof, alts = (p.alts || []).map(function (x) { var n = MP.altName(x.n); return (x.pre || MP.ALT) + n + (t(x.name) ? " (" + t(x.name) + ")" : ""); }), seen = {}, accs = [];
    (p.accounts || []).forEach(function (x) {
      var n = MP.slugify(x.acc), lab = (MP.APPS.filter(function (a) { return a.key === x.app; })[0] || {}).label || x.app;
      if (!n) return; if (!seen[n]) { seen[n] = []; accs.push(n); } seen[n].push(lab);
    });
    var L = [];
    if (alts.length) L.push("<li>Generic alts: " + esc(alts.join(", ")) + ". Use one in a chat's 'More', under 'Generic alts'.</li>");
    if (accs.length) L.push("<li>Extra accounts: " + esc(accs.map(function (n) { return "acc-" + n + " (" + seen[n].join(", ") + ")"; }).join(", ")) + ". Pick one on a message or post.</li>");
    var nx = t(p.extra).split("\n").filter(function (l) { return t(l); }).length;
    if (nx) L.push("<li>Advanced Profile Options: " + nx + (nx === 1 ? " line" : " lines") + " of your own CSS.</li>");
    var sum = alts.map(function (x) { return x.replace(/ \(.*$/, ""); }).concat(accs.length ? [accs.length + (accs.length === 1 ? " account" : " accounts")] : []).concat(nx ? [nx + (nx === 1 ? " extra line" : " extra lines")] : []);
    return { sum: sum.length ? sum.join(", ") : "none", html: '<p class="hint"><b>Make or change these in the <a href="profile-maker.html">Profile Maker</a>, then paste the profile back in here.</b> Whatever is in the profile stays as it is. <a href="building-a-profile.html#alts">More on alts and accounts</a>.</p>' + (L.length ? "<ul class=\"hint\">" + L.join("") + "</ul>" : "") };
  }
  // a WhatsApp number is only part of a profile's data when there is one, so profiles saved before it read as unchanged
  function waNumIn(n, o) { if (t(n)) o.wanum = t(n); return o; }
  function profileData(c) {
    var p = c.prof;
    // the app boxes, with a circle colour only where it's ticked on
    var apps = {};
    Object.keys(p.apps || {}).forEach(function (k) {
      var x = p.apps[k] || {}, look = x.look !== undefined ? x.look : x.colon ? "circle" : x.pic ? "pic" : "";
      apps[k] = { mode: look, pic: look === "pic" ? x.pic : "", name: x.name, handle: x.handle, col: look === "circle" ? x.col : "", ini: look === "circle" ? x.ini || "" : "" };
    });
    // an alt's circle colour isn't written when it's the main circle colour, or it was loaded without one and not changed
    var sameCol = function (x) { return x.colNone !== undefined && x.col === x.colNone || !p.nopiccol && x.col === p.piccol; };
    // generic alts: alt- and a name, with only what's filled in
    var alts = (p.alts || []).map(function (x) {
      var m = x.mode === "circle" ? "circle" : "pic";
      return waNumIn(x.wanum, { n: MP.altName(x.n), mode: m, pic: m === "pic" ? x.pic || "" : "", col: m === "circle" && !sameCol(x) ? x.col || "" : "", ini: m === "circle" ? x.ini || "" : "",
        name: t(x.name), handle: noAt(x.handle), namecol: x.ncon ? x.namecol : "", namecoldark: x.ncon && x.ncdon ? x.namecoldark : "", pre: x.pre || "",
        email: t(x.email), dccol: x.dccolon ? x.dccol : "", dccoldark: x.dccolon && x.dccoldarkon ? x.dccoldark : "", dctag: t(x.dctag), dctagemoji: t(x.dctag) ? t(x.dctagemoji) : "", dctagpic: t(x.dctagpic), wacol: x.wacol || "", wacoldark: x.wacoldark || "",
        ticks: altTicksOut(x.ticks), tbsq: triOut(x.tbsq), tbchecks: x.tbchecks || "", apps: altAppsOut(x), flairs: x.flairs || [], lock: x.lock, twlabel: x.twlabel, twlabelicon: x.twlabelicon });
    });
    return waNumIn(p.wanum, { name: c.name, slug: c.kind === "new" ? slugOf(c) : p.slug || c.name, pic: p.pic, piccol: p.nopiccol ? "" : p.piccol, initials: p.initials || "", namecol: p.namecol, namecoldark: p.namecoldarkon ? p.namecoldark : "", handle: p.handle,
      email: p.email, apps: apps, dccol: p.dccolon ? p.dccol : "", dccoldark: p.dccolon && p.dccoldarkon ? p.dccoldark : "", dctag: p.dctag || "", dctagemoji: p.dctagemoji || "", dctagpic: p.dctagpic || "", wacol: p.wacolon ? p.wacol || "" : "", wacoldark: p.wacolon && p.wacoldarkon ? p.wacoldark || "" : "", tbsq: p.tbsq, tbchecks: p.tbchecks || "", ticks: p.ticks || {}, flairs: p.flairs || [], lock: p.lock || {}, twlabel: p.twlabel || "", twlabelicon: p.twlabelicon || "", alts: alts, saved: p.saved, extra: p.extra || "",
      // (whether an account's box is folded up isn't part of the profile)
      accounts: (p.accounts || []).map(function (x) { var o = {}; Object.keys(x).forEach(function (k) { if (k !== "open") o[k] = x[k]; }); return o; }),
      // older saved work has one WhatsApp wallpaper (wallcol, wallpic) and no walls
      walls: p.walls ? wallsData(p.walls) : null, wallcol: p.wallcolon ? p.wallcol : "", wallcolDefault: p.wallcol, wallpic: p.wallpic });
  }
  function wallsData(ws) {
    var o = {};
    MP.WALLS.forEach(function (k) {
      var w = ws[k] || {}, m = w.mode || "";
      o[k] = m === "image" ? { mode: m, pic: w.pic || "", col: w.imgcol || "" } : m === "colour" ? { mode: m, col: w.col } : m === "gradient" ? { mode: m, g1: w.g1, g2: w.g2, grad: w.grad || "" } : { mode: "" };
    });
    return o;
  }
  // an existing profile is only copied out if it's been changed
  function changed(c) { return c.kind === "example" && !!c.orig && c.orig !== JSON.stringify(profileData(c)); }
  // every class in the chats, so a profile only gets rules for the apps in this fic
  function classesIn(html) {
    var o = [];
    html.replace(/class="([^"]*)"/g, function (m, c) { c.split(/\s+/).forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return m; });
    return o;
  }
  // whole: every part of each profile (the profiles file and box); otherwise only what the chats use (the preview and the skin)
  function profilesCSS(html, whole) {
    var only = whole ? null : classesIn(html == null ? allHTML() : html);
    return S.cast.filter(function (c) { return c.kind === "new" || changed(c); }).map(function (c) { var d = profileData(c); if (only) d.only = only; return MP.css(d).css; }).join("\n\n");
  }

  // ---------- editor ----------

  function get(path) { return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, S); }
  function set(path, v) {
    var ks = path.split("."), last = ks.pop();
    var o = ks.reduce(function (o, k) { if (o[k] == null) o[k] = {}; return o[k]; }, S); // a box saved before its app was added is made when it's first typed in
    o[last] = v;
    // a loaded profile with no circle colour keeps none, until one is picked
    if (last === "piccol") delete o.nopiccol;
    // a gradient picked with the two colours no longer keeps the one it was loaded with
    if ((last === "g1" || last === "g2") && o.grad) o.grad = "";
    // a shown message bar is typed once there are words in it
    if ((last === "bar" || last === "barText") && barOn(o)) o.bar = t(o.barText) ? "typed" : "empty";
  }
  // help under each box, shown when Help text is pressed (tutorial.js and tutorial.css).
  // Paths are written with N for any number. Each one shows once, by the first box it fits.
  // A message row's first box has its own help for date or notice lines (:sys) and typing lines (:typing).
  // every box for a picture link gets this reminder about hosting
  var PIC = "Use a direct picture link, often ending in .jpg or .png (not Pinterest). See <a href=\"core.html#pictures\">Pictures</a>.";
  var ALT = "A few words saying what's in the picture. Screen readers read this out for anyone who can't see it.";
  var HELP = {
    "cast.N.name": "The character's name, the way you want it to show in the chats.",
    "cast.N.kind": "'One-off' is quickest: a circle or picture written into the chat. 'New profile' looks the same in every app. 'Edit an existing profile' uses one.",
    "cast.N.colour": "The colour of their circle, which shows their initials. If you add a picture link below, the picture is used instead.",
    "cast.N.showInitials": "The letters in their circle. Leave it empty for their first letter, or untick it for an empty circle. A picture replaces the circle.",
    "cast.N.pic": "Optional. Replaces their circle and initials. " + PIC,
    "cast.N.alt": ALT,
    "cast.N.land": "Tick this if the picture is wider than it is tall, so it isn't squashed.",
    "cast.N.num": "Only for WhatsApp, for someone who isn't saved in the phone: it shows with a ~ by their name. Leave it empty otherwise.",
    "blocks.N.waNoAll": "Shows them as WhatsApp does for someone not in your contacts: ~, their own name and their number. Or tick single messages.",
    "blocks.N.headNo": "The chat's name becomes their phone number, as WhatsApp does for someone who isn't in your contacts.",
    "blocks.N.msgs.N.waNo": "Shows the sender as not saved in this phone: ~, their own name and their number. Untick it from the message where they get saved.",
    "cast.N.example": "Pick which profile to use. Your own profiles (added with '+ Add existing profiles') come first, then the skin's examples, marked '(example)'.",
    "ownOnly": "Takes the skin's example profiles, like 'Ilya (example)', out of the 'Which one' lists, so you only pick from the profiles in your profile CSS box.",
    "cast.N.prof.slug": "A short label for this profile that the skin uses to find it. Small letters, numbers and hyphens only, no spaces. It's filled in from the name for you.",
    "cast.N.prof.pic": "Optional. Their picture in every app. A gradient works too. " + PIC,
    "cast.N.prof.piccol": "The circle's colour with no picture, or while it loads. Their initials turn black or white, whichever reads better.",
    "cast.N.prof.namecol": "The colour of their name in WhatsApp groups and on Discord.",
    "cast.N.prof.namecoldarkon": "Optional. Tick it for a different name colour on dark phones, like a lighter blue that's easier to read there.",
    "cast.N.prof.wacolon": "Optional. Tick it for a different name colour in WhatsApp group chats and replies.",
    "cast.N.prof.wacoldarkon": "Optional. Tick it for a different WhatsApp name colour in dark mode.",
    "cast.N.prof.dccoldarkon": "Optional. Tick it for a different Discord name colour in dark mode.",
    "cast.N.prof.handle": "Their username on apps like Instagram and Tumblr, without the @.",
    "cast.N.prof.extra": "Your own CSS for this profile, written at the end of it as it is. Lines from a pasted profile that the boxes can't show are kept here.",
    "blocks.N.msgs.N.note": "The words of the note. A <<fake link>> in the words works too.",
    "blocks.N.msgs.N.noteLink": "The source link at the end of the note, as most notes have. It's blue and goes nowhere unless you add a real address.",
    "blocks.N.msgs.N.noteHref": "Makes the link at the end a real one that opens this address. Leave it empty for a fake link.",
    "blocks.N.povAcc": "Shows their picture from one of their extra accounts for this app, like a burner, instead of their main one.",
    "cast.N.prof.wanum": "Shows in WhatsApp when a chat displays them as unsaved. Make one up: it doesn't have to be real.",
    "cast.N.prof.email": "Their email address, for the email apps. It doesn't have to be real.",
    "cast.N.prof.saved.N.as": "What they're saved as on someone's phone, like 'Mum'. Pick whose phone first. For someone new, pick 'New person', type a name, press 'Add them'.",
    "cast.N.prof.accounts.N.acc": "A short label for the extra account, like 'burner'. Small letters and hyphens only. Then pick the app and fill in only what's different.",
    "blocks.N.pov": "Whose phone we're looking at: the point of view (POV) character. Their messages go on the right, and everyone else's go on the left.",
    "blocks.N.group": "Tick this for a group chat. Everyone's name shows by their messages.",
    "blocks.N.title": "The name at the very top. In a chat between two people, it's the other person's name. In a group, it's the group's name.",
    "blocks.N.sub": "The small line under the name. Delete it if you don't want one.",
    "blocks.N.theme": "A light or dark phone.",
    "blocks.N.width": "'Phone width' looks like a phone. 'Full width' fills the page.",
    "blocks.N.scroll": "For a long chat. 'Scroll inside the phone' keeps it phone-sized and readers scroll the messages. 'Show it all' makes the phone as long as the chat.",
        "blocks.N.scroll:tw": "Once it's taller than a phone screen, it scrolls inside its box. 'Show it all' makes the box as long as it needs to be.",
    "blocks.N.header": "'Simple' shows the name. 'With picture and icons' adds their picture and call buttons. 'None' leaves the top off, for a chat that carries on.",
    "blocks.N.bg": "Behind the messages: Default (the app's own, or the POV character's from their profile), a skin wallpaper, or your own picture, colour or gradient.",
    "blocks.N.wall": PIC,
    "blocks.N.bar": "The box at the bottom where you'd type.",
    "blocks.N.barText": "Words the POV character has typed but not sent yet. Filled in, the send button shows. Leave it empty for an empty bar.",
    "blocks.N.cursor": "Adds a flashing line at the end of the half-typed message, as if the POV character is still typing it.",
    "blocks.N.gp.from": "Use a profile's picture for the group, so it's the same in every chat. Pick 'No, set one up here' for a one-off picture just for this chat.",
    "blocks.N.gp.colour": "The group's picture works just like a character's: a coloured circle with letters in it, or a picture link, which replaces the circle and letters.",
    "blocks.N.script": "One message per line: the name, a colon, then the message, like 'Ilya: are you awake'. Then press 'Add these messages'.",
    "blocks.N.msgs.N.from:sys": "A small line in the middle of the chat, like 'Today 11:48 PM' or 'Lily left the group'. Change the first box to a character for a message.",
    "blocks.N.msgs.N.from:typing": "Typing dots in a bubble. The second box is who's typing: pick the POV character for their side. Change the first box to a character for a message.",
    "blocks.N.msgs.N.as": "Who's talking: their main profile, or one of their generic alts or extra accounts. It's only for this message, and goes on its name.",
    "blocks.N.msgs.N.from": "Who wrote it, or a date or notice line, or 'Typing dots'. Then the message, typed as you'd send it (and in WhatsApp, its time). 'Extras' has more.",
    "blocks.N.msgs.N.reacts.N.emoji": "The little emoji on the corner of a bubble. Pick who reacted, and type one emoji.",
    "blocks.N.msgs.N.status": "The read receipt under the message, like Read 10:29 or Delivered. Usually only on the POV character's last message.",
    "blocks.N.msgs.N.tick": "The little ticks on messages the POV character sends. Pick 'None' and leave the time empty to have nothing under the message.",
    "blocks.N.msgs.N.replyTo": "Pick an earlier message to show it quoted above this one, as a reply.",
    "blocks.N.msgs.N.waReacts": "Emoji reactions under the bubble, with a space between each one. 'Count' is how many people reacted, if it's more than one.",
    "blocks.N.msgs.N.link.url": "A link card is the little card that shows up when you send a link. Fill in what the card should say. The link doesn't have to work.",
    "blocks.N.msgs.N.edited": "Adds the small word 'Edited' to the message.",
    "blocks.N.msgs.N.photos.N.url": "A picture in the message. " + PIC,
    "blocks.N.msgs.N.photos.N.alt": ALT,
    "blocks.N.msgs.N.photos.N.desc": "No picture? Describe it here instead, and the words show where the picture would be.",
    // Twitter/X blocks have their own help (helpKind "tw")
    "blocks.N.theme:tw": "A light or dark look.",
    "blocks.N.width:tw": "'Phone width' looks like a phone. 'Full width' fills the page.",
    "blocks.N.bar:tw": "The 'Tweet your reply' box under the last reply.",
    "blocks.N.era:tw": "'X' is now. 'Twitter 2020-23' has the blue bird and 'Retweets'. The Classic looks need their own CSS: 'Copy the skin CSS' adds it.",
    "blocks.N.header:tw": "The bar along the top of the phone. 'None' leaves it off, for when the tweets carry on after a bit of story.",
    "blocks.N.title:tw": "The title in the top bar, like 'Home' or 'Tweet'.",
    "blocks.N.twcBird:tw": "The little bird logo in the top bar, in place of the title.",
    "blocks.N.twcNav:tw": "The row of buttons along the bottom of the phone.",
    "blocks.N.badge:tw": "The blue number on the notifications button, for new notifications. Leave it empty for none.",
    "blocks.N.barText:tw": "The words in the reply box, like 'Reply to Holster'.",
    "blocks.N.povCls:tw": "Shows the names and pictures as the POV character has them saved, if their profile has any. Untick it to use everyone's own names and pictures.",
    "blocks.N.msgs.N.big:tw": "The tweet opened up, as if it's been tapped on: bigger words, with the full date and the numbers on their own lines.",
    "blocks.N.msgs.N.chain:tw": "Joins this tweet to the one below it with a line between their pictures, like a thread.",
    "blocks.N.msgs.N.replying:tw": "The 'Replying to' line above the tweet. Type the handles, like '@HolsterInLaw @PuckStan'.",
    "blocks.N.msgs.N.details:tw": "The grey 'Details' link under the tweet, from the 2012 app.",
    "blocks.N.msgs.N.twcStats:tw": "The reply, retweet and favorite buttons under the tweet. The 2012 app only showed them on an opened tweet.",
    "blocks.N.msgs.N.twcShare:tw": "A share button in place of the envelope at the end of the row of buttons.",
    "blocks.N.msgs.N.noStats:tw": "The row of buttons under the tweet.",
    "blocks.N.msgs.N.noMenu:tw": "The little arrow at the top right of the tweet.",
    "blocks.N.msgs.N.labelIcon:tw": "The icon before the grey line above the tweet: the retweet arrow, or a heart for a tweet a friend liked.",
    "blocks.N.msgs.N.qHandle:tw": "The quoted tweet's handle, like '@HolsterInLaw'.",
    "blocks.N.msgs.N.qText:tw": "What the quoted tweet said.",
    "blocks.N.msgs.N.pollinfo:tw": "The grey line under the poll, like '179 votes · 13 minutes left'.",
    "blocks.N.msgs.N.vidMode:tw": "'A video that really plays' puts a real video in the tweet. 'A still with a play button' shows a picture from the video instead.",
    "blocks.N.msgs.N.vAlt:tw": "Describes the still for readers who can't see it, starting with 'Video:'.",
    "blocks.N.msgs.N.vLand:tw": "Tick this if the still is wider than it is tall, so it isn't squashed.",
    "blocks.N.msgs.N.vTitle:tw": "The video's title, for readers using a screen reader.",
    "blocks.N.msgs.N.vDesc:tw": "What happens in the video, for readers who can't play it.",
    "blocks.N.pov:tw": "Whose phone it is: the point of view (POV) character. Their picture goes in the top corner.",
    "blocks.N.twBird": "Swaps the X at the top for the old blue bird, and changes nothing else. For the whole 2020 look, pick it under 'Which look'.",
    "blocks.N.twTop": "The bar along the top of the phone, with the POV character's picture and the logo. 'None' leaves it and the tabs off, so there are only the tweets.",
    "blocks.N.tabs:tw": "The tabs along the top are 'For you' and 'Following'. Add any communities after them, one per line.",
    "blocks.N.script:tw": "One tweet per line: the name, a colon, then the tweet, like 'Zim: Reminder to everyone...'. Then press 'Add these tweets'.",
    "blocks.N.msgs.N.from:tw": "Who posted it, then how long ago, like '2h' or 'Jan 3'. The big box is the tweet: #hashtags and @mentions turn blue. 'Extras' has more.",
    "blocks.N.msgs.N.replyTo:tw": "Who this reply answers. It shows as 'Replying to @them' above the reply.",
    "blocks.N.msgs.N.acc:tw": "If this character has more than one Twitter/X account in their profile, pick which one posted this.",
    "blocks.N.msgs.N.replies:tw": "The numbers on the buttons under the tweet. Leave a number empty and the button shows with no number.",
    "blocks.N.msgs.N.hasPoll:tw": "Tick any of these to add it to the tweet, and its boxes open up underneath.",
    "blocks.N.msgs.N.pollKind:tw": "'Still open' shows just the options. 'Finished' shows the results. 'Tappable' lets readers vote and see the results. The last two need percentages.",
    "blocks.N.msgs.N.pollVote:tw": "Which option gets the vote. Pick 'Whichever one the reader picks' to let them choose, then set the results for each choice.",
    "blocks.N.msgs.N.qName:tw": "Another tweet shown inside this one, in a box. Fill in who posted it and what it said.",
    "blocks.N.msgs.N.note:tw": "A community note: the box under a tweet that adds context, starting 'Readers added context'.",
    "blocks.N.msgs.N.photos.N.url:tw": "A picture in the tweet. " + PIC,
    "blocks.N.msgs.N.photos.N.alt:tw": ALT,
    "blocks.N.msgs.N.photos.N.desc:tw": "No picture? Describe it here instead, and the words show where the picture would be.",
    "blocks.N.msgs.N.vUrl": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Internet Archive links work too.",
    "cast.N.prof.tbsq": "Tumblr pictures are round by default. Tick this for a square with rounded corners instead, like some Tumblr blogs.",
    "cast.N.prof.accounts.N.sq": "Tumblr pictures are round by default. Tick this for a square with rounded corners on this account instead.",
    "cast.N.prof.ticks.tw": "The blue verified tick: after their name on Twitter/X, after their handle on Instagram. It shows on every post. Extra accounts can have their own.",
    "cast.N.prof.accounts.N.tick": "Whether this account has the blue tick. 'Same as their main account' follows the ticks above.",
    "cast.N.prof.tbchecks": "The coloured checkmarks after their blog's name, like the ones from Tumblr's shop. Pick how many. They show on every post.",
    "cast.N.prof.accounts.N.checks": "Tumblr checkmarks on this blog. 'Same as their main blog' follows the number above.",
    "cast.N.prof.alts.N.pic": "This alt's picture. Empty keeps their main one. " + PIC,
    "cast.N.prof.alts.N.n": "The alt's name, after alt-: 1, 2, 3, or one you'll remember, like pro. Small letters, numbers and hyphens.",
    "cast.N.prof.alts.N.mode": "Pic for a picture, or Circle for a coloured circle with initials.",
    "cast.N.prof.alts.N.ini": "Initials for this alt's circle. Empty uses the alt's name, or their own.",
    "cast.N.prof.alts.N.name": "This alt's name. Empty keeps their main name.",
    "cast.N.prof.alts.N.handle": "This alt's handle, without the @. Empty keeps their main handle.",
    "cast.N.prof.alts.N.ncon": "Tick it for a different name colour in WhatsApp groups and on Discord with this alt. 'In dark mode' adds a second one.",
    "cast.N.prof.apps.N.look": "Same picture uses their main one. Pic takes a picture link. Circle takes a colour and initials (empty uses their own).",
    "cast.N.prof.apps.N.ini": "Initials for the circle on this app. Empty uses their own.",
    "cast.N.prof.initials": "A few letters for their circle, like HP. They turn black or white, whichever reads better. Leave it empty for a plain circle.",
    "cast.N.prof.dctag": "The badge after their Discord name: an emoji (or picture link), then 3 or 4 letters, like ❤️ PUCK. Leave the letters empty for no tag.",
    "cast.N.prof.dccolon": "On Discord, names are coloured by the server's roles. Tick this to give them a different name colour there, then pick the colour.",
    "blocks.N.pics": "In a group chat, puts each person's round picture beside the first of their messages, like the real app.",
    "blocks.N.gp.land": "Tick this if the picture is wider than it is tall, so it isn't squashed in the circle.",
    "blocks.N.msgs.N.sms": "Turns the bubble green, like a text sent to someone without an iPhone. Only for the POV character's messages.",
    "blocks.N.msgs.N.big": "For a message that's just an emoji or two: shows them big, with no bubble behind them.",
    "blocks.N.msgs.N.link.showUrl": "Shows the web address as its own line above the link card, like when you paste a link and send it.",
    "blocks.N.msgs.N.photos.N.land": "Tick this if the picture is wider than it is tall, so it isn't squashed.",
    "blocks.N.msgs.N.link.land": "Tick this if the picture is wider than it is tall, so it isn't squashed.",
    "blocks.N.msgs.N.nameAs": "Leave it empty to show their username. A name too long to fit on one line at phone width is cut short with \"…\" for you, the way the app does.",
    "blocks.N.msgs.N.verified:tw": "The blue tick for a verified account. If their profile has one too, they'll get two: take it off in the profile.",
    "blocks.N.msgs.N.locked:tw": "A padlock after the name, for an account only its followers can see. Private tweets can't be reposted, so the repost button fades out.",
    "blocks.N.msgs.N.fan:tw": "A small grey label under the name. Tick 'Fan account mask' for the theatre mask X puts on fan accounts.",
    "blocks.N.msgs.N.fanMask:tw": "The little theatre mask X puts before 'Fan account'. Only tick it when the grey line says 'Fan account'.",
    "blocks.N.msgs.N.label:tw": "A small grey line above the tweet, like 'Promoted', 'Holster Retweeted', or 'Only people in @name's Twitter Circle can see this Tweet'.",
    "blocks.N.msgs.N.reposted:tw": "Turns the repost button green, as if the POV character has reposted it.",
    "blocks.N.msgs.N.noRepost:ig": "Fades out the repost button, for a post that can't be reposted, like one from a private account whose profile draws its padlock.",
    "blocks.N.msgs.N.noRepost:tw": "Fades out the repost button, like on a Twitter Circle tweet, which can't be reposted.",
    // Tumblr
    "blocks.N.scroll:tb": "For a long post or dashboard. 'Scroll inside the phone' keeps it phone-sized and readers scroll. 'Show it all' makes it as long as it needs to be.",
    "blocks.N.script:tb": "One post per line: the blog, a colon, then the post, like 'Luca: the fridge saga continues'. Then press 'Add these posts'.",
    "blocks.N.pov:fb": "Whose phone it is: the point of view (POV) character. Their picture goes by 'What's on your mind?' at the top of the feed.",
    "blocks.N.scroll:fb": "For a long feed or post. Scrolling inside keeps it a set height and readers scroll inside it. 'Show it all' makes it as long as it needs to be.",
    "blocks.N.script:fb": "One post per line: the name, a colon, then the post, like 'Rose: Night shoots all week'. Then press 'Add these posts'.",
    "blocks.N.msgs.N.from:fb": "Who's posting. Their picture and name go at the top: from their profile, or the picture and name in the cast.",
    "blocks.N.msgs.N.time:fb": "When it was posted, like '2h' or 'Yesterday at 21:04'. It goes under their name.",
    "blocks.N.msgs.N.aud:fb": "The little picture after the time: the globe for a public post, two people for friends only, or a lock for only them.",
    "blocks.N.fbLook:fb": "Facebook now, or Classic Facebook 2013-16 or 2017-19 ('Copy the skin CSS' adds its CSS). Only Facebook now has a dark mode.",
    "blocks.N.msgs.N.text:fb": "The post's words, with an empty line between paragraphs. @ and a cast name, like @Shane Hollander, goes bold and blue. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.fbReacts:fb": "The reaction emoji beside the numbers, like 👍❤️😆. Facebook shows up to three.",
    "blocks.N.msgs.N.photos.N.url:fb": "A photo. One fills the width, two to four sit in tiles. " + PIC,
    "blocks.N.msgs.N.photos.N.land:fb": "Tick this if the picture is wider than it is tall, so it fills its tile without squashing.",
    "blocks.N.msgs.N.vidMode:fb": "'A still with a play button' shows the first picture with a play button. 'A video that really plays' needs its embed code or link.",
    "blocks.N.msgs.N.vVert": "Tick this for a video filmed upright (9:16), like Shorts or Reels, so it shows in a tall frame. A YouTube Shorts link ticks it for you.",
    "blocks.N.msgs.N.fbLVert": "Tick this for a video filmed upright (9:16), like Shorts or Reels, so it shows in a tall frame. A YouTube Shorts link ticks it for you.",
    "blocks.N.msgs.N.link.vVert": "Tick this for a video filmed upright (9:16), like Shorts or Reels, so it shows in a tall frame. A YouTube Shorts link ticks it for you.",
    "blocks.N.msgs.N.tbChain.N.vVert": "Tick this for a video filmed upright (9:16), like Shorts or Reels, so it shows in a tall frame. A YouTube Shorts link ticks it for you.",
    "blocks.N.msgs.N.fbPortrait:fb": "Tick this for a video filmed upright. It shows in a tall box, the way the feed crops it.",
    "blocks.N.msgs.N.vDesc:fb": "What happens in the video, in words under it, for readers who can't play it. Leave it empty for none.",
    "blocks.N.msgs.N.dcVideoSrc:fb": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.dcVideoTitle:fb": "What the video is, for readers using a screen reader.",
    "blocks.N.msgs.N.fbLink:fb": "Adds a link card under the post's words: a picture, the site's address, the page's title and a line about it, like a shared link on Facebook.",
    "blocks.N.msgs.N.fbLTitle:fb": "The page's title, in bold on the card.",
    "blocks.N.msgs.N.fbLUrl:fb": "The site's address, in small capitals above the title, like nhl.com. Leave it empty for none.",
    "blocks.N.msgs.N.fbLDesc:fb": "A short line about the page, in grey under the title. Leave it empty for none.",
    "blocks.N.msgs.N.fbLHref:fb": "Where the card really goes when it's clicked. Leave it empty and the card is a fake link that goes nowhere.",
    "blocks.N.msgs.N.fbLVid:fb": "'A still with a play button' puts a play button on the card's picture. 'A video that really plays' needs its embed code or link.",
    "blocks.N.msgs.N.fbLVideo:fb": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.fbLVideo": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.fbLVTitle:fb": "What the video is, for readers using a screen reader.",
    "blocks.N.msgs.N.fbLImg:fb": "The card's picture. " + PIC,
    "blocks.N.msgs.N.fbLAlt:fb": ALT,
    "blocks.N.msgs.N.fbLImgDesc:fb": "No picture? Describe it here instead, and the words show in a grey box where the picture would be.",
    "blocks.N.msgs.N.fbCarousel:fb": "Puts the photos in a row of cards to scroll sideways, like a Facebook carousel. Up to ten, each with an optional title.",
    "blocks.N.msgs.N.photos.N.title:fb": "A short title under the photo's card in the carousel. Leave it empty for no title.",
    "blocks.N.msgs.N.fbTall:fb": "With three photos, the first one goes tall down the left and the other two stack on the right. Without it, the first one goes wide across the top.",
    "blocks.N.msgs.N.fbMore:fb": "Shows over the last photo, like \"+3\", when the post has more photos than the four you can see.",
    "blocks.N.msgs.N.fbBg:fb": "The words big and bold on a colour, like Facebook's coloured posts, in place of the words and photo. 'My own colours' uses the colours in your CSS.",
    "blocks.N.msgs.N.noShare:fb": "The Share button under the post. Untick it for a post that can't be shared, like one only friends can see.",
    "blocks.N.msgs.N.fbNames:fb": "Who reacted, like 'Kara Pang and 23 others'. Only the 2017-19 look shows it. Leave it empty for none.",
    "blocks.N.msgs.N.fbN:fb": "How many reactions. It shows on the Like button. Leave it empty for none.",
    "blocks.N.msgs.N.liked:fb": "Starts the Like button blue, as if the POV character has liked it. Readers can click Like to turn it on or off.",
    "blocks.N.msgs.N.likeClick:fb": "Readers can click Like: it turns blue and the number goes up by one. Without the tick it's a plain button.",
    "blocks.N.msgs.N.fbOn:fb": "The Like count once a reader clicks it. Leave it empty for one more than the reactions. Type it for numbers like 1.2K.",
    "blocks.N.msgs.N.fbC:fb": "How many comments. It shows on the Comment button, and doesn't have to match the comments below.",
    "blocks.N.msgs.N.fbS:fb": "How many shares. It shows on the Share button.",
    "blocks.N.msgs.N.story:ig": "The colourful ring round the picture, for an account with a story up.",
    "blocks.N.msgs.N.vDesc:ig": "What happens in the video, in words under it, for readers who can't play it. Leave it empty for none.",
    "blocks.N.msgs.N.reblogs:tb": "The numbers along the bottom. Leave one empty for just the button.",
    "blocks.N.msgs.N.likes:tb": "The numbers along the bottom. Leave one empty for just the button.",
    "blocks.N.msgs.N.sortText:fb": "How the comments are sorted, like Most relevant.",
    "blocks.N.msgs.N.msgbarText:fb": "The words in the box at the bottom, like Write a comment…",
    "blocks.N.fbTab:fb": "Which tab along the bottom is lit up.",
    "blocks.N.profDot:dc": "The dot on the POV character's picture: online, idle, do not disturb, or none for offline.",
    "blocks.N.msgs.N.sortOn:fb": "The 'Most relevant' line above the comments. Type other words in the box to change it.",
    "blocks.N.msgs.N.msgbar:fb": "The 'Write a comment…' box at the bottom of the post.",
    "blocks.N.msgs.N.msgTyped:fb": "A comment typed in the box but not sent yet. Filled in, the send button shows.",
    "blocks.N.tbDash:tb": "Puts these posts in the Tumblr app's dashboard, with the top bar and buttons. It needs the Tumblr CSS as well as Old Style Tumblr Posts.",
    "blocks.N.tbOld:tb": "New style is Tumblr from 2018, with each reblog under the one before. Old style nests each reblog in a box and needs the Old Style Tumblr Posts CSS.",
    "blocks.N.top:tb": "The bar along the top of the phone, with the Tumblr logo.",
    "blocks.N.tbTabs:tb": "The Following, For you and Your tags tabs under the top bar.",
    "blocks.N.tbTab:tb": "Which tab is underlined.",
    "blocks.N.tbNav:tb": "The row of buttons along the bottom of the phone: home, search, communities, activity and profile.",
    "blocks.N.tbNavOn:tb": "Which button is lit up, for the page the POV character is on.",
    "blocks.N.msgs.N.from:tb": "Who posted it (on a reblog, who reblogged it). Their blog goes in the line at the top. 'Extras' has more.",
    "blocks.N.msgs.N.acc:tb": "If this character has more than one Tumblr blog in their profile, pick which one posted this.",
    "blocks.N.msgs.N.time:tb": "How long ago it was posted, like '2h ago', next to the name at the top.",
    "blocks.N.msgs.N.title:tb": "A title in big letters, above the rest of the post.",
    "blocks.N.msgs.N.text:tb": "What they posted, a paragraph per line (on a reblog, what's added). [photos] or [picture 2] places pictures. # starts a heading. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.oldStyle:tb": "Shows this post the old way, with each reblog in a box inside the next. It needs the Old Style Tumblr Posts CSS too.",
    "blocks.N.msgs.N.rbQuiet:tb": "A reblog with nothing added. The top line says who reblogged it from whom, in grey. Pick both blogs here.",
    "blocks.N.msgs.N.rbFrom:tb": "The blog this was reblogged from. On old style it's worked out from the reblog before, so only fill it in to change it.",
    "blocks.N.msgs.N.noTop:tb": "The line at the top with the blog's picture and name. Untick it to start the post with its words.",
    "blocks.N.msgs.N.reblog:tb": "A little green reblog arrow on their picture, for a reblog. New style only.",
    "blocks.N.msgs.N.follow:tb": "A Follow button by the name. On old style it's a small grey plus.",
    "blocks.N.msgs.N.checks:tb": "Checkmarks after the name, like the ones from Tumblr's shop. New style only. If their profile has some too, both show.",
    "blocks.N.msgs.N.side:tb": "On a wide screen, the blog's picture sits outside the post, on the left, like the old desktop dashboard.",
    "blocks.N.msgs.N.tbChain.N.who:tb": "Who wrote this part. The first is the original post, and each after it is a reblog with something added. The blog at the top of the post comes last.",
    "blocks.N.msgs.N.tbChain.N.text:tb": "What they wrote, one paragraph per line. [photos] or [picture 2] places pictures, and # starts a heading. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.tbChain.N.time:tb": "How long ago they posted it, next to their name.",
    "blocks.N.msgs.N.tbChain.N.reblog:tb": "A little green reblog arrow on their picture.",
    "blocks.N.msgs.N.tbChain.N.follow:tb": "A Follow button by their name.",
    "blocks.N.msgs.N.tbChain.N.checks:tb": "Checkmarks after their name, like the ones from Tumblr's shop. If their profile has some too, both show.",
    "blocks.N.msgs.N.photos.N.url:tb": "A picture in the post. " + PIC,
    "blocks.N.msgs.N.photos.N.alt:tb": ALT,
    "blocks.N.msgs.N.photos.N.land:tb": "Tick this if the picture is wider than it is tall, so it isn't squashed.",
    "blocks.N.msgs.N.tbChain.N.photos.N.url:tb": "A picture in this part of the post. " + PIC,
    "blocks.N.msgs.N.tbChain.N.photos.N.alt:tb": ALT,
    "blocks.N.msgs.N.tbChain.N.photos.N.land:tb": "Tick this if the picture is wider than it is tall, so it isn't squashed.",
    "blocks.N.msgs.N.tbChain.N.rows:tb": "How many pictures go in each row, top to bottom. '1 2' is one big picture, then two side by side.",
    "blocks.N.msgs.N.vidMode:tb": "'A still with a play button' uses the first picture. 'A video that really plays' needs its embed code or link. Only an original post can have one.",
    "blocks.N.msgs.N.rows:tb": "Pictures per row, top to bottom: 1, 2 or 3. Add w for a wide row or t for a tall one. '1 3w 2w' is one wide, then three wide, then two wide.",
    "blocks.N.msgs.N.tbLead:tb": "A line only readers with the work skin off see, before the pictures, like 'Gifset: 6 gifs'. It gets square brackets.",
    "blocks.N.msgs.N.tbLink:tb": "A link post: a box with the page's picture, title, a line about it and the site. Add its address to make the title a real link.",
    "blocks.N.msgs.N.vDesc:tb": "What happens in the video, in words under it, for readers who can't play it. Leave it empty for none.",
    "blocks.N.msgs.N.tbChain.N.vDesc:tb": "What happens in the video, in words under it, for readers who can't play it. Leave it empty for none.",
    "blocks.N.msgs.N.tbChain.N.vidMode:tb": "'A still with a play button' uses the first picture. 'A video that really plays' needs its embed code or link. Only an original post can have one.",
    "blocks.N.msgs.N.dcVideoSrc:tb": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.dcVideoTitle:tb": "What the video is, for readers using a screen reader.",
    "blocks.N.msgs.N.tbChain.N.dcVideoSrc:tb": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.tbChain.N.dcVideoTitle:tb": "What the video is, for readers using a screen reader.",
    "blocks.N.msgs.N.asks.N.who:tb": "An ask: who sent it, and if they asked or answered. On a reblog it sits with the first post. An old-style post has an ask or reblogs, not both.",
    "blocks.N.msgs.N.asks.N.text:tb": "What they asked, one paragraph per line.",
    "blocks.N.msgs.N.quote:tb": "A quote post: the quote in big letters, then who said it. On an old-style reblog it goes in the first post's box.",
    "blocks.N.msgs.N.chat:tb": "A chat post: one line each, with the name, a colon, then what they said. On an old-style reblog it goes in the first post's box.",
    "blocks.N.msgs.N.hasPoll:tb": "Adds a poll after the words. Polls are new style only: an old style post keeps one it already has.",
    "blocks.N.msgs.N.poll:tb": "One option per line. For a finished or tappable poll, put the percentage after each one, like 'At the rink 31%'.",
    "blocks.N.msgs.N.pollinfo:tb": "The grey line under the poll, like '179 votes · 13 minutes left'.",
    "blocks.N.msgs.N.pollKind:tb": "'Still open' shows just the options. 'Finished' shows the results. 'Tappable' starts open, and readers tap an option to vote and see the results.",
    "blocks.N.msgs.N.pollShowVote:tb": "Marks the option this blog voted for. Pick it underneath.",
    "blocks.N.msgs.N.pollVote:tb": "Which option gets the reader's vote. Pick 'Whichever one the reader picks' to let them choose, then set the results for each choice.",
    "blocks.N.msgs.N.pollVoter:tb": "A little picture by the option that got the vote, for whoever voted.",
    "blocks.N.msgs.N.pollPick.N.N:tb": "Each option the reader might pick gets its own results, so they don't have to match. An empty box uses the poll's own percentage.",
    "blocks.N.msgs.N.pollPickInfo.N:tb": "The votes line under this pick's results. Leave it empty to use the line under the poll, with one more vote.",
    "blocks.N.msgs.N.tbChain.N.acc:tb": "If this character has more than one Tumblr blog in their profile, pick which one wrote this part.",
    "blocks.N.msgs.N.source:tb": "Who said the quote, shown under it after a dash.",
    "blocks.N.msgs.N.tbTags:tb": "Tags along the bottom of the post, each starting with #.",
    "blocks.N.msgs.N.noStats:tb": "The row along the bottom with the buttons (and on old style, the notes).",
    "blocks.N.msgs.N.noReplies:tb": "The replies button in the bottom row.",
    "blocks.N.msgs.N.noShare:tb": "The share arrow on the right of the bottom row.",
    "blocks.N.msgs.N.replies:tb": "The numbers by the buttons. Leave one empty for no number. On old style there are no numbers, and the three add up to the notes.",
    "blocks.N.msgs.N.notesWay:tb": "'Add up replies, reblogs, likes' works out the notes from those numbers. 'Just a total' is one notes number, for a post from old Tumblr.",
    "blocks.N.msgs.N.notes:tb": "How many notes, like '4,812'. Leave it empty for no notes.",
    "blocks.N.msgs.N.notesDate:tb": "The date after the notes, like 'Mar 16th, 2014'.",
    "blocks.N.msgs.N.via:tb": "A grey line saying where the post came from: another blog, a website, or the app it was posted with, like 'via Tumblr for iPhone'.",
    "blocks.N.msgs.N.tbLike:tb": "Readers can click the heart to like the post: it fills in red, and the likes (on old style, the notes) go up by one.",
    "blocks.N.msgs.N.liked:tb": "Starts with the heart already red, as if the POV character has liked it. A click un-likes it.",
    "blocks.N.msgs.N.btnsTop:tb": "Very old Tumblr: the reblog and like buttons sit at the top right of the post, not the bottom.",
    "blocks.N.msgs.N.dateTop:tb": "Very old Tumblr: the date sits at the top right of the post.",
    "blocks.N.msgs.N.likeClick:tw": "Readers can click the heart to like the tweet: it turns red and the number goes up by one.",
    "blocks.N.msgs.N.liked:tw": "Shows the heart already red, as if the POV character has liked it. If readers can click it, a click un-likes it.",
    "blocks.N.msgs.N.views:tw": "The views number, like '71K'. Leave it empty for the views button with no number, or type '-' to leave the button out.",
    "blocks.N.msgs.N.saveClick:tw": "Readers can click the bookmark button to save the tweet, and it turns blue.",
    "blocks.N.msgs.N.saved:tw": "Turns the bookmark button blue, as if the POV character has saved the tweet.",
    "blocks.N.msgs.N.date:tw": "The grey line at the bottom, like '8:23 AM · 11 May 23' on a tweet opened on its own. Leave it empty for a reply or a tweet on a feed.",
    "blocks.N.msgs.N.poll:tw": "One option per line. For a finished or tappable poll, add the percentage, like 'Montreal 58%' or 'Boston 3.2%'.",
    "blocks.N.msgs.N.pollShowVote:tw": "Puts a tick on the option this account voted for. Pick the option underneath.",
    "blocks.N.msgs.N.warn:tw": "Hides the pictures behind a grey 'Sensitive content' warning, which readers click to see them.",
    "blocks.N.msgs.N.pollPick.N.N:tw": "The results the reader sees after picking this option. Make their pick win, lose or draw. Decimals like '3.2' work.",
    "blocks.N.msgs.N.pollPickInfo.N:tw": "The votes line under this pick's results. Leave it empty to use the line under the poll, with one more vote.",
    // Twitter/X DMs (helpKind "dm"; anything not here uses the chat help)
    "blocks.N.title:dm": "The name at the top, under the picture. In a chat between two people, it's the other person's name. In a group, it's the group's name.",
    "blocks.N.nav:dm": "The row of X buttons along the very bottom of the app, with the chat button picked.",
    "blocks.N.badge:dm": "The number in the blue circle on the bell, for new notifications. Leave it empty for none.",
    "blocks.N.msgs.N.from:dm": "Who wrote it, or a date or notice line. The big box is the message. 'Extras' has replies, reactions, Seen, voice messages and pictures.",
    "blocks.N.msgs.N.replyTo:dm": "Pick an earlier message to reply to it. It shows 'Replied to' and the name, then that message in an outlined bubble, above this one.",
    "blocks.N.msgs.N.waReacts:dm": "Emoji reactions under the bubble, like '😂' or '👍 😂'. 'Count' is how many reacted.",
    "blocks.N.msgs.N.status:dm": "The small word under the POV character's last message: 'Sent', or 'Seen' once the other person has read it.",
    "blocks.N.msgs.N.voice": "Makes it a voice message, with a play button and sound bars. Type how long it is, like '0:14'.",
    "blocks.N.msgs.N.voice:dm": "Adds a voice message bubble, with a play button and sound bars. Type how long it is, like '0:02'.",
    "blocks.N.msgs.N.fwd": "Puts a small grey 'Forwarded' label with an arrow at the top of the bubble, as if this message was passed on from another chat.",
    "blocks.N.msgs.N.call": "Turns the message into a call bubble with a phone or video icon. The arrow shows who rang. The message words aren't used.",
    "blocks.N.msgs.N.missed": "A red icon and 'Missed voice call' or 'Missed video call', with 'Tap to call back' instead of how long it lasted.",
    "blocks.N.msgs.N.callLen": "How long the call lasted, like '44 secs', '1 min' or '1 hr'.",
    "blocks.N.msgs.N.callTitle": "The bold line in the call box. Leave it empty for the usual words, or pick or type your own.",
    "blocks.N.msgs.N.call:call": "Turns the message into a call box, with a round phone or video icon. It sits on the side of whoever rang. The message words aren't used.",
    "blocks.N.msgs.N.missed:call": "Makes the title red, like a missed call, and 'Missed' goes in front of the usual title.",
    "blocks.N.msgs.N.callLen:call": "The small grey line under the title: how long the call lasted, or the time it came in. Leave it empty to leave the line off.",
    "blocks.N.msgs.N.callBack": "Adds a 'Call back' line at the bottom of the call box.",
    // Discord (helpKind "dc"; anything not here uses the chat help)
    "blocks.N.chan:dc": "A server channel has a # before its name, and a locked one has a padlock. 'No header' leaves the top off, for a few messages on their own.",
    "blocks.N.chan:dcdm": "A DM shows the other person's name at the top. A group DM shows the group's name and picture. 'No header' leaves the top off.",
    "blocks.N.title:dcdm": "The name at the top. Leave it empty to use the other person's name. In a group, it's the group's name.",
    "blocks.N.dcBack:dc": "The back arrow at the top left, like on a phone.",
    "blocks.N.dcBadge:dc": "A red badge on the back arrow with how many unread messages there are, like 12. Leave it empty for none.",
    "blocks.N.dcHeadBtns:dc": "The search button at the top right of the header.",
    "blocks.N.dcHeadBtns:dcdm": "The call, video and search buttons at the top right of the header. Pick which ones show.",
    "blocks.N.headSet:dc": "Which of the header's buttons show, from left to right.",
    "blocks.N.dcCall:dc": "Turns the call button green for a call that's going on, or swaps it for a red hang up button while you're in the call.",
    "blocks.N.nameColour:dc": "The colour of the name at the top. 'Plain' is Discord's normal colour.",
    "blocks.N.dcGame:dc": "A small line under their name at the top, with a game controller, like 'Playing Scrivener'. Leave it empty for none.",
    "blocks.N.callVideo:dc": "Their video, top right. Describe it below, starting 'Video:'.",
    "blocks.N.callBox:dc": "A box over the top right of the chat, as if a call is going on.",
    "blocks.N.callMode:dc": "'Grey box with their avatar' is a call with the camera off. 'A picture' is a still of their video. 'A real video' plays: paste its embed code or link.",
    "blocks.N.callVideoSrc:dc": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.callVoiceWho:dc": "Whose avatar is on the tile: the other person, the POV character, or anyone in the cast. It uses their picture, or their colour and initials.",
    "blocks.N.callSpeaking:dc": "A green ring round the picture, for whoever's talking.",
    "blocks.N.online:dc": "The small grey line under a group's name, like '1 Online'. Leave it empty for none.",
    "blocks.N.groupPics:dc": "The group's picture at the top: one person's, or two overlapping. Pick them from the cast.",
    "blocks.N.startText:dc": "The line under the group's name at the very start of the group.",
    "blocks.N.startOpts:dc": "The big buttons under the welcome line, like 'Add Members' or 'Invite Link', each with its icon and an optional grey line under it.",
    "blocks.N.pov:dc": "Whose phone it is: the point of view (POV) character. A gold @mention lights up for them, and a DM is with someone else.",
    "blocks.N.dmWith:dc": "Who the DM is with: their picture and name go at the top. Leave it on 'The other person in the chat' to use whoever isn't the POV character.",
    "blocks.N.startHandle:dc": "The username under their name at the start of the DM. Leave it empty to use the one from their profile.",
    "blocks.N.startServers:dc": "The line about the servers you're both in, like '3 Mutual Servers'. Leave it empty for none.",
    "blocks.N.startFaceList:dc": "The server icons before 'Mutual Servers'. Each one is an emoji, or a picture link with a description.",
    "blocks.N.startBtnList:dc": "The buttons under the mutual servers, like 'Add Friend' or 'Block', each grey, blue or red.",
    "blocks.N.theme:dc": "A light or dark Discord window.",
    "blocks.N.scroll:dc": "For a long chat. 'Scroll inside the window' keeps it a set height and readers scroll the messages, and 'Show it all' shows every message at once.",
    "blocks.N.dcTags:dc": "Shows each person's server tag after their name, if their profile or cast box has one.",
    "blocks.N.dcEmojis:dc": "One per line: name, picture link, description. Type :name:.",
    "blocks.N.msgs.N.dcEmo:dc": "A server emoji: a little picture in place of an emoji. Paste its link and describe it. It goes where :1: is in the message. On its own, it's big.",
    "blocks.N.altPics": "Uses someone's generic alt in this chat only. One per line: their name, a colon, and the alt's name from their profile, like Luca: juniors.",
    "blocks.N.povAny": "Adds pov- and their name to the box, for rules in a profile's Advanced Profile Options, like a name saved on Ilya's phone.",
    "blocks.N.dcFootBtns:dc": "The gift, emoji and voice buttons beside the chat box.",
    "blocks.N.callBar:dc": "The bottom of the screen during a call: the POV character's profile box, then the call bar with the mic, speaker and hang up buttons.",
    "blocks.N.profBox:dc": "The POV character's box above the call: picture, dot, name and status. Pick whose it is, then the dot.",
    "blocks.N.profText:dc": "A short line under the POV character's name, like a custom status.",
    "blocks.N.callWith:dc": "Who's on the other end of the call: their picture and name go in the call bar.",
    "blocks.N.callName:dc": "Who or what they're calling: the person, the group or the voice channel. Leave it empty to use the chat's own name.",
    "blocks.N.callMuted:dc": "Crosses out the mic button.",
    "blocks.N.dcStatus": "The dot on the corner of their picture. Offline is a grey ring.",
    "blocks.N.title:dc": "The channel's name, like 'general'. In a DM, leave it empty to use the other person's name.",
    "blocks.N.sub:dc": "The channel's description, after its name at the top. Leave it empty for none.",
    "blocks.N.bar:dc": "The 'Message #general' box at the bottom. It says the channel's name, or the other person's in a DM.",
    "blocks.N.msgs.N.anim": "The three dots bounce, like someone typing right now. Without the tick they stay still.",
    "blocks.N.msgs.N.animCol": "'Usual colour' is white on a blue or purple bubble and grey everywhere else. Pick grey or white to set it yourself.",
    "blocks.N.typersAnimCol": "'Usual colour' is grey. Pick grey or white to set it yourself.",
    "blocks.N.typersAnim": "The three dots in the 'is typing' line bounce. Without the tick they stay still.",
    "blocks.N.typers:dc": "Adds the '... is typing' line under the chat box, with the typing dots. Four or more people becomes 'Several people are typing...'.",
    "blocks.N.msgs.N.from:dc": "Who wrote it, or a date, NEW or join line. Then the message, and the time by the name. With no time, it joins the message before from the same person.",
    "blocks.N.msgs.N.from:dcnew": "A red line with NEW on it, to show where the new messages start. Type a date in the box to put it on the same line, or leave it empty.",
    "blocks.N.msgs.N.from:dcjoin": "Discord's join line, like 'Welcome, BugsPunny. We hope you brought pizza.' Pick who joined and type the line: their name is coloured for you.",
    "blocks.N.msgs.N.from:dccall": "A call in a DM. The box is its title, like 'Call Ended' or 'Missed call from irozanov'. Under it go how long, when and who was in it.",
    "blocks.N.msgs.N.from:dcrenamed": "Discord's rename line. Type it as it shows, like 'PoseyRosey changed the group name: **Car of Doom**.' The last box is the time.",
    "blocks.N.msgs.N.dcfmt:dc": "The buttons type Discord's own marks for you, like ||spoiler||, `code`, &lt;@name&gt; for a mention and &lt;#name&gt; for a channel. You can type them too.",
    "blocks.N.dcStart:dc": "The top of a DM: their picture, name and username, then 'This is the beginning...'. It all comes from the cast. It usually goes before a date line.",
    "blocks.N.msgs.N.voice:dc": "A voice message with a play button and sound bars. Type its length, like '0:15'. The choices set how long the bars are and how much is played.",
    "blocks.N.msgs.N.fwd:dc": "Puts the whole message in a forwarded box, with 'Forwarded' at the top: its words, quote, pictures, link card or voice message all go inside.",
    "blocks.N.msgs.N.fwdFrom:dc": "Where a forwarded message came from, and when, like '📚 Fic Rec Corner • 06:33'. The > is added for you. Leave it empty for none.",
    "blocks.N.msgs.N.bot:dc": "Adds the blue BOT tag after the name. It goes on the first message under a name.",
    "blocks.N.msgs.N.replyTo:dc": "Pick an earlier message to reply to. Its picture, name and the start of what it said go in a line above this message's name.",
    "blocks.N.msgs.N.dcQuote:dc": "Shows the message as a quote, with a grey bar down the side, like typing > first in Discord.",
    "blocks.N.msgs.N.link.site:dc": "The box Discord adds under a link. Every line is optional. Put the link itself in the message, as a fake link.",
    "blocks.N.msgs.N.dcReacts:dc": "Each reaction: an emoji or server emoji, and how many used it. Tick 'Yours' if the POV character did too, for a blue outline.",
    // Instagram DMs (helpKind "igdm"; anything not here uses the chat help)
    // Messenger (helpKind "fbm"; anything not here uses the chat help)
    "blocks.N.group:fbm": "Tick this for a group chat. Each run of messages from someone else gets their name over it, like Messenger does.",
    "blocks.N.title:fbm": "The name at the top. In a chat between two people, leave it empty to use the other person's name. In a group, it's the group's name.",
    "blocks.N.msgs.N.from:fbm": "Who wrote it, or a date or notice line. The big box is the message. 'Extras' has a reaction and who's seen it.",
    "blocks.N.sub:fbm": "The small grey line under the name, like 'Active now' or 'Active 2h ago'. Delete it if you don't want one.",
    "blocks.N.online:fbm": "The little green dot on the picture at the top, for someone who's online right now.",
    "blocks.N.bar:fbm": "The message bar at the bottom, with the camera, photo and microphone buttons and the thumbs up. Empty, it shows 'Aa'.",
    "blocks.N.msgs.N.text:fbm": "The message. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.seenBy:fbm": "Who has seen it, by cast name, with commas, like 'Rose, Shane'. Their little pictures show under it. Leave it empty for none.",
    "blocks.N.pics:fbm": "Puts each person's round picture beside their messages, by the last one in a run, like the real app. Untick it for just the bubbles.",
    "blocks.N.msgs.N.waReacts:fbm": "Emoji reactions on the bubble's bottom corner, like 😆 or ❤️😂. 'Count' is how many reacted, if more than one.",
    "blocks.N.group:igdm": "Tick this for a group chat. Each run of messages from one person gets their name above it and their picture beside it.",
    "blocks.N.pics:igdm": "In a group, puts each person's round picture beside the last of their messages in a row, like the real app.",
    "blocks.N.app:igdm": "Adds the back arrow and the call buttons at the top, like the real app. Pick a message bar too, to finish it off.",
    "blocks.N.headPic:wa": "Their round picture in the green bar, before the name. Untick it and the name moves up next to the back arrow.",
    "blocks.N.headPic:imsg": "Puts their round picture above their name: their profile picture, or their cast colour and initials.",
    "blocks.N.gpTwo": "Two people's round pictures, overlapping, in place of one group picture. Pick who below, or let it pick.",
    "blocks.N.gpHead:imsg": "A round picture for the group before its name. Set it up below, or take it from a group profile.",
    "blocks.N.gpHead:igdm": "One round picture for the group in place of the two faces. Set it up below, or take it from a group profile.",
    "blocks.N.headPic:igdm": "Puts a round picture before the name at the top. A group gets two, overlapping, like Instagram does.",
    "blocks.N.title:igdm": "The name at the top. In a chat between two people, leave it empty to use the other person's username. In a group, it's the group's name.",
    "blocks.N.sub:igdm": "The small line under the name, like 'Active now', or '2 active 2h ago' in a group. Delete it for none.",
    "blocks.N.chev:igdm": "The little > after a group's name, which opens the group's details in the real app.",
    "blocks.N.tick:igdm": "The blue tick for a verified account. If their profile has one too, they'll get two: take it off in the profile.",
    "blocks.N.faces.N:igdm": "Whose pictures go at the top. Leave it on 'The next person in the chat' and it picks for you, in the order they first send a message.",
    "blocks.N.bar:igdm": "The 'Message...' box at the bottom.",
    "blocks.N.msgs.N.from:igdm": "Who wrote it, or a date or notice line. The big box is the message. 'Extras' has shared posts and the Seen line.",
    "blocks.N.msgs.N.replyTo:igdm": "Pick an earlier message to reply to it. It shows who replied to who, like 'Shane replied to you', then that message faded, above this one.",
    "blocks.N.msgs.N.link.url:igdm": "A link card: the page's picture, its title and the website. Only the website's name shows, so the rest of the address can be anything.",
    "blocks.N.msgs.N.postMore.N.url:igdm": "Another picture makes the post a carousel. " + PIC,
    "blocks.N.msgs.N.attach:igdm": "A message can share one thing: a post or reel, a link card, or a story. Pick one and its boxes appear.",
    "blocks.N.msgs.N.postLand:igdm": "Tick this if the picture is wider than it is tall, so it fills a reel's height instead of being squashed.",
    "blocks.N.msgs.N.photos.N.url:igdm": "A photo in the chat. Up to four share a bubble. " + PIC,
    "blocks.N.msgs.N.waReacts:igdm": "The emoji on the bubble. One kind, like '😂', shows the faces of who reacted. More than one kind, like '💀❤️', shows them all with a count.",
    "blocks.N.msgs.N.waCount:igdm": "How many reacted. Leave it empty to count the people picked below. Only three faces fit, so the rest show as '+2' (or however many).",
    "blocks.N.msgs.N.faces:igdm": "Pick everyone who reacted, from the cast. Their faces go by the emoji, and their names are hidden there for readers with the work skin off.",
    "blocks.N.msgs.N.status:igdm": "The small grey line under the message: 'Seen', 'Sent', or 'Seen by 3' in a group. Usually only on the POV character's last message.",
    "blocks.N.html": "Type or paste your story. Select words and press a button to format them. To change a picture, click it. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.label:story": "A name for this bit of the story, just for you, like 'Opening scene'. It shows when the box is folded up, and it isn't in the HTML.",
    "blocks.N.pov:ig": "Whose phone it is: the point of view (POV) character. Their picture goes first in the Stories row, as 'Your story'.",
    "blocks.N.top:ig": "The top bar: the +, the Instagram logo and the heart. 'With the red dot' adds the little dot that means there's something new.",
    "blocks.N.igStories:ig": "The row of story circles under the top bar. It's on to start with. It takes up room, so untick it if the story doesn't need it.",
    "blocks.N.myStory:ig": "Puts the POV character's own circle first in the Stories row, with a grey ring and a little +.",
    "blocks.N.stories:ig": "One circle per line. A cast name uses their picture, any other username a grey circle. Add '(close)' for the green ring, or '(seen)' for no ring.",
    "blocks.N.scroll:ig": "Once it's taller than a phone screen it scrolls. 'Show it all' makes it as long as it needs to be.",
    "blocks.N.msgs.N.from:ig": "Who posted it, then the time, like '2 hours ago'. 'Verified' adds a tick (one from a profile makes two), 'Stories ring' the ring, 'Private' a padlock.",
    "blocks.N.msgs.N.text:ig": "The caption, under the buttons. It starts with their username by itself. #hashtags go blue, and a new line here is a new line in the caption.",
    "blocks.N.msgs.N.photos.N.url:ig": "The photo. More than one makes a carousel. " + PIC,
    "blocks.N.msgs.N.photos.N.alt:ig": ALT,
    "blocks.N.msgs.N.photos.N.desc:ig": "No picture? Describe it here instead, and the words show in a grey box where the photo would be.",
    "blocks.N.msgs.N.photos.N.land:ig": "Tick this if the picture is wider than it is tall, so it fills the shape without squashing.",
    "blocks.N.era:ig": "'Instagram now' is today's look. The Classic looks need their own CSS: 'Copy the skin CSS' adds it.",
    "blocks.N.script:ig": "One post per line: the name, a colon, then the caption, like 'Rose: made enough for the whole committee'. Then press 'Add these posts'.",
    "blocks.N.igScript:ig": "The old Instagram logo, in joined-up handwriting, in place of today's.",
    "blocks.N.igAppIcon:ig": "The little camera on the left of the top bar (on the 2012 look, the 2010 app icon).",
    "blocks.N.igIcon:ig": "The button on the right of the top bar.",
    "blocks.N.igNav:ig": "The row of buttons along the bottom of the phone.",
    "blocks.N.igTab:ig": "Which button is lit up, for the page the POV character is on.",
    "blocks.N.igSearch:ig": "A magnifying glass in place of the Explore star, like the app from 2015.",
    "blocks.N.igAdd:ig": "A + in the middle in place of the camera.",
    "blocks.N.povCls": "Shows the names and pictures as the POV character has them saved, if their profile has any. Untick it to use everyone's own names and pictures.",
    "blocks.N.msgs.N.song:ig": "Puts a music note before the line under the name, for a song. Type it like 'Boney M. - Rasputin'.",
    "blocks.N.msgs.N.noStats:ig": "The row of buttons under the photo.",
    "blocks.N.msgs.N.noSave:ig": "The save button on the right of the row of buttons.",
    "blocks.N.msgs.N.liked:ig": "Shows the heart already red, as if the POV character has liked it.",
    "blocks.N.msgs.N.likesCount:ig": "The number in the likes line under the buttons, in full, like '12,140', if it isn't the same as Likes.",
    "blocks.N.msgs.N.faces.N:ig": "Whose little pictures go in the 'Liked by' line, up to three.",
    "blocks.N.msgs.N.likedBy:ig": "The name after 'Liked by'. Leave it empty to use the first face's username.",
    "blocks.N.msgs.N.capName:ig": "The name before the caption. Leave it empty to use their username.",
    "blocks.N.msgs.N.collabs.N.as:ig": "The name shown for this account. Leave it empty to use their username.",
    "blocks.N.msgs.N.collabs.N.tick:ig": "The blue tick for a verified account. If their profile has one too, they'll get two: take it off in the profile.",
    "blocks.N.msgs.N.vidMode:igdm": "'A still with a play button' shows the picture with a play button. 'A video that really plays' needs its embed code or link below.",
    "blocks.N.msgs.N.storyText:igdm": "A story someone shared into the chat, in an outlined box. Anything typed in the message box goes in a bubble under it.",
    "blocks.N.msgs.N.editedFrom:igdm": "What the message said before it was edited. Readers hover over or tap the message to see it.",
    "blocks.N.msgs.N.postBy:igdm": "Whose post or reel was shared. Their picture and name go at the top of it.",
    "blocks.N.msgs.N.postAcc:igdm": "For someone who isn't in the cast: their username, the letter in their circle, and the circle's colour.",
    "blocks.N.msgs.N.postShare:igdm": "A share button beside the shared post.",
    "blocks.N.msgs.N.postSave:igdm": "A save button beside the shared post.",
    "blocks.N.msgs.N.postImg:igdm": "The shared post's picture. " + PIC,
    "blocks.N.msgs.N.postAlt:igdm": ALT,
    "blocks.N.msgs.N.postDesc:igdm": "No picture? Describe it here instead, and the words show where the picture would be.",
    "blocks.N.msgs.N.postCap:igdm": "The shared post's caption, under the picture. Reels usually have none.",
    "blocks.N.msgs.N.faces.N:igdm": "Who reacted, picked one by one. Their faces show by the emoji.",
    // video, in any app
    // Discord
    "blocks.N.msgs.N.callLen:dc": "The grey line under the call: how long it lasted and when, like 'an hour – 05/10/2026 14:40'. For a call going on now, like '00:00:06 – Tap to join'.",
    "blocks.N.msgs.N.ongoing:dc": "A call that's still going on, with a green phone and a Join button, in place of one that's ended.",
    "blocks.N.msgs.N.callFaces.N:dc": "Who was in the call. Their little pictures go under it.",
    "blocks.N.msgs.N.missed:dc": "A missed call: the phone goes red, and the pictures of who was in it are left off.",
    "blocks.N.msgs.N.dcReplyWho:dc": "A reply to a message from before the chat starts: pick who sent it, and type what they said in the box beside it.",
    "blocks.N.msgs.N.dcReplyText:dc": "What they said in the message being replied to.",
    "blocks.N.msgs.N.dcReplyMe:dc": "For a reply to the POV character: the message lights up gold, like a ping.",
    "blocks.N.msgs.N.dcQuoteText:dc": "A quote after the message's words, with a grey bar down the side, like typing > first. One paragraph per line.",
    "blocks.N.msgs.N.dcAfter:dc": "More words after the quote, back to normal.",
    "blocks.N.msgs.N.jumbo:dc": "For a message that's just an emoji or two: shows them big.",
    "blocks.N.msgs.N.editedFrom:dc": "What the message said before it was edited. Readers hover over or tap the message to see it.",
    "blocks.N.msgs.N.photos.N.spoiler:dc": "Blurs the picture until readers click it.",
    "blocks.N.msgs.N.link.siteCls:dc": "The coloured bar down the side of the card, for the site it's from.",
    "blocks.N.msgs.N.link.alt:dc": ALT,
    "blocks.N.msgs.N.link.vidMode:dc": "'A still with a play button' shows the picture with a play button. 'A video that really plays' needs its embed code or link below.",
    "blocks.N.startFaceList.N.emoji:dc": "A server icon: an emoji, or a picture link with a description.",
    "blocks.N.startFaceList.N.alt:dc": ALT,
    "blocks.N.startBtnList.N.text:dc": "A button at the start of the DM, like 'Add Friend'. Pick its colour beside it.",
    // chats
    "blocks.N.gp.showInitials": "Letters in the group's coloured circle. Leave the box empty to use the first letter of the group's name, or untick it for an empty circle.",
    "blocks.N.gp.initials": "The letters in the group's circle, like 'RD'.",
    "blocks.N.gp.alt": "A few words saying what's in the group's picture, for screen readers.",
    "blocks.N.plainNames": "Writes the cast list's names by the messages as plain words, in place of the names from the profiles.",
    "blocks.N.msgs.N.noReplyLine": "The small grey line above a reply, like 'Ilya replied'. Type your own words in the box beside it, or leave it empty for the usual line.",
    "blocks.N.msgs.N.editedFrom": "What the message said before it was edited. Readers hover over or tap the message to see it.",
    "blocks.N.msgs.N.link.url:tw": "The card a tweet gets with a link in it. Fill in the address, title and picture. Only the website shows, like nhl.com.",
    "blocks.N.msgs.N.link.showUrl:tw": "Puts the whole address at the end of the tweet's words too, in blue, the way the app shows it.",
    "blocks.N.msgs.N.link.title": "The page's title, in bold on the card.",
    "blocks.N.msgs.N.link.desc": "A line or two from the page, under the title.",
    "blocks.N.msgs.N.link.img": "The card's picture. " + PIC,
    "blocks.N.msgs.N.link.alt": ALT,
    "blocks.N.msgs.N.link.video": "In place of the picture. Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed.",
    "blocks.N.msgs.N.link.imgdesc": "No picture? Describe it here (or describe the video), and the words show where the picture would be.",
    "blocks.N.msgs.N.vidMode": "'A still with a play button' shows the picture with a play button. 'A video that really plays' needs its embed code or link below.",
    "blocks.N.msgs.N.photos.N.vidMode": "'A still with a play button' shows the picture with a play button. 'A video that really plays' needs its embed code or link below.",
    "blocks.N.msgs.N.dcVideoSrc": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.dcVideoTitle": "What the video is, for readers using a screen reader.",
    "blocks.N.msgs.N.photos.N.video": "Paste a normal YouTube (watch, youtu.be or Shorts) or Vimeo link and it becomes the embed. Embed code or a video file link works too.",
    "blocks.N.msgs.N.shape:ig": "'Square' is Instagram's old shape, and 'Tall' is 3 wide by 4 high. Pictures are cut to fit. In a carousel, every photo gets the same shape.",
    "blocks.N.msgs.N.acc:ig": "If this character has more than one Instagram account in their profile, pick which one posted this.",
    "blocks.N.msgs.N.locked:ig": "A padlock after the name, for a private account only its followers can see. Private posts can't be reposted, so the repost button fades out.",
    "blocks.N.msgs.N.under:ig": "The grey line under the name: a place, like 'Ottawa, Ontario', or a song. Tick 'It's a song' for a music note, like 'Boney M. - Rasputin'.",
    "blocks.N.msgs.N.follow:ig": "'Follow link' puts a blue 'Follow' after the name. 'Suggested post' is an account the POV character doesn't follow, with a Follow button.",
    "blocks.N.msgs.N.collabs.N.who:ig": "A post by more than one account. The first two pictures share the circle, and the top says 'and' with one collaborator, or 'and 2 others'.",
    "blocks.N.msgs.N.likes:ig": "The numbers by the buttons. Leave a number empty to show the button with no number, or for reposts, no button at all.",
    "blocks.N.msgs.N.likeClick:ig": "Readers can click the heart to like the post: it turns red and the number goes up by one.",
    "blocks.N.msgs.N.saved:ig": "Readers can always click the bookmark to save the post. Tick this to start it already saved.",
    "blocks.N.msgs.N.likesLine:ig": "'Liked by, with faces' shows up to three little pictures and 'Liked by' the first one 'and others'.",
    "blocks.N.msgs.N.more:ig": "Ends the caption with '... more' in grey, like a long caption cut short in the feed. Type only the part that shows.",
    "blocks.N.msgs.N.viewAll:ig": "A grey 'View all 84 comments' line above the comments, using the number of comments from the buttons.",
    "blocks.N.msgs.N.comments:ig": "One comment per line, starting with who's commenting and a colon. A name from the cast uses their username, and any other name is typed as it is.",
    "blocks.N.msgs.N.tags.N.who:ig": "People tagged in the photo, with a 'Following' or 'Follow' button or none. 'Verified' adds a tick (a profile's makes two), 'Private' a padlock.",
    "cast.N.handle": "Their Twitter/X handle. Leave it empty to use their name with the spaces taken out.",
    "cast.N.tbhandle": "Their Tumblr blog name. Leave it empty to use their name in small letters, with hyphens for spaces.",
    "cast.N.tbsq": "Tumblr pictures are round by default. Tick this for a square with rounded corners instead, like some Tumblr blogs.",
    "cast.N.dctag": "The little badge after their name on Discord: an emoji, then 3 or 4 letters, like ❤️ PUCK. Leave it empty for no tag.",
    "cast.N.dctag:prof": "A server tag for this fic only, like ❤️ PUCK. It doesn't change their profile, and if the profile has a tag, both show.",
    "cast.N.prof.apps.tw.name": "Their name on Twitter/X, if it isn't the same as above. Leave a box empty to use the one above.",
    "cast.N.prof.apps.ig.name": "Their name on Instagram, if it isn't the same as above. Leave a box empty to use the one above.",
    "cast.N.prof.apps.tb.name": "Their name on Tumblr, if it isn't the same as above. Leave a box empty to use the one above.",
    "cast.N.prof.apps.gm.name": "Their name in emails, if it isn't the same as above. Leave it empty to use the one above.",
    "cast.N.prof.apps.wa.name": "Their name in WhatsApp chats, if it isn't the same as above. Leave it empty to use the one above.",
    "cast.N.prof.apps.imsg.name": "Their name in iMessage chats, if it isn't the same as above. Leave it empty to use the one above.",
    "cast.N.prof.apps.fb.name": "Their name on Facebook and Messenger, if it isn't the same as above. Leave it empty to use the one above.",
    "cast.N.prof.apps.gr.name": "Their name on Grindr, if it isn't the same as above. Leave it empty to use the one above.",
    "cast.N.prof.apps.rd.name": "Their name on Reddit, if it isn't the same as above. Leave a box empty to use the one above.",
    "cast.N.prof.apps.dc.name": "Their name on Discord, if it isn't the same as above. Leave a box empty to use the one above.",
    "cast.N.ighandle": "Their username on Instagram. Leave it empty to use their name in small letters.",
    "blocks.N.msgs.N.contact": "Shares someone's contact: a card with their picture and name, and a 'Message' button. Pick them from the cast. The message words aren't used.",
    "blocks.N.mtheme": "Plain email is a simple email window. Gmail, Hotmail, Yahoo Mail and Outlook copy those apps through the years. 'Copy the skin CSS' adds the CSS each needs.",
    "blocks.N.theme:mail": "A light or dark look. Only Plain email, Gmail, the Outlook app from 2018 and the Yahoo Mail app from 2019 have a dark mode.",
    "blocks.N.width:mail": "'Phone width' is a phone. 'Three quarter' is like a computer window (the class " + MAIL_WINDOW + "). 'Full width' fills the page.",
    "blocks.N.scroll:mail": "For a long email. 'Scroll inside the box' keeps it phone-sized and readers scroll the email. 'Show it all' makes the box as long as the email.",
    "blocks.N.photo": "The 2013 Yahoo Mail photo behind the email. Empty for blue.",
    "blocks.N.photoAlt": ALT,
    "blocks.N.darkText": "The text is white, for a dark picture. Tick this for a bright picture: the rows turn pale and the text goes dark, so it's easy to read.",
    "blocks.N.noHeader": "The bar at the very top, with the title and a few buttons.",
    "blocks.N.headBtns": "The little buttons in the title bar, typed in, like '_ X' or 'Inbox · Compose'. Each look starts with its own. Empty the box for none.",
    "blocks.N.title:mail": "The title in the bar at the top. On the plain email, leave it empty to use the subject.",
    "blocks.N.from": "Who sent it. Leave 'Type it in' and type any name or address. Or pick a profile to use its email address.",
    "blocks.N.fromAcc": "One of their extra email addresses (an extra account on the Email app in their profile), or their main one.",
    "blocks.N.fromText": "The sender's email address (or name), just as it shows. It doesn't have to be real.",
    "blocks.N.subject": "The email's subject line. Leave it empty to leave the line out.",
    "blocks.N.to": "Who it went to. Type the addresses or names just as they should show, with commas between them. Leave To and Cc empty to leave the line out.",
    "blocks.N.cc": "Anyone copied in. Leave it empty for no Cc.",
    "blocks.N.atts": "Files attached to the email. Type the file name (and its size, if you like) just as it shows, and pick its icon.",
    "blocks.N.atts.N.name": "The file name, like 'gala-forms.doc (9 KB)'.",
    "blocks.N.atts.N.kind": "The icon beside it: a paperclip, a document or a picture.",
    "blocks.N.body": "The email itself. Leave an empty line between paragraphs; a line with none above it starts a new line. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.sig": "A small grey signature under the email, with a thin line above it. Each line here is a line in the signature. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.reply": "Tick this to show the email it's answering, under the new one, the way emails quote the one before. It starts with 'On (when), (who) wrote:'.",
    "blocks.N.replyWho": "Who wrote the earlier email, like 'Shane Hollander'.",
    "blocks.N.replyDate": "When they wrote it, like '24-01' or 'Mon, Jan 24, 2026 at 9:15 PM'.",
    "blocks.N.replyText": "What the earlier email said. Leave an empty line between paragraphs. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.look": "Which years the look is from, for Hotmail, Yahoo Mail and Outlook. A new theme starts on its newest look.",
    "blocks.N.mails": "One email, or a chain, oldest first. Earlier emails show quoted inside the newest one. With the Gmail theme they show one under another.",
    "blocks.N.mails.N.from": "Who sent it. Leave 'Type it in' and type any name or address. Or pick a profile to use its email address (and, with Gmail, its picture).",
    "blocks.N.mails.N.fromAcc": "One of their extra email addresses (an extra account on the Email app in their profile), or their main one.",
    "blocks.N.mails.N.fromText": "Who sent it, just as it shows. On the newest email it's the From line, so an address fits. On an earlier one it starts the quote, so a name fits.",
    "blocks.N.mails.N.date": "When it was sent, like '05-11, 09:14'. An earlier email's date starts its quote. The newest email's date only shows with the Gmail theme.",
    "blocks.N.mails.N.to": "Who it went to, just as it should show. Only the newest email's To shows (at the top), except with the Gmail theme, where every email has one.",
    "blocks.N.mails.N.cc": "Anyone copied in. Only the newest email's Cc shows. Leave it empty for no Cc.",
    "blocks.N.mails.N.body": "The email itself. Leave an empty line between paragraphs. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.mails.N.atts": "Files attached to this email. On an earlier email they go at the bottom of its quote. Type the file name just as it shows, and pick its icon.",
    "blocks.N.mails.N.atts.N.name": "The file name, like 'seating-plan.doc (9 KB)'.",
    "blocks.N.mails.N.atts.N.kind": "The icon beside it: a paperclip, a document or a picture.",
    "blocks.N.mails.N.name": "With the Gmail theme, their name as the email shows it. Leave it empty to use their cast name.",
    "blocks.N.mails.N.addr": "With the Gmail theme, their email address after their name. It doesn't have to be real. Leave it empty to leave it out.",
    "blocks.N.mails.N.colour": "With the Gmail theme, the colour of the circle with their initials, for a typed-in sender.",
    "blocks.N.noBtns": "The bar of buttons at the bottom, like Reply and Forward.",
    "blocks.N.btns": "The buttons, typed in, one per line. Each look starts with its own.",
    "blocks.N.noTitle": "The subject line at the top, with the star. Untick it if you're only showing replies from further down a thread.",
    "blocks.N.gmLabel": "The little grey label after the subject, like 'Inbox' or 'Work'. Leave it empty for none.",
    "blocks.N.noFooter": "The Reply and Forward buttons at the end of the thread.",
    "blocks.N.gmTop": "The bar at the very top, with the back arrow and the archive, delete, unread and menu buttons, like the Gmail app.",
    "blocks.N.gmReact": "A smiley face before the reply button on every email, for adding an emoji reaction, like the newer Gmail app.",
    "blocks.N.gmRound": "A round smiley button after Reply and Forward, like the newer Gmail app.",
    "blocks.N.mails.N.gmMore": "Hides this email behind a grey number, like the middle of a long Gmail thread. Tick emails next to each other. Not for the first or last one.",
    "blocks.N.mails.N.gmCount": "The number in the circle. It's how many emails are hidden unless you type another, for a thread that's longer than the emails you wrote out.",
    "blocks.N.mails.N.gmOpen": "Readers can click the folded email to open it up and read the whole thing, and click its top line to fold it again. Untick it to keep it folded.",
    "blocks.N.mails.N.folded": "With the Gmail theme, folds this email up like an older one in a thread: the sender, date and first two lines in grey. Nothing you type is lost.",
    "blocks.N.noReplyAll": "The Reply all button in the middle. Untick it when the email only went to one person."
  };
  // the same help on every app's circle colour tick
  MP.WALLS.forEach(function (k) { HELP["cast.N.prof.walls." + k + ".mode"] = "Default keeps the app's own background. Or an image, a colour, or a gradient of two colours, behind chats on their phone."; });
  MP.APPS.forEach(function (a) { ["look", "ini"].forEach(function (k) { HELP["cast.N.prof.apps." + a.key + "." + k] = HELP["cast.N.prof.apps.N." + k]; }); });
  // a Facebook comment's help, at every depth of replies
  ["from", "time", "reacts", "author", "text", "more"].forEach(function (k) {
    var x = { from: "Who wrote this comment. Their picture and name come from the cast.", time: "When, like '1h' or '58m'. It goes first on the line under the comment.",
      reacts: "The reactions on the comment, like '❤️ 2'. They show on the right of the line under it. Leave it empty for none.",
      author: "Tick this for the 'Author' badge after their name, when the person who posted comments.",
      text: "What they said. @ and a cast name goes bold and blue. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
      more: "A line under this comment, like 'View 4 more replies'. Leave it empty for none." }[k];
    for (var d = 0, q = "blocks.N.msgs.N.cms.N"; d < 8; d++, q += ".replies.N") HELP[q + "." + k + ":fb"] = x;
  });
  // Reddit: photos, videos and link cards work like Facebook's, so they share its help
  ["photos.N.url", "photos.N.land", "fbPortrait", "vDesc", "dcVideoSrc", "dcVideoTitle", "fbLTitle", "fbLUrl", "fbLDesc", "fbLHref", "fbLVid", "fbLVideo", "fbLVTitle", "fbLImg", "fbLAlt", "fbLImgDesc", "photos.N.title", "fbTall", "fbMore", "vidMode"].forEach(function (k) {
    HELP["blocks.N.msgs.N." + k + ":rd"] = HELP["blocks.N.msgs.N." + k + ":fb"];
  });
  Object.assign(HELP, {
    "blocks.N.theme:rd": "A light or dark Reddit.",
    "blocks.N.scroll:rd": "For a long thread or page. 'Scroll inside the phone' keeps it a set height and readers scroll inside it, and 'Show it all' shows everything at once.",
    "blocks.N.rdSub:rd": "The subreddit's name, without the r/, like hockey.",
    "blocks.N.rdSubCol:rd": "The colour of the subreddit's round picture.",
    "blocks.N.rdSubIni:rd": "The letter on the subreddit's picture. Leave it empty for the first letter of its name.",
    "blocks.N.rdBanner:rd": "A banner over the top bar. Empty for just the colour.",
    "blocks.N.rdBar:rd": "The colour of the bar at the top (on a subreddit's page, the banner): black, white, or one of the cast colours.",
    "blocks.N.rdPale:rd": "Turns the bar's words and icons black, for a pale bar or a bright one like Reddit's blue. It ticks itself when you pick white.",
    "blocks.N.rdHere:rd": "The small line under the subreddit's name at the top, like '2.1k people are here'. Leave it empty for none.",
    "blocks.N.pov:rd": "Whose picture goes at the top right, as if it's their phone. Pick 'Nobody's' to leave it out.",
    "blocks.N.rdJump:rd": "The round arrow button near the bottom, for jumping to the next comment.",
    "blocks.N.rdJoin:rd": "The 'Join the conversation' box at the bottom of the thread.",
    "blocks.N.rdTyped:rd": "A comment typed in the box but not sent yet. Filled in, the box opens up and the send button shows.",
    "blocks.N.rdOn:rd": "Adds 'Commenting on' and the post's title above the typed comment, the way the app shows it.",
    "blocks.N.rdAbout:rd": "The subreddit's picture, name, members and button at the top of its page, with the line about it.",
    "blocks.N.rdMembers:rd": "How many members, like 2.1M. Leave it empty for none.",
    "blocks.N.rdOnline:rd": "How many are online now, like 4.8k. It goes after the members. Leave it empty for none.",
    "blocks.N.rdBtn:rd": "The button beside the name: Joined, Join, or none.",
    "blocks.N.rdDesc:rd": "A line about the subreddit, under its name. Leave it empty for none.",
    "blocks.N.rdSort:rd": "How the posts are sorted, like Best, Hot or New. Leave it empty for none.",
    "blocks.N.msgs.N.rdCm:rd": "A whole post, or just one comment (with any replies), on its own.",
    "blocks.N.msgs.N.rdHome:rd": "Shows the post the way the home feed does: the subreddit's picture and name, the time and views, and a Join button, in place of who posted it.",
    "blocks.N.msgs.N.rdNoTop:rd": "The line at the top: the subreddit, who posted it and when.",
    "blocks.N.msgs.N.from:rd": "Who posted it. Their username goes at the top, after u/: a profile's Reddit username, or the name in the cast.",
    "blocks.N.msgs.N.time:rd": "When it was posted, like 4h. It goes after their username.",
    "blocks.N.msgs.N.rdPSub:rd": "The subreddit this post is from. Leave it empty for the one above.",
    "blocks.N.msgs.N.rdPSubCol:rd": "The colour of this subreddit's picture.",
    "blocks.N.msgs.N.rdPSubIni:rd": "The letter on this subreddit's picture. Leave it empty for its first letter.",
    "blocks.N.msgs.N.views:rd": "How many views, like 3.2k. It goes after the time. Leave it empty for none.",
    "blocks.N.msgs.N.rdJoinBtn:rd": "A Join button by the subreddit's name.",
    "blocks.N.msgs.N.rdTitle:rd": "The post's title, big and bold. Leave it empty for none.",
    "blocks.N.msgs.N.rdFlair:rd": "A small grey tag under the title, like Rumour or Discussion. Leave it empty for none.",
    "blocks.N.msgs.N.text:rd": "The post's words. Leave an empty line between paragraphs. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.fbCarousel:rd": "Puts the photos in a row of cards to scroll through sideways, like a Reddit gallery, in place of tiles. Up to ten, and each can have a title.",
    "blocks.N.msgs.N.fbLink:rd": "Adds a link card under the post: a picture, the site's address, the page's title and a line about it.",
    "blocks.N.msgs.N.rdNoStats:rd": "The votes, comments, crosspost and share buttons under the post.",
    "blocks.N.msgs.N.rdC:rd": "How many comments. It shows on the comment button, and doesn't have to match the comments below. Leave it empty for just the button.",
    "blocks.N.msgs.N.rdAward:rd": "Swaps the crosspost button for the award button."
  });
  ["from", "time", "deleted", "rdTag", "noAward", "text", "rdN", "rdVoted", "rdClick", "rdOff", "rdPlus", "rdMinus"].forEach(function (k) {
    var x = { from: "Who wrote this comment. Their username comes from their profile, or the name in the cast.", time: "When, like 3h. It goes after their name.",
      deleted: "A deleted comment: a grey ? and [deleted] in place of who wrote it. Type what it says in the box, like 'Comment removed by moderator'.",
      rdTag: "OP marks the person who posted, and MOD a moderator. It goes after their name.",
      noAward: "The award button, between Reply and the votes.",
      text: "What they said. Leave an empty line between paragraphs. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
      rdN: "How many votes, like 412 or 2.1k.",
      rdVoted: "Starts it upvoted or downvoted, as if the person reading voted.",
      rdClick: "Readers can click the votes to vote, and the number changes.",
      rdOff: "The number with no vote. Leave it empty to work it out from the votes above.",
      rdPlus: "The number once a reader upvotes. Leave it empty for one more than with no vote.",
      rdMinus: "The number once a reader downvotes. Leave it empty for one less than with no vote." }[k];
    for (var d = 0, q = "blocks.N.msgs.N.cms.N"; d < 8; d++, q += ".replies.N") HELP[q + "." + k + ":rd"] = x;
    if (/^rd(N|Voted|Click|Off|Plus|Minus)$/.test(k)) HELP["blocks.N.msgs.N." + k + ":rd"] = x;
  });
  // Grindr (helpKind "gr"; anything not here uses the chat help)
  Object.assign(HELP, {
    "blocks.N.meLabel:gr": "The hidden label before the POV character's messages, for readers with the work skin off. Leave it empty for their name.",
    "blocks.N.title:gr": "The name at the top. Leave it empty to use the other person's name.",
    "blocks.N.sub:gr": "How far away they are, under the name at the top, like '282 feet away'. Type anything you like. Leave it empty for none.",
    "blocks.N.msgs.N.from:gr": "Who wrote it, or a date or notice line, or a Tap with a flame. Then the message and its time. 'Extras' has pictures, replies and more.",
    "blocks.N.msgs.N.from:grtap": "Grindr's line when someone sends a tap, with a flame, like 'Luca tapped you'. Type it just as it shows.",
    "blocks.N.online:gr": "The green dot by the name, for someone who's online now.",
    "blocks.N.bar:gr": "The bar at the bottom, with 'Say something...' and the camera, album and send buttons. Words typed in it get a yellow Send.",
    "blocks.N.msgs.N.time:gr": "The time under the message, like 9:41PM. Grindr shows it under the last message in a row. Leave it empty for none.",
    "blocks.N.msgs.N.text:gr": "The message. <a href=\"#fb-more-fmt\" class=\"fb-more-link\">More formatting help</a>",
    "blocks.N.msgs.N.grQWho:gr": "For a reply to a message that isn't in this chat: who sent it. It shows as 'Reply to \"Luca\"'.",
    "blocks.N.msgs.N.grQText:gr": "The words of the message it's replying to.",
    "blocks.N.msgs.N.vidMode:gr": "With a photo, 'A still with a play button' puts a play button on it. With none, 'A video that really plays' needs its embed code or link.",
    "blocks.N.msgs.N.grOnce:gr": "A 'View Once' line under the photo or video, for one that disappears after it's opened.",
    "blocks.N.msgs.N.grMap:gr": "Makes the picture a shared location, with a yellow pin over it. Use a picture of the map, or describe the place in words.",
    "blocks.N.msgs.N.grLike:gr": "'Double tap to like' after the time, under their message.",
    "blocks.N.msgs.N.grTail:gr": "The little point on the bubble's bottom corner. It goes on the last message in a row by itself; pick Always or Never to change that.",
    "blocks.N.from:grprof": "Whose profile it is. Their name comes from the cast.",
    "blocks.N.title:grprof": "The name shown on the profile. Leave it empty to use their name from the cast.",
    "blocks.N.grAge:grprof": "Their age, after the name. Leave it empty for none.",
    "blocks.N.grTag:grprof": "The yellow tag at the top right, after a star, like 'For You 23:59'. Leave it empty for none.",
    "blocks.N.grImg:grprof": "The big photo. " + PIC,
    "blocks.N.grAlt:grprof": ALT,
    "blocks.N.grDesc:grprof": "No picture? Describe it here instead, and the words show where the picture would be.",
    "blocks.N.grPortrait:grprof": "A tall photo, the way Grindr shows them.",
    "blocks.N.grLand:grprof": "Tick this if the picture is wider than it is tall.",
    "blocks.N.grPics.N.grImg:grprof": "Another photo, further down the profile. " + PIC,
    "blocks.N.grPics.N.grLand:grprof": "Tick this if the picture is wider than it is tall.",
    "blocks.N.grPills.N.text:grprof": "A little dark pill over the bottom of the photo, like 'Tapped you 1min ago', with a flame, an eye or no icon.",
    "blocks.N.scroll:grprof": "For a long profile. 'Scroll inside the phone' keeps it phone-sized. 'Show it all' makes the phone as long as the profile.",
    "blocks.N.sub:grprof": "How far away they are, in the details, like '282 feet away'. Type anything you like. Leave it empty for none.",
    "blocks.N.grOnline:grprof": "The green line under the name, like 'Online Now'. Leave it empty for none.",
    "blocks.N.grLines:grprof": "Anything else, one line each, like their height and what they're into.",
    "blocks.N.grFoot:grprof": "The bar at the bottom, with the minus button, 'Say something...' and the tap and chat buttons.",
    "blocks.N.barText:grprof": "Words typed in the message box but not sent yet. They show white. Leave it empty for 'Say something...'.",
    "blocks.N.grMinus:grprof": "The round minus button on the left.",
    "blocks.N.grTapBtn:grprof": "The flame button, for a tap.",
    "blocks.N.grChatBtn:grprof": "The chat button.",
    "blocks.N.pov:grgrid": "Whose phone it is: the point of view (POV) character. Their round picture goes at the top left of the grid.",
    "blocks.N.scroll:grgrid": "For a long grid. 'Scroll inside the phone' keeps it phone-sized and readers scroll the grid. 'Show it all' makes the phone as long as the grid.",
    "blocks.N.grViews:grgrid": "How many people viewed them, at the top right, with an eye. Leave it empty for none.",
    "blocks.N.grFilterBar:grgrid": "The row of filter pills under the top bar.",
    "blocks.N.grFilters:grgrid": "One filter per line. Put (on) after the one that's switched on, and it goes white.",
    "blocks.N.grRowTitle:grgrid": "The title over the For You row. The row shows when someone is put in it.",
    "blocks.N.grRowSub:grgrid": "The small words after the title, like 'Refreshes in 23:59'. Leave it empty for none.",
    "blocks.N.grBoost:grgrid": "The round yellow Boost button over the bottom right of the grid.",
    "blocks.N.grNav:grgrid": "The buttons along the bottom.",
    "blocks.N.grTab:grgrid": "The button that's lit up yellow, for the page they're on.",
    "blocks.N.msgs.N.grName:grgrid": "Their name across the bottom of the tile.",
    "blocks.N.msgs.N.grRow:grgrid": "The grid, three to a row, or the For You row above it, which scrolls sideways.",
    "blocks.N.msgs.N.grCount:grgrid": "A yellow number in the corner, for unread messages. Leave it empty for none.",
    "blocks.N.msgs.N.grImg:grgrid": "Their picture. " + PIC,
    "blocks.N.msgs.N.grAlt:grgrid": ALT,
    "blocks.N.msgs.N.grDesc:grgrid": "No picture? Describe it here instead.",
    "blocks.N.msgs.N.grOnline:grgrid": "The green dot before the name.",
    "blocks.N.msgs.N.grFav:grgrid": "A yellow star after the name, for a favourite.",
    "blocks.N.msgs.N.grNew:grgrid": "A yellow frame round the tile, for someone new.",
    "blocks.N.msgs.N.grLand:grgrid": "Tick this if the picture is wider than it is tall."
  });
  var helped = {}, helpKind = ""; // helpKind is "tw" while a Twitter/X block is drawn
  function help(path, kind) {
    kind = kind || helpKind;
    var base = path.replace(/\.\d+(?=\.|$)/g, ".N"), k = base + (kind ? ":" + kind : "");
    if (kind === "dcdm" && !HELP[k]) k = base + ":dc"; // a Discord DM uses the channel's help unless it has its own
    if (!HELP[k]) k = base; // otherwise the help every chat shares
    if (!HELP[k] || helped[k]) return "";
    helped[k] = true;
    return '<span class="tut-help" tabindex="0"><span>' + HELP[k] + "</span></span>";
  }
  // the help's ? goes on the same line as the box's label, or at the end of its row
  // (wrap: true puts a box with no label in a row of its own, so the ? can sit beside it)
  function isPicBox(path, opts) { return opts.type === "url" && !/(vUrl|Src|\.video|Href|\.href)$/.test(path) || /\.dcEmojis$/.test(path); }
  // AO3 only keeps a video's iframe from these sites: anything else needs a video file in a video tag
  var VIDEO_HOSTS = ["4shared.com", "archive.org", "bilibili.com", "criticalcommons.org", "google.com", "vidders.net", "viddertube.com", "vimeo.com", "youtube.com", "youtube-nocookie.com", "youtu.be"];
  var VIDEO_BOX = /\.(dcVideoSrc|video|vUrl|fbLVideo|callVideoSrc)$/;
  function videoWarn(v) {
    var x = t(v), m = x.match(/<(iframe|video)\b[^>]*?\ssrc="([^"]+)"/i), u = m ? m[2] : x;
    if (!u || m && m[1].toLowerCase() === "video" || /\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(u)) return "";
    var h = (u.match(/^https?:\/\/([^\/?#:]+)/i) || [])[1];
    if (!h) return "";
    h = h.toLowerCase();
    if (VIDEO_HOSTS.some(function (d) { return h === d || h.slice(-d.length - 1) === "." + d; })) return "";
    return '<p class="hint fb-warn">AO3 won\'t show videos from ' + esc(h) + ". It only allows YouTube, Vimeo, the Internet Archive, Google Drive, bilibili, 4shared, Critical Commons, vidders.net and VidderTube. " +
      "For any other video, use a link straight to the video file (ending in .mp4 or .webm) and it goes in a video tag instead.</p>";
  }
  // the POV character's own picture on a feed (the circle at the top, by "What's on your mind?", "Your story"):
  // their main account, or one of their extra accounts for that app (b.povAcc, the account's short name)
  var POV_APP = { twfeed: "tw", twthread: "tw", twone: "tw", igfeed: "ig", igone: "ig", fbfeed: "fb", fbone: "fb", rdthread: "rd", rdfeed: "rd" };
  function povAcc(b) { var me = char(b.pov); return me && POV_APP[b.type] ? accOf(me, MP.slugify(b.povAcc || ""), POV_APP[b.type]) : null; }
  function povAccField(b, P) {
    var me = char(b.pov), app = POV_APP[b.type];
    if (!app || !isProfile(me) || b.era === "tw2012") return ""; // Classic Twitter 2012-15's header has an icon, not their picture
    var o = me.prof.accounts.filter(function (a) { return a.app === app && MP.slugify(a.acc); }).map(function (a) { var n = MP.slugify(a.acc); return [n, (t(a.name) || t(a.handle) || "acc-" + n) + " (acc-" + n + ")"]; });
    if (b.povAcc && !o.some(function (x) { return x[0] === b.povAcc; })) o.push([b.povAcc, "acc-" + b.povAcc]);
    return o.length ? field1(P + ".povAcc", "Which of their accounts", { type: "select", re: true, options: [["", nameOf(me) + " (main profile)"]].concat(o) }) : "";
  }
  function field(path, label, opts) {
    // whose phone it is: the choice of their account goes straight after it
    var pm = /^blocks\.(\d+)\.pov$/.exec(path);
    if (pm && S.blocks[pm[1]] && POV_APP[S.blocks[pm[1]].type]) { opts = opts || {}; opts.re = true; return field1(path, label, opts) + povAccField(S.blocks[pm[1]], "blocks." + pm[1]); }
    // a video's link: warned about here if AO3 would take it out
    if (VIDEO_BOX.test(path)) { opts = opts || {}; opts.re = true; return field1(path, label, opts) + videoWarn(get(path)); }
    // with the translation and link shortcuts off, a box says which HTML extras it holds, just under it
    var has = !opts || !opts.type || opts.type === "text" || opts.type === "area" ? marksIn(get(path)) : "";
    if (has) return '<div class="fb-textcol">' + field1(path, label, opts) + '<p class="hint fb-cap">Has: ' + has + "</p></div>";
    return field1(path, label, opts);
  }
  function field1(path, label, opts) {
    opts = opts || {};
    var h = help(path, opts.help);
    // a picture link box: its ? goes right next to the box, with the hosting note
    if (isPicBox(path, opts)) {
      var said = h.replace(/^<span class="tut-help" tabindex="0"><span>|<\/span><\/span>$/g, "").replace(PIC, "").trim();
      h = '<span class="tut-help" tabindex="0"><span>' + (said ? said + " " : "") + PIC + "</span></span>";
      opts.picHelp = h;
      return opts.wrap ? '<div class="fb-row">' + box(path, label, opts) + "</div>" : box(path, label, opts);
    }
    if (!h) return box(path, label, opts);
    if (opts.type === "check") return '<span class="tut-row">' + box(path, label, opts) + h + "</span>";
    if (label) { opts.labHelp = h; return box(path, label, opts); }
    return opts.wrap ? '<div class="fb-row">' + box(path, label, opts) + h + "</div>" : box(path, label, opts) + h;
  }
  function box(path, label, opts) {
    opts = opts || {};
    var v = "val" in opts ? opts.val : get(path), id = "f-" + path.replace(/\./g, "-");
    var type = opts.type || "text";
    // a box with no label of its own still says what it is, for screen readers
    var al = !label && opts.aria ? ' aria-label="' + esc(opts.aria) + '"' : "";
    var lab = label ? '<label for="' + id + '">' + label + "</label>" : "";
    if (lab && opts.labHelp) lab = '<div class="tut-lab">' + lab + opts.labHelp + "</div>";
    // inv: the tick shows the thing, and the setting behind it says "no ..." (ticked means it's there)
    if (type === "check") return '<label class="ck"><input type="checkbox" id="' + id + '" data-bind="' + path + '"' + al + '' + ((opts.inv ? !v : v) ? " checked" : "") + (opts.inv ? " data-inv" : "") + (opts.re ? " data-re" : "") + "> " + label + "</label>";
    // radios: one small group of choices side by side (Pic or Circle, and the like)
    if (type === "radio") return lab + '<span class="fb-radios" role="radiogroup"' + al + ">" + opts.options.map(function (o) {
      return '<label class="ck"><input type="radio" name="' + id + '" data-bind="' + path + '" value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? " checked" : "") + (opts.re ? " data-re" : "") + "> " + esc(o[1]) + "</label>";
    }).join("") + "</span>";
    if (type === "select") {
      var one = function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; };
      return lab + '<select id="' + id + '" data-bind="' + path + '"' + al + '' + (opts.re ? " data-re" : "") + ">" + opts.options.map(function (o) {
        if (o.group) return '<optgroup label="' + esc(o.group) + '">' + o.options.map(one).join("") + "</optgroup>";
        return one(o);
      }).join("") + "</select>";
    }
    // a picture link box keeps its ? on the same line, right beside it
    var pic = function (x) { return opts.picHelp ? '<span class="fb-pic">' + x + opts.picHelp + "</span>" : x; };
    if (type === "area") return lab + pic('<textarea id="' + id + '" data-bind="' + path + '"' + al + ' rows="' + (opts.rows || 4) + '"' + (opts.re ? " data-re" : "") + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + ">" + esc(v) + "</textarea>");
    // list: suggestions to pick from, while any words can still be typed
    var dl = opts.list ? '<datalist id="' + id + '-list">' + opts.list.map(function (o) { return '<option value="' + esc(o) + '">'; }).join("") + "</datalist>" : "";
    return lab + pic('<input type="' + type + '" id="' + id + '" data-bind="' + path + '"' + al + (dl ? ' list="' + id + '-list"' : "") + ' value="' + esc(v) + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + (opts.re ? " data-re" : "") + (opts.cls ? ' class="' + opts.cls + '"' : "") + ">") + dl;
  }
  // a call box (iMessage, Instagram DMs, Messenger): voice or video, missed, its title, a second line and "Call back"
  function callFields(P, m, app, typed) {
    var titles = CALL_WORDS[app].list, def = callTitle(m, app), back = CALL_WORDS[app].back;
    // (picked as the message's Type, it's always a call: no "Not a call")
    var h = [field(P + ".call", "Call", { help: "call", type: "select", re: true, options: (typed ? [] : [["", "Not a call"]]).concat([["voice", "Voice call"], ["video", "Video call"]]) })];
    if (m.call) h.push('<div class="fb-extras"><div class="fb-row">' + field(P + ".missed", "Missed call", { help: "call", type: "check", re: true }) + field(P + ".callBack", "'" + back + "' line", { type: "check" }) + "</div>" +
      field(P + ".callTitle", "Title", { ph: def, list: titles }) + field(P + ".callLen", "Second line", { help: "call", ph: m.missed ? "11:48 PM" : "5 min" }) + "</div>");
    return h.join("");
  }
  function btn(act, text, title, extra) {
    return '<button type="button" data-act="' + act + '"' + (extra || "") + (title ? ' title="' + esc(title) + '" aria-label="' + esc(title) + '"' : "") + ">" + text + "</button>";
  }

  // a one-off whose name is a loaded profile's name (its main name, or its name on an app, alt or extra account):
  // offer to put them on the profile. Never done without asking.
  function profNames(c) {
    var p = c.prof || {}, n = [nameOf(c)];
    Object.keys(p.apps || {}).forEach(function (k) { if (p.apps[k] && t(p.apps[k].name)) n.push(t(p.apps[k].name)); });
    (p.accounts || []).concat(p.alts || []).forEach(function (x) { if (t(x.name)) n.push(t(x.name)); });
    return n.map(function (x) { return x.toLowerCase(); });
  }
  function castOffers() {
    var profs = S.cast.filter(isProfile), h = [];
    if (!profs.length) return "";
    S.cast.forEach(function (c, i) {
      if (c.kind !== "oneoff" || !t(c.name) || (S.noOffer || []).indexOf(c.id) >= 0) return;
      var key = t(c.name).toLowerCase(), pr = profs.filter(function (x) { return profNames(x).indexOf(key) >= 0; })[0];
      if (!pr) return;
      var pp = pr.prof || {}, sides = (pp.accounts || []).concat(pp.alts || []), side = nameOf(pr).toLowerCase() !== key && sides.filter(function (x) { return t(x.name).toLowerCase() === key; })[0];
      // a stranger with a handle of their own that isn't one of the profile's is someone else who happens to share the name
      var own = [c.handle, c.ighandle, c.tbhandle].map(function (x) { return noAt(t(x)).toLowerCase(); }).filter(Boolean);
      var theirs = [pp.handle].concat(Object.keys(pp.apps || {}).map(function (k) { return pp.apps[k] && pp.apps[k].handle; }), sides.map(function (x) { return x.handle; })).map(function (x) { return noAt(t(x)).toLowerCase(); }).filter(Boolean);
      if (own.length && !own.some(function (x) { return theirs.indexOf(x) >= 0; })) return;
      h.push('<p class="hint fb-offer"><b>' + esc(nameOf(c)) + "</b> has the same name as " + (side ? "<b>" + esc(nameOf(pr)) + "</b>'s " + (side.acc !== undefined ? "extra account" : "alt") + ' "' + esc(t(side.name)) + '" (pick it under "Talking as" afterwards)' : "your profile <b>" + esc(nameOf(pr)) + "</b>") + ". " +
        btn("cast-merge:" + i + ":" + S.cast.indexOf(pr), "Use the profile") + " " + btn("cast-keep:" + i, "Keep them separate") + "</p>");
    });
    return h.join("");
  }
  function castCard(c, i) {
    var P = "cast." + i, h = [];
    // each character folds up to just their name
    var kinds = { oneoff: "one-off", "new": "new profile", example: changed(c) ? "changed profile" : "profile" };
    h.push('<details class="fb-card" data-open="' + P + '.open"' + (c.open !== false ? " open" : "") + "><summary><b>" + esc(nameOf(c)) + "</b> <span class=\"hint\">(" + kinds[c.kind] + ")</span>" +
      btn("cast-ask:" + i, "&times;", "Delete " + nameOf(c), ' class="fb-x"') + "</summary>");
    h.push('<div class="fb-row">' + field(P + ".name", "", { ph: "Name", re: true }) +
      btn("cast-ask:" + i, "&times;", "Delete " + nameOf(c)) + "</div>");
    h.push(field(P + ".kind", "", { type: "select", re: true, wrap: true, options: [["oneoff", "One-off: no profile"], ["new", "New profile"], ["example", "Edit an existing profile"]] }));
    if (c.kind === "oneoff") {
      // picture circle: a colour, initials yes or no, then an optional picture
      h.push('<div class="fb-row">' + field(P + ".colour", "", { type: "select", re: true, options: Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; }) }) +
        '<span class="fb-swatch" style="background:' + COLOURS[c.colour] + '"></span>' + "</div>");
      h.push('<div class="fb-row">' + field(P + ".showInitials", "Initials in the circle", { type: "check", re: true }) +
        (c.showInitials !== false ? field(P + ".initials", "", { ph: initials(c) }) : "") + "</div>");
      h.push(field(P + ".pic", "Picture link (optional, replaces the colour and initials)", { type: "url", ph: "https://..." }));
      h.push(field(P + ".alt", "Describe the picture (alt text, optional)", { ph: "Profile picture of " + nameOf(c) }));
      h.push(field(P + ".land", "Landscape picture", { type: "check" }));
      h.push(field(P + ".num", "WhatsApp phone number (for someone not saved in the phone)", { ph: "+44 7700 900123" }));
      // their Twitter/X handle, when there are tweets
      var has = function (re) { return S.blocks.some(function (b) { return re.test(b.type); }); };
      if (has(/^tw/)) h.push(field(P + ".handle", "Twitter/X handle", { ph: "@" + twHandle(c) }));
      if (has(/^ig/)) h.push(field(P + ".ighandle", "Instagram username", { ph: igName(c) }));
      if (has(/^tb/)) h.push(field(P + ".tbhandle", "Tumblr blog name", { ph: tbName(c) }) + field(P + ".tbsq", "Rounded square picture on Tumblr", { type: "check" }));
      if (has(/^dc$/)) h.push(field(P + ".dctag", "Discord server tag", { ph: "emoji PUCK" }));
    } else {
      var Q = P + ".prof";
      if (c.kind === "example") {
        h.push(field(P + ".example", "Which one", { type: "select", re: true, options: profileChoices(c) }));
        h.push('<p class="hint">' + (changed(c) ? "<b>Changed.</b> Press 'Copy the skin CSS' again and paste it over all the CSS in your work skin on AO3: it has the new version in it." :
          "Change anything below and the updated profile goes in the profile CSS to copy. Leave it as it is to just use it.") + "</p>");
      } else h.push('<span class="fb-lab">Profile class</span><div class="fb-row"><span>pfp-</span>' + field(Q + ".slug", "", { ph: MP.slugify(c.name) || "name" }) + "</div>");
      // a tag typed into the Discord chats, as well as (or instead of) one in the profile
      if (S.blocks.some(function (b) { return b.type === "dc"; })) {
        h.push(field(P + ".dctag", "Discord server tag, typed in the chat", { ph: "emoji PUCK", help: "prof" }));
        if (t(c.dctag) && (t(c.prof.dctag) || t(c.prof.dctagpic))) h.push('<p class="hint">Their profile has a server tag too, so they\'ll both show.</p>');
      }
      h.push(field(Q + ".pic", "Picture link", { type: "url", ph: "https://..." }));
      h.push('<div class="fb-grid"><div>' + field(Q + ".piccol", "Circle colour", { type: "color" }) + "</div><div>" +
        field(Q + ".namecol", "Name colour", { type: "color" }) + "</div></div>");
      h.push('<div class="fb-row">' + field(Q + ".namecoldarkon", "Different name colour in dark mode", { type: "check" }) + field(Q + ".namecoldark", "", { type: "color" }) + "</div>");
      h.push(field(Q + ".initials", "Initials in the circle", { ph: "HP", cls: "fb-time" }));
      h.push('<div class="fb-grid"><div>' + field(Q + ".handle", "Handle", { ph: "no @" }) + "</div><div>" +
        field(Q + ".email", "Email address") + "</div></div>");
      h.push(field(Q + ".wanum", "WhatsApp phone number", { ph: "+1 613 555 0142" }));
      h.push('<p class="hint">You can make some more detailed edits to profiles below. To make/edit a full profile and see every available setting, use the full <a href="profile-maker.html">Profile Maker</a></p>');
      // the four parts below are behind one More Settings button, closed at first
      h.push('<details class="fb-moreset"' + (c.moreSet ? " open" : "") + ' data-open="' + P + '.moreSet"><summary>More Settings</summary>' +
        '<p class="hint">How profiles work, in detail: <a href="building-a-profile.html">Building a Profile</a>.</p>');
      // each part of the profile under its own heading, to open and edit on its own. They all start folded, with what's set on the closed line
      var sec = function (key, title, sum, body) {
        return '<details class="fb-sec"' + ((c.secOpen || {})[key] ? " open" : "") + ' data-open="' + P + ".secOpen." + key + '"><summary><b>' + title + '</b> <span class="hint">' + esc(sum) + "</span></summary>" + body + "</details>";
      };
      var ah = ['<p class="hint">Only fill in what\'s different. A picture box can take a gradient too, like linear-gradient(135deg, #f6b26b, #e06666).</p>'], appSet = [];
      // each app in a block of its own: its name, then Look, Picture, Name and Handle with labels, stacked when the window is narrow.
      // An app with nothing different is folded up to one line
      // the options only one app has go in that app's block, like the Profile Maker
      var tk = c.prof.ticks || {}, pf = c.prof;
      var appMore = function (k) {
        var hh = [], ss = [];
        if (k === "wa") {
          hh.push('<div class="fb-row">' + field(Q + ".wacolon", "Different name colour on WhatsApp", { type: "check", re: true }) + field(Q + ".wacol", "", { type: "color", aria: "WhatsApp name colour" }) + "</div>");
          if (pf.wacolon) hh.push('<div class="fb-row">' + field(Q + ".wacoldarkon", "WhatsApp name colour in dark mode", { type: "check" }) + field(Q + ".wacoldark", "", { type: "color", aria: "WhatsApp name colour in dark mode" }) + "</div>");
          if (pf.wacolon) ss.push("name colour");
        }
        if (k === "dc") {
          hh.push('<div class="fb-row">' + field(Q + ".dccolon", "Different name colour on Discord", { type: "check", re: true }) + field(Q + ".dccol", "", { type: "color" }) + "</div>");
          if (pf.dccolon) hh.push('<div class="fb-row">' + field(Q + ".dccoldarkon", "Discord name colour in dark mode", { type: "check" }) + field(Q + ".dccoldark", "", { type: "color" }) + "</div>");
          hh.push('<div class="fb-row">' + field(Q + ".dctag", "Discord server tag", { ph: "PUCK", cls: "fb-time" }) + field(Q + ".dctagemoji", "", { ph: "emoji", cls: "fb-emoji", aria: "Server tag emoji" }) +
            field(Q + ".dctagpic", "", { type: "url", ph: "Or a picture link, in place of the emoji" }) + "</div>");
          if (pf.dccolon) ss.push("name colour"); if (t(pf.dctag) || t(pf.dctagpic)) ss.push("server tag");
        }
        if (k === "tb") {
          hh.push('<div class="fb-row">' + field(Q + ".tbsq", "Rounded square picture on Tumblr", { type: "check" }) + field(Q + ".tbchecks", "Tumblr checkmarks", { type: "select", options: [["", "None"], ["2", "2"], ["4", "4"], ["6", "6"], ["8", "8"], ["10", "10"], ["12", "12"]] }) + "</div>");
          if (pf.tbsq) ss.push("square picture"); if (pf.tbchecks) ss.push("checkmarks");
        }
        if (k === "tw") {
          hh.push('<div class="fb-row"><span>Blue tick:</span>' + field(Q + ".ticks.tw", "Twitter/X", { type: "check" }) + field(Q + ".ticks.twc", "Classic Twitter", { type: "check" }) + "</div>");
          if (tk.tw || tk.twc) ss.push("blue tick");
        }
        if (k === "ig") {
          hh.push('<div class="fb-row">' + field(Q + ".ticks.ig", "Blue tick on Instagram", { type: "check" }) + "</div>");
          if (tk.ig) ss.push("blue tick");
        }
        return { h: hh.length ? '<div class="fb-app-more">' + hh.join("") + "</div>" : "", s: ss };
      };
      MP.APPS.forEach(function (a) {
        var more = appMore(a.key);
        var A = Q + ".apps." + a.key, x = c.prof.apps[a.key] || {}, look = x.look !== undefined ? x.look : x.colon ? "circle" : x.pic ? "pic" : "";
        var set = [look === "pic" ? "own picture" : look === "circle" ? "circle" : "", t(x.name) ? "name" : "", !a.nohandle && t(x.handle) ? "handle" : ""].filter(Boolean).concat(more.s);
        var open = !!(c.appOpen || {})[a.key];
        if (set.length) appSet.push(a.label);
        ah.push('<details class="fb-app"' + (open ? " open" : "") + ' data-open="' + P + ".appOpen." + a.key + '"><summary><b>' + a.label + '</b> <span class="hint">' + (set.length ? set.join(", ") : "same as the main profile") + "</span></summary>" +
          '<div class="fb-app-f"><div class="fb-app-look">' + field(A + ".look", "Picture", { type: "radio", re: true, aria: a.label + " picture", val: look, options: [["", "Same picture"], ["pic", "Pic"], ["circle", "Circle"]] }) + "</div>" +
          (look === "pic" ? "<div>" + field(A + ".pic", "Picture link", { type: "url", ph: "https://..." }) + "</div>" : "") +
          (look === "circle" ? '<div><span class="fb-lab">Circle colour and initials</span><div class="fb-row">' + field(A + ".col", "", { type: "color", aria: a.label + " circle colour" }) + field(A + ".ini", "", { ph: c.prof.initials && !c.prof.pic ? c.prof.initials : MP.initials(t(x.name) || nameOf(c)), cls: "fb-time", aria: a.label + " initials" }) + "</div></div>" : "") +
          "<div>" + field(A + ".name", "Name", { ph: "Same as above" }) + "</div>" + (a.nohandle ? "" : "<div>" + field(A + ".handle", "Handle", { ph: "Same as above" }) + "</div>") + "</div>" + more.h + "</details>");
      });
      h.push(sec("apps", "Different things in different apps", appSet.length ? appSet.length + (appSet.length === 1 ? " app changed" : " apps changed") : "", ah.join("")));
      var wh = [], wallSet = [];
      if (!c.prof.walls) oldWalls(c.prof);
      [["imsg", "iMessage"], ["wa", "WhatsApp"], ["twdm", "Twitter/X DMs"], ["igdm", "Instagram DMs"]].forEach(function (a) {
        var W = Q + ".walls." + a[0], w = c.prof.walls[a[0]] || (c.prof.walls[a[0]] = wallsBlank()[a[0]]), m = w.mode || ""; // saved work from before an app had wallpapers
        var sw = m === "image" ? (MP.url(w.pic) ? "#dfeaf6 " + MP.url(w.pic) + " center / cover" : "") : m === "colour" ? w.col : m === "gradient" ? w.grad || "linear-gradient(" + w.g1 + ", " + w.g2 + ")" : WALL_DEF[a[0]];
        if (m) wallSet.push(a[1]);
        wh.push('<div class="fb-row"><span>' + a[1] + "</span>" + field(W + ".mode", "", { type: "radio", re: true, aria: a[1] + " wallpaper", val: m, options: [["", "Default"], ["image", "Image"], ["colour", "Colour"], ["gradient", "Gradient"]] }) +
          '<span class="fb-swatch fb-wall" style="background:' + esc(sw) + '"></span>' +
          (m === "colour" ? field(W + ".col", "", { type: "color", re: true, aria: a[1] + " wallpaper colour" }) : "") +
          (m === "gradient" ? field(W + ".g1", "", { type: "color", re: true, aria: a[1] + " wallpaper gradient, from" }) + field(W + ".g2", "", { type: "color", re: true, aria: a[1] + " wallpaper gradient, to" }) : "") + "</div>" +
          (m === "image" ? field(W + ".pic", "", { type: "url", ph: "Picture link", wrap: true, re: true }) : ""));
      });
      h.push(sec("walls", "Phone Backgrounds", wallSet.length ? wallSet.join(", ") : "none", wh.join("")));
      var ph = [];
      c.prof.saved.forEach(function (s, k) {
        var S2 = Q + ".saved." + k;
        ph.push('<div class="fb-acct"><div class="fb-row">' + field(S2 + ".owner", "", { type: "select", re: true, options: [["", "On whose phone?"]].concat(S.cast.filter(isProfile).filter(function (x) { return x !== c; }).map(function (x) { return [slugOf(x), nameOf(x)]; })).concat([["+new", "New person"]]) }) +
          field(S2 + ".as", "", { ph: "Saved as" }) + btn("saved-del:" + i + ":" + k, "&times;", "Remove") + "</div>" +
          // someone not in the cast yet: type their name and they're added as a new profile
          (s.owner === "+new" ? '<div class="fb-row">' + field(S2 + ".newName", "", { ph: "Their name" }) + btn("saved-new:" + i + ":" + k, "Add them") + "</div>" : "") +
          field(S2 + ".pic", "", { type: "url", ph: "Picture on their phone (optional): https://..." }) + "</div>");
      });
      ph.push(btn("saved-add:" + i, "+ Add a phone"));
      var nSaved = c.prof.saved.filter(function (x) { return x.owner; }).length;
      h.push(sec("saved", "Saved as", nSaved ? nSaved + (nSaved === 1 ? " phone" : " phones") : "none", ph.join("")));
      // alts, extra accounts and extra additions are made in the Profile Maker. Here they're listed, kept as they are, and can be used in the chats
      var ex = profExtras(c);
      h.push(sec("alts", "Generic alts and extra accounts", ex.sum, ex.html));
      h.push("</details>");
    }
    h.push("</details>");
    return h.join("");
  }

  function speakerOptions(b) {
    if (isDc(b)) return castOptions().concat([["sys", "Date line"], ["dcnew", "NEW line"], ["dcjoin", "Someone joins or is added"], ["dcrenamed", "Group renamed"], ["dccall", "A call"]]);
    return S.cast.map(function (c) { return [c.id, nameOf(c) + (c.id === b.pov ? " (POV character)" : "")]; })
      .concat([["sys", "Date or notice line"]]).concat(b.type === "gr" ? [["grtap", "Tap (with a flame)"]] : b.type === "fbm" ? [] : [["typing", "Typing dots"]]);
  }
  function noteRow(m) { return m.from === "sys" || m.from === "grtap" || m.from === "typing" || m.from === "dcnew" || m.from === "dcjoin" || m.from === "dccall" || m.from === "dcrenamed"; }

  // ---------- a message's Extras: a tick for each kind of thing in it, then the boxes for the ticked ones ----------
  // Each kind: k (its name), label (the tick's words), at ("above", "in" or "under" the bubble),
  // one (only one of these goes in the bubble, so they're a radio), keys (the boxes it fills), has (is it filled in yet),
  // init (what ticking it starts with), sum (a few words for its fold), body (its boxes).
  // Or plain: a lone tick that's the whole thing (like "Forwarded"), or inline: a small box that sits in the line.
  // Unticking keeps what was typed to one side (m.stash) and takes it out of the message; ticking it again puts it back.
  function kindOn(m, K) { var o = m.kinds && m.kinds[K.k]; return o !== undefined ? !!o : !!K.has(m); }
  function emptyOf(v) { return Array.isArray(v) ? [] : typeof v === "boolean" ? false : v && typeof v === "object" ? null : ""; }
  function kindSet(m, K, on) {
    if (!m.kinds) m.kinds = {};
    if (!on) {
      var st = {};
      (K.keys || []).forEach(function (k) { if (m[k] !== undefined && JSON.stringify(m[k]) !== JSON.stringify(emptyOf(m[k]))) { st[k] = m[k]; m[k] = emptyOf(m[k]); } });
      if (Object.keys(st).length) (m.stash = m.stash || {})[K.k] = st;
      m.kinds[K.k] = false;
    } else {
      var s = m.stash && m.stash[K.k];
      if (s) { Object.keys(s).forEach(function (k) { m[k] = s[k]; }); delete m.stash[K.k]; }
      else if (K.init) K.init(m);
      m.kinds[K.k] = true;
      (m.kOpen = m.kOpen || {})[K.k] = true; // a kind just ticked opens, to fill in
    }
  }
  // the ticks, a line each for above, in and under the bubble, then a fold for each ticked kind
  function kindPanel(bi, mi, m, P, KS, top) {
    var h = ['<div class="fb-extras">' + (top || "")], tag = bi + ":" + mi + ":";
    if (!m.kOpen) m.kOpen = {};
    [["as", "Talking as"], ["above", "Above it"], ["in", "Type"], ["under", "Under it"]].forEach(function (w) {
      var ks = KS.filter(function (x) { return x.at === w[0]; }); if (!ks.length) return;
      var ones = ks.filter(function (x) { return x.one; }), cur = ones.filter(function (x) { return kindOn(m, x); })[0];
      var radio = ones.length ? '<span class="fb-radios">' + [{ k: "", label: "Text" }].concat(ones).map(function (x) {
        return '<label class="ck"><input type="radio" name="kind-' + bi + "-" + mi + '" data-act="kind:' + tag + x.k + '"' + ((cur ? cur === x : !x.k) ? " checked" : "") + "> " + x.label + "</label>";
      }).join(" ") + "</span> " : "";
      var bits = ks.filter(function (x) { return !x.one; }).map(function (x) {
        if (x.inline) return x.inline;
        if (x.plain) return field(P + "." + x.plain, x.label, { type: "check", re: !!x.re });
        return '<label class="ck"><input type="checkbox" data-act="kind:' + tag + x.k + '"' + (kindOn(m, x) ? " checked" : "") + "> " + x.label + "</label>";
      });
      h.push('<div class="fb-kinds"><span class="hint">' + w[1] + ":</span><div>" + radio + bits.join(" ") + "</div></div>");
    });
    KS.forEach(function (x) {
      if (x.plain || x.inline || !x.body || !kindOn(m, x)) return;
      h.push('<details class="fb-sec"' + (m.kOpen[x.k] ? " open" : "") + ' data-open="' + P + ".kOpen." + x.k + '"><summary><b>' + x.label + '</b> <span class="hint">' + esc(x.sum ? x.sum(m) : "") + "</span></summary>" + x.body() + "</details>");
    });
    return h.concat(["</div>"]).join("");
  }
  // ticking or picking a kind
  function kindAct(b, bi, mi, m, k) {
    var KS = kindsFor(b, bi, mi, m), K = KS.filter(function (x) { return x.k === k; })[0];
    if (!K || K.one) KS.forEach(function (x) { if (x.one && x !== K && kindOn(m, x)) kindSet(m, x, false); });
    if (K) kindSet(m, K, K.one ? true : !kindOn(m, K));
    // one type per message: a type that isn't Text puts the typed words to one side, and Text brings them back
    if (K && K.one && !K.caption && t(m.text)) { (m.stash = m.stash || {})._text = m.text; m.text = ""; }
    if ((!K || K.caption) && m.stash && m.stash._text !== undefined) { if (!t(m.text)) m.text = m.stash._text; delete m.stash._text; }
  }
  // the message's type, when it isn't plain text (its words box then gives way to the type's name)
  function msgType(b, bi, mi, m) {
    if (noteRow(m) || isMail(b)) return null;
    var keep = Object.assign({}, helped), ty = kindsFor(b, bi, mi, m).filter(function (x) { return x.one && x.at === "in" && kindOn(m, x); })[0] || null;
    helped = keep; // only looking: the ? helps still show where the boxes are drawn
    return ty;
  }
  function cut(s, n) { s = plain(String(s || "")).trim(); return s.length > n ? s.slice(0, n) + "..." : s; }
  function nPics(m) { var n = (m.photos || []).filter(function (p) { return picUrl(p.url) || t(p.desc); }).length; return n ? n + (n === 1 ? " picture" : " pictures") : ""; }
  // the kinds a chat message can have, in each chat app
  function kindsFor(b, bi, mi, m) {
    var P = "blocks." + bi + ".msgs." + mi, ty = b.type, wa = ty === "wa", dm = ty === "twdm", ig = ty === "igdm", dc = isDc(b), gr = ty === "gr", fbm = ty === "fbm";
    var imsg = !wa && !dm && !ig && !dc && !gr && !fbm, me = m.from === b.pov, KS = [];
    var replyTo = function (m) { if (m.replyTo === "ext") return (char(m.qWho) ? nameOf(char(m.qWho)) + ": " : "") + cut(m.qText, 30); var q = b.msgs.filter(function (x) { return x.id === m.replyTo; })[0]; return q ? nameOf(char(q.from)) + ": " + cut(q.text, 30) : ""; };
    // who's talking: the main profile, or one of their alts or extra accounts
    var sc = char(m.from), asOpts = sc ? asOptions(sc, dc ? "dc" : ty) : [];
    if (asOpts.length) KS.push({ k: "as", at: "as", inline: field(P + ".as", "", { aria: "Talking as", type: "select", re: true, wrap: true, options: asOpts }) });
    var linkK = function (body) { return { k: "link", label: "Link card", at: "in", one: true, keys: ["link"], has: function (m) { return !!m.link; },
      init: function (m) { m.link = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" }; }, sum: function (m) { var l = m.link || {}, u = t(l.url).replace(/^https?:\/\//, "").replace(/\/.*$/, ""); return cut([u, t(l.title) || t(l.site)].filter(Boolean).join(" · "), 60); }, body: body }; };
    var voiceK = function (body) { return { k: "voice", label: "Voice message", at: "in", one: true, keys: ["voice", "voiceLen", "voiceHeard"], has: function (m) { return !!t(m.voice); }, sum: function (m) { return t(m.voice); }, body: body }; };
    var callK = function (body) { return { k: "call", label: "Call", at: "in", one: true, keys: ["call", "missed", "callBack", "callTitle", "callLen"], has: function (m) { return !!m.call; },
      init: function (m) { m.call = "voice"; }, sum: function (m) { return (m.missed ? "missed " : "") + (m.call === "video" ? "video call" : "voice call"); }, body: body }; };
    var editK = { k: "edited", label: "Edited", at: "under", keys: ["edited", "editedFrom"], has: function (m) { return !!m.edited; }, init: function (m) { m.edited = true; },
      sum: function (m) { return t(m.editedFrom) ? "it said: " + cut(m.editedFrom, 30) : ""; }, body: function () { return field(P + ".editedFrom", "What it said before (shown when readers hover or tap)", {}); } };
    var reactK = function (label, keys, body, sum) { return { k: "reacts", label: label, at: "under", keys: keys, has: function (m) { return keys.some(function (k) { return Array.isArray(m[k]) ? m[k].length : !!t(m[k]); }); }, sum: sum || function (m) { return t(m.waReacts); }, body: body }; };
    var picBody = function (max, spoiler) { return function () {
      var h = photoBoxes(m).slice(0, max).map(function (p, k) {
        var K = P + ".photos." + k;
        return '<div class="fb-acct"><div class="fb-row">' + field(K + ".url", "", { type: "url", ph: "Picture link" }) + photoDel(bi, mi, k, p) + "</div>" +
          field(K + ".alt", "", { ph: "Describe the picture (alt text)", wrap: true }) + field(K + ".desc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) +
          '<div class="fb-row">' + field(K + ".land", "Landscape picture", { type: "check" }) + (spoiler ? field(K + ".spoiler", "Spoiler (hidden until clicked)", { type: "check" }) : "") + "</div></div>";
      }).join("");
      return (max > 1 ? '<p class="hint">Up to ' + max + (wa ? ". With pictures, the message's words become the caption." : ".") + "</p>" : "") + h + (max > 1 ? photoAdd(bi, mi, m, max) : "");
    }; };
    var vidBody = function (still) { return function () {
      var h = still ? field(P + ".vidMode", "", { aria: "Video", type: "select", re: true, options: [["real", VID_REAL], ["still", VID_STILL]] }) : "";
      if (m.vidMode === "still") h += (dc || gr ? "" : picBody(1)()) + '<p class="hint">' + (dc || gr ? "The still is the picture." : "One picture as the still, or the picture described in words starting with Video:") + "</p>";
      else h += '<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m) +
        field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video" });
      return h;
    }; };

    if (dc) {
      KS.push({ k: "reply", label: "Reply", at: "above", keys: ["replyTo", "dcReplyWho", "dcReplyText", "dcReplyMe"], has: function (m) { return !!m.replyTo || !!char(m.dcReplyWho); },
        sum: function (m) { return m.replyTo ? replyTo(m) : char(m.dcReplyWho) ? nameOf(char(m.dcReplyWho)) + ": " + cut(m.dcReplyText, 30) : ""; },
        body: function () { return replyField(b, P, mi) + (!m.replyTo ? '<div class="fb-row">' + field(P + ".dcReplyWho", "Or replying to", { type: "select", re: true, options: [["", "Nobody"]].concat(castOptions()) }) +
          (char(m.dcReplyWho) ? field(P + ".dcReplyText", "", { ph: "What they said, from before this chat starts" }) : "") + "</div>" : "") +
          field(P + ".dcReplyMe", "A reply to the POV character (lights up the message)", { type: "check" }); } });
      KS.push({ k: "fwd", label: "Forwarded", at: "above", keys: ["fwd", "fwdFrom"], has: function (m) { return !!m.fwd; }, init: function (m) { m.fwd = true; }, sum: function (m) { return cut(m.fwdFrom, 30); },
        body: function () { return field(P + ".fwdFrom", "Where it came from", { ph: "📚 Fic Rec Corner • 06:33" }); } });
      KS.push({ k: "bot", label: "BOT tag by the name", at: "above", plain: "bot" });
      KS.push({ k: "dcQuote", label: "The whole message is a quote", at: "in", plain: "dcQuote" });
      KS.push({ k: "jumbo", label: "A big emoji on its own", at: "in", plain: "jumbo" });
      KS.push({ k: "quote", label: "A longer quote", at: "in", keys: ["dcQuoteText", "dcAfter"], has: function (m) { return !!t(m.dcQuoteText); }, sum: function (m) { return cut(m.dcQuoteText, 30); },
        body: function () { return field(P + ".dcQuoteText", "A longer quote, after the message's words (one paragraph per line)", { type: "area", rows: 3 }) + field(P + ".dcAfter", "Words after the quote", {}); } });
      KS.push({ k: "media", label: "Embedded videos/pictures", at: "in", one: true, caption: true, keys: ["photos", "vidMode", "dcVideoSrc", "dcVideoTitle", "vDesc", "vVert"],
        has: function (m) { return m.photos.length > 0 || !!m.vidMode; },
        sum: function (m) { return m.vidMode === "still" ? "a video still with a play button" : m.vidMode ? cut(m.dcVideoTitle, 30) || "a video that plays" : nPics(m); },
        body: function () {
          return field(P + ".vidMode", "", { aria: "Embedded videos or pictures", type: "select", re: true, options: [["", "Pictures (up to 4)"], ["real", VID_REAL], ["still", VID_STILL]] }) +
            (m.vidMode === "real" ? vidBody(false)() : m.vidMode === "still" ? picBody(1, true)() + '<p class="hint">The still is the picture.</p>' : picBody(4, true)());
        } });
      KS.push(voiceK(function () { return '<div class="fb-row">' + field(P + ".voice", "How long", { ph: "0:15", cls: "fb-time", re: true }) +
        field(P + ".voiceLen", "Sound bars", { type: "select", options: [["short", "Short"], ["", "Medium"], ["long", "Long"]] }) +
        field(P + ".voiceHeard", "Listened to", { type: "select", options: [["", "Not listened to"], ["half", "Half listened to"], ["played", "Listened to"]] }) + "</div>"; }));
      KS[KS.length - 1].init = function (m) { m.voice = "0:15"; };
      KS.push(Object.assign(linkK(function () { var K = P + ".link";
        return '<p class="hint">Under the message.' + help(K + ".site") + "</p>" +
          field(K + ".siteCls", "Colour down the side", { type: "select", options: [["", "Grey"], ["youtube", "YouTube red"], ["tumblr", "Tumblr navy"], ["ao3", "AO3 red"], ["twitter", "Twitter blue"]] }) +
          field(K + ".site", "", { ph: "The website, like YouTube", wrap: true }) + field(K + ".author", "", { ph: "Who made it (in bold), like Cats on Keyboards", wrap: true }) +
          field(K + ".title", "", { ph: "The title, or the account for a video", wrap: true }) + field(K + ".caption", "", { ph: "A video's caption", wrap: true }) + field(K + ".desc", "", { ph: "A description", wrap: true }) +
          field(K + ".vidMode", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }) +
          (dcCardVid(m.link) === "real" ? field(K + ".video", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(K + ".alt", "", { ph: "The video's title", wrap: true }) + vertField(K, m.link, "video") :
            field(K + ".img", "", { type: "url", ph: "Picture link", wrap: true }) + field(K + ".alt", "", { ph: "Describe the picture (alt text)", wrap: true })) +
          field(K + ".thumb", "", { type: "url", ph: "A small picture at the top right (link)", wrap: true }) +
          field(K + ".bottom", "", { ph: "A line at the bottom, like 🎵 TikTok • a month ago • <<Link>>", wrap: true }); }), { caption: true }));
      KS.push({ k: "emo", label: "Server emoji", at: "in", keys: ["dcEmo"], has: function (m) { return (m.dcEmo || []).length > 0; }, init: function (m) { m.dcEmo = [{ url: "", alt: "" }]; },
        sum: function (m) { var n = (m.dcEmo || []).length; return n + (n === 1 ? " emoji" : " emoji"); },
        body: function () { return '<p class="hint">Type :1:, :2: and so on in the message where each one goes.' + help(P + ".dcEmo") + "</p>" + (m.dcEmo || []).map(function (e, k) {
          var E = P + ".dcEmo." + k;
          return '<div class="fb-row"><span class="hint">:' + (k + 1) + ":</span>" + field(E + ".url", "", { type: "url", ph: "Picture link" }) + field(E + ".alt", "", { ph: "Describe it, like :puck:" }) + btn("dce-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>";
        }).join("") + btn("dce-add:" + bi + ":" + mi, "+ A server emoji"); } });
      KS.push(editK);
      KS.push(reactK("Reactions", ["dcReacts"], function () {
        return '<p class="hint">' + help(P + ".dcReacts") + "</p>" + (m.dcReacts || []).map(function (r, k) {
          var K = P + ".dcReacts." + k, pic = r.pic !== undefined;
          return '<div class="fb-row">' + (pic ? field(K + ".pic", "", { type: "url", ph: "Server emoji picture link" }) + field(K + ".alt", "", { ph: "Describe it, like :puck:" }) : field(K + ".emoji", "", { ph: "emoji", cls: "fb-emoji" })) +
            field(K + ".count", "", { ph: "1", cls: "fb-time" }) + field(K + ".me", "Yours", { type: "check" }) + btn("dcr-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>";
        }).join("") + btn("dcr-add:" + bi + ":" + mi, "+ Reaction") + " " + btn("dcre-add:" + bi + ":" + mi, "+ A server emoji reaction");
      }, function (m) { return (m.dcReacts || []).map(function (r) { return r.emoji || r.alt || ""; }).join(" "); }));
      KS[KS.length - 1].init = function (m) { m.dcReacts = [{ emoji: "", count: "1", me: false }]; };
      return KS;
    }
    if (gr) {
      if (!grGallery(m)) KS.push({ k: "reply", label: "Reply", at: "above", keys: ["replyTo", "grQWho", "grQText"], has: function (m) { return !!m.replyTo || !!t(m.grQWho); },
        sum: function (m) { return m.replyTo ? replyTo(m) : t(m.grQWho) ? t(m.grQWho) + ": " + cut(m.grQText, 30) : ""; },
        body: function () { return replyField(b, P, mi) + field(P + ".grQWho", "Or replying to someone's earlier message: who", { ph: "Luca" }) + field(P + ".grQText", "What it said", { ph: "lol are you watching me right now" }); } });
      KS.push({ k: "media", label: "Embedded videos/pictures", at: "in", one: true, keys: ["photos", "vidMode", "dcVideoSrc", "dcVideoTitle", "vDesc", "vVert"],
        has: function (m) { return m.photos.length > 0 || !!m.vidMode; },
        sum: function (m) { return m.vidMode === "still" ? "a video still with a play button" : m.vidMode ? cut(m.dcVideoTitle, 30) || "a video that plays" : nPics(m); },
        body: function () {
          return field(P + ".vidMode", "", { aria: "Embedded videos or pictures", type: "select", re: true, options: [["", "A photo"], ["real", VID_REAL], ["still", "A still from a video, with a play button"]] }) +
            (m.vidMode === "real" ? vidBody(false)() : '<p class="hint">For a video described in words, describe the picture starting with Video:</p>' + picBody(1)());
        } });
      KS.push({ k: "grOnce", label: "View Once", at: "in", plain: "grOnce" }, { k: "grMap", label: "A location (map pin on the photo)", at: "in", plain: "grMap" });
      if (!me) KS.push({ k: "grLike", label: "Double tap to like", at: "under", plain: "grLike" });
      KS.push({ k: "grTail", at: "under", inline: field(P + ".grTail", "Tail", { type: "select", options: [["", "On the last in a row"], ["1", "Always"], ["0", "Never"]] }) });
      return KS;
    }
    // iMessage, WhatsApp, Twitter/X and Instagram DMs and Messenger
    if (imsg) KS.push(reactK("Tapbacks", ["reacts"], function () {
      return m.reacts.map(function (r, k) {
        return '<div class="fb-row">' + field(P + ".reacts." + k + ".by", "", { type: "select", options: S.cast.map(function (c) { return [c.id, nameOf(c)]; }) }) +
          field(P + ".reacts." + k + ".emoji", "", { ph: "emoji", cls: "fb-emoji" }) + btn("tap-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>";
      }).join("") + btn("tap-add:" + bi + ":" + mi, "+ Tapback");
    }, function (m) { return m.reacts.map(function (r) { return r.emoji; }).join(" "); }));
    if (imsg) { KS[KS.length - 1].at = "above"; KS[KS.length - 1].init = function (m) { m.reacts = [{ by: b.pov, emoji: "" }]; }; }
    KS.push({ k: "reply", label: "Reply", at: "above", keys: ["replyTo", "noReplyLine", "replyLine", "qWho", "qText", "qPlain", "qOld"], has: function (m) { return !!m.replyTo; }, sum: replyTo,
      body: function () { return replyField(b, P, mi) + (imsg && m.replyTo ? '<div class="fb-row">' + field(P + ".noReplyLine", "'Replied' line above it", { type: "check", inv: true }) + field(P + ".replyLine", "", { ph: me ? "You replied" : nameOf(char(m.from)) + " replied" }) + "</div>" +
        field(P + ".noThread", "Curved line from the quote to the reply", { type: "check", inv: true }) : ""); } });
    if (wa) KS.push({ k: "fwd", label: "Forwarded", at: "above", plain: "fwd" });
    // someone the phone hasn't saved: a one-off with a number typed has always shown it, so their tick starts on
    if (wa && b.group && m.from !== b.pov && char(m.from)) KS.push({ k: "waNo", at: "above", inline: waNoTick(b, bi, mi, m, char(m.from), P) });
    if (imsg) KS.push({ k: "sms", label: "Green text message", at: "in", plain: "sms" });
    if (wa) KS.push({ k: "big", label: "Large emoji", at: "in", plain: "big" });

    if (imsg || ig || fbm || dm) KS.push(callK(function () { return callFields(P, m, b.type, true); }));
    if (wa) KS.push(callK(function () { return field(P + ".call", "", { aria: "Call", type: "select", re: true, options: [["voice", "Voice call"], ["video", "Video call"]] }) +
      field(P + ".missed", "Missed call", { type: "check", re: true }) + (m.missed ? "" : field(P + ".callLen", "How long", { ph: "44 secs" })); }));
    // pictures and videos are one choice: up to four pictures, a video that plays, or a still with a play button
    KS.push({ k: "media", label: "Embedded videos/pictures", at: "in", one: true, keys: ["photos", "vidMode", "dcVideoSrc", "dcVideoTitle", "vDesc", "vVert"],
      has: function (m) { return m.photos.length > 0 || !!m.vidMode; },
      sum: function (m) { return m.vidMode === "still" ? "a video still with a play button" : m.vidMode ? cut(m.dcVideoTitle, 30) || "a video that plays" : nPics(m); },
      body: function () {
        return field(P + ".vidMode", "", { aria: "Embedded videos or pictures", type: "select", re: true, options: [["", "Pictures (up to 4)"], ["real", VID_REAL], ["still", VID_STILL]] }) +
          (m.vidMode ? (m.vidMode === "real" ? '<p class="hint">For a shared link with a card under the video (like YouTube), pick Link card.</p>' : "") + vidBody(false)() : picBody(4)());
      } });
    KS.push(voiceK(function () { return field(P + ".voice", "How long", { ph: "0:02", cls: "fb-time" }); }));
    KS[KS.length - 1].init = function (m) { m.voice = "0:02"; };
    // a link card, the same fold in every chat, top to bottom as it shows: what's on top of the card, then its words.
    // The title can be a fake link (just the look) or a real one (its address makes it open)
    var linkFold = function (intro, pre, desc) { return function () { var K = P + ".link", l = m.link;
      if (!l.top || l.top === "words") l.top = linkTop(l, fbm);
      var pic = '<div class="fb-acct">' + field(K + ".img", "Picture link", { type: "url", ph: "https://..." }) + field(K + ".alt", "Alt text", { ph: "Describe the picture" }) +
        field(K + ".imgdesc", "Or, with no picture, describe it in words", { ph: "Three men looking weird" }) + "</div>";
      var top = l.top === "video" ? field(K + ".video", "Video link", { type: "url", ph: "A normal YouTube or Vimeo link is fine" }) + vertField(K, l, "video") + field(K + ".imgdesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video" }) :
        l.top === "img" ? pic : l.top === "still" ? pic + '<p class="hint">One picture as the still, or the picture described in words starting with Video:</p>' : "";
      return '<p class="hint">' + intro + "</p>" + (pre || "") +
        field(K + ".top", "On top of the card", { type: "select", re: true, options: [["none", "Nothing"], ["img", "A picture"], ["video", VID_REAL], ["still", VID_STILL.replace(" (the first picture)", "")]] }) + top +
        field(K + ".url", "Web address", { ph: "youtu.be" }) + (wa ? field(K + ".showUrl", "Show the web address above the card", { type: "check" }) : "") +
        field(K + ".title", "Title", { ph: "The page's or video's title" }) + field(K + ".fake", "Format as link", { type: "check" }) +
        field(K + ".href", "Its address (makes the title a real link)", { type: "url", ph: "https://... (optional)" }) +
        (desc ? field(K + ".desc", "Channel or site name (optional)", { ph: "Crooked Media" }) : ""); }; };
    if (ig) KS.push(Object.assign(linkK(), { keys: ["link", "linkInfo", "linkShare"], body: function () {
      if (m.linkInfo === undefined) m.linkInfo = true;
      if (m.linkShare === undefined) m.linkShare = true;
      return linkFold("A link card, on its own." + help(P + ".link.url"), '<div class="fb-row">' + field(P + ".linkInfo", "Info button", { type: "check" }) + field(P + ".linkShare", "Share button", { type: "check" }) + "</div>", false)(); } }));
    if (dm || imsg) KS.push(linkK(linkFold("A link card, under the message or on its own.", "", true)));
    if (fbm) KS.push(linkK(linkFold("A link card, under the message or on its own.", "", false)));
    if (wa) KS.push(linkK(linkFold("The message's words become the caption under it.", "", true)));
    // then the kinds only one app has
    if (wa) KS.push({ k: "contact", label: "Contact card", at: "in", one: true, keys: ["contact"], has: function (m) { return !!m.contact; }, init: function (m) { m.contact = (S.cast[0] || {}).id || ""; },
      sum: function (m) { return char(m.contact) ? nameOf(char(m.contact)) : ""; }, body: function () { return field(P + ".contact", "", { aria: "Contact card", type: "select", re: true, options: castOptions() }); } });
    if (ig) {
      // what's shared in the message: a picture post, a reel, a link or a story
      var shareKeys = ["hasPost", "postReel", "postBy", "postAcc", "postIni", "postCol", "postImg", "postAlt", "postLand", "postDesc", "postMore", "postCap", "postShare", "postSave"];
      var postBody = function () {
        if (m.postShare === undefined) m.postShare = true;
        if (m.postSave === undefined) m.postSave = true;
        var reelOnly = m.postReel;
        return '<div class="fb-row">' + field(P + ".postShare", "Share button", { type: "check" }) + field(P + ".postSave", "Save button", { type: "check" }) + "</div>" +
          field(P + ".postBy", "Posted by", { type: "select", re: true, options: [["", "Someone not in the cast"]].concat(castOptions()) }) +
          (char(m.postBy) ? "" : '<div class="fb-row">' + field(P + ".postAcc", "", { ph: "Their username" }) + field(P + ".postIni", "", { ph: (t(m.postAcc) || "s").charAt(0).toUpperCase(), cls: "fb-time" }) +
            field(P + ".postCol", "", { type: "select", options: [["", "Grey"]].concat(Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; })) }) + "</div>") +
          (reelOnly ? '<p class="hint">A reel is one picture, a still from the video. The play button and the reel sign go on it for you.</p>' : "") +
          field(P + ".postImg", "", { type: "url", ph: reelOnly ? "Video still link" : "Picture link", wrap: true }) + field(P + ".postAlt", "", { ph: reelOnly ? "Describe the video still (alt text)" : "Describe the picture (alt text)", wrap: true }) +
          (reelOnly ? "" : field(P + ".postLand", "Landscape picture", { type: "check" })) +
          field(P + ".postDesc", "", { ph: reelOnly ? "Or, with no picture, describe the video in words" : "Or, with no picture, describe it in words", wrap: true }) +
          (reelOnly ? "" : (m.postMore || []).map(function (x, k) {
            var K = P + ".postMore." + k;
            return '<div class="fb-acct"><div class="fb-row">' + field(K + ".url", "", { type: "url", ph: "Next picture link" }) + btn("ppic-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>" +
              field(K + ".alt", "", { ph: "Describe the picture (alt text)", wrap: true }) + field(K + ".desc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) +
              field(K + ".land", "Landscape picture", { type: "check" }) + "</div>";
          }).join("") + btn("ppic-add:" + bi + ":" + mi, "+ Another picture (a carousel)")) +
          field(P + ".postCap", "", { ph: "The caption (reels usually have none)", wrap: true });
      };
      var postSum = function (m) { return (char(m.postBy) ? nameOf(char(m.postBy)) : t(m.postAcc)) || ""; };
      KS.push({ k: "post", label: "Picture post", at: "in", one: true, keys: shareKeys, has: function (m) { return igdmKind(m) === "post"; }, init: function (m) { m.hasPost = true; m.postReel = false; }, sum: postSum, body: postBody });
      KS.push({ k: "reel", label: "Reel", at: "in", one: true, keys: shareKeys, has: function (m) { return igdmKind(m) === "reel"; }, init: function (m) { m.hasPost = true; m.postReel = true; }, sum: postSum, body: postBody });
      KS.push({ k: "story", label: "Story", at: "in", one: true, keys: ["shared", "storyText"], has: function (m) { return igdmKind(m) === "story"; }, init: function (m) { m.shared = true; m.storyText = ""; },
        sum: function (m) { return cut(m.storyText, 30); }, body: function () {          if (m.storyText === undefined) { m.storyText = m.text; m.text = ""; }
          return field(P + ".storyText", "The story", { ph: 'Shared a story from @shane.h: "6am skate. Again."', wrap: true }) + '<p class="hint">It goes in an outlined box. Anything typed in the message box goes under it, as the words sent with the story.</p>'; } });
    }
    // under the bubble
    if (imsg || wa) KS.push({ k: "edited", label: "Edited", at: "under", plain: "edited" }); else if (fbm) KS.push({ k: "edited", label: "Edited", at: "above", plain: "edited" }); else KS.push(editK);
    if (imsg) KS.push({ k: "status", label: "Read receipt", at: "under", keys: ["status"], has: function (m) { return !!t(m.status); }, sum: function (m) { return t(m.status); },
      body: function () { return '<p class="hint">The small grey line under the message, like Read 10:29 or Delivered.</p>' + field(P + ".status", "", { aria: "Read receipt", ph: "Read 10:29", wrap: true }); } });
    if (wa || ig) KS.push(reactK("Reactions", ig ? ["waReacts", "waCount", "faces", "countPlain"] : ["waReacts", "waCount"], function () {
      var h = '<div class="fb-row">' + field(P + ".waReacts", "", { ph: "emoji" }) + field(P + ".waCount", ig ? "How many" : "Count", { ph: "2", cls: "fb-time" }) + "</div>";
      if (ig) h += '<p class="hint">Who reacted:' + help(P + ".faces") + "</p>" + (m.faces || []).map(function (f, k) {
        return '<div class="fb-row">' + field(P + ".faces." + k, "", { type: "select", options: castOptions() }) + btn("face-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>"; }).join("") + btn("face-add:" + bi + ":" + mi, "+ Someone who reacted");
      return h;
    }));
    if (wa && me) KS.push({ k: "tick", at: "under", inline: field(P + ".tick", "Ticks", { type: "select", options: [["read", "Read (blue)"], ["delivered", "Delivered (grey)"], ["sent", "Sent (one tick)"], ["", "None"]] }) });
    if (fbm) KS.push(reactK("Reactions", ["waReacts", "waCount", "oldReact"], function () { return '<div class="fb-row">' + field(P + ".waReacts", "", { ph: "emoji" }) + field(P + ".waCount", "Count", { ph: "2", cls: "fb-time" }) + "</div>"; }));
    if (dm) KS.push(reactK("Reactions", ["waReacts", "waCount"], function () { return '<div class="fb-row">' + field(P + ".waReacts", "", { ph: "emoji" }) + field(P + ".waCount", "Count", { ph: "2", cls: "fb-time" }) + "</div>"; }));
    // (only on the POV character's own messages, but one that's already on someone else's still shows, so it can be seen and taken off)
    if (dm && (me || t(m.status))) KS.push({ k: "status", label: "Seen or Sent", at: "under", keys: ["status"], has: function (m) { return !!t(m.status); }, sum: function (m) { return t(m.status); }, init: function (m) { m.status = "Seen"; },
      body: function () { return field(P + ".status", "", { ph: "Seen" }); } });
    if (ig) KS.push({ k: "status", label: "Seen", at: "under", keys: ["status"], has: function (m) { return !!t(m.status); }, sum: function (m) { return t(m.status); },
      body: function () { return '<p class="hint">The small grey line under the message, like Seen or Seen by 3.</p>' + field(P + ".status", "", { aria: "Seen", ph: b.group ? "Seen by 3" : "Seen" }); } });
    if (fbm) KS.push({ k: "seenBy", label: "Seen by", at: "under", keys: ["seenBy"], has: function (m) { return !!t(m.seenBy); }, sum: function (m) { return t(m.seenBy); },
      body: function () { return field(P + ".seenBy", "", { ph: "Rose" }); } });
    // WhatsApp keeps the words as the caption under pictures, a video or a link, and Instagram puts them under a shared story
    KS.forEach(function (x) { if (wa && (x.k === "media" || x.k === "link") || ig && x.k === "story") x.caption = true; });
    // iMessage offers only what the real app has: no tapbacks, reply or edit on a call, no edit on a voice message or a green SMS bubble,
    // no voice message as SMS, and the read receipt and SMS only on the POV character's own messages (one already used always stays)
    // X DMs and Messenger: nothing above or under a call; Messenger's voice message bubble has no room for a reaction
    if (dm || fbm) {
      var dr = {};
      if (m.call) dr.reply = dr.edited = dr.reacts = 1;
      if (fbm && t(m.voice)) dr.edited = 1;
      KS = KS.filter(function (x) { return !dr[x.k] || (x.plain ? !!m[x.plain] : kindOn(m, x)); });
    }
    if (imsg) {
      var drop = {};
      if (m.call) drop.reacts = drop.reply = drop.edited = 1;
      if (t(m.voice)) drop.edited = 1;
      if (m.sms) drop.edited = drop.voice = 1;
      if (!me) drop.status = drop.sms = 1;
      KS = KS.filter(function (x) { return !drop[x.k] || (x.plain ? !!m[x.plain] : kindOn(m, x)); });
      // the green only shows on a text bubble: a call, a voice message, pictures, a video or a link card has none, so the tick goes
      if (m.call || t(m.voice) || m.photos.length || m.vidMode || hasLink(m)) KS = KS.filter(function (x) { return x.k !== "sms"; });
    }
    return KS;
  }

  function msgRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi, wa = b.type === "wa", dm = b.type === "twdm", ig = b.type === "igdm", dc = isDc(b), h = [];
    var side = noteRow(m) ? " sys" : m.from === b.pov ? " out" : "";
    h.push('<li class="fb-msg' + side + '">');
    h.push('<div class="fb-row">' + field(P + ".from", "", { aria: "Who it's from", type: "select", re: true, help: noteRow(m) ? m.from : "", options: speakerOptions(b) }));
    if (m.from === "typing" || m.from === "dcjoin") { typer(b, m); h.push(field(P + ".by", "", { aria: "Who", type: "select", re: true, options: S.cast.map(function (c) { return [c.id, nameOf(c) + (c.id === b.pov && !dc ? " (POV character)" : "")]; }) })); if (m.from === "typing" && wa && b.group && m.by !== b.pov) h.push(waNoTick(b, bi, mi, m, char(m.by), P));
      if (m.from === "typing") h.push(field(P + ".anim", "Animated dots", { type: "check", re: true }) + (m.anim ? field(P + ".animCol", "", { aria: "Dot colour", type: "select", options: ANIM_COLS }) : "")); }
    var mty = msgType(b, bi, mi, m);
    if (mty && !mty.caption && !t(m.text)) h.push('<span class="hint fb-type">' + mty.label + "</span>");
    else if (m.from !== "typing") h.push((mty && mty.caption ? '<div class="fb-textcol">' : "") + field(P + ".text", "", { ph: m.from === "sys" ? (dc ? "October 2, 2022" : "Today 11:48 PM") : m.from === "dcnew" ? "(a date, if you like)" : m.from === "dcrenamed" ? "PoseyRosey changed the group name: **Car of Doom**. <<Edit group>>" : m.from === "dccall" ? (m.missed ? "Missed call from irozanov" : "Call Ended") : m.from === "dcjoin" ? "Welcome, " + (char(m.by) ? dcPlain(char(m.by)) : "") + ". We hope you brought pizza." : mty && mty.caption ? "Caption (optional)" : m.photos.length || m.link ? "(no text, open extras for more)" : "Message", cls: "fb-text" }) +
      (mty && mty.caption ? '<p class="hint fb-cap">' + mty.label + "</p></div>" : "")); // the words stay, as the caption, and the type goes under the box
    if ((wa || dc || b.type === "gr") && !noteRow(m) || m.from === "dcjoin" || m.from === "dcrenamed") h.push(field(P + ".time", "", { ph: dc ? (mi && b.msgs[mi - 1].from === m.from ? "(goes under it)" : "Today at 9:15 AM") : "09:15", cls: "fb-time" + (dc ? " fb-dctime" : "") }));
    h.push('<span class="fb-tools">' + (noteRow(m) ? "" : btn("msg-more:" + bi + ":" + mi, m.open ? "Less" : "Extras", "Extras for this message")) +
      btn("msg-up:" + bi + ":" + mi, "&uarr;", "Move up") + btn("msg-down:" + bi + ":" + mi, "&darr;", "Move down") +
      btn("msg-ins:" + bi + ":" + mi, "+", "Add a message under this one") + btn("msg-del:" + bi + ":" + mi, "&times;", "Delete this message") + "</span></div>");
    if (m.from === "dccall") {
      // how long and when, missed or not, and the little faces of who was in the call
      if (!m.callFaces) m.callFaces = [];
      h.push('<div class="fb-extras"><div class="fb-row">' + field(P + ".callLen", "", { ph: m.ongoing ? "00:00:06 – Tap to join" : "an hour – 05/10/2026 14:40" }) + (m.ongoing ? "" : field(P + ".missed", "Missed", { type: "check", re: true })) + field(P + ".ongoing", "Going on now", { type: "check", re: true }) + "</div>" +
        '<p class="hint">Who was in the call:</p>' + m.callFaces.map(function (id, k) {
          return '<div class="fb-row">' + field(P + ".callFaces." + k, "", { aria: "Someone in the call", type: "select", options: castOptions() }) + btn("callface-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>";
        }).join("") + btn("callface-add:" + bi + ":" + mi, "+ Someone in the call") + "</div>");
    }
    if (m.open && !noteRow(m)) h.push(kindPanel(bi, mi, m, P, kindsFor(b, bi, mi, m), dc ? dcFmtRow(P) : ""));
    h.push("</li>");
    return h.join("");
  }

  // Discord: the formatting buttons, at the top of a message's extras
  function dcFmtRow(P) {
    return '<p class="hint">Select some words in the message, then press one of these:' + help(P + ".dcfmt") + '</p><div class="fb-fmt">' + [["bold", "Bold"], ["ital", "Italics"], ["spoiler", "Spoiler"], ["mention", "@mention"], ["mentionme", "@mention of the POV character"], ["role", "@role"], ["channel", "#channel"], ["code", "Code"]].map(function (x) { return btn("fmt:" + x[0], x[1]); }).join(" ") + "</div>";
  }
  // pick an earlier message to reply to (WhatsApp and Twitter/X DMs)
  function replyField(b, P, mi) {
    var earlier = b.msgs.slice(0, mi).filter(function (x) { return char(x.from) && !x.call; }); // a call can't be replied to
    var ext = /^(imsg|wa|twdm|igdm|fbm)$/.test(b.type); // a message from before the chat starts (Grindr and Discord have their own boxes)
    // who sent it starts as the other person (or the first person who isn't the POV character), so the quote always has a name
    var em = b.msgs[mi]; if (ext && em.replyTo === "ext" && !char(em.qWho)) { var ow = others(b)[0] || S.cast.filter(function (c) { return c.id !== b.pov; })[0] || char(b.pov); if (ow) em.qWho = ow.id; }
    return field(P + ".replyTo", "Replying to", { type: "select", re: ext, options: [["", "Not a reply"]].concat(earlier.map(function (x) {
      var t = plain(x.text).trim() || "(" + (msgKindWord(x) || "photo") + ")"; return [x.id, nameOf(char(x.from)) + ": " + (t.length > 40 ? t.slice(0, 40) + "..." : t)];
    }), ext ? [["ext", "A message not shown here"]] : []) }) +
      (ext && b.msgs[mi].replyTo === "ext" ? '<div class="fb-acct">' + field(P + ".qWho", "Who sent it", { type: "select", re: true, options: castOptions() }) +
        field(P + ".qText", "What it said", { ph: "see you at the rink" }) + "</div>" : "");
  }
  // pick one of a profile's extra accounts on this app (only shown when they have one)
  function accField(path, c, app) {
    var accs = isProfile(c) ? c.prof.accounts.filter(function (a) { return a.app === app && MP.slugify(a.acc); }) : [];
    var ex = extraAccs(c).filter(function (n) { return !accs.some(function (a) { return MP.slugify(a.acc) === n; }); });
    if (!accs.length && !ex.length) return "";
    return field(path, "Which account", { type: "select", options: [["", "Their main account"]].concat(accs.map(function (a) {
      return [MP.slugify(a.acc), "acc-" + MP.slugify(a.acc) + (t(a.handle) ? " (" + t(a.handle) + ")" : "")]; })).concat(ex.map(function (n) { return [n, "acc-" + n + " (from Advanced Profile Options)"]; })) });
  }
  function castOptions() { return S.cast.map(function (c) { return [c.id, nameOf(c)]; }); }
  // the picture boxes: with no pictures yet, the first box is already there to type a link in, and "+ Picture" adds more
  // a chat message's pictures (up to four) and a video, either way, in every chat
  function chatPicFields(P, bi, mi, m, wa) {
    var h = ['<p class="hint">Pictures (up to four' + (wa ? "; with pictures, the message text becomes the caption" : "") + "):</p>"];
    photoBoxes(m).forEach(function (p, k) {
      var K = P + ".photos." + k;
      h.push('<div class="fb-acct"><div class="fb-row">' + field(K + ".url", "", { type: "url", ph: "Picture link" }) + photoDel(bi, mi, k, p) + "</div>" +
        field(K + ".alt", "", { ph: "Describe the picture (alt text)", wrap: true }) + field(K + ".desc", "", { ph: "Or, with no picture, describe it in words", wrap: true }) +
        field(K + ".land", "Landscape picture", { type: "check" }) + "</div>");
    });
    h.push(photoAdd(bi, mi, m, 4));
    h.push(field(P + ".vidMode", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
    if (m.vidMode === "still") h.push('<p class="hint">One picture as the still, or the picture described in words starting with Video:</p>');
    if (m.vidMode === "real") h.push('<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m) +
      field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video" }));
    return h.join("");
  }
  function photoBoxes(m) { return m.photos.length ? m.photos : [null]; }
  function photoDel(bi, mi, k, p) { return p ? btn("photo-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") : ""; }
  function photoAdd(bi, mi, m, max) { return m.photos.length && m.photos.length < max ? btn("photo-add:" + bi + ":" + mi, "+ Picture") : ""; }
  function pictureRows(P, bi, mi, m, max, land, title) {
    var h = ['<p class="hint">Pictures' + (max ? " (up to " + max + ")" : "") + ":</p>"];
    photoBoxes(m).forEach(function (p, k) {
      var K = P + ".photos." + k;
      h.push('<div class="fb-acct"><div class="fb-row">' + field(K + ".url", "", { type: "url", ph: "Picture link" }) + photoDel(bi, mi, k, p) + "</div>" +
        field(K + ".alt", "", { ph: "Describe the picture (alt text)" }) + field(K + ".desc", "", { ph: "Or, with no picture, describe it in words" }) +
        (land ? field(K + ".land", "Landscape picture", { type: "check" }) : "") + (title ? field(K + ".title", "", { ph: "A title under it (optional)" }) : "") + "</div>");
    });
    h.push(photoAdd(bi, mi, m, max || 99));
    return h.join("");
  }
  function rowTools(bi, mi, m, extras) {
    var ty = S.blocks[bi].type;
    var plus = ty === "twthread" ? "Add a reply below this" : ty === "twfeed" || ty === "twone" ? "Add a tweet below this" : /^(ig|tb|fb|rd)/.test(ty) ? "Add a post below this" : "Add a message below this";
    return '<span class="fb-tools">' + (extras ? btn("msg-more:" + bi + ":" + mi, m.open ? "Less" : "Extras", "Extras") : "") +
      btn("msg-up:" + bi + ":" + mi, "&uarr;", "Move up") + btn("msg-down:" + bi + ":" + mi, "&darr;", "Move down") +
      btn("msg-ins:" + bi + ":" + mi, "+", plus) + btn("msg-del:" + bi + ":" + mi, "&times;", "Delete") + "</span>";
  }
  function fmtButtons() {
    return ""; // the Translation, Easter egg and Fake link buttons are in the bar at the top of Chats and posts
  }


  // one Tumblr post: who posted it, the words and pictures up top; the reblog chain, asks and everything else in the extras
  function tbBlogFields(X, x, timePh, noWho) {
    var c = char(x.who);
    return '<div class="fb-row">' + (noWho ? "" : field(X + ".who", "", { type: "select", re: true, options: castOptions() })) + field(X + ".time", "", { ph: timePh, cls: "fb-time" }) +
      field(X + ".reblog", "Green reblog badge", { type: "check" }) + field(X + ".follow", "Follow button", { type: "check" }) +
      field(X + ".checks", "", { type: "select", options: [["", "No checkmarks"], ["2", "2 checkmarks"], ["4", "4"], ["6", "6"], ["8", "8"], ["10", "10"], ["12", "12"], ["blue", "2 blue"]] }) + "</div>" +
      (isProfile(c) ? accField(X + ".acc", c, "tb") : "");
  }
  // a video, added like a picture: a still (the first picture, with a play button) or the real thing
  // (only an original post can have one: op; one already there stays, so it can be taken off)
  // act is the end of the buttons' names (the post, or which reblog)
  function tbVidBtn(x, act, op) { return x.vidMode || !op ? "" : " " + btn("tbv-add:" + act, "+ Video"); }
  function tbVidFields(P, x, act) {
    if (!x.vidMode) return "";
    var h = '<div class="fb-row">' + field(P + ".vidMode", "Video", { type: "select", re: true, options: [["still", VID_STILL], ["real", VID_REAL]] }) +
      btn("tbv-del:" + act, "&times;", "Remove the video") + "</div>";
    if (x.vidMode === "real") h += '<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, x) +
      field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video (optional)" });
    return h;
  }
  // a link post's card, under the words
  function tbLinkFields(P, m) {
    var h = "<div>" + field(P + ".tbLink", "Link card", { type: "check", re: true }) + "</div>";
    if (m.tbLink) h += '<div class="fb-acct">' + field(P + ".tbLImg", "", { type: "url", ph: "The page's picture link" }) + field(P + ".tbLAlt", "", { ph: "Describe the picture (alt text)" }) +
      field(P + ".tbLImgDesc", "", { ph: "Or, with no picture, describe it in words" }) + field(P + ".tbLTitle", "", { ph: "The page's title" }) +
      field(P + ".tbLHref", "", { type: "url", ph: "Its address, to make the title a real link (optional)" }) + field(P + ".tbLDesc", "", { ph: "A line about the page (optional)" }) + field(P + ".tbLUrl", "", { ph: "archiveofourown.org" }) + "</div>";
    return h;
  }
  // pictures in one blog's part of a reblog chain
  function tbEntryPics(X, bi, mi, k, e) {
    if (!e.photos) e.photos = [];
    var h = (e.photos.length ? field(X + ".tbLead", "", { ph: "Hidden line before the pictures: Gifset: 6 gifs" }) : "") + e.photos.map(function (p, j) {
      var K = X + ".photos." + j;
      return '<div class="fb-row">' + field(K + ".url", "", { type: "url", ph: "Picture link" }) + field(K + ".alt", "", { ph: "Describe the picture (alt text)" }) +
        field(K + ".land", "Landscape", { type: "check" }) + btn("tbrp-del:" + bi + ":" + mi + ":" + k + ":" + j, "&times;", "Remove") + "</div>";
    }).join("");
    h += btn("tbrp-add:" + bi + ":" + mi + ":" + k, "+ Picture") + tbVidBtn(e, bi + ":" + mi + ":" + k, k === 0);
    if (e.photos.length > 1 && e.vidMode !== "still") h += field(X + ".rows", "", { ph: "Pictures per row: 1 3w 2w (w wide, t tall)" });
    return h + tbVidFields(X, e, bi + ":" + mi + ":" + k);
  }
  // in the order things were added to it: the original post first, then each reblog (the last one is the blog at the top)
  function tbRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi, h = [], old = tbIsOld(b, m), c = char(m.from);
    if (!m.tbChain) m.tbChain = []; if (!m.asks) m.asks = [];
    var chain = m.tbChain.length > 0;
    // the top row: the post, when it was posted (by the last blog below), and its buttons
    // a folded post (or part of one) is just its name line: who, and the start of what they wrote (only while editing, the HTML stays the same)
    function gist(who, text) { var w = char(who); return (w ? esc(nameOf(w)) + ": " : "") + esc(plain(t(text)).replace(/\[(photos|picture \d+)\]/g, "").replace(/\s+/g, " ").trim().slice(0, 60)); }
    function foldBtn(act, open, label, sum) {
      return '<button type="button" class="fb-fold" data-act="' + act + '" aria-expanded="' + open + '">' + (open ? "&#9662; " : "&#9656; ") + "<b>" + label + "</b>" + (!open && sum ? ' <span class="hint">' + sum + "</span>" : "") + "</button>";
    }
    var first = chain ? m.tbChain[0] : m;
    // folded: every blog in it, newest first, then the original post's words
    function postGist() {
      var names = [];
      [m.from].concat(m.tbChain.map(function (e) { return e.who; }).reverse()).forEach(function (id) { var w = char(id); if (w && names[names.length - 1] !== nameOf(w)) names.push(nameOf(w)); });
      var words = gist("", t(first.text) || t(m.quote) || t(m.chat) || (m.asks[0] ? m.asks[0].text : "") || m.poll);
      return esc(names.join(", ")) + (names.length && words ? ": " : "") + words;
    }
    h.push('<li class="fb-msg"><div class="fb-row">' + foldBtn("tbp-fold:" + bi + ":" + mi, !m.fold, "Post " + (mi + 1), postGist()) +
      (m.fold || m.noTop ? "" : field(P + ".time", "", { ph: "2h ago", cls: "fb-time" })) + rowTools(bi, mi, m, !m.fold) + "</div>");
    if (m.fold) return h.concat(["</li>"]).join("");
    // reblogged without commentary: the top line says who reblogged it from whom (picked here), and there's no comment of their own
    var quietBox = !m.noTop && !!m.rbQuiet, blogs = S.cast.map(function (x) { return tbName(x, null); });
    if (t(m.rbFrom) && blogs.indexOf(t(m.rbFrom)) < 0) blogs.push(t(m.rbFrom));
    var rbFields = m.noTop ? "" : '<div class="fb-acct">' + field(P + ".rbQuiet", "Reblogged without commentary", { type: "check", re: true }) +
      (quietBox ? '<div class="fb-row"><label for="f-' + P.replace(/\./g, "-") + '-from">Reblogged by</label>' + field(P + ".from", "", { type: "select", re: true, options: castOptions() }) +
        '<label for="f-' + P.replace(/\./g, "-") + '-rbFrom">from</label>' + field(P + ".rbFrom", "", { type: "select", re: true, options: [["", "(pick a blog)"]].concat(blogs.map(function (x) { return [x, x]; })) }) + "</div>" +
        (isProfile(c) ? accField(P + ".acc", c, "tb") : "")
      // a "Reblogged X" line from before (with a comment) can still be changed or cleared
      : t(m.rbFrom) ? field(P + ".rbFrom", old ? "Reblogged from (in the top line)" : "Reblogged from (shown by the time)", { re: true }) : "") + "</div>";
    if (m.open) {
      h.push('<div class="fb-extras">' + fmtButtons());
      h.push('<h4 class="fb-h">The name line at the top</h4>' + '<p class="hint">It\'s the blog of the last reblog below (or of the original post).</p>' + field(P + ".noTop", "Name line at the top", { type: "check", re: true, inv: true }));
      // old Tumblr had no green reblog badge
      if (!m.noTop) h.push('<div class="fb-row">' +
        (old ? "" : field(P + ".reblog", "Green reblog badge", { type: "check" })) + field(P + ".follow", "Follow button", { type: "check" }) +
        (old ? "" : field(P + ".checks", "", { type: "select", options: [["", "No checkmarks"], ["2", "2 checkmarks"], ["4", "4"], ["6", "6"], ["8", "8"], ["10", "10"], ["12", "12"], ["blue", "2 blue"]] })) + "</div>");
      // on a dashboard (or a run of posts with one already old style) each post can be old or new style
      if (old) h.push(field(P + ".side", "Picture outside the box, on the left", { type: "check" }));
      if (b.type === "tbfeed" || b.type === "tbone" && m.oldStyle) h.push(field(P + ".oldStyle", b.type === "tbfeed" ? (b.tbOld ? "Old style (like the rest of the dashboard)" : "Just this post in the old style") : "Old style: each reblog in a box inside the next", { type: "check", re: true }));
      h.push("</div>");
    }
    h.push(field(P + ".title", "", { ph: "A title, in big letters at the top (optional)" }));
    // an ask reads above its answer on the screen, so its boxes sit above the first post's words (which are the answer)
    var askBoxes = m.asks.map(function (q, k) {
      var X = P + ".asks." + k, qc = char(q.who);
      return '<div class="fb-acct"><div class="fb-row">' + field(X + ".who", "", { type: "select", re: true, options: castOptions() }) +
        field(X + ".verb", "", { type: "select", options: [["asked", "asked"], ["answered", "answered"]] }) + btn("tba-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>" +
        (isProfile(qc) ? accField(X + ".acc", qc, "tb") : "") + field(X + ".text", "", { type: "area", rows: 2, ph: "What they asked, one paragraph per line" }) + "</div>";
    }).join(""), ans = m.asks.length > 0;
    // the original post, then each reblog: a name, what they wrote, and their pictures or video
    // a reblog's fold says whose post it reblogged: the blog (person and account) just before it
    function blogOf(who, acc) { var w = char(who); return w ? tbName(w, accOf(w, acc, "tb")) : ""; }
    function rbTitle(k) { var pe = m.tbChain[k - 1], n = pe ? blogOf(pe.who, pe.acc) : ""; return "Reblogged from" + (n ? " " + esc(n) : ""); }
    function moveBtns(k) {
      var n = m.tbChain.length, a = bi + ":" + mi + ":" + k;
      return (k > 1 ? btn("tbr-up:" + a, "&uarr;", "Move this reblog up") : "") + (k > 0 && k < n - 1 ? btn("tbr-down:" + a, "&darr;", "Move this reblog down") : "");
    }
    m.tbChain.forEach(function (e, k) {
      var X = P + ".tbChain." + k, ec = char(e.who);
      if (k === 1) h.push('<div class="fb-reblogs">');
      if (e.fold) { h.push('<div class="fb-acct"><div class="fb-row">' + foldBtn("tbe-fold:" + bi + ":" + mi + ":" + k, false, k === 0 ? "Original post" : rbTitle(k), gist(e.who, e.text)) + moveBtns(k) + btn("tbr-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div></div>"); return; }
      h.push('<div class="fb-acct"><div class="fb-row">' + foldBtn("tbe-fold:" + bi + ":" + mi + ":" + k, true, k === 0 ? "Original post" : rbTitle(k)) + moveBtns(k) + btn("tbr-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>" +
        '<div class="fb-row">' + field(X + ".who", "", { type: "select", re: true, options: castOptions() }) + "</div>" +
        // everything a reblog can have is in its fold (old style has no badge, checkmarks or time of its own)
        (!old ? tbBlogFields(X, e, "5h ago", true) : isProfile(ec) ? accField(X + ".acc", ec, "tb") : "") + (k === 0 ? askBoxes : "") +
        field(X + ".text", k === 0 && ans ? "Answer" : "", { type: "area", rows: 2, ph: k === 0 && ans ? "The answer, one paragraph per line. A line saying [photos] is where the pictures go" : k === 0 ? "The first post, one paragraph per line. A line saying [photos] is where the pictures go" : "What they added. Move a [picture 1] line to where that picture goes" }) +
        tbEntryPics(X, bi, mi, k, e) + "</div>");
    });
    // the last one: the blog whose name is at the top of the post
    // (the reblogs sit under the original post)
    var lastAct = "tbe-fold:" + bi + ":" + mi + ":" + m.tbChain.length, lastName = chain ? rbTitle(m.tbChain.length) : "Original post";
    if (m.tbChain.length === 1) h.push('<div class="fb-reblogs">');
    // reblogged without commentary: the newest reblog's fold holds just who reblogged it from whom
    if (quietBox && chain && !m.ownFold) h.push('<div class="fb-acct"><div class="fb-row">' + foldBtn(lastAct, true, lastName) + btn("tbr-del:" + bi + ":" + mi + ":" + m.tbChain.length, "&times;", "Remove") + "</div>" + rbFields + "</div>");
    else if (m.ownFold) h.push('<div class="fb-acct"><div class="fb-row">' + foldBtn(lastAct, false, lastName, gist(m.from, m.text)) + (chain ? btn("tbr-del:" + bi + ":" + mi + ":" + m.tbChain.length, "&times;", "Remove") : "") + "</div></div>");
    else h.push('<div class="fb-acct"><div class="fb-row">' + foldBtn(lastAct, true, lastName) + (chain ? btn("tbr-del:" + bi + ":" + mi + ":" + m.tbChain.length, "&times;", "Remove") : "") + "</div>" +
      (quietBox ? "" : '<div class="fb-row">' + field(P + ".from", "", { aria: "Who it's from", type: "select", re: true, options: castOptions() }) + "</div>" + (isProfile(c) ? accField(P + ".acc", c, "tb") : "")) + (chain ? "" : askBoxes) +
      field(P + ".text", ans && !chain ? "Answer" : "", { type: "area", rows: 2, ph: ans && !chain ? "The answer, one paragraph per line. A line saying [photos] is where the pictures go" : chain ? "What they added (leave it empty for a reblog with no comment)" : "What they posted, one paragraph per line. A line saying [photos] is where the pictures go" }) +
      (m.photos.length ? field(P + ".tbLead", "Hidden line before the pictures", { ph: "Gifset: 6 gifs" }) : "") +
      pictureRows(P, bi, mi, m, 10, true) + tbVidBtn(m, bi + ":" + mi, !chain) + tbVidFields(P, m, bi + ":" + mi) +
      (m.photos.length > 1 && m.vidMode !== "still" ? field(P + ".rows", "Pictures per row", { ph: "1 3w 2w (one, then three, then two: w wide, t tall)" }) : "") +
      (old ? "" : tbLinkFields(P, m)) + (chain ? rbFields : "") + "</div>");
    // old style: an ask couldn't be reblogged, so a post with one gets no more reblogs (HTML that has both keeps them)
    h.push((old && m.asks.length ? '<p class="fb-note">Old style asks couldn\'t be reblogged. Take the ask off to add a reblog.</p>' : btn("tbr-add:" + bi + ":" + mi, "Add reblog")) + (chain ? "</div>" : old && m.asks.length && !m.rbQuiet && !t(m.rbFrom) ? "" : rbFields));
    if (m.open) {
      h.push('<div class="fb-extras">');
      {
        h.push('<h4 class="fb-h">Asks</h4>');
        if (ans) h.push('<p class="hint">The ask\'s boxes are above the answer, in the original post.</p>');
        h.push(old && m.tbChain.length ? '<p class="fb-note">Old style asks couldn\'t be reblogged, so a reblog can\'t have one.</p>' : btn("tba-add:" + bi + ":" + mi, "+ Ask"));
        h.push('<h4 class="fb-h">Quote or chat post</h4>' + field(P + ".quote", "", { ph: "A quote, in big letters" }) + field(P + ".source", "", { ph: "Who said it" }) +
          field(P + ".chat", "", { type: "area", rows: 2, ph: "A chat post, one line each:\nShane: why are you awake" }));
      }
      // polls are only on new Tumblr: an old-style post only shows one that's already there
      if (m.hasPoll === undefined) m.hasPoll = has(m, "hasPoll");
      if (!old || m.hasPoll) {
        h.push('<h4 class="fb-h">Poll</h4>' + field(P + ".hasPoll", "A poll", { type: "check", re: true }));
        if (old) h.push('<p class="hint">Polls weren\'t on old Tumblr, but this one stays as it is.</p>');
        if (m.hasPoll) h.push(pollFields(P, m, true));
      }
      h.push("</div>");
    }
    // the tags, then the notes, after every reblog
    h.push('<h4 class="fb-h">Tags</h4>' + field(P + ".tbTags", "", { ph: "#cats #the cat is right" }));
    if (tbIsOld(b, m)) h.push(field(P + ".via", "Where it came from", { ph: "via Tumblr for iPhone" })); // (it shows between the tags and the notes)
    h.push('<h4 class="fb-h">Notes, reblogs and likes</h4>' + field(P + ".noStats", tbIsOld(b, m) ? "Notes, reblog and like row" : "Replies, reblogs and likes row", { type: "check", re: true, inv: true }));
    if (tbIsOld(b, m)) {
      // old style: the notes add up the three numbers (easy to switch to the new style), or are just a total (copied from an old post)
      if (m.notesWay == null) m.notesWay = tbNotesWay(m);
      h.push(field(P + ".notesWay", "", { type: "select", re: true, wrap: true, options: [["", "Notes: add up replies, reblogs, likes"], ["total", "Notes: just a total"]] }));
      if (m.notesWay === "total") h.push('<div class="fb-grid"><div>' + field(P + ".notes", "Notes", { ph: "4,812" }) + "</div><div>" + field(P + ".notesDate", "Date after the notes", { ph: "Mar 16th, 2014" }) + "</div></div>");
      else h.push('<div class="fb-grid"><div>' + field(P + ".replies", "Replies", { ph: "31" }) + "</div><div>" + field(P + ".reblogs", "Reblogs", { ph: "1,204" }) + "</div><div>" +
        field(P + ".likes", "Likes", { ph: "2,982" }) + "</div><div>" + field(P + ".notesDate", "Date after the notes", { ph: "Mar 16th, 2014" }) + "</div></div>" +
        '<p class="fb-note" data-sum="' + P + '">' + esc(tbNotesSum(m)) + " " + plural(tbNotesSum(m), "note", "notes") + "</p>");
      if (!m.noStats) h.push('<div class="fb-row">' + field(P + ".tbLike", "Clickable like", { type: "check", re: true }) + (m.tbLike ? field(P + ".liked", "Already liked", { type: "check" }) : "") + "</div>");
      h.push('<div class="fb-row">' + field(P + ".btnsTop", "Buttons at the top", { type: "check" }) + field(P + ".dateTop", "Date at the top", { type: "check" }) + "</div>");
    } else {
    if (!m.noStats) h.push('<div class="fb-grid"><div>' + field(P + ".replies", "Replies", { ph: "31" }) + field(P + ".noReplies", "Replies button", { type: "check", inv: true }) + "</div><div>" +
        field(P + ".reblogs", "Reblogs", { ph: "1,204" }) + "</div><div>" + field(P + ".likes", "Likes", { ph: "2,982" }) + "</div><div>" + field(P + ".noShare", "Share button", { type: "check", inv: true }) + "</div></div>");
    if (!m.noStats) h.push('<div class="fb-row">' + field(P + ".tbLike", "Clickable like", { type: "check", re: true }) + (m.tbLike ? field(P + ".liked", "Already liked", { type: "check" }) : "") + "</div>");
    h.push('<div class="fb-grid"><div>' + field(P + ".via", "Where it came from", { ph: "via Tumblr for iPhone" }) + "</div><div>" + field(P + ".notes", "Notes", { ph: "4,812" }) + "</div><div>" +
        field(P + ".notesDate", "Date after the notes", { ph: "Mar 16th, 2014" }) + "</div></div>");
    }
    h.push("</li>");
    return h.join("");
  }
  function tbSettings(b, i) {
    var P = "blocks." + i, feed = tbDash(b), h = [];
    h.push('<div class="fb-grid fb-grid3"><div>' + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div><div>" +
      field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div><div>" +
      field(P + ".scroll", feed ? "Long dashboards" : "Long posts", { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div></div>");
    if (b.type === "tbold" && b.msgs.length > 1) h.push(field(P + ".tbDash", "Put these in a dashboard", { type: "check", re: true }));
    if (feed) {
      if (b.tbTabs === undefined) b.tbTabs = true; if (b.tbNav === undefined) b.tbNav = true;
      if (b.tbOld === undefined) b.tbOld = tbAllOld(b) ? "old" : "";
      if (b.type === "tbfeed") h.push(field(P + ".tbOld", "Posts on this dashboard", { type: "select", re: true, options: [["", "New style"], ["old", "Old style (each reblog in a box)"]] }) +
        (b.tbOld && b.msgs.some(function (m) { return t(m.poll); }) ? '<p class="hint">Polls weren\'t on old Tumblr, but any polls here stay as they are.</p>' : ""));
      h.push(grp(b, P, "grpTop", "Top bar", '<div class="fb-grid"><div>' + field(P + ".top", "Top bar", { type: "select", options: [["plain", "Shown"], ["none", "None"]] }) + "</div><div>" +
        field(P + ".tbTabs", "Tabs", { type: "check", re: true }) + (b.tbTabs ? field(P + ".tbTab", "Tab they're on", { type: "select", options: TB_TABS.map(function (x, k) { return [String(k), x]; }) }) : "") + "</div></div>",
        b.top === "none" || !b.tbTabs || +b.tbTab));
      h.push(grp(b, P, "grpNav", "Buttons along the bottom", field(P + ".tbNav", "Buttons along the bottom", { type: "check", re: true }) + (b.tbNav ? field(P + ".tbNavOn", "Page they're on", { type: "select", options: [["0", "Home"], ["1", "Search"], ["2", "Communities"], ["3", "Activity"], ["4", "Profile"]] }) : ""),
        !b.tbNav || +b.tbNavOn));
    }
    return h.join("");
  }

  // one Instagram post: who, when, the caption and the photos up top, everything else in the extras
  function igRow(b, bi, m, mi) {
    // in the order the post shows them: the account line at the top, then the photos, then the buttons, the caption, the comments and the time
    var P = "blocks." + bi + ".msgs." + mi, h = [], c = char(m.from), era = igEra(b);
    // the old looks only offer what Instagram had then (anything already filled in stays, so it can be taken out)
    var e12 = era === "igc12", old = !!era;
    // a padlock this account's profile draws by itself isn't offered a second time
    var ia = c ? accOf(c, m.acc, "ig") : null, pd = c && !t(m.nameAs) && (m.noCut || Array.from(igName(c, ia)).length <= 20) ? igDraws(c, igNameSpan(igNameHTML(c, ia))) : {};
    if (pd.lock && m.locked) { m.locked = false; m.noRepost = true; }
    h.push('<li class="fb-msg"><div class="fb-row">' + field(P + ".from", "", { aria: "Who it's from", type: "select", re: true, options: castOptions() }) +
      field(P + ".verified", "Verified", { type: "check" }) + (e12 && !m.story ? "" : field(P + ".story", "Stories ring", { type: "check" })) + (pd.lock ? "" : field(P + ".locked", "Private", { type: "check", re: true })) + rowTools(bi, mi, m, true) + "</div>");
    if (pd.lock) h.push('<p class="hint">Private: this account\'s profile already shows the padlock.</p>');
    if (m.open) {
      h.push('<div class="fb-extras">' + accField(P + ".acc", c, "ig"));
      h.push('<h4 class="fb-h">The account line</h4><div class="fb-grid"><div>' +
        field(P + ".nameAs", "Name shown", { ph: igName(c, accOf(c, m.acc, "ig")) }) +
        field(P + ".under", "Under the name", { ph: "Ottawa, Ontario" }) + (old && !m.song ? "" : field(P + ".song", "It's a song", { type: "check" })) + "</div><div>" +
        (e12 && !m.follow ? "" : field(P + ".follow", "Follow button", { type: "select", options: [["", "None"], ["link", "Follow link after the name"], ["button", "Suggested post: Follow button"]] })) + "</div></div>");
      if (!old || collabsOf(m).length) h.push('<p class="hint">Collab with:' + help(P + ".collabs") + "</p>");
      collabsOf(m).forEach(function (g, k) {
        var G = P + ".collabs." + k;
        h.push('<div class="fb-row">' + field(G + ".who", "", { type: "select", options: castOptions() }) + field(G + ".as", "", { ph: "Name shown" }) + field(G + ".tick", "Verified", { type: "check" }) +
          btn("collab-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>");
      });
      h.push((old ? "" : btn("collab-add:" + bi + ":" + mi, "+ Collaborator")) + "</div>");
    }
    if (!m.shape) m.shape = "";
    h.push(pictureRows(P, bi, mi, m, 10, true));
    if (m.photos.length || m.vidMode === "real") h.push(field(P + ".shape", "Photo shape", { type: "select", options: [["", "Normal"], ["sq", "Square"], ["portrait", "Tall"]] }));
    if (m.photos.length <= 1) {
      h.push(field(P + ".vidMode", "Video", { type: "select", re: true, options: [["", "No video"], ["still", VID_STILL], ["real", VID_REAL]] }));
      if (m.vidMode === "real") h.push('<div class="fb-row">' + field(P + ".dcVideoSrc", "", { ph: "The video's link (a normal YouTube or Vimeo link is fine)", wrap: true }) + field(P + ".dcVideoTitle", "", { ph: "The video's title" }) + "</div>" + vertField(P, m) +
        field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video (optional)" }));
      else if (m.vidMode === "still" && !m.photos.length) h.push('<p class="hint">Add the still as a photo above (a link, not a description).</p>');
    }
    if (m.open) {
      if (!m.tags) m.tags = [];
      h.push('<div class="fb-extras"><h4 class="fb-h">People tagged in the photo</h4>');
      m.tags.forEach(function (g, k) {
        var G = P + ".tags." + k;
        h.push('<div class="fb-row">' + field(G + ".who", "", { type: "select", options: castOptions() }) +
          field(G + ".fol", "", { type: "select", options: [["following", "Following"], ["follow", "Follow (blue)"], ["none", "No button"]] }) +
          field(G + ".name", "", { ph: "Full name under it (if not the profile's)" }) + field(G + ".tick", "Verified", { type: "check" }) + field(G + ".lock", "Private", { type: "check" }) + btn("tag-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>");
      });
      h.push(btn("tag-add:" + bi + ":" + mi, "+ Tag someone"));
      h.push('<h4 class="fb-h">Buttons and likes</h4>' + field(P + ".noStats", "Buttons (heart, comment, share and save)", { type: "check", re: true, inv: true }) + (m.noStats || e12 ? "" : field(P + ".noSave", "Save button", { type: "check", inv: true })) + '<div class="fb-grid"><div>' +
        field(P + ".likes", "Likes", { ph: "2,431" }) + field(P + ".likeClick", "Clickable like", { type: "check", re: true }) +
        field(P + ".liked", m.likeClick !== false ? "Already liked" : "Liked", { type: "check" }) + "</div><div>" +
        field(P + ".cmCount", "Comments", { ph: "84" }) + "</div>" + (old && !t(m.reposts) ? "" : "<div>" + field(P + ".reposts", "Reposts", { ph: "12" }) + (old || m.locked && !pd.lock ? "" : field(P + ".noRepost", "Faded repost button", { type: "check" })) + "</div>") +
        (e12 && !m.saved ? "" : "<div>" + field(P + ".saved", "Already saved", { type: "check" }) + "</div>") + "</div>");
      if (!m.likesLine) m.likesLine = OLD_LIKES ? "count" : "none";
      h.push(field(P + ".likesLine", "Line under the buttons", { type: "select", re: true, options: old ? [["count", "The number of likes"]].concat(!e12 || m.likesLine === "faces" ? [["faces", "Liked by, with faces"]] : [], [["none", "Nothing"]]) :
        (OLD_LIKES || m.likesLine === "count" ? [["count", "The number of likes"]] : []).concat([["faces", "Liked by, with faces"], ["none", "Nothing"]]) }));
      if (m.likesLine === "count") h.push(field(P + ".likesCount", "", { ph: "The number in full, if it isn't the same as Likes (12,140)" }));
      if (m.likesLine === "faces") {
        if (!m.faces) m.faces = [];
        m.faces.forEach(function (f, k) {
          h.push('<div class="fb-row">' + field(P + ".faces." + k, "", { type: "select", options: castOptions() }) + btn("face-del:" + bi + ":" + mi + ":" + k, "&times;", "Remove") + "</div>");
        });
        if (m.faces.length < 3) h.push(btn("face-add:" + bi + ":" + mi, "+ Face"));
        h.push(field(P + ".likedBy", "", { ph: "The name after 'Liked by', if you want to type it" }));
      }
      h.push("</div>");
    }
    h.push(field(P + ".text", "", { type: "area", rows: 2, ph: "The caption. #hashtags go blue by themselves" }));
    if (m.open) {
      h.push('<div class="fb-extras">' + fmtButtons() + field(P + ".capName", "", { ph: "The name before the caption, if you want to type it" }) + field(P + ".more", "Cut short with 'more'", { type: "check" }) + " " +
        field(P + ".viewAll", "'View all comments' line", { type: "check" }));
      h.push(field(P + ".comments", "Comments, one per line", { type: "area", rows: 2, ph: "Shane: why are you awake\nscott.h: I see you" }) + "</div>");
    }
    h.push('<div class="fb-row">' + field(P + ".time", "When it was posted", { ph: "2 hours ago", cls: "fb-time" }) + "</div>");
    h.push("</li>");
    return h.join("");
  }

  // a tweet's video: the real one that plays, or a still with a play button
  function twVideoFields(P, m) {
    var still = m.vidMode === "still";
    return '<div class="fb-acct"><p class="hint">Video:' + help(P + ".vUrl") + "</p>" +
      field(P + ".vidMode", "Video", { type: "select", re: true, options: [["", VID_REAL], ["still", VID_STILL]] }) +
      (still ? field(P + ".vPic", "", { type: "url", ph: "Picture link (a still from the video)" }) + field(P + ".vAlt", "", { ph: "Describe it, starting with Video:" }) + field(P + ".vLand", "Landscape picture", { type: "check" }) :
        field(P + ".vUrl", "", { type: "url", ph: "Video link (a normal YouTube or Vimeo link is fine)" }) + field(P + ".vTitle", "", { ph: "The video's title" }) + vertField(P, m, "vUrl") + field(P + ".vDesc", "Video description (shown to readers with the skin off)", { ph: "What happens in the video" })) + "</div>";
  }
  // one tweet in a timeline or thread
  function tweetRow(b, bi, m, mi) {
    if (twcYear(b)) return twcTweetRow(b, bi, m, mi);
    // in the order the tweet shows them: who it's replying to and the name line, then the words and what's added to them, then the date and the buttons
    var P = "blocks." + bi + ".msgs." + mi, h = [], thread = b.type === "twthread", c = char(m.from), old = b.era === "tw2020";
    // what this account's profile draws by itself (its padlock, its grey line): those aren't offered a second time
    var pd = c ? twDraws(c, accOf(c, m.acc, "tw"), m, thread && mi > 0 ? "reply" : "main") : {};
    if (pd.lock && m.locked) { m.locked = false; m.noRepost = true; }
    h.push('<li class="fb-msg' + (thread && mi === 0 ? " out" : "") + '">');
    if (thread) h.push('<p class="hint"><b>' + (mi === 0 ? "The tweet" : "Reply") + "</b></p>");
    if (thread && mi > 0) {
      // who it's replying to: anyone who posted further up the thread
      var users = [];
      b.msgs.slice(0, mi).forEach(function (x) { if (char(x.from) && users.indexOf(x.from) < 0) users.push(x.from); });
      var prev = b.msgs[mi - 1];
      h.push('<div class="fb-row"><label for="f-' + P.replace(/\./g, "-") + '-replyTo">Replying to</label>' + field(P + ".replyTo", "", { type: "select", re: true, options: [["", nameOf(char(prev.from)) + " (the tweet above)"]].concat(users.map(function (u) { return [u, nameOf(char(u))]; })) }) + "</div>");
    }
    h.push('<div class="fb-row">' + field(P + ".from", "", { aria: "Who it's from", type: "select", re: true, options: castOptions() }) +
      // picked a lot, so they sit on the top row rather than in the extras
      field(P + ".verified", "Verified", { type: "check" }) + (pd.lock ? "" : field(P + ".locked", "Private", { type: "check", re: true })) +
      field(P + ".time", "", { ph: "2h", cls: "fb-time" }) + rowTools(bi, mi, m, true) + "</div>");
    if (pd.lock) h.push('<p class="hint">Private: this account\'s profile already shows the padlock.</p>');
    if (m.open) {
      if (m.fanMask === undefined) m.fanMask = fanMask(m);
      h.push('<div class="fb-extras">' + accField(P + ".acc", c, "tw") +
        (pd.label ? '<p class="hint">Account label line: this account\'s profile already shows one.</p>' : field(P + ".fan", "Account label line", { ph: "Fan account" }) + field(P + ".fanMask", "Fan account mask", { type: "check" })) +
        field(P + ".label", "Label (above the tweet)", {}) + "</div>");
    }
    h.push(field(P + ".text", "", { type: "area", rows: 2, ph: "What's happening? #hashtags and @mentions go blue by themselves" }) + twCountLine(P, m));
    if (m.open) {
      h.push('<div class="fb-extras">' + fmtButtons());
      // the bigger extras only open up when they're ticked
      TW_ADDS.forEach(function (a) { if (m[a[0]] === undefined) m[a[0]] = has(m, a[0]); });
      h.push('<p class="hint">Add to this tweet:</p><div>' + TW_ADDS.map(function (a) { return field(P + "." + a[0], a[1], { type: "check", re: true }); }).join(" ") + "</div>");
      if (m.hasPoll) h.push(pollFields(P, m));
      if (m.hasPics) h.push('<div class="fb-acct">' + pictureRows(P, bi, mi, m, 4, true) + field(P + ".warn", "Sensitive content warning", { type: "check" }) + "</div>");
      if (m.hasVideo) h.push(twVideoFields(P, m));
      if (m.hasLink) h.push(twLinkFields(P, m));
      if (m.hasQuote) h.push('<div class="fb-acct"><p class="hint">Quote tweet:' + help(P + ".qName") + '</p><div class="fb-grid"><div>' + field(P + ".qName", "", { ph: "Their name" }) + "</div><div>" + field(P + ".qHandle", "", { ph: "Their handle" }) + "</div></div>" +
        field(P + ".qText", "", { ph: "What they said" }) + "</div>");
      if (m.hasNote) h.push('<div class="fb-acct">' + field(P + ".note", "Community note", { ph: "Readers added context: ..." }) +
        '<div class="fb-grid"><div>' + field(P + ".noteLink", "Link at the end (optional)", { ph: "wikipedia.org/..." }) + "</div><div>" +
        field(P + ".noteHref", "Real address (optional)", { type: "url", ph: "https://..." }) + "</div></div></div>");
      h.push(field(P + ".date", "Timestamp line", { ph: "8:23 AM · 11 May 23" }));
      // the buttons along the bottom
      h.push('<p class="hint">Buttons along the bottom (leave a number empty for a button with no count):</p><div class="fb-grid"><div>' +
        field(P + ".replies", "Replies", { ph: "10" }) + "</div><div>" +
        (m.locked && !pd.lock ? '<p class="hint">Reposts: faded out, because private tweets can\'t be reposted</p>' :
          field(P + ".reposts", old ? "Retweets" : "Reposts", { ph: "580" }) + field(P + ".reposted", old ? "Retweeted" : "Reposted", { type: "check" }) +
          field(P + ".noRepost", "Faded repost button", { type: "check", re: true })) + "</div><div>" +
        field(P + ".likes", "Likes", { ph: "2,614" }) + field(P + ".likeClick", "Clickable like", { type: "check", re: true }) +
        field(P + ".liked", m.likeClick ? "Already liked" : "Liked", { type: "check" }) + "</div>" +
        (old ? "" : "<div>" + field(P + ".views", "Views", { ph: "71K" }) + "</div><div>" +
          field(P + ".saveClick", "Clickable bookmark", { type: "check", re: true }) + field(P + ".saved", m.saveClick ? "Already bookmarked" : "Bookmarked", { type: "check" }) + "</div>") + "</div>");
      h.push("</div>");
    }
    h.push("</li>");
    return h.join("");
  }
  // a Classic screen: the top bar, the reply box and the bar along the bottom, and what Classic can't show
  function twcSettings(b, i) {
    var P = "blocks." + i, yr = twcYear(b), h = [];
    if (yr === "12") h.push('<p class="hint">Twitter had no night mode in these years, so this is always light.</p>');
    if (b.type !== "twone") {
      if (b.twcNav === undefined) b.twcNav = true;
      h.push(grp(b, P, "grpTop", "Top bar", '<div class="fb-grid"><div>' + field(P + ".header", "Top bar", { type: "select", re: true, options: [["simple", "Shown"], ["none", "None"]] }) + "</div>" +
        (b.header !== "none" ? "<div>" + field(P + ".title", "Its title", { ph: b.type === "twthread" ? "Tweet" : "Home" }) + "</div>" : "") +
        (yr === "12" && b.header !== "none" ? "<div>" + field(P + ".twcBird", "The bird in place of the title", { type: "check" }) + "</div>" : "") + "</div>",
        b.header === "none" || t(b.title) || b.twcBird));
      h.push(grp(b, P, "grpNav", "Buttons along the bottom", '<div class="fb-grid"><div>' + field(P + ".twcNav", "Buttons along the bottom", { type: "check" }) + "</div>" +
        (yr === "16" ? "<div>" + field(P + ".badge", "Blue number on notifications", { ph: "3" }) + "</div>" : "") + "</div>", !b.twcNav || t(b.badge)));
    }
    if (b.msgs.some(function (m) { return m.big; })) h.push('<div class="fb-grid"><div>' + field(P + ".bar", "Reply box under the opened tweet", { type: "select", re: true, options: [["empty", "Shown"], ["none", "None"]] }) + "</div>" +
      (b.bar !== "none" ? "<div>" + field(P + ".barText", "", { ph: yr === "12" ? "Reply to (their name)" : "Tweet your reply" }) + "</div>" : "") + "</div>");
    // what X tweets had that this era can't show: kept, and back when the look goes back
    var lost = b.msgs.filter(function (m) { return has(m, "hasPoll") || yr === "12" && has(m, "hasVideo") || has(m, "hasNote") || (yr === "12" ? has(m, "hasPics") || has(m, "hasQuote") || has(m, "hasLink") : (m.photos || []).length > 1); }).length;
    if (lost) h.push('<p class="hint fb-warn">' + lost + (lost === 1 ? " tweet has" : " tweets have") + " things this look can't show (" + (yr === "12" ? "pictures, videos, link cards, polls, quote tweets or notes" : "polls, notes or more than one picture") +
      "). They're kept, and come back if you switch the look back.</p>");
    return h.join("");
  }
  // one Classic tweet: the parts each era had
  function twcTweetRow(b, bi, m, mi) {
    var P = "blocks." + bi + ".msgs." + mi, h = [], yr = twcYear(b), c = char(m.from);
    h.push('<li class="fb-msg' + (m.big ? " out" : "") + '">');
    h.push('<div class="fb-row">' + field(P + ".from", "", { aria: "Who it's from", type: "select", re: true, options: castOptions() }) + field(P + ".verified", "Verified", { type: "check" }) +
      (m.big ? "" : field(P + ".time", "", { ph: yr === "12" ? "33m" : "3h", cls: "fb-time" })) + rowTools(bi, mi, m, true) + "</div>");
    h.push('<div class="fb-row">' + field(P + ".big", "Opened (tapped on)", { type: "check", re: true }) +
      (yr === "16" ? field(P + ".chain", "Joined to the tweet below", { type: "check" }) : "") + "</div>");
    if (yr === "16") h.push(field(P + ".replying", "Replying to", { ph: "@HolsterInLaw @PuckStan" }));
    h.push(field(P + ".text", "", { type: "area", rows: 2, ph: "#hashtags and @mentions go blue by themselves" + (yr === "12" ? ". A picture was a twitpic link back then" : "") }) + twCountLine(P, m));
    if (m.open) {
      h.push('<div class="fb-extras">' + fmtButtons() + accField(P + ".acc", c, "tw"));
      h.push('<div class="fb-row">' + field(P + ".label", yr === "12" ? "Retweeted line under it" : "Grey line over it", { ph: yr === "12" ? "Retweeted by Holster" : "Shane Hollander Retweeted" }) +
        (yr === "16" ? field(P + ".labelIcon", "", { type: "select", options: [["", "Retweet arrow"], ["like", "Heart (a friend liked it)"]] }) : "") + "</div>");
      if (yr === "12") h.push(field(P + ".details", "Details link", { type: "check" }));
      if (yr === "16") {
        if (m.hasPics === undefined) m.hasPics = has(m, "hasPics");
        if (m.hasQuote === undefined) m.hasQuote = has(m, "hasQuote");
        if (m.hasLink === undefined) m.hasLink = has(m, "hasLink");
        if (m.hasVideo === undefined) m.hasVideo = has(m, "hasVideo");
        h.push("<div>" + field(P + ".hasPics", "Pictures", { type: "check", re: true }) + " " + field(P + ".hasVideo", "Video", { type: "check", re: true }) + " " + field(P + ".hasLink", "Link card", { type: "check", re: true }) + " " + field(P + ".hasQuote", "Quote tweet", { type: "check", re: true }) + "</div>");
        if (m.hasPics) h.push('<div class="fb-acct">' + pictureRows(P, bi, mi, m, 4, true) + "</div>");
        if (m.hasVideo) h.push(twVideoFields(P, m));
        if (m.hasLink) h.push(twLinkFields(P, m));
        if (m.hasQuote) h.push('<div class="fb-acct"><div class="fb-grid"><div>' + field(P + ".qName", "", { ph: "Their name" }) + "</div><div>" + field(P + ".qHandle", "", { ph: "Their handle" }) + "</div></div>" +
          field(P + ".qText", "", { ph: "What they said" }) + "</div>");
      }
      if (m.big) h.push(field(P + ".date", "Date", { ph: yr === "12" ? "8/2/13, 2:26 PM" : "10:09 PM · 4/3/18 · Twitter for iPhone" }));
      if (yr === "12" && !m.big) h.push(field(P + ".twcStats", "Buttons under it (the app only showed them on an opened tweet)", { type: "check", re: true }));
      if (yr === "16" || m.big || m.twcStats) {
        h.push('<div class="fb-grid">' + (yr === "16" && !m.big ? "<div>" + field(P + ".replies", "Replies", { ph: "14" }) + "</div>" : "") +
          "<div>" + field(P + ".reposts", "Retweets", { ph: "52" }) + field(P + ".reposted", "Retweeted", { type: "check" }) + "</div>" +
          "<div>" + field(P + ".likes", yr === "12" ? "Favorites" : "Likes", { ph: "310" }) + (yr === "16" ? field(P + ".likeClick", "Clickable like", { type: "check", re: true }) : "") +
          field(P + ".liked", yr === "12" ? "Favorited" : "Liked", { type: "check" }) + "</div></div>");
        if (yr === "16") h.push('<div class="fb-row">' + field(P + ".twcShare", "Share button instead of the envelope", { type: "check" }) + field(P + ".noStats", "Buttons", { type: "check", re: true, inv: true }) + field(P + ".noMenu", "Little arrow", { type: "check", inv: true }) + "</div>");
      }
      h.push("</div>");
    }
    h.push("</li>");
    return h.join("");
  }
  // the reader-picks poll: what the results say after each pick (an empty box uses the poll's own percentage)
  // a poll's boxes, on a tweet or a Tumblr post: open, finished (the results), or tapped to vote (the tick goes on the vote)
  function pollFields(P, m, tb) {
    var kind = pollKind(m), names = pollOpts(m).slice(0, 4).map(function (o, k) { return [String(k), o.text]; });
    if (!names.length) names = [["0", "The first option"]];
    // a finished or tappable poll with no percentage on any option would show 0% on every one (a typed 0% is fine)
    var typedPcts = pollOpts(m).some(function (o) { return o.pct !== null; }) || (m.pollPick || []).some(function (r) { return (r || []).some(function (v) { return t(v); }); });
    var needs = kind !== "open" && t(m.poll) && !typedPcts ? '<p class="hint fb-poll-needs">This poll has no percentages, so every option would show 0%. Put one after each option, like "Yes 62%".</p>' : "";
    return '<div class="fb-acct">' + field(P + ".poll", "Poll options", { type: "area", rows: 2, re: true, ph: tb ? "On the couch, screaming 52%\nAt the rink, screaming 31%" : "" }) + needs +
      field(P + ".pollinfo", "Under the poll", { ph: kind === "results" ? "97 votes · Final results" : "179 votes · 13 minutes left" }) +
      field(P + ".pollKind", "This poll is", { type: "select", re: true, options: [["open", "Still open: just the options"], ["results", "Finished: showing the results"], ["tap", "Tappable: readers tap it to vote and see the results"]] }) +
      (kind === "results" ? field(P + ".pollShowVote", "Show their vote", { type: "check", re: true }) +
        (m.pollShowVote ? field(P + ".pollVoted", "They voted for", { type: "select", options: names }) : "") : "") +
      (kind === "tap" ? field(P + ".pollVote", "The vote goes to", { type: "select", re: true, options: names.concat([["pick", "Whichever one the reader picks"]]) }) : "") +
      (kind === "tap" && m.pollVote === "pick" ? pickRows(P, m) : "") +
      (tb ? field(P + ".pollVoter", "Whose picture shows by the vote", { type: "select", options: [["", "No one's"]].concat(castOptions()) }) : "") + "</div>";
  }
  function pickRows(P, m) {
    var opts = pollOpts(m), h = ['<p class="hint">The results the reader sees after each pick. An empty box uses the poll\'s own percentage:</p>'];
    if (!Array.isArray(m.pollPick)) m.pollPick = [];
    if (!Array.isArray(m.pollPickInfo)) m.pollPickInfo = [];
    var info = t(m.pollinfo).replace(/\d[\d,]*/, bumpCount);
    opts.forEach(function (o, i) {
      if (!Array.isArray(m.pollPick[i])) m.pollPick[i] = [];
      if (m.pollPickInfo[i] == null) m.pollPickInfo[i] = "";
      opts.forEach(function (x, j) { if (m.pollPick[i][j] == null) m.pollPick[i][j] = ""; });
      h.push('<div class="fb-acct"><p class="hint">If they pick <b>' + esc(o.text) + "</b>:</p><div class=\"fb-grid\">" + opts.map(function (x, j) {
        return "<div>" + field(P + ".pollPick." + i + "." + j, esc(x.text) + " %", { ph: x.pct === null ? "" : String(x.pct) }) + "</div>";
      }).join("") + "</div>" + field(P + ".pollPickInfo." + i, "Votes line", { ph: info }) + "</div>");
    });
    return h.join("");
  }
  // the settings for a chat: iMessage and WhatsApp
  // a chat's settings, in the order the chat shows them: the whole chat first, then the header, then the background.
  // The messages come next, and the bottom of the screen (chatFooter) goes after them.
  // a group of less-used settings, folded up unless the block already uses one of them (or it was opened before)
  function grp(b, P, key, title, body, used) {
    if (!body) return "";
    var open = b[key] !== undefined ? b[key] : !!used;
    return '<details class="fb-group"' + (open ? " open" : "") + ' data-open="' + P + "." + key + '"><summary>' + title + "</summary>" + body + "</details>";
  }
  // the "Display as unsaved" tick on a message: it shows what's written now, and a click turns it over
  function waNoTick(b, bi, mi, m, c, P) {
    return '<span class="tut-row"><label class="ck"><input type="checkbox" data-act="wa-no:' + bi + ":" + mi + '"' + (waNoM(b, m, c) ? " checked" : "") + "> Display as unsaved</label>" + help(P + ".waNo") + "</span>";
  }
  // a note when a number is asked for and that person has none yet, saying where it goes
  function waNoNeed(c) {
    return '<p class="hint">' + esc(nameOf(c)) + " has no phone number yet. " + btn("cast-show:" + S.cast.indexOf(c), "Add it in " + esc(nameOf(c)) + "'s Cast card") + "</p>";
  }
  function chatSettings(b, i) {
    var P = "blocks." + i, h = [], wa = b.type === "wa", dm = b.type === "twdm", ig = b.type === "igdm", fbm = b.type === "fbm";
    h.push("<details" + (b.open ? " open" : "") + ' data-open="' + P + '.open"><summary>Chat settings</summary>');
    // the whole chat: whose phone, a group or not, and how it sits on the page
    h.push('<div class="fb-grid">');
    h.push("<div>" + field(P + ".pov", "Whose phone is it?", { type: "select", re: true, options: castOptions() }) + "</div>");
    h.push("<div>" + field(P + ".group", "Group chat", { type: "check", re: true }) + "</div>");
    h.push("</div>");
    // WhatsApp, someone not saved in the phone: "~", their own name and their number. Per message, or here for everything they send
    if (wa && b.group) {
      var ppl = others(b).filter(Boolean);
      b.msgs.forEach(function (m) { var tc = m.from === "typing" && char(m.by); if (tc && tc.id !== b.pov && ppl.indexOf(tc) < 0) ppl.push(tc); });
      if (ppl.length) {
        var need = [];
        h.push('<p class="fb-lab">Display as unsaved' + help(P + ".waNoAll") + "</p>" + '<div class="fb-row">' + ppl.map(function (c) {
          var mine = b.msgs.filter(function (m) { return m.from === c.id || m.from === "typing" && m.by === c.id; });
          var said = mine.filter(function (m) { return m.from !== "typing"; }); if (said.length) mine = said; // the dots follow, they don't decide
          var on = mine.length && mine.every(function (m) { return waNoM(b, m, c); }), some = mine.some(function (m) { return waNoM(b, m, c); });
          if (some && !waNumOf(c)) need.push(c);
          return '<label class="ck"><input type="checkbox" data-act="wa-no-all:' + i + ":" + S.cast.indexOf(c) + '"' + (on ? " checked" : "") + "> " + esc(nameOf(c)) + (some && !on ? ' <span class="hint">(some)</span>' : "") + "</label>";
        }).join(" ") + "</div>");
        need.forEach(function (c) { h.push(waNoNeed(c)); });
      }
    }
    if (wa && !b.group && b.header !== "none") {
      h.push(field(P + ".headNo", "Display as unsaved", { type: "check", re: true }));
      var hc = others(b)[0];
      if (b.headNo && hc && !waNumOf(hc)) h.push(waNoNeed(hc));
    }
    if (b.povCls === undefined) b.povCls = true;
    if (isProfile(char(b.pov))) h.push(field(P + ".povCls", "Use the names and pictures saved on this phone (from the profiles)", { type: "check" }));
    h.push('<div class="fb-grid fb-grid3">');
    h.push("<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>");
    h.push("<div>" + field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div>");
    h.push("<div>" + field(P + ".scroll", "Long chats", { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div>");
    h.push("</div>");
    // the header: folded up unless it's been filled in, as it's long
    var hd = [];
    if (wa || ig) {
      hd.push('<div class="fb-grid">');
      if (wa) hd.push("<div>" + field(P + ".header", "Style", { type: "select", re: true, options: [["simple", "Simple"], ["bar", "With picture and icons"], ["none", "None"]] }) + "</div>");
      if (ig) hd.push("<div>" + field(P + ".app", "App screen", { type: "check" }) + field(P + ".headPic", "Pictures in the header", { type: "check", re: true }) + "</div>");
      hd.push("</div>");
    }
    if (!wa || b.header !== "none") {
      hd.push('<div class="fb-grid">');
      hd.push("<div>" + field(P + ".title", "Name at the top", { ph: b.group ? "Group chat name" : ig ? "Their username" : "The other person's name" }) + "</div>");
      if (wa && b.header === "bar") hd.push("<div>" + field(P + ".headPic", "Picture in the header", { type: "check", re: true, help: "wa" }) + "</div>");
      if (b.type === "imsg" && !b.group) hd.push("<div>" + field(P + ".headPic", "Picture in the header", { type: "check", help: "imsg" }) + "</div>");
      if (b.group && (b.type === "imsg" || fbm)) {
        if (!b.faces) b.faces = [];
        var autoF = [["", "The next person in the chat"]].concat(S.cast.filter(function (c) { return c.id !== b.pov; }).map(function (c) { return [c.id, nameOf(c)]; }));
        hd.push("<div>" + field(P + ".gpTwo", "Two members' pictures in the header", { type: "check", re: true, help: "chat" }) + "</div>" +
          (b.gpTwo ? '<div class="fb-grid"><div>' + field(P + ".faces.0", "First picture", { type: "select", options: autoF, help: "igdm" }) + "</div><div>" + field(P + ".faces.1", "Second picture", { type: "select", options: autoF, help: "igdm" }) + "</div></div>" : ""));
      }
      if (b.group && !(b.gpTwo && b.type === "imsg") && (b.type === "imsg" || ig && b.headPic !== false)) hd.push("<div>" + field(P + ".gpHead", "The group's own picture in the header", { type: "check", re: true, help: ig ? "igdm" : "imsg" }) + "</div>");
      if (!dm) hd.push("<div>" + field(P + ".sub", "Smaller line under it", { ph: wa ? "online" : ig ? (b.group ? "2 active 2h ago" : "Active now") : fbm ? "Active now" : "iMessage" }) + "</div>");
      hd.push("</div>");
      if (fbm) hd.push(field(P + ".online", "Green online dot on the picture", { type: "check" }));
      if (ig) hd.push(igdmHeadSettings(b, P));
      hd.push(groupPicSettings(b, P, wa, dm || fbm));
    }
    h.push(grp(b, P, "headOpen", "Header", hd.join(""), t(b.title) || b.type === "imsg" && b.headPic || wa && b.header === "bar" || ig && b.app || fbm && b.online));
    // the body: the background, and pictures by the names in a group
    var bd = [], walled = wa || dm || ig || b.type === "imsg";
    if (walled || (ig && b.group)) {
      bd.push('<div class="fb-grid">');
      // Default, one of the skin's wallpapers, or this chat's own picture, colour or gradient of two colours
      if (walled) bd.push("<div>" + field(P + ".bg", "Background", { type: "select", re: true, options: [["", "Default"]].concat([{ group: "The skin's", options: BACKGROUNDS.slice(1).map(function (x) { return [x, x.charAt(0).toUpperCase() + x.slice(1)]; }) },
        { group: "Your own", options: [["custom", "Image"], ["colour", "Colour"], ["gradient", "Gradient"]] }]) }) + "</div>");
      if (b.group && b.type !== "imsg") bd.push("<div>" + field(P + ".pics", "Show pictures by names", { type: "check" }) + "</div>");
      bd.push("</div>");
    }
    if (walled && b.bg === "custom") bd.push(field(P + ".wall", "Picture link", { type: "url", ph: "https://..." }));
    if (walled && b.bg === "colour") bd.push('<div class="fb-row">' + field(P + ".bgCol", "Colour", { type: "color", val: hexOr(b.bgCol, "#dfeaf6") }) + "</div>");
    if (walled && b.bg === "gradient") bd.push('<div class="fb-row"><span>Gradient:</span>' + field(P + ".bgG1", "", { type: "color", re: true, val: hexOr(b.bgG1, "#fdf1d6"), aria: "Gradient, from" }) + field(P + ".bgG2", "", { type: "color", re: true, val: hexOr(b.bgG2, "#f6d5c2"), aria: "Gradient, to" }) +
      '<span class="fb-swatch fb-wall" style="background:linear-gradient(' + hexOr(b.bgG1, "#fdf1d6") + ", " + hexOr(b.bgG2, "#f6d5c2") + ')"></span></div>');
    if (fbm) h.push(grp(b, P, "grpBg", "Pictures by messages", field(P + ".pics", "Show pictures by messages", { type: "check" }), b.pics === false));
    if (!fbm && bd.length) h.push(grp(b, P, "grpBg", walled ? "Background" : "Pictures by names", bd.join(""), b.bg || b.group && b.type !== "imsg" && b.pics === false));
    h.push(grp(b, P, "grpMore", "More", field(P + ".altPics", "Generic alts", { type: "area", rows: 2, ph: "Luca: juniors (uses Luca's alt-juniors here)" }) + povAnyField(b, P), t(b.altPics) || b.povAny));
    h.push("</details>");
    return h.join("");
  }
  // the footer of a chat's screen, after the messages: the message bar, then (Twitter/X DMs) the app buttons
  function chatFooter(b, i) {
    var P = "blocks." + i, h = [], dm = b.type === "twdm";
    h.push('<details class="fb-foot"' + (b.footOpen !== false ? " open" : "") + ' data-open="' + P + '.footOpen"><summary>Footer</summary><div class="fb-grid">');
    h.push("<div>" + field(P + ".bar", "Message bar", { type: "select", re: true, val: barOn(b) ? "empty" : "none", options: [["none", "None"], ["empty", "Shown"]] }) + "</div>");
    if (dm && b.group) h.push("<div>" + field(P + ".plainNames", "Type the names (not the profiles' names)", { type: "check" }) + "</div>");
    if (dm) h.push("<div>" + field(P + ".nav", "App buttons", { type: "check", re: true }) + (b.nav ? field(P + ".badge", "Notifications number", { ph: "3" }) : "") + "</div>");
    h.push("</div>");
    if (barOn(b)) h.push(typedBox(b, P));
    h.push("</details>");
    return h.join("");
  }
  // the words typed in a message bar, and a flashing cursor after them
  function typedBox(b, P) {
    return '<div class="fb-acct">' + field(P + ".barText", "Typed in the bar", { ph: "Leave empty for an empty bar" }) +
      field(P + ".cursor", "Flashing cursor", { type: "check" }) + "</div>";
  }
  // Discord: the channel at the top, how the chat looks, then (after the messages) the message box and who's typing
  function dcSettings(b, i) {
    var P = "blocks." + i, h = [], dm = dcDm(b), head = b.chan !== "none" && b.chan !== "dm-none" && b.chan !== "group-none";
    var dmKind = b.type === "dcdm", grpDm = b.chan === "group" || b.chan === "group-none";
    h.push("<details" + (b.open ? " open" : "") + ' data-open="' + P + '.open"><summary>Chat settings</summary>');
    // the essentials: the header, its name, and whose screen it is
    h.push('<div class="fb-grid">');
    h.push("<div>" + field(P + ".chan", "Header", { type: "select", re: true, options: dmKind ?
      [["dm", "Their picture and name"], ["at-symbol", "@ and their name"], ["group", "A group DM"], ["group-none", "A group DM with no header"], ["dm-none", "No header"]] :
      [["hashtag", "# and the channel name"], ["locked", "A locked channel"], ["none", "No header"]] }) + "</div>");
    if (head || b.chan === "group-none") h.push("<div>" + field(P + ".title", grpDm ? "Group name" : dm ? "Name at the top" : "Channel name", { ph: grpDm ? "Ilya's Car of Doom" : dm ? "The other person's username" : "general" }) + "</div>");
    h.push("</div>");
    if (head && !dm && !grpDm) h.push(field(P + ".sub", "What the channel is for", { ph: "for general conversation (keep it clean!)" }));
    if (!dm) h.push(field(P + ".pov", "Whose phone is it?", { type: "select", re: true, options: castOptions() }));
    if (dm) h.push('<div class="fb-grid"><div>' + field(P + ".pov", "Whose phone is it?", { type: "select", re: true, options: castOptions() }) + "</div><div>" +
      field(P + ".dmWith", "Who is the DM with?", { type: "select", re: true, options: [["", "The other person in the chat"]].concat(castOptions()) }) + "</div></div>");
    h.push('<div class="fb-grid">');
    h.push("<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>");
    h.push("<div>" + field(P + ".scroll", "Long chats", { type: "select", options: [["", "Scroll inside the window"], ["no-scroll", "Show it all"]] }) + "</div>");
    h.push("</div>");
    // the buttons along the top
    if (head) {
      var tb = [];
      tb.push('<div class="fb-row">' + field(P + ".dcBack", "Back arrow", { type: "check", re: true }) + "</div>");
      if (b.dcBack) tb.push('<div class="fb-acct">' + field(P + ".dcBadge", "Unread count on the back arrow", { ph: "12" }) + "</div>");
      tb.push('<div class="fb-row">' + field(P + ".dcHeadBtns", dmKind ? "Call and search buttons" : "Search button", { type: "check", re: true }) + "</div>");
      // a channel only shows its other buttons when it already has them, so they can be taken off
      if (b.dcHeadBtns && (dmKind || b.headSet || b.dcCall)) tb.push('<div class="fb-grid"><div>' + field(P + ".headSet", "Which buttons", { type: "select", options: dmKind ? [["", "Call, video and search"], ["phone search", "Call and search"], ["phone video", "Call and video"], ["search", "Search"]] :
        [["", "Search"], ["phone video search", "Call, video and search"], ["phone search", "Call and search"], ["phone video", "Call and video"]] }) + "</div>" +
        (dmKind || b.dcCall ? "<div>" + field(P + ".dcCall", "Call button", { type: "select", options: [["", "No call"], ["ongoing", "A call going on (green button)"], ["in", "In the call (hang up button)"]] }) + "</div>" : "") + "</div>");
      if (!dm && !grpDm) tb.push(field(P + ".nameColour", "Name colour", { type: "select", options: [["", "Plain"]].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [String(n), "Colour " + n]; })) }));
      h.push(grp(b, P, "grpTop", "Top bar buttons", tb.join(""), b.dcBack || b.dcHeadBtns || b.dcCall || !dm && b.nameColour));
    }
    // a DM: the other person's name colour, game and status
    if (head && dm) {
      var pr = [field(P + ".nameColour", "Their name's colour", { type: "select", options: [["", "Plain"]].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [String(n), "Colour " + n]; })) }),
        field(P + ".dcGame", "What they're playing, under the name (a game)", { ph: "Scrivener" })];
      if (b.chan === "dm") pr.push(field(P + ".dcStatus", "Their status", { type: "select", options: [["", "Offline"], ["online", "Online"], ["idle", "Idle"], ["dnd", "Do not disturb"]] }));
      h.push(grp(b, P, "grpProfile", "Their profile", pr.join(""), b.nameColour || t(b.dcGame) || b.dcStatus));
    } else if (head && t(b.dcGame)) h.push(field(P + ".dcGame", "What they're playing, under the name (a game)", { ph: "Scrivener" }));
    // a group DM: its picture, and how many are online
    if (grpDm) {
      if (!b.groupPics) b.groupPics = [];
      h.push(grp(b, P, "grpPic", "Group picture", field(P + ".online", "How many are online (under the name)", { ph: "1 Online" }) + '<p class="hint">The group\'s picture (one person, or two overlapping):' + help(P + ".groupPics") + "</p>" + b.groupPics.map(function (id, k) {
        return '<div class="fb-row">' + field(P + ".groupPics." + k, "", { aria: "Group picture", type: "select", options: castOptions() }) + btn("gpic-del:" + i + ":" + k, "&times;", "Remove") + "</div>";
      }).join("") + (b.groupPics.length < 2 ? btn("gpic-add:" + i, "+ A picture") : ""), t(b.online) || b.groupPics.length));
    }
    // the call box over the top right, on any Discord screen
    if (b.callBox === undefined && dcCallBox(b)) b.callBox = true;
    var cb = [field(P + ".callBox", "Call box (top right)", { type: "check", re: true })];
    if (b.callBox) {
      cb.push(field(P + ".callMode", "What's in it", { type: "select", re: true, options: [["voice", "Grey box with their avatar"], ["", "A picture (a still of their video)"], ["real", "A real video"]] }));
      if (b.callMode === "voice") cb.push('<div class="fb-grid"><div>' + field(P + ".callVoiceWho", "Whose avatar", { type: "select", re: true, options: [["", dm ? "Who the DM is with" : "The first person in the chat"], ["me", "The POV character"]].concat(castOptions()) }) + "</div><div>" +
        field(P + ".callSpeaking", "Talking (green ring)", { type: "check" }) + "</div></div>");
      else if (b.callMode === "real") cb.push(field(P + ".callVideoSrc", "The video", { ph: "The video's link (a normal YouTube or Vimeo link is fine)" }) + field(P + ".callVideoTitle", "", { ph: "What the video is (for screen readers)" }));
      else cb.push(field(P + ".callVideo", "Picture link", { type: "url", ph: "https://..." }) + field(P + ".callVideoAlt", "", { ph: "Describe it, starting with 'Video:'" }));
    }
    h.push(grp(b, P, "grpVideo", "Call box", cb.join(""), b.callBox));
    // the very start of a DM or group
    var st = [];
    if (grpDm) {
      st.push(field(P + ".dcStart", "The start of the group (its picture, name and buttons)", { type: "check", re: true }));
      if (b.dcStart) st.push('<div class="fb-acct">' + field(P + ".startText", "Welcome line", { ph: "Welcome to your new group message! Invite friends whenever you're ready" }) +
        '<p class="hint">Big buttons:' + help(P + ".startOpts") + "</p>" + dcGroupOpts(b).map(function (o, k) {
          var O = P + ".startOpts." + k;
          return '<div class="fb-row">' + field(O + ".icon", "", { aria: "Button icon", type: "select", options: [["members", "Members icon"], ["link", "Link icon"]] }) + field(O + ".text", "", { ph: "Add Members" }) +
            field(O + ".bottom", "", { ph: "A grey line under it" }) + btn("gopt-del:" + i + ":" + k, "&times;", "Remove") + "</div>";
        }).join("") + btn("gopt-add:" + i, "+ A button") + "</div>");
    }
    if (dm) {
      st.push(field(P + ".dcStart", "The start of the DM (their picture, name and mutual servers)", { type: "check", re: true }));
      if (b.dcStart) {
        var sc = dcWith(b);
        st.push('<div class="fb-acct"><div class="fb-grid"><div>' + field(P + ".startHandle", "Their username", { ph: sc ? dcStartHandle(Object.assign({}, b, { startHandle: "" }), sc) : "" }) + "</div><div>" +
          field(P + ".startServers", "Mutual servers", { ph: "3 Mutual Servers" }) + "</div></div>" +
          '<p class="hint">Server icons:' + help(P + ".startFaceList") + "</p>" + dcFaces(b).map(function (f, k) {
            var F = P + ".startFaceList." + k;
            return '<div class="fb-row">' + field(F + ".emoji", "", { ph: "emoji", cls: "fb-emoji" }) + field(F + ".pic", "", { type: "url", ph: "Or a picture link" }) +
              field(F + ".alt", "", { ph: "Describe the picture" }) + btn("dcface-del:" + i + ":" + k, "&times;", "Remove") + "</div>";
          }).join("") + btn("dcface-add:" + i, "+ A server icon") +
          '<p class="hint">Buttons:' + help(P + ".startBtnList") + "</p>" + dcBtns(b).map(function (x, k) {
            return '<div class="fb-row">' + field(P + ".startBtnList." + k + ".text", "", { ph: "Add Friend" }) +
              field(P + ".startBtnList." + k + ".colour", "", { aria: "Button colour", type: "select", options: [["", "Grey"], ["blue", "Blue"], ["red", "Red"]] }) + btn("dcbtn-del:" + i + ":" + k, "&times;", "Remove") + "</div>";
          }).join("") + btn("dcbtn-add:" + i, "+ A button") + "</div>");
      }
    }
    h.push(grp(b, P, "grpStart", grpDm ? "Start of the group" : "Start of the DM", st.join(""), b.dcStart));
    // emojis, server tags and changed pictures
    var mo = [];
    if (b.dcTags === undefined) b.dcTags = true;
    if (S.cast.some(function (c) { return t(c.dctag) || anyTag(c); })) mo.push(field(P + ".dcTags", "Server tags after names", { type: "check" }));
    mo.push(field(P + ".altPics", "Generic alts", { type: "area", rows: 2, ph: "Luca: juniors (uses Luca's alt-juniors here)" }) + povAnyField(b, P));
    h.push(grp(b, P, "grpEmoji", "Server emoji you reuse", field(P + ".dcEmojis", "Server emoji, one per line (then type :name: in a message or a reaction)", { type: "area", rows: 2, ph: ":puck: https://..." }), t(b.dcEmojis)));
    h.push(grp(b, P, "grpMore", "More", mo.join(""), t(b.altPics) || b.povAny || b.dcTags === false));
    h.push("</details>");
    return h.join("");
  }
  function dcFooter(b, i) {
    var P = "blocks." + i, h = [];
    if (!b.typers) b.typers = [];
    h.push('<details class="fb-foot"' + (b.footOpen !== false ? " open" : "") + ' data-open="' + P + '.footOpen"><summary>Footer</summary>');
    h.push(field(P + ".bar", "Chat box", { type: "select", re: true, val: barOn(b) ? "empty" : "none", options: [["none", "None"], ["empty", "Yes"]] }));
    if (barOn(b)) h.push(typedBox(b, P));
    if (barOn(b)) h.push(field(P + ".dcFootBtns", "Gift, emoji and voice buttons beside it", { type: "check" }));
    if (b.type === "dcdm" || b.callBar) h.push(field(P + ".callBar", "In a call (their profile box, then the call bar with the mic, speaker and hang up buttons)", { type: "check", re: true }));
    if (b.callBar) {
      if (b.profBox === undefined) b.profBox = true;
      h.push('<div class="fb-acct">' + field(P + ".profBox", "Their profile box, above the call", { type: "check", re: true }) + (b.profBox === false ? "" : '<div class="fb-row">' + field(P + ".callBarWho", "", { aria: "The POV character", type: "select", options: [["", "The POV character"]].concat(castOptions()) }) +
        field(P + ".profDot", "", { aria: "Status dot", type: "select", options: [["", "No dot"], ["online", "Online"], ["idle", "Idle"], ["dnd", "Do not disturb"]] }) + "</div>" +
        field(P + ".profText", "Their status", { ph: "🚗 driving everyone to thanksgiving" })) +
        '<p class="hint">The call:</p><div class="fb-row">' + field(P + ".callWith", "Who are they calling?", { type: "select", re: true, options: [["", "Who the chat is with (a group: its first picture)"], ["custom", "Someone else, or a new group (type a name, add a picture)"]].concat(castOptions()) }) +
        field(P + ".callName", "The call's name", { ph: dcCallNameDefault(b) }) + "</div>" +
        (b.callWith === "custom" ? '<div class="fb-row">' + field(P + ".callPic", "", { type: "url", ph: "Picture link (upload it somewhere first)" }) + field(P + ".callPicAlt", "", { ph: "Describe the picture" }) +
          (picUrl(b.callPic || "") ? "" : field(P + ".callColour", "", { aria: "Circle colour", type: "select", options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [String(n), "Colour " + n]; }) }) + field(P + ".callInitials", "", { ph: "Initials", cls: "fb-time" })) + "</div>" : "") +
        field(P + ".callMuted", "Mic muted", { type: "check" }) + "</div>");
    }
    h.push('<p class="hint">Who\'s typing, under the message box:' + help(P + ".typers") + "</p>");
    b.typers.forEach(function (x, k) {
      h.push('<div class="fb-row">' + field(P + ".typers." + k, "", { aria: "Who's typing", type: "select", options: castOptions() }) + btn("typer-del:" + i + ":" + k, "&times;", "Remove") + "</div>");
    });
    if (b.typers.length) h.push("<div>" + field(P + ".typersAnim", "Animated dots", { type: "check", re: true }) + (b.typersAnim ? field(P + ".typersAnimCol", "", { aria: "Dot colour", type: "select", options: ANIM_COLS }) : "") + "</div>");
    h.push(btn("typer-add:" + i, "+ Someone typing"));
    h.push("</details>");
    return h.join("");
  }
  // Instagram DMs: who's in the header pictures (one, or two for a group), and the blue tick
  function igdmHeadSettings(b, P) {
    var h = [];
    if (!b.group) h.push(field(P + ".tick", "Blue tick after the name", { type: "check" }));
    else { if (b.chev === undefined) b.chev = true; h.push(field(P + ".chev", "Little arrow after the name", { type: "check" })); }
    if (b.headPic === false) return h.join("");
    if (!b.faces) b.faces = [];
    var auto = [["", "The next person in the chat"]].concat(S.cast.filter(function (c) { return c.id !== b.pov; }).map(function (c) { return [c.id, nameOf(c)]; }));
    h.push('<div class="fb-grid"><div>' + field(P + ".faces.0", b.group ? "First picture" : "Picture", { type: "select", options: auto }) + "</div>" +
      (b.group ? "<div>" + field(P + ".faces.1", "Second picture", { type: "select", options: auto }) + "</div>" : "") + "</div>");
    return h.join("");
  }
  // the group's picture in the header (WhatsApp with the picture header, and Twitter/X DMs)
  function groupPicSettings(b, P, wa, dm) {
    var h = [];
    if (b.group && !(b.gpTwo && (b.type === "imsg" || b.type === "fbm")) && (dm || (wa && b.header === "bar") || b.gpHead && (b.type === "imsg" || b.type === "igdm" && b.headPic !== false))) {
      // the group's picture in the header
      if (!b.gp) b.gp = newGroupPic();
      var G = P + ".gp";
      h.push('<details class="fb-acct"' + (b.gpOpen ? " open" : "") + ' data-open="' + P + '.gpOpen"><summary class="hint">The group\'s picture</summary>');
      // a group picture can come from a profile, like one pasted in, so it can be used in more than one chat or fic
      var profs = S.cast.filter(isProfile);
      if (profs.length) h.push(field(G + ".from", "Picture from a profile", { type: "select", re: true, options: [["", "No, set one up here"]].concat(profs.map(function (c) { return [c.id, nameOf(c)]; })) }));
      if (isProfile(char(b.gp.from))) h.push("</details>");
      else {
        h.push('<div class="fb-row">' + field(G + ".colour", "", { type: "select", re: true, options: Object.keys(COLOURS).map(function (k) { return [k, "Colour " + k + ": " + COLOUR_NAMES[k]]; }) }) +
          '<span class="fb-swatch" style="background:' + COLOURS[b.gp.colour] + '"></span>' + "</div>");
        h.push('<div class="fb-row">' + field(G + ".showInitials", "Initials in the circle", { type: "check", re: true }) +
          (b.gp.showInitials !== false ? field(G + ".initials", "", { ph: (b.title.trim() || "G").charAt(0).toUpperCase() }) : "") + "</div>");
        h.push(field(G + ".pic", "Picture link (optional, replaces the colour and initials)", { type: "url", ph: "https://..." }));
        h.push(field(G + ".alt", "Describe the picture (alt text, optional)", { ph: "Profile picture of " + (b.title.trim() || "the group") }));
        h.push(field(G + ".land", "Landscape picture", { type: "check" }) + "</details>");
      }
    }
    return h.join("");
  }
  var SCRIPT_HINTS = {
    chat: "One message per line, starting with who's talking and a colon. A line on its own with no name carries on from the last person. Start a line with -- for a date or notice line, and put a time first if you like, like 09:15 Lily: hi. New names are added to the cast.",
    twthread: "One tweet per line, starting with who's posting and a colon. The first one is the tweet, and the rest are replies. Each reply answers the tweet just above it, and you can change who it's replying to in the list. New names are added to the cast.",
    twfeed: "One tweet per line, starting with who's posting and a colon. New names are added to the cast.",
    twone: "One tweet per line, starting with who's posting and a colon. Each tweet gets its own box. New names are added to the cast.",
    igfeed: "One post per line, starting with who's posting and a colon, then the caption. New names are added to the cast.",
    igone: "One post per line, starting with who's posting and a colon, then the caption. Each post gets its own box. New names are added to the cast.",
    tbfeed: "One post per line, starting with who's posting and a colon, then the post. New names are added to the cast.",
    tbone: "One post per line, starting with who's posting and a colon, then the post. Each post gets its own box. New names are added to the cast.",
    fbfeed: "One post per line, starting with who's posting and a colon, then the words. New names are added to the cast.",
    fbone: "One post per line, starting with who's posting and a colon, then the words. Each post gets its own box. New names are added to the cast.",
    tbold: "One post per line, starting with who's posting and a colon, then the post. Each post gets its own box. New names are added to the cast.",
  };
  // ---------- story text: a rich text box like AO3's ----------

  // the formatting AO3 keeps; anything else is taken out and its words kept
  var STORY_TAGS = { P: "p", DIV: "p", BR: "br", EM: "em", I: "em", STRONG: "strong", B: "strong", U: "u", S: "s", STRIKE: "s", DEL: "s",
    A: "a", BLOCKQUOTE: "blockquote", H1: "h2", H2: "h2", H3: "h3", H4: "h4", H5: "h4", H6: "h4", UL: "ul", OL: "ol", LI: "li", HR: "hr" };
  var STORY_BLOCKS = /^(p|blockquote|h2|h3|h4|ul|ol|hr)$/;
  // tidy up the box's HTML (or pasted HTML from Google Docs, Word, Scrivener, Ellipsus or AO3)
  function cleanStory(html) {
    var box = document.createElement("div");
    box.innerHTML = html || "";
    function walk(node) {
      var out = "";
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { out += esc(n.nodeValue.replace(/\u200b/g, "").replace(/[\s\u00a0]+/g, " ")); return; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|META|TITLE|LINK|XML)$/.test(n.tagName)) return;
        // a picture: just its link and its description (only one from a web address)
        if (n.tagName === "IMG") {
          var src = n.getAttribute("src") || "";
          if (/^https?:/i.test(src)) out += '<img src="' + esc(src) + '" alt="' + esc(n.getAttribute("alt") || "") + '">';
          return;
        }
        var tag = STORY_TAGS[n.tagName], inner = walk(n), st = n.getAttribute("style") || "";
        // a still picture that turns into a GIF, from another skin (two pictures, in a paragraph or a gif-container)
        var gs = /^(DIV|P)$/.test(n.tagName) && n.querySelectorAll("img.gif-static"), ga = gs && n.querySelectorAll("img.gif-animated");
        if (gs && gs.length === 1 && ga.length === 1 && !n.textContent.trim()) {
          var im = function (x) { var src = x.getAttribute("src") || ""; return /^https?:/i.test(src) ? '<img src="' + esc(src) + '" alt="' + esc(x.getAttribute("alt") || "") + '">' : ""; };
          var still = im(gs[0]), gif = im(ga[0]);
          if (still && gif) { out += "<p>" + tlLink(still, gif, "pic") + "</p>"; return; }
        }
        // Google Docs and Word mark bold, italic, underline and crossed-out words with styles
        if (!tag || tag === "strong" && /font-weight:\s*(normal|400)/.test(st)) {
          if (/font-weight:\s*(bold|[6-9]00)/.test(st)) inner = "<strong>" + inner + "</strong>";
          if (/font-style:\s*italic/.test(st)) inner = "<em>" + inner + "</em>";
          if (/text-decoration[^;]*underline/.test(st)) inner = "<u>" + inner + "</u>";
          if (/text-decoration[^;]*line-through/.test(st)) inner = "<s>" + inner + "</s>";
          out += inner; return;
        }
        if (tag === "br" || tag === "hr") { out += "<" + tag + ">"; return; }
        if (tag === "a" && n.classList.contains("tl")) {
          // a translation or easter egg, written the Core chapter's way (numbered when the HTML is made)
          var o = n.querySelector(".orig"), tn = n.querySelector(".tltn");
          if (!o || !tn) { out += inner; return; }
          var tc = tn.cloneNode(true); tc.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
          // the words stay inline: a paragraph caught in them by the selection is taken out
          var inline = function (x) { return x.replace(/<\/?(p|h2|h3|h4|blockquote|ul|ol|li|hr|br)>/g, " ").replace(/\s+/g, " ").trim(); };
          var ow = inline(walk(o)), tw = inline(walk(tc));
          out += ow.trim() && tw.trim() ? tlLink(ow, tw, n.classList.contains("pic") ? "pic" : n.classList.contains("egg") ? "egg" : "") : ow; return;
        }
        if (tag === "a") {
          var href = n.getAttribute("href") || "";
          out += /^(https?:|mailto:)/i.test(href) ? '<a href="' + esc(href) + '">' + inner + "</a>" : inner; return;
        }
        out += "<" + tag + ">" + inner + "</" + tag + ">";
      });
      return out;
    }
    return walk(box);
  }
  // a translation, an easter egg ("egg") or a picture swap ("pic"): what's shown, then what swaps in on hover or tap
  function tlLink(shown, hidden, kind) {
    return '<a class="tl' + (kind ? " " + kind : "") + '" href="#t"><span class="orig">' + shown + '</span><span class="tltn"><span class="hide"> (</span>' + hidden + '<span class="hide">)</span></span></a>';
  }
  // the story text for the HTML: each paragraph on its own line, and loose words put in paragraphs
  // bare: words typed straight into the HTML without paragraphs stay that way
  function storyHTML(html, bare) {
    var box = document.createElement("div"), lines = [], loose = "";
    box.innerHTML = cleanStory(html);
    function flush() {
      if (loose.replace(/<br>/g, "").trim()) lines.push(bare ? loose.trim().replace(/<br>\s*/g, "<br>\n") : "<p>" + loose.trim().replace(/^(<br>)+|(<br>)+$/g, "") + "</p>");
      loose = "";
    }
    box.childNodes.forEach(function (n) {
      var tag = n.nodeType === 1 ? n.tagName.toLowerCase() : "";
      if (STORY_BLOCKS.test(tag)) {
        flush();
        if (tag !== "hr" && !n.textContent.trim() && !n.querySelector("img")) return; // an empty paragraph
        // lists and quotes get a line for each part inside them
        if (/^(ul|ol|blockquote)$/.test(tag) && n.querySelector("li, p")) {
          lines.push("<" + tag + ">");
          n.childNodes.forEach(function (k) { if (k.nodeType === 1 && (k.textContent.trim() || k.querySelector("img"))) lines.push("  " + k.outerHTML); });
          lines.push("</" + tag + ">");
        } else lines.push(n.outerHTML);
      } else loose += n.nodeType === 1 ? n.outerHTML : esc(n.nodeValue);
    });
    flush();
    // translations are numbered down the whole page, carrying on from any in the chats above
    return lines.join("\n").replace(/href="#t\d*"/g, function () { tlCount += 1; return 'href="#t' + tlCount + '"'; });
  }
  var STORY_BUTTONS = [["bold", "<b>B</b>", "Bold"], ["italic", "<i>I</i>", "Italic"], ["underline", "<u>U</u>", "Underline"],
    ["strikeThrough", "<s>S</s>", "Strikethrough"], ["link", "Link", "Link"], ["h3", "Heading", "Heading"], ["blockquote", "Quote", "Quote block"],
    ["insertUnorderedList", "&bull; List", "List"], ["insertOrderedList", "1. List", "Numbered list"], ["p", "Normal", "Normal text"], ["img", "Picture", "Picture: its link and a description (click a picture to change it)"], ["pic", "Picture swap", "Picture swap: a still that turns into a GIF on hover or tap"],
    ["tl", "Translation", "Translation: select the words first, or click in one to change it"], ["egg", "Easter egg", "Easter egg: select the words first, or click in one to change it"],
    ["removeFormat", "Clear", "Clear the formatting"]];
  function storyCard(b, i, words) {
    var h = ['<section class="fb-block" data-i="' + i + '">',
      '<div class="fb-bhead"><button type="button" class="fb-fold" data-act="blk-fold:' + i + '" aria-expanded="' + !b.fold + '">' +
      (b.fold ? "&#9656; " : "&#9662; ") + "<b>" + (i + 1) + ". " + KINDS.text + "</b>" + (b.fold && words ? ' <span class="hint">' + esc(words.slice(0, 80)) + "</span>" : "") + "</button>" +
      '<span class="fb-tools">' + btn("blk-up:" + i, "&uarr;", "Move up") + btn("blk-down:" + i, "&darr;", "Move down") + btn("blk-del:" + i, "&times;", "Delete this") + "</span></div>"];
    if (!b.fold) {
      h.push('<div class="fb-story-label">' + field("blocks." + i + ".label", "Label", { ph: "Opening scene" }) + "</div>");
      h.push('<div class="fb-rte-bar" role="toolbar" aria-label="Formatting">' + STORY_BUTTONS.map(function (x) {
        return '<button type="button" data-rte-cmd="' + x[0] + '" title="' + x[2] + '" aria-label="' + x[2] + '">' + x[1] + "</button>";
      }).join("") + '<span class="tut-help" tabindex="0"><span>' + HELP["blocks.N.html"] + "</span></span></div>");
      h.push('<div class="fb-rte" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Story text" data-rte="' + i + '">' + (rteHTML(b.html) || "<p><br></p>") + "</div>");
    }
    h.push("</section>");
    return h.join("");
  }
  // in the box, the words that swap in can't be typed over: the button changes them
  function rteHTML(html) { return cleanStory(html); }
  // the Translation and Easter egg buttons: wrap the selected words, or change or take off the one the cursor is in
  function rteTl(box, egg) {
    var sel = document.getSelection(), r = sel.rangeCount ? sel.getRangeAt(0) : null;
    var at = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    var a = at && at.closest && at.closest("a.tl");
    if (a && box.contains(a)) {
      var tn = a.querySelector(".tltn").cloneNode(true); tn.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
      var now = prompt((a.classList.contains("egg") ? "The hidden text" : "The translation") + ". Change it, or empty the box to take it off:", tn.textContent);
      if (now === null) return;
      if (!now.trim()) unwrapTl(a);
      else { var w = a.querySelector(".tltn"); w.innerHTML = '<span class="hide"> (</span>' + esc(now.trim()) + '<span class="hide">)</span>'; a.classList.toggle("egg", egg); }
      return true;
    }
    if (!r || r.collapsed || !box.contains(r.commonAncestorContainer) || !r.toString().trim()) { alert("Select some words first."); return; }
    // keep it to one paragraph: a selection that runs on (like a triple click) stops at the end of the first one
    var BLK = "p, h3, li, blockquote, div";
    var blockOf = function (n) { var e = n.nodeType === 1 ? n : n.parentNode; e = e && e.closest(BLK); return e && e !== box && box.contains(e) ? e : null; };
    var sb = blockOf(r.startContainer);
    if (!sb && r.startContainer === box) { var first = box.childNodes[r.startOffset]; if (first && first.nodeType === 1 && first.matches(BLK)) { sb = first; r.setStart(first, 0); } }
    if (sb && !sb.contains(r.endContainer)) r.setEnd(sb, sb.childNodes.length);
    if (!r.toString().trim()) { alert("Select some words first."); return; }
    var hid = prompt(egg ? "What's the hidden text behind \"" + r.toString().trim() + "\"?" : "What does \"" + r.toString().trim() + "\" mean?");
    if (!hid || !hid.trim()) return;
    var wrap = document.createElement("span");
    wrap.innerHTML = tlLink("", esc(hid.trim()), egg ? "egg" : "");
    var link = wrap.firstChild, words = r.extractContents();
    // only the words go in: any paragraph caught up in them is opened out
    words.querySelectorAll && words.querySelectorAll(BLK).forEach(function (x) { while (x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
    link.querySelector(".orig").appendChild(words);
    r.insertNode(link);
    // somewhere to carry on typing after it, outside the hidden words
    var after = link.nextSibling;
    if (!after || after.nodeType !== 3 || !after.nodeValue) { after = document.createTextNode("\u200b"); link.parentNode.insertBefore(after, link.nextSibling); }
    var c = document.createRange(); c.setStart(after, after.nodeValue === "\u200b" ? 1 : 0); c.collapse(true);
    sel.removeAllRanges(); sel.addRange(c);
    return true;
  }
  // a picture, or a picture swap (a still that turns into a GIF): put one in after the paragraph the cursor is in, or change el
  function rtePic(box, el, swap) {
    var i1 = el && (el.tagName === "IMG" ? el : el.querySelector(".orig img")), i2 = el && el.tagName !== "IMG" && el.querySelector(".tltn img");
    var ask = function (q, v) { var a = prompt(q, v); return a === null ? null : a.trim(); };
    var still = ask((swap ? "The still picture's link" : "The picture's link") + " (from an image host like Squidge)" + (el ? ". Empty the box to take it off:" : ":"), i1 ? i1.getAttribute("src") : "https://");
    if (still === null) return;
    if (el && !still) { el.remove(); return true; }
    if (!/^https?:\/\/\S+$/i.test(still)) { alert("Picture links need to start with https://"); return; }
    var gif = "";
    if (swap) { gif = ask("The link to the GIF (or other picture) it turns into:", i2 ? i2.getAttribute("src") : "https://"); if (gif === null) return; if (!/^https?:\/\/\S+$/i.test(gif)) { alert("Picture links need to start with https://"); return; } }
    var alt = ask("Describe the picture for readers who can't see it:", i1 ? i1.getAttribute("alt") : ""); if (alt === null) return;
    var img = function (src) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '">'; };
    var w = document.createElement("span");
    w.innerHTML = swap ? tlLink(img(still), img(gif), "pic") : img(still);
    var pic = w.firstChild;
    if (el) { el.replaceWith(pic); return true; }
    // a picture gets its own paragraph, after the one the cursor is in
    var sel = document.getSelection(), r = sel.rangeCount ? sel.getRangeAt(0) : null;
    var at = r && box.contains(r.startContainer) && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    var blk = at && at.closest("p, h2, h3, h4, li, blockquote");
    if (!blk || !box.contains(blk)) blk = box.lastElementChild;
    var para = document.createElement("p"); para.appendChild(pic);
    if (blk && !blk.textContent.trim() && !blk.querySelector("img")) blk.replaceWith(para);
    else if (blk) blk.parentNode.insertBefore(para, blk.nextSibling);
    else box.appendChild(para);
    return true;
  }
  // clicking a picture in the box changes it (or takes it off)
  on("click", function (e) {
    var box = e.target.closest && e.target.closest("[data-rte]");
    if (!box || e.target.tagName !== "IMG") return;
    e.preventDefault();
    var a = e.target.closest("a.tl.pic");
    if (rtePic(box, a || e.target, !!a)) box.dispatchEvent(new Event("input", { bubbles: true }));
  });
  // take a translation or easter egg off, keeping the words
  function unwrapTl(a) {
    var o = a.querySelector(".orig");
    if (o) while (o.firstChild) a.parentNode.insertBefore(o.firstChild, a);
    a.remove();
  }
  // the box saves as you type; the buttons work on the selected words
  on("input", function (e) {
    var el = e.target.closest && e.target.closest("[data-rte]");
    if (!el) return;
    S.blocks[+el.getAttribute("data-rte")].html = el.innerHTML;
    refresh();
  });
  on("mousedown", function (e) { if (e.target.closest && e.target.closest("[data-rte-cmd]")) e.preventDefault(); });
  // new lines in the box start new paragraphs, like AO3's
  on("focusin", function (e) { if (e.target.closest && e.target.closest("[data-rte]")) document.execCommand("defaultParagraphSeparator", false, "p"); });
  on("click", function (e) {
    var bt = e.target.closest && e.target.closest("[data-rte-cmd]");
    if (!bt) return;
    var box = bt.closest(".fb-block").querySelector("[data-rte]"), cmd = bt.getAttribute("data-rte-cmd");
    if (!box.contains(document.getSelection().anchorNode)) box.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    if (cmd === "tl" || cmd === "egg") { if (!rteTl(box, cmd === "egg")) return; }
    else if (cmd === "removeFormat") {
      var cs = document.getSelection(), cr = cs.rangeCount ? cs.getRangeAt(0) : null;
      if (cr) box.querySelectorAll("a.tl").forEach(function (a) { if (cr.intersectsNode(a)) unwrapTl(a); });
      document.execCommand("removeFormat", false, null);
      document.execCommand("unlink", false, null);
    }
    else if (cmd === "img" || cmd === "pic") { if (!rtePic(box, null, cmd === "pic")) return; }
    else if (cmd === "link") {
      var url = prompt("The web address for the link:", "https://");
      if (url && /^(https?:|mailto:)/i.test(url.trim())) document.execCommand("createLink", false, url.trim());
    } else if (/^(h3|blockquote|p)$/.test(cmd)) document.execCommand("formatBlock", false, cmd);
    else document.execCommand(cmd, false, null);
    box.dispatchEvent(new Event("input", { bubbles: true }));
  });
  // pasted writing is tidied first, so only AO3's formatting goes in
  on("paste", function (e) {
    var el = e.target.closest && e.target.closest("[data-rte]");
    if (!el) return;
    e.preventDefault();
    var d = e.clipboardData, html = d.getData("text/html");
    if (!html) html = d.getData("text/plain").split(/\r?\n\s*\r?\n/).map(function (para) { return "<p>" + esc(para).replace(/\r?\n/g, "<br>") + "</p>"; }).join("");
    document.execCommand("insertHTML", false, cleanStory(html));
  });

  function blockCard(b, i) {
    var P = "blocks." + i, h = [], chat = isChat(b);
    helpKind = isGr(b) ? b.type : b.type === "twdm" ? "dm" : b.type === "igdm" ? "igdm" : b.type === "fbm" ? "fbm" : isDc(b) ? (b.type === "dcdm" ? "dcdm" : "dc") : chat ? "" : isMail(b) ? "mail" : b.type === "gm" ? "gm" : /^ig/.test(b.type) ? "ig" : /^tb/.test(b.type) ? "tb" : /^fb/.test(b.type) ? "fb" : isRd(b) ? "rd" : "tw";
    h.push('<section class="fb-block" data-i="' + i + '">');
    if (b.type === "raw") {
      // HTML that couldn't be read into boxes, kept just as it was
      helpKind = "";
      b.msgs = [];
      var gist = b.html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
      h.push('<div class="fb-bhead"><button type="button" class="fb-fold" data-act="blk-fold:' + i + '" aria-expanded="' + !b.fold + '">' +
        (b.fold ? "&#9656; " : "&#9662; ") + "<b>" + (i + 1) + ". " + KINDS.raw + "</b>" + (b.fold && gist ? ' <span class="hint">' + esc(gist) + "</span>" : "") + "</button>" +
        '<span class="fb-tools">' + btn("raw-story:" + i, "Make this story text", "Turn this into a story text box") + btn("blk-up:" + i, "&uarr;", "Move up") + btn("blk-down:" + i, "&darr;", "Move down") + btn("blk-del:" + i, "&times;", "Delete this") + "</span></div>");
      if (!b.fold) h.push(field(P + ".html", "The HTML", { type: "area", rows: 8 }) +
        '<p class="hint">This HTML goes out just as it is. It\'s something the builder can\'t make in boxes, like a chat from another skin or a chat changed by hand. You can change it here, and if it becomes a chat the builder makes, it turns into boxes. If it\'s really your story (pasted from Ellipsus, Google Docs or the like), press <b>Make this story text</b>.</p>');
      h.push("</section>");
      return h.join("");
    }
    if (b.type === "text") {
      var words = cleanStory(b.html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
      words = words.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
      b.msgs = [];
      helpKind = "story";
      var card = storyCard(b, i, t(b.label) || words);
      helpKind = "";
      return card;
    }
    // the name folds the chat up, leaving just this line and its buttons
    // folded, it shows who sent the first message and what it said
    var first = b.msgs.filter(function (x) { return char(x.from) && (t(x.text) || x.photos.length); })[0];
    if (isMail(b) || b.type === "gm") first = null;
    var what = isMail(b) || b.type === "gm" ? esc(t(b.subject)) : first ? "<em>" + esc(nameOf(char(first.from))) + ":</em> " + esc(plain(first.text).trim().slice(0, 80) || "(picture)") : esc(t(b.title));
    h.push('<div class="fb-bhead"><button type="button" class="fb-fold" data-act="blk-fold:' + i + '" aria-expanded="' + !b.fold + '">' +
      (b.fold ? "&#9656; " : "&#9662; ") + "<b>" + (i + 1) + ". " + kindName(b) + "</b>" + (b.fold && what ? ' <span class="hint">' + what + "</span>" : "") + "</button>" +
      '<span class="fb-tools">' + (switchTo(b).length ? btn("blk-switch:" + i, "Switch", "Switch to another kind of chat or post") : "") + btn("blk-up:" + i, "&uarr;", "Move up") + btn("blk-down:" + i, "&darr;", "Move down") + btn("blk-del:" + i, "&times;", "Delete this") + "</span></div>");
    if (b.fold) { helpKind = ""; return h.concat(["</section>"]).join(""); }
    if (isMail(b)) { h.push(mailSettings(b, i), "</section>"); helpKind = ""; return h.join(""); }
    if (chat) h.push(isDc(b) ? dcSettings(b, i) : b.type === "gr" ? grChatSettings(b, i) : chatSettings(b, i));
    else if (b.type === "grprof") h.push(grProfSettings(b, i));
    else if (b.type === "grgrid") h.push(grGridSettings(b, i));
    else if (/^tb/.test(b.type)) h.push(tbSettings(b, i));
    else if (isRd(b)) h.push(rdSettings(b, i));
    else if (/^fb/.test(b.type)) {
      var fbf = b.type === "fbfeed";
      h.push('<div class="fb-grid"><div>' + field(P + ".fbLook", "Which look", { type: "select", re: true, options: FB_LOOKS }) + "</div>" +
        (fbDarkOk(b) ? "<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>" : "") + "</div>" +
        '<div class="fb-grid"><div>' + field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div><div>" +
        field(P + ".scroll", fbf ? "Long feeds" : "Long posts", { type: "select", options: [["", fbf ? "Scroll inside the phone" : "Scroll inside the box"], ["no-scroll", "Show it all"]] }) + "</div></div>");
      if (fbf) h.push('<div class="fb-grid"><div>' + field(P + ".pov", "Whose phone is it? (their picture goes by What's on your mind?)", { type: "select", options: castOptions() }) + "</div><div>" +
        field(P + ".fbTab", "Tab they're on", { type: "select", options: fbTabs(b).map(function (x, k) { return [String(k), x[2]]; }) }) + "</div></div>");
    }
    else if (/^ig/.test(b.type)) {
      var feed = b.type === "igfeed", era = igEra(b);
      h.push('<div class="fb-grid fb-grid3"><div>' + field(P + ".era", "Which look", { type: "select", re: true, options: [["", "Instagram now"], ["igc12", "Classic Instagram 2012-16"], ["igc16", "Classic Instagram 2016-20"]] }) + "</div>" +
        (era === "igc12" ? "" : "<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>") + "<div>" +
        field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div><div>" +
        field(P + ".scroll", feed ? "Long feeds" : "Long posts", { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div></div>");
      if (feed) {
        h.push(field(P + ".pov", "Whose phone is it?", { type: "select", options: castOptions() }));
        h.push(grp(b, P, "grpTop", "Top bar", '<div class="fb-grid"><div>' +
          field(P + ".top", "Top bar", { type: "select", options: [["new", "With the red dot"], ["plain", "No red dot"], ["none", "None"]] }) + "</div>" +
          (era && b.top !== "none" ? "<div>" + field(P + ".igAppIcon", era === "igc12" ? "2010 app icon" : "Camera icon on the left", { type: "check" }) + "</div>" : "") +
          (!era && b.top !== "none" || b.igScript ? "<div>" + field(P + ".igScript", "Script logo", { type: "check" }) + "</div>" : "") +
          (era && b.top !== "none" ? "<div>" + field(P + ".igIcon", "Button on the right", { type: "select", options: [["", "Inbox"], ["heart", "Heart"]].concat(era === "igc12" ? [["refresh", "Refresh arrow (2012-13)"]] : []) }) + "</div>" : "") + "</div>", b.top !== "new" || b.igAppIcon || b.igScript || b.igIcon));
        if (era) {
          h.push(grp(b, P, "grpNav", "Buttons along the bottom", '<div class="fb-grid"><div>' + field(P + ".igNav", "Buttons along the bottom", { type: "check", re: true }) + "</div>" +
            (b.igNav ? "<div>" + field(P + ".igTab", "Page they're on", { type: "select", options: igcTabs(b).map(function (x, k) { return [String(k), x[2]]; }) }) + "</div>" +
              (era === "igc16" ? "<div>" + field(P + ".igAdd", "+ in place of the camera", { type: "check" }) + "</div>" : "<div>" + field(P + ".igSearch", "Search in place of Explore (2015)", { type: "check", re: true }) + "</div>") : "") + "</div>", b.igNav || b.igAdd || b.igSearch));
        }
        // 2012-16 had no Stories row
        if (era !== "igc12") h.push(grp(b, P, "grpStories", "Stories", field(P + ".igStories", "Stories row", { type: "check", re: true }) +
          (b.igStories ? field(P + ".myStory", "Their own story first", { type: "check" }) + field(P + ".stories", "Stories, one name per line", { type: "area", rows: 2, ph: "Rose (close)\nShane\nscott.h (seen)" }) : ""),
          b.igStories === false || b.myStory === false || t(b.stories)));
      }
      if (era === "igc12") h.push('<p class="hint">Instagram had no dark mode in these years, so this is always light.</p>');
      var lost = igLost(b);
      if (lost) h.push('<p class="hint fb-warn">' + lost + " that this look doesn't show (" + (era === "igc12" ? "Stories, more than one photo, reposts, share and save buttons, liked-by faces, follow buttons, the menu, story rings, collabs or songs" : "reposts, collabs or songs") +
        "). They stay in the code, hidden, and show again if you switch the look back.</p>");
    } else {
      // 2012-15 had no night mode, and the Classic looks are always phone width
      h.push('<div class="fb-grid">' + (twcYear(b) === "12" ? "" : "<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>") +
        (twcYear(b) ? "" : "<div>" + field(P + ".width", "Width", { type: "select", options: [["", "Phone width"], ["wide", "Full width"]] }) + "</div>") +
        "<div>" + field(P + ".era", "Which look", { type: "select", re: true, options: [["", "X (from mid-2023)"], ["tw2020", "Twitter 2020-23"], ["tw2012", "Classic Twitter 2012-15"], ["tw2016", "Classic Twitter 2016-19"]] }) + "</div>" +
        (b.type !== "twone" ? "<div>" + field(P + ".scroll", b.type === "twfeed" ? "Long timelines" : "Long threads", { type: "select", options: [["", "Scroll inside the phone"], ["no-scroll", "Show it all"]] }) + "</div>" : "") +
        (b.type === "twone" ? "<div>" + field(P + ".scroll", "Long tweets", { type: "select", options: [["", "Scroll inside the box"], ["no-scroll", "Show it all"]] }) + "</div>" : "") +
        (b.type === "twfeed" ? "<div>" + field(P + ".pov", "Whose phone is it? (their picture goes at the top)", { type: "select", options: castOptions() }) + "</div>" : "") + "</div>");
      if (b.type === "twfeed" && isProfile(char(b.pov))) h.push(field(P + ".povCls", "Use the names and pictures saved on this phone (from the profiles)", { type: "check" }));
      if (twcYear(b)) h.push(twcSettings(b, i));
      else if (b.type === "twfeed") h.push(grp(b, P, "grpTop", "Top bar", field(P + ".twTop", "Top bar", { type: "select", re: true, options: [["", "Shown"], ["none", "None"]] }) +
        (b.era !== "tw2020" && b.twTop !== "none" ? field(P + ".twBird", "The old blue bird in place of the X", { type: "check" }) : "") +
        (b.era !== "tw2020" && b.twTop !== "none" ? field(P + ".tabs", "Communities in the tabs, after For you and Following (one per line)", { type: "area", rows: 2, ph: "Metros Fans\nHockey Twitter" }) : ""), t(b.tabs) || b.twTop === "none" || b.twBird));
    }
    if (!chat && b.type !== "grprof") h.push(grp(b, P, "grpMore", "More", field(P + ".altPics", "Generic alts", { type: "area", rows: 2, ph: "Luca: juniors (uses Luca's alt-juniors here)" }) + povAnyField(b, P), t(b.altPics) || b.povAny));
    var row = chat ? msgRow : /^ig/.test(b.type) ? igRow : /^tb/.test(b.type) ? tbRow : /^fb/.test(b.type) ? fbRow : isRd(b) ? rdRow : b.type === "grgrid" ? grRow : tweetRow;
    h.push('<ol class="fb-msgs">' + b.msgs.map(function (m, mi) { return row(b, i, m, mi); }).join("") + "</ol>");
    var ph = chat ? "Ilya: are you awake\nShane: no\n-- Today 11:48 PM" : /^ig/.test(b.type) ? "Rose: made enough for the whole committee. nobody came. #galaprep\nScott: opening day" : /^tb/.test(b.type) ? "Luca: the fridge saga continues\nRose: this is the content I'm here for" : /^fb/.test(b.type) ? "Rose: Night shoots all week. Someone please send snacks\nShane: made it home" : "Zim: Reminder to everyone...\nHolster: I played all through college...";
    // the add button goes straight under the list, apart from the box for typing lots at once
    var addOne = btn("msg-add:" + i, chat ? "+ Add a message" : b.type === "twthread" ? (b.msgs.length ? "+ Add a reply" : "+ Add the tweet") : /^(ig|tb|fb|rd)/.test(b.type) ? "+ Add a post" : "+ Add a tweet");
    if (b.type === "grgrid") addOne = btn("msg-add:" + i, "+ Add a person");
    if (!(b.type === "rdthread" && b.msgs.length) && b.type !== "grprof") h.push("<p>" + addOne + "</p>");
    if (!isRd(b) && b.type !== "grprof" && b.type !== "grgrid") h.push('<div class="fb-script">' + field(P + ".script", chat ? "Type or paste messages" : /^(ig|tb|fb|rd)/.test(b.type) ? "Type or paste posts" : "Type or paste tweets", { type: "area", rows: 4, ph: ph }) +
      '<p class="hint">' + (SCRIPT_HINTS[chat ? "chat" : b.type]) + "</p>" +
      btn("script:" + i, chat ? "Add these messages" : /^(ig|tb|fb|rd)/.test(b.type) ? "Add these posts" : "Add these tweets") + "</div>");
    // the footer comes after everything in it
    if (chat) h.push(isDc(b) ? dcFooter(b, i) : chatFooter(b, i));
    if (b.type === "twthread") h.push('<div class="fb-grid"><div>' + field(P + ".bar", "Tweet your reply bar at the bottom", { type: "select", options: [["empty", "Yes"], ["none", "No"]] }) + "</div></div>");
    h.push(picDescBoxes(b, i), "</section>");
    helpKind = "";
    return h.join("");
  }

  function renderEditor() {
    helped = {};
    S.cast.forEach(function (c) { if (c.kind === "example" && c.loadedFrom !== c.example) loadProfile(c); });
    $("fb-cast").innerHTML = field("ownOnly", "Only use my own profiles", { type: "check", re: true }) + castOffers() + S.cast.map(castCard).join("");
    $("fb-blocks").innerHTML = S.blocks.map(blockCard).join("") || '<p class="hint">Nothing here yet. Add a chat below.</p>';
    if (window.Tutorial && Tutorial.mark) Tutorial.mark();
  }

  // remake the preview and the copy boxes (after every change)
  function refresh() {
    save();
    var html = allHTML(), css = profilesCSS(html), all = allProfilesCSS(html).trim();
    $("fb-live").textContent = (S.pasted || "") + "\n\n" + css + "\n\n" + wallsCSS(html);
    // the example profiles, minus any the chats have their own version of (a new profile with the same name, a changed one, or a pasted one)
    if (EXCSS) {
      var own = S.cast.filter(function (c) { return c.kind === "new" || changed(c); }).map(slugOf).concat(pastedProfiles().map(function (p) { return p[0]; }));
      $("fb-examples").textContent = MP.dropProfiles(EXCSS, own);
      $("fb-examples-file").disabled = true;
    }
    $("workskin").innerHTML = html;
    if (document.activeElement !== $("fb-html")) $("fb-html").value = html; // not while it's being typed in
    // the profile CSS box has every profile in use: pasted or opened, and new or changed
    $("fb-css").value = all;
    $("fb-css-wrap").hidden = !all && !pasteOpen;
    skinStatus();
  }
  // "Manually add profile" makes the profile CSS box take pasted profiles too, with no files
  var pasteOpen = false;
  function pasteProfiles(text) {
    var found = pastedProfiles(text);
    if (!found.length) { $("fb-css-status").textContent = "No profiles found in that. Check you copied the whole profile."; return; }
    S.pasted = joinPasted(S.pasted, text);
    addPasted();
    rerender();
    $("fb-css-status").textContent = "Added to the cast: " + found.map(function (p) { return p[1]; }).join(", ") + ".";
  }
  if (PAGE) $("fb-css").addEventListener("paste", function (e) {
    if (this.readOnly) return;
    e.preventDefault();
    pasteProfiles((e.clipboardData || window.clipboardData).getData("text"));
  });
  if (PAGE) $("fb-css").addEventListener("change", function () {
    if (!this.readOnly && this.value.trim() !== allProfilesCSS().trim()) pasteProfiles(this.value);
  });
  // redraw the boxes on the left too (after adding, removing or moving something)
  function rerender() { renderEditor(); refresh(); namesShow(); if ($("fb-stars")) $("fb-stars").checked = stars(); if ($("fb-shorts")) $("fb-shorts").checked = shorts(); if ($("fb-tl-start") && document.activeElement !== $("fb-tl-start")) $("fb-tl-start").value = tlStart(); }

  // ---------- script box ----------

  // (@ and a profile's short name always means that profile, for when someone else in the cast has the same name)
  function findChar(name) {
    var n = name.trim().toLowerCase();
    var hit = n.charAt(0) === "@" ? S.cast.filter(function (c) { return isProfile(c) && slugOf(c) === n.slice(1); })[0] : null;
    if (!hit) hit = S.cast.filter(function (c) { return nameOf(c).toLowerCase() === n; })[0];
    if (!hit) hit = S.cast.filter(function (c) { return nameOf(c).toLowerCase().split(/\s+/)[0] === n; })[0];
    return hit;
  }
  // the name to write in a box so that findChar finds this same person again
  function refName(c) { return findChar(nameOf(c)) !== c && isProfile(c) && slugOf(c) ? "@" + slugOf(c) : nameOf(c); }
  function addScript(bi) {
    var b = S.blocks[bi], last = b.msgs.length ? b.msgs[b.msgs.length - 1] : null;
    var from = last && char(last.from) ? last.from : "", time = last ? last.time : "";
    b.script.split(/\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (/^--/.test(line) && isChat(b)) { b.msgs.push(newMsg("sys", line.replace(/^-+\s*/, ""))); return; }
      var tm = line.match(/^(\d{1,2}[:.]\d{2})\s+(.*)$/); // a time first, like "09:15 Lily: hi"
      if (tm) { time = tm[1]; line = tm[2]; }
      var sp = line.match(/^([^:]{1,40}):\s*(.*)$/);
      if (sp && !/^https?$/i.test(sp[1].trim())) { // "https:" isn't a name
        var c = findChar(sp[1]);
        if (!c) { c = newChar(sp[1].trim()); S.cast.push(c); }
        from = c.id; line = sp[2];
      }
      if (!from) { var o = S.cast.filter(function (c) { return c.id !== b.pov; })[0] || S.cast[0]; if (!o) { o = newChar("Someone"); S.cast.push(o); } from = o.id; }
      b.msgs.push(newMsg(from, line, time));
    });
    b.script = "";
    if (!char(b.pov) && S.cast[0]) b.pov = S.cast[0].id; // a chat made before anyone was in the cast
    rerender();
  }

  // ---------- reading HTML back in ----------
  // HTML opened from a file, or typed or pasted in the HTML box, is read back into the boxes on the left.
  // Only the Megaskin's own HTML is read, and a chat only becomes boxes if building it again here
  // gives the same HTML. Anything else stays just as it was, in an "HTML, as it was" box.
  var DOWNLOADED = "Paste in the html you can find in the 'edit work' page. - This tool doesn't support anything that could be easily downloaded by someone who isn't the original author.";
  // HTML boiled down to what matters: tags, attributes and words, without the spacing between them
  function canon(html) {
    var box = document.createElement("div");
    box.innerHTML = html;
    function walk(n) {
      if (n.nodeType === 3) return n.nodeValue.replace(/\s+/g, " ").trim();
      if (n.nodeType !== 1) return "";
      var at = Array.prototype.map.call(n.attributes, function (a) {
        var v = a.value.trim();
        if (a.name === "class") v = v.split(/\s+/).sort().join(" ");
        if (a.name === "href") v = v.replace(/^#t\d+$/, "#t"); // translations are numbered down the whole page
        if (a.name === "src" && n.tagName === "IFRAME") v = embedUrl(v); // older HTML with a YouTube or Vimeo page link
        if (/^(width|height|frameborder|allowfullscreen)$/.test(a.name) && n.tagName === "IFRAME") return ""; // older HTML has no size, border or full screen on its videos
        return a.name === "rel" ? "" : a.name + '="' + v + '"';
      }).filter(Boolean).sort().join(" ");
      var tag = n.tagName.toLowerCase();
      if (tag === "del" || tag === "strike") tag = "s"; // written back as <s>, the same look
      return "<" + tag + (at ? " " + at : "") + ">" + Array.prototype.map.call(n.childNodes, walk).join("") + "</" + tag + ">";
    }
    return walk(box);
  }
  function no() { throw new Error("can't read this"); }
  function kids(el) { return Array.prototype.filter.call(el.childNodes, function (n) { return n.nodeType === 1 || n.nodeType === 3 && n.nodeValue.trim(); }); }
  // everything inside a line, spaces included, minus the spacing at either end
  function inl(el) {
    var ns = Array.prototype.filter.call(el.childNodes, function (n) { return n.nodeType === 1 || n.nodeType === 3; });
    while (ns.length && ns[0].nodeType === 3 && !ns[0].nodeValue.trim()) ns.shift();
    while (ns.length && ns[ns.length - 1].nodeType === 3 && !ns[ns.length - 1].nodeValue.trim()) ns.pop();
    return ns;
  }
  function is(n, sel) { return !!n && n.nodeType === 1 && n.matches(sel); }
  function words(n) { return n.textContent.replace(/\s+/g, " ").trim(); }
  // the words of a message, with translations, easter eggs and fake links put back as [[ ]], {{ }} and << >>
  // a translation or easter egg back into the words typed for it
  function tlToText(a) {
    var o = a.querySelector(":scope > .orig"), tn = a.querySelector(":scope > .tltn"); if (!o || !tn) return;
    a.replaceWith(document.createTextNode(shorts() ? tlTyped(a, o, tn) : tlHtml(a, o, tn)));
  }
  // with the translation and link shortcuts off, it goes back as the short HTML the buttons write
  function tlHtml(a, o, tn) {
    var c = tn.cloneNode(true); c.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
    return '<a class="tl' + (a.classList.contains("egg") ? " egg" : "") + '"><span class="orig">' + o.innerHTML + '</span><span class="tltn">' + c.textContent + "</span></a>";
  }
  // what was typed for one: [[shown|meaning]] or {{shown|hidden}}, with a fake link on the shown words as << >>
  function tlTyped(a, o, tn) {
    var oc = o.cloneNode(true); oc.querySelectorAll("span.fake-link").forEach(function (f) { f.replaceWith(document.createTextNode("<<" + f.textContent + ">>")); });
    var c = tn.cloneNode(true); c.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
    return a.classList.contains("egg") ? "{{" + oc.textContent + "|" + c.textContent + "}}" : "[[" + oc.textContent + "|" + c.textContent + "]]";
  }
  function textBack(nodes) {
    return nodes.map(function (n) {
      if (n.nodeType === 3) return starBack(n.nodeValue);
      // bold and italics typed into the HTML: <b> or <strong>, <i> or <em> (written back as <b> and <i>)
      if (isTyped(n)) return tagBack(n, textBack(Array.prototype.slice.call(n.childNodes)));
      if (is(n, "a.tl")) {
        var o = n.querySelector(".orig"), tl = n.querySelector(".tltn"); if (!o || !tl) no();
        return shorts() ? tlTyped(n, o, tl) : tlHtml(n, o, tl);
      }
      if (is(n, "span.fake-link")) return shorts() ? "<<" + n.textContent + ">>" : '<span class="fake-link">' + n.textContent + "</span>";
      if (is(n, "span.fake-link, span.fake-link")) return n.textContent; // a hashtag or @mention goes blue by itself
      if (is(n, "br")) return "\n";
      return no();
    }).join("").replace(/^\s+|\s+$/g, "");
  }
  // people: a profile by its class (kept even if there's no profile for it yet), or a one-off by name
  var povNamed = {}; // profiles named from a chat on someone's phone, so their own name may still turn up
  function personBySlug(slug) {
    var c = S.cast.filter(function (c) { return isProfile(c) && slugOf(c) === slug; })[0];
    if (c) return c;
    c = newChar("", "example"); c.example = slug; c.open = false;
    loadProfile(c);
    c.unknown = !existing().some(function (e) { return e[0] === slug; });
    S.cast.push(c);
    return c;
  }
  // a profile with no CSS here yet picks up its names from the hidden text the HTML has for them,
  // without counting as a changed profile (so no CSS is made for it)
  function learn(c, app, key, v) {
    if (!c.unknown || !v) return;
    var p = c.prof.apps[app] = c.prof.apps[app] || {};
    if (!p[key]) p[key] = v;
    c.orig = JSON.stringify(profileData(c));
  }
  function personByName(name, profileOk) {
    name = String(name || "").trim(); if (!name) no();
    var c = S.cast.filter(function (c) { return c.kind === "oneoff" && nameOf(c) === name && (!ownLooks || fresh.indexOf(c.id) >= 0); })[0];
    if (!c && profileOk) c = S.cast.filter(function (c) { return isProfile(c) && (nameOf(c) === name || shownName(c) === name); })[0];
    return c || freshChar(name);
  }
  function slugIn(el) { var p = el.querySelector("[class*=pfp-]"); var m = p && p.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/); return m ? m[1] : ""; }
  // a name as a chat shows it: a profile's name span, or typed words
  function personIn(el) {
    var p = el.querySelector("span.name[class*=pfp-]");
    if (p) return personBySlug(p.className.match(/pfp-([a-z0-9-]+)/)[1]);
    var c = el.cloneNode(true); c.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
    return personByName(words(c), false);
  }
  // the hidden "Name:" at the start of a message
  // a chat's pictures: each one a picture tag or the words in an img-desc
  function photosBack(ph, pre) {
    var ps = kids(ph).map(function (x) {
      var k = is(x, "span.photo") ? kids(x) : no();
      if (k.length !== 1) no();
      if (is(k[0], "img")) return { url: k[0].getAttribute("src"), alt: k[0].getAttribute("alt") || "", desc: "", land: k[0].classList.contains("landscape") };
      if (is(k[0], "span.img-desc")) return { url: "", alt: "", desc: words(k[0]).replace(/^\[|\]$/g, ""), land: false };
      return no();
    });
    if (!ps.length || ps.length > 4) no();
    return ps;
  }
  // a bubble of pictures: the hidden name, the pictures, and whatever comes after them
  function galleryBack(d, pre) {
    var ks = kids(d), name = "";
    if (is(ks[0], "p.hide")) { var em = ks.shift().querySelector("em"); if (!em) no(); name = em.textContent.replace(/:$/, ""); }
    if (!is(ks[0], "p.photos")) no();
    var ph = ks.shift(), g = { name: name, photos: [], rest: ks, vidMode: "" };
    if (ph.classList.contains("video") && ph.querySelector(":scope > iframe, :scope > video")) {
      dcVideoBack(ph, g, "dcVideoSrc", "dcVideoTitle"); g.vidMode = "real";
      if (is(ks[0], "p.video-desc")) g.vDesc = words(ks.shift()).replace(/^\[|\]$/g, "");
    } else {
      g.photos = photosBack(ph, pre);
      if (ph.classList.contains("video")) { if (g.photos.length !== 1) no(); g.vidMode = "still"; }
    }
    return g;
  }
  function galleryInto(m, g) {
    m.photos = g.photos;
    if (g.vidMode) m.vidMode = g.vidMode;
    if (g.vidMode === "real") { m.dcVideoSrc = g.dcVideoSrc; m.dcVideoTitle = g.dcVideoTitle; m.vVert = g.vVert; if (g.vDesc) m.vDesc = g.vDesc; }
  }
  function labelOf(nodes) {
    var n = nodes[0];
    if (!is(n, "span.hide") || !n.querySelector("em")) return "";
    nodes.shift();
    return n.querySelector("em").textContent.replace(/:$/, "");
  }
  // the phone's owner: from the pov- class, or the first message they send
  function owner(b, name) {
    if (!char(b.pov)) b.pov = personByName(name, true).id;
    return char(b.pov);
  }
  function settings(b, el, app, more) {
    b.pov = ""; b.theme = ""; povOwner = "";
    el.classList.forEach(function (c) {
      if (c === "mob" || c === app) return;
      if (/^theme-(light|dark)$/.test(c)) b.theme = c;
      else if (c === "wide") b.width = c;
      else if (c === "no-scroll") b.scroll = c;
      else if (/^pov-/.test(c) && (app === "imsg" || app === "wa" || app === "tw-feed")) { b.pov = personBySlug(c.slice(4)).id; povOwner = c.slice(4); }
      else if (/^pov-/.test(c) && (app === "twdm" || app === "igdm")) { /* the POV character's wallpaper: it's checked when the chat is built back */ }
      else if (!(more && more(c))) no();
    });
    // no pov- class: the phone's own names and pictures are off
    if (app === "imsg" || app === "wa" || app === "tw-feed") b.povCls = !!povOwner;
  }
  // the name and the line under it at the top of a chat
  function headBack(b, p, pic) {
    var ks = kids(p);
    if (pic && is(ks[0], "span.avatars")) { b.headAvs = kids(ks[0]); if (b.headAvs.length !== 2) no(); ks = ks.slice(1); }
    else if (pic && is(ks[0], "span.avatar")) {
      // the hidden comma after the picture (older chats: a hidden space after initials, nothing after a picture of their own)
      var hs = is(ks[1], "span.hide") && (ks[1].textContent === " " || ks[1].textContent === ", ") ? ks[1].textContent : "";
      b.headPic = true; b.headAv = ks[0]; if (hs !== ", " && !ks[0]._sep) b.headSepOld = true;
      ks = ks.slice(hs ? 2 : 1);
    }
    else if (pic) b.headPic = false; // a header with just the name (new chats have the picture)
    var i = ks.findIndex(function (n) { return is(n, "span.hide") && n.textContent === " - "; });
    if (i < 0) no();
    var title = ks.slice(0, i), sub = ks.slice(i + 1);
    b.title = title.length === 1 && is(title[0], "span.name") ? "" : title.map(function (n) { return n.textContent; }).join("");
    b.sub = sub.length ? sub[0].textContent : "";
  }
  // the words in a typed bar, without its +, hidden space and send button
  function typedWords(el) { var x = el.cloneNode(true); x.querySelectorAll(".ic, .hide, .send").forEach(function (s) { s.remove(); }); return x.textContent; }
  // the half-typed message in a message bar
  function barBack(b, field, ends) {
    var all = inl(field), ns = ends ? all.slice(0, -ends) : all;
    b.bar = field.classList.contains("typed") ? "typed" : "empty";
    // older typed bars kept the mic, where now the send button goes
    b.barMic = b.bar === "typed" && ends > 0 && is(all[all.length - 1], "span.ic.ic-mic, span.mic.ic.ic-mic");
    if (b.bar === "typed") {
      if (is(ns[ns.length - 1], "span.cursor")) { b.cursor = true; ns.pop(); }
      b.barText = textBack(ns);
    }
  }

  var READERS = {};
  // ---------- Grindr: reading it back ----------

  function grPicBack(sp, o, k) {
    // k: the names of the url, alt, description and landscape fields
    var x = kids(sp); if (!is(sp, "span.photo") || x.length !== 1) no(); x = x[0];
    if (is(x, "img")) { var cl = x.className; if (cl && cl !== "landscape") no(); o[k[0]] = x.getAttribute("src") || ""; o[k[1]] = x.getAttribute("alt") || ""; o[k[3]] = cl === "landscape"; }
    else if (is(x, "span.img-desc")) o[k[2]] = x.textContent.replace(/^\[|\]$/g, "");
    else no();
  }
  var GR_K = ["grImg", "grAlt", "grDesc", "grLand"];
  function grChatBack(el) {
    var b = newBlock("gr"); settings(b, el, "gr");
    var ks = kids(el), head = ks[0], av = null, cn = null, them = null;
    b.title = ""; b.sub = ""; b.online = false; b.grHead = is(head, "p.mob-header");
    if (b.grHead) {
      ks.shift();
      var hk = kids(head);
      if (!is(hk.shift(), "span.back")) no();
      if (is(hk[0], "span.avatar")) av = hk.shift();
      cn = hk.shift(); if (!is(cn, "span.chat-name")) no();
      b.online = cn.classList.contains("online");
      if (is(hk[0], "span.hide")) { hk.shift(); var ds = hk.shift(); if (!ds || ds.tagName !== "SPAN" || ds.attributes.length) no(); b.sub = ds.textContent; }
      if (!is(hk[0], "span.btns") || hk.length !== 1) no();
      them = cn.querySelector("span.name[class*=pfp-]") ? personIn(cn) : null;
    }
    ks.unshift(null); var body = ks[1]; if (!is(body, "div.mob-body")) no();
    b.bar = "none";
    if (is(ks[2], "p.footer")) {
      var f = ks[2].querySelector(":scope > .msgbar"); if (!f) no();
      if (ks[2].querySelector(":scope > .send")) { b.bar = "typed"; var gn = inl(f); if (is(gn[gn.length - 1], "span.cursor")) { b.cursor = true; gn.pop(); } b.barText = fbTextBack(gn); } else b.bar = "empty";
    }
    if (ks.length > (is(ks[2], "p.footer") ? 3 : 2)) no();
    var me = null, last = null;
    if (!them && cn) them = personByName(cn.textContent, false);
    if (!them) { var fi = body.querySelector(":scope > div.msg.in .hide em"); if (fi) them = personByName(fi.textContent.replace(/:$/, ""), false); }
    var themName = them ? nameOf(them) : cn ? cn.textContent : "";
    function who(name, out) {
      if (out) { if (!me) { me = ownerByName(name, them) || S.cast.filter(function (c) { return c !== them && nameOf(c) !== themName; })[0] || personByName(name, false); b.meLabel = nameOf(me) === name ? "" : name; } return me; }
      if (!them) them = personByName(name, false);
      return them;
    }
    kids(body).forEach(function (n) {
      if (is(n, "p.mob-sys.gr-tap")) {
        var tc = n.cloneNode(true), ti = tc.firstElementChild; if (!is(ti, "span.ic") || tc.firstChild !== ti) no(); ti.remove();
        if (tc.firstChild && tc.firstChild.nodeType === 3) tc.firstChild.nodeValue = tc.firstChild.nodeValue.replace(/^ /, "");
        b.msgs.push(newMsg("grtap", textBack(inl(tc)))); last = null; return;
      }
      if (is(n, "p.mob-sys")) { b.msgs.push(newMsg("sys", textBack(inl(n)))); last = null; return; }
      if (is(n, "p.time")) {
        if (!last) no(); var tn = inl(n), lk = tn.length > 1 ? tn.pop() : null;
        if (lk) { if (!is(lk, "span.gr-like")) no(); last.grLike = true; }
        last.time = tn.map(function (x) { return x.textContent; }).join("").trim(); return;
      }
      if (is(n, "p.video-desc")) { if (!last) no(); last.vDesc = n.textContent.replace(/^\[|\]$/g, ""); return; }
      if (!is(n, "div.msg")) no();
      var out = n.classList.contains("out"); if (!out && !n.classList.contains("in")) no();
      var mk = kids(n), m;
      if (n.classList.contains("gallery")) {
        if (!is(mk[0], "p.hide")) no();
        var em = mk[0].querySelector("em"); if (!em) no();
        m = newMsg(who(em.textContent.replace(/:$/, ""), out).id, "");
        var pp = mk[1]; if (!is(pp, "p.photos.one")) no();
        var pk = kids(pp)[0];
        if (is(pk, "span.photo")) { var ph = { url: "", alt: "", desc: "", land: false }; grPicBack(pk, ph, ["url", "alt", "desc", "land"]); m.photos.push(ph); if (pp.classList.contains("video")) m.vidMode = "still"; }
        else {
          dcVideoBack(pp, m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real"; m.grOldVid = !pp.classList.contains("video");
          if (!m.grOldVid && is(mk[2], "p.video-desc")) m.vDesc = words(mk.splice(2, 1)[0]).replace(/^\[|\]$/g, "");
        }
        m.grMap = n.classList.contains("gr-map");
        if (is(mk[2], "p.gr-once")) m.grOnce = true;
      } else {
        var k = 0, q = null;
        if (is(mk[0], "p.quote")) q = mk[k++];
        var ns = inl(mk[k]), name = labelOf(ns); if (!name) no();
        m = newMsg(who(name, out).id, fbTextBack(ns));
        if (q) {
          var qb = q.querySelector("b"), qm = qb && qb.textContent.match(/^Reply to "(.*)"$/); if (!qm) no();
          var qt = q.cloneNode(true); qt.querySelector("b").remove(); var br = qt.querySelector("br"); if (br) br.remove();
          var qs = qt.textContent, hit = b.msgs.filter(function (x) { return char(x.from) && quoteOf(x) === qs; }).pop();
          if (hit && (me && hit.from === me.id && qm[1] === (t(b.meLabel) || nameOf(me)) || char(hit.from) && !(me && hit.from === me.id) && nameOf(char(hit.from)) === qm[1])) m.replyTo = hit.id;
          else { m.grQWho = qm[1]; m.grQText = qs; }
        }
      }
      m.grTail = "";
      b.msgs.push(m); last = m;
      m.grTailWas = n.classList.contains("tail");
    });
    b.pov = me ? me.id : (S.cast.filter(function (c) { return c !== them; })[0] || personByName("Me", false)).id;
    if (them && av) looks(them, av);
    // the tail: only kept when it isn't where it would go anyway
    b.msgs.forEach(function (m, mi) { if (m.grTailWas === undefined) return; var was = m.grTailWas; delete m.grTailWas; if (grTail(b, mi) !== was) m.grTail = was ? "1" : "0"; });
    return b;
  }
  function grProfBack(el) {
    var b = newBlock("grprof"); settings(b, el, "gr", function (c) { return c === "gr-profile"; });
    var ks = kids(el), hd = ks[0], ph = ks[1], inf = ks[2];
    if (!is(hd, "p.mob-header") || !is(ph, "div.gr-photo") || !is(inf, "div.gr-info")) no();
    var hk = kids(hd); if (!is(hk[0], "span.ic.ic-close")) no();
    b.grTag = hk[1] ? hk[1].textContent.replace(/^★ /, "") : "";
    var pk = kids(ph); b.grPics = []; b.grPortrait = true;
    if (is(pk[0], "div.gr-carousel")) {
      // more than one photo: the first in a p, each next one in a summary, every details inside the one before
      var cw = ["", "", "two", "three", "four"].indexOf(pk[0].className.replace(/^gr-carousel /, "")), ck = kids(pk[0]);
      if (cw < 2 || !is(ck[0], "p.photo") || ck[0].className !== "photo") no();
      var fp = document.createElement("span"); fp.className = "photo"; fp.innerHTML = ck[0].innerHTML; grPicBack(fp, b, GR_K);
      var nx = ck[1]; if (ck.length !== 2) no();
      while (nx) {
        if (!is(nx, "details.gr-next") || nx.className !== "gr-next" || nx.hasAttribute("open")) no();
        var dk = kids(nx), sm = dk[0]; if (!is(sm, "summary") || kids(sm).length !== 1 || dk.length > 2) no();
        var x = {}; grPicBack(kids(sm)[0], x, GR_K); b.grPics.push(x); nx = dk[1];
      }
      if (b.grPics.length + 1 !== cw) no();
    } else {
      if (!is(pk[0], "p.photos.one") || kids(pk[0]).length !== 1 || !/^photos one( portrait)?$/.test(pk[0].className)) no();
      b.grPortrait = pk[0].classList.contains("portrait"); grPicBack(kids(pk[0])[0], b, GR_K);
    }
    b.grPills = [];
    if (pk[1]) { if (!is(pk[1], "p.gr-pills")) no(); kids(pk[1]).forEach(function (s) { var ic = s.querySelector(".ic"), x = s.cloneNode(true), xi = x.querySelector(".ic"); if (xi) xi.remove(); b.grPills.push({ icon: ic ? (ic.classList.contains("ic-gr-eye") ? "eye" : "flame") : "", text: x.textContent.replace(/^ /, "") }); }); }
    var ik = kids(inf), nm = ik.shift(); if (!is(nm, "p.chat-name")) no();
    var age = nm.querySelector(".gr-age"); b.grAge = age ? age.textContent : "";
    var nc = nm.cloneNode(true); if (nc.querySelector(".gr-age")) nc.querySelector(".gr-age").remove();
    var sl = slugIn(nm), c = sl ? personBySlug(sl) : personByName(nc.textContent.trim(), false); b.from = c.id; b.title = "";
    b.grOnline = ""; b.sub = "";
    if (ik[0] && (ik[0].querySelector(":scope > span.online") || ik[0].querySelector(":scope > span.ic-gr-arrow"))) {
      var ol = ik.shift(), on = ol.querySelector(":scope > span.online"); if (on) b.grOnline = on.textContent;
      if (ol.querySelector(":scope > span.ic-gr-arrow")) { var x2 = ol.cloneNode(true); x2.querySelectorAll("span").forEach(function (s) { s.remove(); }); b.sub = x2.textContent.replace(/^ /, ""); }
    }
    b.grLines = ik.map(function (p) { return p.textContent; }).join("\n");
    b.grFoot = is(ks[3], "p.footer");
    if (b.grFoot) {
      var f = ks[3]; b.grMinus = !!f.querySelector(":scope > .gr-minus"); b.grTapBtn = !!f.querySelector(":scope > .ic-gr-flame"); b.grChatBtn = !!f.querySelector(":scope > .ic-gr-chat");
      var mb = f.querySelector(":scope > .msgbar"); b.barText = ""; b.grBarPh = "";
      if (mb && mb.classList.contains("typed")) { var gc = mb.querySelector(":scope > span.cursor"); if (gc) { b.cursor = true; gc.remove(); } b.barText = mb.textContent; } else if (mb && mb.textContent !== "Say something...") b.grBarPh = mb.textContent;
    }
    return b;
  }
  function grGridBack(el) {
    var b = newBlock("grgrid"); settings(b, el, "gr", function (c) { return c === "gr-grid"; });
    var ks = kids(el), k = 0, hd = ks[k++]; if (!is(hd, "p.mob-header")) no();
    var av = hd.querySelector(":scope > span.avatar");
    if (av) { var hs = slugIn(av), same = S.cast.filter(function (c) { return canon(circle("avatar", c, null)) === canon(av.outerHTML); })[0]; var me = hs ? personBySlug(hs) : same || personByName(words(av) || "Me", false); if (!hs && !same) looks(me, av); b.pov = me.id; } else b.pov = "";
    var vw = hd.querySelector(":scope > span.gr-views"); if (vw) { vw = vw.cloneNode(true); vw.querySelectorAll(".ic").forEach(function (x) { x.remove(); }); } b.grViews = vw ? vw.textContent : "";
    b.grFilterBar = is(ks[k], "p.gr-filters");
    b.grFilters = b.grFilterBar ? kids(ks[k++]).filter(function (s) { return !s.classList.contains("ic"); }).map(function (s) { return s.textContent + (s.classList.contains("on") ? " (on)" : ""); }).join("\n") : "";
    var bd = ks[k++]; if (!is(bd, "div.mob-body")) no();
    b.grRowTitle = ""; b.grRowSub = "";
    kids(bd).forEach(function (n) {
      if (is(n, "p.gr-row-title")) { var sp = n.querySelector(":scope > span"), x = n.cloneNode(true); if (sp) { b.grRowSub = sp.textContent; x.querySelector(":scope > span").remove(); } b.grRowTitle = x.textContent.trim(); return; }
      var row = is(n, "div.gr-foryou") ? "foryou" : is(n, "div.gr-tiles") ? "" : no();
      kids(n).forEach(function (p) {
        if (!is(p, "p.gr-tile")) no();
        var m = newMsg("", ""), pk = kids(p); m.grRow = row;
        grPicBack(pk[0], m, GR_K);
        if (!is(pk[1], "span.gr-name")) no(); m.grName = pk[1].textContent;
        m.grCount = is(pk[2], "span.gr-count") ? pk[2].textContent : "";
        m.grOnline = p.classList.contains("online"); m.grFav = p.classList.contains("fav"); m.grNew = p.classList.contains("new");
        b.msgs.push(m);
      });
    });
    b.grBoost = is(ks[k], "p.gr-boost"); if (b.grBoost) k++;
    b.grNav = is(ks[k], "p.nav"); b.grTab = "";
    if (b.grNav) kids(ks[k++]).forEach(function (s, j) { if (s.classList.contains("on")) b.grTab = String(j); });
    if (ks[k]) no();
    return b;
  }
  READERS.gr = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    if (el.classList.contains("gr-profile")) return grProfBack(el);
    if (el.classList.contains("gr-grid")) return grGridBack(el);
    return grChatBack(el);
  };

  // ---------- Reddit: reading it back ----------

  function rdVotesBack(el, o) {
    o.rdClick = is(el, "div.tog");
    if (o.rdClick) {
      var ks = kids(el), up = ks[0], dn = ks[1], ct = ks[2];
      if (!is(up, "details.rd-up") || !is(dn, "details.rd-down") || !is(ct, "p.count") || ks.length !== 3) no();
      // (the downvoted number is "minus"; older HTML called it rd-minus, and keeps that)
      if (ct.querySelector(":scope > span.rd-minus")) o.rdMinusOld = true;
      var x = ["off", "plus", o.rdMinusOld ? "rd-minus" : "minus"].map(function (k) { var sp = ct.querySelector(":scope > span." + k); if (!sp) no(); return sp.textContent; });
      o.rdVoted = up.hasAttribute("open") ? "upvoted" : dn.hasAttribute("open") ? "downvoted" : "";
      o.rdN = o.rdVoted === "upvoted" ? x[1] : o.rdVoted === "downvoted" ? x[2] : x[0];
      // only the numbers that aren't what they'd be anyway are kept
      o.rdOff = ""; o.rdPlus = ""; o.rdMinus = "";
      var want = rdNums(o); if (want[0] !== x[0]) o.rdOff = x[0];
      want = rdNums(o); if (want[1] !== x[1]) o.rdPlus = x[1]; if (want[2] !== x[2]) o.rdMinus = x[2];
    } else {
      var cl = el.className.split(/\s+/);
      o.rdVoted = cl.indexOf("upvoted") >= 0 ? "upvoted" : cl.indexOf("downvoted") >= 0 ? "downvoted" : "";
      var cn = el.querySelector(".count"); if (!cn) no(); o.rdN = cn.textContent;
    }
  }
  // who posted: "u/name · 4h", with a profile's handle span or a typed name
  // is the hidden dash there after the bold subreddit name?
  // the parts that show (not the hidden words)
  function rdShown(x) { return !is(x, "span.hide"); }
  // older HTML, from before the hidden words for reading with the style off
  function rdOldHTML(el) {
    if (el.querySelector(".rd-sub > b + .rd-here, p.count > span.off + span.plus, span.count + span.ic-rd-down, p.stat.comments > span.count:last-child, span.ic-rd-crosspost:last-child, p.stat.share > span.ic-share:last-child, p.award > span.ic-rd-award:last-child, div.comment > p.top > span.avatar + span.who, span.who + span.tag, span.photo + span.card-title, span.photo > img + span.more, span.photo > span.img-desc + span.more, span.more:not(:has(> span.hide))")) return true;
    var fl = el.querySelector("p.rd-flair"); if (fl && !is(fl.firstElementChild, "span.hide")) return true;
    var sd = el.querySelector(".rd-join.typed > span.send"); return !!sd && !is(sd.previousElementSibling, "span.hide");
  }
  function rdDashed(bold) { var n = bold.nextElementSibling; return !!n && n.matches("span.hide") && n.textContent === " - "; }
  function rdWhenBack(det, m) {
    var det0 = det; det = det.cloneNode(true); m.rdUF = "none"; rdUFlairBack(det.querySelector(":scope > span.flair, :scope > span.label"), m, det0);
    var sl = slugIn(det), parts = det.textContent.split(" · ");
    if (/^u\//.test(parts[0])) {
      var name = parts.shift().slice(2);
      var c = sl ? personBySlug(sl) : personByName(name, false);
      if (sl) learn(c, "rd", "handle", name);
      m.from = c.id;
    } else m.from = "";
    m.time = parts.join(" · ");
  }
  function rdPicBack(x) {
    if (is(x, "img")) { var cl = x.className; if (cl && cl !== "landscape") no(); return { url: x.getAttribute("src") || "", alt: x.getAttribute("alt") || "", desc: "", land: cl === "landscape" }; }
    if (is(x, "span.img-desc")) return { url: "", alt: "", desc: x.textContent.replace(/^\[|\]$/g, ""), land: false };
    return no();
  }
  function rdPostBack(el, b, where) {
    var ks = kids(el), m = newMsg("", "", "");
    m.cms = []; m.rdNoTop = true; m.rdNoStats = true;
    if (is(ks[0], "p.top")) {
      var tk = kids(ks.shift()); m.rdNoTop = false;
      if (is(tk[0], "span.avatar")) {
        var av = tk.shift(), who = tk.shift(), wb = who && who.querySelector(":scope > b"), det = who && who.querySelector(":scope > span.detail");
        if (!wb || !det) no();
        var sub = wb.textContent.replace(/^r\//, ""), col = (av.className.match(/colour(\d+)/) || [])[1] || "", ini = av.textContent;
        if (where === "feed") {
          m.rdHome = true; m.rdSpace = Array.prototype.some.call(who.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue === " "; });
          m.rdPSub = sub === t(b.rdSub) ? "" : sub; m.rdPSubCol = col === t(b.rdSubCol) ? "" : col; m.rdPSubIni = ini === (t(m.rdPSub) ? sub.charAt(0).toUpperCase() : t(b.rdSubIni) || sub.charAt(0).toUpperCase()) ? "" : ini;
          var dp = det.textContent.split(" · "); m.time = dp[0] || ""; if (dp[1]) m.views = dp[1].replace(/ views?$/, "");
          if (is(tk[0], "span.rd-btn")) { tk.shift(); m.rdJoinBtn = true; }
        } else {
          if (b.rdSub === undefined || b.rdSub === "") { b.rdSub = sub; b.rdSubCol = col; b.rdSubIni = ini === sub.charAt(0).toUpperCase() ? "" : ini; }
          rdWhenBack(det, m);
          m.rdNoDash = !rdDashed(wb);
        }
      } else { var w2 = tk.shift(), d2 = w2 && w2.querySelector(":scope > span.detail"); if (!d2) no(); rdWhenBack(d2, m); }
    }
    if (is(ks[0], "p.rd-title")) m.rdTitle = ks.shift().textContent;
    if (is(ks[0], "p.rd-flair")) m.rdFlair = typedWords(ks.shift());
    if (is(ks[0], "div.text")) m.text = paraJoin(kids(ks.shift()).map(function (p) { return isSpacer(p) ? GAP : is(p, "p") ? fbTextBack(inl(p)) : no(); }));
    if (is(ks[0], "p.photos.video")) {
      var vp = ks.shift(); m.fbPortrait = vp.classList.contains("portrait");
      var vk = kids(vp)[0];
      if (is(vk, "span.photo")) { m.vidMode = "still"; m.photos.push(rdPicBack(kids(vk)[0])); }
      else { dcVideoBack(vp, m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real"; }
      if (is(ks[0], "p.video-desc")) m.vDesc = ks.shift().textContent.replace(/^\[|\]$/g, "");
    } else if (is(ks[0], "div.carousel")) {
      m.fbCarousel = true;
      kids(ks.shift()).forEach(function (cd) { var ck = kids(cd).filter(rdShown), ph = rdPicBack(kids(ck[0])[0]); ph.title = ck[1] ? ck[1].textContent : ""; m.photos.push(ph); });
    } else if (is(ks[0], "p.photos")) {
      var pc = ks.shift(); m.fbTall = pc.classList.contains("tall");
      kids(pc).forEach(function (sp) { var sk = kids(sp).filter(rdShown); if (is(sk[1], "span.more")) m.fbMore = typedWords(sk.pop()); m.photos.push(rdPicBack(sk[0])); });
    }
    if (is(ks[0], "div.link-card")) {
      var lk = kids(ks.shift()); m.fbLink = true; m.fbLVid = "";
      lk.forEach(function (x) {
        if (is(x, "p.link-img")) {
          var xi = kids(x)[0];
          if (is(xi, "iframe") || is(xi, "video")) { dcVideoBack(x, m, "fbLVideo", "fbLVTitle"); m.fbLVid = "real"; }
          else { if (x.classList.contains("video")) m.fbLVid = "still"; var lp = rdPicBack(xi); m.fbLImg = lp.url; m.fbLAlt = lp.alt; m.fbLImgDesc = lp.desc; }
        } else if (is(x, "p.link-url") || is(x, "p.link-title")) {
          var la = x.querySelector(":scope > a"); if (la) { m.fbLHref = la.getAttribute("href") || ""; if (is(x, "p.link-url") && x.nextElementSibling) m.fbLHrefUrl = true; }
          if (is(x, "p.link-url")) m.fbLUrl = x.textContent; else m.fbLTitle = x.textContent;
        } else if (is(x, "p.link-desc")) m.fbLDesc = x.textContent;
        else no();
      });
      if (m.fbLHref && !t(m.fbLTitle)) m.fbLHrefUrl = false;
    }
    if (is(ks[0], "div.stats")) {
      var st = kids(ks.shift()); m.rdNoStats = false;
      rdVotesBack(st[0], m);
      var cc = st[1] && st[1].querySelector(".count"); m.rdC = cc ? cc.textContent : "";
      m.rdAward = is(st[2], "p.stat.award");
    }
    if (ks.length) no();
    return m;
  }
  function rdCommentBack(el) {
    var ks = kids(el), cm = newFbComment(); cm.deleted = el.classList.contains("deleted");
    var tk = kids(ks[0]).filter(rdShown), av = tk[0], who = tk[1];
    if (!is(av, "span.avatar") || !is(who, "span.who")) no();
    if (!cm.deleted) {
      var sl = slugIn(who) || slugIn(av), c = sl ? personBySlug(sl) : personByName(words(who), false);
      if (!sl) looks(c, av); else learn(c, "rd", "handle", words(who).replace(/^u\//, ""));
      cm.from = c.id;
    }
    var tg = el.querySelector(":scope > p.top > span.tag"); if (tg) cm.rdTag = tg.classList.contains("mod") ? "mod" : "op";
    var ufl = el.querySelector(":scope > p.top > span.flair, :scope > p.top > span.label"); cm.rdUF = "none"; if (ufl) rdUFlairBack(ufl.cloneNode(true), cm, el);
    var dt = el.querySelector(":scope > p.top > span.detail"); cm.time = dt ? dt.textContent : "";
    cm.text = paraJoin(kids(ks[1]).map(function (p) { return isSpacer(p) ? GAP : fbTextBack(inl(p)); }));
    var bk = kids(ks[2]);
    cm.noAward = !bk.some(function (x) { return is(x, "p.award"); });
    rdVotesBack(bk[bk.length - 1], cm);
    ks.slice(3).forEach(function (k) { if (is(k, "div.comment")) cm.replies.push(rdCommentBack(k)); else no(); });
    return cm;
  }
  READERS.rd = function (els) {
    var el = els[0], b, sc;
    if (el.classList.contains("rd-feed")) {
      if (els.length !== 1) no();
      b = newBlock("rdfeed"); b.rdOld = rdOldHTML(el); settings(b, el, "rd", function (c) { var fwm = c.match(/^flair-([a-z0-9-]+)$/); if (fwm) return (b.rdFlairSub = fwm[1]); var bc = c.match(/^bar-(white|colour(\d+))$/); if (bc) return (b.rdBar = b.rdBarWas = bc[2] || "white"); if (c === "pale-bar") return (b.rdPale = true); return c === "app" || c === "rd-feed"; });
      rdBannerBack(b, el.querySelector(":scope > p.header"));
      sc = el.querySelector(":scope > div.app-screen"); if (!sc) no();
      var ab = sc.querySelector(":scope > div.rd-about");
      b.rdAbout = !!ab;
      if (ab) {
        var at = kids(kids(ab)[0]), aw = at[1], ad = aw.querySelector(".detail");
        b.rdSub = aw.querySelector("b").textContent.replace(/^r\//, ""); b.rdSubCol = (at[0].className.match(/colour(\d+)/) || [])[1] || "";
        b.rdSubIni = at[0].textContent === b.rdSub.charAt(0).toUpperCase() ? "" : at[0].textContent;
        b.rdNoDash = !!ad && !rdDashed(aw.querySelector("b"));
        if (ad) { var mt = ad.cloneNode(true), on = mt.querySelector(".rd-online"); if (on) { b.rdOnline = on.textContent.replace(/ online$/, ""); on.remove(); } b.rdMembers = mt.textContent.replace(/ members?( · )?$/, "").replace(/ · $/, ""); }
        b.rdBtn = at[2] ? (at[2].classList.contains("joined") ? "joined" : "join") : "";
        var ds = ab.querySelector(".rd-desc"); b.rdDesc = ds ? ds.textContent : "";
      }
      var so = sc.querySelector(":scope > p.sort .word"); b.rdSort = so ? so.textContent : "";
      kids(sc).forEach(function (p) { if (is(p, "div.post")) b.msgs.push(rdPostBack(p, b, "feed")); });
      return b;
    }
    if (el.classList.contains("app")) {
      if (els.length !== 1) no();
      b = newBlock("rdthread"); b.rdOld = rdOldHTML(el); b.rdSub = ""; settings(b, el, "rd", function (c) { var fwm = c.match(/^flair-([a-z0-9-]+)$/); if (fwm) return (b.rdFlairSub = fwm[1]); var bc = c.match(/^bar-(white|colour(\d+))$/); if (bc) return (b.rdBar = b.rdBarWas = bc[2] || "white"); if (c === "pale-bar") return (b.rdPale = true); return c === "app"; });
      var hd = el.querySelector(":scope > p.header"), sb = hd && hd.querySelector(".rd-sub"); if (!sb) no();
      b.rdSub = sb.querySelector("b").textContent.replace(/^r\//, ""); var hr = sb.querySelector(".rd-here"); b.rdHere = hr ? hr.textContent : "";
      rdBannerBack(b, hd);
      var hav = hd.querySelector(":scope > span.avatar");
      if (hav) { var hs = slugIn(hav), same = S.cast.filter(function (c) { return canon(circle("avatar", c, null)) === canon(hav.outerHTML); })[0]; var me = hs ? personBySlug(hs) : same || personByName(words(hav) || "Me", false); if (!hs && !same) looks(me, hav); b.pov = me.id; } else b.pov = "";
      sc = el.querySelector(":scope > div.app-screen"); if (!sc) no();
      var sk = kids(sc), post = sk[0]; if (!is(post, "div.post")) no();
      var keepSub = b.rdSub; b.rdSub = ""; var pm = rdPostBack(post, b, "thread");
      if (b.rdSub && b.rdSub !== keepSub) no(); b.rdSub = keepSub;
      if (is(sk[1], "div.comment-list")) kids(sk[1]).forEach(function (c) { pm.cms.push(rdCommentBack(c)); });
      b.msgs.push(pm);
      b.rdJump = !!el.querySelector(":scope > p.rd-jump"); b.rdJoin = !!el.querySelector(":scope > p.footer");
      var rj = el.querySelector(":scope > p.footer > span.rd-join.typed"); if (rj) { var on = rj.querySelector(":scope > span.rd-on"); if (on) { if (on.textContent !== "Commenting on " + t(pm.rdTitle)) no(); b.rdOn = true; on.remove(); } b.rdTyped = typedWords(rj); }
      return b;
    }
    b = newBlock("rdone"); b.rdSub = ""; b.rdOld = els.some(rdOldHTML);
    settings(b, el, "rd", function (c) { var fwm = c.match(/^flair-([a-z0-9-]+)$/); if (fwm) return (b.rdFlairSub = fwm[1]); return c === "post"; });
    els.forEach(function (e) {
      var keep = { theme: b.theme, scroll: b.scroll, fw: b.rdFlairSub }; settings(b, e, "rd", function (c) { var fwm = c.match(/^flair-([a-z0-9-]+)$/); if (fwm) return (b.rdFlairSub = fwm[1]); return c === "post"; });
      if (b.theme !== keep.theme || b.scroll !== keep.scroll || (b.rdFlairSub || "") !== (keep.fw || "")) no();
      var k = kids(e); if (k.length !== 1) no();
      if (e.classList.contains("post")) { if (!is(k[0], "div.post")) no(); b.msgs.push(rdPostBack(k[0], b, "one")); }
      else if (is(k[0], "div.comment")) { var cm = newMsg("", "", ""); cm.rdCm = "1"; cm.cms = [rdCommentBack(k[0])]; cm.from = cm.cms[0].from; b.msgs.push(cm); }
      else no();
    });
    return b;
  };

  READERS.imsg = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("imsg"); b.bg = ""; settings(b, el, "imsg", function (c) { return bgBack(b, c); });
    var ks = kids(el), k = 0;
    if (is(ks[k], "p.chat-wall")) { var iw = ks[k++].querySelector("img"); if (!iw) no(); b.bg = "custom"; b.wall = iw.getAttribute("src"); }
    if (!is(ks[k], "p.mob-header")) no();
    headBack(b, ks[k++], true);
    var body = ks[k++]; if (!is(body, "div.mob-body")) no();
    b.bar = "none";
    if (is(ks[k], "p.footer")) { var f = ks[k++].querySelector(".msgbar"); if (!f) no(); barBack(b, f, 2); }
    if (ks[k]) no();
    var who = null, whoAs = "", m = null, pend = null, callers = [], mine = [], whoJust = false, labelsSeen = false;
    // a reply: the "replied" line (if there is one) and the quote wait for the message they belong to
    function answer(x) {
      if (!pend) return;
      if (!pend.quote) no();
      var mine = x.from === b.pov, q = b.msgs.slice().reverse().filter(function (y) { return char(y.from) && y !== x && (y.from === b.pov ? "out" : "in") === pend.quote.side && imsgQuoteKey(y) === pend.quote.text; })[0];
      // a quote of nothing in the chat: a message from before it starts (who sent it is found at the end, from its side)
      if (!q && /^pic:/.test(pend.quote.text)) no();
      if (q) x.replyTo = q.id; else { x.replyTo = "ext"; x.qText = pend.quote.text; x.qSide = pend.quote.side; x.qName = pend.quote.name; }
      if (!pend.quote.name) x.qOld = true;
      if (pend.line == null) x.noReplyLine = true;
      if (!pend.thread) x.noThread = true; else if (pend.thread !== pend.quote.side) no();
      if (pend.thOld) x.thOld = true;
      else { if (pend.side !== (mine ? "out" : "in")) no(); if (pend.line !== (mine ? "You replied" : nameOf(char(x.from)) + " replied")) x.replyLine = pend.line; }
      pend = null;
    }
    // a reply in an "imsg-thread" (the curved line from its quote): its parts are read as they are, after a note of it (older work called it "thread", and keeps it)
    var parts = [];
    kids(body).forEach(function (p) { var th = is(p, "div.imsg-thread"), old = !th && is(p, "div.thread"); if (th || old) { parts.push({ thread: p.classList.contains("out") ? "out" : "in", old: old }); parts = parts.concat(kids(p)); } else parts.push(p); });
    parts.forEach(function (p) {
      if (p.thread) { if (!pend || !pend.quote || pend.thread) no(); pend.thread = p.thread; pend.thOld = p.old; return; }
      if (is(p, "p.reply")) { if (pend) no(); pend = { line: p.textContent, side: p.classList.contains("out") ? "out" : "in", whoOld: whoJust }; whoJust = false; return; }
      if (is(p, "p.quote")) { if (pend && pend.quote) no(); pend = pend || { line: null }; var qph = p.querySelector(":scope > span.photo"), qi = qph && qph.querySelector(":scope > img"), qd = qph && qph.querySelector(":scope > span.img-desc");
        pend.quote = { side: p.classList.contains("out") ? "out" : "in", name: replyHideBack(p), text: qi || qd ? "pic:" + (qi ? qi.getAttribute("src") : qd.textContent) + (p.classList.contains("video") ? ":v" : "") : noHide(p).textContent }; return; }
      if (is(p, "div.link-card")) {
        var lc = chatLinkBack(p), lout = p.classList.contains("out"); if (!lout && !p.classList.contains("in")) no();
        if (!lc.name) { if (!m || !char(m.from) || hasLink(m) || !m.text || (m.from === b.pov) !== lout || pend) no(); m.link = lc.link; return; }
        var lf = lout ? owner(b, lc.name) : personByName(lc.name, true);
        b.msgs.push(m = newMsg(lf.id, "")); m.link = lc.link; answer(m); who = null; return;
      }
      if (pend && !is(p, "p.msg, div.msg")) no();
      // tapbacks: reacts lines first, then the message (in its own p, or the pictures)
      var taps = [];
      if (is(p, "div.msg")) {
        var dk = kids(p), tp = p.cloneNode(false);
        while (is(dk[0], "p.reacts")) {
          var tap = dk.shift(), h = tap.querySelector(".hide"), r = h && h.textContent.match(/^\[(.+) reacted $/); if (!r) no();
          taps.push({ by: (tap.classList.contains("me") ? char(b.pov) || owner(b, r[1]) : personByName(r[1], true)).id, emoji: tap.textContent.replace(h.textContent, "").replace(/\]$/, "") });
        }
        if (dk.length === 1 && is(dk[0], "div.call")) {
          var cout = p.classList.contains("out"); if (p.classList.length !== 2 || !cout && !p.classList.contains("in") || pend) no();
          var cm = newMsg("", ""); cm.reacts = taps; callBack(dk[0], cm, "imsg");
          var nf = cm.callFrom; delete cm.callFrom;
          var cf = cout ? char(b.pov) || (nf ? owner(b, nf) : null) : who || (nf ? personByName(nf, true) : null); // the caller with no name line is found at the end
          cm.from = cf ? cf.id : ""; if (!cf) (cout ? mine : callers).push(cm);
          b.msgs.push(m = cm); return;
        }
        if (!taps.length && !p.classList.contains("gallery")) no();
        if (!p.classList.contains("gallery")) { if (dk.length !== 1 || !is(dk[0], "p:not([class])")) no(); tp = p.ownerDocument.createElement("p"); tp.className = p.className; dk = inl(dk[0]); }
        dk.forEach(function (x) { tp.appendChild(x.cloneNode(true)); });
        p = tp;
      }
      var gal = is(p, "div.msg.gallery") ? galleryBack(p, "imsg") : null;
      if (!gal && !is(p, "p")) no();
      var cl = p.classList, ns = gal ? gal.rest : inl(p);
      if (cl.contains("mob-sys")) { b.msgs.push(m = newMsg("sys", textBack(ns))); who = null; return; }
      if (cl.contains("who")) { who = personIn(p); whoAs = asIn(p, who); b.group = true; whoJust = true; return; }
      if (cl.contains("edited") || cl.contains("imsg-edited-in")) { if (!m) no(); m.edited = true; return; }
      if (cl.contains("status")) { if (!m) no(); m.status = p.textContent; return; }
      if (!cl.contains("msg")) no();
      var out = cl.contains("out"); if (!out && !cl.contains("in")) no();
      if (cl.contains("typing-indicator")) {
        var em = p.querySelector(".hide em");
        var by = out ? owner(b, em ? em.textContent : "") : em ? personByName(em.textContent, true) : who;
        if (!by) no();
        m = newMsg("typing", ""); m.by = by.id; b.msgs.push(m); who = null; m.anim = p.classList.contains("animated"); if (m.anim) m.animCol = animColBack(p); return;
      }
      var name = gal ? gal.name : labelOf(ns), an = name && altByName(name);
      // a group reply with no name line: who it's from is in its "Ilya replied" line
      var rw = !name && !out && pend && pend.side === "in" && !pend.whoOld && pend.line != null && (pend.line.match(/^(.+) replied$/) || [])[1];
      if (rw && (b.group || who || !labelsSeen) && (!who || nameOf(who) !== rw)) { who = personByName(rw, true); whoAs = ""; b.group = true; }
      var from = an ? an.c : out ? owner(b, name) : name ? personByName(name, true) : who;
      if (!from) no();
      var wasWhoOld = pend && pend.whoOld;
      m = newMsg(from.id, ""); if (wasWhoOld) m.whoOld = true;
      whoJust = false; if (name) labelsSeen = true;
      if (an) m.as = an.as; else if (!name && !out && whoAs) m.as = whoAs;
      m.reacts = taps;
      if (gal) { if (ns.length) no(); galleryInto(m, gal); }
      else if (cl.contains("voice")) m.voice = voiceBack(ns);
      else { m.text = textBack(ns); m.sms = cl.contains("sms"); }
      b.msgs.push(m); answer(m);
    });
    b.msgs.forEach(function (x) { if (!x.qSide) return; var w = x.qName ? (x.qSide === "out" ? owner(b, x.qName) : personByName(x.qName, true)) : x.qSide === "out" ? char(b.pov) : others(b)[0] || S.cast.filter(function (c) { return c.id !== b.pov; })[0]; if (!w) no(); x.qWho = w.id; delete x.qSide; delete x.qName; });
    mine.forEach(function (x) { x.from = (char(b.pov) || no()).id; });
    if (callers.length) {
      var co = others(b), hn = ks[0].querySelector(".name[class*=pfp-]"), hs = hn && hn.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/);
      var cw = co.length === 1 ? co[0] : co.length || b.group ? no() : b.title ? personByName(b.title, true) : hs ? personBySlug(hs[1]) : no();
      callers.forEach(function (x) { x.from = cw.id; });
    }
    // the picture above the name: a one-off's colour and initials come from it
    if (b.headAvs) { b.group = true; b.gpTwo = true; facesBack(b, b.headAvs); delete b.headAvs; b.headPic = true; } // two members' pictures
    if (b.headAv && b.group) { b.gpHead = true; gpBack(b, b.headAv); b.headPic = true; } // a group's own picture
    else if (b.headAv) { var ho = others(b); if (ho.length && !b.group) looks(ho[0], b.headAv); if (b.headAv.className === "avatar" && !b.headAv.querySelector("*")) b.headGrey = true; }
    delete b.headAv;
    return b;
  };

  // the two pictures at the top of a group, back into who they are (left on automatic if that's who it would pick anyway)
  function facesBack(b, pics) {
    b.faces = pics.map(function (p) { return byCircle(p).id; });
    var auto = igdmFaces(Object.assign({}, b, { faces: [] })).map(function (c) { return c.id; });
    if (auto.join() === b.faces.join()) b.faces = [];
  }
  // a one-off's colour and picture, from a round picture or a coloured name (only for someone new to the cast)
  var fresh = [], looked = []; // looked: the fresh ones whose picture or initials have been seen
  function looks(c, el) {
    if (!c || isProfile(c) || fresh.indexOf(c.id) < 0 || !el) return;
    var col = el.className.match(/(?:^|\s)colour(\d+)/); if (col) c.colour = col[1];
    if (!is(el, ".avatar, .face, .voted, .tw-me, [class*=-pfp]")) return;
    var img = el.querySelector("img");
    if (img) { c.picColour = !!col; c.pic = img.getAttribute("src"); c.alt = img.getAttribute("alt") || ""; c.land = img.classList.contains("landscape"); if (c.alt === "Profile picture of " + nameOf(c)) c.alt = ""; return; }
    var txt = words(el);
    c.showInitials = !!txt;
    if (txt) c.initials = txt === initials(Object.assign({}, c, { initials: "" })) ? "" : txt;
  }
  function freshChar(name) { var c = newChar(name); c.open = false; S.cast.push(c); fresh.push(c.id); return c; }
  // a one-off already in the cast, reused by name (on the second try at a chat, only one made while reading it)
  function reusable(x) { return x.kind === "oneoff" && (!ownLooks || fresh.indexOf(x.id) >= 0); }
  // a WhatsApp group name: a profile, or typed (with "~ " and a phone number for someone not saved)
  // waWho.u says if the name line was an unsaved one ("~" and a number)
  function waWho(p) {
    if (p.querySelector("span.name[class*=pfp-]")) { waWho.u = p.classList.contains("unsaved"); return personIn(p); }
    var c = p.cloneNode(true), num = c.querySelector(".wa-no");
    c.querySelectorAll(".hide, .wa-no").forEach(function (x) { x.remove(); });
    waWho.u = !!num || /^~ /.test(words(c));
    var name = words(c).replace(/^~ /, ""), who = S.cast.filter(function (x) { return reusable(x) && nameOf(x) === name; })[0] || freshChar(name);
    if (num && fresh.indexOf(who.id) >= 0) who.num = words(num);
    looks(who, p);
    return who;
  }
  READERS.wa = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("wa");
    b.bg = "";
    settings(b, el, "wa", function (c) { return bgBack(b, c); });
    var ks = kids(el), k = 0;
    if (is(ks[k], "p.chat-wall")) { var w = ks[k++].querySelector("img"); if (!w) no(); b.bg = "custom"; b.wall = w.getAttribute("src"); }
    var bar = null;
    if (is(ks[k], "p.mob-header") && ks[k].querySelector(":scope > span.chat-name")) {
      bar = ks[k++]; b.header = "bar"; b.headPic = !!bar.querySelector(":scope > span.avatar");
      var hk = kids(bar), tt = bar.querySelector(":scope > span.chat-name"), hi = hk.indexOf(tt);
      b.headNo = bar.classList.contains("unsaved");
      var hno = b.headNo ? tt.querySelector("span.wa-no") : null; if (b.headNo && !hno) no();
      b.title = tt.querySelector("span.name") || hno ? "" : tt.textContent;
      b.sub = is(hk[hi + 1], "span.hide") && is(hk[hi + 2], "span:not([class])") ? hk[hi + 2].textContent : "";
      // a profile in the header (its name, picture or number) says who a one-to-one chat is with, for a first message with no name on it
      var hsl = bar.querySelector(":scope > span.chat-name [class*=pfp-], :scope > span.avatar [class*=pfp-]");
      if (hsl) hsl = personBySlug(hsl.className.match(/pfp-([a-z0-9-]+)/)[1]);
    } else if (is(ks[k], "p.mob-header")) {
      var sh = ks[k++]; b.header = "simple"; headBack(b, sh);
      if (sh.classList.contains("unsaved")) {
        b.headNo = true; hno = sh.querySelector(":scope > span.wa-no"); if (!hno) no(); b.title = "";
        hsl = hno.className.match(/pfp-([a-z0-9-]+)/); hsl = hsl ? personBySlug(hsl[1]) : null;
      }
    }
    else b.header = "none";
    var body = ks[k++]; if (!is(body, "div.mob-body")) no();
    // unsaved one-off, one to one: their name is only in the messages' hidden labels
    var hname = "", hem = b.headNo && !hsl ? body.querySelector(".msg.in .hide em") : null;
    if (hem) hname = hem.textContent.replace(/:$/, "").replace(/^~ /, "");
    b.bar = "none";
    // typed on the msgbar, or (older fics) on the wa-placeholder
    if (is(ks[k], "p.footer")) { var ph = ks[k].querySelector(".wa-placeholder"), wb = ks[k++].querySelector(".msgbar"); if (!ph) no(); b.bar = ph.classList.contains("typed") || wb && wb.classList.contains("typed") ? "typed" : "empty";
      if (b.bar === "typed") { var pn = inl(ph); if (is(pn[pn.length - 1], "span.cursor")) { b.cursor = true; pn.pop(); } b.barText = textBack(pn); } }
    if (ks[k]) no();
    var m = null, lastIn = null, rowless = false, runWho = "", runU = false;
    // the phone's owner, from the first of their messages with a name, for any before it with none (like a call)
    var firstOut = body.querySelector(".msg.out .hide em");
    if (firstOut && !char(b.pov)) owner(b, firstOut.textContent.replace(/:$/, ""));
    kids(body).forEach(function (n) {
      if (is(n, "p.mob-sys")) { b.msgs.push(m = newMsg("sys", textBack(inl(n)))); return; }
      if (is(n, "p.reacts")) {
        if (!m) no();
        var r = n.cloneNode(true), cnt = r.querySelector(".count");
        r.querySelectorAll(".hide, .count").forEach(function (x) { x.remove(); });
        m.waReacts = r.textContent.trim(); m.waCount = cnt ? cnt.textContent : ""; return;
      }
      var rowPfp = null;
      if (is(n, "div.row")) {
        var rk = kids(n); b.group = true;
        if (is(rk[0], "p.avatar")) rowPfp = rk.shift();
        if (rk.length !== 1) no();
        n = rk[0];
        if (is(n, "p.msg.typing-indicator")) {
          var rem = n.querySelector("span.hide em"); if (!rem || n.classList.contains("out")) no();
          var rby = personByName(rem.textContent.replace(/^~ /, ""), true); if (!rby) no(); looks(rby, rowPfp);
          b.msgs.push(m = newMsg("typing", "")); m.by = rby.id; m._u = /^~ /.test(rem.textContent); m.anim = n.classList.contains("animated"); if (m.anim) m.animCol = animColBack(n); return;
        }
      } else if (is(n, "div.msg.in") && (n.querySelector("p.who") || b.group)) rowless = true;
      else if (is(n, "p.msg.typing-indicator")) {
        var tem = n.querySelector("span.hide em"), tout = n.classList.contains("out"); if (!tem) no();
        var tby = tout ? owner(b, tem.textContent) : personByName(tem.textContent.replace(/^~ /, ""), true); if (!tby) no();
        b.msgs.push(m = newMsg("typing", "")); m.by = tby.id; if (!tout) m._u = /^~ /.test(tem.textContent); m.anim = n.classList.contains("animated"); if (m.anim) m.animCol = animColBack(n); return;
      }
      if (!is(n, "div.msg")) no();
      var out = n.classList.contains("out"); if (!out && !n.classList.contains("in")) no();
      var tailCls = n.classList.contains("tail"), ns = kids(n), who = null, name = "";
      if (is(ns[0], "p.who")) { who = waWho(ns.shift()); b.group = true; looks(who, rowPfp); runWho = who.id; runU = waWho.u; }
      if (n.classList.contains("typing-indicator")) {
        var em = n.querySelector(".hide em");
        var by = out ? owner(b, em ? em.textContent : "") : who || (em && personByName(em.textContent.replace(/^~ /, ""), true));
        if (!by) no();
        b.msgs.push(m = newMsg("typing", "")); m.by = by.id; if (!out && em) m._u = /^~ /.test(em.textContent); m.anim = n.classList.contains("animated"); if (m.anim) m.animCol = animColBack(n); return;
      }
      if (is(ns[0], "p.hide")) name = ns.shift().textContent.replace(/:$/, "");
      m = newMsg("", "");
      if (is(ns[0], "p.fwd")) { m.fwd = true; ns.shift(); }
      var quote = is(ns[0], "p.quote") ? ns.shift() : null;
      var main = ns.shift();
      if (!main) no();
      if (is(main, "div.call")) {
        var cfrom = ck0from(main), ck = kids(main), ic = ck[0], cm = is(ic, "p.ic") && ic.className.match(/^ic ic-wa-(video|call)-(missed|out|in)$/), cb = ck[1] && kids(ck[1]);
        if (cfrom && !name && !who) name = cfrom; // in a group, the call's hidden "from" says who rang
        if (!cm || !is(ck[1], "p:not([class])") || cb.length !== 1 || !is(cb[0], "b") || !is(ck[2], "p.length") || ck.length !== 3) no();
        if (main.classList.contains("missed") !== (cm[2] === "missed") || main.classList.length !== (cm[2] === "missed" ? 2 : 1)) no();
        m.call = cm[1] === "video" ? "video" : "voice"; m.missed = cm[2] === "missed"; m.callLen = m.missed ? "" : ck[2].textContent;
      } else if (is(main, "p.wa-contact")) {
        var cp = main.querySelector("span.avatar, span"); if (!cp) no();
        var cslug = cp.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/) || (cp.querySelector("[class*=pfp-]") || {}).className && cp.querySelector("[class*=pfp-]").className.match(/(?:^|\s)pfp-([a-z0-9-]+)/);
        var cc = cslug ? personBySlug(cslug[1]) : (function () { var x = main.cloneNode(true); x.querySelector("span").remove(); var nm = words(x); return S.cast.filter(function (c) { return reusable(c) && nameOf(c) === nm; })[0] || freshChar(nm); })();
        looks(cc, cp); m.contact = cc.id;
        if (!is(ns[ns.length - 1], "p.wa-contact-btn")) no();
        ns.pop();
      } else if (is(main, "p.photos.one.video") && main.querySelector(":scope > iframe, :scope > video")) {
        dcVideoBack(main, m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real";
        if (is(ns[0], "p.video-desc")) m.vDesc = words(ns.shift()).replace(/^\[|\]$/g, "");
        if (is(ns[0], "p.caption")) m.text = textBack(inl(ns.shift()));
      } else if (is(main, "p.photos")) {
        m.photos = photosBack(main, "wa"); if (main.classList.contains("video")) { if (m.photos.length !== 1) no(); m.vidMode = "still"; }
        if (is(ns[0], "p.caption")) m.text = textBack(inl(ns.shift()));
      } else if (is(main, "div.link-card") || is(main, "p") && main.querySelector(".fake-link")) {
        var lk = { url: "", title: "", desc: "", img: "", alt: "", imgdesc: "", video: "", showUrl: false };
        if (!is(main, "div.link-card")) { lk.url = words(main); lk.showUrl = true; main = ns.shift(); if (!is(main, "div.link-card")) no(); }
        kids(main).forEach(function (x) {
          if (is(x, ".link-img.video") && x.querySelector("iframe, video")) { var f = x.querySelector("iframe, video"); lk.video = f.getAttribute("src"); lk.vVert = x.classList.contains("vertical"); if (is(x, "div")) lk.oldDiv = true; var vd = x.querySelector(".video-desc"); if (vd) lk.imgdesc = words(vd).replace(/^\[|\]$/g, ""); }
          else if (is(x, "p.video-desc")) { if (!lk.video || lk.oldDiv) no(); lk.imgdesc = words(x).replace(/^\[|\]$/g, ""); }
          else if (is(x, "p.link-img.text")) { lk.imgdesc = words(x).replace(/^\[|\]$/g, ""); lk.oldText = true; }
          else if (is(x, "p.link-img") && is(kids(x)[0], "span.img-desc")) { lk.imgdesc = words(x).replace(/^\[|\]$/g, ""); if (x.classList.contains("video")) { lk.vidMode = "still"; lk.top = "still"; } }
          else if (is(x, "p.link-img")) { var im = x.querySelector("img"); if (!im) no(); lk.img = im.getAttribute("src"); lk.alt = im.getAttribute("alt") || ""; if (x.classList.contains("video")) lk.vidMode = "still"; }
          else if (is(x, "p.link-title")) { var ta = x.querySelector(":scope > a"), tf = x.querySelector(":scope > span.fake-link"); if (ta) lk.href = ta.getAttribute("href") || ""; else if (tf) lk.fake = true; lk.title = x.textContent; }
          else if (is(x, "p.link-desc")) lk.desc = x.textContent;
          else if (is(x, "p.link-url")) { if (!lk.url) lk.url = x.textContent; }
          else no();
        });
        m.link = lk;
        if (is(ns[0], "p.caption")) m.text = textBack(inl(ns.shift()));
      } else if (is(main, "p.voice")) {
        var vn = inl(main);
        if (!who) name = labelOf(vn) || no();
        m.voice = voiceBack(vn);
      } else if (is(main, "p")) {
        if (main.className && main.className !== "wa-big") no();
        m.big = main.className === "wa-big";
        var tn = inl(main);
        if (!who) name = labelOf(tn) || no();
        m.text = textBack(tn);
      } else no();
      if (is(ns[0], "p.time")) {
        var tm = ns.shift(), tick = tm.querySelector(".ic");
        m.tick = !tick ? "" : tick.classList.contains("ic-read") ? "read" : tick.classList.contains("ic-delivered") ? "delivered" : tick.classList.contains("ic-sent") ? "sent" : no();
        var tw = tick && is(tick.nextElementSibling, "span.hide") && tick.nextSibling === tick.nextElementSibling && tick.nextElementSibling;
        if (tw && tw.textContent === (tick.classList.contains("ic-sent") ? " Sent" : " Delivered") && !tick.classList.contains("ic-read")) tw.remove();
        var tx = (tick ? tm.textContent.replace(tick.textContent, "") : tm.textContent).trim();
        if (/^Edited\b/.test(tx)) { m.edited = true; tx = tx.replace(/^Edited\s*/, ""); }
        m.time = tx;
      } else m.tick = "";
      if (ns.length) no();
      // who sent it
      var from = out ? owner(b, name) : who || (name ? personByName(name.replace(/^~ /, ""), true) : lastIn || (!b.group && hsl ? hsl : !b.group && (b.title || hname) ? personByName(b.title || hname, true) : null));
      if (!from) no();
      if (!out) { looks(from, rowPfp); lastIn = from; if (runWho === from.id) m._u = runU; }
      m.from = from.id; m.tailCls = tailCls;
      if (quote) {
        var qb = quote.querySelector("b"), qw = quote.cloneNode(true); qw.querySelectorAll(".hide, b, .photo").forEach(function (x) { x.remove(); });
        var qtext = words(qw), qyou = qb && qb.textContent === "You";
        // a reply to a photo or video: matched by the picture, then its caption (or the word) after the camera
        var qph = quote.querySelector(":scope > span.photo"), qi = qph && qph.querySelector("img"), qd = qph && qph.querySelector(":scope > span.img-desc");
        var qkey = qph ? (qi || qd ? "pic:" + (qi ? qi.getAttribute("src") : qd.textContent) + (quote.classList.contains("video") ? ":v" : "") : no()) : "";
        if (qph) qtext = qtext.replace(/^\S+ /, "");
        var q = b.msgs.slice().reverse().filter(function (x) {
          if (!char(x.from) || (qyou ? x.from !== b.pov : x.from === b.pov)) return false;
          var th = imsgThumb(x), cap = plain(x.text).trim();
          if (qkey) return th && imsgQuoteKey(x) === qkey && (cap || (th.video ? "Video" : "Photo")) === qtext;
          if (x.vidMode === "real") return FILM + " " + (cap || "Video") === qtext;
          return (cap || (x.photos.length ? "Photo" : "")) === qtext;
        })[0];
        if (q) { m.replyTo = q.id; if (!qkey && imsgThumb(q)) m.qPlain = true; }
        else {
          // a quote of nothing in the chat: a message from before it starts, its words only
          var qn = qb ? qb.innerHTML : "", qun = false, qc = qyou ? { id: "@you" } : S.cast.filter(function (c) {
            if (c.id === b.pov) return false;
            if (waName(c, false) === qn) return true;
            if (waName(c, true) === qn || isProfile(c) && "~ " + waOwnSpan(c) === qn) { qun = true; return true; }
            return false;
          })[0]; // "You" is found at the end
          if (qkey || !qc || !qtext) no();
          m.replyTo = "ext"; m.qWho = qc.id; m.qText = qtext;
          if (!qyou && b.group && qun !== waNoDef(qc)) m.qNo = qun;
        }
      }
      b.msgs.push(m);
    });
    b.msgs.forEach(function (x) { if (x.qWho === "@you") { if (!char(b.pov)) no(); x.qWho = b.pov; } });
    // saved or unsaved, kept only where it isn't the usual for that person
    b.msgs.forEach(function (x) {
      if (x._u === undefined) return;
      var xc = char(x.from === "typing" ? x.by : x.from);
      if (b.group && xc && x._u !== waNoStart(x, xc)) x.waNo = x._u;
      delete x._u;
    });
    // one to one, unsaved: a one-off's number is the header's
    if (b.headNo && !b.group) { var ho = others(b)[0]; if (ho && !isProfile(ho) && !t(ho.num) && fresh.indexOf(ho.id) >= 0) ho.num = hno.textContent; }
    else if (b.headNo) no();
    if (rowless) b.pics = false;
    // the picture at the top: the group's, or the other person's
    if (bar && b.headPic !== false) {
      var gp = bar.querySelector(":scope > span.avatar"); if (!gp) no();
      if (b.group) {
        var gs = slugIn(gp);
        if (gs) b.gp.from = personBySlug(gs).id;
        else {
          var col = gp.className.match(/colour(\d+)/), gi = gp.querySelector("img");
          if (col) b.gp.colour = col[1];
          if (gi) { b.gp.pic = gi.getAttribute("src"); b.gp.alt = gi.getAttribute("alt") || ""; b.gp.land = gi.classList.contains("landscape"); }
          else { b.gp.showInitials = !!words(gp); b.gp.initials = words(gp); }
        }
      } else looks(others(b)[0], gp);
    }
    // keep a tail the writer moved
    var lastBy = "";
    b.msgs.forEach(function (x) {
      if (x.from === "sys" || x.from === "typing") { lastBy = ""; return; }
      if (!("tailCls" in x)) { lastBy = x.from; return; }
      if (x.tailCls !== (lastBy !== x.from)) x.tail = x.tailCls;
      lastBy = x.from; delete x.tailCls;
    });
    return b;
  };

  // a round picture into a group picture: a profile, or a one-off's colour, initials or picture
  function gpBack(b, el) {
    var gs = slugIn(el);
    if (gs) { b.gp.from = personBySlug(gs).id; return; }
    var col = el.className.match(/colour(\d+)/), gi = el.querySelector("img");
    if (col) b.gp.colour = col[1];
    if (gi) { b.gp.pic = gi.getAttribute("src"); b.gp.alt = gi.getAttribute("alt") || ""; b.gp.land = gi.classList.contains("landscape"); }
    else { b.gp.showInitials = !!words(el); b.gp.initials = words(el); }
  }
  READERS.twdm = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("twdm"); b.bg = ""; settings(b, el, "twdm", function (c) { return bgBack(b, c); });
    var ks = kids(el), k = 0;
    if (is(ks[k], "p.chat-wall")) { var cw = ks[k++].querySelector("img"); if (!cw) no(); b.bg = "custom"; b.wall = cw.getAttribute("src"); }
    var head = ks[k++];
    if (!is(head, "p.mob-header")) no();
    var hp = head.querySelector(".avatar"), hn = head.querySelector(".chat-name"); if (!hp || !hn) no();
    b.title = hn.querySelector("span.name") ? "" : hn.textContent;
    var body = ks[k++]; if (!is(body, "div.mob-body")) no();
    b.bar = "none";
    if (is(ks[k], "p.footer")) { var f = ks[k++].querySelector(".msgbar"); if (!f) no(); barBack(b, f, 2); }
    if (is(ks[k], "p.nav")) {
      b.nav = true; var bd = ks[k++].querySelector(".badge");
      if (bd) { var bc = bd.cloneNode(true); bc.querySelectorAll(".hide").forEach(function (x) { x.remove(); }); b.badge = bc.textContent; }
    }
    if (ks[k]) no();
    var m = null, quote = null;
    function bubbles(list, who) {
      list.forEach(function (p) {
        if (is(p, "p.mob-sys")) { b.msgs.push(m = newMsg("sys", textBack(inl(p)))); return; }
        if (is(p, "p.reply")) { quote = { to: p.textContent.replace(/^Replied to /, "") }; return; }
        if (is(p, "p.quote")) { if (!quote) no(); var qh = p.querySelector(":scope > span.hide"); quote.old = !!qh && qh.textContent === "(";
          if (!quote.old && !replyHideBack(p)) no(); var qc = p.cloneNode(true); qc.querySelectorAll(".hide").forEach(function (x) { x.remove(); }); quote.text = qc.textContent; return; }
        if (is(p, "div.link-card")) {
          var lc = chatLinkBack(p), lout = p.classList.contains("out"); if (!lout && !p.classList.contains("in")) no();
          if (!lc.name) { if (!m || !char(m.from) || hasLink(m) || !(m.text || m.photos.length) || (m.from === b.pov) !== lout || quote) no(); m.link = lc.link; return; }
          var lf = lout ? owner(b, lc.name) : personByName(lc.name, true);
          b.msgs.push(m = newMsg(lf.id, "")); m.link = lc.link; return;
        }
        if (is(p, "p.edited")) { if (!m || !m.text || m.edited || p.classList.contains("out") !== (m.from === b.pov) || p.textContent !== "Edited") no(); m.edited = true; editedBack(m); return; }
        if (is(p, "p.reacts")) { if (!m) no(); var rc = p.cloneNode(true), rn = rc.querySelector(":scope > span.count"); rc.querySelectorAll(".hide, .count").forEach(function (x) { x.remove(); });
          m.waReacts = rn ? rc.textContent.replace(/ $/, "") : rc.textContent; m.waCount = rn ? rn.textContent : ""; return; }
        if (is(p, "p.status")) { if (!m) no(); m.status = p.textContent; m.statusIn = !!who; return; }
        if (is(p, "p.msg.typing-indicator")) {
          var tem = p.querySelector("span.hide em"), tout = p.classList.contains("out"); if (!tem || quote) no();
          var tby = who || (tout ? owner(b, tem.textContent) : personByName(tem.textContent, true)); if (!tby) no();
          b.msgs.push(m = newMsg("typing", "")); m.by = tby.id; m.anim = p.classList.contains("animated"); if (m.anim) m.animCol = animColBack(p); return;
        }
        if (is(p, "div.msg") && is(kids(p)[0], "div.call")) {
          // a call has no hidden name: it's the row's person, the one named in a group's hidden words, or found at the end
          var co = p.classList.contains("out"); if (kids(p).length !== 1 || quote || !co && !p.classList.contains("in")) no();
          m = newMsg("", ""); callBack(kids(p)[0], m, "twdm");
          var cw = co ? char(b.pov) : who || (m.callFrom ? personByName(m.callFrom, true) : null); delete m.callFrom;
          if (cw) m.from = cw.id; else m.callSide = co ? "out" : "in";
          b.msgs.push(m); return;
        }
        var gal = is(p, "div.msg.gallery") ? galleryBack(p, "twdm") : null;
        if (!gal && !is(p, "p.msg")) no();
        var cl = p.classList, out = cl.contains("out"); if (!out && !cl.contains("in")) no();
        var ns = gal ? gal.rest : inl(p), name = gal ? gal.name : labelOf(ns);
        var from = out ? owner(b, name) : name ? personByName(name, true) : who;
        if (!from) no();
        m = newMsg(from.id, "");
        if (gal) { if (ns.length) no(); galleryInto(m, gal); }
        else if (cl.contains("voice")) {
          var d = p.querySelector(".length"); if (!d) no(); m.voice = d.textContent;
        } else m.text = textBack(ns);
        if (quote) {
          var q = b.msgs.slice().reverse().filter(function (x) {
            if (!char(x.from) || (quote.to === "you") !== (x.from === b.pov) || quote.to !== "you" && nameOf(char(x.from)) !== quote.to) return false;
            var qt = plain(x.text).trim() || (x.vidMode ? "Video" : x.photos.length ? "Photo" : t(x.voice) ? "Voice message" : "");
            if (qt.length > 60) qt = qt.slice(0, 57).trim() + "...";
            return qt === quote.text;
          })[0];
          if (quote.old) m.qOld = true;
          if (q) m.replyTo = q.id;
          else {
            // a quote of nothing in the chat: a message from before it starts
            // "you" is the POV character, who may not be known yet: found at the end
            var qc = quote.to === "you" ? { id: "@you" } : S.cast.filter(function (c) { return c.id !== b.pov && nameOf(c) === quote.to; })[0];
            if (!qc || !t(quote.text)) no();
            m.replyTo = "ext"; m.qWho = qc.id; m.qText = quote.text;
          }
          quote = null;
        }
        b.msgs.push(m);
      });
    }
    kids(body).forEach(function (n) {
      if (is(n, "div.row")) {
        var rk = kids(n); b.group = true;
        var pf = rk.shift(), wp = rk.shift(); if (!is(pf, "p.avatar") || !is(wp, "p.who")) no();
        var pps = pf.querySelector(":scope > span.pfp[class*=pfp-]"), who;
        if (pps && !wp.querySelector("span.name")) { who = personBySlug(pps.className.match(/pfp-([a-z0-9-]+)/)[1]); b.plainNames = true; }
        else { who = personIn(wp); looks(who, pf); }
        bubbles(rk, who);
      } else bubbles([n], null);
    });
    b.msgs.forEach(function (x) { if (x.qWho === "@you") { if (!char(b.pov)) no(); x.qWho = b.pov; } });
    b.msgs.forEach(function (x) { if (!x.callSide) return; var w = x.callSide === "out" ? char(b.pov) : b.group ? null : others(b)[0]; if (!w) no(); x.from = w.id; delete x.callSide; });
    if (b.group) gpBack(b, hp); else looks(others(b)[0], hp);
    return b;
  };

  // ---------- reading Discord back ----------

  // a message's words, with Discord's own marks put back: **bold**, *italics*, ||spoiler||, `code` and the @mentions
  // (a reaction's server emoji is read as its picture and description)
  // a server emoji in a message: one of the message's own, written :1:, :2:... in its words
  function dcEmojiBack(img) {
    var a = img.getAttribute("alt") || "", u = img.getAttribute("src") || "", m = b0.msgs[b0.msgs.length - 1]; if (!m || !u) no();
    var es = m.dcEmo || (m.dcEmo = []), k = es.findIndex(function (e) { return e.url === u && e.alt === a; });
    if (k < 0) { es.push({ url: u, alt: a }); k = es.length - 1; }
    return ":" + (k + 1) + ":";
  }
  function dcTextBack(nodes) {
    return nodes.map(function (n) {
      if (n.nodeType === 3) return starBack(n.nodeValue);
      var inner = function () { return dcTextBack(Array.prototype.slice.call(n.childNodes)); };
      if (isTyped(n)) return tagBack(n, inner());
      if (is(n, "span.dc-spoiler-text")) return "||" + inner() + "||";
      if (is(n, "span.dc-code")) return "`" + n.textContent + "`";
      if (is(n, "img.dc-inline-emoji, img.dc-emoji")) return dcEmojiBack(n);
      if (is(n, "span.dc-mention, span.dc-role-mention")) {
        var x = n.textContent;
        if (x.charAt(0) === "#" && is(n, "span.dc-mention:not(.me)")) return "<#" + x.slice(1) + ">";
        if (x.charAt(0) !== "@") no();
        return (n.classList.contains("dc-role-mention") ? "<@&" : n.classList.contains("me") ? "<@!" : "<@") + x.slice(1) + ">";
      }
      return textBack([n]);
    }).join("");
  }
  // who a name is: a profile (by its handle or name span), or a one-off by the name typed, coloured like the line it's in
  function dcWho(el) {
    var p = el.querySelector("span.handle[class*=pfp-], span.name[class*=pfp-]");
    if (p) {
      var c = personBySlug(p.className.match(/pfp-([a-z0-9-]+)/)[1]), h = p.querySelector(".hide");
      if (h && p.classList.contains("handle")) learn(c, "dc", "handle", h.textContent);
      return c;
    }
    var x = el.cloneNode(true); x.querySelectorAll(".hide, .time, .dc-bot, .dc-tag").forEach(function (y) { y.remove(); });
    var o = personByName(words(x), false); looks(o, el); return o;
  }
  READERS.dc = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("dc"); settings(b, el, "dc"); b.chan = "none"; b.bar = "none"; b0 = b;
    var ks = kids(el), k = 0;
    if (is(ks[k], "p.mob-header")) {
      var hd = ks[k++], ch = ["hashtag", "locked", "at-symbol"].filter(function (x) { return hd.classList.contains(x); })[0];
      var hk = kids(hd);
      if (is(hk[0], "span.back")) {
        var bk0 = kids(hk.shift()); b.dcBack = true;
        if (!is(bk0[0], "span.ic-back") || bk0.length > 2 || bk0[1] && !is(bk0[1], "span.badge")) no();
        var bg = bk0[1] && bk0[1].cloneNode(true); if (bg) bg.querySelectorAll(".hide").forEach(function (x) { x.remove(); });
        b.dcBadge = bg ? bg.textContent : "";
      }
      if (is(hk[hk.length - 1], "span.btns")) {
        var hs = kids(hk.pop()).map(function (x) {
          var y = (x.className.match(/(?:^|\s)ic-([a-z]+)/) || [])[1]; if (!DC_HEAD_BTNS[y]) no();
          if (y === "hangup") b.dcCall = "in"; else if (x.classList.contains("ongoing")) b.dcCall = "ongoing";
          return y;
        }).filter(function (y) { return y !== "hangup"; }).join(" ");
        if (b.dcCall === "in") hs = hs ? "phone video " + hs : "phone video";
        b.dcHeadBtns = true; b.headSet = hs === "phone video search" ? "" : hs;
      }
      // what they're playing
      var gs = hk[hk.length - 1];
      if (is(gs, "span.status") && is(gs.firstElementChild, "span.ic-game")) {
        hk.pop(); if (!is(hk.pop(), "span.hide")) no();
        var gc = gs.cloneNode(true); gc.firstElementChild.remove(); b.dcGame = gc.textContent.trim();
      }
      // a group: its picture(s) straight before the name, then how many are online
      var grpHead = !ch && (is(hk[0], "span.avatars") || is(hk[0], "span.avatar") && is(hk[1], "span.chat-name"));
      if (grpHead) {
        b.chan = "group"; b.groupPics = groupPicsBack(hk.shift());
        var gn = hk.shift(); if (!is(gn, "span.chat-name") || gn.children.length || gn.className.trim() !== "chat-name") no();
        b.title = gn.textContent;
        if (hk.length) { if (!is(hk[0], "span.hide") || !is(hk[1], "span.status") || hk.length > 2) no(); b.online = hk[1].textContent; }
        hk = []; ch = "group";
      }
      var hav = !grpHead && is(hk[0], "span.avatar") ? hk.shift() : null;
      if (hav) { if (ch) no(); ch = "dm"; b.dcStatus = ["online", "idle", "dnd"].filter(function (x) { return hav.classList.contains(x); })[0] || ""; }
      if (!ch) no();
    }
    if (is(hd, "p.mob-header") && !grpHead) {
      if (!is(hk[1], "span.chat-name")) no();
      var nc = hk[1].className.match(/(?:^|\s)colour(\d+)/), np = hk[1].className.match(/(?:^|\s)pfp-([a-z0-9-]+)/); b.nameColour = nc ? nc[1] : "";
      b.chan = ch;
      b.title = hk[1].querySelector(".handle, .name") ? "" : hk[1].textContent;
      if (hk[3]) b.sub = hk[3].textContent;
      // in a DM, the name at the top is the other person: whose screen it is comes from that, once the messages are in
      var hp = hav && hav.querySelector("span.pfp[class*=pfp-]");
      // the profile on the name gives it the profile's colour
      b.namePfp = !!np;
      var other = hp ? personBySlug(hp.className.match(/pfp-([a-z0-9-]+)/)[1]) : np ? personBySlug(np[1]) : (hav || hk[1].querySelector(".handle, .name")) ? dcWho(hk[1]) : null;
      if (hav && !hp) looks(other, hav);
    }
    if (is(ks[k], "p.call-video.no-video")) {
      // a voice call: whose picture, and whether they're talking (checked against what the builder writes once the DM is known)
      var vk = kids(ks[k]); if (vk.length !== 2 || !is(vk[0], "span.avatar") || !is(vk[1], "span.hide")) no();
      b.callBox = true; b.callMode = "voice"; b.callSpeaking = vk[0].classList.contains("speaking");
      var va = vk[0].cloneNode(true); va.classList.remove("speaking"); b._voice = { who: vk[0].children.length || t(va.textContent) ? byCircle(va).id : "", html: ks[k++].outerHTML };
    } else if (is(ks[k], "p.call-video")) {
      var cvp = ks[k++], vi = cvp.querySelector(":scope > img"); b.callBox = true;
      if (vi) { if (cvp.children.length !== 1) no(); b.callVideo = vi.getAttribute("src"); b.callVideoAlt = vi.getAttribute("alt") || ""; }
      else { b.callMode = "real"; dcVideoBack(cvp, b, "callVideoSrc", "callVideoTitle"); }
    }
    var body = is(ks[k], "div.mob-body") ? ks[k++] : null;
    if (is(ks[k], "p.footer")) {
      var ft = ks[k++], mb = ft.querySelector(".msgbar"), mt = mb && mb.textContent.match(/^Message ([#@]?)(.*)$/); b.bar = "empty";
      if (mb && mb.classList.contains("typed")) { barBack(b, mb, 0); mt = null; }
      b.dcFootBtns = !!ft.querySelector(":scope > span.btns");
      // with no header, the name in the message box is the channel's (or, after an @, the DM's)
      // and with neither, a group's name
      if (mt && b.chan === "none") { if (mt[1] === "@") b.chan = "dm-none"; else if (!mt[1]) b.chan = "group-none"; if (mt[2] !== "general" || !mt[1]) b.title = mt[2]; }
    }
    // who's typing: their names as typed, matched to a profile's Discord name where there is one
    if (is(ks[k], "p.dc-typing")) { b.typersAnim = ks[k].classList.contains("animated"); b.typersAnimCol = b.typersAnim ? animColBack(ks[k]) : ""; }
    if (is(ks[k], "p.dc-typing")) b.typers = Array.prototype.map.call(ks[k++].querySelectorAll(":scope > b"), function (x) {
      var pc = !x.children.length && S.cast.filter(function (c) { return isProfile(c) && dcPlain(c) === x.textContent; })[0];
      return (pc || dcWho(x)).id;
    });
    // in a call: their profile box and the call bar, read once the messages are in (so their people are known)
    var pbar = is(ks[k], "div.dc-profile-bar") ? ks[k++] : null, cbar = is(ks[k], "p.call-bar") ? ks[k++] : null;
    if (ks[k] || pbar && !cbar) no();
    var m = null;
    function sys(n) {
      if (n.classList.contains("dc-new")) {
        var sk = kids(n); b.msgs.push(m = newMsg("dcnew", sk.length > 1 ? textBack(inl(sk[0])) : "")); return;
      }
      if (n.classList.contains("dc-new-user")) {
        var ns = inl(n), tm = "", bb = n.querySelector(":scope > b"); if (!bb) no();
        if (is(ns[ns.length - 1], "span.hide") && is(ns[ns.length - 2], "span.time")) { ns.pop(); tm = ns.pop().textContent; ns.pop(); }
        var who = dcWho(bb), nm = dcPlain(who), plainB = !bb.className;
        b.msgs.push(m = newMsg("dcjoin", ns.map(function (x) { return x === bb ? nm : x.nodeType === 3 ? x.nodeValue : textBack([x]); }).join("").trim(), tm));
        m.by = who.id; m.plainB = plainB; return;
      }
      if (n.classList.contains("dc-renamed")) {
        var rs = inl(n), rt = "";
        if (is(rs[rs.length - 1], "span.hide") && is(rs[rs.length - 2], "span.time")) { rs.pop(); rt = rs.pop().textContent; rs.pop(); }
        b.msgs.push(m = newMsg("dcrenamed", "", rt)); m.text = dcTextBack(rs).trim(); return;
      }
      b.msgs.push(m = newMsg("sys", textBack(inl(n))));
    }
    // whose little circle this is: a profile's picture, a one-off's picture, or initials and a colour (whoever in the cast has them, or someone new)
    function dcCircleWho(f) {
      var pp = f.querySelector(":scope > span.pfp[class*=pfp-]"); if (pp) return personBySlug(pp.className.match(/pfp-([a-z0-9-]+)/)[1]);
      var im = f.querySelector(":scope > span.pfp:only-child > img:only-child");
      if (im && f.children.length === 1 && !words(f)) {
        var src = im.getAttribute("src"), alt = im.getAttribute("alt") || "", lnd = im.classList.contains("landscape");
        var pc = S.cast.filter(function (x) { return !isProfile(x) && picUrl(x.pic) === src && !!x.land === lnd && (t(x.alt) || "Profile picture of " + nameOf(x)) === alt; })[0];
        if (!pc) { pc = freshChar(alt.replace(/^Profile picture of /, "") || "?"); looks(pc, f); }
        return pc;
      }
      if (f.children.length) no();
      var tx = f.textContent.trim(), col = (f.className.match(/(?:^|\s)colour(\d+)/) || [])[1];
      var c = S.cast.filter(function (x) { return !isProfile(x) && initials(x) === tx && (!col || x.colour === col); })[0];
      if (!c) { c = freshChar(tx); c.initials = tx; if (col) c.colour = col; }
      return c;
    }
    function groupPicsBack(el) {
      return (is(el, ".avatars") ? kids(el) : [el]).map(function (a) { if (!is(a, ".avatar")) no(); return dcCircleWho(a).id; });
    }
    function callBack(n) {
      var ck = kids(n), fs = ck[3], tk = ck[1] && kids(ck[1]);
      if (!is(ck[0], "p.ic.ic-phone") || !is(ck[1], "p:not([class])") || tk.length !== 1 || !is(tk[0], "b") || inl(ck[1]).length !== 1 || !is(ck[2], "p.length") || ck.length > 4 || fs && !is(fs, "p.faces")) no();
      b.msgs.push(m = newMsg("dccall", textBack(inl(tk[0])))); m.missed = n.classList.contains("missed"); m.ongoing = n.classList.contains("ongoing"); m.callLen = ck[2].textContent;
      m.callFaces = fs ? kids(fs).map(function (f) {
        if (!is(f, "span.face")) no();
        return dcCircleWho(f).id;
      }) : [];
    }
    var bk = body ? kids(body) : [];
    if (is(bk[0], "div.dc-start.group")) {
      // with no header, the group's name and picture come from here
      var noHead = b.chan === "none" || b.chan === "group-none"; if (noHead) b.chan = "group-none"; else if (b.chan !== "group") no();
      var gk = kids(bk.shift());
      if (is(gk[0], "p.avatars, p.avatar")) {
        var gp = groupPicsBack(gk.shift());
        if (noHead) b.groupPics = gp; else if (gp.join() !== (b.groupPics || []).join()) no();
      }
      var gw = gk.shift(), gt = gk.shift(); if (!is(gw, "p.who") || !is(gt, "p:not([class])")) no();
      if (noHead) b.title = gw.textContent; else if (gw.textContent !== b.title) no();
      b.dcStart = true; b.startText = textBack(inl(gt)).trim();
      if (b.startText === "Welcome to your new group message! Invite friends whenever you're ready") b.startText = "";
      b.startOpts = gk.map(function (o) {
        var ok = kids(o), ic = ok[0], bt = ok[1] && is(ok[ok.length - 1], "span.bottom") ? ok[ok.length - 1] : null;
        var icon = ic && (ic.className.match(/(?:^|\s)ic-([a-z]+)/) || [])[1];
        if (!is(o, "p.dc-option") || !DC_OPTS[icon]) no();
        var tx = Array.prototype.filter.call(o.childNodes, function (x) { return x.nodeType === 3; }).map(function (x) { return x.nodeValue; }).join("").trim();
        return { icon: icon, text: tx, bottom: bt ? bt.textContent : "" };
      });
    }
    if (is(bk[0], "div.dc-start")) {
      var sk = kids(bk.shift()), sav = sk[0], swho = sk[1], shd = sk[2], sp = sk[3], ssv = sk[4];
      if (!is(sav, "p.avatar") || !is(swho, "p.who") || !is(shd, "p.handle") || !is(sp, "p:not([class])") || sk.length > 5 || ssv && !is(ssv, "p.dc-servers")) no();
      var sc = dcWho(swho); looks(sc, sav);
      if (b.chan === "none") b.chan = "dm-none";
      dcDm(b) || no();
      b.dcStart = true; b.dmWith = sc.id; other = sc;
      var shv = shd.querySelector(".hide"), sh = (shv || shd).textContent;
      b.startHandle = sh === dcStartHandle({}, sc) ? "" : sh;
      if (ssv) {
        var fs = ssv.querySelector(":scope > span.faces");
        b.startFaceList = fs ? Array.prototype.map.call(fs.children, function (x) {
          var im = x.querySelector(":scope > span.pfp > img");
          if (!is(x, "span.face")) no();
          return im ? { emoji: "", pic: im.getAttribute("src"), alt: im.getAttribute("alt") || "" } : { emoji: x.textContent, pic: "", alt: "" };
        }) : [];
        b.startBtnList = Array.prototype.map.call(ssv.querySelectorAll(":scope > span.btn"), function (x) {
          var cl = x.className.replace(/^btn\s*/, ""); if (cl && !/^(blue|red)$/.test(cl)) no();
          return { text: x.textContent, colour: cl };
        });
        b.startServers = Array.prototype.filter.call(ssv.childNodes, function (x) { return x.nodeType === 3; }).map(function (x) { return x.nodeValue; }).join("").trim();
      }
    }
    bk.forEach(function (n) {
      if (is(n, "p.mob-sys")) { sys(n); return; }
      if (is(n, "div.call")) { callBack(n); return; }
      if (!is(n, "div.row")) no();
      var rk = kids(n), quote = null;
      var rk0me = is(rk[0], "p.reply") && rk[0].classList.contains("me");
      if (is(rk[0], "p.reply")) {
        var rb = rk.shift().querySelector(":scope > b"), rq = rk.shift(); if (!rb || !is(rq, "p.quote")) no();
        quote = { who: dcWho(rb), text: rq.textContent, me: rk0me };
      }
      var av = rk.shift(), wl = rk.shift(); if (!is(av, "p.avatar") || !is(wl, "p.who")) no();
      var c = dcWho(wl); looks(c, av);
      // an extra account or generic alt talking ("Talking as"): the class on their name
      var asM = ((wl.querySelector("[class*=pfp-]") || {}).className || "").match(/\b(acc|alt)-([a-z0-9]+(?:-[a-z0-9]+)*)\b/), rowAs = asM ? asM[1] + ":" + asM[2] : "";
      if (rowAs && !msgAs(c, { as: rowAs }, "dc")) no();
      // a profile with a server tag and none here: the chat leaves tags off
      if (isProfile(c) && (t(c.prof.dctag) || t(c.prof.dctagpic)) && !wl.querySelector(".dc-tag")) b.dcTags = false;
      // a typed tag, for someone with no profile, or a profile character (as well as any tag their profile has)
      var tg = wl.querySelector(":scope > span.dc-tag:not([class*=pfp-])");
      if (tg && (fresh.indexOf(c.id) >= 0 || (isProfile(c) && !t(c.dctag)))) c.dctag = tg.textContent;
      else if (!tg && t(c.dctag) && !wl.querySelector(".dc-tag")) b.dcTags = false;
      var tm = wl.querySelector(".time"), first = true, start = b.msgs.length;
      function msg() { m = newMsg(c.id, ""); if (rowAs) m.as = rowAs; if (first) { m.time = tm ? tm.textContent : ""; m.bot = !!wl.querySelector(".dc-bot"); } first = false; b.msgs.push(m); return m; }
      function msgWords(p) {
        var ns = inl(p), lbl = labelOf(ns);
        if (is(ns[ns.length - 1], "span.edited")) { ns.pop(); m.edited = true; }
        m.text = dcTextBack(ns).trim();
        // an edited message with what it used to say hidden behind it
        var ef = m.edited && m.text.match(/^\{\{([^}|]+)\|([^}]+)\}\}$/); if (ef) { m.text = ef[1]; m.editedFrom = ef[2]; }
        return lbl;
      }
      rk.forEach(function (p) {
        if (is(p, "p.reacts")) {
          if (!m || b.msgs.length === start) no();
          m.dcReacts = Array.prototype.map.call(p.querySelectorAll(":scope > span.dc-reaction"), function (r) {
            var cn = r.querySelector(".count"), x = r.cloneNode(true), ei = r.querySelector(":scope > img.dc-inline-emoji"); x.querySelector(".count").remove();
            if (ei && !ei.getAttribute("src")) no();
            return ei ? { emoji: "", pic: ei.getAttribute("src"), alt: ei.getAttribute("alt") || "", count: cn ? cn.textContent : "", me: r.classList.contains("me") } :
              { emoji: x.textContent.trim(), count: cn ? cn.textContent : "", me: r.classList.contains("me") };
          });
          return;
        }
        if (is(p, "div.msg.gallery") && p.querySelector(":scope > p.photos.video > iframe, :scope > p.photos.video > video")) {
          var pv = b.msgs.length > start && !m.photos.length && !m.dcReacts && !m.link && !t(m.dcVideoSrc) ? m : msg();
          dcVideoBack(p.querySelector(":scope > p.photos.video"), pv, "dcVideoSrc", "dcVideoTitle"); pv.vidMode = "real";
          var vd = p.querySelector(":scope > p.video-desc"); if (vd) pv.vDesc = words(vd).replace(/^\[|\]$/g, "");
          return;
        }
        if (is(p, "div.msg.gallery")) {
          var g = galleryBack(p, "dc"); if (g.rest.length) no();
          // pictures straight after the words they were sent with
          var prev = b.msgs.length > start && !m.photos.length && !m.dcReacts && !m.link ? m : msg();
          prev.photos = g.photos; prev.dcVideo = p.querySelector(":scope > p.photos").classList.contains("video"); prev.vidMode = prev.dcVideo ? "still" : "";
          Array.prototype.forEach.call(p.querySelectorAll("span.photo"), function (x, i) { if (x.classList.contains("dc-spoiler")) prev.photos[i].spoiler = true; });
          return;
        }
        if (is(p, "p.msg.in.voice")) {
          msg(); var ln = p.querySelector(":scope > span.length"); if (!ln) no(); m.voice = ln.textContent; voiceLook(p); return;
        }
        if (is(p, "div.msg.in.dc-fwd")) {
          var fk = kids(p); msg(); m.fwd = true;
          if (is(fk[0], "p.hide")) fk.shift();
          if (!is(fk.shift(), "p.fwd")) no();
          if (is(fk[fk.length - 1], "p.bottom")) m.fwdFrom = fk.pop().textContent;
          if (is(fk[0], "p:not([class])")) msgWords(fk.shift());
          if (is(fk[0], "div.dc-quote")) {
            m.dcQuoteText = kids(fk.shift()).map(function (x) { if (!is(x, "p:not([class])")) no(); return dcTextBack(inl(x)).trim(); }).join("\n");
            if (is(fk[0], "p:not([class])")) m.dcAfter = dcTextBack(inl(fk.shift())).trim();
          }
          if (is(fk[0], "div.link-card")) cardBackDc(fk.shift());
          if (is(fk[0], "p.photos")) {
            var fp = fk.shift(); m.photos = photosBack(fp, "dc");
            Array.prototype.forEach.call(fp.querySelectorAll("span.photo"), function (x, i) { if (x.classList.contains("dc-spoiler")) m.photos[i].spoiler = true; });
          }
          if (is(fk[0], "p.voice")) { var fv = fk.shift(), fl = fv.querySelector(":scope > span.length"); if (!fl) no(); m.voice = fl.textContent; voiceLook(fv); }
          if (fk.length) no();
          return;
        }
        if (is(p, "div.msg.in")) {
          var dk = kids(p); msg(); m.dcQuote = p.classList.contains("dc-quote");
          if (is(dk[0], "p.hide")) dk.shift();
          if (is(dk[0], "p:not([class])")) msgWords(dk.shift());
          if (is(dk[0], "div.dc-quote")) {
            m.dcQuoteText = kids(dk.shift()).map(function (x) { if (!is(x, "p:not([class])")) no(); return dcTextBack(inl(x)).trim(); }).join("\n");
            if (is(dk[0], "p:not([class])")) m.dcAfter = dcTextBack(inl(dk.shift())).trim();
          }
          var lc = dk.shift();
          if (dk.length || (!lc && !m.dcQuoteText) || lc && !is(lc, "div.link-card")) no();
          if (lc) cardBackDc(lc);
          return;
        }
        if (!is(p, "p.msg.in")) no();
        msg(); m.dcQuote = p.classList.contains("dc-quote"); m.jumbo = p.classList.contains("jumbo"); msgWords(p);
      });
      function voiceLook(v) {
        m.voiceLen = v.classList.contains("short") ? "short" : v.classList.contains("long") ? "long" : "";
        m.voiceHeard = v.classList.contains("half") ? "half" : v.classList.contains("played") ? "played" : "";
      }
      function cardBackDc(lc) {
        var l = m.link = { url: "", showUrl: false, site: "", author: "", title: "", desc: "", img: "", alt: "", video: "", imgdesc: "",
          siteCls: ["youtube", "tumblr", "ao3", "twitter"].filter(function (x) { return lc.classList.contains(x); })[0] || "" }, seen = false;
        kids(lc).forEach(function (x) {
          if (is(x, "p.link-thumb")) { var th = x.querySelector("img"); if (!th) no(); l.thumb = th.getAttribute("src"); }
          else if (is(x, "p.link-title")) { l.title = textBack(inl(x)); seen = true; }
          else if (is(x, "p:not([class])")) l.caption = textBack(inl(x));
          else if (is(x, "p.link-img.video") && !x.querySelector("img")) { dcVideoBack(x, l, "video", "alt"); l.vidMode = "real"; }
          else if (is(x, "p.bottom")) l.bottom = textBack(inl(x));
          else if (is(x, "p.link-desc") && x.querySelector(":scope > b")) l.author = x.textContent;
          else if (is(x, "p.link-desc")) { if (seen) l.desc = x.textContent; else l.site = x.textContent; }
          else if (is(x, "p.link-img")) { var im = x.querySelector("img"); if (!im) no(); l.img = im.getAttribute("src"); l.alt = im.getAttribute("alt") || ""; l.dcVideo = x.classList.contains("video"); l.vidMode = l.dcVideo ? "still" : ""; }
          else no();
        });
      }
      if (b.msgs.length === start) no();
      if (quote) {
        var q = b.msgs.slice(0, start).reverse().filter(function (x) { return x.from === quote.who.id && dcQuoteText(x) === quote.text; })[0];
        if (quote.me) b.msgs[start].dcReplyMe = true;
        if (q) b.msgs[start].replyTo = q.id;
        else { b.msgs[start].dcReplyWho = quote.who.id; b.msgs[start].dcReplyText = quote.text; }
      }
    });
    if (cbar) {
      b.callBar = true; b.profBox = !!pbar;
      if (pbar) {
        var pk = kids(pbar); if (pk.length !== 3 || !is(pk[0], "p.avatar") || !is(pk[1], "p.who") || !is(pk[2], "p.status")) no();
        var pc = dcWho(pk[1]); looks(pc, pk[0]);
        b.callBarWho = pc.id; b.profDot = ["online", "idle", "dnd"].filter(function (x) { return pk[0].classList.contains(x); })[0] || "";
        var sx = pk[2].cloneNode(true); sx.querySelectorAll("span").forEach(function (y) { y.remove(); }); b.profText = sx.textContent.replace(/^\s*•\s*/, "").trim();
      }
      var ck2 = kids(cbar), ca = ck2[0]; if (!is(ca, "span.avatar") || !is(ck2[2], "span.ic-voice-channel") || !is(ck2[ck2.length - 1], "span.btns")) no();
      b.callMuted = !!cbar.querySelector(".ic-mic.muted");
      var nx = cbar.cloneNode(true); nx.querySelectorAll(":scope > span").forEach(function (y) { y.remove(); }); var cname = nx.textContent.trim();
      // who it's with: a profile, or someone in the chat with that picture, or else a name and picture of its own
      var cpf = ca.querySelector(":scope > span.pfp[class*=pfp-]"), cim = ca.querySelector("img"), cw = null;
      if (cpf) cw = personBySlug(cpf.className.match(/pfp-([a-z0-9-]+)/)[1]);
      else if (!cim) { var ctx = ca.textContent.trim(), ccol = (ca.className.match(/(?:^|\s)colour(\d+)/) || [])[1]; cw = S.cast.filter(function (x) { return !isProfile(x) && !picUrl(x.pic) && initials(x) === ctx && x.colour === ccol; })[0] || null; }
      b._callName = cname;
      if (cw) b.callWith = cw.id;
      else { b.callWith = "custom"; b.callPic = cim ? cim.getAttribute("src") : ""; b.callPicAlt = cim ? cim.getAttribute("alt") || "" : ""; b.callColour = (ca.className.match(/(?:^|\s)colour(\d+)/) || [])[1] || "1"; b.callInitials = cim ? "" : ca.textContent.trim(); }
    }
    if (dcDm(b)) {
      var title = b.title, me = b.msgs.filter(function (x) { var c = char(x.from); return c && (other ? c !== other : dcPlain(c) !== title); })[0];
      b.pov = me ? me.from : "";
      if (other) b.dmWith = other.id;
    }
    // the call's picture and name: left as the chat's own when they're the same
    if (cbar) {
      if (b.callWith !== "custom" && dcCallDefault(b) && b.callWith === dcCallDefault(b).id) b.callWith = "";
      b.callName = b._callName === dcCallNameDefault(b) ? "" : b._callName; delete b._callName;
      if (b.callWith === "custom" && b.callInitials === initials({ kind: "oneoff", name: dcCallName(b), initials: "" })) b.callInitials = "";
    }
    if (b._voice) {
      // the picture: the other person in the DM unless it's someone else
      var vw = b._voice.who; b.callVoiceWho = vw && vw === b.pov ? "me" : vw && dcWith(b) && vw === dcWith(b).id ? "" : vw;
      var vh = b._voice.html; delete b._voice; if (canon(dcVoiceHTML(b)) !== canon(vh)) no();
    }
    if (dcDmChan(b.chan)) b.type = "dcdm"; // a DM or group DM, by its header
    else if (b.dcHeadBtns) b.headSet = b.headSet === "" ? "phone video search" : b.headSet === "search" ? "" : b.headSet; // a channel's own default is search on its own
    return b;
  };

  // DM reactions: the emoji, who reacted (hidden names and faces) and +N, or the emojis and a number
  function reactsBack(m, rx) {
    var rk = kids(rx), first = rk.shift(), last = rk.pop();
    if (!is(first, "span.hide") || first.textContent !== "[Reactions: " || !is(last, "span.hide") || last.textContent !== "]") no();
    if (rk.length === 1 && rk[0].nodeType === 3) {
      var nm = rk[0].nodeValue.match(/^(\S+?)(?: (\d+))?$/); if (!nm) no();
      m.waReacts = nm[1]; m.waCount = nm[2] || ""; if (nm[2]) m.countPlain = true; return;
    }
    if (rk.length === 2 && rk[0].nodeType === 3 && is(rk[1], "span.count")) {
      var cm = rk[0].nodeValue.match(/^(\S+?) $/); if (!cm) no();
      m.waReacts = cm[1]; m.waCount = rk[1].textContent; return;
    }
    var em = rk.shift(), from = rk.shift();
    if (!em || em.nodeType !== 3 || !is(from, "span.hide")) no();
    var fm = from.textContent.match(/^ from (.+) $/); if (!fm) no();
    var plus = rk.length && rk[rk.length - 1].nodeType === 3 ? rk.pop().nodeValue.match(/^\+(\d+)$/) : null;
    rk.forEach(function (f) { if (!is(f, "span.avatar")) no(); });
    var names = fm[1].split(/, | and /);
    if (rk.length > Math.min(names.length, 3)) no();
    m.waReacts = em.nodeValue;
    m.faces = names.map(function (n, i) {
      var f = rk[i], sl = f && slugIn(f), c = sl ? personBySlug(sl) : personByName(n, true);
      looks(c, f); return c.id;
    });
    var total = 3 + (plus ? +plus[1] : 0);
    m.waCount = plus && total !== names.length ? String(total) : "";
  }
  // a post or reel card in a DM: the buttons, the account line (with who shared it hidden), the picture and the caption.
  // quoted: the faded card above a reply, which says what's being replied to instead.
  function cardBack(d, m, quoted) {
    var ks = kids(d), reel = d.classList.contains("reel");
    if (d.classList.contains("quoted") !== !!quoted) no();
    m.hasPost = true; m.postReel = reel; m.postShare = m.postSave = false;
    if (is(ks[0], "p.igdm-post-btns")) {
      if (quoted) no();
      kids(ks.shift()).forEach(function (x) { if (is(x, "span.ic-share")) m.postShare = true; else if (is(x, "span.ic-save")) m.postSave = true; else no(); });
    }
    var by = ks.shift(); if (!is(by, "p.top")) no();
    var bk = kids(by), pf = bk.shift(), h = bk.shift(), acc = bk.shift(), end = bk.shift();
    if (!is(pf, "span.avatar") || !is(h, "span.hide") || !is(acc, "span.who") || !is(end, "span.hide") || bk.length) no();
    var kind = reel ? "reel" : "post", em = h.querySelector("em"), name = "";
    // cards made before the hidden ", " was added are kept as they were
    var sep = /^, /.test(h.textContent) ? ", " : ""; m.postNoComma = !sep;
    if (quoted) { if (h.textContent !== sep + "[Replying to a " + kind + " from " || end.textContent !== "]") no(); }
    else { if (!em || h.textContent !== sep + em.textContent + " shared a " + kind + " from " || end.textContent !== ":") no(); name = em.textContent; }
    if (acc.querySelector("[class*=pfp-]")) m.postBy = igPerson(acc).id;
    else if (pf.querySelector("img")) {
      var pb = S.cast.filter(function (x) { return !isProfile(x) && igName(x) === words(acc) && canon(circle("avatar", x, null)) === canon(pf.outerHTML); })[0];
      if (!pb) { pb = freshChar(words(acc)); looks(pb, pf); }
      m.postBy = pb.id;
    } else {
      m.postAcc = words(acc);
      var col = pf.className.match(/(?:^|\s)colour(\d+)/); m.postCol = col ? col[1] : "";
      m.postIni = words(pf) === m.postAcc.charAt(0).toUpperCase() ? "" : words(pf);
    }
    if (is(ks[0], "div.ig-carousel")) {
      var phs = Array.prototype.map.call(ks.shift().querySelectorAll(".photo"), function (x) {
        var img = x.querySelector("img");
        return img ? { url: img.getAttribute("src"), alt: img.getAttribute("alt") || "", desc: "", land: img.classList.contains("landscape") } : { url: "", alt: "", desc: words(x).replace(/^\[|\]$/g, ""), land: false };
      });
      if (phs.length < 2) no();
      var f = phs.shift(); m.postImg = f.url; m.postAlt = f.alt; m.postDesc = f.desc; m.postLand = f.land; m.postMore = phs;
    } else if (is(ks[0], "p.photo")) {
      var im = ks.shift(), img = im.querySelector(":scope > img"), dsc = im.querySelector(":scope > span.img-desc");
      if (img && im.classList.contains("real")) { m.postImg = img.getAttribute("src"); m.postAlt = img.getAttribute("alt") || ""; m.postLand = img.classList.contains("landscape"); }
      else if (dsc && !im.classList.contains("real")) m.postDesc = words(dsc).replace(/^\[|\]$/g, "");
      else no();
    }
    if (is(ks[0], "p.caption")) { var cn = inl(ks.shift()); if (!is(cn[0], "b")) no(); cn.shift(); m.postCap = textBack(cn); }
    if (ks.length) no();
    return name;
  }
  // a link card in a DM: the buttons, the page's picture, the title (with the hidden name) and the website
  function linkBack(d, m) {
    var ks = kids(d);
    m.link = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" }; m.linkInfo = m.linkShare = false;
    if (is(ks[0], "p.igdm-post-btns")) kids(ks.shift()).forEach(function (x) { if (is(x, "span.ic-info")) m.linkInfo = true; else if (is(x, "span.ic-share")) m.linkShare = true; else no(); });
    // the card as every chat writes it: the hidden name on its own line (older work had it in the title, read below)
    var tl = ks.filter(function (x) { return is(x, "p.link-title"); })[0];
    if (!(tl && is(inl(tl)[0], "span.hide"))) { var lc = chatLinkBack(d, ks); if (lc.link.desc) no(); m.link = lc.link; return lc.name; }
    m.link.oldLabel = true;
    if (is(ks[0], "p.link-img")) {
      var im = ks.shift(), img = im.querySelector("img");
      if (img) { m.link.img = img.getAttribute("src"); m.link.alt = img.getAttribute("alt") || ""; }
      else if (im.classList.contains("text")) { m.link.imgdesc = words(im).replace(/^\[|\]$/g, ""); m.link.oldText = true; }
      else if (is(kids(im)[0], "span.img-desc") && kids(im).length === 1) m.link.imgdesc = words(im).replace(/^\[|\]$/g, "");
      else no();
    }
    var ti = ks.shift(), ur = ks.shift(); if (!is(ti, "p.link-title") || !is(ur, "p.link-url") || ks.length) no();
    var ns = inl(ti), name = labelOf(ns);
    m.link.title = ns.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
    m.link.url = words(ur);
    return name;
  }
  READERS.igdm = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("igdm"); b.bg = ""; settings(b, el, "igdm", function (c) { return bgBack(b, c); });
    var ks = kids(el), k0 = 0;
    if (is(ks[0], "p.chat-wall")) { var iw = ks[0].querySelector("img"); if (!iw) no(); b.bg = "custom"; b.wall = iw.getAttribute("src"); k0 = 1; }
    var head = ks[k0], body = ks[k0 + 1], k = k0 + 2;
    if (!is(head, "p.mob-header") || !is(body, "div.mob-body")) no();
    if (is(ks[k], "p.footer")) { var f = ks[k++].querySelector(".msgbar"); if (!f) no(); barBack(b, f, 2); }
    if (ks[k]) no();
    // two pictures at the top, or rows with names: a group, even with no one else talking yet
    b.group = !!(head.querySelector("span.avatars") || body.querySelector("div.row"));
    // the messages first, so the people in the header pictures are already in the cast
    var m = null, shared = [], replies = [], quote = null, lastBubble = null, editNext = null, callers = [], mine = [];
    function line(p, who) {
      // "Edited" goes just above the words it's about
      if (is(p, "p.edited")) { if (editNext || p.textContent !== "Edited") no(); editNext = p.classList.contains("out") ? "out" : "in"; return; }
      if (editNext && !(is(p, "p.msg:not(.voice):not(.typing-indicator)") && p.classList.contains(editNext))) no();
      // a reactions pill belongs to the bubble (or card) just before it, on the same side
      if (is(p, "p.reacts")) {
        if (!lastBubble || quote || p.classList.contains("out") !== lastBubble.out) no();
        reactsBack(lastBubble.m, p); lastBubble = null; return;
      }
      lastBubble = null;
      if (is(p, "p.mob-sys")) { if (who || quote) no(); b.msgs.push(m = newMsg("sys", textBack(inl(p)))); return; }
      if (is(p, "p.status")) { if (!m || quote) no(); m.status = p.textContent; return; }
      // a reply: "Shane replied to you", then the message it answers, faded
      if (is(p, "p.reply")) { if (quote) no(); quote = { side: p.classList.contains("out") ? "out" : "in", line: noHide(p).textContent }; return; }
      if (is(p, "div.post.quoted")) {
        if (!quote || quote.text != null || !p.classList.contains(quote.side)) no();
        var qp = newMsg("", ""); cardBack(p, qp, true); quote.post = qp; quote.text = ""; return;
      }
      if (is(p, "p.quote")) {
        if (!quote || quote.text != null || !p.classList.contains(quote.side)) no();
        quote.mine = p.classList.contains("me"); quote.text = noHide(p).textContent; quote.name = replyHideBack(p);
        var qph = p.querySelector(":scope > span.photo"), qi = qph && qph.querySelector(":scope > img"), qd = qph && qph.querySelector(":scope > span.img-desc");
        if (qph) { if (!qi && !qd) no(); quote.pic = "pic:" + (qi ? qi.getAttribute("src") : qd.textContent) + (p.classList.contains("video") ? ":v" : ""); }
        return;
      }
      if (is(p, "p.msg.typing-indicator")) {
        var tem = p.querySelector("span.hide em"), tout = p.classList.contains("out"); if (quote || !tem) no();
        var tby = who || (tout ? owner(b, tem.textContent) : personByName(tem.textContent, true)); if (!tby) no();
        if (who && !isProfile(who) && fresh.indexOf(who.id) >= 0 && nameOf(who) !== tem.textContent) { var thd = igName(who); who.name = tem.textContent; if (igName(who) !== thd) who.ighandle = thd; }
        b.msgs.push(m = newMsg("typing", "")); m.by = tby.id; m.anim = p.classList.contains("animated"); if (m.anim) m.animCol = animColBack(p); return;
      }
      if (is(p, "div.msg") && !p.classList.contains("gallery")) {
        var cd = kids(p), cout = p.classList.contains("out"); if (cd.length !== 1 || !is(cd[0], "div.call") || p.classList.length !== 2 || !cout && !p.classList.contains("in") || quote) no();
        m = newMsg("", ""); m.faces = []; callBack(cd[0], m, "igdm"); delete m.callFrom;
        lastBubble = { m: m, out: cout };
        if (who) m.from = who.id; else if (cout && char(b.pov)) m.from = b.pov; else (cout ? mine : callers).push(m); // the caller in a chat between two is found at the end
        b.msgs.push(m); return;
      }
      var card = is(p, "div.post"), lnk = is(p, "div.link-card"), sh = is(p, "p.igdm-shared"), shMe = sh && p.classList.contains("me"), out = shMe || p.classList.contains("out");
      var gal = is(p, "div.msg.gallery") ? galleryBack(p, "igdm") : null;
      if (!card && !lnk && !sh && !gal && !is(p, "p.msg")) no();
      if (!sh && !out && !p.classList.contains("in")) no();
      if (quote && (quote.text == null || !sh && quote.side !== (out ? "out" : "in"))) no();
      m = newMsg("", ""); m.faces = [];
      var name = "";
      if (card) name = cardBack(p, m);
      else if (lnk) name = linkBack(p, m);
      else if (gal) { if (gal.rest.length) no(); name = gal.name; galleryInto(m, gal); }
      else {
        var ns = inl(p); name = labelOf(ns);
        if (sh) { m.shared = true; m.storyText = textBack(ns); if (shMe) m.sharedMeOld = true; }
        else if (p.classList.contains("voice")) m.voice = voiceBack(ns);
        else { m.text = textBack(ns); if (editNext) { m.edited = true; editedBack(m); editNext = null; } }
      }
      if (!sh) lastBubble = { m: m, out: out };
      if (who) m.from = who.id;
      else if (out) m.from = owner(b, name).id;
      else if (!name) no();
      else if (sh) shared.push([m, name]); // whose it is waits until the phone's owner is known
      else m.from = personByName(name, true).id;
      if (quote) { replies.push([m, quote]); quote = null; }
      b.msgs.push(m);
    }
    kids(body).forEach(function (n) {
      if (!is(n, "div.row")) { line(n, null); return; }
      var rk = kids(n), pf = is(rk[0], "p.avatar") ? rk.shift() : null, wp = rk[0], who;
      if (!pf) b.pics = false;
      if (is(wp, "p.who")) { rk.shift(); who = igPerson(wp); }
      else if (is(wp, "p.reply")) {
        // a row starting with a reply has no name line: the name is in "RoseLandry replied to ..."
        var rn = noHide(wp).textContent.match(/^(.+?) replied(?: to |$)/), sl = pf && slugIn(pf); if (!rn) no();
        who = sl ? personBySlug(sl) : S.cast.filter(function (x) { return (isProfile(x) || reusable(x)) && igName(x) === rn[1]; })[0];
        if (!who) { who = freshChar(rn[1]); if (igName(who) !== rn[1]) who.ighandle = rn[1]; }
      } else no();
      looks(who, pf);
      rk.forEach(function (p) { line(p, who); });
    });
    if (quote) no();
    // a shared post outside a row: in a group it's always the POV character's, and in a chat between two it goes by the hidden name
    shared.forEach(function (x) {
      var me = char(b.pov);
      x[0].from = (me && (b.group || nameOf(me) === x[1]) ? me : b.group ? owner(b, x[1]) : personByName(x[1], true)).id;
    });
    // each reply answers the latest message before it that says what the quote says (the wording is checked when it's built again)
    replies.forEach(function (x) {
      var before = b.msgs.slice(0, b.msgs.indexOf(x[0])).reverse(), q = x[1];
      var same = function (y) { return ["postBy", "postAcc", "postImg", "postDesc", "postCap"].every(function (k) { return t(y[k]) === t(q.post[k]); }) && !y.postReel === !q.post.postReel; };
      var hit = before.filter(function (y) { return char(y.from) && (q.post ? y.hasPost && same(y) : (y.from === b.pov) === q.mine && (q.pic ? imsgThumb(y) && imsgQuoteKey(y) === q.pic : igdmQuote(y) === q.text)); })[0];
      if (!q.post && !q.name) x[0].qOld = true;
      if (hit) { x[0].replyTo = hit.id; if (!q.post && !q.pic && imsgThumb(hit)) x[0].qPlain = true; return; }
      // a quote of nothing in the chat: a message from before it starts, its words only. Who sent it comes from the "replied to" line
      if (q.post || q.pic || !t(q.text)) no();
      var rt = (q.line.match(/ replied to (.+)$/) || [])[1], nm = function (c) { return b.group ? igName(c) : nameOf(c); };
      var qc = q.mine ? char(b.pov) : q.name ? S.cast.filter(function (c) { return c.id !== b.pov && (nameOf(c) === q.name || igName(c) === q.name); })[0] : rt === "themself" || rt === "yourself" ? char(x[0].from) : S.cast.filter(function (c) { return c.id !== b.pov && nm(c) === rt; })[0];
      if (!qc) no();
      x[0].replyTo = "ext"; x[0].qWho = qc.id; x[0].qText = q.text;
    });
    // the header: the app screen's buttons, the pictures, the name and tick, then the line under it
    var hk = kids(head), pics = [];
    if (is(hk[0], "span.back")) {
      // the back arrow first and the buttons last
      if (!is(hk[1], "span.hide") || !is(hk[hk.length - 1], "span.btns") || !is(hk[hk.length - 2], "span.hide")) no();
      b.app = true; hk = hk.slice(2, -2);
    }
    if (is(hk[0], "span.avatars")) { pics = kids(hk.shift()); if (pics.length !== 2) no(); b.group = true; }
    else if (is(hk[0], "span.avatar")) pics = [hk.shift()];
    b.headPic = pics.length > 0;
    if (!is(hk[0], "span.chat-name") || !is(hk[1], "span.hide") || hk[1].textContent !== " - ") no();
    var name = kids(hk[0]), sub = hk.slice(2);
    if (sub.length > 1 || sub.length && !is(sub[0], "span")) no();
    b.sub = sub.length ? sub[0].textContent : "";
    mine.forEach(function (x) { x.from = (char(b.pov) || no()).id; });
    if (is(name[name.length - 1], "span.lock") && /(?:^|\s)pfp-/.test(name[name.length - 1].className)) name.pop(); // from the profile
    if (is(name[name.length - 1], "span.igdm-drop")) { if (!b.group || kids(name.pop()).length) no(); }
    else if (b.group) b.chev = false;
    if (name.length > 2 && is(name[name.length - 1], "span.tick") && is(name[name.length - 2], "span.hide")) { b.tick = true; name = name.slice(0, -2); }
    // a call in a chat between two with no one else talking: the caller is the person in the header
    if (callers.length) { var co = others(b), cw = b.group ? no() : co.length === 1 ? co[0] : co.length ? no() : name.length === 1 && is(name[0], "span.handle") ? igPerson(name[0]) : personByName(name.map(function (n) { return n.textContent; }).join(""), true); callers.forEach(function (x) { x.from = cw.id; }); }
    var o = others(b);
    if (name.length === 1 && is(name[0], "span.handle") && !b.group) { if (igPerson(name[0]) !== o[0]) no(); }
    else {
      b.title = name.map(function (n) { return n.textContent; }).join("");
      // the other person's username: someone new to the cast gets it as their Instagram username
      if (!b.group && o[0] && !isProfile(o[0]) && !/…$/.test(b.title) && (igName(o[0]) === b.title || fresh.indexOf(o[0].id) >= 0)) { if (igName(o[0]) !== b.title) o[0].ighandle = b.title; b.title = ""; }
      if (b.group && b.title === "Group chat") b.title = "";
    }
    if (!b.group && o[0]) looks(o[0], pics[0]);
    if (b.group && pics.length === 1) { b.gpHead = true; gpBack(b, pics[0]); pics = []; } // a group's own picture, in place of the two faces
    b.faces = pics.map(function (p) { return byCircle(p).id; });
    // whoever's picked automatically doesn't need picking
    var auto = igdmFaces(Object.assign({}, b, { faces: [] })).map(function (c) { return c.id; });
    if (auto.join() === b.faces.join()) b.faces = [];
    // a "replied to" line typed differently from what the builder would write keeps its words
    replies.forEach(function (x) { if (!x[1].post && x[1].line !== igdmReplied(b, x[0], b.msgs.filter(function (y) { return y.id === x[0].replyTo; })[0] || extQuote(x[0]))) x[0].replyLine = x[1].line; });
    return b;
  };

  // a number on a tweet's button, without its icon and hidden words
  function countOf(el) { var c = el.cloneNode(true); c.querySelectorAll(".hide, .ic, .on").forEach(function (x) { x.remove(); }); return words(c); }
  function noHide(el) { var c = el.cloneNode(true); c.querySelectorAll(".hide").forEach(function (x) { x.remove(); }); return c; }
  // who posted a tweet, from its top line
  function tweeter(top, m) {
    var nm = top.querySelector(".who"), hd = top.querySelector(".tw-handle"), pf = top.querySelector(".avatar"); if (!nm || !hd || !pf) no();
    var ps = nm.querySelector("span.name[class*=pfp-]"), c;
    if (ps) {
      c = personBySlug(ps.className.match(/pfp-([a-z0-9-]+)/)[1]);
      var acc = ps.className.match(/(?:^|\s)acc-([a-z0-9-]+)/); m.acc = acc ? acc[1] : "";
      if (!acc) {
        var hn = nm.querySelector(".hide"), hh = hd.querySelector(".hide");
        if (hn && hn.textContent !== twName(c)) learn(c, "tw", "name", hn.textContent);
        if (hh && hh.textContent.replace(/^@/, "") !== twHandle(c)) learn(c, "tw", "handle", hh.textContent.replace(/^@/, ""));
      }
    } else {
      // the name typed in a plain span (cut short with ... when it's long), or just typed
      var sp = nm.querySelector(":scope > span:not([class])"), nx = nm.cloneNode(true); nx.querySelectorAll(".ic, .tick, .hide").forEach(function (x) { x.remove(); });
      m.nameSpan = !!sp; c = personByName(sp ? sp.textContent : nx.textContent.trim(), false);
      var h = hd.textContent.replace(/^@/, "");
      if (fresh.indexOf(c.id) >= 0 && h !== nameOf(c).replace(/\s+/g, "")) c.handle = h;
      looks(c, pf);
    }
    m.verified = !!nm.querySelector(".tick");
    // a padlock or fan line from a profile comes from the profile: only typed ones are the tweet's own
    m.locked = !!top.querySelector(".lock:not([class*=pfp-])");
    var tm = top.querySelector(".time"); m.time = tm ? tm.textContent.replace(/^·\s*/, "") : "";
    var fan = top.querySelector(".tw-account-label:not([class*=pfp-]), span.label:not([class*=pfp-])");
    m.noLabel = isProfile(c) && !top.querySelector(":scope > span.label[class*=pfp-]");
    if (fan) { if (fan.classList.contains("tw-account-label")) m.fanOld = true; m.fanMask = !!fan.querySelector(".ic-tw-fan"); var fc = fan.cloneNode(true); fc.querySelectorAll(".ic").forEach(function (x) { x.remove(); }); m.fan = words(fc); }
    return c;
  }
  // a tweet's video still: one picture straight inside
  function stillBack(p, m) {
    var k = kids(p); if (k.length !== 1 || !is(k[0], "img")) no();
    m.vidMode = "still"; m.vPic = k[0].getAttribute("src"); m.vAlt = k[0].getAttribute("alt") || ""; m.vLand = k[0].classList.contains("landscape");
  }
  function tweetBack(b, div, kind) {
    var ks = kids(div), m = newMsg("", "");
    ["hasPoll", "hasQuote", "hasNote", "hasPics", "hasVideo", "hasLink"].forEach(function (k) { m[k] = false; });
    m.likeClick = false; m.views = "-";
    var replying = kind === "reply" && is(ks[0], "p.reply") ? ks.shift().textContent.replace(/^Replying to @/, "") : null;
    if (!is(ks[0], "p.top")) no();
    var c = tweeter(ks.shift(), m); m.from = c.id;
    if (replying !== null) {
      var to = b.msgs.slice().reverse().filter(function (x) { var xc = char(x.from); return xc && twHandle(xc, accOf(xc, x.acc, "tw")) === replying; })[0];
      if (!to) no();
      m.replyTo = to.from;
    }
    if (is(ks[0], "p.tw-label")) m.label = ks.shift().textContent;
    if (kind === "reply" ? is(ks[0], "p") && !ks[0].className : is(ks[0], "p.text")) m.text = textBack(inl(ks.shift()));
    pollBack(ks, m);
    if (is(ks[0], "p.photos.video")) { m.hasVideo = true; stillBack(ks.shift(), m); }
    else if (is(ks[0], "div.photos.video")) {
      m.hasVideo = true; var f = ks[0].querySelector("iframe, video"); if (!f) no();
      m.vUrl = f.getAttribute("src"); m.vTitle = f.getAttribute("title") || ""; m.vVert = ks[0].classList.contains("vertical");
      var vd = ks.shift().querySelector(".video-desc"); if (vd) m.vDesc = words(vd).replace(/^\[|\]$/g, "");
    } else if (is(ks[0], "p.photos")) {
      m.hasPics = true;
      var med = ks.shift(), cells = med.querySelectorAll(".photo");
      m.photos = (cells.length ? Array.prototype.slice.call(cells) : [med]).map(function (cell) {
        var img = cell.querySelector("img");
        return img ? { url: img.getAttribute("src"), alt: img.getAttribute("alt") || "", desc: "", land: img.classList.contains("landscape") } : { url: "", alt: "", desc: words(cell).replace(/^\[|\]$/g, ""), land: false };
      });
    }
    if (is(ks[0], "p.tw-warn")) { m.warn = true; ks.shift(); }
    if (is(ks[0], "div.link-card")) twLinkBack(ks.shift(), m);
    if (is(ks[0], "p.quote")) {
      m.hasQuote = true;
      var qn = inl(ks.shift()), qb = qn.shift(); if (!is(qb, "b")) no();
      m.qName = qb.textContent;
      if (qn[0] && qn[0].nodeType === 3 && !qn[0].nodeValue.trim()) qn.shift();
      if (is(qn[0], "span.tw-handle")) m.qHandle = qn.shift().textContent.replace(/^@/, "");
      if (!is(qn[0], "br")) no(); qn.shift();
      m.qText = textBack(qn);
    }
    if (is(ks[0], "p.tw-note")) {
      m.hasNote = true;
      var nn = inl(ks.shift()), nl = nn[nn.length - 1];
      // a real link at the end is the note's own link box
      if (nl && is(nl, "a[href]:not(.tl)")) { m.noteLink = nl.textContent; m.noteHref = nl.getAttribute("href"); nn.pop(); }
      m.note = textBack(nn);
    }
    if (is(ks[0], "p.tw-date")) m.date = ks.shift().textContent;
    var st = ks.shift(); if (!is(st, "div.stats") || ks.length) no();
    kids(st).forEach(function (x) {
      var ic = x.querySelector(".ic"), what = ic ? (ic.className.match(/ic-tw-(\w+)/) || [])[1] : ""; if (!what) no();
      if (what === "reply") m.replies = countOf(x);
      else if (what === "repost") { if (x.classList.contains("locked")) { if (!m.locked) m.noRepost = true; } else { m.reposted = x.classList.contains("reposted"); m.reposts = countOf(x); } }
      else if (what === "like") {
        if (is(x, "details")) { m.likeClick = true; m.liked = x.open; var off = x.querySelector(".off"); m.likes = off ? words(off) : ""; }
        else { m.liked = x.classList.contains("liked"); m.likes = countOf(x); }
      } else if (what === "views") m.views = countOf(x);
      else if (what === "bookmark") { if (is(x, "details")) { m.saveClick = true; m.saved = x.open; } else m.saved = x.classList.contains("saved"); }
      else if (what !== "share") no();
    });
    return m;
  }
  // a poll in a tweet or a Tumblr post: still open, finished, tappable, or the reader picks
  function votedIn(o, bar) {
    if (!pollTb) return !!bar.querySelector(".voted");
    var v = o.querySelector(":scope > .voted"); if (!v) return false;
    var c = slugIn(v) ? personBySlug(slugIn(v)) : byCircle(v); if (pollTb.who && pollTb.who !== c) no(); pollTb.who = c; return true;
  }
  // a results line's words: in Twitter/X's bar span; on Tumblr typed straight in (older HTML: in a tb-bar span, which it keeps)
  function pollBar(o, m) {
    if (!pollTb) return o.querySelector(".tw-bar");
    var b = o.querySelector(":scope > .tb-bar"); if (b) { m.pollBarOld = true; return b; }
    var d = document.createElement("span"), n = o.firstChild;
    while (n && n.nodeType === 3) { d.appendChild(n.cloneNode(true)); n = n.nextSibling; }
    return d.textContent ? d : null;
  }
  function pollBack(ks, m) {
    // older Twitter/X HTML, from before the 5% bar: a small result on another size keeps it
    if (!pollTb && ks[0]) {
      var rs = ks.filter(function (k) { return is(k, "p.opt.results"); });
      if (is(ks[0], "details.vote, div.poll")) rs = Array.prototype.slice.call(ks[0].querySelectorAll("p.opt.results"));
      if (rs.some(function (o) { var pc = o.querySelector(".pct"), v = pc ? parseFloat(pc.textContent) : NaN; return !isNaN(v) && pollSize(v) === 5 && !o.classList.contains("p5"); })) m.pollNo5 = true;
    }
    // a poll: still open, or with its results
    if (is(ks[0], "p.opt")) {
      m.hasPoll = true;
      var lines = [], res = ks[0].classList.contains("results");
      while (is(ks[0], "p.opt")) {
        var o = ks.shift();
        if (!res) { lines.push(o.textContent); continue; }
        var bar = pollBar(o, m), pct = o.querySelector(".pct"); if (!bar || !pct) no();
        if (votedIn(o, bar)) { m.pollShowVote = true; m.pollVoted = String(lines.length); }
        lines.push(noHide(bar).textContent.replace(/\s*✓$/, "") + " " + pct.textContent);
      }
      m.poll = lines.join("\n"); m.pollKind = res ? "results" : "open";
      if (is(ks[0], "p.pollinfo")) m.pollinfo = ks.shift().textContent;
    }
    // a poll readers can tap: the open poll, and the results with their vote once tapped
    if (is(ks[0], "details.vote")) {
      m.hasPoll = true; m.pollKind = "tap"; m.pollTap = true;
      var dv = ks.shift(), sum = dv.querySelector("summary"); if (!sum) no();
      var si = sum.querySelector(".pollinfo"); if (si) m.pollinfo = si.textContent;
      var ai = dv.querySelector(":scope > p.pollinfo"); m.pollAfter = ai && ai.textContent !== (m.pollinfo ? m.pollinfo.replace(/\d[\d,]*/, bumpCount) : "") ? ai.textContent : "";
      m.poll = Array.prototype.map.call(dv.querySelectorAll(":scope > p.opt"), function (o, i) {
        var bar = pollBar(o, m), pct = o.querySelector(".pct"); if (!bar || !pct) no();
        if (votedIn(o, bar)) m.pollVote = String(i);
        return noHide(bar).textContent.replace(/\s*✓$/, "") + " " + pct.textContent;
      }).join("\n");
    }
    // a poll where the reader picks: each option opens its own copy of the results
    if (is(ks[0], "div.poll")) {
      m.hasPoll = true; m.pollKind = "tap"; m.pollTap = true; m.pollVote = "pick";
      var pk = kids(ks.shift()), tail = is(pk[pk.length - 1], "p.pollinfo") ? pk.pop() : null; m.pollinfo = tail ? tail.textContent : "";
      var names = [], rows = [], infos = [];
      pk.forEach(function (d, i) {
        var dk = kids(d); if (!is(d, "details.pick") || !is(dk[0], "summary.opt") || !is(dk[1], "div.poll-results") || dk.length !== 2) no();
        names.push(dk[0].textContent);
        var rk = kids(dk[1]), inf = is(rk[rk.length - 1], "p.pollinfo") ? rk.pop().textContent : "";
        infos.push(inf === (m.pollinfo ? m.pollinfo.replace(/\d[\d,]*/, bumpCount) : "") ? "" : inf);
        rows.push(rk.map(function (o) { var pc = o.querySelector(".pct"); if (!is(o, "p.opt.results") || !pc) no(); if (pollTb) { pollBar(o, m); votedIn(o, null); } return pc.textContent.replace(/%$/, ""); }));
      });
      m.poll = names.map(function (x, j) { return x + " " + rows[0][j] + "%"; }).join("\n");
      m.pollPick = rows; m.pollPickInfo = infos;
    }
  }
  function twLook(b, c) { if (c === "twc20") { b.era = "tw2020"; return true; } }
  READERS.twone = function (els) {
    var b = newBlock("twone"); settings(b, els[0], "tw", function (c) { return c === "post"; });
    // single tweets have no look class: the Twitter (2020 to 2023) look says "retweets" where X says "reposts"
    if (els.some(function (el) { return Array.prototype.some.call(el.querySelectorAll(".stat.reposts > .hide"), function (h) { return h.textContent === " retweets"; }); })) b.era = "tw2020";
    els.forEach(function (el) { b.msgs.push(tweetBack(b, el, "feed")); });
    return b;
  };
  READERS.tw = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var app = el.classList.contains("app"), b = newBlock(app ? "twfeed" : "twthread");
    settings(b, el, "tw-feed", function (c) { return twLook(b, c) || app && c === "app"; });
    var ks = kids(el), sc = ks.shift(); if (!is(sc, "div.app-screen")) no();
    var inner = kids(sc), me = null;
    if (app) {
      var top = is(inner[0], "p.header") ? inner.shift() : null;
      if (top) me = top.querySelector(".tw-me"); else b.twTop = "none";
      if (top && top.querySelector(":scope > span.logo.bird")) b.twBird = true;
      if (top && is(inner[0], "p.tabs")) b.tabs = Array.prototype.slice.call(inner.shift().querySelectorAll(".tab")).slice(2).map(function (x) { return x.textContent; }).join("\n");
      inner.forEach(function (d) { if (!is(d, "div.mob.tw")) no(); b.msgs.push(tweetBack(b, d, "feed")); });
      // whose phone: a profile from its class, or whoever has that picture
      var ms = me && slugIn(me);
      if (ms) b.pov = personBySlug(ms).id;
      else if (me) b.pov = byCircle(me).id;
    } else {
      inner.forEach(function (d, i) { if (!is(d, i ? "div.mob.tw-reply" : "div.mob.tw")) no(); b.msgs.push(tweetBack(b, d, i ? "reply" : "main")); });
      b.bar = is(ks[0], "p.reply-bar") ? (ks.shift(), "empty") : "none";
      if (b.msgs[0]) b.pov = b.msgs[0].from;
    }
    if (ks.length) no();
    return b;
  };

  // ---------- reading Classic Twitter back ----------
  function twcBack(b, div, yr, inFeed) {
    var ks = kids(div), m = newMsg("", "");
    ["hasPoll", "hasQuote", "hasNote", "hasPics", "hasVideo", "hasLink"].forEach(function (k) { m[k] = false; });
    m.likeClick = false; m.views = "-"; m.noMenu = true;
    m.big = div.classList.contains("big"); m.chain = div.classList.contains("link");
    if (m.chain && yr !== "16") no();
    function label(p) {
      var ic = kids(p)[0], like = is(ic, "span.ic.ic-tw-like"); if (!like && !is(ic, "span.ic.ic-tw-repost")) no();
      m.labelIcon = like ? "like" : ""; var c = p.cloneNode(true); c.querySelector(".ic").remove(); m.label = c.textContent.replace(/^\s/, "");
    }
    if (yr === "16" && is(ks[0], "p.tw-label")) label(ks.shift());
    if (!is(ks[0], "p.top")) no();
    var top = ks.shift(), menu = top.querySelector(":scope > .menu");
    if (menu) { if (yr !== "16") no(); m.noMenu = false; menu.remove(); }
    // a profile's hidden name and handle can differ in an older era (the name then isn't the one in their profile now)
    var hn0 = top.querySelector(".who span.name[class*=pfp-] > .hide"), hh0 = top.querySelector(".tw-handle span.handle[class*=pfp-] > .hide");
    var c = tweeter(top, m); m.from = c.id;
    if (isProfile(c)) {
      var acc0 = accOf(c, m.acc, "tw");
      if (hn0 && hn0.textContent !== twName(c, acc0)) m.hideName = hn0.textContent;
      if (hh0 && hh0.textContent.replace(/^@/, "") !== twHandle(c, acc0)) m.hideHandle = hh0.textContent.replace(/^@/, "");
    }
    if (top.querySelector(".tick, .ic-verified")) m.verified = true;
    if (top.querySelector(".lock, .tw-account-label")) no();
    if (yr === "16" && is(ks[0], "p.reply")) {
      var rp = ks.shift(); m.replying = Array.prototype.map.call(rp.querySelectorAll(".fake-link"), function (x) { return x.textContent; }).join(" ");
    }
    if (is(ks[0], "p.text")) m.text = textBack(inl(ks.shift()));
    // pictures from 2016 only: anything else made with the extra CSS stays as it is
    if (is(ks[0], "p.photos:not(.video)")) {
      var ph = ks.shift(), im = kids(ph), pn = { "photos": 1, "photos two": 2, "photos three": 3, "photos four": 4 }[ph.className];
      if (yr !== "16" || !pn || im.length !== pn) no();
      if (pn > 1) im = im.map(function (sp) { var x = kids(sp); if (!is(sp, "span.photo") || x.length !== 1) no(); return x[0]; });
      m.hasPics = true; m.photos = im.map(function (x) {
        if (!is(x, "img, span.img-desc")) no();
        return is(x, "img") ? { url: x.getAttribute("src"), alt: x.getAttribute("alt") || "", desc: "", land: x.classList.contains("landscape") } : { url: "", alt: "", desc: words(x).replace(/^\[|\]$/g, ""), land: false };
      });
    }
    if (yr === "16" && is(ks[0], "p.photos.video")) {
      var vp = ks.shift(), vk = kids(vp); if (vp.className.replace(/ vertical$/, "") !== "photos video" || vk.length !== 1) no();
      m.hasVideo = true;
      if (is(vk[0], "img")) { m.vidMode = "still"; m.vPic = vk[0].getAttribute("src"); m.vAlt = vk[0].getAttribute("alt") || ""; m.vLand = vk[0].classList.contains("landscape"); }
      else { m.vidMode = ""; dcVideoBack(vp, m, "vUrl", "vTitle"); if (is(ks[0], "p.video-desc")) m.vDesc = words(ks.shift()).replace(/^\[|\]$/g, ""); }
    }
    if (yr === "16" && is(ks[0], "div.link-card")) twLinkBack(ks.shift(), m);
    if (yr === "12" && is(ks[0], "p.tw-label")) label(ks.shift());
    if (yr === "12" && is(ks[0], "p.tw-details")) { if (ks.shift().textContent !== "Details") no(); m.details = true; }
    if (yr === "16" && is(ks[0], "div.quote")) {
      var qk = kids(ks.shift()), qt = qk[0] && kids(qk[0]);
      if (!is(qk[0], "p.top") || !is(qk[1], "p.text") || qk.length !== 2 || !is(qt[0], "span.who") || !is(qt[1], "span.tw-handle") || qt.length !== 2) no();
      m.hasQuote = true; m.qName = qt[0].textContent; m.qHandle = qt[1].textContent.replace(/^@/, ""); m.qText = textBack(inl(qk[1]));
    }
    if (is(ks[0], "p.tw-date")) { if (!m.big) no(); m.date = ks.shift().textContent; }
    if (is(ks[0], "p.counts")) {
      if (!m.big) no();
      var cn = ks.shift(), bs = cn.querySelectorAll("b");
      Array.prototype.forEach.call(bs, function (x) { var w = x.nextSibling && x.nextSibling.nodeValue || ""; if (/Retweets/.test(w)) m.reposts = x.textContent; else m.likes = x.textContent; });
    }
    if (is(ks[0], "div.stats")) {
      if (yr === "12" && !m.big) m.twcStats = true;
      kids(ks.shift()).forEach(function (x) {
        var ic = x.querySelector(".ic"), what = ic ? (ic.className.match(/ic-tw-(\w+)/) || [])[1] : ""; if (!what) no();
        if (what === "reply") m.replies = m.big || yr === "12" ? "" : countOf(x);
        else if (what === "repost") { m.reposted = x.classList.contains("reposted"); if (!m.big && yr === "16") m.reposts = countOf(x); }
        else if (what === "like") {
          if (is(x, "details")) { m.likeClick = true; m.liked = x.open; var off = x.querySelector(".off"); if (!m.big) m.likes = off ? words(off) : ""; }
          else { m.liked = x.classList.contains("liked"); if (!m.big) m.likes = countOf(x); }
        } else if (what === "share") m.twcShare = yr === "16";
        else if (what !== "mail") no();
      });
    } else if (m.big) no();
    else if (yr === "16") m.noStats = true;
    if (yr === "12" && m.big) {
      if (is(ks[0], "p.reply-bar")) { var rt = ks.shift().textContent; if (rt !== "Reply to " + nameOf(c)) b.barText = rt; b.bar = "empty"; }
      else b.bar = "none";
    }
    if (ks.length) no();
    if (!m.big || yr === "16") { /* the time only shows on a tweet that isn't opened */ }
    m.time = m.time.replace(/^·\s*/, "");
    return m;
  }
  READERS.twc = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var yr = el.classList.contains("twc12-feed") ? "12" : "16", b = newBlock("twfeed");
    b.era = "tw20" + yr;
    settings(b, el, "twc" + yr + "-feed", function (c) { return c === "app"; });
    if (yr === "12" && b.theme) no();
    var ks = kids(el), sc = ks.shift(); if (!is(sc, "div.app-screen")) no();
    var inner = kids(sc), thread = false;
    b.header = "none";
    if (is(inner[0], "p.header")) {
      var hd = inner.shift(), hk = kids(hd), ti = hd.querySelector(".twc-title"); if (!ti) no();
      b.header = "simple";
      thread = is(hk[0], "span.icon.ic-back");
      if (thread) b.type = "twthread";
      else if (yr === "16") { var ms = slugIn(hd); if (ms) b.pov = personBySlug(ms).id; else if (is(hk[0], "span.tw-me")) b.pov = byCircle(hk[0]).id; }
      var def = thread ? "Tweet" : "Home"; b.title = ti.textContent === def ? "" : ti.textContent;
      b.twcBird = ti.classList.contains("bird");
    }
    b.bar = "none";
    inner.forEach(function (d) {
      if (is(d, "p.reply-bar")) {
        var last = b.msgs[b.msgs.length - 1]; if (yr !== "16" || !last || !last.big || b.bar !== "none") no();
        b.bar = "empty"; var rt = d.textContent; if (rt !== "Tweet your reply") b.barText = rt; return;
      }
      if (!is(d, "div.mob.twc" + yr + ".post")) no();
      Array.prototype.forEach.call(d.classList, function (c) { if (["mob", "twc" + yr, "post", "big", "link"].indexOf(c) < 0) no(); });
      b.msgs.push(twcBack(b, d, yr, true));
    });
    if (b.msgs.some(function (m) { return m.big; })) b.type = "twthread";
    if (yr === "12" && !b.msgs.some(function (m) { return m.big; })) b.bar = "none";
    b.twcNav = is(ks[0], "p.nav") ? (ks.shift(), true) : false;
    if (t(b.badge) === "" && el.querySelector(":scope > p.nav .badge")) b.badge = words(el.querySelector(":scope > p.nav .badge")).replace(/^\(|\)$/g, "");
    if (ks.length) no();
    if (!b.pov && b.msgs[0]) b.pov = b.msgs[0].from;
    return b;
  };
  READERS.twcone = function (els) {
    var yr = els[0].classList.contains("twc12") ? "12" : "16", b = newBlock("twone");
    b.era = "tw20" + yr;
    settings(b, els[0], "twc" + yr, function (c) { return c === "post" || c === "big" || c === "link"; });
    if (yr === "12" && b.theme) no();
    els.forEach(function (el) { b.msgs.push(twcBack(b, el, yr, false)); });
    b.bar = b.msgs.some(function (m) { return m.big; }) && yr === "12" ? b.bar : "none";
    return b;
  };

  // Instagram: someone by their username, a profile's class, or the picture they have
  function igPerson(el) {
    var ps = is(el, "[class*=pfp-]") ? el : el.querySelector("[class*=pfp-]");
    if (ps) {
      var pc = personBySlug(ps.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/)[1]), ph = ps.querySelector(".hide");
      if (ph && !/(?:^|\s)acc-/.test(ps.className) && is(ps, ".handle") && ph.textContent !== igName(pc)) learn(pc, "ig", "handle", ph.textContent);
      return pc;
    }
    var nm = words(noHide(el)), c = S.cast.filter(function (x) { return reusable(x) && igName(x) === nm; })[0];
    if (!c) { c = freshChar(nm); if (igName(c) !== nm) c.ighandle = nm; }
    return c;
  }
  function byCircle(el) {
    var s = slugIn(el); if (s || el.querySelector("[class*=pfp-]")) return personBySlug(s);
    var c = S.cast.filter(function (x) { return canon(circle(el.className.replace(/\s*colour\d+/, ""), x, null)) === canon(el.outerHTML); })[0];
    if (c) return c;
    // someone only seen as a picture: they're added to the cast with their initials as their name
    // (a picture's description that starts the usual way gives a name: "Profile picture of Sam, a cat" is Sam)
    var im = el.querySelector("img"), am = im && (im.getAttribute("alt") || "").match(/^Profile picture of ([^,.;:(]{1,30})(?:[,.;:(]|$)/);
    c = freshChar(words(el) || (am && t(am[1])) || "Someone"); looks(c, el);
    return c;
  }
  function igPostBack(b, div) {
    var ks = kids(div), m = newMsg("", "");
    m.likesLine = "count"; m.faces = []; m.tags = []; m.collabs = []; m.follow = ""; m.shape = "";
    var top = ks.shift(); if (!is(top, "p.top")) no();
    var ns = kids(top), k = 0, pend = false;
    function take(sel) { if (is(ns[k], sel)) return ns[k++]; return null; }
    function marks() { // a tick and a padlock after a name
      var tick = false, lock = false;
      while (is(ns[k], "span.hide") && is(ns[k + 1], "span.tick, span.lock")) { if (ns[k + 1].classList.contains("tick")) tick = true; else lock = true; k += 2; }
      if (is(ns[k], "span.lock") && /(?:^|\s)pfp-/.test(ns[k].className)) k++; // a profile's padlock comes from the profile
      return { tick: tick, lock: lock };
    }
    if (!take("span.menu")) no();
    if (take("span.follow.btn")) m.follow = "button";
    var col = take("span.avatars"), pic = col ? col.querySelector(".avatar") : take("span.avatar"); if (!pic) no();
    m.story = pic.classList.contains("story");
    var nw = take("span.who"), nm = nw && kids(nw).length === 1 ? kids(nw)[0] : no();
    // a name typed over a profile's picture (often cut short with "…") belongs to that profile
    var c = nm.nodeType === 3 && slugIn(pic) ? (m.nameAs = nm.nodeValue.trim(), personBySlug(slugIn(pic))) : nm.nodeType === 3 ? (function () { var x = S.cast.filter(function (x) { return reusable(x) && igName(x) === nm.nodeValue.trim(); })[0]; if (!x) { x = freshChar(nm.nodeValue.trim()); if (igName(x) !== nm.nodeValue.trim()) x.ighandle = nm.nodeValue.trim(); } return x; })() : igPerson(nm);
    if (nm.nodeType === 1) m.noCut = true; // a profile's name in full, not cut short
    var acc = nm.nodeType === 1 && nm.className.match(/(?:^|\s)acc-([a-z0-9-]+)/); m.acc = acc ? acc[1] : "";
    // an extra account the profile here doesn't list yet (like one from the Megaskin's own profiles): add it, with its username
    if (m.acc && isProfile(c) && !accOf(c, m.acc, "ig")) { var ah = nm.querySelector(".hide"); c.prof.accounts.push({ acc: m.acc, app: "ig", pic: "", name: "", handle: ah ? ah.textContent : "", sq: false }); }
    looks(c, pic); m.from = c.id;
    var mk = marks(); m.verified = mk.tick; m.locked = mk.lock;
    if (col) {
      // "and" someone, or "and 2 others" with their names hidden
      var pics = col.querySelectorAll(".avatar"), andT = ns[k++];
      if (!andT || andT.nodeType !== 3) no();
      if (/^and \d+ others$/.test(andT.nodeValue.trim())) {
        var hid = take("span.hide"), hm = hid && hid.textContent.match(/^ \((.*)\)( - )?$/); if (!hm) no();
        pend = !!hm[2];
        m.collabs = hm[1].split(", ").map(function (n) {
          var x = S.cast.filter(function (y) { return (isProfile(y) || reusable(y)) && igName(y) === n; })[0] || (function () { var f = freshChar(n); if (igName(f) !== n) f.ighandle = n; return f; })();
          return { who: x.id, tick: false };
        });
        looks(char(m.collabs[0].who), pics[1]);
      } else {
        if (andT.nodeValue.trim() !== "and") no();
        var rw = take("span.who"), rest = rw && kids(rw).length === 1 ? kids(rw)[0] : no();
        var cas = rest.nodeType === 3 && slugIn(pics[1]) ? rest.nodeValue.trim() : "";
        var co = cas ? personBySlug(slugIn(pics[1])) : rest.nodeType === 3 ? (function () { var n = rest.nodeValue.trim(), x = S.cast.filter(function (y) { return reusable(y) && igName(y) === n; })[0]; if (!x) { x = freshChar(n); if (igName(x) !== n) x.ighandle = n; } return x; })() : igPerson(rest);
        looks(co, pics[1]);
        m.collabs = [{ who: co.id, tick: marks().tick, as: cas }];
      }
    }
    // after the names, each part comes after a hidden " - " (already read with the names of "2 others")
    function sepThen(sel) {
      if (pend && is(ns[k], sel)) { pend = false; return ns[k++]; }
      if (!pend && is(ns[k], "span.hide") && is(ns[k + 1], sel)) { k += 2; return ns[k - 1]; }
      return null;
    }
    if (sepThen("span.follow")) m.follow = "link";
    var u = sepThen("span"); if (u) { u = u.textContent; m.song = /^♫ /.test(u); m.under = u.replace(/^♫ /, ""); }
    if (pend || k !== ns.length) no();
    // the photo, or a carousel of them
    m.vidMode = "";
    if (is(ks[0], "p.photo.real.video") && !ks[0].querySelector(":scope > img")) {
      var pv = ks.shift(); dcVideoBack(pv, m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real";
      if (is(ks[0], "p.video-desc")) m.vDesc = words(ks.shift()).replace(/^\[|\]$/g, "");
      var vs = (pv.className.match(/(?:^|\s)(square|portrait)(?:\s|$)/) || [])[1]; m.shape = vs === "square" ? "sq" : vs || ""; m.photos = [];
    } else if (is(ks[0], "p.photo, div.ig-carousel")) {
      if (is(ks[0], "p.photo.video")) m.vidMode = "still";
      var pe = ks.shift(), phs = is(pe, "p") ? [pe] : Array.prototype.slice.call(pe.querySelectorAll(".photo"));
      var shape = (phs[0].className.match(/(?:^|\s)(square|portrait)(?:\s|$)/) || [])[1]; m.shape = shape === "square" ? "sq" : shape || "";
      m.photos = phs.map(function (x) {
        var img = x.querySelector("img");
        return img ? { url: img.getAttribute("src"), alt: img.getAttribute("alt") || "", desc: "", land: img.classList.contains("landscape") } : { url: "", alt: "", desc: words(x).replace(/^\[|\]$/g, ""), land: false };
      });
    }
    if (is(ks[0], "details.ig-tagged")) {
      m.tags = Array.prototype.map.call(ks.shift().querySelectorAll("p.ig-person"), function (p) {
        var fb = p.querySelector(".ig-following"), pc = p.querySelector(".avatar"), hn = p.querySelector(".handle"); if (!pc || !hn) no();
        var pn = p.querySelector(".ig-person-name"), who;
        if (hn.querySelector("[class*=pfp-]") || is(hn, "[class*=pfp-]") || !pn) who = igPerson(hn);
        else { // a one-off: their name, and their username if it isn't the usual one made from it
          var h = words(hn), n = words(pn);
          who = S.cast.filter(function (x) { return reusable(x) && nameOf(x) === n && igName(x) === h; })[0];
          if (!who) { who = freshChar(n); if (igName(who) !== h) who.ighandle = h; }
        }
        looks(who, pc);
        var pv = pn && pn.previousElementSibling, tn = pn ? words(pn) : "", dn = isProfile(who) ? appBit(who, "ig", "name") || nameOf(who) : nameOf(who);
        return { who: who.id, fol: !fb ? "none" : fb.classList.contains("blue") ? "follow" : "following", tick: !!p.querySelector(".tick"), lock: !!p.querySelector(".lock"),
          gap: is(pv, "span.hide"), name: tn === dn ? "" : tn };
      });
    }
    var act = is(ks[0], "div.stats") ? ks.shift() : null; m.noStats = !act; m.noSave = !!act && !act.querySelector(".ic-save"); m.noShare = !!act && !act.querySelector(".ic-share");
    kids(act || document.createElement("div")).forEach(function (x) {
      // the number is what's left once the icon, the hidden words and the liked number are taken out
      var num = function () { var c = (x.querySelector(":scope > summary") || x).cloneNode(true); c.querySelectorAll(".ic, .hide, .on").forEach(function (r) { r.remove(); }); return c.textContent.trim(); };
      if (is(x, "details.stat.tog.right")) { if (!x.querySelector(".ic-save")) no(); m.saved = x.open; }
      else if (is(x, "details.stat.tog")) { m.likeClick = true; m.liked = x.open; m.likes = num(); }
      else if (!is(x, "p.stat")) no();
      else if (x.querySelector(".ic-heart")) { m.likeClick = false; m.liked = x.classList.contains("liked"); m.likes = num(); }
      else if (x.querySelector(".ic-comment")) m.cmCount = num();
      else if (x.querySelector(".ic-repost")) { m.reposts = num(); if (x.classList.contains("locked") && !m.locked) m.noRepost = true; }
      else if (!x.querySelector(".ic-share")) no();
    });
    if (is(ks[0], "p.counts")) {
      var ll = ks.shift();
      if (ll.classList.contains("liked-by")) {
        m.likesLine = "faces"; m.faces = Array.prototype.map.call(ll.querySelectorAll(".face"), function (f) { return byCircle(f).id; });
        // the name in "Liked by": the first face's own, or typed
        var lb = ll.querySelector(":scope > b"), f0 = char(m.faces[0]);
        m.likedBy = !lb || lb.querySelector("[class*=pfp-]") || f0 && !isProfile(f0) && words(lb) === igName(f0) ? "" : words(lb);
      } else {
        // "312 likes": the number can be written out in full while the button has it short (12.1K)
        var lc = ll.textContent.match(/^(.+) likes?$/); if (!lc) no();
        m.likesCount = lc[1] === t(m.likes) ? "" : lc[1];
      }
    } else if (t(m.likes)) m.likesLine = "none";
    if (is(ks[0], "p.caption")) {
      var cn = inl(ks.shift()); if (!is(cn[0], "b")) no();
      var cb = cn.shift(), au = char(m.from);
      m.capName = cb.querySelector("[class*=pfp-]") || !isProfile(au) && words(cb) === igName(au, accOf(au, m.acc, "ig")) ? "" : words(cb);
      if (is(cn[cn.length - 1], "span.ig-more")) { m.more = true; cn.pop(); var lt = cn[cn.length - 1]; if (!lt || lt.nodeType !== 3) no(); if (/\.\.\. $/.test(lt.nodeValue)) lt.nodeValue = lt.nodeValue.replace(/\.\.\. $/, ""); else m.moreDots = false; }
      m.text = textBack(cn);
    }
    if (is(ks[0], "p.ig-view-all")) { m.viewAll = true; ks.shift(); }
    var lines = [];
    while (is(ks[0], "p.comment")) {
      var cm = inl(ks.shift()), who = is(cm[0], "b") ? cm.shift() : null;
      if (who) { var wc = who.querySelector("[class*=pfp-]") ? igPerson(who) : null; lines.push((wc ? refName(wc) : words(who)) + ": " + textBack(cm)); }
      else lines.push(textBack(cm));
    }
    m.comments = lines.join("\n");
    if (is(ks[0], "p.time")) m.time = ks.shift().textContent;
    if (ks.length) no();
    return m;
  }
  READERS.ig = function (els) {
    var feed = els[0].classList.contains("ig-feed"), b = newBlock(feed ? "igfeed" : "igone");
    if (!feed) {
      settings(b, els[0], "ig", function (c) { return c === "post" || /^igc1[26]$/.test(c) && (b.era = c); });
      if (b.era === "igc12" && b.theme) no();
      els.forEach(function (el) { b.msgs.push(igPostBack(b, el)); });
      return b;
    }
    if (els.length !== 1) no();
    settings(b, els[0], "ig-feed", function (c) { return c === "app" || /^igc1[26]$/.test(c) && (b.era = c); });
    if (b.era === "igc12" && b.theme) no();
    var ks = kids(els[0]); if (!is(ks[0], "div.app-screen")) no();
    // the old looks' buttons along the bottom
    b.igNav = false;
    if (ks.length === 2 && igEra(b) && is(ks[1], "p.nav")) {
      var tb = kids(ks[1]); b.igNav = true; b.igTab = Math.max(0, tb.findIndex(function (x) { return x.classList.contains("on"); }));
      b.igAdd = !!ks[1].querySelector(".ic-add"); b.igSearch = igEra(b) === "igc12" && !!ks[1].querySelector(".ic-search");
    } else if (ks.length !== 1) no();
    ks = kids(ks[0]);
    b.top = "none"; b.myStory = false; b.igStories = false;
    if (is(ks[0], "p.header")) { var hd = ks.shift(); var lg = hd.querySelector(".logo"); b.igScript = !!lg && lg.classList.contains("script"); b.igAppIcon = !!hd.querySelector(":scope > span.app-icon"); if (b.igAppIcon && (!igEra(b) || hd.firstElementChild.className !== "app-icon" || hd.firstElementChild.childNodes.length)) no(); b.top = hd.querySelector(".badge") ? "new" : "plain"; b.igIcon = hd.querySelector(".ic-inbox") ? "inbox" : hd.querySelector(".ic-refresh") ? "refresh" : "heart"; }
    if (is(ks[0], "div.ig-stories")) {
      b.igStories = true;
      b.stories = Array.prototype.map.call(ks.shift().querySelectorAll("p.ig-story"), function (p) {
        var pc = p.querySelector(".avatar"), sn = p.querySelector(".ig-story-name"); if (!pc || !sn) no();
        if (p.classList.contains("me")) { b.myStory = true; b.pov = byCircle(pc).id; return ""; }
        var ring = p.classList.contains("close") ? " (close)" : p.classList.contains("plain") ? " (seen)" : "";
        var c = S.cast.filter(function (x) { return (isProfile(x) || reusable(x)) && igName(x) === sn.textContent; })[0];
        if (!c && canon(pc.outerHTML) !== canon('<span class="avatar">' + esc(sn.textContent.charAt(0).toUpperCase()) + "</span>")) { c = freshChar(sn.textContent); looks(c, pc); }
        return (c ? refName(c) : sn.textContent) + ring;
      }).filter(Boolean).join("\n");
    }
    ks.forEach(function (d) { if (!is(d, "div.mob.ig")) no(); b.msgs.push(igPostBack(b, d)); });
    return b;
  };

  // ---------- reading Tumblr back ----------

  // a blog from its name and picture: a profile by its class, or a one-off by its name (and looks)
  function tbBlog(nameEl, pic, cls) {
    var sp = nameEl.matches("[class*=pfp-]") ? nameEl : nameEl.querySelector("[class*=pfp-]"), sm = sp && sp.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/), slug = sm ? sm[1] : "";
    if (slug) { var p = personBySlug(slug); if (pic) looks(p, pic); return p; }
    var n = words(nameEl);
    var c = S.cast.filter(function (x) { return reusable(x) && tbName(x) === n && (!pic || canon(cls === "ask" ? tbAskPfp(x, null) : tbAvatar(pic.className.replace(/\s*(colour\d+|square)/g, ""), x, null)) === canon(pic.outerHTML)); })[0];
    if (c) { if (pic && looked.indexOf(c.id) < 0) looked.push(c.id); return c; }
    // the same name met earlier in this chat with no picture or initials to go by (a reblog line, say) is the same person
    c = pic ? S.cast.filter(function (x) { return x.kind === "oneoff" && fresh.indexOf(x.id) >= 0 && looked.indexOf(x.id) < 0 && tbName(x) === n; })[0] : null;
    if (!c) { c = freshChar(n); if (tbName(c) !== n) c.tbhandle = n; }
    if (pic) { looks(c, pic); if (pic.classList.contains("square")) c.tbsq = true; looked.push(c.id); }
    return c;
  }
  function tbAccOf(el) { var h = el.matches("[class*=acc-]") ? el : el.querySelector("[class*=acc-]"), k = h && h.className.match(/(?:^|\s)acc-([a-z0-9-]+)/); return k ? k[1] : ""; }
  // a blog line into x: who, the badge, Follow, the checkmarks and the grey line (returned)
  function tbLineBack(p, x) {
    var ks = kids(p), av = ks.shift(); if (!is(av, "span.avatar")) no();
    x.reblog = av.classList.contains("reblog");
    x.noMenu = !is(ks[0], "span.menu"); if (!x.noMenu) ks.shift();
    x.follow = is(ks[0], "span.follow"); if (x.follow) ks.shift();
    var who = ks.shift(); if (!is(who, "span.who") || ks.length) no();
    var wk = kids(who), bn = wk.shift();
    if (is(bn, "span.tb-reblogged")) {
      // "blog (icon) blog": the name before the icon, the blog they reblogged after it
      var rn = Array.prototype.slice.call(bn.childNodes), ii = rn.findIndex(function (n) { return is(n, "span.ic-reblog"); });
      if (ii < 1 || !is(rn[ii + 1], "span.hide") || rn[ii + 1].textContent !== " reblogged" || rn.length !== ii + 3 || rn[ii + 2].nodeType !== 3 || !/^ /.test(rn[ii + 2].nodeValue)) no();
      var nm = document.createElement("span"), before = rn.slice(0, ii);
      if (before[before.length - 1].nodeType !== 3 || !/ $/.test(before[before.length - 1].nodeValue)) no();
      before.forEach(function (n) { nm.appendChild(n.cloneNode(true)); }); nm.lastChild.nodeValue = nm.lastChild.nodeValue.replace(/ $/, "");
      if (!nm.lastChild.nodeValue) nm.removeChild(nm.lastChild);
      var only = nm.childNodes.length === 1 && nm.firstChild.nodeType === 1 ? nm.firstChild : nm;
      var qc = tbBlog(only, av); x.who = qc.id; x.acc = tbAccOf(only); x.checks = ""; x.quiet = rn[ii + 2].nodeValue.slice(1);
      var qd = wk.shift(); if (wk.length || qd && !is(qd, "span.detail")) no();
      return qd || null;
    }
    if (!is(bn, "b")) no();
    var ck = bn.querySelector(":scope > .tb-checks"), cm = ck && ck.className.match(/ic-checks-(\w+)/);
    x.checks = cm ? cm[1] : "";
    var nb = bn.cloneNode(true); if (ck) nb.querySelector(".tb-checks").remove();
    var c = tbBlog(nb, av); x.who = c.id; x.acc = tbAccOf(nb);
    var det = wk.shift(); if (wk.length || det && !is(det, "span.detail")) no();
    return det || null;
  }
  // and back: <b> and <i> as their shortcuts
  function tbTextBack(nodes) {
    return nodes.map(function (n) {
      if (n.nodeType === 3) return starBack(n.nodeValue);
      if (isTyped(n)) return tagBack(n, tbTextBack(inl(n)));
      return textBack([n]);
    }).join("").replace(/^\s+|\s+$/g, "");
  }
  // plain paragraphs (and one photos box, marked [photos] in the words)
  function tbParasBack(ns, m) {
    var lines = [], seen = false, boxes = ns.filter(function (n) { return is(n, "div.photos"); });
    // a link card goes last, after everything else
    if (m && is(ns[ns.length - 1], "div.link-card")) { ns = ns.slice(); tbLinkBack(ns.pop(), m); }
    // a hidden line just before the pictures
    var li = ns.findIndex(function (n, i) { return m && is(n, "p.hide") && is(ns[i + 1], "div.photos") && ns[i + 1] === boxes[boxes.length - 1]; });
    if (li >= 0) { m.tbLead = words(ns[li]).replace(/^\[|\]$/g, ""); ns = ns.slice(0, li).concat(ns.slice(li + 1)); }
    ns.forEach(function (n, i) {
      if (is(n, "p") && !n.className) lines.push(tbTextBack(inl(n)));
      else if (is(n, "h2") && !n.attributes.length) lines.push("# " + tbTextBack(inl(n)));
      // a real video's description, just after it
      else if (m && is(n, "p.video-desc") && m.vidMode === "real" && is(ns[i - 1], "div.photos.video") && !m.vDesc) m.vDesc = words(n).replace(/^\[|\]$/g, "");
      // more than one picture box: each one before the last box at the end is a single picture, at a [picture N] line
      else if (m && is(n, "div.photos") && boxes.length > 1 && !(n === boxes[boxes.length - 1] && i === ns.length - 1)) {
        if (n.className !== "photos") no();
        var one = { photos: [] }; tbPhotosBack(n, one); if (one.photos.length !== 1) no();
        m.photos = (m.photos || []).concat(one.photos); lines.push("[picture " + m.photos.length + "]");
      }
      else if (m && is(n, "div.photos") && !seen) { seen = true; tbPhotosBack(n, m); lines.push("[photos]"); }
      else no();
    });
    // pictures at the very end need no marker
    if (lines[lines.length - 1] === "[photos]") lines.pop();
    return lines.join("\n");
  }
  function tbLinkBack(card, m) {
    var ks = kids(card); m.tbLink = true;
    ["tbLImg", "tbLAlt", "tbLImgDesc", "tbLTitle", "tbLHref", "tbLDesc", "tbLUrl"].forEach(function (k) { m[k] = ""; });
    if (is(ks[0], "p.link-img")) {
      var x = kids(ks.shift()); if (x.length !== 1) no();
      if (is(x[0], "img") && !x[0].className) { m.tbLImg = x[0].getAttribute("src") || ""; m.tbLAlt = x[0].getAttribute("alt") || ""; }
      else if (is(x[0], "span.img-desc")) m.tbLImgDesc = words(x[0]).replace(/^\[|\]$/g, "");
      else no();
    }
    if (is(ks[0], "p.link-title")) {
      var tl = ks.shift(), a = kids(tl);
      if (a.length === 1 && is(a[0], "a")) { m.tbLHref = a[0].getAttribute("href") || ""; m.tbLTitle = a[0].textContent; } else if (tl.children.length) no(); else m.tbLTitle = tl.textContent;
    }
    if (is(ks[0], "p.link-desc")) m.tbLDesc = ks.shift().textContent;
    if (is(ks[0], "p.link-url")) m.tbLUrl = ks.shift().textContent;
    if (ks.length || !tbHasLink(m)) no();
  }
  function tbPhotosBack(div, m) {
    var rows = [];
    m.photos = m.photos || [];
    if (div.classList.contains("video")) {
      var vr = kids(div), vs = vr[0] && kids(vr[0]);
      if (vr.length !== 1 || !is(vr[0], "p.tb-row") || vr[0].className !== "tb-row" || vs.length !== 1 || !is(vs[0], "span.photo")) no();
      if (vs[0].querySelector(":scope > img")) m.vidMode = "still";
      else { dcVideoBack(vs[0], m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real"; return; }
    }
    kids(div).forEach(function (r) {
      if (!is(r, "p.tb-row")) no();
      var ps = kids(r), rc = r.className.split(/\s+/), rn = ["", "", "two", "three"].indexOf(rc[1]), sh = rc[rn > 0 ? 2 : 1] || "";
      if (rn < 0) { rn = 1; sh = rc[1] || ""; } else if (rn === 0) rn = 1;
      if (rc[0] !== "tb-row" || rc.length > (rn > 1 ? 3 : 2) || sh && ["wide", "tall"].indexOf(sh) < 0 || rn === 1 && sh === "tall" || ps.length !== rn) no();
      rows.push(rn + (sh ? sh[0] : ""));
      ps.forEach(function (s) {
        if (!is(s, "span.photo") || kids(s).length !== 1) no();
        var img = s.querySelector(":scope > img"), d = s.querySelector(":scope > span.img-desc");
        if (img) m.photos.push({ url: img.getAttribute("src"), alt: img.getAttribute("alt") || "", desc: "", land: img.classList.contains("landscape") });
        else if (d) m.photos.push({ url: "", alt: "", desc: words(d).replace(/^\[|\]$/g, ""), land: false });
        else no();
      });
    });
    m.rows = rows.every(function (n) { return n === "1"; }) ? "" : rows.join(" ");
  }
  // an old-style chain: a who line and a tb-quoted box, then what was added; the box can hold another the same way
  // gives the chain inside, and this blog (who, acc) with what it added (rest)
  // gives the chain (oldest first) and the words after it; an original post gives its blog (who, acc) instead
  function tbNestBack(ns, m) {
    function said(p) {
      if (!is(p, "p.who")) no();
      var sk = inl(p), nm = sk[0], colon = sk[1]; // (older ones had a colon after the name)
      if (sk.length > 2 || !is(nm, "span.fake-link, span.handle") || colon && (colon.nodeType !== 3 || colon.nodeValue !== ":")) no();
      return { who: tbBlog(nm, null).id, acc: tbAccOf(nm) };
    }
    // one blog's part: its name, then a box with the post it reblogged (if any) and what it added
    function unit(p, box) {
      var e = said(p), ks = kids(box), inner = [];
      if (is(ks[0], "p.who") && is(ks[1], "div.tb-quoted")) { inner = unit(ks[0], ks[1]); ks = ks.slice(2); }
      else if (m) origBack(ks, m);
      e.photos = []; e.text = tbParasBack(ks, e);
      return inner.concat([e]);
    }
    if (is(ns[1], "div.tb-quoted")) return { chain: unit(ns[0], ns[1]), rest: ns.slice(2) };
    var o = said(ns[0]), rest = ns.slice(1); if (m) origBack(rest, m);
    return { chain: [], who: o.who, acc: o.acc, rest: rest };
  }
  // an original post's ask, quote and chat (old style: inside the oldest blog's box)
  function origBack(T, m) { tbAsksBack(T, m); tbQuoteBack(T, m); }
  function tbAsksBack(T, m) {
    while (is(T[0], "div.tb-ask")) {
      var ak = kids(T.shift()), asker = ak.shift(); if (!is(asker, "p.tb-asker")) no();
      var an = inl(asker), pf = an[0], bn = an[2], vb = an[3];
      if (an.length !== 4 || !is(pf, "span.tb-ask-pfp") || !is(an[1], "span.hide") || !is(bn, "b") || vb.nodeType !== 3) no();
      var vm = vb.nodeValue.match(/^ (\w+):$/); if (!vm) no();
      var qc = tbBlog(bn, pf, "ask");
      m.asks.push({ who: qc.id, acc: tbAccOf(bn), verb: vm[1], text: tbParasBack(ak) });
    }
  }
  function tbQuoteBack(T, m) {
    if (is(T[0], "p.quote")) {
      m.quote = tbTextBack(inl(T.shift()));
      if (is(T[0], "p.tb-source")) { var src = inl(T.shift()); if (src[0].nodeType !== 3 || !/^— /.test(src[0].nodeValue)) no(); src[0].nodeValue = src[0].nodeValue.slice(2); m.source = tbTextBack(src); }
    }
    if (is(T[0], "div.tb-chat")) {
      m.chat = kids(T.shift()).map(function (p) {
        var pk = inl(p); if (!is(p, "p")) no();
        if (is(pk[0], "b")) { var who = pk.shift().textContent; if (!/:$/.test(who)) no(); if (pk[0] && pk[0].nodeType === 3) pk[0].nodeValue = pk[0].nodeValue.replace(/^ /, ""); return who + " " + tbTextBack(pk); }
        return tbTextBack(pk);
      }).join("\n");
    }
  }
  function tbPostBack(b, div) {
    var ks = kids(div), m = newMsg("", "");
    m.tbChain = []; m.asks = []; m.photos = []; m.tbLike = false; m.liked = false;
    m.side = div.classList.contains("side"); m.btnsTop = div.classList.contains("buttons-top"); m.dateTop = div.classList.contains("date-top"); m.oldStyle = div.classList.contains("old");
    if (is(ks[0], "p.top")) {
      var x = {}, det = tbLineBack(ks.shift(), x);
      m.from = x.who; m.acc = x.acc; m.reblog = x.reblog; m.follow = x.follow; m.checks = x.checks; m.noMenu = x.noMenu;
      if (x.quiet) { m.rbFrom = x.quiet; m.rbQuiet = true; m.time = det ? det.textContent : ""; }
      else if (det) {
        var dk = inl(det);
        if (is(dk[1], "b") && dk[0].nodeType === 3 && dk[0].nodeValue === "Reblogged ") {
          m.rbFrom = words(dk[1]);
          if (dk.length !== 3 || dk[2].nodeType !== 3 || !/^ · /.test(dk[2].nodeValue)) no();
          m.time = dk[2].nodeValue.replace(/^ · /, "");
        } else m.time = det.textContent;
      }
    } else m.noTop = true;
    if (is(ks[0], "div.text")) {
      var T = kids(ks.shift());
      if (is(T[0], "p.tb-title")) m.title = tbTextBack(inl(T.shift()));
      if (is(T[0], "p.who")) {
        var r = tbNestBack(T, m), rp = r.rest.findIndex(function (n) { return is(n, "p.opt, details.vote, div.poll"); });
        m.oldStyle = true; m.tbChain = r.chain;
        // (old style written by hand: an original post's name in its text)
        if (m.noTop && r.who) { m.from = r.who; m.acc = r.acc; }
        // a poll after the chain is read below
        m.text = tbParasBack(rp >= 0 ? r.rest.slice(0, rp) : r.rest, m); T = rp >= 0 ? r.rest.slice(rp) : [];
      }
      while (is(T[0], "div.tb-reblog")) {
        var rk = kids(T.shift()), e = {}; if (!is(rk[0], "p.tb-blog")) no();
        var d2 = tbLineBack(rk.shift(), e); e.time = d2 ? d2.textContent : "";
        // the ask the first post answers, in its box
        if (!m.tbChain.length) tbAsksBack(rk, m);
        e.photos = []; e.text = tbParasBack(rk, e);
        m.tbChain.push(e);
      }
      // (older HTML: the ask after the reblogs. It's read as it was, then built the new way)
      var askIn = m.asks.length; tbAsksBack(T, m); if (m.tbChain.length && m.asks.length > askIn) m.askLast = true;
      tbQuoteBack(T, m);
      var pi = T.findIndex(function (n) { return is(n, "p.opt, details.vote, div.poll"); });
      if (pi >= 0) {
        var pn = T.slice(pi); T = T.slice(0, pi); pollTb = { who: null };
        try { pollBack(pn, m); if (pn.length) no(); m.pollVoter = pollTb.who ? pollTb.who.id : ""; } finally { pollTb = null; }
      }
      // (older HTML: the newest blog's words loose under the reblogs. They're read as they were, then built in a box of their own)
      if (T.length && m.tbChain.length && !m.oldStyle) m.ownLoose = true;
      if (T.length) m.text = tbParasBack(T, m);
      // the last box is the newest blog's own words when it has their name and the post's time
      var ownE = !T.length && !m.oldStyle && m.tbChain.length > 1 && m.tbChain[m.tbChain.length - 1];
      if (ownE && ownE.who === m.from && (ownE.acc || "") === (m.acc || "") && t(ownE.time) === t(m.time) && !ownE.follow && !ownE.noMenu && (ownE.checks || "") === (m.checks || "")) {
        m.tbChain.pop();
        Object.keys(ownE).forEach(function (k) { if (["who", "acc", "time", "follow", "checks", "noMenu", "reblog"].indexOf(k) < 0) m[k] = ownE[k]; });
      }
      // a reblogged-by line with words of their own (old style) isn't "without commentary"
      if (m.rbQuiet && (t(m.text) || m.photos.length || m.vidMode)) m.rbQuiet = false;
      // old style: a top line naming the reblog before is worked out, so it needn't be typed in
      var lastR = m.oldStyle && !m.rbQuiet && m.tbChain[m.tbChain.length - 1], lastRC = lastR && char(lastR.who);
      if (lastRC && m.rbFrom === tbName(lastRC, accOf(lastRC, lastR.acc, "tb"))) m.rbFrom = "";
    }
    if (is(ks[0], "p.tb-tags")) m.tbTags = ks.shift().textContent.split(/\s* \s*/).map(t).filter(Boolean).join(" ");
    function foot() {
      while (is(ks[0], "p.tb-via") || is(ks[0], "p.tb-notes")) {
        var f = ks.shift();
        if (f.classList.contains("tb-via")) { if (f.children.length) no(); m.via = f.textContent.trim(); }
        else { var nb = f.querySelector(":scope > b"), noff = nb && nb.querySelector(":scope > span.off"); m.notes = noff ? noff.textContent : nb ? nb.textContent.replace(/ notes?$/, "") : ""; var nc = f.cloneNode(true); if (nc.querySelector("b")) nc.querySelector("b").remove(); m.notesDate = nc.textContent.trim();
          var dt = f.querySelector(":scope > span.tb-date"); m.bareDate = !!m.notesDate && !dt; if (dt && dt.textContent.trim() !== m.notesDate) no(); }
      }
    }
    m.viaFirst = is(ks[0], "p.tb-via, p.tb-notes"); foot();
    m.noStats = !is(ks[0], "div.stats");
    if (!m.noStats) {
      var sk = kids(ks.shift());
      var num = function (x) { var c = x.cloneNode(true); c.querySelectorAll(".ic, .hide").forEach(function (r) { r.remove(); }); return c.textContent.trim(); };
      m.noReplies = true; m.noShare = true;
      // old style: the notes first in the row
      if (is(sk[0], "p.tb-notes")) { ks.unshift(sk.shift()); foot(); m.oldStyle = true; }
      sk.forEach(function (x) {
        if (is(x, "details.stat.likes.tog")) {
          var off = x.querySelector(".off"); m.tbLike = true; m.liked = x.open; m.likes = off ? off.textContent.trim() : ""; return;
        }
        if (!is(x, "p.stat")) no();
        if (x.classList.contains("comments")) { m.noReplies = false; m.replies = num(x); }
        else if (x.classList.contains("reblogs")) m.reblogs = num(x);
        else if (x.classList.contains("likes")) m.likes = num(x);
        else if (x.classList.contains("shares")) m.noShare = false;
        else no();
      });
    }
    foot();
    if (ks.length) no();
    if (m.oldStyle && !div.classList.contains("old")) m.noOldWord = true;
    // old style: "0 notes" is what the three empty numbers add up to; any other notes are just a total
    if (m.oldStyle) { if (m.notes === "0") { m.notes = ""; m.notesWay = ""; } else m.notesWay = "total"; }
    return m;
  }
  READERS.tb = function (els) {
    var feed = els[0].classList.contains("tb-feed"), b = newBlock(feed ? "tbfeed" : "tbone");
    if (!feed) {
      settings(b, els[0], "tb", function (c) { return /^(post|side|old|buttons-top|date-top)$/.test(c); });
      els.forEach(function (el) { b.msgs.push(tbPostBack(b, el)); });
      if (tbAllOld(b)) b.type = "tbold";
      return b;
    }
    if (els.length !== 1) no();
    settings(b, els[0], "tb-feed", function (c) { return c === "app"; });
    var ks = kids(els[0]); if (!is(ks[0], "div.app-screen")) no();
    b.tbNav = false;
    if (is(ks[1], "p.nav")) { b.tbNav = true; b.tbNavOn = String(Math.max(0, kids(ks[1]).findIndex(function (x) { return x.classList.contains("on"); }))); }
    if (ks.length > (b.tbNav ? 2 : 1)) no();
    ks = kids(ks[0]);
    b.top = "none"; b.tbTabs = false;
    if (is(ks[0], "p.header")) { ks.shift(); b.top = "plain"; }
    if (is(ks[0], "p.tabs")) { b.tbTabs = true; b.tbTab = String(Math.max(0, kids(ks.shift()).findIndex(function (x) { return x.classList.contains("on"); }))); }
    ks.forEach(function (d) { if (!is(d, "div.mob.tb")) no(); b.msgs.push(tbPostBack(b, d)); });
    b.tbOld = tbAllOld(b) ? "old" : "";
    // a dashboard of old-style posts: Old style Tumblr posts, put in a dashboard
    if (b.tbOld && b.msgs.length > 1) { b.type = "tbold"; b.tbDash = true; }
    return b;
  };

  // Facebook posts: a run of them, one after another
  READERS.fb = function (els) {
    if (els[0].classList.contains("fb-feed")) return fbFeedBack(els);
    var b = newBlock("fbone");
    var look = function (c) { if (/^fbc(13|17)$/.test(c)) { b.fbLook = c; return true; } return c === "post"; };
    b.fbLook = ""; settings(b, els[0], "fb", look);
    els.forEach(function (el) {
      var keep = { theme: b.theme, width: b.width, scroll: b.scroll, fbLook: b.fbLook };
      b.fbLook = ""; settings(b, el, "fb", look);
      if (b.theme !== keep.theme || b.width !== keep.width || b.scroll !== keep.scroll || b.fbLook !== keep.fbLook || !el.classList.contains("post")) no();
      if (b.theme && !fbDarkOk(b)) no();
      b.msgs.push(fbPostBack(el));
    });
    // a tag typed before its person was met (in a comment further down) is an @Name after all
    var untag = function (s) { return s.replace(/<<@(.+?)>>/g, function (x, n) { return findCast(n) ? "@" + n : x; }); };
    var fix = function (cm) { cm.text = untag(cm.text); cm.replies.forEach(fix); };
    b.msgs.forEach(function (m) { m.text = untag(m.text); m.cms.forEach(fix); });
    return b;
  };
  function fbFeedBack(els) {
    var b = newBlock("fbfeed"); if (els.length !== 1) no();
    settings(b, els[0], "fb-feed", function (c) { if (/^fbc(13|17)$/.test(c)) { b.fbLook = c; return true; } return c === "app"; });
    if (b.theme && !fbDarkOk(b)) no();
    var ks = kids(els[0]); if (ks.length !== 2 || !is(ks[0], "div.app-screen") || !is(ks[1], "p.nav")) no();
    b.fbTab = String(Math.max(0, kids(ks[1]).findIndex(function (x) { return x.classList.contains("on"); })));
    var sk = kids(ks[0]);
    if (!is(sk[0], "p.header") || !is(sk[1], "p.fb-composer")) no();
    sk.slice(2).forEach(function (d) { if (!is(d, "div.mob.fb.post") || d.classList.length !== 3) no(); b.msgs.push(fbPostBack(d)); });
    // the POV character's picture: a profile, someone already in the posts with the same picture, or else someone new (named by the initials, to rename)
    var av = kids(sk[1])[0]; if (!is(av, "span.avatar")) no();
    var sl = slugIn(av), same = S.cast.filter(function (c) { return canon(circle("avatar", c, null)) === canon(av.outerHTML); })[0];
    var me = sl ? personBySlug(sl) : same || personByName(words(av) || "Me", false);
    if (!sl && !same) looks(me, av);
    b.pov = me.id;
    var untag = function (s) { return s.replace(/<<@(.+?)>>/g, function (x, n) { return findCast(n) ? "@" + n : x; }); };
    var fix = function (cm) { cm.text = untag(cm.text); cm.replies.forEach(fix); };
    b.msgs.forEach(function (m) { m.text = untag(m.text); m.cms.forEach(fix); });
    return b;
  }
  // who: the picture (a profile's, or a one-off's) and the name beside it
  function fbWho(av, who) {
    if (!is(av, "span.avatar")) no();
    var sl = slugIn(av);
    if (sl) return personBySlug(sl);
    var c = personByName(words(who), true); looks(c, av); return c;
  }
  function fbCommentBack(el) {
    var ks = kids(el), cm = newFbComment(), main, bottom;
    if (ks.length < 3 || !is(ks[1], "p.main") || !is(ks[2], "p.bottom")) no();
    main = inl(ks[1]); if (!is(main[0], "span.who")) no();
    var who = main.shift(), wk = inl(who);
    if (is(wk[wk.length - 1], "span.tag")) { if (wk.pop().textContent !== "Author") no(); cm.author = true; }
    var nameBox = document.createElement("span"); wk.forEach(function (n) { nameBox.appendChild(n.cloneNode(true)); });
    if (!is(ks[0], "p.avatar")) no();
    var avs = document.createElement("span"); Array.prototype.forEach.call(ks[0].attributes, function (a) { avs.setAttribute(a.name, a.value); }); avs.innerHTML = ks[0].innerHTML;
    cm.from = fbWho(avs, nameBox).id;
    if (is(main[main.length - 1], "span.reacts")) cm.reacts = main.pop().textContent;
    cm.text = fbTextBack(main);
    var bt = inl(ks[2]);
    if (bt.length === 3) cm.time = bt.shift().textContent;
    if (bt.length !== 2 || bt[0].textContent !== "Like" || bt[1].textContent !== "Reply") no();
    ks.slice(3).forEach(function (k) {
      if (is(k, "div.comment")) cm.replies.push(fbCommentBack(k));
      else if (is(k, "p.more") && cm.replies.length) cm.replies[cm.replies.length - 1].more = k.textContent;
      else no();
    });
    return cm;
  }
  function fbPostBack(el) {
    var ks = kids(el), m = newMsg("", "", "");
    m.cms = []; m.aud = ""; m.sortOn = false; m.msgbar = false;
    if (!is(ks[0], "p.top")) no();
    var tk = kids(ks.shift());
    if (!is(tk[1], "span.who") || !is(tk[2], "span.hide") || !is(tk[tk.length - 1], "span.menu")) no();
    m.from = fbWho(tk[0], tk[1]).id;
    if (tk.length === 5) {
      if (!is(tk[3], "span.detail")) no();
      var d = tk[3].textContent.split(" · "), a = FB_AUD.map(function (x) { return x[0]; });
      if (a.indexOf(d[d.length - 1]) > 0 || d[d.length - 1] === "🌐") m.aud = d.pop();
      m.time = d.join(" · ");
    } else if (tk.length !== 4) no();
    if (is(ks[0], "p.fb-bg")) {
      var bgp = ks.shift(), bc = bgp.className.split(/\s+/);
      if (bc.length !== 2 || !FB_BGS.some(function (x) { return x[0] && x[0] === bc[1]; })) no();
      m.fbBg = bc[1]; m.text = fbTextBack(inl(bgp));
      if (is(ks[0], "div.text") || is(ks[0], "p.photo")) no();
    }
    if (is(ks[0], "div.text")) m.text = paraJoin(kids(ks.shift()).map(function (p) { return isSpacer(p) ? GAP : is(p, "p") && !p.attributes.length ? fbTextBack(inl(p)) : no(); }));
    if (is(ks[0], "p.photos.one.video")) {
      var vp = ks.shift(), vc = vp.className.split(/\s+/).filter(function (c) { return c !== "vertical"; });
      if (vc.length > 4 || (vc.length === 4 && vc[3] !== "portrait")) no();
      m.fbPortrait = vc.length === 4;
      var vk = kids(vp);
      if (vk.length !== 1) no();
      if (is(vk[0], "span.photo")) {
        var vx = kids(vk[0]); if (vx.length !== 1 || vk[0].classList.length !== 1) no();
        if (is(vx[0], "img") && !vx[0].className) m.photos.push({ url: vx[0].getAttribute("src") || "", alt: vx[0].getAttribute("alt") || "", desc: "", land: false });
        else if (is(vx[0], "span.img-desc")) m.photos.push({ url: "", alt: "", desc: vx[0].textContent.replace(/^\[|\]$/g, ""), land: false });
        else no();
        m.vidMode = "still";
      } else { dcVideoBack(vp, m, "dcVideoSrc", "dcVideoTitle"); m.vidMode = "real"; }
      if (is(ks[0], "p.video-desc")) m.vDesc = ks.shift().textContent.replace(/^\[|\]$/g, "");
    }
    else if (is(ks[0], "div.carousel")) {
      var car = ks.shift(); if (car.classList.length !== 1) no();
      m.fbCarousel = true;
      kids(car).forEach(function (cd) {
        if (!is(cd, "p.card") || cd.classList.length !== 1) no();
        var ck = kids(cd), sp = ck[0], tl = ck[1];
        if (!is(sp, "span.photo") || sp.classList.length !== 1 || ck.length > 2 || (tl && !is(tl, "span.card-title"))) no();
        var x = kids(sp)[0]; if (kids(sp).length !== 1) no();
        var ph = { url: "", alt: "", desc: "", land: false, title: tl ? tl.textContent : "" };
        if (is(x, "img")) { var xc = x.className; if (xc && xc !== "landscape") no(); ph.url = x.getAttribute("src") || ""; ph.alt = x.getAttribute("alt") || ""; ph.land = xc === "landscape"; }
        else if (is(x, "span.img-desc")) ph.desc = x.textContent.replace(/^\[|\]$/g, "");
        else no();
        m.photos.push(ph);
      });
      if (!m.photos.length) no();
    }
    else if (is(ks[0], "p.photos")) {
      var pc = ks.shift(), cl = pc.className.split(/\s+/), pk = kids(pc), n = ["two", "three", "four"].indexOf(cl[1]) + 2;
      if (n < 2 || pk.length !== n || cl.length > 3 || (cl.length === 3 && (cl[2] !== "tall" || n !== 3))) no();
      m.fbTall = cl.length === 3;
      pk.forEach(function (sp, k) {
        if (!is(sp, "span.photo") || sp.classList.length !== 1) no();
        var sk = kids(sp), x = sk[0];
        if (k === n - 1 && sk.length === 2 && is(sk[1], "span.more")) m.fbMore = sk.pop().textContent;
        if (sk.length !== 1) no();
        if (is(x, "img")) { var lc = x.className; if (lc && lc !== "landscape") no(); m.photos.push({ url: x.getAttribute("src") || "", alt: x.getAttribute("alt") || "", desc: "", land: lc === "landscape" }); }
        else if (is(x, "span.img-desc")) m.photos.push({ url: "", alt: "", desc: x.textContent.replace(/^\[|\]$/g, ""), land: false });
        else no();
      });
    }
    else if (is(ks[0], "p.photo")) {
      var ph = kids(ks.shift())[0] || no();
      if (is(ph, "img")) m.photos.push({ url: ph.getAttribute("src") || "", alt: ph.getAttribute("alt") || "", desc: "", land: false });
      else if (is(ph, "span.img-desc")) m.photos.push({ url: "", alt: "", desc: ph.textContent.replace(/^\[|\]$/g, ""), land: false });
      else no();
    }
    if (is(ks[0], "div.link-card")) fbLinkBack(ks.shift(), m);
    if (is(ks[0], "p.counts")) {
      inl(ks.shift()).forEach(function (n) {
        if (is(n, "span.reacts")) { if (kids(n).some(function (x) { return !is(x, "span") || x.attributes.length; })) no(); m.fbReacts = n.textContent; }
        else if (is(n, "span.hide")) return;
        else if (is(n, "span.fb-names")) m.fbNames = n.textContent;
        else if (is(n, "span.fb-total")) { var tw = n.querySelector(".word"); m.fbN = (tw ? n.textContent.slice(0, -tw.textContent.length) : n.textContent).trim(); }
        else if (is(n, "span")) {
          var x = n.textContent.trim(), r;
          if ((r = x.match(/^(.*) comments?$/))) m.fbC = r[1];
          else if ((r = x.match(/^(.*) shares?$/))) m.fbS = r[1];
          else m.fbN = x;
        } else no();
      });
    }
    if (!is(ks[0], "div.stats")) no();
    var st = kids(ks.shift()); if (st.length !== 3 && st.length !== 2) no();
    if (st.length === 2) m.noShare = true;
    m.liked = st[0].classList.contains("liked");
    // Like: a details box (or an older plain line)
    if (is(st[0], "details.stat.likes")) {
      m.likeClick = true;
      var off = st[0].querySelector(".count .off"), on = st[0].querySelector(".count .on");
      if (off) { if (!t(m.fbN)) m.fbN = off.textContent.trim(); if (on && on.textContent.trim() !== fbLikeOn(m)) m.fbOn = on.textContent.trim(); }
    } else if (is(st[0], "p.stat.likes")) { m.likeClick = false; var lc = st[0].querySelector(".count"); if (lc && !t(m.fbN)) m.fbN = lc.textContent.trim(); }
    else no();
    [["fbC", "comments"], ["fbS", "shares"]].slice(0, st.length - 1).forEach(function (x, k) {
      if (!is(st[k + 1], "p.stat." + x[1])) no();
      var cnt = st[k + 1].querySelector(".count"); if (cnt && !t(m[x[0]])) m[x[0]] = cnt.textContent.trim();
    });
    if (is(ks[0], "div.comment-list")) {
      var ck = kids(ks.shift());
      if (is(ck[0], "p.sort")) { m.sortOn = true; m.sortText = ck.shift().textContent.replace(/\s*⌄$/, ""); }
      ck.forEach(function (k) {
        if (is(k, "div.comment")) m.cms.push(fbCommentBack(k));
        else if (is(k, "p.more") && m.cms.length) m.cms[m.cms.length - 1].more = k.textContent;
        else no();
      });
    }
    if (is(ks[0], "p.footer")) { var mb = kids(ks.shift()); if (mb.length !== 1 || !mb[0].matches("span.msgbar, span.msgbar.typed")) no(); m.msgbar = true;
      if (mb[0].classList.contains("typed")) m.msgTyped = typedWords(mb[0]); else m.msgbarText = mb[0].textContent; }
    if (ks.length) no();
    return m;
  }

  // Messenger: the header, the messages (with a who line over each run in a group) and the message bar
  // a Messenger reaction: the emoji, and how many when it's more than one (the count, last)
  // (older work said "[Reaction: ", and keeps it)
  function fbmReactsBack(p, m) { var h = p.querySelector(":scope > span.hide"), c = p.cloneNode(true), n = c.querySelector(":scope > span.count"); c.querySelectorAll(".hide, .count").forEach(function (x) { x.remove(); });
    m.oldReact = !!h && h.textContent === "[Reaction: "; m.waReacts = n ? c.textContent.replace(/ $/, "") : c.textContent; m.waCount = n ? n.textContent : ""; }
  READERS.fbm = function (els) {
    var el = els[0]; if (els.length !== 1) no();
    var b = newBlock("fbm"); settings(b, el, "fbm");
    var ks = kids(el), k = 0, head = ks[k++];
    if (!is(head, "p.mob-header")) no();
    var hk = kids(head); if (hk.length !== 4 || !is(hk[1], "span.avatar, span.avatars") || !is(hk[2], "span.chat-name")) no();
    var avs = is(hk[1], "span.avatars") ? kids(hk[1]) : null; if (avs && avs.length !== 2) no();
    var av = hk[1].cloneNode(true); b.online = av.classList.contains("online"); av.classList.remove("online");
    var cn = kids(hk[2]), sm = cn.length && is(cn[cn.length - 1], "small") ? cn.pop() : null;
    b.sub = "";
    if (sm) { var dash = cn.pop(); if (!is(dash, "span.hide")) no(); b.sub = sm.textContent; }
    var tn = Array.prototype.slice.call(hk[2].childNodes).filter(function (n) { return n !== sm && !(n.nodeType === 1 && is(n, "span.hide")); });
    b.title = tn.length === 1 && tn[0].nodeType === 1 && is(tn[0], "span.name") ? "" : tn.map(function (n) { return n.textContent; }).join("");
    // a hidden name is a profile only if the header or a who line shows that profile; otherwise it's typed
    var known = b.title ? [] : [personIn(hk[2])];
    var who = function (name) { return known.filter(function (c) { return nameOf(c) === name; })[0] || personByName(name, false); };
    // the phone's owner: the pov- profile or a profile with the hidden name, else as for anyone else
    var ownWho = function (name) { return known.filter(function (c) { return nameOf(c) === name; })[0] || ownerByName(name, known[0]) || who(name); };
    var body = ks[k++]; if (!is(body, "div.mob-body")) no();
    b.bar = "none";
    if (is(ks[k], "p.footer")) {
      var f = ks[k++].querySelector(".msgbar"); if (!f) no();
      if (f.textContent === "Aa" && f.children.length === 0) b.bar = "empty"; else { b.bar = "typed"; var fn = inl(f); if (is(fn[fn.length - 1], "span.cursor")) { b.cursor = true; fn.pop(); } b.barText = fbTextBack(fn); }
    }
    if (ks[k]) no();
    // a person from a little picture: their profile, or whoever in the chat has that picture
    function picPerson(a) {
      var sl = slugIn(a); if (sl) return personBySlug(sl);
      var same = S.cast.filter(function (c) { return canon(circle("avatar", c, null)) === canon(a.outerHTML); })[0];
      return same || no();
    }
    var rows = 0, plainIn = 0, rowWho = null, callers = [], mine = [], pend = null, replies = [], whoJust = false;
    function msgBack(n) {
      // above a message: a reply's line and quote, then Edited, waiting for the message they belong to
      if (is(n, "p.reply")) { if (pend) no(); pend = { side: n.classList.contains("out") ? "out" : "in", line: n.textContent, whoOld: whoJust }; whoJust = false;
        var rto = (n.textContent.match(/ replied to (.+)$/) || [])[1]; if (pend.side === "in" && rto && ["you", "yourself", "themself"].indexOf(rto) < 0) b.group = true; return; }
      whoJust = false;
      if (is(n, "p.quote")) { if (!pend || pend.quote != null || !n.classList.contains(pend.side)) no(); pend.name = replyHideBack(n); if (!pend.name) no();
        var qph = n.querySelector(":scope > span.photo"), qi = qph && qph.querySelector(":scope > img"), qd = qph && qph.querySelector(":scope > span.img-desc");
        if (qph && !qi && !qd) no(); pend.quote = qph ? "pic:" + (qi ? qi.getAttribute("src") : qd.textContent) + (n.classList.contains("video") ? ":v" : "") : noHide(n).textContent; return; }
      if (is(n, "p.edited")) { if (pend && pend.quote == null || pend && pend.edited || n.textContent !== "Edited") no(); pend = pend || { side: n.classList.contains("out") ? "out" : "in" }; if (!n.classList.contains(pend.side)) no(); pend.edited = true; return; }
      var pd = pend; pend = null;
      if (pd) { var po = n.classList.contains("out"); if (po !== (pd.side === "out")) no(); }
      var done = function (m) { if (!pd) return; if (pd.edited) m.edited = true; if (pd.whoOld) m.whoOld = true; if (pd.quote != null) replies.push([m, pd]); };
      if (is(n, "p.msg.voice, div.msg.voice")) {
        // a reaction goes last inside a div
        var vr = null, vn = inl(n); if (is(n, "div")) { var vk = kids(n); vr = vk[vk.length - 1]; if (!is(vr, "p.reacts")) no(); vn = Array.prototype.slice.call(n.childNodes).filter(function (x) { return x !== vr && (x.nodeType === 1 || x.nodeValue.trim()); }); }
        var vo = n.classList.contains("out"), vname = labelOf(vn); if (!vname || !vo && !n.classList.contains("in")) no();
        if (vo && !char(b.pov)) b.pov = ownWho(vname).id;
        m = newMsg((vo ? char(b.pov) : who(vname)).id, ""); m.voice = voiceBack(vn);
        if (vr) fbmReactsBack(vr, m);
        if (rowWho) { if (vo || char(m.from) !== rowWho) no(); } else if (!vo) plainIn++;
        b.msgs.push(m); done(m); return;
      }
      if (!is(n, "div.msg, div.link-card")) no();
      var mk = kids(n), out = n.classList.contains("out"); if (!out && !n.classList.contains("in")) no();
      var m, prev = b.msgs[b.msgs.length - 1];
      // a link card: on its own (with a hidden name), or under the message before it
      if (is(n, "div.link-card")) {
        var lc = chatLinkBack(n);
        if (!lc.name) { if (pd || !prev || prev.from === "sys" || prev.link || prev.call || t(prev.waReacts) || (prev.from === b.pov) !== out) no(); prev.link = lc.link; return; }
        m = newMsg((out ? char(b.pov) || ownWho(lc.name) : who(lc.name)).id, ""); m.link = lc.link;
        if (out && !char(b.pov)) b.pov = m.from;
        if (rowWho) { if (out || char(m.from) !== rowWho) no(); } else if (!out) plainIn++;
        b.msgs.push(m); done(m); return;
      }
      // pictures or a video: a gallery of their own, with the hidden name first
      if (n.classList.contains("gallery")) {
        var g = galleryBack(n, "fbm"); if (!g.name) no();
        if (out && !char(b.pov)) b.pov = ownWho(g.name).id;
        m = newMsg((out ? char(b.pov) : who(g.name)).id, ""); galleryInto(m, g);
        if (rowWho) { if (out || char(m.from) !== rowWho) no(); } else if (!out) plainIn++;
        if (g.rest[0]) { if (!is(g.rest[0], "p.reacts") || g.rest[1]) no(); fbmReactsBack(g.rest[0], m); }
        b.msgs.push(m); done(m); return;
      }
      if (is(mk[0], "div.call")) {
        // a call has no hidden name: it's the row's person, or the POV character's, or (in a chat between two) the other person, found at the end
        m = newMsg("", ""); callBack(mk[0], m, "fbm"); delete m.callFrom;
        var cf = out ? char(b.pov) : rowWho; if (cf) m.from = cf.id; else (out ? mine : callers).push(m);
        if (!out && !rowWho) plainIn++;
        if (rowWho && out) no();
      } else {
      if (!is(mk[0], "p")) no();
      var ns = inl(mk[0]), name = labelOf(ns); if (!name) no();
      if (out && !char(b.pov)) b.pov = ownWho(name).id;
      var from = out ? char(b.pov) : who(name);
      m = newMsg(from.id, fbTextBack(ns));
      if (rowWho) { if (out || from !== rowWho) no(); } else if (!out) plainIn++;
      }
      if (mk[1]) { if (!is(mk[1], "p.reacts") || mk[2]) no(); fbmReactsBack(mk[1], m); }
      if (pd && m.call) no();
      b.msgs.push(m); done(m);
    }
    kids(body).forEach(function (n) {
      if (is(n, "p.mob-sys")) { b.msgs.push(newMsg("sys", textBack(inl(n)))); return; }
      if (is(n, "p.who")) { b.group = true; known.push(personIn(n)); whoJust = true; return; }
      if (is(n, "p.status")) {
        var lastM = b.msgs[b.msgs.length - 1]; if (!lastM || lastM.from === "sys" || t(lastM.seenBy)) no();
        lastM.seenBy = Array.prototype.filter.call(n.children, function (x) { return !is(x, "span.hide"); }).map(function (a) { if (!is(a, "span.avatar")) no(); return nameOf(picPerson(a)); }).join(", ");
        return;
      }
      if (is(n, "div.row")) {
        var rk = kids(n), j = 0, av = rk[j++]; if (!is(av, "p.avatar")) no();
        var wl = null; if (is(rk[j], "p.who")) { b.group = true; known.push(wl = personIn(rk[j++])); whoJust = true; }
        var first = rk[j]; if (!is(first, "div.msg.in, div.link-card.in, p.msg.voice.in, p.reply.in, p.edited.in")) no(); // (div.msg.in covers a voice message with a reaction)
        // whose row it is: the first hidden name in it (a call has none), or in a chat between two, the person in the header
        var fl = "";
        rk.slice(j).some(function (x) {
          if (is(x, "p.reply, p.quote, p.edited")) return false;
          if (is(x, "p.msg.voice, div.msg.voice")) { fl = labelOf(inl(x)) || no(); return true; }
          var xk = kids(x)[0]; if (is(xk, "div.call")) return false;
          if (is(xk, "p.hide")) { var xe = xk.querySelector("em"); if (!xe) no(); fl = xe.textContent.replace(/:$/, ""); return true; }
          if (is(x, "div.link-card")) return false;
          fl = labelOf(inl(xk)) || no(); return true;
        });
        if (!wl && slugIn(av)) known.push(personBySlug(slugIn(av))); // a row with no name line (a reply in a group): the profile is on its picture
        rowWho = fl ? who(fl) : wl || !b.group && (known[0] || b.title) ? known[0] || personByName(b.title, true) : picPerson(av); looks(rowWho, av); rows++;
        if (canon(pfpLine(rowWho)) !== canon(av.outerHTML)) no();
        rk.slice(j).forEach(msgBack); rowWho = null;
        return;
      }
      msgBack(n);
    });
    mine.forEach(function (x) { x.from = (char(b.pov) || no()).id; });
    if (callers.length) { var co = others(b), cw = b.group ? no() : co.length === 1 ? co[0] : co.length ? no() : known[0] || (b.title ? personByName(b.title, true) : no()); callers.forEach(function (x) { x.from = cw.id; }); }
    if (pend) no();
    // each reply answers the latest message before it that says what the quote says, from whoever it names; or one from before the chat
    replies.forEach(function (x) {
      var m = x[0], pd = x[1], before = b.msgs.slice(0, b.msgs.indexOf(m)).reverse();
      var q = before.filter(function (y) { return char(y.from) && !y.call && nameOf(char(y.from)) === pd.name && imsgQuoteKey(y) === pd.quote; })[0];
      if (q) m.replyTo = q.id;
      else if (/^pic:/.test(pd.quote)) no();
      else { var qc = S.cast.filter(function (c) { return nameOf(c) === pd.name; })[0]; if (!qc || !t(pd.quote)) no(); m.replyTo = "ext"; m.qWho = qc.id; m.qText = pd.quote; }
      if (pd.line !== fbmReplied(b, m, q || extQuote(m))) m.replyLine = pd.line;
    });
    if (rows && plainIn) no();
    b.pics = rows > 0 || !plainIn;
    if (avs) { b.group = true; b.gpTwo = true; facesBack(b, avs); }
    else if (b.group) gpBack(b, av); else looks(others(b)[0], av);
    return b;
  };

  // ---------- one part per line ----------
  // Each chat is laid out the same way as the tutorial's examples (the Megaskin's fmt.py): an element with words in it
  // stays on one line; one with a block inside puts every child on its own line, two spaces in; one with only inline
  // children splits only if its kind is on the list below (tested to look the same split or not, on the site and on AO3)
  // and one of them has a class. A hidden span that isn't first stays on the end of the line before it.
  // the list in split-safe.txt: "+row" also splits with words in it, "-row > part" keeps that part on one line
  var SPLIT_SAFE = ["+p.call-bar", "-tb:p.tb-row > span.photo", "-rd:div.stats > div.stat.votes.tog", "-rd:div.bottom > div.votes.tog", "-gr:div.gr-photo > p.photos.one", "-gr:div.gr-photo > p.photos.one.portrait", "-gr:p.mob-header > span.avatar", "-gr:p.mob-header > span.back", "-gr:div.msg.out.gallery > p.photos.one", "-gr:div.msg.out.gallery.gr-map > p.photos.one", "-gr:div.msg.out.tail.gallery > p.photos.one", "-gr:div.msg.out.tail.gallery.gr-map > p.photos.one", "-gr:div.msg.in.gallery > p.photos.one", "-gr:div.msg.in.gallery.gr-map > p.photos.one", "-gr:div.msg.in.tail.gallery > p.photos.one", "-gr:div.msg.in.tail.gallery.gr-map > p.photos.one", "~gr:span.send", "wa:span.msgbar.typed", "-rd:div.stats > details.stat.votes.tog", "-rd:div.bottom > details.votes.tog", "-rd:div.stats > details.stat.votes.upvoted.tog", "-rd:div.bottom > details.votes.upvoted.tog", "-rd:div.stats > details.stat.votes.downvoted.tog", "-rd:div.bottom > details.votes.downvoted.tog", "-rd:div.comment > p.top", "-rd:div.comment > div.main", "-rd:div.comment.deleted > p.top", "-rd:div.comment.deleted > div.main", "-rd:div.mob.rd.app > p.footer", "-rd:div.mob.rd.app.no-scroll > p.footer", "-rd:div.post > p.photos.one", "-rd:div.post > p.photos.one.video", "-rd:div.post > p.photos.one.video.portrait", "-rd:div.link-card > p.link-img", "-rd:div.link-card > p.link-img.video", "-rd:p.photos.two > span.photo", "-rd:p.photos.three > span.photo", "-rd:p.photos.three.tall > span.photo", "-rd:p.photos.four > span.photo", "rd:p.header", "rd:p.top", "-fb:div.mob.fb.post > p.footer", "-fb:div.mob.fb.post.wide > p.footer", "-fb:div.mob.fb.post.no-scroll > p.footer", "-fb:div.mob.fb.post.wide.no-scroll > p.footer", "-fbm:p.mob-header > span.back", "-fb:div.stats > details.stat.tog", "-fb:div.stats > details.stat.liked.tog", "-fb:div.link-card > p.link-img", "-fb:div.link-card > p.link-img.video", "-fb:div.mob.fb.post > p.photos.one.video", "-fb:div.mob.fb.post > p.photos.one.video.portrait", "-fb:div.mob.fb.post.wide > p.photos.one.video", "-fb:div.mob.fb.post.wide > p.photos.one.video.portrait", "-fb:div.mob.fb.post.no-scroll > p.photos.one.video", "-fb:div.mob.fb.post.no-scroll > p.photos.one.video.portrait", "-fb:div.mob.fb.post.wide.no-scroll > p.photos.one.video", "-fb:div.mob.fb.post.wide.no-scroll > p.photos.one.video.portrait", "-fb:p.photos.two > span.photo", "-fb:p.photos.three > span.photo", "-fb:p.photos.three.tall > span.photo", "-fb:p.photos.four > span.photo", "fb:p.top", "fb:p.header", "fb:p.fb-composer", "fb:p.nav", "-dc:p.avatars > span.avatar", "-dc:p.mob-header > span.avatar", "-dc:p.mob-header.at-symbol > span.avatar", "-p.call-bar > span.avatar", "-span.avatars > span.avatar", "dc:p.avatars", "div.call", "div.call.missed", "div.call.ongoing", "div.dc-profile-bar", "div.row", "ig:p.header", "ig:p.nav", "ig:p.photo.real", "ig:p.top", "ig:span.avatar", "ig:span.avatar.story", "ig:span.badge", "ig:span.photo.real", "p.avatar", "p.call-video", "p.dc-option", "p.footer", "p.hide", "p.ig-carousel-info", "p.ig-person", "p.ig-story", "p.ig-story.close", "p.ig-story.me", "p.igdm-post-btns", "p.igdm-post-by", "p.igdm-post-img", "p.link-img", "p.mob-header", "p.msg.in.tail.typing-indicator", "p.msg.in.typing-indicator", "p.msg.in.voice", "p.msg.out.tail.typing-indicator", "p.msg.out.typing-indicator", "p.msg.out.voice", "p.photos", "p.photos.four", "p.photos.one", "p.photos.one.video", "p.photos.three", "p.photos.three.tall", "p.photos.two", "p.tb-blog", "p.tb-row", "p.tb-row.two", "p.tb-row.three", "p.tb-row.wide", "p.tb-row.two.wide", "p.tb-row.three.wide", "p.tb-row.two.tall", "p.tb-row.three.tall", "p.voice", "p.wa-wall", "p.chat-wall", "p.who", "span.avatar", "span.avatars", "span.back", "span.dc-embed-text", "span.dc-quote", "span.face", "span.gm-pfp", "span.handle.acc-rpf", "span.hide", "span.msgbar", "span.pfp", "span.photo", "span.tb-ask-pfp", "span.tw-me", "tb:p.header", "tb:p.nav", "tb:p.tabs", "tb:p.top", "tb:span.avatar", "tb:span.avatar.reblog", "tb:span.photo", "tb:span.voted", "tb:span.who", "td.gm-btns", "td.gm-pfp-cell", "td.gm-star", "tw:p.avatar", "tw:p.header", "tw:p.nav", "tw:p.opt.results.p10", "tw:p.opt.results.p25", "tw:p.opt.results.p30", "tw:p.opt.results.p60", "tw:p.opt.results.win.p75", "tw:p.photos", "tw:p.photos.four", "tw:p.photos.three", "tw:p.photos.two", "tw:p.stat", "tw:p.stat.locked", "tw:p.stat.right", "tw:p.stat.right.saved", "tw:p.tabs", "tw:p.top", "tw:span.avatar", "tw:span.photo", "twc:p.avatar", "twc:p.nav", "twc:p.opt.results.p10", "twc:p.opt.results.p25", "twc:p.opt.results.p30", "twc:p.opt.results.p60", "twc:p.opt.results.win.p75", "twc:p.photos", "twc:p.photos.four", "twc:p.photos.three", "twc:p.photos.two", "twc:p.reply-bar", "twc:p.stat", "twc:p.stat.locked", "twc:p.stat.right", "twc:p.stat.right.saved", "twc:p.tabs", "twc:p.top", "twc:span.avatar", "twc:span.photo"];
  // an upright video's box splits the same way as any video's
  SPLIT_SAFE = SPLIT_SAFE.concat(SPLIT_SAFE.filter(function (x) { return /\.video(?=\.|$)/.test(x); }).map(function (x) { return x.replace(/\.video(?=\.|$)/, ".video.vertical"); }));
  var FMT_SAFE = SPLIT_SAFE.filter(function (x) { return x[0] !== "-" && x[0] !== "~"; }).map(function (x) { return x.replace(/^\+/, ""); });
  var FMT_WORDS = SPLIT_SAFE.filter(function (x) { return x[0] === "+"; }).map(function (x) { return x.slice(1); });
  var FMT_ONE = SPLIT_SAFE.filter(function (x) { return x[0] === "-"; }).map(function (x) { return x.slice(1); });
  var FMT_GLUE = SPLIT_SAFE.filter(function (x) { return x[0] === "~"; }).map(function (x) { return x.slice(1); }); // "~row": stays on the end of the line before it
  var FMT_BOXES = "mob fb fb-feed fbm fbc12 fbc13 fbc17 fbc19 dc tw-feed ig-feed tb-feed twc12-feed twc16-feed tw tw-reply ig igdm tb gm mail twdm wa imsg twc12 twc16 rd rd-feed gr".split(" ");
  var FMT_BLOCK = "div p table thead tbody tr td th ul ol li details summary blockquote h1 h2 h3 h4 h5 h6 pre hr".split(" ");
  var FMT_VOID = ["img", "br", "hr", "input"];
  function fmtParse(text) {
    var root = { kind: "root", kids: [] }, stack = [root], i = 0, re = /<!--[\s\S]*?-->|<[^>]+>/g, m;
    // straight quotes in the words are written as they are (only a class or link needs them made safe)
    function addText(a, b) { if (b > a) stack[stack.length - 1].kids.push({ kind: "text", raw: text.slice(a, b).replace(/&quot;/g, '"'), start: a, end: b }); }
    while ((m = re.exec(text))) {
      addText(i, m.index); i = re.lastIndex; var tk = m[0];
      if (/^<!/.test(tk)) { stack[stack.length - 1].kids.push({ kind: "text", raw: tk, start: m.index, end: i }); continue; }
      if (/^<\//.test(tk)) {
        var name = tk.slice(2, -1).trim().toLowerCase(), top = stack[stack.length - 1];
        if (top.kind !== "el" || top.tag !== name) return null;
        stack.pop(); top.close = tk; top.end = i; continue;
      }
      var tg = (tk.match(/^<\s*([a-zA-Z0-9]+)/) || [])[1], cm = tk.match(/class="([^"]*)"/);
      var n = { kind: "el", raw: tk, start: m.index, end: i, kids: [], close: "", tag: (tg || "").toLowerCase(), classes: cm ? cm[1].split(/\s+/).filter(Boolean) : [] };
      stack[stack.length - 1].kids.push(n);
      if (FMT_VOID.indexOf(n.tag) < 0 && !/\/>$/.test(tk)) stack.push(n);
    }
    addText(i, text.length);
    return stack.length === 1 ? root : null;
  }
  function fmtSig(n) { return n.tag + "." + n.classes.filter(function (c) { return !/^(colour\d+|pfp-.*|pov-.*|theme-.*|fbc1[2379]|comments|reposts|reblogs|likes|views|bookmarks|shares|short|long|half|played)$/.test(c); }).join("."); }
  function fmtWs(n) { return n.kind === "text" && !n.raw.trim(); }
  function fmtOne(n) {
    if (n.kind === "text") return n.raw.replace(/\s*\n\s*/g, " ");
    var inner = n.kids.map(fmtOne).join("");
    if (FMT_BLOCK.indexOf(n.tag) >= 0) inner = inner.trim();
    return n.raw + inner + n.close;
  }
  // which app a box is, for the rows on the list that only count in one app ("tw:p.top")
  function fmtApp(n, app) {
    var c = (n.classes || []).filter(function (x) { return FMT_BOXES.indexOf(x) >= 0 && x !== "mob"; })[0];
    if (!c) return app;
    return { "tw-reply": "tw", twdm: "tw", igdm: "ig", twc12: "twc", twc16: "twc", fbc12: "fb", fbc13: "fb", fbc17: "fb", fbc19: "fb" }[c] || c.replace("-feed", "").replace(/^twc1[26]$/, "twc");
  }
  function fmtLines(n, ind, app, parent) {
    app = fmtApp(n, app || "");
    var pad = new Array(ind + 1).join(" ");
    if (n.kind === "text") return [pad + fmtOne(n).trim()];
    var kids = n.kids.filter(function (k) { return !fmtWs(k); });
    var words = kids.some(function (k) { return k.kind === "text"; });
    var blocky = kids.some(function (k) { return k.kind === "el" && FMT_BLOCK.indexOf(k.tag) >= 0; });
    if (n.tag === "pre") return null;
    var named = kids.some(function (k) { return k.kind === "el" && (k.classes.length || k.tag === "iframe" || k.tag === "video"); }); // a part has a class, or is a real video
    function on(list, x) { return list.indexOf(x) >= 0 || list.indexOf(app + ":" + x) >= 0; }
    var sig = fmtSig(n), safe = on(FMT_SAFE, sig), wsafe = on(FMT_WORDS, sig);
    // a Tumblr name line: the bold name goes on its own line, even with nothing after it
    if (app === "tb" && sig === "span.who" && kids.length === 1 && kids[0].kind === "el" && kids[0].tag === "b") named = true;
    if (parent && on(FMT_ONE, parent + " > " + sig)) return [pad + fmtOne(n).trim()];
    // Gmail: the click-to-open line is one line, and a count box has its summary on its first line
    if (sig === "details.gm-open") return [pad + fmtOne(n).trim()];
    if (sig === "details.gm-more" && kids[0] && kids[0].tag === "summary") {
      var gl = [pad + n.raw + fmtOne(kids[0]).trim()];
      for (var g = 1; g < kids.length; g++) { var gs = fmtLines(kids[g], ind + 2, app, sig); if (!gs) return null; gl = gl.concat(gs); }
      return gl.concat([pad + n.close]);
    }
    // a picture that's only its hidden words and initials stays on one line
    if (n.classes.some(function (x) { return /^(avatar|avatars|tw-me)$/.test(x); }) && kids.every(function (k) { return k.kind === "text" || k.tag === "span" && k.classes.join(" ") === "hide"; })) return [pad + fmtOne(n).trim()];
    // an iMessage header with a picture: the picture on its own line, then the name and the line under it
    if (app === "imsg" && sig === "p.mob-header" && kids[0] && kids[0].kind === "el" && fmtSig(kids[0]) === "span.avatar") {
      var hk = n.kids.slice(n.kids.indexOf(kids[0]) + 1), first = fmtOne(kids[0]);
      if (hk[0] && hk[0].kind === "el" && fmtSig(hk[0]) === "span.hide") first += fmtOne(hk.shift());
      var rest = hk.map(fmtOne).join("").trim();
      return [pad + n.raw, pad + "  " + first].concat(rest ? [pad + "  " + rest] : []).concat([pad + n.close]);
    }
    if (!kids.length || words && !blocky && !(wsafe && named) || !words && !blocky && (!safe || !named)) return [pad + fmtOne(n).trim()];
    if (words && blocky) return null;
    var out = [pad + n.raw], gap = [], glued = [];
    for (var j = 0; j + 1 < n.kids.length; j++) {
      var a = n.kids[j], b2 = n.kids[j + 1];
      if (fmtWs(a) && (a.raw.match(/\n/g) || []).length > 1 && j > 0) gap.push(b2);
      // words in a row: only break where there was a space
      if (words && a.kind === "text" && a.raw.trim() && !/\s$/.test(a.raw)) glued.push(b2);
      if (words && b2.kind === "text" && b2.raw.trim() && !/^\s/.test(b2.raw) && !fmtWs(a)) glued.push(b2);
      if (words && b2.kind === "text" && b2.raw.trim() && a.kind === "el" && a.classes.indexOf("ic") >= 0) glued.push(b2); // an icon keeps its words
    }
    for (var k = 0; k < kids.length; k++) {
      var c = kids[k];
      // a picture's hidden "Profile picture" words stay on its first line
      if (!k && c.kind === "el" && c.tag === "span" && c.classes.indexOf("hide") >= 0 && n.classes.some(function (x) { return /^(avatar|avatars|tw-me)$/.test(x); })) { out[0] += fmtOne(c); continue; }
      if (gap.indexOf(c) >= 0 && out.length > 1) out.push("");
      if (k && (c.tag === "span" && c.classes.indexOf("hide") >= 0 || glued.indexOf(c) >= 0 || c.kind === "el" && on(FMT_GLUE, fmtSig(c))) && out.length > 1) { out[out.length - 1] += c.kind === "text" ? fmtOne(c).replace(/\s+$/, "") : fmtOne(c); continue; }
      var sub = fmtLines(c, ind + 2, app, sig);
      if (!sub) return null;
      out = out.concat(sub);
    }
    return out.concat([pad + n.close]);
  }
  // the chat boxes in some HTML, each laid out one part per line (anything it can't lay out stays as it is)
  function onePerLine(text) {
    var tree = fmtParse(text); if (!tree) return text;
    var reps = [];
    (function walk(n) {
      n.kids.forEach(function (k) {
        if (k.kind !== "el" || k.tag === "pre") return;
        if (k.classes.some(function (c) { return FMT_BOXES.indexOf(c) >= 0; })) { var sub = fmtLines(k, 0); if (sub) reps.push([k.start, k.end, sub.join("\n")]); }
        else walk(k);
      });
    })(tree);
    reps.sort(function (x, y) { return y[0] - x[0]; }).forEach(function (r) { text = text.slice(0, r[0]) + r[2] + text.slice(r[1]); });
    return text;
  }
  // the email being replied to, last in the body: "On (date), (who) wrote:" and then their words
  function quoteHTML(x, text) {
    return ['<div class="quote">', "  <p>On " + esc(t(x.replyDate)) + ", " + esc(t(x.replyWho)) + " wrote:</p>"].concat(text(x.replyText).map(function (p) { return "  " + p; })).concat(["</div>"]);
  }
  function quoteBack(x, q, back) {
    var ps = kids(q); if (!ps.length || ps.some(function (p, k) { return !is(p, "p") || p.attributes.length && !(k && is(p, "p.mail-img")); })) no();
    var m = ps.shift().textContent.match(/^On (.*), (.*?) wrote:$/); if (!m) no();
    x.reply = true; x.replyDate = m[1]; x.replyWho = m[2]; x.replyText = paraJoin(ps.map(function (p) { return isSpacer(p) ? GAP : is(p, "p.mail-img") ? mailImgBack(p) : back(inl(p)); }));
  }
  // the words of an email in every look (the markdown shortcuts and typed tags are in fmt, like every app)
  function mailFmt(s) { return fmt(s); }
  function mailParas(s) { return paraBlocks(s).map(mailPara); }
  // a paragraph of an email; one that's just [picture: link | alt text] or [picture: what it shows] is a picture on its own line
  function mailPara(p) {
    if (p === GAP) return SPACER;
    var k = t(p).match(/^\[picture: ?([\s\S]*)\]$/);
    if (k) {
      var x = t(k[1]), u = x.match(/^(https?:\/\/\S+)\s*(?:\|\s*([\s\S]*))?$/);
      return '<p class="mail-img">' + (u ? '<img src="' + esc(u[1]) + '" alt="' + esc(t(u[2])) + '">' : '<span class="img-desc">[' + mailFmt(x) + "]</span>") + "</p>";
    }
    return "<p>" + mailFmt(t(p)).replace(/\s*\n\s*/g, "<br>") + "</p>";
  }
  // and back: a picture line gives its [picture: ...] paragraph
  function mailImgBack(p) {
    var x = kids(p); if (x.length !== 1) no(); x = x[0];
    if (is(x, "img") && !x.className) return "[picture: " + (x.getAttribute("src") || "") + (x.getAttribute("alt") ? " | " + x.getAttribute("alt") : "") + "]";
    if (is(x, "span.img-desc")) { var d = gmTextBack(inl(x)); if (!/^\[[\s\S]*\]$/.test(d)) no(); return "[picture: " + d.slice(1, -1) + "]"; }
    return no();
  }
  // the old way of quoting, last in the body: only shown on an email brought in with it, and the tick takes it off
  function replyFields(P, x) {
    return field(P + ".reply", "Replying to an earlier email", { type: "check", re: true }) + (x.reply ? '<div class="fb-grid"><div>' + field(P + ".replyWho", "Who wrote it", { ph: "Shane Hollander" }) + "</div><div>" +
      field(P + ".replyDate", "When", { ph: "24-01" }) + "</div></div>" + field(P + ".replyText", "What they wrote", { type: "area", rows: 3, ph: "Are we still on for Sunday?" }) : "");
  }

  // ---------- email: one opened email, in the plain email window or one of the looks through the years ----------

  // each look: its class, its name in the list, the words at the top (the span, then the title), and what it can do
  // (dark: a dark mode; photo: the photo behind it). Every look can be phone width, three quarter or full width
  var MAIL_LOOKS = [
    { group: "Plain email", looks: [["", "Plain email", "_ X", "", { dark: true }]] },
    { group: "Gmail", looks: [["gm", "Gmail", "", "", { dark: true }]] },
    { group: "Hotmail", looks: [
      ["hm97", "Hotmail 1996-2000", "Inbox · Compose · Addresses", "Hotmail", {}],
      ["hm01", "MSN Hotmail 2001-07", "Hotmail", "msn Hotmail", {}],
      ["hm07", "Windows Live Hotmail 2007-12", "Inbox · Contacts · Calendar", "Windows Live Hotmail", {}]] },
    { group: "Yahoo Mail", looks: [
      ["ym01", "Yahoo! Mail 1997-2005", "Mail · Addresses · Calendar", "Yahoo! Mail", {}],
      ["ym05", "Yahoo! Mail 2005-13", "Search Mail", "YAHOO! MAIL", {}],
      ["ym13", "Yahoo Mail app 2013-15", "☆ ⋯", "Inbox", { photo: true }],
      ["ym15", "Yahoo Mail app 2015-19", "☆ ⋯", "Inbox", {}],
      ["ym19", "Yahoo Mail app 2019 on", "☆ ⋯", "Inbox", { dark: true }]] },
    { group: "Outlook", looks: [
      ["ol12", "Outlook.com 2012-15", "🔍 ⋯", "Outlook", { icons: true }],
      ["ol15", "Outlook app 2015-18", "☆ ⋯", "Inbox", {}],
      ["ol18", "Outlook app 2018 on", "☆ ⋯", "Inbox", { dark: true }]] }
  ];
  function mailLook(key) {
    var f = null;
    MAIL_LOOKS.forEach(function (g) { g.looks.forEach(function (l) { if (l[0] === (key || "")) f = { key: l[0], label: l[1], btns: l[2], title: l[3], can: l[4], group: g.group }; }); });
    return f;
  }
  // the switch at the top: a theme, then its era (the look) where it has more than one
  var MAIL_THEMES = [["", "Plain email"], ["gm", "Gmail"], ["hm", "Hotmail"], ["ym", "Yahoo Mail"], ["ol", "Outlook"]];
  function mailTheme(look) { return (look || "").slice(0, 2); }
  function mailThemeLook(th) { var g = MAIL_LOOKS.filter(function (x) { return x.looks[0][0].slice(0, 2) === th; })[0]; return g ? g.looks[g.looks.length - 1][0] : ""; }
  // a Gmail look: the subject line, one email and the reply buttons, like a Gmail thread
  // one email in an Email with replies: the last is the newest, and the others are quoted above its words
  function newMailItem() { return { from: "", fromAcc: "", fromText: "", name: "", addr: "", date: "", to: "", cc: "", body: "", atts: [], colour: "" }; }
  function newEarlier() { return { date: "", who: "", text: "", colour: "", atts: [] }; }
  // the name that starts an earlier email's quote
  function mailWho(e) { var c = char(e.from); return isProfile(c) ? nameOf(c) : t(e.fromText) || (c ? nameOf(c) : ""); }
  // what the written box needs: the newest email, and the quotes above it
  function mailNewest(b) { return b.mails[b.mails.length - 1] || newMailItem(); }
  function mailQuotes(b) { return b.mails.slice(0, -1).map(function (e) { return { date: e.date, who: mailWho(e), text: e.body, atts: e.atts }; }); }
  // an Email with replies saved with its earlier emails apart: one list again, oldest first
  function mailFromQuotes(b) {
    b.mails = b.earlier.map(function (q) { return Object.assign(newMailItem(), { fromText: q.who, date: q.date, body: q.text, atts: q.atts || [], colour: q.colour || "" }); })
      .concat([Object.assign(newMailItem(), { from: b.from || "", fromAcc: b.fromAcc || "", fromText: b.fromText || "", to: b.to || "", cc: b.cc || "", body: b.body || "", atts: b.atts || [] })]);
    delete b.earlier;
  }
  // an Email with replies saved before the quotes: the last email is the newest, the others go above it
  function mailFromStack(b) {
    var mm = b.mm.slice(), e = mm.pop() || {};
    ["from", "fromAcc", "fromText", "to", "cc", "body", "sig"].forEach(function (k) { b[k] = e[k] || ""; });
    b.atts = e.atts || [];
    b.earlier = mm.map(function (x) { var c = char(x.from); return { date: x.date || "", who: t(x.fromText) || t(x.name) || (c ? nameOf(c) : ""), text: x.body || "", colour: x.colour || "", atts: x.atts || [] }; });
    delete b.mm;
  }
  function mailGm(b) { b.gmLabel = "Inbox"; b.noTitle = false; b.noFooter = false; b.noReplyAll = false; }
  // a Gmail email and an email in the list, one into the other
  function gmToItem(e) { return Object.assign(newMailItem(), { from: e.from || "", fromAcc: e.acc || "", name: e.from ? e.name || "" : "", fromText: e.from ? "" : e.name || "", addr: e.addr || "", colour: e.colour || "", date: e.date || "", to: e.to || "", body: e.body || "", atts: e.atts || [], folded: !!e.folded, gmOpen: e.gmOpen, gmMore: !!e.gmMore, gmCount: e.gmCount || "", oldAddr: !!e.oldAddr }); }
  function gmView(b) {
    return { theme: b.theme, width: b.width, scroll: b.scroll, noTitle: b.noTitle, subject: b.subject, gmLabel: b.gmLabel, noFooter: b.noFooter, noReplyAll: b.noReplyAll,
      gmTop: b.gmTop, gmReact: b.gmReact, gmRound: b.gmRound,
      gms: b.mails.map(function (e) { var c = char(e.from); return { from: c ? e.from : "", acc: e.fromAcc, name: c ? e.name : t(e.fromText), colour: e.colour, addr: e.addr, date: e.date, to: e.to, body: e.body, atts: e.atts || [], folded: !!e.folded, gmOpen: e.gmOpen, gmMore: !!e.gmMore, gmCount: e.gmCount, oldAddr: e.oldAddr }; }) };
  }
  // boxes saved before there was one Email: Email with replies and Gmail thread become an Email with its list of emails
  function mailOld(b) {
    if (b.type === "mailre") {
      if (b.mm) mailFromStack(b);
      if (b.earlier) mailFromQuotes(b);
      if (!b.mails) b.reply = true;
      b.type = "mail";
    }
    if (b.type === "gm") {
      var g = b.gms || [], keep = {};
      ["theme", "width", "scroll", "noTitle", "subject", "gmLabel", "noFooter", "noReplyAll"].forEach(function (k) { keep[k] = b[k]; });
      newMail(b); mailLookChange(b, "gm"); b.look = "gm"; Object.assign(b, keep);
      b.mails = g.map(gmToItem); delete b.gms; b.type = "mail";
    }
    if (b.type !== "mail") return;
    if (b.gmLabel === undefined) mailGm(b);
    if (!b.mails) b.mails = b.look === "gm" && b.gm1 ? [gmToItem(b.gm1)] : [Object.assign(newMailItem(), { from: b.from || "", fromAcc: b.fromAcc || "", fromText: b.fromText || "", to: b.to || "", cc: b.cc || "", body: b.body || "", atts: b.atts || [] })];
    b.mails.forEach(function (e) { if (e.name === undefined) e.name = ""; if (e.addr === undefined) e.addr = ""; if (!e.atts) e.atts = []; });
    delete b.gm1;
  }
  var MAIL_WIDTHS = [["", "Phone width"], [MAIL_WINDOW, "Three quarter"], ["wide", "Full width"]];
  // looks with icons: these symbols in the title bar, and these buttons, get their icon
  var MAIL_ICONS = { "🔍": "ic-search", "⋯": "ic-more" }, MAIL_BTN_ICONS = { "Reply": ["ic-reply", "↩"], "Reply all": ["ic-reply-all", "↩↩"], "Forward": ["ic-forward", "↪"] };
  function mailHeadSpan(l, s) {
    var bits = s.split(/\s+/);
    if (l.can.icons && bits.every(function (x) { return MAIL_ICONS[x]; })) return bits.map(function (x) { return '<span class="ic ' + MAIL_ICONS[x] + '">' + symbols(x) + "</span>"; }).join("");
    return symbols(esc(s));
  }
  function mailBtn(l, x) {
    var ic = l.can.icons && MAIL_BTN_ICONS[x];
    return "<span>" + (ic ? '<span class="ic ' + ic[0] + '">' + symbols(ic[1]) + "</span>" : "") + esc(x) + "</span>";
  }
  function mailButtons(key) { return key ? "Reply\nReply all\nForward" : "Reply\nForward\nDelete"; }
  function newMail(b) {
    b.look = ""; b.headBtns = "_ X"; b.title = ""; b.noHeader = false; b.from = ""; b.fromAcc = ""; b.fromText = "";
    b.subject = ""; b.to = ""; b.cc = ""; b.atts = []; b.body = ""; b.sig = ""; b.reply = false; b.replyWho = ""; b.replyDate = ""; b.replyText = ""; b.btns = mailButtons(""); b.noBtns = false; b.photo = ""; b.photoAlt = "";
    mailGm(b);
  }
  // a new look swaps in its own words at the top and its buttons, unless they were changed by hand
  function mailLookChange(b, to) {
    var was = mailLook(b.look), now = mailLook(to);
    if (!now) return;
    if (!was || b.headBtns === was.btns) b.headBtns = now.btns;
    if (!was || b.title === was.title) b.title = now.title;
    if (!was || b.btns === mailButtons(was.key)) b.btns = mailButtons(now.key);
  }
  function mailCls(b) {
    var l = mailLook(b.look), c = ["mob", "mail"];
    if (b.look) c.push(b.look);
    if (b.darkText && l.can.photo) c.push("dark-text");
    if (b.theme === "theme-dark" && l.can.dark) c.push("theme-dark");
    if (b.width === "wide" || b.width === MAIL_WINDOW) c.push(b.width);
    if (b.scroll) c.push(b.scroll);
    return c.join(" ");
  }
  function mailFrom(b) {
    var c = char(b.from);
    if (!isProfile(c)) return esc(t(b.fromText) || (c ? nameOf(c) : ""));
    var a = accOf(c, b.fromAcc, "gm");
    return '<span class="email pfp-' + slugOf(c) + accCls(a) + '"><span class="hide">' + esc(a && t(a.handle) ? t(a.handle) : emailOf(c)) + "</span></span>";
  }
  // symbols (not letters) written as codes, the way the tutorial shows them
  function symbols(s) { return s.replace(/[^\x00-\x7f\p{L}]/gu, function (c) { return "&#" + c.codePointAt(0) + ";"; }); }
  // one email's lines: From (with its date in a thread), To and Cc, Attached, and the body (with a quote, if it answers one)
  function mailFromLine(e) {
    var from = mailFrom(e);
    return from ? '<p class="mail-field"><b>From:</b> ' + from + "</p>" : "";
  }
  function mailTo(e) {
    var to = [t(e.to) ? "<b>To:</b> " + esc(t(e.to)) : "", t(e.cc) ? "<b>Cc:</b> " + esc(t(e.cc)) : ""].filter(Boolean);
    return to.length ? ['<p class="mail-field">' + to.join("<br>") + "</p>"] : [];
  }
  function mailAtt(e) {
    var atts = (e.atts || []).filter(function (x) { return t(x.name); });
    return atts.length ? ['<p class="mail-field"><b>Attached:</b> ' + attSpans(atts) + "</p>"] : [];
  }
  // an earlier email: "(date), (who) wrote:" and then their words
  function earlierHTML(q) {
    var att = mailAtt(q);
    if (!t(q.date) && !t(q.who) && !t(q.text) && !att.length) return [];
    return ['<div class="quote">', "  <p>" + esc([t(q.date), t(q.who)].filter(Boolean).join(", ") + " wrote:") + "</p>"].concat(mailParas(q.text).concat(att).map(function (p) { return "  " + p; })).concat(["</div>"]);
  }
  function earlierBack(q) {
    var ps = kids(q), e = newEarlier();
    // its attachments, last in the quote
    if (ps.length > 1 && is(ps[ps.length - 1], "p.mail-field") && (kids(ps[ps.length - 1])[0] || {}).textContent === "Attached:") attsBack(inl(ps.pop()).slice(1), e.atts);
    if (!ps.length || ps.some(function (p, k) { return !is(p, "p") || p.attributes.length && !(k && is(p, "p.mail-img")); })) no();
    var line = ps.shift().textContent, m = line.match(/^(.*), (.*?) wrote:$/);
    if (m) { e.date = m[1]; e.who = m[2]; } else if ((m = line.match(/^(.*) wrote:$/))) e.who = m[1]; else no();
    e.text = paraJoin(ps.map(function (p) { return isSpacer(p) ? GAP : is(p, "p.mail-img") ? mailImgBack(p) : gmTextBack(inl(p)); }));
    return e;
  }
  function mailBody(e, reply, earlier) {
    var L = [], paras = mailParas(e.body), qs = [];
    (earlier || []).forEach(function (q) { qs = qs.concat(earlierHTML(q)); });
    if (paras.length || t(e.sig) || reply || qs.length) {
      L.push('<div class="mail-body">');
      qs.forEach(function (l) { L.push("  " + l); });
      paras.forEach(function (p) { L.push("  " + p); });
      if (t(e.sig)) L.push('  <p class="mail-signature">' + mailFmt(t(e.sig)).replace(/[ \t]*\n[ \t]*/g, "<br>") + "</p>");
      if (reply) quoteHTML(e, mailParas).forEach(function (l) { L.push("  " + l); });
      L.push("</div>");
    }
    return L;
  }
  function mailHTML(b) {
    var l = mailLook(b.look); if (!l) return "";
    if (b.look === "gm") return gmHTML(gmView(b));
    var L = ['<div class="' + mailCls(b) + '">'];
    if (l.can.photo && t(b.photo)) L.push('<p class="mail-photo"><img src="' + esc(t(b.photo)) + '" alt="' + esc(t(b.photoAlt)) + '"></p>');
    if (!b.noHeader) {
      var title = b.look ? t(b.title) : t(b.title) || t(b.subject);
      L.push('<p class="mail-header">' + (t(b.headBtns) ? "<span>" + mailHeadSpan(l, t(b.headBtns)) + '</span><span class="hide"> - </span>' : "") + esc(title) + "</p>");
    }
    var nw = mailNewest(b), from = mailFromLine(nw), subject = t(b.subject) ? ['<p class="mail-field"><b>Subject:</b> ' + esc(t(b.subject)) + "</p>"] : [];
    if (from) L.push(from);
    // with replies: the newest email, with the earlier emails as quotes above its words
    // the newest email, with the earlier ones as quotes above its words (and the old way of quoting, last, on emails brought in with it)
    L = L.concat(subject, mailTo(nw), mailAtt(nw), mailBody({ body: nw.body, sig: b.sig, replyWho: b.replyWho, replyDate: b.replyDate, replyText: b.replyText }, b.reply, mailQuotes(b)));
    var btns = b.noBtns ? [] : t(b.btns).split("\n").map(t).filter(Boolean);
    if (btns.length) L.push('<p class="mail-btns">' + btns.map(function (x) { return mailBtn(l, x); }).join('<span class="hide"> - </span>') + "</p>");
    L.push("</div>");
    return L.join("\n");
  }
  function mailSettings(b, i) {
    var P = "blocks." + i, h = [], l = mailLook(b.look) || mailLook("");
    b.mtheme = mailTheme(b.look);
    var eras = MAIL_LOOKS.filter(function (g) { return g.group === l.group; })[0].looks;
    h.push('<div class="fb-grid"><div>' + field(P + ".mtheme", "Theme", { type: "select", re: true, options: MAIL_THEMES }) + "</div>" +
      (eras.length > 1 ? "<div>" + field(P + ".look", "Which years", { type: "select", re: true, options: eras.map(function (x) { return [x[0], x[1]]; }) }) + "</div>" : "") +
      (l.can.dark ? "<div>" + field(P + ".theme", "Light or dark", { type: "select", options: themeOptions(b) }) + "</div>" : "") +
      "<div>" + field(P + ".width", "Width", { type: "select", options: MAIL_WIDTHS }) + "</div>" +
      "<div>" + field(P + ".scroll", "Long emails", { type: "select", options: [["", "Scroll inside the box"], ["no-scroll", "Show it all"]] }) + "</div></div>");
    if (b.look) h.push('<p class="hint">This look needs the ' + l.group + " CSS too.</p>");
    if (!l.can.dark && b.theme === "theme-dark") h.push('<p class="hint">This look has no dark mode, so it\'s always light.</p>');
    if (b.look === "gm") {
      h.push(field(P + ".gmTop", "Top bar with the back arrow and buttons", { type: "check" }));
      h.push(field(P + ".noTitle", "Subject line at the top", { type: "check", inv: true, re: true }));
      if (!b.noTitle) h.push('<div class="fb-grid"><div>' + field(P + ".subject", "Subject", { ph: "Sunday dinner" }) + "</div><div>" + field(P + ".gmLabel", "Label after it", { ph: "Inbox" }) + "</div></div>");
      h.push(field(P + ".gmReact", "Emoji button on each email", { type: "check" }));
      h.push(mailList(b, i, true));
      h.push(field(P + ".noFooter", "Reply buttons at the bottom", { type: "check", inv: true, re: true }));
      if (!b.noFooter) h.push(field(P + ".noReplyAll", "Reply all button", { type: "check", inv: true }) + field(P + ".gmRound", "Round emoji button after them", { type: "check" }));
      return h.join("");
    }
    if (l.can.photo) h.push(field(P + ".photo", "Photo behind the email (optional)", { type: "url", ph: "Picture link" }) + (t(b.photo) ? field(P + ".photoAlt", "", { ph: "Describe the picture (alt text)", wrap: true }) : "") +
      field(P + ".darkText", "Dark text (for a bright picture)", { type: "check" }));
    h.push(field(P + ".noHeader", "Title bar at the top", { type: "check", inv: true, re: true }));
    if (!b.noHeader) h.push('<div class="fb-grid"><div>' + field(P + ".headBtns", "Buttons in the title bar", { ph: "_ X" }) + "</div><div>" +
      field(P + ".title", "Title", { ph: b.look ? l.title : "The subject" }) + "</div></div>");
    // the subject, then each email in order, then the signature and buttons
    h.push(field(P + ".subject", "Subject", { ph: "Sunday dinner" }));
    h.push(mailList(b, i, false));
    h.push(field(P + ".sig", "Signature (optional)", { type: "area", rows: 2, ph: "Yuna Hollander\nHollander Hockey Management" }));
    // the old way of quoting, last in the body: only on emails brought in that have it
    if (b.reply) h.push(replyFields(P, b));
    h.push(field(P + ".noBtns", "Buttons at the bottom", { type: "check", inv: true, re: true }));
    if (!b.noBtns) h.push(field(P + ".btns", "Buttons, one per line", { type: "area", rows: 3 }));
    return h.join("");
  }
  // the From words: a profile's email address, or typed
  function mailFromBack(f, x) {
    var sp = f.filter(function (n) { return n.nodeType === 1 || n.nodeValue.trim(); });
    if (sp.length === 1 && is(sp[0], "span.email")) {
      var sl = sp[0].className.match(/(?:^|\s)pfp-([a-z0-9-]+)/), acc = sp[0].className.match(/(?:^|\s)acc-([a-z0-9-]+)/), hd = sp[0].querySelector(":scope > span.hide");
      if (!sl) no();
      var c = personBySlug(sl[1]); x.from = c.id; x.fromAcc = acc ? acc[1] : "";
      var addr = hd ? hd.textContent : "";
      if (x.fromAcc && !accOf(c, x.fromAcc, "gm")) c.prof.accounts.push({ acc: x.fromAcc, app: "gm", pic: "", name: "", handle: addr, sq: false });
      else if (!x.fromAcc && c.unknown && !t(c.prof.email)) { c.prof.email = addr; c.orig = JSON.stringify(profileData(c)); }
    } else x.fromText = sp.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
  }
  // the emails, oldest first, the newest last. With more than one, the earlier ones are quoted in the newest
  // (gm: the Gmail theme, where every email shows with its picture, name, address, date and To line)
  function mailList(b, i, gm) {
    var h = ['<p class="tut-lab"><b>' + (b.mails.length > 1 ? "The emails, oldest first" : "The email") + "</b>" + help("blocks." + i + ".mails") + '</p><ol class="fb-msgs">'], last = b.mails.length - 1;
    b.mails.forEach(function (e, k) {
      var E = "blocks." + i + ".mails." + k, c = char(e.from), af = isProfile(c) ? accField(E + ".fromAcc", c, "gm") : "", head;
      if (!e.atts) e.atts = [];
      if (gm) head = (af ? "<div>" + af + "</div>" : "") +
        "<div>" + (c ? field(E + ".name", "Name shown", { ph: gmName(c, { name: "" }) }) : field(E + ".fromText", "Their name", { ph: "Shane Hollander" })) + "</div>" +
        (!gmProfAddr(c, e.fromAcc) ? "<div>" + field(E + ".addr", "Email address", { ph: "shane@example.com" }) + "</div>" : "") +
        (c ? "" : "<div>" + field(E + ".colour", "Circle colour", { type: "select", options: Object.keys(COLOURS).map(function (x) { return [x, COLOUR_NAMES[x]]; }) }) + "</div>") +
        "<div>" + field(E + ".date", "Date", { ph: "Jan 25, 5:38 AM" }) + "</div><div>" + field(E + ".to", "To line", { ph: "to me, Ilya" }) + "</div>";
      else head = (af ? "<div>" + af + "</div>" : "") +
        (isProfile(c) ? "" : "<div>" + field(E + ".fromText", k === last ? "Their email address" : "Their name", { ph: c ? nameOf(c) : k === last ? "yuna@example.com" : "Yuna Hollander" }) + "</div>") +
        (k < last ? "<div>" + field(E + ".date", "Date", { ph: "05-11, 09:14" }) + "</div>" : "") +
        (k === last ? "<div>" + field(E + ".to", "To", { ph: "shane@example.com" }) + "</div><div>" + field(E + ".cc", "Cc", { ph: "ilya@example.com" }) + "</div>" : "");
      if (e.gmOpen === undefined) e.gmOpen = true; // a folded email opens with a click unless that's unticked
      h.push('<li class="fb-msg">' + (k === last && last > 0 && !gm ? '<p class="hint">The newest email. The ones above it are quoted in it.</p>' : "") +
        '<div class="fb-grid"><div>' + field(E + ".from", "From", { type: "select", re: true, options: [["", "Type it in"]].concat(castOptions()) }) + "</div>" + head + "</div>" +
        (gm ? '<div class="fb-grid"><div>' + field(E + ".folded", "Folded (just a short grey preview)", { type: "check", re: true }) + "</div>" +
          (e.folded ? "<div>" + field(E + ".gmOpen", "Click to open", { type: "check" }) + "</div>" : "") + "</div>" +
          // a middle email can go behind a count with the ones next to it (the first of them holds the number)
          (k > 0 && k < last ? '<div class="fb-grid"><div>' + field(E + ".gmMore", "Hide behind a count", { type: "check", re: true }) + "</div>" +
            (e.gmMore && !(b.mails[k - 1] || {}).gmMore ? "<div>" + field(E + ".gmCount", "The count", { ph: String(gmRun(b.mails, k)) }) + "</div>" : "") + "</div>" : "") : "") +
        field(E + ".body", "The email", { type: "area", rows: 4, ph: gm ? "Hi both,\n\nDinner is at 6 on Sunday." : "Hi Shane,\n\nPlease sign the forms before Friday." }) +
        '<p class="hint">A picture goes on a line of its own, between empty lines: [picture: its link | describe it] or, with no picture, [picture: what it shows]</p>' +
        '<p class="tut-lab"><b>Attachments</b>' + help(E + ".atts") + "</p>" + attRows(E + ".atts", e.atts, "ml-att-add:" + i + ":" + k, "ml-att-del:" + i + ":" + k) +
        (last > 0 ? "<p>" + btn("ml-up:" + i + ":" + k, "&uarr;", "Move up") + btn("ml-down:" + i + ":" + k, "&darr;", "Move down") + btn("ml-del:" + i + ":" + k, "&times;", "Delete this email") + "</p>" : "") + "</li>");
    });
    h.push("</ol><p>" + btn("ml-add:" + i, "+ Add another email") + "</p>");
    return h.join("");
  }
  // an email window: only one in just the order the builder writes, with a look it knows
  READERS.mail = function (els) {
    var el = els[0], b = newBlock("mail"); if (els.length !== 1) no();
    var look = "";
    el.classList.forEach(function (c) {
      if (c === "mob" || c === "mail") return;
      if (mailLook(c) && c && c !== "gm") { if (look) no(); look = c; }
      else if (c === "theme-dark") b.theme = c;
      else if (c === "dark-text") b.darkText = true;
      else if (c === "wide" || c === MAIL_WINDOW) b.width = c;
      else if (c === "no-scroll") b.scroll = c;
      else no();
    });
    b.look = look; b.headBtns = mailLook(look).btns; b.title = mailLook(look).title; b.btns = mailButtons(look);
    var ks = kids(el);
    if (is(ks[0], "p.mail-photo")) { var im = kids(ks.shift()); if (im.length !== 1 || !is(im[0], "img")) no(); b.photo = im[0].getAttribute("src") || ""; b.photoAlt = im[0].getAttribute("alt") || ""; }
    if (is(ks[0], "p.mail-header")) {
      var hk = inl(ks.shift());
      if (is(hk[0], "span") && !hk[0].className) {
        var ics = Array.prototype.slice.call(hk[0].children);
        if (ics.length && kids(hk[0]).length !== ics.length) no();
        b.headBtns = ics.length ? ics.map(function (n) { var k = Object.keys(MAIL_ICONS).filter(function (x) { return is(n, "span.ic." + MAIL_ICONS[x]) && n.textContent === x; })[0]; return k || no(); }).join(" ") : hk[0].textContent;
        hk.shift(); if (!is(hk[0], "span.hide")) no(); hk.shift(); } else b.headBtns = "";
      b.title = hk.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
    } else b.noHeader = true;
    var line = function (label) {
      if (!is(ks[0], "p.mail-field")) return null;
      var fk = inl(ks[0]); if (!is(fk[0], "b") || fk[0].textContent !== label) return null;
      ks.shift(); return fk.slice(1);
    };
    var f = line("From:");
    if (f) mailFromBack(f, b);
    var toLine = function () {
      if (!is(ks[0], "p.mail-field") || !/^(To|Cc):$/.test((kids(ks[0])[0] || {}).textContent || "")) return;
      var who = "";
      inl(ks.shift()).forEach(function (n) {
        if (is(n, "b") && /^(To|Cc):$/.test(n.textContent)) who = n.textContent === "To:" ? "to" : "cc";
        else if (is(n, "br")) who = "";
        else if (n.nodeType === 3 && who) b[who] += n.nodeValue;
        else if (n.nodeType !== 3 || n.nodeValue.trim()) no();
      });
      b.to = b.to.trim(); b.cc = b.cc.trim();
    };
    f = line("Subject:"); if (f) b.subject = f.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
    if (!look && !b.noHeader && b.title === b.subject) b.title = "";
    toLine();
    if (is(ks[0], "p.mail-field") && (kids(ks[0])[0] || {}).textContent === "Attached:") attsBack(inl(ks.shift()).slice(1), b.atts);
    var earlier = [];
    if (is(ks[0], "div.mail-body")) {
      var ps = kids(ks.shift()), paras = [];
      // the old way: one quote and nothing else, starting "On", is an email quoting the one it answers
      var onlyOn = ps.length === 1 && is(ps[0], "div.quote") && /^On /.test((kids(ps[0])[0] || {}).textContent || "");
      if (!onlyOn) while (is(ps[0], "div.quote")) earlier.push(earlierBack(ps.shift()));
      if (!earlier.length && is(ps[ps.length - 1], "div.quote")) quoteBack(b, ps.pop(), gmTextBack);
      ps.forEach(function (p, k) {
        if (is(p, "p.mail-signature") && k === ps.length - 1) b.sig = gmTextBack(inl(p));
        else if (isSpacer(p)) paras.push(GAP);
        else if (is(p, "p") && !p.className) paras.push(gmTextBack(inl(p)));
        else if (is(p, "p.mail-img")) paras.push(mailImgBack(p));
        else no();
      });
      b.body = paraJoin(paras);
    }
    b.earlier = earlier; mailFromQuotes(b); ["from", "fromAcc", "fromText", "to", "cc", "body"].forEach(function (k) { b[k] = ""; }); b.atts = [];
    if (is(ks[0], "p.mail-btns")) {
      var bt = [];
      inl(ks.shift()).forEach(function (n, k) { if (k % 2) { if (!is(n, "span.hide")) no(); } else if (is(n, "span") && !n.className) {
        var ic = n.children[0], lab = n.textContent;
        if (ic) { lab = lab.slice(ic.textContent.length); var want = MAIL_BTN_ICONS[lab]; if (n.firstChild !== ic || n.children.length > 1 || !want || !is(ic, "span.ic." + want[0]) || ic.textContent !== want[1]) no(); }
        bt.push(lab);
      } else no(); });
      b.btns = bt.join("\n");
    } else b.noBtns = true;
    if (ks.length) no();
    if (b.darkText && !mailLook(b.look).can.photo) no();
    return b;
  };

  // ---------- Gmail: a thread, with a subject line, one or more emails and the Reply buttons ----------

  function newGmEmail(from) { return { from: from || "", name: "", acc: "", addr: "", date: "", to: "", body: "", atts: [] }; }
  function gmName(c, e) { return t(e.name) || (isProfile(c) ? appBit(c, "gm", "name") || nameOf(c) : nameOf(c)); }
  // the words of a Gmail email: an empty line between paragraphs, the markdown shortcuts and typed tags
  function gmText(s) { return paraBlocks(s).map(mailPara); }
  // and back: <b>, <i>, <u> and <s> as their shortcuts (every email look uses this)
  function gmTextBack(nodes) {
    return nodes.map(function (n) {
      if (isTyped(n)) return tagBack(n, gmTextBack(inl(n)));
      if (is(n, "br")) return "\n";
      return n.nodeType === 3 ? starBack(n.nodeValue) : textBack([n]);
    }).join("").replace(/^\s+|\s+$/g, "");
  }
  function attSpans(atts) {
    return atts.filter(function (x) { return t(x.name); }).map(function (x) { return '<span class="mail-attachment' + (x.kind ? " " + x.kind : "") + '">' + esc(t(x.name)) + "</span>"; }).join(" ");
  }
  function attsBack(nodes, into) {
    nodes.forEach(function (n) {
      if (is(n, "span.mail-attachment")) {
        var k = Array.prototype.filter.call(n.classList, function (x) { return x !== "mail-attachment"; });
        if (k.length > 1 || k[0] && k[0] !== "doc" && k[0] !== "img" || n.children.length) no();
        into.push({ name: n.textContent, kind: k[0] || "" });
      } else if (n.nodeType !== 3 || n.nodeValue.trim()) no();
    });
    if (!into.length) no();
  }
  function attRows(P, list, add, del) {
    var h = [];
    list.forEach(function (x, k) {
      h.push('<div class="fb-row">' + field(P + "." + k + ".name", "", { ph: "seating-plan.doc" }) +
        field(P + "." + k + ".kind", "", { type: "select", options: [["", "Paperclip"], ["doc", "Document"], ["img", "Picture"]] }) + btn(del + ":" + k, "&times;", "Remove") + "</div>");
    });
    return h.join("") + "<p>" + btn(add, "+ Attachment") + "</p>";
  }
  // how many emails in a row from k are hidden behind the count (not the first or last email)
  function gmRun(ms, k) { var n = 0; while (k + n < ms.length - 1 && ms[k + n].gmMore) n++; return n; }
  function gmHTML(b) {
    var L = ['<div class="' + containerClass(b, "gm") + '">'];
    if (b.gmTop) L.push('<p class="mob-header"><span class="back"><span class="ic ic-back">&#8592;</span></span> <span class="btns"><span class="ic ic-archive">&#128229;</span><span class="ic ic-delete">&#128465;</span><span class="ic ic-unread">&#9993;</span><span class="ic ic-menu">&#8942;</span></span></p>');
    if (!b.noTitle) L.push('<table><tbody><tr><td class="gm-title">' + esc(t(b.subject)) + (t(b.gmLabel) ? ' <span class="gm-label">' + esc(t(b.gmLabel)) + "</span>" : "") +
      '</td><td class="gm-star"><span class="ic ic-star">&#9734;</span></td></tr></tbody></table>');
    var shown = b.gms.filter(function (e) { return char(e.from) || t(e.name); }), grp = null;
    shown.forEach(function (e, k) {
      // the middle emails can be hidden behind a count: readers click it to show them
      var more = e.gmMore && k > 0 && k < shown.length - 1;
      if (grp && !more) { L.push("</details>"); grp = null; }
      if (more && !grp) { grp = e; L.push('<details class="gm-more"><summary><span class="gm-count">' + esc(t(e.gmCount) || String(gmRun(shown, k))) + '</span><span class="hide"> more emails</span></summary>'); }
      // someone from the cast, or a typed name with initials in a coloured circle
      var c = char(e.from); if (!c && !t(e.name)) return;
      if (!e.atts) e.atts = []; // emails made before attachments
      var a = c && accOf(c, e.acc, "gm");
      var addr = gmProfAddr(c, e.acc) || e.oldAddr && isProfile(c) ? '<span class="email pfp-' + slugOf(c) + accCls(a) + '"><span class="hide">' + esc(gmProfAddr(c, e.acc)) + "</span></span>" : esc(t(e.addr));
      var pic = c ? circle("gm-pfp", c, a) : circle("gm-pfp", { colour: e.colour || "2", initials: "", name: t(e.name), showInitials: true, pic: "", kind: "oneoff" });
      // a folded email can open with a click: a details line first, which readers click to show the whole email
      L.push('<div class="gm-msg' + (e.folded ? " gm-folded" : "") + '">' + (e.folded && e.gmOpen !== false ? '<details class="gm-open"><summary><span class="hide">[Open this email]</span></summary></details>' : "") + '<table><tbody><tr><td rowspan="2" class="gm-pfp-cell">' + pic + "</td>" +
        '<td class="gm-from">' + esc(c ? gmName(c, e) : t(e.name)) + (addr ? ' <span class="gm-address">&lt;' + addr + "&gt;</span>" : "") + "</td>" +
        '<td class="gm-date">' + esc(t(e.date)) + "</td></tr>" +
        '<tr><td class="gm-to">' + esc(t(e.to)) + ' <span class="ic ic-dropdown">&#9662;</span></td><td class="gm-btns">' + (b.gmReact ? '<span class="ic ic-emoji">&#9786;</span>' : "") + '<span class="ic ic-reply">&#8617;</span><span class="ic ic-more">&#8943;</span></td></tr></tbody></table>' +
        (t(e.body) || attSpans(e.atts) ? '<div class="gm-body">' + (t(e.body) ? gmText(e.body).join("") : "") + (attSpans(e.atts) ? '<p class="mail-field">' + hid("Attached: ") + attSpans(e.atts) + "</p>" : "") + "</div>" : "") + "</div>");
    });
    if (grp) L.push("</details>");
    if (!b.noFooter) L.push('<div class="gm-footer"><table class="gm-actions"><tbody><tr><td><span class="ic ic-reply">&#8617;</span> Reply</td>' +
      (b.noReplyAll ? "" : '<td><span class="ic ic-reply-all">&#8617;&#8617;</span> Reply all</td>') + '<td><span class="ic ic-forward">&#8618;</span> Forward</td>' + (b.gmRound ? '<td><span class="ic ic-emoji">&#9786;</span></td>' : "") + "</tr></tbody></table></div>");
    L.push("</div>");
    return L.join("\n");
  }
  READERS.gm = function (els) {
    var el = els[0], b = newBlock("mail"); if (els.length !== 1) no();
    mailLookChange(b, "gm"); b.look = "gm"; b.gms = [];
    settings(b, el, "gm", function (c) { if (c === MAIL_WINDOW) { b.width = c; return true; } });
    var ks = kids(el), cell = function (tr) { return kids(tr).map(function (x) { return is(x, "td") ? x : no(); }); };
    var rows = function (tb) { var tk = kids(tb); if (tk.length !== 1 || !is(tk[0], "tbody")) no(); return kids(tk[0]).map(function (x) { return is(x, "tr") ? cell(x) : no(); }); };
    // the top bar is only ever the one the builder writes; anything else stays as HTML
    b.gmTop = is(ks[0], "p.mob-header");
    if (b.gmTop && Array.prototype.map.call(ks.shift().querySelectorAll(".ic"), function (x) { return x.className; }).join() !== "ic ic-back,ic ic-archive,ic ic-delete,ic ic-unread,ic ic-menu") no();
    b.gmReact = false; b.gmRound = false; var reacts = [];
    if (is(ks[0], "table")) {
      var r = rows(ks.shift()); if (r.length !== 1 || r[0].length !== 2 || !is(r[0][0], "td.gm-title") || !is(r[0][1], "td.gm-star") || r[0][1].textContent.trim() !== "☆") no();
      var tk = inl(r[0][0]);
      if (is(tk[tk.length - 1], "span.gm-label")) b.gmLabel = tk.pop().textContent; else b.gmLabel = "";
      b.subject = tk.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
    } else b.noTitle = true;
    // emails hidden behind a count: a details box with the count, then the emails, read as emails ticked to hide
    var flat = [], marks = [];
    while (is(ks[0], "div.gm-msg") || is(ks[0], "details.gm-more")) {
      var x = ks.shift();
      if (is(x, "div.gm-msg")) { flat.push(x); marks.push(null); continue; }
      var dk = kids(x), sm = dk.shift(), sk = sm ? kids(sm) : [];
      if (!is(sm, "summary") || sk.length !== 2 || !is(sk[0], "span.gm-count") || !is(sk[1], "span.hide") || sk[1].textContent !== " more emails" || inl(sm).length !== 2 || !dk.length || x.attributes.length !== 1) no();
      dk.forEach(function (d, j) { if (!is(d, "div.gm-msg")) no(); flat.push(d); marks.push({ count: j ? null : sk[0].textContent, n: dk.length }); });
    }
    ks = flat.concat(ks);
    while (is(ks[0], "div.gm-msg")) {
      var gmEl = ks.shift(), mk = kids(gmEl), e = newGmEmail(), mark = marks[b.gms.length];
      if (mark) { e.gmMore = true; if (mark.count !== null) e.gmCount = mark.count === String(mark.n) ? "" : mark.count; }
      gmEl.classList.forEach(function (c) { if (c !== "gm-msg" && c !== "gm-folded" && c !== "folded") no(); /* "folded" is the old name */ });
      e.folded = gmEl.classList.contains("gm-folded") || gmEl.classList.contains("folded");
      if (is(mk[0], "details.gm-open")) { if (!e.folded) no(); mk.shift(); e.gmOpen = true; } else if (e.folded) e.gmOpen = false; // older folded emails had no click to open
      if (!is(mk[0], "table")) no();
      var rr = rows(mk[0]); if (rr.length !== 2 || rr[0].length !== 3 || rr[1].length !== 2) no();
      var pc = kids(rr[0][0]); if (!is(rr[0][0], "td.gm-pfp-cell") || pc.length !== 1 || !is(pc[0], "span.gm-pfp")) no();
      var fk = inl(rr[0][1]), ad = is(fk[fk.length - 1], "span.gm-address") ? fk.pop() : null, sl = slugIn(pc[0]), c;
      var name = fk.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
      if (sl) {
        c = personBySlug(sl);
        var acc = pc[0].querySelector("[class*=acc-]"); e.acc = acc ? acc.className.match(/(?:^|\s)acc-([a-z0-9-]+)/)[1] : "";
        var em = ad && ad.querySelector("span.email");
        // a profile with no address of its own: none, or one typed in
        if (!em) { if (ad) e.addr = ad.textContent.replace(/^</, "").replace(/>$/, ""); }
        else {
          var hd = em.querySelector(":scope > span.hide"), addr = hd ? hd.textContent : "";
          if (!addr) e.oldAddr = true; // from before: a profile with no address still had its (empty) address span
          if (e.acc && !accOf(c, e.acc, "gm")) c.prof.accounts.push({ acc: e.acc, app: "gm", pic: "", name: "", handle: addr, sq: false });
          else if (!e.acc && c.unknown && !t(c.prof.email)) { c.prof.email = addr; c.orig = JSON.stringify(profileData(c)); }
        }
      } else {
        c = personByName(name, false); looks(c, pc[0]);
        if (ad) e.addr = ad.textContent.replace(/^</, "").replace(/>$/, "");
      }
      e.from = c.id; if (name !== gmName(c, { name: "" })) e.name = name;
      if (!is(rr[0][2], "td.gm-date") || !is(rr[1][0], "td.gm-to") || !is(rr[1][1], "td.gm-btns")) no();
      reacts.push(!!rr[1][1].querySelector(".ic-emoji"));
      e.date = rr[0][2].textContent.trim();
      var tk2 = inl(rr[1][0]); if (!is(tk2[tk2.length - 1], "span.ic.ic-dropdown")) no(); tk2.pop();
      e.to = tk2.map(function (n) { return n.nodeType === 3 ? n.nodeValue : no(); }).join("").trim();
      if (mk[1]) { if (!is(mk[1], "div.gm-body") || mk.length > 2) no(); var gb = kids(mk[1]); if (is(gb[gb.length - 1], "p.mail-field")) attsBack(inl(gb.pop()), e.atts); e.body = paraJoin(gb.map(function (p) { return isSpacer(p) ? GAP : is(p, "p") && !p.attributes.length ? gmTextBack(inl(p)) : is(p, "p.mail-img") ? mailImgBack(p) : no(); })); }
      b.gms.push(e);
    }
    if (is(ks[0], "div.gm-footer")) { ks.shift(); b.noReplyAll = !el.querySelector(".gm-footer .ic-reply-all"); b.gmRound = !!el.querySelector(".gm-footer .ic-emoji"); } else b.noFooter = true;
    if (ks.length) no();
    // the emoji button is on every email or none
    b.gmReact = reacts.indexOf(true) >= 0; if (b.gmReact && reacts.indexOf(false) >= 0) no();
    b.mails = b.gms.map(gmToItem); delete b.gms;
    return b;
  };

  function blockHTML(b) { if (b.type === "raw") return t(b.html); if (b.type === "text") return storyHTML(b.html, b.bare); var start = tlCount; return onePerLine(tlAll(appHTML(b), start)); }
  // any [[shown|meaning]] or {{shown|hidden}} left in a chat's words (names, titles, times, counts and so on) becomes a translation or easter egg,
  // then they're all numbered in the order they come, carrying on the count
  function tlAll(html, start) {
    html = html.split(/(<[^>]*>)/).map(function (bit) { return bit.charAt(0) === "<" || !shorts() ? bit : fakeLinks(tlMarks(bit)); }).join("");
    tlCount = start;
    return html.replace(/(<a class="tl(?: egg)?" href="#t)\d*"/g, function (m, a) { tlCount += 1; return a + tlCount + '"'; });
  }
  function appHTML(b) {
    LAB_OLD = !!b.labOld; OFF_OLD = !!b.offOld;
    // a voice message's hidden name says it's a voice message
    return appHTML1(b).replace(/:<\/em> <\/span>(\s*<span class="play ic ic-play">)/g, function (x, p) { OFF_SPOTS++; return OFF_OLD ? x : ":</em> [Voice message] </span>" + p; })
      // AO3 deletes a line with nothing in it, so a plain circle on its own line gets a hidden space
      .replace(/(<p class="avatar[^"]*">)<\/p>/g, '$1<span class="hide"> </span></p>');
  }
  function appHTML1(b) {
    curAlts = {};
    curAlts = altsOf(b);
    try { return hideFix(povAnyIn(b, withAlts(appHTML2(b)))); } finally { curAlts = {}; }
  }
  // The typed copy inside a profile's name or handle (for readers with the style off) says what the profile shows right there:
  // in that app and era, for that alt or extra account, on that phone, rules written by hand in its Extra additions included.
  // Each profile's own CSS is the guide: the rule that wins for the span is the one whose words go in.
  var HIDE_RULES = {}, HIDE_DONE = {}, HIDE_N = 0;
  function hideRules(c) {
    var css = "";
    try { css = MP.css(profileData(c)).css; } catch (e) { css = ""; }
    css += "\n" + t(c.prof && c.prof.extra);
    var hit = HIDE_RULES[c.id];
    if (hit && hit.css === css) return hit.rules;
    var rules = [], re = /([^{}]+)\{([^{}]*)\}/g, m, n = 0, sl = slugOf(c), spec = function (x) { return (x.match(/#/g) || []).length * 10000 + (x.match(/\.|\[|:(?!:)/g) || []).length * 100 + n / 100000; };
    rules.locks = []; rules.labels = [];
    while ((m = re.exec(css.replace(/\/\*[\s\S]*?\*\//g, ""))) !== null) {
      var ct = m[2].match(/(?:^|;)\s*content:\s*"((?:[^"\\]|\\[\s\S])*)"\s*(?:;|$)/), off = /(?:^|;)\s*content:\s*none\s*(?:;|$)/.test(m[2]); if (!ct && !off) continue;
      // the padlock a profile draws after a handle, and the grey line it fills on Twitter/X ("Parody account"): on, or taken off again for one account
      m[1].split(",").forEach(function (sel) {
        var lk = sel.trim().match(/^([\s\S]*):has\(>\s*(\.handle\.pfp-([a-z0-9-]+)[^\s)]*)\)(\s*~\s*\.time)?::(?:before|after)$/);
        if (lk && lk[3] === sl) rules.locks.push({ base: lk[1] + ":has(> " + lk[2] + ")", handle: lk[2], time: !!lk[4], on: !off, spec: spec(sel), n: n++ });
        var lb = sel.trim().match(/^([\s\S]*\.label\.pfp-([a-z0-9-]+)[^\s>+~]*)::after$/);
        if (lb && lb[2] === sl) rules.labels.push({ sel: lb[1], text: off ? "" : MP.unstr(ct[1]), spec: spec(sel), n: n++ });
      });
      if (!ct) continue;
      m[1].split(",").forEach(function (sel) {
        var x = sel.trim().match(/^([\s\S]*\.pfp-([a-z0-9-]+)[^\s>+~]*)::(before|after)$/); if (!x || x[2] !== sl) return;
        var last = x[1].split(/[\s>+~]+/).pop(); if (!/\.(name|handle)(?![a-z0-9-])/.test(last)) return;
        rules.push({ sel: x[1], pseudo: x[3], text: MP.unstr(ct[1]), spec: spec(x[1]), n: n++ });
      });
    }
    HIDE_RULES[c.id] = { css: css, rules: rules };
    return rules;
  }
  // the last run's added words, by name or handle span (in the order they come)
  var HIDE_LAST = { more: [] }, HIDE_MORE = {};
  function hideWant(cls) { return /(^| )(name|handle)( |$)/.test(cls) && /(^| )pfp-[a-z0-9-]/.test(cls); }
  function hideEls(box) { return Array.prototype.filter.call(box.querySelectorAll('span[class*="pfp-"]'), function (el) { var f = el.firstChild; return hideWant(el.className) && f && f.nodeType === 1 && f.tagName === "SPAN" && f.className === "hide" && f.children.length === 0; }); }
  // what a profile draws by itself on a post's name line: its padlock, and its grey Twitter/X line
  function profDraws(lineHTML) { hideFix(lineHTML); var mo = HIDE_LAST.more || [], all = mo.join(""); return { lock: all.indexOf(" (private account)") >= 0, label: all.replace(/ \(private account\)/g, "") !== "" }; }
  function twDraws(c, a, m, kind) {
    if (!isProfile(c)) return {};
    return profDraws('<div class="mob ' + (kind === "reply" ? "tw-reply" : "tw") + '"><p class="top"><span class="who">' + twNameHTML(c, a) + '</span> <span class="tw-handle">' + twHandleHTML(c, a) + "</span>" +
      (t(m.time) ? ' <span class="time">· 1h</span>' : "") + (m.noLabel ? "" : profLabel(c, a)) + "</p></div>");
  }
  function igDraws(c, nameH) { return isProfile(c) && nameH.indexOf('<span class="handle ') >= 0 ? profDraws('<div class="mob ig"><p class="top">' + nameH + "</p></div>") : {}; }
  function hideFix(html) {
    HIDE_LAST = { more: [] };
    if (html.indexOf('<span class="hide">') < 0 || html.indexOf("pfp-") < 0) return html;
    var bySlug = {}, any = false;
    S.cast.forEach(function (c) { if (isProfile(c)) { var r = hideRules(c); if (r.length || r.locks.length || r.labels.length) { bySlug[slugOf(c)] = r; any = true; } } });
    if (!any) return html;
    var key = html + "\u0000" + Object.keys(bySlug).map(function (k) { return k + ":" + HIDE_RULES[S.cast.filter(function (c) { return isProfile(c) && slugOf(c) === k; })[0].id].css.length; }).join(",");
    if (key in HIDE_DONE) { HIDE_LAST = { more: HIDE_MORE[key] || [] }; return HIDE_DONE[key]; }
    var SPAN = /(<span class="([^"]*)"><span class="hide">)([^<]*)(<\/span>)/g, want = hideWant;
    var box = document.createElement("div"); box.id = "workskin"; box.innerHTML = html;
    var els = hideEls(box);
    var i = 0, n = 0; html.replace(SPAN, function (all, a, cls) { if (want(cls)) n++; return all; });
    // what the profile draws beside a name that readers with the style off can't see, said in words after the typed copy:
    // " (private account)" after a handle with its padlock, and the Twitter/X line after the name, like " (parody account)".
    // (Not when the padlock or the line is real text in the HTML already.)
    var inW = function (sel) { return "#workskin " + sel.trim().replace(/^#workskin\s+/, ""); }, more = [];
    var line = function (el) { return el.closest("p") || el.parentNode; };
    if (n === els.length) Object.keys(bySlug).forEach(function (sl) {
      var R = bySlug[sl], lockOn = [], labelOf = [];
      R.locks.forEach(function (r) {
        var hit = []; try { hit = box.querySelectorAll(inW(r.base)); } catch (e) { hit = []; }
        Array.prototype.forEach.call(hit, function (E) {
          if (r.time) { var sib = E.nextElementSibling, ok = false; while (sib) { if (sib.matches(".time")) ok = true; sib = sib.nextElementSibling; } if (!ok) return; }
          var h = null; try { h = E.querySelector(":scope > " + r.handle); } catch (e) { h = null; }
          var k = els.indexOf(h); if (k < 0) return;
          if (!lockOn[k] || r.spec >= lockOn[k].spec) lockOn[k] = r;
        });
      });
      lockOn.forEach(function (r, k) { if (r && r.on && !line(els[k]).querySelector(".lock")) more[k] = (more[k] || "") + " (private account)"; });
      Array.prototype.forEach.call(box.querySelectorAll("span.label.pfp-" + sl), function (L) {
        var win = null;
        R.labels.forEach(function (r) { var ok = false; try { ok = L.matches(inW(r.sel)); } catch (e) { ok = false; } if (ok && (!win || r.spec >= win.spec)) win = r; });
        if (!win || !t(win.text) || line(L).querySelector(".tw-account-label, span.label:not([class*=pfp-])")) return;
        var nm = line(L).querySelector("span.name.pfp-" + sl), k = els.indexOf(nm); if (k < 0) return;
        more[k] = (more[k] || "") + " (" + t(win.text).toLowerCase() + ")";
      });
    });
    var out = n !== els.length ? html : html.replace(SPAN, function (all, a, cls, old, z) {
      if (!want(cls)) return all;
      var k = i++, el = els[k], sl = (cls.match(/(?:^| )pfp-([a-z0-9-]+)/) || [])[1], rules = bySlug[sl]; if (!rules) return all;
      var win = {}, add = more[k] || "";
      // (a typed copy that says it already doesn't get it twice)
      var said = function (tx) { return add && tx.slice(-add.length).toLowerCase() === add.toLowerCase() ? tx : tx + add; };
      rules.forEach(function (r) { var ok = false; try { ok = el.matches("#workskin " + r.sel.replace(/^#workskin\s+/, "")); } catch (e) { ok = false; } if (ok && (!win[r.pseudo] || r.spec >= win[r.pseudo].spec)) win[r.pseudo] = r; });
      // shown as unsaved on WhatsApp, they go by their own name: a name this phone saved them under doesn't count,
      // also when the profile has no number (and so no rule of its own for it)
      if (el.closest(".wa .unsaved")) ["before", "after"].forEach(function (k) { if (win[k] && win[k].sel.indexOf(".unsaved") < 0 && /\.pov-/.test(win[k].sel)) delete win[k]; });
      var shown = (win.before ? win.before.text : "") + (win.after ? win.after.text : "");
      if (!shown) return add ? a + esc(said(el.firstChild.textContent)) + z : all;
      // the skin writes the @ or u/ before a handle itself, so it stays in the typed copy
      var pre = (old.match(/^(@|u\/)/) || [""])[0];
      return a + pre + esc((pre && shown.indexOf(pre) === 0 ? shown.slice(pre.length) : shown) + add) + z;
    });
    if (++HIDE_N > 400) { HIDE_DONE = {}; HIDE_MORE = {}; HIDE_N = 0; }
    HIDE_DONE[key] = out; HIDE_MORE[key] = more; HIDE_LAST = { more: more };
    return out;
  }
  // pov-<someone> on a box's top line, for any app that doesn't set it itself (for rules in a profile's Extra additions)
  var OWN_POV = ["imsg", "wa", "twdm", "igdm", "twfeed"];
  function povAnyIn(b, html) {
    var c = char(b.povAny);
    if (!isProfile(c) || OWN_POV.indexOf(b.type) >= 0) return html;
    return html.replace(/ class="([^"]*)"/, function (m, cls) { return /(^|\s)pov-/.test(cls) ? m : ' class="' + cls + " pov-" + slugOf(c) + '"'; });
  }
  function povAnyField(b, P) {
    var ps = S.cast.filter(isProfile);
    if (OWN_POV.indexOf(b.type) >= 0 || !ps.length) return "";
    return field(P + ".povAny", "Whose phone it is", { type: "select", options: [["", "Not set"]].concat(ps.map(function (c) { return [c.id, nameOf(c) + " (pov-" + slugOf(c) + ")"]; })) });
  }
  function appHTML2(b) {
    var pov = char(b.pov);
    povOwner = (b.type === "imsg" || b.type === "wa") && isProfile(pov) && b.povCls !== false ? slugOf(pov) : "";
    if (b.type === "imsg") return imsgHTML(b);
    if (b.type === "wa") return waHTML(b);
    if (/^tw(thread|feed|one)$/.test(b.type) && twcYear(b)) return twcFeedHTML(b);
    if (b.type === "twthread") return twThreadHTML(b);
    if (b.type === "twfeed" || b.type === "twone") return twFeedHTML(b);
    if (b.type === "twdm") return twdmHTML(b);
    if (b.type === "igfeed" || b.type === "igone") return igFeedHTML(b);
    if (/^tb(feed|one|old)$/.test(b.type)) return tbFeedHTML(b);
    if (b.type === "fbone" || b.type === "fbfeed") return fbHTML(b);
    if (b.type === "fbm") return fbmHTML(b);
    if (isRd(b)) return rdHTML(b);
    if (isGr(b)) return grHTML(b);
    if (b.type === "text") return storyHTML(b.html, b.bare);
    if (b.type === "igdm") return igdmHTML(b);
    if (isDc(b)) return dcHTML(b);
    if (isMail(b)) return mailHTML(b);
    return "";
  }
  // which app a piece of HTML is from, by the Megaskin's classes
  function appOf(el) {
    if (is(el, ".mob.imsg")) return "imsg";
    if (is(el, ".mob.wa")) return "wa";
    if (is(el, ".mob.twdm")) return "twdm";
    if (is(el, ".mob.igdm")) return "igdm";
    if (is(el, ".mob.dc")) return "dc";
    if (is(el, ".tw-feed")) return "tw";
    if (is(el, ".twc12-feed, .twc16-feed")) return "twc";
    if (is(el, ".mob.twc12, .mob.twc16")) return "twcone";
    if (is(el, ".mob.tw")) return "twone";
    if (is(el, ".mob.ig, .ig-feed")) return "ig";
    if (is(el, ".mob.tb, .tb-feed")) return "tb";
    if (is(el, ".mob.mail")) return "mail";
    if (is(el, ".mob.fbm")) return "fbm";
    if (is(el, ".mob.fb, .fb-feed")) return "fb";
    if (is(el, ".mob.gm")) return "gm";
    if (is(el, ".mob.rd")) return "rd";
    if (is(el, ".mob.gr")) return "gr";
    return "";
  }
  function rawBlock(html) { var b = newBlock("raw"); b.html = html.trim(); return b; }
  // HTML with the bits that change nothing taken out: plain spans and divs, b and i, and empty paragraphs
  function plainer(html) {
    var box = document.createElement("div");
    box.innerHTML = html;
    box.querySelectorAll("span, div, b, i").forEach(function (n) {
      if (n.attributes.length) return;
      if (n.tagName === "SPAN") { n.replaceWith.apply(n, Array.prototype.slice.call(n.childNodes)); return; }
      var to = document.createElement({ DIV: "p", B: "strong", I: "em" }[n.tagName]);
      while (n.firstChild) to.appendChild(n.firstChild);
      n.replaceWith(to);
    });
    box.querySelectorAll("p").forEach(function (n) { if (!n.attributes.length && !n.textContent.replace(/\u00a0/g, " ").trim() && !n.querySelector("img, a")) n.remove(); });
    return box.innerHTML;
  }
  // the tags a story text box would take out, keeping just their words
  function notStory(html) {
    var box = document.createElement("div"), seen = [];
    box.innerHTML = html;
    box.querySelectorAll("*").forEach(function (n) {
      var tag = n.tagName.toLowerCase(), cls = n.getAttribute("class");
      if (n.closest("a.tl")) return; // translations and easter eggs are kept
      if (!cls && (STORY_TAGS[n.tagName] || tag === "span" || tag === "img")) return;
      var name = "<" + tag + (cls ? ' class="' + cls + '"' : "") + ">";
      if (seen.indexOf(name) < 0) seen.push(name);
    });
    return seen;
  }
  // one chat's HTML into a block, or null if it isn't one this builder makes in just that way
  // a one-off already in the cast who looks different here (another colour or picture) is read as someone new
  // (the chat is tried up to three times: as it is, then with its own one-offs, then with the phone's owner read the older way too)
  var ownLooks = false, ownOld = false;
  // the words after WhatsApp's delivered and sent ticks are new: HTML from before them still reads
  // (and the caller's name in a group call box: HTML from before it, with none, still reads)
  var CALL_FROM_RE = /<\/b><span class="hide"> from [^<]*<\/span><\/p>/g;
  // the typed copy inside a profile's name, handle or flair is only for readers with the style off: the profile says what it is.
  // HTML whose copy is different (made with an older profile, or before an alt or account's own name was used) still reads
  var PROF_HIDE_RE = /(<span class="(?:name|handle|label)(?: [a-z0-9-]+)* pfp-[a-z0-9-]+(?: [a-z0-9-]+)*">)<span class="hide">[^<]*<\/span>/g;
  var ONE_WORDS = { replies: "reply", retweets: "retweet", likes: "like", comments: "comment", votes: "vote", views: "view", members: "member" };
  var ONE_RE = /((?:^|[> ])1(?:<\/span>)?<span class="hide"> )(replies|retweets|likes|comments|votes|views)(?=[<, ])/g;
  function dupOff(html) {
    if (html.indexOf("pfp-") < 0 || !/class="(lock |tw-account-label"|label")/.test(html)) return html;
    var box = document.createElement("div"); box.innerHTML = html;
    var typed = Array.prototype.slice.call(box.querySelectorAll(".lock:not([class*=pfp-]), .tw-account-label:not([class*=pfp-]), span.label:not([class*=pfp-])")); if (!typed.length) return html;
    var recs = typed.map(function (x) {
      var pv = x.previousSibling, sp = pv && pv.nodeType === 1 && pv.className === "hide" && pv.textContent === " " && x.classList.contains("ic-lock") ? pv : null;
      var r = { x: x, sp: sp, par: x.parentNode, next: x.nextSibling, lock: x.classList.contains("lock") };
      if (sp) sp.remove(); x.remove(); return r;
    });
    hideFix(box.innerHTML);
    var more = HIDE_LAST.more || [], els = hideEls(box), gone = 0;
    recs.reverse().forEach(function (r) {
      var line = r.par.closest("p") || r.par;
      var dup = els.some(function (el, k) { return more[k] && line.contains(el) && (r.lock ? / \(private account\)/.test(more[k]) : !!more[k].replace(" (private account)", "")); });
      if (dup) { gone++; return; }
      r.par.insertBefore(r.x, r.next); if (r.sp) r.par.insertBefore(r.sp, r.x);
    });
    return gone ? box.innerHTML : html;
  }
  function tickless(b, x, old) {
    x = x.replace(PROF_HIDE_RE, '$1<span class="hide"></span>');
    // (a count of 1 used to say "1 replies": now it's "1 reply", and the older words still read)
    x = x.replace(ONE_RE, function (all, a, w) { return a + ONE_WORDS[w]; }).replace(/>View all 1 comments</g, ">View 1 comment<");
    if (isRd(b)) x = x.replace(/(^|[>; ])1 (views|members)(?=[<& ]|$)/g, function (all, a, w) { return a + "1 " + ONE_WORDS[w]; });
    // (and a padlock or grey line typed on a post whose profile draws its own: the profile's is the one kept)
    if (/^(tw|ig)/.test(b.type)) x = dupOff(x);
    // (the hidden name on the typing dots used to be the profile's own name, where it's now the one the phone's owner has them saved as)
    // WhatsApp: a profile's number is the profile's, so pasted HTML with another (or none) still reads
    if (b.type === "wa") x = x.replace(/(<span class="wa-no pfp-[^"]*"><span class="hide">)[^<]*(<\/span>)/g, "$1$2");
    if (b.type === "imsg" || b.type === "wa") x = x.replace(/<span class="hide"><em>[^<]*<\/em> is typing\.\.\.<\/span>/g, '<span class="hide"><em></em> is typing...</span>');
    // (and Reddit's hidden "replying to" line, which repeats the name of the comment above)
    if (isRd(b)) x = x.replace(/<span class="hide">, replying to [^<]*<\/span>/g, '<span class="hide">, replying to </span>');
    if (old) x = x.replace(CALL_FROM_RE, "</b></p>");
    return b.type === "wa" ? x.split(WA_TICK_WORDS.delivered).join("").split(WA_TICK_WORDS.sent).join("") : x;
  }
  // every chat read in, with what it has to build back to (checked again once all of them are read)
  var READ_AS = [];
  // whose phone a pov- class says it is, while a chat from an app that doesn't use pov- itself is read
  var povHint = "";
  // the phone's owner by the hidden name on their messages: the profile the pov- class names, or a profile with that name
  function ownerByName(name, not) {
    if (ownOld) return null; // the last try at a chat reads the owner the older way, as a one-off
    var ok = function (c) { return c && c !== not && isProfile(c) && (nameOf(c) === name || shownName(c) === name); };
    var p = povHint ? personBySlug(povHint) : null;
    return ok(p) ? p : S.cast.filter(ok)[0] || null;
  }
  // one-offs made while reading this paste
  var pasteFresh = [];
  // someone new in a chat who's the same as a one-off already in the cast (from a chat before it, or pasted before)
  // is read as that one-off, as long as every chat still builds back the same. A one-off from earlier in this paste
  // that never showed a picture or colour (like a name in an iMessage group) can take this chat's looks.
  function sameOneOffs(b, want, noFrom) {
    var same = function (x) { return canon(tickless(x, blockHTML(x), noFrom)) === want; };
    var swap = function (x, from, to) { return JSON.parse(JSON.stringify(x).split('"' + from + '"').join('"' + to + '"')); };
    var used = JSON.stringify(b);
    fresh.slice().forEach(function (fid) {
      var F = char(fid); if (!F || F.kind !== "oneoff" || used.indexOf('"' + fid + '"') < 0) return;
      var key = nameOf(F).toLowerCase();
      var es = S.cast.filter(function (E) { return E.kind === "oneoff" && E.id !== fid && fresh.indexOf(E.id) < 0 && nameOf(E).toLowerCase() === key; });
      var done = es.some(function (E) {
        var nb = swap(b, fid, E.id); if (!same(nb)) return false;
        b = nb; return true;
      }) || es.some(function (E) {
        if (pasteFresh.indexOf(E.id) < 0) return false;
        var keep = JSON.stringify(E), nb = swap(b, fid, E.id);
        Object.keys(F).forEach(function (k) { if (k !== "id" && k !== "name" && k !== "open") E[k] = JSON.parse(JSON.stringify(F[k])); });
        if (same(nb) && READ_AS.every(function (r) { return canon(tickless(r.b, blockHTML(r.b), r.noFrom)) === r.want; })) { b = nb; return true; }
        Object.keys(E).forEach(function (k) { delete E[k]; }); Object.assign(E, JSON.parse(keep)); return false;
      });
      if (done) S.cast = S.cast.filter(function (c) { return c.id !== fid; });
    });
    fresh.forEach(function (id) { if (char(id) && pasteFresh.indexOf(id) < 0) pasteFresh.push(id); });
    return b;
  }
  // A chat that can't be read gets one more try with its fake links turned back into what was typed, << >>:
  // a box that takes plain words (a title, a count, a description) can then hold one. Links that are part of how a
  // piece is built stay as they are: a link card's title, a "Replying to" line, a name, an address on its own line, and #tags and @names.
  var FAKE_TXT = 0;
  function fakeToText(f) {
    var par = f.parentNode, only = par && par.childNodes.length === 1;
    // first the careful way; then a link alone on its line too; last every link there is (a read only counts when it writes the same HTML back)
    if (f.children.length || FAKE_TXT < 3 && (/^[#@]/.test(f.textContent) || f.closest("p.reply, p.who")) || FAKE_TXT < 2 && only && is(par, "p")) return;
    f.replaceWith(document.createTextNode(shorts() ? "<<" + f.textContent + ">>" : '<span class="fake-link">' + f.textContent + "</span>"));
  }
  function readChat(els) {
    FAKE_TXT = 0;
    var b = readChat0(els);
    if (!b && els.some(function (e) { return e.querySelector("span.fake-link"); })) { try { while (!b && FAKE_TXT < 3) { FAKE_TXT++; b = readChat0(els); } } finally { FAKE_TXT = 0; } }
    return b;
  }
  function readChat0(els, own) {
    ownLooks = !!own; ownOld = own === 2;
    // old style Tumblr had no checkmarks: any on an old post are left out
    els.forEach(function (e) { if (e.matches(".tb.post.old")) e.querySelectorAll(".tb-checks").forEach(function (x) { x.remove(); }); });
    var keep = JSON.stringify(S.cast), html = els.map(function (e) { return e.outerHTML; }).join("\n"), given = els;
    els = els.map(function (e) { var c = e.cloneNode(true); c.querySelectorAll("a.tl").forEach(tlToText); if (FAKE_TXT) c.querySelectorAll("span.fake-link").forEach(fakeToText); return c; });
    fresh = []; looked = [];
    try {
      // everyone with a profile class comes first, so a name typed in a hidden label can be matched to them
      // (on someone's phone, an iMessage or WhatsApp chat with pov-, the hidden name is what they have that person saved as)
      var pv = els[0].matches(".mob.imsg, .mob.wa") && (els[0].className.match(/(?:^|\s)pov-([a-z0-9-]+)/) || [])[1];
      els.forEach(function (e) {
        [e].concat(Array.prototype.slice.call(e.querySelectorAll("[class*=pfp-]"))).forEach(function (x) {
          (x.className.match(/(?:^|\s)pfp-[a-z0-9-]+/g) || []).forEach(function (c) {
            var p = personBySlug(c.trim().slice(4)), h = x.querySelector(":scope > .hide");
            if (!is(x, "span.name") || !h || !p.unknown) return;
            var v = h.textContent, mine = pv && pv !== slugOf(p), sv = (p.prof.saved || []).filter(function (y) { return y.owner === pv; })[0];
            // a profile with no CSS here yet goes by the name in its hidden text
            if (!p.name.trim()) { p.name = v; if (mine) povNamed[p.id] = pv; }
            else if (!mine && povNamed[p.id] && v !== p.name) {
              // first seen on someone's phone, now with their own name: the earlier name becomes what that phone has them saved as
              var was = povNamed[p.id];
              if (!(p.prof.saved || []).some(function (y) { return y.owner === was; })) p.prof.saved.push({ owner: was, as: p.name, pic: "" });
              p.name = v; delete povNamed[p.id];
            }
            if (mine && !sv && v !== p.name) p.prof.saved.push({ owner: pv, as: v, pic: "" });
            p.orig = JSON.stringify(profileData(p));
          });
        });
      });
      // the phone's owner with no CSS here yet: their name is only in the hidden words on their own messages
      var pvAny = pv || (els[0].className.match(/(?:^|\s)pov-([a-z0-9-]+)/) || [])[1], me = pvAny && personBySlug(pvAny), mine1 = me && me.unknown && !me.name.trim() && els[0].querySelector(".msg.out .hide em");
      if (mine1 && /\S:\s*$/.test(mine1.textContent)) { me.name = mine1.textContent.replace(/:\s*$/, "").trim(); me.orig = JSON.stringify(profileData(me)); }
      // pov-<someone> on the top line of an app that doesn't use it itself: taken off to read the box, then kept
      var app0 = appOf(els[0]), povA = ["imsg", "wa", "twdm", "igdm"].indexOf(app0) < 0 && !is(els[0], ".tw-feed.app") && els[0].className.match(/(?:^|\s)(pov-([a-z0-9-]+))(?=\s|$)/);
      if (povA) els[0].classList.remove(povA[1]);
      var labs = labelsOff(els), offs = wordsOff(els), b;
      povHint = povA ? povA[2] : "";
      // the owner's own circle with an extra account's class: kept as the block's account choice
      var pAcc = els[0].querySelector(".tw-me [class*=acc-], p.ig-story.me [class*=acc-], p.fb-composer > .avatar [class*=acc-], :scope > p.header > .avatar [class*=acc-]");
      pAcc = pAcc && pAcc.className.match(/(?:^|\s)acc-([a-z0-9-]+)/);
      try { b = READERS[app0](els); if (pAcc && b && POV_APP[b.type] && isProfile(char(b.pov))) b.povAcc = pAcc[1]; } finally { povHint = ""; if (povA) els[0].classList.add(povA[1]); }
      if (povA) b.povAny = personBySlug(povA[2]).id;
      // hand the picture words back out to the pictures they were on (a chat with none is older HTML, kept as it was)
      LAB_READ = labs.slice(); LAB_SPOTS = 0; OFF_SPOTS = 0; b.labOld = false; b.offOld = false;
      try { blockHTML(b); } finally { LAB_READ = null; }
      if (!labs.length && LAB_SPOTS) b.labOld = true;
      if (!offs && OFF_SPOTS) b.offOld = true;
      tlCount = 0;
      // a generic alt (alt-juniors, alt-1) next to someone's profile class
      var alts = {}, bare = {};
      els.forEach(function (e) {
        e.querySelectorAll("[class*=alt-][class*=pfp-]").forEach(function (x) {
          // an older alt-pfp1 (or alt-pfp-1) stays as written
          var a = x.className.match(/(?:^|\s)alt-([a-z0-9]+(?:-[a-z0-9]+)*)(?=\s|$)/), sl = x.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/);
          if (a && sl && (!/^pfp/.test(a[1]) || /^pfp-?\d+$/.test(a[1]))) alts[personBySlug(sl[1]).id] = a[1];
        });
        // one of theirs with no alt on it: the alt is only on some messages, so it's those messages' own
        e.querySelectorAll("[class*=pfp-]").forEach(function (x) { var sl = x.className.match(/(?:^|\s)pfp-([a-z0-9-]+)/); if (sl && !/(?:^|\s)alt-/.test(x.className)) bare[sl[1]] = true; });
      });
      if (b.msgs) Object.keys(alts).forEach(function (id) { if (!/^pfp/.test(alts[id]) && bare[slugOf(char(id))] && b.msgs.some(function (m) { return m.from === id && m.as; })) delete alts[id]; });
      // a message's own alt that's the chat's alt anyway
      if (b.msgs) b.msgs.forEach(function (m) { if (m.as && alts[m.from] && m.as === "alt:" + alts[m.from]) delete m.as; });
      b.altPics = Object.keys(alts).map(function (id) { return refName(char(id)) + ": " + alts[id]; }).join("\n");
      // the words after WhatsApp's delivered and sent ticks are new: HTML from before them still reads
      var noFrom = !CALL_FROM_RE.test(html); CALL_FROM_RE.lastIndex = 0;
      var want = canon(tickless(b, html, noFrom));
      if (canon(tickless(b, blockHTML(b), noFrom)) === want) { b = sameOneOffs(b, want, noFrom); ownLooks = ownOld = false; READ_AS.push({ b: b, want: want, noFrom: noFrom, html: given.map(function (e) { return e.outerHTML; }).join("\n") }); return b; }
    } catch (e) { /* not one we can read */ }
    S.cast = JSON.parse(keep);
    return own === 2 ? (ownLooks = ownOld = false, null) : readChat0(given, (own || 0) + 1);
  }
  // a chat made before the skin's class names changed: the same chat with each old name swapped for its new one
  // (from class-names.js), or null if it has none of the old names
  function renamedEls(els) {
    var renames = typeof MEGASKIN_RENAMES !== "undefined" ? MEGASKIN_RENAMES : [], gone = (typeof MEGASKIN_REMOVED !== "undefined" ? MEGASKIN_REMOVED : []).concat(["theme-auto"]), hit = false;
    var out = els.map(function (e) {
      var c = e.cloneNode(true);
      [c].concat(Array.prototype.slice.call(c.querySelectorAll("[class]"))).forEach(function (x) {
        if (!x.getAttribute("class")) return;
        // classes that were taken out go, and each of the rest goes through the renames in order, oldest first,
        // so a name renamed twice ends up with its newest name, and a name given back out isn't swapped again
        var cls = x.getAttribute("class").trim().split(/\s+/).filter(function (k) { if (gone.indexOf(k) >= 0) { hit = true; return false; } return true; })
          .map(function (k) { renames.forEach(function (r) { if (k === r[0]) { hit = true; k = r[1]; } }); return k; });
        if (cls.length) x.setAttribute("class", cls.join(" ")); else x.removeAttribute("class");
      });
      // a plain circle on its own line was empty, and AO3 deletes those: now it has a hidden space
      Array.prototype.slice.call(c.querySelectorAll("p.avatar")).forEach(function (x) { if (!x.childNodes.length) { x.innerHTML = '<span class="hide"> </span>'; hit = true; } });
      // WhatsApp's one-off wallpaper picture was wa-wall: now it's chat-wall, the same in Twitter/X and Instagram DMs
      Array.prototype.slice.call(c.querySelectorAll(":scope > p.wa-wall")).forEach(function (x) { x.classList.replace("wa-wall", "chat-wall"); hit = true; });
      // a Reddit post's title was a plain "title" line: now it's rd-title
      (c.matches(".mob.rd") ? [c] : []).forEach(function (r) {
        Array.prototype.slice.call(r.querySelectorAll("div.post > p.title")).forEach(function (x) { x.className = "rd-title"; hit = true; });
        // clickable votes were one details box with the number inside (off, and on after a click): now up and down are each a details,
        // and the number after them has off, plus and minus (rd-minus in HTML from before the rename)
        Array.prototype.slice.call(r.querySelectorAll("details.votes.tog")).forEach(function (x) {
          var off = x.querySelector(".count .off"), on = x.querySelector(".count .on"); if (!off || !on) return;
          var o = { rdClick: true, rdN: off.textContent, rdVoted: "" }; if (on.textContent !== rdAdd(off.textContent, 1)) o.rdPlus = on.textContent;
          var d = document.createElement("div"); RD_OLD = true; d.innerHTML = rdVotes(x.classList.contains("stat") ? "stat votes" : "votes", o); RD_OLD = false;
          x.parentNode.replaceChild(d.firstChild, x); hit = true;
        });
      });
      // an Instagram feed was a "mob ig" box with the posts straight inside: now it's an app box with an app-screen inside,
      // and each post has the feed's colours on it too
      if (c.matches("div.mob.ig.ig-feed")) {
        var th = (c.className.match(/(?:^|\s)(theme-[a-z]+)/) || [])[1], scr = document.createElement("div");
        c.classList.remove("mob", "ig"); c.classList.add("app"); scr.className = "app-screen";
        while (c.firstChild) scr.appendChild(c.firstChild);
        c.appendChild(scr);
        Array.prototype.forEach.call(scr.children, function (x) { if (th && x.matches("div.mob.ig") && !/(?:^|\s)theme-/.test(x.className)) x.classList.add(th); });
        hit = true;
      }
      // a Facebook post's buttons were plain lines with bare emoji, and its reactions one bit of text:
      // now Like is a details box that can be clicked, the buttons have icon spans, and each reaction has its own span
      (c.matches(".mob.fb.post") ? [c] : Array.prototype.slice.call(c.querySelectorAll(".mob.fb.post"))).forEach(function (po) {
        var rx = po.querySelector(":scope > p.counts > span.reacts");
        if (rx && !rx.children.length && t(rx.textContent)) { rx.innerHTML = emojiList(rx.textContent).map(function (e) { return "<span>" + esc(e) + "</span>"; }).join(""); hit = true; }
        var lk = po.querySelector(":scope > div.stats > p.stat.likes");
        if (lk) {
          var lc = lk.querySelector(".count"), n = lc ? lc.textContent.trim() : "", d = document.createElement("details");
          d.className = lk.className.replace(/(^|\s)stat likes(?=\s|$)/, "$1stat likes") + " tog";
          d.innerHTML = '<summary><span class="ic ic-fb-like">&#128077;</span><span class="word"> Like</span><span class="count">' +
            (n ? ' <span class="off">' + esc(n) + '</span><span class="on">' + esc(fbLikeOn({ fbN: n, liked: lk.classList.contains("liked") })) + "</span>" : "") + "</span></summary>";
          lk.parentNode.replaceChild(d, lk); hit = true;
        }
        [["comments", "comment"], ["shares", "forward"]].forEach(function (x) {
          var st = po.querySelector(":scope > div.stats > p.stat." + x[0]);
          if (st && st.firstChild && st.firstChild.nodeType === 3 && t(st.firstChild.nodeValue)) {
            var sp = document.createElement("span"); sp.className = "ic ic-" + x[1]; sp.textContent = st.firstChild.nodeValue.trim();
            st.replaceChild(sp, st.firstChild); hit = true;
          }
        });
      });
      // Classic Facebook kept two looks: 2012-13 posts become 2013-16, and 2019-25 ones are Facebook now (keeping dark mode)
      [c].concat(Array.prototype.slice.call(c.querySelectorAll(".mob.fb.post, .fb-feed"))).forEach(function (x) {
        if (!x.matches(".mob.fb.post, .fb-feed")) return;
        if (x.classList.contains("fbc12")) { x.classList.replace("fbc12", "fbc13"); hit = true; }
        if (x.classList.contains("fbc19")) { x.classList.remove("fbc19"); hit = true; }
      });
      // a Facebook counts line had the number of reactions on its own, then a hidden " reactions": now the number carries its word
      Array.prototype.slice.call(c.querySelectorAll(".mob.fb.post > p.counts")).forEach(function (pc) {
        var ks = Array.prototype.slice.call(pc.children);
        ks.forEach(function (x, i) {
          var nx = ks[i + 1];
          if (!x.matches("span:not([class])") || !nx || !nx.matches("span.hide") || !/^ reactions?(, )?$/.test(nx.textContent)) return;
          var n = x.textContent.trim(), tot = document.createElement("span");
          tot.className = "fb-total"; tot.innerHTML = " " + esc(n) + '<span class="word"> ' + (n === "1" ? "Like" : "Likes") + "</span>";
          pc.replaceChild(tot, x);
          if (/, $/.test(nx.textContent)) nx.textContent = ", "; else pc.removeChild(nx);
          hit = true;
        });
      });
      // pictures, reactions and videos that sat loose in a div are now in a p of their own, so AO3 keeps them in place
      var toP = function (x) { var np = document.createElement("p"); Array.prototype.forEach.call(x.attributes, function (a) { np.setAttribute(a.name, a.value); }); np.innerHTML = x.innerHTML; x.parentNode.replaceChild(np, x); hit = true; };
      Array.prototype.slice.call(c.querySelectorAll("div.comment > span.avatar")).forEach(toP);
      if (c.matches(".mob.fbm")) Array.prototype.slice.call(c.querySelectorAll("div.msg > span.reacts")).forEach(toP);
      Array.prototype.slice.call(c.querySelectorAll("div.photos.video > iframe, div.link-img.video > iframe")).forEach(function (f) { var np = document.createElement("p"); f.parentNode.replaceChild(np, f); np.appendChild(f); hit = true; });
      // a comment's reactions were last in its bottom line: now they're at the end of its words
      Array.prototype.slice.call(c.querySelectorAll("div.comment > p.bottom > span.reacts")).forEach(function (r) {
        var mn = r.parentNode.parentNode.querySelector(":scope > p.main"); if (!mn) return;
        r.parentNode.removeChild(r); mn.appendChild(r); hit = true;
      });
      // a 2017-19 feed had today's top bar and tabs: now it has its own
      if (c.matches(".fb-feed.fbc17")) {
        var h7 = c.querySelector(":scope > .app-screen > p.header"), n7 = c.querySelector(":scope > p.nav");
        if (h7 && h7.querySelector(".ic-ig-lines")) {
          h7.innerHTML = '<span class="ic ic-send">&#9992;</span><span class="logo"><span class="ic ic-search">&#128269;</span>Search</span><span class="ic ic-fb-messenger">&#128172;</span>';
          if (n7 && n7.querySelector(".ic-home")) {
            var on7 = Array.prototype.findIndex.call(n7.children, function (x) { return x.classList.contains("on"); });
            n7.innerHTML = FB17_TABS.map(function (x, k) { return "<span" + (k === on7 ? ' class="on"' : "") + '><span class="ic ic-' + x[0] + '">&#' + x[1] + ";</span>" + x[2] + "</span>"; }).join("");
          }
          hit = true;
        }
      }
      // a 2013-16 feed had today's top bar and tabs: now it has its own, and Status, Photo and Check In
      if (c.matches(".fb-feed.fbc13")) {
        var hd = c.querySelector(":scope > .app-screen > p.header"), cp = c.querySelector(":scope > .app-screen > p.fb-composer"), nv = c.querySelector(":scope > p.nav");
        if (hd && hd.querySelector(".ic-ig-lines")) {
          hd.innerHTML = '<span class="ic ic-search">&#128269;</span><span class="logo">News Feed</span><span class="ic ic-fb-friend-list">&#128101;</span>';
          if (cp && !cp.querySelector(".fb-act")) cp.insertAdjacentHTML("beforeend", FB13_ACTS.map(function (x) { return '<span class="fb-act"><span class="ic ic-' + x[0] + '">&#' + x[1] + ";</span>" + x[2] + "</span>"; }).join(""));
          if (nv && nv.querySelector(".ic-home")) {
            var on = Array.prototype.findIndex.call(nv.children, function (x) { return x.classList.contains("on"); });
            nv.innerHTML = FB13_TABS.map(function (x, k) { return "<span" + (k === on ? ' class="on"' : "") + '><span class="ic ic-' + x[0] + '">&#' + x[1] + ";</span>" + x[2] + "</span>"; }).join("");
          }
          hit = true;
        }
      }
      // Messenger's thumbs up at the end of the message bar was an fbm-like span (or just the emoji): now it's an icon
      if (c.matches(".mob.fbm")) Array.prototype.slice.call(c.querySelectorAll(":scope > p.footer")).forEach(function (f) {
        var ol = f.querySelector(":scope > span.fbm-like");
        if (ol) { ol.className = "ic ic-fb-like"; hit = true; return; }
        var ln = f.lastChild; while (ln && ln.nodeType === 3 && !t(ln.nodeValue)) ln = ln.previousSibling;
        if (ln && ln.nodeType === 3 && ln.nodeValue.trim() === "👍") { var sp = document.createElement("span"); sp.className = "ic ic-fb-like"; sp.textContent = "👍"; f.replaceChild(sp, ln); hit = true; }
      });
      // a picture circle in an Instagram or Twitter DM was avatar or avatar: now it's avatar, like every chat's
      if (c.matches(".mob.igdm, .mob.twdm")) Array.prototype.slice.call(c.querySelectorAll(".avatar, .avatar")).forEach(function (x) {
        x.setAttribute("class", x.getAttribute("class").replace(/(^|\s)(ig|tw)-pfp(?=\s|$)/, "$1avatar")); hit = true;
      });
      // a WhatsApp call was a "call" message holding p.wa-call; now it's an ordinary message holding a div.call, each part on its own line
      if (c.matches(".mob.wa")) Array.prototype.slice.call(c.querySelectorAll("div.msg.call > p.wa-call")).forEach(function (w) {
        var ic = w.querySelector(".wa-call-ic"), bb = w.querySelector(":scope > b"), ln = w.querySelector(".wa-call-length"); if (!ic || !bb) return;
        var d = document.createElement("div"); d.className = "call";
        d.innerHTML = '<p class="' + ic.className.replace(/(^|\s)wa-call-ic(?=\s|$)/, "").trim() + '">' + ic.innerHTML + "</p><p>" + bb.outerHTML + '</p><p class="length">' + (ln ? ln.innerHTML : "") + "</p>";
        w.parentNode.classList.remove("call"); w.parentNode.replaceChild(d, w); hit = true;
      });
      // an Instagram DM's shared post: the account was in a b, and the picture had no "real" (a description was "text")
      if (c.matches(".mob.igdm")) Array.prototype.slice.call(c.querySelectorAll("div.post > p.top > b")).forEach(function (x) {
        var w = document.createElement("span"); w.className = "who"; while (x.firstChild) w.appendChild(x.firstChild); x.parentNode.replaceChild(w, x); hit = true;
      });
      if (c.matches(".mob.igdm")) Array.prototype.slice.call(c.querySelectorAll("div.post > p.photo")).forEach(function (x) {
        if (x.querySelector(":scope > img") && !x.classList.contains("real")) { x.classList.add("real"); hit = true; }
        else if (x.classList.contains("text") && !x.querySelector("span.img-desc")) { var d = document.createElement("span"); d.className = "img-desc"; while (x.firstChild) d.appendChild(x.firstChild); x.appendChild(d); x.classList.remove("text"); hit = true; }
      });
      // a missed WhatsApp call box has "missed" on it too, like Discord's
      if (c.matches(".mob.wa")) Array.prototype.slice.call(c.querySelectorAll("div.call:not(.missed) > p.ic")).forEach(function (ic) {
        if (/(^|\s)ic-wa-(video|call)-missed(\s|$)/.test(ic.className)) { ic.parentNode.classList.add("missed"); hit = true; }
      });
      // the picture beside a Discord or Instagram DM name was a span: now it's a p, so AO3 doesn't wrap it in one of its own
      if (c.matches(".mob.dc, .mob.igdm")) Array.prototype.slice.call(c.querySelectorAll("div.row > span.avatar")).forEach(function (x) {
        var p = document.createElement("p"); p.className = x.className;
        while (x.firstChild) p.appendChild(x.firstChild);
        x.parentNode.replaceChild(p, x); hit = true;
      });
      // a Discord call's parts were loose spans: now each is a line of its own (and a group's two pictures at the start are a p)
      if (c.matches(".mob.dc")) Array.prototype.slice.call(c.querySelectorAll("div.call")).forEach(function (d) {
        var k = Array.prototype.filter.call(d.children, function () { return true; });
        if (!k[0] || !k[0].matches("span.ic-phone")) return;
        var mk = function (cls, from) { var p = document.createElement("p"); if (cls) p.className = cls; if (typeof from === "string") p.innerHTML = from; else while (from.firstChild) p.appendChild(from.firstChild); return p; };
        var parts = [mk(k[0].className, k[0])];
        k.forEach(function (x) { if (x.matches("b")) parts.push(mk("", x.outerHTML)); else if (x.matches("span.length")) parts.push(mk("length", x)); else if (x.matches("span.faces")) parts.push(mk("faces", x)); });
        while (d.firstChild) d.removeChild(d.firstChild);
        parts.forEach(function (p) { d.appendChild(p); }); hit = true;
      });
      if (c.matches(".mob.dc")) Array.prototype.slice.call(c.querySelectorAll("div.dc-start > span.avatars")).forEach(function (x) {
        var p = document.createElement("p"); p.className = x.className;
        while (x.firstChild) p.appendChild(x.firstChild);
        x.parentNode.replaceChild(p, x); hit = true;
      });
      // the name in a Discord reply line was a plain b: now it's a who, like the name line, so a profile's colour reaches it
      if (c.matches(".mob.dc")) Array.prototype.slice.call(c.querySelectorAll("p.reply > b:not(.who)")).forEach(function (x) { x.classList.add("who"); hit = true; });
      // the Forwarded line in a Discord forward was p.top: now it's p.fwd, like every chat's
      if (c.matches(".mob.dc")) Array.prototype.slice.call(c.querySelectorAll("div.dc-fwd > p.top")).forEach(function (x) { x.className = "fwd"; hit = true; });
      // old WhatsApp typing dots were a div with p's (and a name line in a group); now they're one p like every other app
      [c].concat(Array.prototype.slice.call(c.querySelectorAll("div.msg.typing-indicator"))).forEach(function (d) {
        if (!d.matches("div.msg.typing-indicator") || !d.parentNode) return;
        var who = d.querySelector(":scope > p.who"), hide = d.querySelector(":scope > p.hide"), p = document.createElement("p");
        p.className = d.className;
        p.innerHTML = '<span class="hide">' + (who ? "<em>" + esc(who.textContent) + "</em> " : "") + (hide ? hide.innerHTML : "") + "</span><span></span><span></span><span></span>";
        d.parentNode.replaceChild(p, d); hit = true;
      });
      // old chat photos were a "msg photo" bubble each, with the picture (or the words) straight inside; now they're a gallery
      var pre = ["imsg", "igdm", "twdm"].filter(function (k) { return c.classList.contains(k); })[0];
      if (pre) Array.prototype.slice.call(c.querySelectorAll("p.msg.photo")).forEach(function (o) {
        var d = document.createElement("div"), ns = inl(o), lbl = labelOf(ns), taps = [], cell = document.createElement("span"), ph = document.createElement("p");
        d.className = "msg " + (o.classList.contains("out") ? "out" : "in") + " gallery" + (o.classList.contains("tapped") ? " tapped" : "");
        while (is(ns[ns.length - 1], "span.imsg-tap")) taps.unshift(ns.pop());
        cell.className = "photo";
        if (ns.length === 1 && is(ns[0], "img, span.img-desc")) cell.appendChild(ns[0]);
        else { var sd = document.createElement("span"); sd.className = "img-desc"; sd.textContent = ns.map(function (n) { return n.textContent; }).join(""); cell.appendChild(sd); }
        if (lbl) { var hp = document.createElement("p"), em = document.createElement("em"); hp.className = "hide"; em.textContent = lbl + ":"; hp.appendChild(em); d.appendChild(hp); }
        ph.className = "photos one"; ph.appendChild(cell); d.appendChild(ph);
        taps.forEach(function (x) { d.appendChild(x); });
        o.parentNode.replaceChild(d, o); hit = true;
      });
      // iMessage tapbacks were imsg-tap spans at the end of a "tapped" message: now each is a reacts line at the top,
      // and the message is a div with its words in a p of their own
      if (c.classList.contains("imsg")) Array.prototype.slice.call(c.querySelectorAll(".msg.tapped")).forEach(function (o) {
        var ns = inl(o), rs = [];
        while (is(ns[ns.length - 1], "span.imsg-tap")) {
          var tp = ns.pop(), r = document.createElement("p");
          r.className = "reacts" + (tp.classList.contains("me") ? " me" : "");
          r.innerHTML = tp.innerHTML; var h = r.querySelector(".hide"); if (h) h.textContent = h.textContent.replace(/^ /, "");
          rs.unshift(r); tp.remove();
        }
        o.classList.remove("tapped"); hit = true;
        if (is(o, "div")) { rs.reverse().forEach(function (r) { o.insertBefore(r, o.firstChild); }); return; }
        var d = document.createElement("div"), w = document.createElement("p");
        d.className = o.className;
        rs.forEach(function (r) { d.appendChild(r); });
        ns.forEach(function (n) { w.appendChild(n); });
        d.appendChild(w); o.parentNode.replaceChild(d, o);
      });
      // old described pictures in posts were bare words in brackets: now they're in an img-desc span
      Array.prototype.slice.call(c.querySelectorAll(".photo, p.photos > span:not([class])")).forEach(function (x) {
        if (is(x, "span:not([class])")) { x.className = "img-desc"; hit = true; return; }
        var tx = Array.prototype.filter.call(x.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
        if (!tx || x.querySelector(".img-desc, img")) return;
        var sp = document.createElement("span"); sp.className = "img-desc"; x.insertBefore(sp, tx); sp.appendChild(tx); hit = true;
      });
      // an Instagram DM header's name (with its tick or arrow) used to sit bare: now it's in an chat-name span
      if (c.classList.contains("igdm")) Array.prototype.slice.call(c.querySelectorAll(":scope > p.mob-header")).forEach(function (hd) {
        if (hd.querySelector(":scope > span.chat-name")) return;
        var ns = Array.prototype.slice.call(hd.childNodes), dash = ns.findIndex(function (n) { return is(n, "span.hide") && n.textContent === " - "; });
        if (dash < 0) return;
        var st = 0;
        ns.slice(0, dash).forEach(function (n, i) { if (is(n, ".avatar, .avatars, .btns")) st = i + 1; });
        while (st < dash && ns[st].nodeType === 3 && !ns[st].nodeValue.trim()) st++;
        if (st > 0 && is(ns[st - 1], ".btns") && is(ns[st], "span.hide")) st++;
        var w = document.createElement("span"); w.className = "chat-name";
        hd.insertBefore(w, ns[dash]);
        ns.slice(st, dash).forEach(function (n) { w.appendChild(n); });
        hit = true;
      });
      // the WhatsApp header was a table: now it's a mob-header line, with the status after a hidden " - " and the buttons last
      if (c.classList.contains("wa")) Array.prototype.slice.call(c.querySelectorAll(":scope > table.wa-header")).forEach(function (tb) {
        var hd = document.createElement("p"), cell = function (sel) { return tb.querySelector("td." + sel); };
        function span(cls, from) {
          var x = document.createElement("span"); if (cls) x.className = cls;
          Array.prototype.forEach.call(from.childNodes, function (n) { if (n.nodeType !== 3 || n.nodeValue.trim()) x.appendChild(n.cloneNode(true)); });
          hd.appendChild(x);
        }
        hd.className = "mob-header";
        if (cell("back")) span("back", cell("back"));
        var pp = tb.querySelector("td.wa-pfp-cell p.avatar");
        if (pp) span(pp.className, pp);
        if (cell("chat-name")) span("chat-name", cell("chat-name"));
        if (cell("wa-status") && cell("wa-status").textContent.trim()) {
          var h = document.createElement("span"); h.className = "hide"; h.textContent = " - "; hd.appendChild(h); span("", cell("wa-status"));
        }
        if (cell("btns")) span("btns", cell("btns"));
        tb.parentNode.replaceChild(hd, tb); hit = true;
      });
      // an Instagram DM header's buttons were first, after the back arrow: now they're last
      if (c.classList.contains("igdm")) Array.prototype.slice.call(c.querySelectorAll(":scope > p.mob-header")).forEach(function (hd) {
        var hk = kids(hd);
        if (!is(hk[0], "span.back") || !is(hk[1], "span.hide") || !is(hk[2], "span.btns") || !is(hk[3], "span.hide")) return;
        hd.appendChild(hk[3]); hd.appendChild(hk[2]); hit = true;
      });
      // a poll result's hidden gap between the words and the percentage was a space: now it's " - ", the same as Tumblr's
      Array.prototype.slice.call(c.querySelectorAll(".opt > span.hide")).forEach(function (h) {
        if (h.textContent === " " && is(h.previousElementSibling, ".tw-bar") && is(h.nextElementSibling, ".pct")) { h.textContent = " - "; hit = true; }
      });
      // the notification badge used to sit in a badged wrapper round the bell: now the two are side by side
      Array.prototype.slice.call(c.querySelectorAll("span.badged")).forEach(function (w) {
        while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w);
        w.remove(); hit = true;
      });
      // the old boxed Follow button was ig-follow-btn: now it's follow with btn
      Array.prototype.slice.call(c.querySelectorAll(".ig-follow-btn")).forEach(function (x) {
        x.setAttribute("class", x.getAttribute("class").replace(/(^|\s)ig-follow-btn(?=\s|$)/, "$1follow btn")); hit = true;
      });
      // an account name on a post's top line or in "In this photo" used to sit bare: now it's in a who span.
      // A collab's "and" was an ig-and span between two hidden spaces: now it's the plain words
      Array.prototype.slice.call(c.querySelectorAll("p.top, p.ig-person")).forEach(function (p) {
        if (p.querySelector(":scope > span.who")) return;
        var ns = kids(p), i = 0;
        function wrap(n) {
          if (!n || !(n.nodeType === 3 || is(n, "span.handle"))) return;
          var w = document.createElement("span"); w.className = "who"; p.insertBefore(w, n);
          if (n.nodeType === 3) { w.textContent = n.nodeValue.trim(); n.remove(); } else w.appendChild(n);
          hit = true;
        }
        while (is(ns[i], ".menu, .follow.btn, .ig-following")) i++;
        if (!is(ns[i], ".avatar, .avatars")) return;
        wrap(ns[i + 1]);
        var and = p.querySelector(":scope > span.ig-and"); if (!and) return;
        var ks = kids(p), j = ks.indexOf(and);
        if (!is(ks[j - 1], "span.hide") || ks[j - 1].textContent !== " " || !is(ks[j + 1], "span.hide") || ks[j + 1].textContent !== " ") return;
        var rest = ks[j + 2], tx = document.createTextNode(" and ");
        p.insertBefore(tx, ks[j - 1]); ks[j - 1].remove(); and.remove(); ks[j + 1].remove(); hit = true;
        if (rest && rest.nodeType === 3 && /^\d+ others$/.test(rest.nodeValue.trim())) {
          tx.nodeValue = " and " + rest.nodeValue.trim(); rest.remove();
          // the hidden names of the others and the hidden " - " after them are one span now
          var hid = ks[j + 3], dash = ks[j + 4];
          if (is(hid, "span.hide") && is(dash, "span.hide") && dash.textContent === " - ") { hid.textContent += " - "; dash.remove(); }
        } else wrap(rest);
      });
      // old Instagram buttons had icon and ig-count spans (and drawn comment and bookmark icons): now they're built like Twitter's
      Array.prototype.slice.call(c.querySelectorAll("div.stats")).forEach(function (st) {
        if (!st.querySelector(".icon, .ig-count")) return;
        st.innerHTML = kids(st).map(function (x) {
          var cnt = x.querySelector(".ig-count:not(.on)"), n = cnt ? cnt.textContent : "", save = x.querySelector(".bookmark, .ic-save");
          if (is(x, "details")) return save ? igSaveTog(x.open) : igLikeTog(n, x.open);
          if (save) return igStat("save", "", x.querySelector(".bookmark.on, .on") || x.classList.contains("saved") ? " saved" : "");
          if (x.querySelector(".ic-heart")) return igStat("heart", n, x.classList.contains("liked") ? " liked" : "");
          if (x.querySelector(".comment, .ic-comment")) return igStat("comment", n);
          if (x.querySelector(".ic-repost")) return x.classList.contains("locked") ? (n ? igStat("repost", n, " locked") : IG_LOCKED) : igStat("repost", n);
          if (x.querySelector(".ic-share")) return igStat("share", "");
          return x.outerHTML;
        }).join("");
        hit = true;
      });
      // old Twitter DM replies: the quote was a "msg" bubble, and someone else's "Replied to" line had no side
      if (c.matches(".mob.twdm")) Array.prototype.slice.call(c.querySelectorAll("p.quote.msg, p.reply:not(.out):not(.in)")).forEach(function (q) {
        if (q.classList.contains("quote")) q.classList.remove("msg"); else q.classList.add("in");
        hit = true;
      });
      // old Instagram DM reactions were a span at the end of a "reacted" bubble or card; now they're a line of their own after it
      // (Facebook and Messenger keep theirs as spans)
      if (!c.matches(".mob.fb, .fb-feed, .mob.fbm")) Array.prototype.slice.call(c.querySelectorAll("span.reacts")).forEach(function (r) {
        var host = r.parentNode, p = document.createElement("p"), h = r.querySelector(":scope > span.hide");
        if (!host || !host.parentNode) return;
        host.classList.remove("reacted"); if (!host.getAttribute("class")) host.removeAttribute("class");
        p.className = "reacts" + (host.classList.contains("out") ? " out" : "");
        if (h) h.textContent = h.textContent.replace(/^ /, "");
        while (r.firstChild) p.appendChild(r.firstChild);
        host.removeChild(r); host.parentNode.insertBefore(p, host.nextSibling); hit = true;
      });
      // every tweet and Instagram post is a post now
      [c].concat(Array.prototype.slice.call(c.querySelectorAll(".mob"))).forEach(function (x) {
        if (x.matches(".mob.tw, .mob.tw-reply, .mob.ig") && !x.classList.contains("post")) { x.classList.add("post"); hit = true; }
      });
      // and each button says what kind it is, from its icon
      var KINDS = [["comments", ".ic-tw-reply, .ic-comment"], ["reposts", ".ic-tw-repost, .ic-repost"], ["likes", ".ic-tw-like, .ic-heart"],
        ["views", ".ic-tw-views"], ["bookmarks", ".ic-tw-bookmark, .ic-save"], ["shares", ".ic-tw-share, .ic-share"]];
      Array.prototype.slice.call(c.querySelectorAll(".stats > .stat")).forEach(function (x) {
        if (x.closest(".mob.rd") || KINDS.some(function (k) { return x.classList.contains(k[0]); })) return; // Reddit's buttons are named their own way
        var k = KINDS.filter(function (k) { return x.querySelector(k[1]); })[0]; if (!k) return;
        x.setAttribute("class", x.getAttribute("class").replace(/(^|\s)stat(?=\s|$)/, "$1stat " + k[0])); hit = true;
      });
      return c;
    });
    return hit ? out : null;
  }
  // a whole chapter's HTML into blocks; chats that haven't changed keep their boxes just as they were
  function readPieces(text, skip) {
    var box = document.createElement("div");
    box.innerHTML = text;
    tlCount = 0;
    var known = S.blocks.filter(function (b) { return b !== skip; }).map(function (b) { return { b: b, c: canon(blockHTML(b)) }; });
    function old(html) {
      var c = canon(html), hit = known.filter(function (k) { return k.c === c; })[0];
      if (!hit) return null;
      known.splice(known.indexOf(hit), 1);
      return hit.b;
    }
    var pieces = [], rest = "";
    function flush() { if (rest.trim()) pieces.push({ html: rest }); rest = ""; }
    // writing between the chats: story text, if a story text box gives back the same HTML, or else kept as it was
    // plain spans, b and i, and empty paragraphs (like a paste from Ellipsus) make no difference to how it looks
    function story(html) {
      var b = newBlock("text"), c = canon(plainer(html));
      b.html = cleanStory(html);
      if (canon(storyHTML(b.html)) === c) return b;
      b.bare = true;
      return canon(storyHTML(b.html, true)) === c ? b : null;
    }
    box.childNodes.forEach(function (n) {
      // a chat from before a container's class was renamed is found by its new name
      var app = n.nodeType === 1 && (appOf(n) || appOf((renamedEls([n]) || [n])[0])), last = pieces[pieces.length - 1];
      if (app && READERS[app]) {
        // single tweets and single posts are a run of boxes, one after another
        if ((app === "twone" || app === "twcone" && n.classList.contains("twc12") === (last && last.els && last.els[0].classList.contains("twc12")) || app === "ig" && !n.classList.contains("ig-feed") || app === "fb" && !n.classList.contains("fb-feed") || app === "tb" && !n.classList.contains("tb-feed") && tbRunCls(n) === (last && last.els ? tbRunCls(last.els[0]) : "") || app === "rd" && !n.classList.contains("app")) && !rest.trim() && last && last.els && appOf(last.els[0]) === app && !last.els[0].classList.contains("ig-feed") && !(app === "rd" && last.els[0].classList.contains("app")) && !(app === "fb" && (last.els[0].classList.contains("fb-feed") || last.els[0].className !== n.className))) last.els.push(n);
        else { flush(); pieces.push({ els: [n] }); }
      } else if (n.nodeType === 1) rest += n.outerHTML;
      else if (n.nodeType === 3) rest += esc(n.nodeValue);
    });
    flush();
    READ_AS = []; povNamed = {}; pasteFresh = [];
    var read = pieces.map(function (p) {
      var html = p.html || p.els.map(function (e) { return e.outerHTML; }).join("\n");
      var older = p.els && renamedEls(p.els);
      var b = old(html) || (p.els ? readChat(p.els) || older && readChat(older) : story(html)) || rawBlock(html);
      READ_AS.forEach(function (r) { if (r.b === b) r.html = html; });
      return b;
    });
    // a chat read later can change someone a chat before it uses (like a name): any chat that no longer builds back the same stays as it was
    READ_AS.forEach(function (r) { var i = read.indexOf(r.b); if (i >= 0 && canon(tickless(r.b, blockHTML(r.b), r.noFrom)) !== r.want) read[i] = rawBlock(r.html); });
    READ_AS = [];
    // older Tumblr HTML with an ask after its reblogs: from here on it's built with the ask in the first post
    read.forEach(function (b) { (b.msgs || []).forEach(function (m) { delete m.askLast; delete m.ownLoose; }); });
    return read.reduce(function (all, b) {
      // a run of writing with something else in it: the paragraphs that work as story text go in story text boxes
      if (b.type !== "raw") return all.concat([b]);
      var box = document.createElement("div"), out = [];
      box.innerHTML = b.html;
      box.childNodes.forEach(function (n) {
        var h = n.nodeType === 1 ? n.outerHTML : n.nodeType === 3 ? esc(n.nodeValue) : "", last = out[out.length - 1];
        // a line break goes with the words around it
        if (!h.trim() || h === "<br>" && last) { if (last) last.h += h; return; }
        var kind = story(h) ? "text" : "raw";
        if (last && last.kind === kind) last.h += h; else out.push({ kind: kind, h: h });
      });
      return all.concat(out.map(function (o) { return o.kind === "text" ? story(o.h) || rawBlock(o.h) : rawBlock(o.h); }));
    }, []);
  }
  // a file just opened: each Tumblr reblog starts folded up under its original post
  function foldReblogs(blocks) {
    blocks.forEach(function (b) { if (/^tb/.test(b.type)) (b.msgs || []).forEach(function (m) { if (m.tbChain && m.tbChain.length) { m.tbChain.forEach(function (e, k) { if (k) e.fold = true; }); m.ownFold = true; } }); });
  }
  // fromBox: typed or pasted in the HTML box, so it's the same work, just changed
  function readHTML(text, fromBox) {
    var i = text.lastIndexOf("<!-- " + MARK);
    if (i >= 0) {
      try { var d = JSON.parse(text.slice(i + 5 + MARK.length, text.lastIndexOf("-->")).trim()); if (!d.cast || !d.blocks) throw 0; S = d; S.blocks.forEach(oldFeed); if (!fromBox) foldReblogs(S.blocks); if (S.pasted) S.pasted = joinPasted("", S.pasted); rerender(); return true; }
      catch (err) { alert("That file looks like it was saved from here, but it's been changed, so it can't be opened."); return false; }
    }
    // a whole web page (like a work downloaded from AO3) has a head, a title and so on: the 'edit work' box never does
    if (/<!doctype|<html[\s>]|<head[\s>]|<body[\s>]|<title[\s>]|id="preface"|id="chapters"|id="afterword"|class="userstuff"|class="toc-heading"|Archive of Our Own|archiveofourown\.org\/works\//i.test(text)) {
      if (fromBox) { $("fb-html-status").textContent = DOWNLOADED; return false; }
      alert(DOWNLOADED); return false;
    }
    if (!fromBox && S.blocks.length && !confirm("Open this HTML? It replaces the chats here, so save your HTML first if you want to keep them. Your cast stays.")) return false;
    var blocks = readPieces(text);
    if (!fromBox) { blocks.forEach(function (b, k) { b.fold = k > 0; }); foldReblogs(blocks); }
    S.blocks = blocks;
    // the first translation's number says how many came before it
    var tn = (text.match(/href="#t\d+"/g) || []).map(function (x) { return +x.match(/\d+/)[0]; });
    if (tn.length) S.tlStart = String(Math.min.apply(null, tn) - 1);
    if (fromBox) {
      var raw = blocks.filter(function (b) { return b.type === "raw"; }).length;
      $("fb-html-status").textContent = raw ? raw + (raw === 1 ? " bit" : " bits") + " of this HTML couldn't be read into boxes, so " + (raw === 1 ? "it's" : "they're") + " kept just as " + (raw === 1 ? "it is" : "they are") + ", in 'HTML, as it was'." : "";
    }
    rerender();
    return true;
  }

  // ---------- events ----------

  function onInput(e) {
    var el = e.target, path = el.getAttribute("data-bind");
    if (!path) return;
    var v = el.type === "checkbox" ? el.hasAttribute("data-inv") ? !el.checked : el.checked : el.value;
    var lk = path.match(/^blocks\.(\d+)\.look$/);
    if (lk && isMail(S.blocks[+lk[1]])) mailLookChange(S.blocks[+lk[1]], v);
    // the theme picks its newest look (Basic and Gmail have just the one)
    var th = path.match(/^blocks\.(\d+)\.mtheme$/);
    if (th && isMail(S.blocks[+th[1]])) { var tb = S.blocks[+th[1]], to = mailThemeLook(v); if (mailTheme(tb.look) !== v) { mailLookChange(tb, to); tb.look = to; } }
    set(path, v);
    // a dashboard's style sets every post on it (each can still be changed on its own)
    var dash = path.match(/^blocks\.(\d+)\.tbOld$/);
    if (dash && e.type === "change") S.blocks[+dash[1]].msgs.forEach(function (m) { m.oldStyle = !!v; });
    // old-style Tumblr: the notes add up as the numbers are typed
    var sum = path.match(/^(blocks\.\d+\.msgs\.\d+)\.(replies|reblogs|likes)$/), sumEl = sum && document.querySelector('.fb-note[data-sum="' + sum[1] + '"]');
    if (sumEl) { var sn = tbNotesSum(get(sum[1])); sumEl.textContent = sn + " " + plural(sn, "note", "notes"); }
    // a message's folds: each summary keeps up as its boxes are typed in (like a link's address and title)
    var km = path.match(/^blocks\.(\d+)\.msgs\.(\d+)\./), kb = km && S.blocks[+km[1]], kmsg = kb && kb.msgs && kb.msgs[+km[2]];
    if (kmsg && kb.type !== "mail") kindsFor(kb, +km[1], +km[2], kmsg).forEach(function (x) {
      var se = x.sum && document.querySelector('[data-open="blocks.' + km[1] + ".msgs." + km[2] + ".kOpen." + x.k + '"] > summary > span.hint'); if (se) se.textContent = x.sum(kmsg);
    });
    var cnt = path.match(/^(blocks\.\d+\.msgs\.\d+)\.text$/), cntEl = cnt && document.querySelector('.fb-count[data-count="' + cnt[1] + '"]');
    if (cntEl) cntEl.textContent = twCount(v);
    if (/^cast\.\d+\.prof\.slug$/.test(path)) get(path.replace(/slug$/, "")).slugTouched = true;
    var raw = path.match(/^blocks\.(\d+)\.html$/);
    if (raw && e.type === "change" && S.blocks[+raw[1]].type === "raw") {
      var again = readPieces(v, S.blocks[+raw[1]]);
      if (again.length !== 1 || again[0].type !== "raw") { S.blocks.splice.apply(S.blocks, [+raw[1], 1].concat(again)); rerender(); return; }
    }
    if (el.hasAttribute("data-re") && e.type === "change") rerender();
    else refresh();
  }
  on("input", onInput);
  on("change", function (e) { if (e.target.getAttribute("data-bind")) onInput(e); });
  on("toggle", function (e) {
    var p = e.target.getAttribute && e.target.getAttribute("data-open");
    if (p) { set(p, e.target.open); save(); }
  }, true);

  function move(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  on("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!t) return;
    var a = t.getAttribute("data-act").split(":"), act = a[0], n = a.slice(1).map(Number);
    var b = S.blocks[n[0]], m = b && b.msgs ? b.msgs[n[1]] : null;
    switch (act) {
      case "cast-add": S.cast.push(newChar("")); break;
      // a one-off with a profile's name: everything they say and do moves to the profile, and the one-off goes
      case "cast-merge": var mo = S.cast[n[0]], mp = S.cast[n[1]]; if (!mo || !mp || mo.kind !== "oneoff" || !isProfile(mp)) return;
        S.blocks = JSON.parse(JSON.stringify(S.blocks).split('"' + mo.id + '"').join('"' + mp.id + '"'));
        S.cast.splice(n[0], 1); break;
      case "cast-keep": if (!S.cast[n[0]]) return; (S.noOffer = S.noOffer || []).push(S.cast[n[0]].id); break;
      // WhatsApp: saved or unsaved for everything one person sends in this chat
      case "wa-no-all": var wc = S.cast[n[1]]; if (!b || !wc) return;
        var wm = b.msgs.filter(function (x) { return x.from === wc.id || x.from === "typing" && x.by === wc.id; }), ws = wm.filter(function (x) { return x.from !== "typing"; }), won = wm.length && (ws.length ? ws : wm).every(function (x) { return waNoM(b, x, wc); });
        wm.forEach(function (x) { if (!won === waNoStart(x, wc)) delete x.waNo; else x.waNo = !won; }); break;
      case "wa-no": var nc = m && char(m.from === "typing" ? m.by : m.from); if (!nc) return;
        var nv = !waNoM(b, m, nc); if (nv === waNoStart(m, nc)) delete m.waNo; else m.waNo = nv; break;
      // from a chat: open someone's Cast card and go to its WhatsApp number box
      case "cast-show": if (!S.cast[n[0]]) return; S.cast[n[0]].open = true;
        setTimeout(function () { var cd = $("fb-cast").querySelectorAll("details.fb-card")[n[0]], bx = cd && cd.querySelector('[data-bind$=".num"], [data-bind$=".prof.wanum"]'); if (cd) cd.scrollIntoView({ block: "center" }); if (bx) bx.focus(); }, 50);
        break;
      case "paste-show": $("fb-paste-box").hidden = false; $("fb-paste").focus(); return;
      case "paste-hide": $("fb-paste-box").hidden = true; return;
      case "css-paste":
        pasteOpen = true;
        $("fb-css").readOnly = false;
        $("fb-css-note").hidden = false;
        $("fb-css-wrap").hidden = false;
        $("fb-css").focus();
        return;
      case "paste-add":
        S.pasted = joinPasted(S.pasted, $("fb-paste").value);
        $("fb-paste").value = "";
        $("fb-paste-box").hidden = true;
        addPasted();
        break;
      case "cast-ask": e.preventDefault(); askDelete(n[0]); return;
      case "del-copy": copy("fb-del-css", t); return;
      case "del-no": $("fb-del").close(); return;
      case "cast-del": $("fb-del").close(); dropChar(S.cast[n[0]].id); S.cast.splice(n[0], 1); break;
      case "saved-add": S.cast[n[0]].prof.saved.push({ owner: "", as: "", pic: "" }); break;
      case "saved-new": {
        // a new profile for the phone's owner, named as typed, so it goes in the profile CSS
        var sv = S.cast[n[0]].prof.saved[n[1]], nm = (sv.newName || "").trim();
        if (!nm) { alert("Type their name first."); return; }
        var nc = newChar(nm, "new"); nc.open = false;
        S.cast.push(nc);
        sv.owner = slugOf(nc); delete sv.newName;
        break;
      }
      case "saved-del": S.cast[n[0]].prof.saved.splice(n[1], 1); break;
      case "add-pick": S.blocks.push(addPicked()); break;
      case "add": {
        // new chats, feeds and posts start in dark mode with "Default to dark mode" on
        var nb = darkStart(newBlock(a[1]));
        S.blocks.push(nb); break;
      }
      case "raw-story": {
        // HTML pasted in the wrong place: it becomes story text, keeping the words and simple formatting
        var rb = S.blocks[n[0]], lost = notStory(rb.html);
        if (lost.length && !confirm("Story text can't keep these, so they'll be taken out and only their words kept:\n\n" + lost.join("\n") + "\n\nMake this story text anyway?")) return;
        rb.type = "text"; rb.html = cleanStory(rb.html); delete rb.bare; rb.fold = false;
        break;
      }
      case "blk-fold": S.blocks[n[0]].fold = !S.blocks[n[0]].fold; break;
      case "mail-att-add": b.atts.push({ name: "", kind: "" }); break;
      case "mail-att-del": b.atts.splice(n[1], 1); break;
      case "ml-add": b.mails.push(newMailItem()); break;
      // Facebook comments: a new one is from the last person to comment, or else the poster
      case "fbc-add": { var lc = m.cms[m.cms.length - 1]; m.cms.push(newFbComment(lc ? lc.from : m.from)); break; }
      case "fbc-rep": { var at = fbcAt(m, a[3]); at.list[at.k].replies.push(newFbComment(m.from)); break; }
      case "fbc-del": { var at2 = fbcAt(m, a[3]); at2.list.splice(at2.k, 1); break; }
      case "fbc-up": { var at3 = fbcAt(m, a[3]); move(at3.list, at3.k, -1); break; }
      case "fbc-down": { var at4 = fbcAt(m, a[3]); move(at4.list, at4.k, 1); break; }
      case "ml-del": b.mails.splice(n[1], 1); break;
      case "ml-up": move(b.mails, n[1], -1); break;
      case "ml-down": move(b.mails, n[1], 1); break;
      case "ml-att-add": b.mails[n[1]].atts.push({ name: "", kind: "" }); break;
      case "ml-att-del": b.mails[n[1]].atts.splice(n[2], 1); break;
      case "blk-up": move(S.blocks, n[0], -1); break;
      case "blk-down": move(S.blocks, n[0], 1); break;
      case "blk-del": if (!confirm("Delete this chat?")) return; S.blocks.splice(n[0], 1); break;
      case "blk-switch": askSwitch(n[0]); return;
      case "switch-to": $("fb-switch").close(); switchBlock(S.blocks[n[0]], a[2]); break;
      case "switch-no": $("fb-switch").close(); return;
      case "script": addScript(n[0]); return;
      case "msg-add":
        // a new message or tweet is from the last person, or else from the first person in the cast
        var lastM = b.msgs[b.msgs.length - 1], who = lastM && char(lastM.from) ? lastM.from : char(b.pov) ? b.pov : S.cast[0] && S.cast[0].id;
        if (!who) { var someone = newChar("Someone"); S.cast.push(someone); who = someone.id; }
        b.msgs.push(newMsg(who, "", lastM && !isDc(b) ? lastM.time : ""));
        if (b.type === "tbfeed" && b.tbOld) b.msgs[b.msgs.length - 1].oldStyle = true; // the dashboard's style
        // in a thread, the button at the bottom starts a new reply to the original tweet
        // and the tweet it answers gets one more reply
        if (b.type === "twthread" && b.msgs.length > 1) { b.msgs[b.msgs.length - 1].replyTo = b.msgs[0].from; b.msgs[0].replies = bumpCount(b.msgs[0].replies); }
        break;
      case "msg-ins":
        b.msgs.splice(n[1] + 1, 0, newMsg(m.from, "", isDc(b) ? "" : m.time));
        if (b.type === "tbfeed" && b.tbOld) b.msgs[n[1] + 1].oldStyle = true;
        if (b.type === "twthread") m.replies = bumpCount(m.replies); // a reply to this tweet
        break;
      case "msg-up": move(b.msgs, n[1], -1); break;
      case "msg-down": move(b.msgs, n[1], 1); break;
      case "msg-del": b.msgs.splice(n[1], 1); break;
      case "msg-more": m.open = !m.open; break;
      case "kind": kindAct(b, n[0], n[1], m, a[3] || ""); break;
      case "tap-add": m.reacts.push({ by: b.pov, emoji: "" }); break;
      case "tap-del": m.reacts.splice(n[2], 1); break;
      case "dcr-add": (m.dcReacts = m.dcReacts || []).push({ emoji: "", count: "1", me: false }); break;
      case "dcre-add": (m.dcReacts = m.dcReacts || []).push({ emoji: "", pic: "", alt: "", count: "1", me: false }); break;
      // a server emoji in the message: its picture and description, and :1: (or :2:...) where it goes in the words
      case "dce-add": (m.dcEmo = m.dcEmo || []).push({ url: "", alt: "" }); m.text = (String(m.text || "").trim() ? String(m.text).trim() + " " : "") + ":" + m.dcEmo.length + ":"; break;
      case "dce-del": m.dcEmo[n[2]] = { url: "", alt: "" }; while (m.dcEmo.length && !(m.dcEmo[m.dcEmo.length - 1].url || "").trim() && !(m.dcEmo[m.dcEmo.length - 1].alt || "").trim()) m.dcEmo.pop(); break;
      case "dcr-del": m.dcReacts.splice(n[2], 1); break;
      case "typer-add": (b.typers = b.typers || []).push((others(b)[0] || S.cast[0] || {}).id || ""); break;
      case "typer-del": b.typers.splice(n[1], 1); break;
      case "callface-add": (m.callFaces = m.callFaces || []).push((S.cast[0] || {}).id || ""); break;
      case "callface-del": m.callFaces.splice(n[2], 1); break;
      case "gpic-add": (b.groupPics = b.groupPics || []).push((S.cast[0] || {}).id || ""); break;
      case "gpic-del": b.groupPics.splice(n[1], 1); break;
      case "gopt-add": dcGroupOpts(b).push({ icon: "members", text: "", bottom: "" }); break;
      case "gopt-del": dcGroupOpts(b).splice(n[1], 1); break;
      case "dcbtn-add": dcBtns(b).push({ text: "", colour: "" }); break;
      case "dcface-add": dcFaces(b).push({ emoji: "", pic: "", alt: "" }); break;
      case "dcface-del": dcFaces(b).splice(n[1], 1); break;
      case "dcbtn-del": dcBtns(b).splice(n[1], 1); break;
      case "grpill-add": (b.grPills = b.grPills || []).push({ icon: "flame", text: "" }); break;
      case "grpill-del": b.grPills.splice(n[1], 1); break;
      case "grpic-add": (b.grPics = b.grPics || []).push({ grImg: "", grAlt: "", grDesc: "", grLand: false }); break;
      case "grpic-del": b.grPics.splice(n[1], 1); break;
      case "photo-add": m.photos.push({ url: "", alt: "", desc: "", land: false }); if (/^tb/.test(b.type) && (m.tbChain || []).length) tbMark(m, 0); break;
      case "photo-del": m.photos.splice(n[2], 1); if (/^tb/.test(b.type)) tbMark(m, n[2] + 1); break;
      case "face-add": (m.faces = m.faces || []).push(S.cast[0] ? S.cast[0].id : ""); break;
      case "face-del": m.faces.splice(n[2], 1); break;
      case "tbr-add": {
        // what's in the post so far moves up into the chain, and the new reblog is added at the bottom
        m.tbChain = m.tbChain || [];
        m.tbChain.push({ who: m.from, acc: m.acc, time: "", text: m.text, photos: m.photos.map(function (p) { return { url: p.url, alt: p.alt, desc: p.desc, land: p.land }; }),
          rows: m.rows, vidMode: m.vidMode, dcVideoSrc: m.dcVideoSrc, dcVideoTitle: m.dcVideoTitle, reblog: m.tbChain.length > 0, fold: !!m.ownFold });
        m.ownFold = false;
        m.text = ""; m.photos = []; m.rows = ""; m.vidMode = ""; m.dcVideoSrc = ""; m.dcVideoTitle = "";
        // the new reblog is by someone else
        var nextC = S.cast.filter(function (x) { return x.id !== m.from; })[0];
        if (nextC) { m.from = nextC.id; m.acc = ""; }
        break;
      }
      case "tbr-up": case "tbr-down": {
        var ka = +n[2], kb = ka + (act === "tbr-up" ? -1 : 1);
        if (ka > 0 && kb > 0 && ka < m.tbChain.length && kb < m.tbChain.length) { var sw = m.tbChain[ka]; m.tbChain[ka] = m.tbChain[kb]; m.tbChain[kb] = sw; }
        break;
      }
      case "tbr-del":
        if (n[2] < m.tbChain.length) m.tbChain.splice(n[2], 1);
        else {
          // removing the last reblog: the one before it is the last again
          var lr = m.tbChain.pop();
          m.from = lr.who; m.acc = lr.acc || ""; m.text = lr.text || ""; m.photos = lr.photos || []; m.rows = lr.rows || "";
          m.vidMode = lr.vidMode || ""; m.dcVideoSrc = lr.dcVideoSrc || ""; m.dcVideoTitle = lr.dcVideoTitle || ""; m.ownFold = !!lr.fold;
        }
        break;
      case "tbp-fold": m.fold = !m.fold; break;
      case "tbe-fold": if (n[2] < m.tbChain.length) m.tbChain[n[2]].fold = !m.tbChain[n[2]].fold; else m.ownFold = !m.ownFold; break;
      case "tbv-add": (n.length > 2 ? m.tbChain[n[2]] : m).vidMode = "still"; break;
      case "tbv-del": (n.length > 2 ? m.tbChain[n[2]] : m).vidMode = ""; break;
      case "tbrp-add": (m.tbChain[n[2]].photos = m.tbChain[n[2]].photos || []).push({ url: "", alt: "", desc: "", land: false }); tbMark(m.tbChain[n[2]], 0); break;
      case "tbrp-del": m.tbChain[n[2]].photos.splice(n[3], 1); tbMark(m.tbChain[n[2]], n[3] + 1); break;
      case "tba-add": (m.asks = m.asks || []).push({ who: S.cast[0] ? S.cast[0].id : "", verb: "asked", text: "" }); break;
      case "tba-del": m.asks.splice(n[2], 1); break;
      case "collab-add": collabsOf(m).push({ who: S.cast[0] ? S.cast[0].id : "", tick: false }); break;
      case "collab-del": m.collabs.splice(n[2], 1); break;
      case "tag-add": (m.tags = m.tags || []).push({ who: S.cast[0] ? S.cast[0].id : "", fol: "following", tick: false }); break;
      case "tag-del": m.tags.splice(n[2], 1); break;
      case "link-add": m.link = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" }; break;
      case "link-del": m.link = null; break;
      case "attach": {
        // one shared thing per message: a picture post, a reel, a link or a story
        var k = a[3] || "";
        m.hasPost = k === "post" || k === "reel"; if (m.hasPost) m.postReel = k === "reel";
        m.shared = k === "story";
        if (k === "link") { if (!m.link) m.link = { url: "", showUrl: false, title: "", desc: "", img: "", alt: "", video: "", imgdesc: "" }; }
        else m.link = null;
        break;
      }
      case "ppic-add": (m.postMore = m.postMore || []).push({ url: "", alt: "", desc: "", land: false }); break;
      case "ppic-del": m.postMore.splice(n[2], 1); break;
      case "copy-html": copy("fb-html", t); return;
      case "copy-css": copy("fb-css", t); return;
      case "save-html": if (S.blocks.length || S.cast.length) saveHTML(); else tell(t, "Add a chat first"); return;
      case "save-css": download(fileName(S.fileCss, "megaskin-profiles.css", ".css"), allProfilesCSS(), "text/css"); return;
      case "save-skin": { var k = skinCSS(); if (k && !k.blank) download("megaskin.css", k.css, "text/css"); else tell(t, "Add a chat first"); return; }
      case "copy-skin": {
        var sk = skinCSS(); if (!sk || sk.blank) { tell(t, "Nothing to copy yet"); return; }
        var done = function () { tell(t, "Copied!"); };
        var fallback = function () { var ta = document.createElement("textarea"); ta.value = sk.css; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); done(); };
        if (navigator.clipboard) navigator.clipboard.writeText(sk.css).then(done, fallback); else fallback();
        return;
      }
      case "new": if (!confirm("Start again? Everything here will be cleared, so save your HTML and CSS first if you want to keep them.")) return; var keep = S.stars; S = { v: 1, pasted: "", cast: [], blocks: [] }; if (keep === false) S.stars = false; break;
      case "example": if (!confirm("Load this example? Everything here will be replaced, so save your HTML and CSS first if you want to keep them.")) return; loadExample(+$("fb-ex-" + a[1]).value); break;
      case "fmt": wrap(a[1]); return;
      default: return;
    }
    rerender();
  });

  // inline extras: wrap the selected words in the last text box used
  var lastText = null;
  // how many translations the work has before this set
  // the stars tick: off, stars stay stars, and B and I put in <b> and <i> instead
  if ($("fb-stars")) $("fb-stars").addEventListener("change", function () { if (this.checked) delete S.stars; else S.stars = false; save(); refresh(); });
  // the translation and link shortcuts tick: off, [[ {{ and << stay as typed, and the boxes say what HTML extras they hold
  if ($("fb-shorts")) $("fb-shorts").addEventListener("change", function () { if (this.checked) delete S.shorts; else S.shorts = false; save(); rerender(); });
  on("input", function (e) { if (e.target.id === "fb-tl-start") { S.tlStart = String(Math.max(0, parseInt(e.target.value, 10) || 0)); save(); refresh(); } });
  on("focusin", function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("data-bind") && (el.tagName === "TEXTAREA" || el.type === "text")) {
      lastText = el;
      var bar = document.querySelector(".fb-marks"); if (bar) bar.classList.toggle("off", !speechBox(el)); // faded in a box they don't go in
    }
  });
  // every box of words shown in the skin, but not links, picture or video descriptions, emoji and letter picks,
  // or the cast (a profile's names go in its CSS, which can't hold them)
  var NOT_WORDS = /^(url|pic|wallpic|dctagpic|alt|grAlt|fbLAlt|vAlt|postAlt|photoAlt|callVideoAlt|desc|grDesc|fbLImgDesc|vDesc|postDesc|imgdesc|altPics|dcEmojis|emoji|dctagemoji|fbReacts|reacts|waReacts|initials|rdSubIni|postIni|rows|fbLHref|href|fbLImg|tbLHref|tbLImg|tbLAlt|tbLImgDesc|grImg|rdBanner|vUrl|vPic|dcVideoSrc|callVideo|callVideoSrc|photo)$/;
  function speechBox(el) {
    var p = el.getAttribute("data-bind") || "";
    return el.type !== "url" && !/^cast\./.test(p) && !NOT_WORDS.test(p.split(".").pop());
  }
  function marksNote(msg) { var n = $("fb-marks-note"); if (!n) return; n.textContent = msg; clearTimeout(marksNote.t); marksNote.t = setTimeout(function () { n.textContent = ""; }, 5000); }
  function wrap(kind) {
    var el = lastText;
    if (!el || !document.body.contains(el)) { marksNote("Click in a box first, and select the words."); return; }
    if (!speechBox(el)) { marksNote("These don't go in links, picture or video descriptions, emoji boxes or the cast. Add them to the HTML by hand there if you need to."); return; }
    var s = el.selectionStart, e = el.selectionEnd, v = el.value, sel = v.slice(s, e);
    if (!sel) { marksNote("Select the words first, then press the button."); return; }
    var out;
    if (kind === "tl" || kind === "egg") {
      var t = prompt(kind === "tl" ? "What does \"" + sel + "\" mean?" : "What's the hidden text behind \"" + sel + "\"?");
      if (!t) return;
      out = !shorts() ? '<a class="tl' + (kind === "egg" ? " egg" : "") + '"><span class="orig">' + sel + '</span><span class="tltn">' + t + "</span></a>" : kind === "tl" ? "[[" + sel + "|" + t + "]]" : "{{" + sel + "|" + t + "}}";
    } else {
      // a fake link, or Discord's own marks round the words (an @mention's @ is added for you)
      var ends = { link: shorts() ? ["<<", ">>"] : ['<span class="fake-link">', "</span>"], bold: stars() ? ["**", "**"] : ["<b>", "</b>"], ital: stars() ? ["*", "*"] : ["<i>", "</i>"], spoiler: ["||", "||"], code: ["`", "`"], mention: ["<@", ">"], mentionme: ["<@!", ">"], role: ["<@&", ">"], channel: ["<#", ">"] }[kind];
      out = ends[0] + (/^(mention|mentionme|role|channel)$/.test(kind) ? sel.replace(/^[@#]/, "") : sel) + ends[1];
    }
    el.value = v.slice(0, s) + out + v.slice(e);
    el.focus();
    el.selectionStart = el.selectionEnd = s + out.length;
    set(el.getAttribute("data-bind"), el.value);
    if (!shorts() && /^(tl|egg|link)$/.test(kind)) { rerender(); return; } // the box then says what it holds
    refresh();
    // bold and italics only go in the words themselves (not names, titles, times or buttons): take them out again if the stars still show
    if ((kind === "bold" || kind === "ital") && $("fb-html").value.indexOf(stars() ? out : esc(out)) >= 0) {
      el.value = v; el.selectionStart = s; el.selectionEnd = e;
      set(el.getAttribute("data-bind"), el.value);
      refresh();
      marksNote("Bold and italics go in the words of messages, posts, captions and comments, not in names, titles, times or buttons.");
    }
  }

  // ---------- switching a chat or post to another kind ----------

  // the kinds that can swap for each other: chats with chats, and tweets and Instagram posts with each other
  var SWITCH_GROUPS = [["imsg", "wa", "gr", "twdm", "igdm", "dc", "dcdm", "fbm"], ["twfeed", "twthread", "twone", "igfeed", "igone"], ["tbfeed", "tbone", "tbold"], ["fbfeed", "fbone"], ["rdthread", "rdfeed", "rdone"]];
  function switchTo(b) {
    var g = SWITCH_GROUPS.filter(function (x) { return x.indexOf(b.type) >= 0; })[0];
    return g ? g.filter(function (k) { return k !== b.type; }) : [];
  }
  // each kind's own settings (the line under the name, the message box, the app screen...) are kept aside,
  // so switching back gets them again
  var SWITCH_OWN = ["sub", "bar", "app", "header", "headPic", "gpHead", "gpTwo", "faces", "tick", "chan", "typers", "nav", "badge", "tabs", "top", "twTop", "igStories", "myStory", "stories", "era", "povCls", "headSet", "dcCall"];
  function switchBlock(b, to) {
    var from = b.type, kept = b.kept || (b.kept = {}), fresh = newBlock(to);
    kept[from] = {};
    SWITCH_OWN.forEach(function (k) { if (b[k] !== undefined) kept[from][k] = b[k]; });
    SWITCH_OWN.forEach(function (k) { if (kept[to] && k in kept[to]) b[k] = kept[to][k]; else if (fresh[k] !== undefined) b[k] = fresh[k]; else delete b[k]; });
    // a tweet and its replies answers a person; everything else answers a message
    var byId = {};
    b.msgs.forEach(function (m) { byId[m.id] = m; });
    b.msgs.forEach(function (m) {
      if (from === "twthread") { m.keptThreadReply = m.replyTo; m.replyTo = byId[m.keptReply] ? m.keptReply : ""; }
      else if (to === "twthread") { m.keptReply = m.replyTo; m.replyTo = byId[m.replyTo] ? byId[m.replyTo].from : m.keptThreadReply || ""; }
      // an old-style post: every post goes old style, and back again when it's switched away
      if (to === "tbold") { m.keptOld = !!m.oldStyle; m.oldStyle = true; }
      else if (from === "tbold") { m.oldStyle = !!m.keptOld; delete m.keptOld; }
    });
    if (to === "tbfeed") b.tbOld = tbAllOld(b) ? "old" : "";
    b.type = to;
  }
  function askSwitch(i) {
    var b = S.blocks[i], d = $("fb-switch");
    if (!d) { d = document.createElement("dialog"); d.id = "fb-switch"; d.className = "fb-del"; d.setAttribute("aria-labelledby", "fb-switch-title"); document.body.appendChild(d); }
    d.innerHTML = '<h3 id="fb-switch-title">Switch this ' + esc(kindName(b)) + " to:</h3>" +
      '<p class="fb-del-btns">' + switchTo(b).map(function (k) { return btn("switch-to:" + i + ":" + k, esc(kindName(Object.assign({}, b, { type: k })))); }).join("") + "</p>" +
      "<p>It's a straight switch: the messages and settings move across as they are, with no checks. It may do strange things to the formatting and won't always work perfectly, so check the preview. Switching back gets this one's own settings back.</p>" +
      '<p class="fb-del-btns">' + btn("switch-no", "Cancel") + "</p>";
    d.showModal();
    d.querySelector('[data-act="switch-no"]').focus();
  }

  // ---------- deleting someone from the cast ----------

  // does this chat use them anywhere (a message, a reaction, a picture in the header...)
  function usesChar(x, id) {
    if (x === id) return true;
    if (Array.isArray(x)) return x.some(function (y) { return usesChar(y, id); });
    if (x && typeof x === "object") return Object.keys(x).some(function (k) { return k !== "id" && usesChar(x[k], id); });
    return false;
  }
  // take them out of every chat: their messages go, and anywhere else they're picked is cleared
  function dropChar(id) {
    function clean(x) {
      if (Array.isArray(x)) {
        for (var i = x.length - 1; i >= 0; i--) {
          var y = x[i];
          if (y === id || (y && typeof y === "object" && (y.from === id || y.who === id || y.by === id))) x.splice(i, 1);
          else clean(y);
        }
      } else if (x && typeof x === "object") Object.keys(x).forEach(function (k) { if (x[k] === id) x[k] = ""; else clean(x[k]); });
    }
    clean(S.blocks);
  }
  // "are you sure", with their profile CSS to copy first when there is some
  function askDelete(i) {
    var c = S.cast[i], d = $("fb-del"), name = esc(nameOf(c) || "this person");
    if (!d) { d = document.createElement("dialog"); d.id = "fb-del"; d.className = "fb-del"; d.setAttribute("aria-labelledby", "fb-del-title"); document.body.appendChild(d); }
    var css = c.kind === "new" || changed(c) ? MP.css(profileData(c)).css : "";
    var used = S.blocks.map(function (b, k) { return usesChar(b, c.id) ? k + 1 + ". " + kindName(b) : ""; }).filter(Boolean);
    var h = ['<h3 id="fb-del-title">Delete ' + name + "?</h3>"];
    if (css) h.push("<p><b>Copy their profile CSS first</b> and keep it somewhere safe. Once they're deleted, it's gone for good.</p>",
      '<textarea id="fb-del-css" rows="4" readonly aria-label="Profile CSS for ' + name + '">' + esc(css) + "</textarea>");
    else if (c.kind === "example") h.push("<p>Their profile is still in the Megaskin, so you can add them again later.</p>");
    else h.push("<p>This can't be undone.</p>");
    if (used.length) h.push("<p>They're in " + (used.length === 1 ? "this chat" : "these chats") + ": " + esc(used.join(", ")) + ". Their messages there will be deleted too.</p>");
    h.push('<p class="fb-del-btns">' + (css ? btn("del-copy", "Copy profile CSS") : "") + btn("cast-del:" + i, "Delete", "", ' class="fb-danger"') + btn("del-no", "Cancel") + "</p>");
    d.innerHTML = h.join("");
    d.showModal();
    d.querySelector('[data-act="del-no"]').focus();
  }

  // a few words beside a button for a moment, like "Copied!"
  function tell(button, words) {
    var s = button.nextElementSibling;
    if (!s || !s.classList.contains("fb-told")) {
      s = document.createElement("span"); s.className = "fb-told"; s.setAttribute("role", "status");
      button.parentNode.insertBefore(s, button.nextSibling);
    }
    s.textContent = " " + words + " ";
    clearTimeout(s.told);
    s.told = setTimeout(function () { s.textContent = ""; }, 2000);
  }
  function copy(id, button) {
    var ta = $(id);
    if (!ta.value.trim()) { tell(button, "Nothing to copy yet"); return; }
    ta.select();
    var done = function () { tell(button, "Copied!"); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { document.execCommand("copy"); done(); });
    else { document.execCommand("copy"); done(); }
  }
  // ---------- files ----------

  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  // the HTML file has everything typed in hidden in a comment at the end, so it can be opened again here
  var MARK = "megaskin-fic-builder ";
  // the names the files are saved under: typed in "File names", or taken from the file that was opened
  function fileName(v, def, ext) {
    v = String(v || "").replace(/[\\\/:*?"<>|\u0000-\u001f]/g, "").replace(/^[.\s]+|[.\s]+$/g, "");
    if (!v) return def;
    return (ext === ".html" ? /\.html?$/i : /\.css$/i).test(v) ? v : v + ext;
  }
  function namesShow() {
    [["fb-name-html", "fileHtml"], ["fb-name-css", "fileCss"]].forEach(function (x) { var el = $(x[0]); if (el && document.activeElement !== el) el.value = S[x[1]] || ""; });
  }
  function saveHTML() {
    var data = JSON.stringify(S).replace(/--/g, "-\\u002d"); // "--" can't go inside a comment
    download(fileName(S.fileHtml, "megaskin-chats.html", ".html"), allHTML() + "\n\n<!-- " + MARK + data + " -->\n", "text/html");
  }
  // the CSS file has every profile: the ones pasted in (minus any that were changed) and the new or changed ones
  function allProfilesCSS(html, forSkin) {
    var redone = S.cast.filter(function (c) { return c.kind === "new" || changed(c); }).map(slugOf);
    var kept = (S.pasted || "").split(/(?=\/\* PROFILE:)/).filter(function (chunk) {
      var m = chunk.match(/\.pfp\.pfp-([a-z0-9-]+)/);
      return chunk.trim() && !(m && redone.indexOf(m[1]) >= 0);
    }).map(function (x) { return x.trim(); });
    return kept.concat([profilesCSS(html, !forSkin)]).filter(Boolean).join("\n\n") + "\n";
  }
  // the CSS: a whole work skin with just what the chats use, put together the same way as the Skin Builder does it
  var SK = null;
  function skinCSS() {
    if (!SK) return null;
    var html = allHTML(), mine = allProfilesCSS(html, true).trim();
    // the skin's own example profiles the chats use, as they are in the skin (changed ones are already in mine)
    var have = [], ex = [];
    // a profile is in mine when its own picture or name rule is (not just a rule that changes it in one app)
    mine.replace(/#workskin \.(?:pfp\.pfp|name\.pfp)-([a-z0-9-]+)(?:::before)?\s*[{,]/g, function (m, slug) { if (have.indexOf(slug) < 0) have.push(slug); return m; });
    html.replace(/\b(?:pfp|pov)-([a-z][a-z0-9-]*)/g, function (m, slug) {
      if (have.indexOf(slug) < 0) { var x = MS.example(SK, slug); if (x && ex.indexOf(x) < 0) ex.push(x); have.push(slug); }
      return m;
    });
    var picked = MS.forHTML(SK, html), mode = MS.modeFor(html);
    var walls = wallsCSS(html); // this fic's own chat colours and gradients go with the profiles
    var css = MS.build(SK, picked, ex.concat(mine ? [mine] : []).concat(walls ? [walls] : []).join("\n\n"), "Fic Builder").css;
    if (mode === "light") css = MS.lightOnly(css);
    if (mode === "dark") css = MS.darkOnly(css);
    // AO3 counts the notes too, so they go if it's too long with them
    var cut = MS.ao3Size(css) > MS.AO3_MAX;
    if (cut) css = MS.noNotes(css);
    return { css: css, picked: picked, mode: mode, cut: cut, size: MS.ao3Size(css), blank: !S.blocks.length };
  }
  var skinWait = 0;
  function skinStatus() {
    clearTimeout(skinWait);
    skinWait = setTimeout(function () {
      var k = skinCSS(); if (!k) return;
      var n = function (x) { return x.toLocaleString("en-GB"); };
      var apps = k.picked.map(function (p) { return p.label.replace(/ \(.*\)$/, ""); });
      var list = apps.length > 1 ? apps.slice(0, -1).join(", ") + " and " + apps[apps.length - 1] : apps[0];
      $("fb-skin-status").textContent = k.blank ? "Add a chat first: the CSS only has the apps your chats use." :
        "The core" + (list ? " with " + list : "") + (k.mode === "both" ? "" : ", " + k.mode + " mode only") + ". " + n(k.size) + " of AO3's " + n(MS.AO3_MAX) + " characters" +
        (k.size > MS.AO3_MAX ? ". That's too long for AO3: take out a look or two, or split the chats over two skins." : k.cut ? ", without the notes, as it's too long for AO3 with them." : ".");
    }, 300);
  }
  function openFile(input, read) {
    var f = input.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () { read(r.result); };
    r.readAsText(f);
    input.value = "";
  }
  // a small read-only way in, for the mini Fic Builder on Start Here. It makes the HTML the same way as here, but never saves anything.
  //   var st = MegaskinFB.start(), a = MegaskinFB.char("Shane"), b = MegaskinFB.block("imsg");
  //   st.cast.push(a); st.blocks.push(b); b.msgs.push(MegaskinFB.msg(a.id, "hi")); MegaskinFB.html(st);
  window.MegaskinFB = {
    start: function () { S = { v: 1, pasted: "", cast: [], blocks: [] }; return S; },
    char: function (name) { return newChar(name); },
    block: function (type) { return newBlock(type); },
    msg: function (from, text, time) { return newMsg(from, text, time); },
    html: function (st) { var keep = S; S = st; try { return allHTML(); } finally { S = keep; } }
  };
  if (!PAGE) return;
  $("fb-open-html").addEventListener("change", function () {
    var nm = this.files && this.files[0] ? this.files[0].name : "";
    openFile(this, function (text) { if (readHTML(text, false) !== false && nm) { S.fileHtml = fileName(nm, "", ".html"); save(); namesShow(); } });
  });
  [["fb-name-html", "fileHtml", ".html"], ["fb-name-css", "fileCss", ".css"]].forEach(function (x) {
    var el = $(x[0]); if (!el) return;
    el.addEventListener("input", function () { S[x[1]] = el.value; save(); });
    el.addEventListener("change", function () { S[x[1]] = fileName(el.value, "", x[2]); el.value = S[x[1]]; save(); });
  });
  // the HTML box takes typing and pasting too: it's read again a moment after the last change
  var htmlWait = 0;
  $("fb-html").addEventListener("input", function () {
    clearTimeout(htmlWait);
    var box = this;
    htmlWait = setTimeout(function () { readHTML(box.value, true); }, 600);
  });
  $("fb-html").addEventListener("blur", function () { clearTimeout(htmlWait); readHTML(this.value, true); });
  // there are two "open a CSS file" buttons: one at the top, one in the existing profiles box
  Array.prototype.forEach.call(document.querySelectorAll(".fb-open-css"), function (input) {
    input.addEventListener("change", function () {
      var nm = this.files && this.files[0] ? this.files[0].name : "";
      openFile(this, function (text) {
        if (nm) S.fileCss = fileName(nm, "", ".css");
        S.pasted = joinPasted(S.pasted, text);
        addPasted();
        $("fb-paste-box").hidden = true;
        rerender();
      });
    });
  });

  // the examples in three lists: feeds and posts, chats and messages, and email (by the kind of their first chat)
  function exampleList(e) {
    var ty = (e.chats ? e.chats[0].chat : e.chat).type;
    return isMail({ type: ty }) || ty === "gm" ? "mail" : isChat({ type: ty }) ? "chat" : "feed";
  }
  // the add bar: the app, what kind of chat or post, then which look (only the looks the skin has for that kind)
  var TW_LOOKS = [["", "X (from mid-2023)"], ["tw2020", "Twitter 2020-23"], ["tw2012", "Classic Twitter 2012-15"], ["tw2016", "Classic Twitter 2016-19"]];
  var IG_LOOKS = [["", "Instagram now"], ["igc12", "Classic Instagram 2012-16"], ["igc16", "Classic Instagram 2016-20"]];
  var NOW = [["", "Now"]];
  var ADD_APPS = [
    ["iMessage", [["imsg", "Chat", NOW]]],
    ["WhatsApp", [["wa", "Chat", NOW]]],
    ["Grindr", [["gr", "Chat", NOW], ["grprof", "Profile", NOW], ["grgrid", "People nearby", NOW]]],
    ["Twitter/X", [["twfeed", "Timeline", TW_LOOKS], ["twthread", "Tweet and replies", TW_LOOKS], ["twone", "Single tweets", TW_LOOKS], ["twdm", "DM or group DM", NOW]]],
    ["Instagram", [["igfeed", "Feed", IG_LOOKS], ["igone", "Single posts", IG_LOOKS], ["igdm", "DM or group DM", NOW]]],
    ["Tumblr", [["tbfeed", "Dashboard", NOW], ["tbone", "Post", NOW], ["tbold", "Old style post", NOW]]],
    ["Email", [["mail", "An email", [].concat.apply([], MAIL_LOOKS.map(function (g) { return g.looks.map(function (l) { return [l[0], l[1]]; }); }))]]],
    ["Discord", [["dc", "Channel", NOW], ["dcdm", "DM or group DM", NOW]]],
    ["Facebook", [["fbfeed", "Feed", FB_LOOKS], ["fbone", "Post", FB_LOOKS], ["fbm", "Messenger chat", NOW]]],
    ["Reddit", [["rdthread", "Post with comments", NOW], ["rdfeed", "Subreddit feed", NOW], ["rdone", "Posts on their own", NOW]]]
  ];
  function addOpts(list) { return list.map(function (x, i) { return '<option value="' + i + '">' + esc(x[1]) + "</option>"; }).join(""); }
  function addFill(keep) {
    var app = ADD_APPS[+$("fb-add-app").value] || ADD_APPS[0], kinds = app[1];
    if (!keep) $("fb-add-kind").innerHTML = addOpts(kinds);
    var kind = kinds[+$("fb-add-kind").value] || kinds[0], looks = kind[2];
    if (!keep || keep === "kind") $("fb-add-look").innerHTML = addOpts(looks);
    $("fb-add-look").disabled = looks.length < 2;
  }
  function addRemember() { try { localStorage.setItem("fb-add-last", [$("fb-add-app").value, $("fb-add-kind").value, $("fb-add-look").value].join(",")); } catch (e) {} }
  $("fb-add-app").innerHTML = ADD_APPS.map(function (x, i) { return '<option value="' + i + '">' + esc(x[0]) + "</option>"; }).join("");
  addFill();
  try {
    var last = (localStorage.getItem("fb-add-last") || "").split(",");
    if (last.length === 3 && ADD_APPS[+last[0]]) { $("fb-add-app").value = last[0]; addFill(); if (ADD_APPS[+last[0]][1][+last[1]]) { $("fb-add-kind").value = last[1]; addFill("kind"); $("fb-add-look").value = last[2]; if ($("fb-add-look").selectedIndex < 0) $("fb-add-look").selectedIndex = 0; } }
  } catch (e) {}
  $("fb-add-app").addEventListener("change", function () { addFill(); addRemember(); });
  $("fb-add-kind").addEventListener("change", function () { addFill("kind"); addRemember(); });
  $("fb-add-look").addEventListener("change", addRemember);
  (function () {
    var dk = $("fb-dark-default"); if (!dk) return;
    dk.checked = darkDefault();
    dk.addEventListener("change", function () { try { localStorage.setItem(DARK_KEY, dk.checked ? "1" : "0"); } catch (e) {} });
  })();
  // a new box of the picked kind, already set to the picked look (looks with no dark mode start light)
  function addPicked() {
    var kind = ADD_APPS[+$("fb-add-app").value][1][+$("fb-add-kind").value], look = (kind[2][+$("fb-add-look").value] || kind[2][0])[0];
    var nb = newBlock(kind[0]); nb.theme = isGr(nb) || !darkDefault() ? "" : "theme-dark";
    if (/^tw(feed|thread|one)$/.test(nb.type)) { nb.era = look; if (look === "tw2012") nb.theme = ""; }
    else if (nb.type === "igfeed" || nb.type === "igone") { nb.era = look; if (look === "igc12") nb.theme = ""; }
    else if (nb.type === "fbfeed" || nb.type === "fbone") { nb.fbLook = look; if (!fbDarkOk(nb)) nb.theme = ""; }
    else if (isMail(nb)) { mailLookChange(nb, look); nb.look = look; var ml = mailLook(look); if (!ml || !ml.can.dark) nb.theme = ""; }
    // single tweets and posts start with one blank post, so there's something to fill in
    if (/^(twone|igone|tbone|tbold|fbone|rdone)$/.test(nb.type) && !nb.msgs.length) {
      var who = char(nb.pov) ? nb.pov : S.cast[0] && S.cast[0].id;
      if (!who) { var someone = newChar("Someone"); S.cast.push(someone); who = someone.id; }
      nb.msgs.push(newMsg(who, "", ""));
      if (nb.type === "tbold") nb.msgs[0].oldStyle = true;
    }
    return nb;
  }
  ["feed", "chat", "mail"].forEach(function (k) {
    $("fb-ex-" + k).innerHTML = window.FB_EXAMPLES.map(function (e, i) { return exampleList(e) === k ? '<option value="' + i + '">' + esc(k === "mail" ? e.label.replace(/^Email: /, "") : e.label) + "</option>" : ""; }).join("");
  });
  load();
  rerender();
  // the skin is read from megaskin.css, and the tutorial's example profiles from their own file
  var txt = function (u) { return fetch(u).then(function (r) { return r.ok ? r.text() : ""; }, function () { return ""; }); };
  // (asked for with the same ?v= as the page's own links, so an older copy kept by the browser is never read)
  var linked = function (sel, u) { var l = document.querySelector(sel); return l && l.getAttribute("href") || u; };
  Promise.all([txt(linked('link[href^="megaskin.css"]', "megaskin.css")), txt(linked("#fb-examples-file", "css/example-profiles.css"))]).then(function (t) { if (!t[0]) return; SKIN = t[1] || t[0]; EXCSS = t[1]; SK = MS.read(t[0], t[1]); rerender(); });
})();
