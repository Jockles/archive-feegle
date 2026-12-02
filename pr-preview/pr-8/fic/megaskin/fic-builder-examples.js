// The tutorial's example chats, for "Load an example" in the Fic Builder.
// Each one is plain data:
//   chats: for an example with more than one chat (like a whole chapter), a list of { chat, msgs } in place of chat and msgs.
//          A chat can set gpFrom (a cast name) for a group picture from a profile.
//   pasted: profile CSS the example comes with, as if pasted into "Profiles you already have"
//   cast:  the people in it: profile (a profile from the skin, like "shane"), or name plus
//          colour, initials, pic, alt, num and dctag (a typed Discord server tag) for one-offs
//   chat:  the chat settings (type is "imsg", "wa", "twdm", "twone", "twthread" or "twfeed"; pov is whose phone it is;
//          a Twitter/X DM can set nav and badge for the app buttons)
//   msgs:  one line per message: [who, text, extras]. who is a cast name, "sys" for a
//          date or notice line, or "typing" for typing dots (by: who is typing). extras can have time, tick, reacts (iMessage
//          tapbacks: [[who, emoji]]), waReacts, waCount, sms, big, edited, status, fwd, call ("voice" or "video"),
//          missed, callLen, contact (a cast name: a WhatsApp shared contact), voice (a DM voice message's length),
//          reply (the number of an earlier message, counting from 0; in a tweet thread, the reply
//          goes to whoever posted it, and with no reply it goes to the tweet just above), photos, link.
//          Tweets also take verified, label, date, replies, reposts, reposted, likes, liked, likeClick
//          (true unless set), views, saved, locked, noRepost, fan, fanMask, poll, pollinfo, pollKind ("open", "results" or "tap"),
//          pollVote, pollShowVote, pollVoted, qName,
//          qHandle, qText, note, warn, vUrl, vTitle, vDesc. A Twitter/X chat can set era ("tw2020"), and a
//          timeline can set app ("app"), pov and tabs for the X app screen.
//          Instagram posts ("igfeed" or "igone"; the text is the caption) take verified, story, under, song, follow ("link" or
//          "button"), collabs ([who, verified] for each other account), shape ("sq" or "portrait"), likes, likeClick, liked, cmCount, reposts,
//          saved, likesLine ("count", "faces" or "none"), faces (cast names), more, viewAll, comments ("who: comment" lines)
//          and tags ([who, "following", "follow" or "none", verified]). A feed can set top, myStory and stories.
//          One-offs can set ighandle, their Instagram username.
//          Instagram DMs ("igdm") take shared and storyText (a shared story in an outlined box, with the text as the words sent with it), status, and reactions: waReacts (the emojis),
//          faces (cast names: who reacted) and waCount (how many, if not just the faces),
//          photos, reply, and a shared post card: hasPost, postReel, postShare, postSave, postAcc (a typed username), postIni, postCol,
//          postImg, postAlt, postLand, postDesc, postMore (more pictures for a carousel: url, alt, desc, land), postCap,
//          and link cards (link: url, title, img, alt, imgdesc; linkInfo and linkShare for the buttons). The chat can set tick, headPic,
//          faces (cast names for the header pictures), app (the app screen) and bar.
//          Discord chats ("dc") can set chan ("hashtag", "locked", "dm" for a DM with their picture, "at-symbol" for one with an @,
//          "none", or "dm-none"), dmWith (a cast name), title, sub (the channel's description), nameColour, dcEmojis (the server's own emojis, one per line: ":name: link", or "name link" for alt text without colons, or "name link alt text"; type :name: in a message or reaction), dcBack and dcBadge (a back arrow and its count), dcHeadBtns and dcFootBtns
//          (the buttons in the header and by the message box), dcStatus ("online", "idle" or "dnd"), dcStart with
//          startHandle, startServers, startFaces (emojis; or startFaceList, { emoji } or { pic, alt } each) and startBtnList ({ text, colour: "", "blue" or "red" }; or startBtns, typed with commas) (the start of a DM) and typers (cast names). Their messages take time (a new name line), bot, reply, dcQuote, photos (with spoiler),
//          link (siteCls: "youtube", "tumblr", "ao3" or "twitter" for the colour down the side; site, author, title, desc, img, alt; for a video, thumb, caption, dcVideo and bottom), dcVideo (the picture is a video's), dcQuoteText (a longer quote, one paragraph per line) and dcAfter (words after it), voice (a voice message's length, with voiceLen "short" or "long" and voiceHeard "half" or "played"), fwd and fwdFrom (a forwarded message, and the line at its bottom), edited (with editedFrom, what it said before), jumbo (a big emoji) and dcReacts ({ emoji, count, me }). "dcnew" is a NEW line (its text is
//          an optional date), and "dcjoin" is someone joining (by: who joined; the text is the line, with their name in it). "dcrenamed" is a group's name changing (the text is the line, with **the new name**; time).
//          A group DM has chan "group", groupPics (one or two cast names), online, headSet ("phone search" and so on), and with dcStart,
//          startText and startOpts ({ icon: "members" or "link", text, bottom }). "dccall" is a call (the text is its title;
//          callLen, missed, and callFaces: cast names).
(function () {
var CAT1 = "https://images.squidge.org/images/2026/11/16/Cat1.jpg";
var CAT2 = "https://images.squidge.org/images/2026/11/16/Cat2.jpg";
var CAT3 = "https://images.squidge.org/images/2026/11/16/Cat3.jpg";
var CAT4 = "https://images.squidge.org/images/2026/11/16/Cat4.jpg";
var PUCK = "https://images.squidge.org/images/2026/11/16/Puck.png";
var PUCKPRIDE = "https://images.squidge.org/images/2026/11/15/GayCrosedHockeySticks.png";
var PLEADING = "https://64.media.tumblr.com/13f51e9c1fd706e396027ff4d5704e65/403db1b61c0166bb-bd/s400x600/c1e1148754a80afe0f8241ff886aacbd213051b3.png";
var HOCKEYBLUR = "https://images.squidge.org/images/2026/11/16/HockeyBlur.png";
var ALT1 = "Black and white cat staring through a gap between a screen and a desk, with blurred cables hanging down around and blue sky behind";
var ALT2 = "Black and white cat screaming at the camera, on a red patterned rug";
var ALT3 = "Black and white cat holding out a paw daintily, on a beige and green cat tree. The cat looks to be stepping into the frame from the left";
var MACK = "https://64.media.tumblr.com/c3c4ecb5bfed8fa9f0590c54206ddb30/cff2318529321620-44/s1280x1920/42befcc40a517e1f202dda40783be2ffb95c1d92.pnj";
var MACKALT = "Macklin Celebrini at the IHF Worlds, dressed in his red jersey and black helmet. He's surrounded by sparkles, a red vignette, and hearts containing the Canadian flag";
var ALT4 = "Black and white cat sitting in an opened red suitcase, carry on size, on the floor behind a white door, and on a red patterned rug";

window.FB_EXAMPLES = [
  {
    label: "iMessage: a one-to-one chat",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Ilya", profile: "ilya" }],
    chat: { povCls: false, type: "imsg", pov: "Shane", title: "Ilya", sub: "iMessage", bar: "empty" },
    msgs: [
      ["sys", "Today 11:48 PM"],
      ["Ilya", "are you awake"],
      ["Shane", "no"],
      ["Ilya", "liar", { reacts: [["Shane", "😂"]] }],
      ["Shane", "ok yes. go to sleep, you have a game tomorrow", { reacts: [["Ilya", "👎"]] }],
      ["Ilya", "cannot sleep. hotel is too quiet. but there is a cat"],
      ["Ilya", "", { photos: [{ url: CAT4, alt: "A cat curled up inside an open suitcase" }] }],
      ["Ilya", "", { photos: [{ desc: "A blurry photo of the same cat, now asleep on Ilya's hotel bed" }] }],
      ["Shane", "call me?", { status: "Read 11:52 PM" }],
      ["typing", "", { by: "Ilya" }]
    ]
  },
  {
    label: "iMessage: a group chat",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Hayden" }, { name: "Scott" }, { name: "Max" }, { name: "Ryan" }, { name: "Wyatt" }, { name: "Ilya" }],
    chat: { povCls: false, type: "imsg", pov: "Shane", group: true, title: "gays and europeans (and hayden)", sub: "iMessage group", bar: "typed", barText: "he cried because he scored. happy tears" },
    msgs: [
      ["sys", "Today 6:12 AM"],
      ["Hayden", "day two of camp. who's awake"],
      ["Scott", "unfortunately me"],
      ["Shane", "been up since 5. the cones are in my car", { edited: true }],
      ["Max", "do we have enough pucks for the little ones or do I need to stop by the rink office"],
      ["Max", "also some kid left a mouthguard in my bag yesterday. gross"],
      ["Shane", "can't check, the signal in this rink is terrible", { sms: true }],
      ["Shane", "these are going as texts. it's like 2009 in here", { sms: true }],
      ["Ryan", "I've got the pucks. and the orange slices"],
      ["sys", "Ilya added Wyatt to the conversation"],
      ["Wyatt", "👋"],
      ["Scott", "reminder that nobody is letting Ilya run the drills again", { reacts: [["Shane", "😂"], ["Hayden", "‼️"], ["Ryan", "👍"]] }],
      ["Shane", "the kids loved it though", { reacts: [["Ilya", "❤️"], ["Scott", "👎"]] }],
      ["Ilya", "they loved me. I am the fun coach", { edited: true }],
      ["Max", "you made a nine year old cry"],
      ["Wyatt", "I thought I was the fun coach.", { reacts: [["Ilya", "👎"]] }]
    ]
  },
  {
    label: "WhatsApp: a one-to-one chat",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Lily", colour: "2" }], // Ilya, saved as Lily on Shane's phone
    chat: { povCls: false, type: "wa", pov: "Shane", header: "bar", title: "Lily", sub: "online", bar: "empty" },
    msgs: [
      ["sys", "YESTERDAY"],
      ["Lily", "are you still up?", { time: "23:41" }],
      ["Shane", "unfortunately", { time: "23:42" }],
      ["Shane", "can't stop thinking about tomorrow", { time: "23:42" }],
      ["Lily", "you'll be great. you always are", { time: "23:43", waReacts: "❤️" }],
      ["sys", "TODAY"],
      ["Shane", "it's done. I'm alive", { time: "14:05" }],
      ["Lily", "TELL ME EVERYTHING", { time: "14:05" }],
      ["Shane", "after snacks. I'm starving", { time: "14:06", reply: 7 }],
      ["Lily", "so proud of you", { time: "14:07", reply: 6 }],
      ["Lily", "", { time: "14:12", link: { url: "https://fakehockeynews.com", title: "Captain Mack", desc: "All the reasons Mack deserves the C",
        img: "https://64.media.tumblr.com/c3c4ecb5bfed8fa9f0590c54206ddb30/cff2318529321620-44/s1280x1920/42befcc40a517e1f202dda40783be2ffb95c1d92.pnj",
        alt: "Macklin Celebrini at the IHF Worlds, dressed in his red jersey and black helmet. He's surrounded by sparkles, a red vignette, and hearts containing the Canadian flag" } }],
      ["Lily", "also someone made me a fan video. I am very handsome in it", { time: "14:13", link: { url: "https://vimeo.com", title: "Ilya Rozanov | Come Home",
        video: "https://player.vimeo.com/video/1169167060?badge=0&autopause=0&player_id=0&app_id=58479",
        imgdesc: "Video: a tribute edit of Ilya Rozanov, made from Heated Rivalry footage and set to \"Would You Come Home\" by Tyler Blackburn" } }],
      ["Shane", "🙄", { time: "14:15", big: true }],
      ["Shane", "", { time: "14:20", link: { url: "https://recipes.example.com/pierogi", showUrl: true, title: "Pierogi from Scratch", desc: "Easier than you think",
        imgdesc: "The page's picture: a plate of golden fried pierogi with sour cream" } }],
      ["Shane", "making these tonight if you're coming over", { time: "14:20" }],
      ["Shane", "", { time: "14:22", waReacts: "😍", photos: [{ url: CAT3, alt: ALT3, land: true }, { url: CAT4, alt: ALT4 }] }],
      ["Lily", "she says she wants pierogi too", { time: "14:24", photos: [{ url: CAT2, alt: ALT2 }] }],
      ["typing", "", { by: "Lily" }]
    ]
  },
  {
    label: "WhatsApp: a group chat",
    cast: [
      { name: "Ilya", profile: "ilya" },
      { name: "Rose", colour: "1", num: "+353 85 123 4567", pic: "https://media.istockphoto.com/id/1298570775/photo/rose.jpg?s=1024x1024&w=is&k=20&c=UFPisYCT3g2Vm04F2E5zrhtUWqDtLRLDXZisKb6Xf5s=",
        alt: "Profile picture of Rose, a close-up photo of a rose" }, // not saved on Ilya's phone
      { name: "Hayden", colour: "4", initials: "HP" },
      { name: "Jane", colour: "3", land: true, pic: "https://www.shutterstock.com/shutterstock/photos/1100283806/display_1500/stock-photo-beautiful-lavender-flower-in-the-dalat-flower-park-selective-focus-1100283806.jpg",
        alt: "Profile picture of Jane, a lavender flower" }, // Shane, saved as Jane on Ilya's phone
      { name: "Jackie Pike", colour: "9", initials: "JP" } // only in the chat as a shared contact
    ],
    chat: { povCls: false, type: "wa", pov: "Ilya", group: true, header: "bar", title: "dinner", sub: "Rose, Jane, Hayden, You", bar: "empty" },
    msgs: [
      ["sys", "TODAY"],
      ["sys", "Rose changed this group's icon"],
      ["Rose", "DINNER PARTY. my place, saturday at 7 🥂", { time: "09:12" }],
      ["Rose", "I'm doing the lamb!!! everyone has to come", { time: "09:12", waReacts: "🎉", waCount: "2" }],
      ["Hayden", "should I bring the kids?", { time: "09:13" }],
      ["Ilya", "yes. they are better company than you", { time: "09:14", reply: 4, waReacts: "❤️ 😂", waCount: "3" }],
      ["Jane", "be nice", { time: "09:15", reply: 5 }],
      ["Ilya", "what do we bring?", { time: "09:16", reply: 2 }],
      ["Rose", "", { time: "09:18", photos: [{ desc: "Photo of a bottle of red wine with a gold label and a very long French name" },
        { desc: "Photo of the same bottle, held up next to Rose's very pleased face" }] }],
      ["Rose", "", { time: "09:19", photos: [{ url: CAT1, alt: ALT1, land: true }, { url: CAT2, alt: ALT2 }, { url: CAT3, alt: ALT3, land: true }, { url: CAT4, alt: ALT4 }] }],
      ["Rose", "the girls are devastated they're not invited 😿", { time: "09:19" }],
      ["Ilya", "Shane will not drink this. more for me", { time: "09:20" }],
      ["Hayden", "", { time: "09:21", contact: "Jackie Pike" }],
      ["Hayden", "Jackie wants to bring dessert. message her yourselves, I'm not the middleman", { time: "09:21" }]
    ]
  },
  {
    label: "Twitter/X: a tweet and its replies",
    cast: [{ name: "Zim", profile: "zim" }, { name: "Holster", profile: "holster" },
      { name: "Sam", handle: "samthecat", pic: CAT2, alt: "Profile picture of samthecat, a black and white cat screaming at the camera" },
      { name: "Stan", profile: "stan" }, { name: "Rose", profile: "rose" }],
    chat: { type: "twthread", bar: "empty" },
    msgs: [
      ["Zim", "Reminder to everyone that there could be (and likely are) queer players on many of the teams that didn't pledge. Thoughts go out to them. #HunterShortlist @SHunter",
        { time: "3h", date: "8:23 AM · 11 May 23", replies: "10", reposts: "580", reposted: true, likes: "2,615", liked: true, likeClick: false, views: "71K", saved: true }],
      ["Holster", "I played all through college with a guy whose boyfriend was also on the team. That man now plays professionally. This is not the whole story of queer hockey.", { time: "2h", replies: "1", likes: "12", views: "324", saveClick: true }],
      ["Sam", "this is lovely. anyway feed me", { time: "1h", likes: "3", views: "81", saveClick: true }],
      ["Stan", "Settle something for me while we're all here. Who's got the cup this year?", { time: "45m", reply: 0, poll: "Montreal 58%\nBoston 31%\nToronto 11%",
        pollinfo: "179 votes · 13 minutes left", pollKind: "tap", pollVote: "pick", replies: "4", reposts: "2", likes: "9", views: "243", saveClick: true }],
      ["Rose", "The Ottawa crowd last night 🏳️‍🌈", { time: "30m", reply: 0, photos: [{ url: CAT1, alt: ALT1 }, { url: CAT2, alt: ALT2 }], likes: "31", views: "837", saveClick: true }],
      ["Stan", "Rose those are cats.", { time: "20m", replies: "1", likes: "57", views: "1.5K", saveClick: true }]
    ]
  },
  {
    label: "Twitter/X: a timeline of tweets",
    cast: [
      { name: "Ilya", profile: "ilya" },
      { name: "Hockey Fan", handle: "hockeyfan", pic: "https://images.squidge.org/images/2026/11/16/HockeyBlur.png", alt: "Profile picture of hockeyfan, a blurred photo of a hockey game" },
      { name: "Scott Hunter", handle: "SHunter", colour: "6", initials: "SH" },
      { name: "Yuna", profile: "yuna" },
      { name: "Shane Hollander is my babygirl", handle: "SharksSwim", pic: "https://images.squidge.org/images/2026/11/16/Goalie.png", alt: "Profile picture of SharksSwim, a hockey goalie" },
      { name: "Pace Off", handle: "Pace_Off_Puckers", pic: "https://images.squidge.org/images/2026/11/16/Goal.png", alt: "Profile picture of Pace_Off_Puckers, a hockey goal" },
      { name: "Jockles", handle: "jockles25", colour: "8", initials: "J" },
      { name: "Geri", handle: "Geronimum", colour: "2", showInitials: false },
      { name: "hayley", handle: "hockeyhayley", colour: "2" }
    ],
    chat: { type: "twfeed", app: "app", pov: "Ilya", povCls: true, tabs: "Metros Fans\nHockey Twitter" },
    msgs: [
      ["Hockey Fan", "Can't believe that overtime goal.", { time: "2h", replies: "1", reposts: "3", likes: "13", views: "351", saveClick: true }],
      ["Scott Hunter", "no comment. #NoComment", { time: "5m", verified: true, qName: "Reporter", qHandle: "sportsdesk", qText: "Sources say the trade is happening.",
        note: "Readers added context: the trade has not been confirmed.", replies: "77", reposts: "912", likes: "8,204", views: "222K", saveClick: true }],
      ["Yuna", "Cat sitting again.", { time: "2h", label: "Only people in @MetrosMomager's Twitter Circle can see this Tweet.", likeClick: false,
        photos: [{ url: CAT1, alt: ALT1, land: true }, { url: CAT2, alt: ALT2 }, { url: CAT3, alt: ALT3, land: true }, { url: CAT4, alt: ALT4 }],
        replies: "3", noRepost: true, likes: "41", views: "512", saveClick: true }],
      ["Shane Hollander is my babygirl", "My Captain.", { time: "2h", photos: [{ url: MACK, alt: MACKALT }], locked: true, nameSpan: true, likeClick: false, replies: "12", likes: "230", views: "3.1K", saveClick: true }],
      ["Pace Off", "Last Metros game of the regular season and @SHollanderHockeyPlayer looks miserable.", { time: "3h", photos: [{ desc: "Shane Hollander looking tired at a press conference" }],
        likeClick: false, replies: "88", reposts: "402", likes: "2.4K", views: "61K", saveClick: true }],
      ["Jockles", "Ilya Rozanov you will always be famous to me", { time: "2h", vUrl: "https://player.vimeo.com/video/1169167060?badge=0&autopause=0&player_id=0&app_id=58479",
        vTitle: "Ilya Rozanov | Come Home", vDesc: "Video: a tribute edit of Ilya Rozanov, made from Heated Rivalry footage and set to \"Would You Come Home\" by Tyler Blackburn",
        likeClick: false, replies: "5", reposts: "19", likes: "210", views: "4K", saveClick: true }],
      ["hayley", "my cat has watched every Metros game this season. she has opinions", { time: "18h", verified: true, fan: "Fan account", fanMask: true,
        photos: [{ url: CAT1, alt: ALT1 }, { url: CAT2, alt: ALT2 }, { url: CAT3, alt: ALT3, land: true }], replies: "3", reposts: "8", likes: "61", views: "1.2K", saveClick: true }],
      ["Hockey Fan", "Who's got the cup this year?", { time: "1d", poll: "Montreal 75%\nBoston 25%", pollinfo: "97 votes · Final results", likeClick: false, replies: "2", reposts: "1", likes: "9", views: "260", saveClick: true }],
      ["Geri", "Rink at night vs rink in the morning. Guess which one I prefer", { time: "4h", warn: true,
        photos: [{ desc: "A photo of the empty rink at night" }, { desc: "A photo of the same rink at 6am, full of children in helmets" }],
        likeClick: false, replies: "31", reposts: "145", likes: "1.2K", views: "22K", saveClick: true }]
    ]
  },
  {
    label: "Twitter/X: a one-to-one DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Shane", profile: "shane" }],
    chat: { type: "twdm", pov: "Ilya", title: "Shane Hollander", bar: "empty", nav: true, badge: "3" },
    msgs: [
      ["sys", "Thu 17 Sep at 22:14"],
      ["Shane", "saw your tweet"],
      ["Ilya", "it was meant to be funny"],
      ["Shane", "it wasn't"],
      ["Ilya", "it was a little bit funny"],
      ["Shane", "ok it was a little bit funny", { waReacts: "😏 1" }],
      ["Ilya", "I am always funny", { waReacts: "🙄 1" }],
      ["sys", "Today 09:02"],
      ["Shane", "", { photos: [{ url: MACK, alt: MACKALT }] }],
      ["Ilya", "", { photos: [{ desc: "A photo of Ilya pulling a face at the camera" }] }],
      ["Ilya", "you laughed. I heard you", { reply: 3 }],
      ["Ilya", "", { voice: "0:02", status: "Seen" }],
      ["typing", "", { by: "Shane" }]
    ]
  },
  {
    label: "Twitter/X: a group DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Hayden", colour: "4", initials: "HP" }, { name: "Shane", profile: "shane" },
      { name: "Scott", colour: "7", initials: "SH" }],
    chat: { type: "twdm", pov: "Ilya", group: true, title: "Rookie Dinner", gp: { colour: "3", showInitials: true, initials: "RD", pic: "", alt: "", land: false }, plainNames: true,
      bar: "typed", barText: "still not agreeing", cursor: true, nav: true, badge: "3" },
    msgs: [
      ["sys", "Today 18:55"],
      ["Hayden", "are we still going out?"],
      ["Hayden", "Jackie says I'm allowed"],
      ["Shane", "yes. Ilya is paying", { waReacts: "👍 😂 3" }],
      ["Ilya", "I did not agree to this", { reply: 3 }],
      ["Scott", "you did, actually. there are witnesses", { status: "Sent" }]
    ]
  },
  {
    label: "Instagram: a feed",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" },
      { name: "Scott", colour: "6", initials: "SH", ighandle: "scott.h" }, { name: "Hayden", colour: "4", initials: "HP", ighandle: "hayden.pike" }],
    chat: { type: "igfeed", pov: "Ilya", top: "new", myStory: true, stories: "Rose (close)\nShane\nScott" },
    msgs: [
      ["Rose", "made enough for the whole committee. nobody came. #galaprep", { time: "20 minutes ago", under: "Ottawa, Ontario",
        photos: [{ desc: "A photo of a very large lasagne, with one corner already missing" }], likes: "312", likeClick: false, cmCount: "2", comments: "Ilya: I am coming now" }],
      ["Shane", "the best night", { time: "2 hours ago", verified: true, collabs: [["Ilya"]], under: "Montreal, Quebec",
        photos: [{ desc: "Shane and Ilya on the ice after a game, arms round each other" }, { desc: "Rose pulling a face at the camera over a glass of wine" }],
        tags: [["Shane", "following"], ["Ilya", "none"], ["Rose", "following"], ["Hayden", "follow"]],
        likes: "2,431", cmCount: "84", reposts: "12", likesLine: "faces", faces: ["Rose", "Scott"], viewAll: true, comments: "Scott: I see you 👀" }],
      ["Scott", "opening day. thank you all for coming", { time: "2 hours ago", under: "New York, New York",
        photos: [{ desc: "A photo of a smoothie stand with a queue round the block" }], likes: "1,207", liked: true, saved: true, cmCount: "40" }],
      ["Hayden", "game day. the crew is ready, the coffee is not", { time: "1 hour ago", follow: "button", under: "Montreal, Quebec", shape: "sq",
        photos: [{ desc: "Four kids in matching Montreal jerseys, all pulling faces at the camera" }], likes: "3,482", cmCount: "156", more: true }]
    ]
  },
  {
    label: "Instagram: a one-to-one DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Shane", profile: "shane" }],
    chat: { type: "igdm", pov: "Ilya", sub: "Active now", tick: true, app: true, bar: "empty" },
    msgs: [
      ["Shane", "you replied to my story"],
      ["Ilya", "I did not"],
      ["Shane", "remember this one?", { shared: true, storyText: "Shared a story: \"6am skate. Again.\"" }],
      ["Shane", "this story. you replied with a heart"],
      ["Ilya", "ok maybe I did"],
      ["Shane", "", { hasPost: true, postAcc: "fakehockeynews", postIni: "FH", postCol: "3", postDesc: "A blurry photo of two hockey players hugging in a car park",
        postCap: "BREAKING: rivals seen 'sharing a moment' at 6am skate", waReacts: "💀", faces: ["Ilya"] }],
      ["Ilya", "they are so bad at this", { reply: 5, waReacts: "😂", faces: ["Shane"] }],
      ["Shane", "you were the one who hugged me", { reply: 6 }],
      ["Ilya", "", { photos: [{ desc: "Photo: a screenshot of the same post, with Ilya's comment: 'not me'" }], status: "Seen" }],
      ["typing", "", { by: "Shane" }]
    ]
  },
  {
    label: "Instagram: a group DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" },
      { name: "Hayden", colour: "4", initials: "HP", ighandle: "hayden.pike" }],
    chat: { type: "igdm", pov: "Ilya", group: true, title: "gala committee 🥂", sub: "2 active 2h ago", app: true, bar: "empty" },
    msgs: [
      ["sys", "Today 19:40"],
      ["Rose", "the lasagne is still here if anyone wants it", { waReacts: "😂", faces: ["Shane", "Hayden"] }],
      ["Rose", "and the garlic bread. I made too much"],
      ["Shane", "on my way"],
      ["Hayden", "save me some"],
      ["Rose", "bring a tupperware", { reply: 3 }],
      ["Rose", "", { hasPost: true, postAcc: "grandmaskitchen", postIni: "GK", postCol: "9", postDesc: "A tray of lasagne, fresh out of the oven",
        postMore: [{ desc: "The same lasagne, cut into squares" }, { desc: "One square on a plate, with a fork" }], postCap: "Sunday lasagne, step by step" }],
      ["Shane", "", { link: { url: "https://fakehockeynews.com/captain-mack", title: "Captain Mack: all the reasons he deserves the C | Fake Hockey News",
        imgdesc: "An empty ice rink under bright lights" } }],
      ["Ilya", "I already ate half of it", { status: "Seen by 3", waReacts: "💀❤️", waCount: "3" }],
      ["typing", "", { by: "Rose" }]
    ]
  },
  {
    label: "Discord: a server channel",
    cast: [{ name: "haydenpike", colour: "4", initials: "HP", dctag: "❤️ PUCK" }, { name: "jackiepike", colour: "8", pic: "https://images.squidge.org/images/2026/11/16/Goal.png", alt: "Profile picture of jackiepike, a hockey goal" },
      { name: "RideBot", colour: "7", showInitials: false }, { name: "Ilya", profile: "ilya" }, { name: "Luca", profile: "luca" }, { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" }],
    chat: { type: "dc", title: "thanksgiving-rides", sub: "who's driving who to the cottage", dcEmojis: "pleading " + PLEADING, typers: ["Luca", "haydenpike"] },
    msgs: [
      ["haydenpike", "ok who's driving up to the cottage on saturday", { time: "10/05/2026" }],
      ["haydenpike", "I've got the minivan, so I can take **four**.", { time: "10/05/2026" }],
      ["haydenpike", "Jackie says I can only take *three*, because of the car seats."],
      ["haydenpike", "fine. three", { time: "10/05/2026", edited: true, editedFrom: "fine. three. the car seats can go on the roof" }],
      ["sys", "October 6, 2026"],
      ["dcjoin", "Welcome, jackiepike. We hope you brought pie.", { by: "jackiepike", time: "Yesterday at 8:02 AM" }],
      ["RideBot", "🚗 Ride sign-ups are open! Drivers, react with 🚗. Need a seat? React with 🙋.", { time: "Yesterday at 8:03 AM", bot: true, dcReacts: [{ emoji: "🚗", count: "3", me: true }, { emoji: "🙋", count: "5" }] }],
      ["Ilya", "I will drive. is only two hours if you drive like me", { time: "Yesterday at 9:40 AM", reply: 2, dcReacts: [{ emoji: "🚗", count: "3", me: true }, { emoji: "😬", count: "6" }, { emoji: "🙏", count: "2" }] }],
      ["haydenpike", "also I got Shane a present. it's ||a secret, shane||", { time: "Yesterday at 9:41 AM" }],
      ["Rose", "it's four hours, ilya", { time: "Yesterday at 9:41 AM", reply: 7, dcReplyMe: true }],
      ["Luca", "the cats are coming. this is how they feel about car rides", { time: "Yesterday at 9:42 AM", photos: [{ url: CAT2, alt: ALT2, spoiler: true }] }],
      ["haydenpike", "hey <@lucaaa> the cats ride with you. directions are in <#cottage-info>", { time: "Yesterday at 11:15 PM" }],
      ["Ilya", "<@shanehollander> tell Hayden I am excellent driver 🏎️", { time: "Yesterday at 11:20 PM" }],
      ["haydenpike", "<@&drivers> we leave from mine at 9, don't be late", { time: "Yesterday at 11:21 PM" }],
      ["haydenpike", "and no racing", { time: "Yesterday at 11:34 PM" }],
      ["haydenpike", "<@!irozanov> that means you"],
      ["dcnew", "October 7, 2026"],
      ["Luca", "packing is going well", { time: "Today at 9:02 AM", photos: [{ url: CAT4, alt: "Black and white cat sitting in an opened red suitcase, on a red patterned rug" }] }],
      ["Luca", "she's practising her wave for the car window", { time: "Today at 9:03 AM", dcVideo: true,
        photos: [{ url: CAT3, alt: "Video: a black and white cat holding out a paw daintily, on a beige and green cat tree", land: true }] }],
      ["Rose", "made us a playlist for the drive <<https://youtube.com/playlist?list=cottage>>", { time: "Today at 9:10 AM",
        link: { siteCls: "youtube", site: "YouTube", author: "Rose Landry", title: "Songs to Survive Ilya's Driving" } }],
      ["haydenpike", "this is going to be us on saturday <<https://tiktok.com/@hockeyroadtrips>>", { time: "Today at 9:11 AM",
        link: { title: "Hockey Road Trips (<<@hockeyroadtrips>>)", caption: "rookies vs the team minivan 🚐 #nhl #roadtrip #thanksgiving", img: HOCKEYBLUR,
          alt: "Video: a blurred photo of a hockey game", dcVideo: true, bottom: "🎵 TikTok • a month ago • <<Link>>" } }],
      ["haydenpike", "Yuna's rules for saturday:", { time: "Today at 9:12 AM",
        dcQuoteText: "Be at the cottage by 4pm.\nNo hockey talk at the dinner table. I mean it, Shane.", dcAfter: "she means it" }],
      ["haydenpike", "`47 Lakeshore Road, gate code 2468`"],
      ["Ilya", "", { time: "Today at 9:13 AM", voice: "0:15", voiceHeard: "half" }],
      ["Ilya", "is me singing to Rose's playlist. you are welcome"],
      ["haydenpike", "Reminder for Saturday:", { time: "Today at 9:14 AM", fwd: true, fwdFrom: "🏒 Metros Families • 06:33",
        dcQuoteText: "Parking is on the lawn.\nNOT in my flower beds.", dcAfter: "See you all soon! 🦃", dcReacts: [{ emoji: "😂", count: "3", me: true }] }],
      ["Rose", "🦃", { time: "Today at 9:14 AM", jumbo: true }],
      ["Shane", "I'm driving myself. nobody is getting in a car with <@!irozanov>", { time: "Today at 9:15 AM" }],
      ["Ilya", ":pleading:", { time: "Today at 9:15 AM" }],
      ["jackiepike", "I made three pies. who has room in their car", { time: "Today at 9:16 AM" }]
    ]
  },
  {
    label: "Discord: a DM",
    cast: [{ name: "haydenpike", colour: "4", initials: "HP", dctag: "❤️ PUCK" }, { name: "Ilya", profile: "ilya" }],
    chat: { type: "dc", chan: "dm", dcStatus: "idle", dcEmojis: "rainbowcheer https://images.squidge.org/images/2026/12/01/RainbowCheer.gif Rainbow Cheer", dcBack: true, dcBadge: "12", dcHeadBtns: true, dcFootBtns: true, title: "irozanov", pov: "haydenpike", dmWith: "Ilya",
      dcStart: true, startServers: "2 Mutual Servers",
      startFaceList: [{ pic: PUCKPRIDE, alt: "Server picture: rainbow crossed hockey sticks" }, { pic: PUCK, alt: "Server picture: a hockey puck" }],
      startBtnList: [{ text: "Add Friend", colour: "blue" }, { text: "Block", colour: "" }, { text: "Report Spam", colour: "red" }] },
    msgs: [
      ["sys", "October 5, 2026"],
      ["haydenpike", "ok I need your help and you can't tell Shane", { time: "Today at 2:14 PM" }],
      ["Ilya", "I am very good at secrets", { time: "Today at 2:15 PM" }],
      ["haydenpike", "does he already have a Vitamix", { time: "Today at 2:15 PM" }],
      ["haydenpike", "the smoothie maker. the really expensive one"],
      ["Ilya", "no. he has NutriBullet. is small and very loud", { time: "Today at 2:17 PM" }],
      ["Ilya", "", { voice: "0:07", voiceLen: "short", voiceHeard: "played" }],
      ["Ilya", "this is it at 6am. every day."],
      ["haydenpike", "this one? <<https://vitamix.com/ascent>>", { time: "Today at 2:18 PM", link: { site: "Vitamix", title: "Ascent Series Smart Blender" } }],
      ["Ilya", "yes. he will cry. then he will make smoothie for every person at dinner", { time: "Today at 2:19 PM", reply: 8, dcReacts: [{ emoji: "😂", count: "1", me: true }] }],
      ["haydenpike", ":rainbowcheer:", { time: "Today at 2:19 PM" }],
      ["haydenpike", "ok ordered. it's getting delivered to yours", { time: "Today at 2:20 PM", edited: true, editedFrom: "ok ordered. it was $700, never tell Jackie" }],
      ["Ilya", "I will hide it in ||my hockey bag||. he never looks in there", { time: "Today at 2:21 PM" }],
      ["dccall", "Call Ended", { callLen: "12 minutes – 05/10/2026 14:34", callFaces: ["haydenpike", "Ilya"] }]
    ]
  },
  {
    label: "Discord: a group DM",
    cast: [{ name: "haydenpike", colour: "4", initials: "HP", dctag: "❤️ PUCK" }, { name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }],
    chat: { type: "dc", chan: "group", title: "Ilya's Car of Doom", groupPics: ["Rose", "haydenpike"], online: "1 Online", dcBack: true, dcBadge: "4",
      dcHeadBtns: true, headSet: "phone search", dcCall: "in", dcFootBtns: true, dcStart: true, pov: "Ilya", callBar: true,
      profDot: "online", profText: "🚗 driving everyone to thanksgiving", callWith: "haydenpike" },
    msgs: [
      ["dcjoin", "irozanov added haydenpike to the group.", { by: "haydenpike", plainB: true, time: "06/10/2026 10:02" }],
      ["dccall", "Call Ended", { callLen: "20 minutes – 06/10/2026 10:31", callFaces: ["Ilya", "Rose"] }],
      ["dcrenamed", "PoseyRosey changed the group name: **Ilya's Car of Doom**. <<Edit group>>", { time: "06/10/2026 10:34" }],
      ["Rose", "it's a term of endearment", { time: "06/10/2026 10:34" }],
      ["Ilya", "I do not endear. I drive", { time: "06/10/2026 10:35" }],
      ["dccall", "Ongoing Call", { ongoing: true, callLen: "00:07:48", callFaces: ["Ilya", "Rose"] }],
      ["haydenpike", "why are you two on a call. you're in the same car", { time: "06/10/2026 10:43" }],
      ["Ilya", "Rose is in back seat. she is navigator. I cannot hear her over music", { time: "06/10/2026 10:44" }]
    ]
  },
  {
    // Part 7 of Ilya's Big Gay Bromance: lots of WhatsApp chats on Ilya's phone and a tweet, with the story text left out
    label: "Many Chats, different types",
    // the fic's own profiles: they go in the profile CSS box, as if pasted in
    pasted: "/* PROFILE: Scott Hunter */\n#workskin .pfp.pfp-scott { background-image: url(https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png); }\n#workskin .wa .who.pfp-scott, #workskin .dc .who.pfp-scott { color: #8e5cc7; }\n#workskin .name.pfp-scott::before { content: \"Scott Hunter\"; }\n#workskin .pov-ilya .name.pfp-scott::before { content: \"Old Man Scott\"; }\n#workskin .handle.pfp-scott::after { content: \"HunterScott\"; }\n\n/* PROFILE: Ryan Price */\n#workskin .pfp.pfp-ryan { background-image: url(https://images.squidge.org/images/2026/11/20/ryan-price-pfp-1.jpg); }\n#workskin .wa .who.pfp-ryan, #workskin .dc .who.pfp-ryan { color: #1f9e5a; }\n#workskin .name.pfp-ryan::before { content: \"Ryan Price\"; }\n#workskin .pov-ilya .name.pfp-ryan::before { content: \"Hockey Bear\"; }\n#workskin .handle.pfp-ryan::after { content: \"PRyan\"; }\n/* the picture Ilya gives him when he saves him as Hockey Bear */\n#workskin .pov-ilya .pfp.pfp-ryan { background-image: url(https://images.squidge.org/images/2026/11/20/BearPrideHeart.png); }\n\n/* Shane (the Megaskin's own profile): a different picture on WhatsApp in this series */\n#workskin .wa .pfp.pfp-shane { background-image: url(https://images.squidge.org/images/2026/11/16/HockeyBlur.png); }\n\n/* GROUP: the gay hockey players' group chat (\"Canada is most gay\" / \"Canada has best gays\").\n   Use <span class=\"pfp pfp-gc-canada\"></span> in the group's header picture. */\n#workskin .name.pfp-gc-canada::before { content: \"Canada is most gay\"; }\n#workskin .pfp.pfp-gc-canada { background-image: url(https://images.squidge.org/images/2026/11/20/canadahockey.jpg); }",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Shane", profile: "shane" }, { name: "Scott", profile: "scott" },
      { name: "Ryan", profile: "ryan" }, { name: "Canada group", profile: "gc-canada" }],
    chats: [
      {
        chat: { type: "wa", pov: "Ilya", group: true, header: "bar", title: "Canada is most gay", sub: "Hockey Bear, Old Man Scott, You", gpFrom: "Canada group", bar: "empty" },
        msgs: [
          ["Scott", "Hey Ilya, you mind if I add someone to the chat?"],
          ["Ilya", "you found another gay hockey player?", { tick: "" }],
          ["Scott", "I’m just… I’m hearing things out of a particular locker room that makes me think some things."],
          ["Scott", "You don’t happen to know something you’re not telling me?"],
          ["Ilya", "I know many things you don’t. how to score goals. how to use twitter. list is very long.", { tick: "" }],
          ["Scott", "I don’t know why I keep expecting you to be serious."]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", header: "bar", sub: "", bar: "none" },
        msgs: [
          ["Scott", "Heads up, because I know you’re close with Hollander and you might want to bring it up to him."],
          ["Scott", "The AHL guy they brought in to cover Mitty’s injury time reached out and, uh"],
          ["Scott", "The locker room is bad man. He didn’t say much, but there’s an out player on the team and the vibes are rancid."]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", header: "bar", sub: "", bar: "empty" },
        msgs: [
          ["Ilya", "I think Scott has heard about your coming out.", { tick: "" }],
          ["Ilya", "I also think he has heard that your team sucks.", { tick: "" }],
          ["Ilya", "What do you want me to do?", { tick: "" }],
          ["Shane", "I’m so tired I don’t know."],
          ["Ilya", "are you home?", { tick: "" }],
          ["Shane", "Nearly."],
          ["Ilya", "Tell me when you’re home [[любимый|my love]]", { tick: "" }]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", header: "bar", sub: "", bar: "none" },
        msgs: [
          ["Ilya", "I have spoken to Hollander. I think he will reach out to talk to you soon. Be nice.", { tick: "" }],
          ["Scott", "I’m always nice, Roz. But I’m not gonna be nice if he’s just letting the room bully one of his teammates."],
          ["Ilya", "okay", { tick: "" }]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", header: "bar", sub: "", bar: "none" },
        msgs: [
          ["Scott", "Hey Ilya, call me when you get a minute."]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", group: true, header: "bar", title: "Canada is most gay", sub: "Hockey Bear, Old Man Scott, You", gpFrom: "Canada group", bar: "none" },
        msgs: [
          ["Ryan", "I’m going to Harvey’s funeral. We weren’t close, but I have to."]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", group: true, header: "none", bar: "none" },
        msgs: [
          ["Ryan", "Are you?"]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", group: true, header: "none", bar: "none" },
        msgs: [
          ["Ilya", "See you there", { tick: "" }],
          ["Scott", "See you there"]
        ]
      },
      {
        chat: { type: "twone", scroll: "no-scroll" },
        msgs: [
          ["Scott", "Coming out is not the end of the story.\n\nI am grateful every day to my team, who have treated me with kindness and support. Leading them to a Stanley cup probably helped, but they have been nothing but supportive of me since our win, and my public coming out.\n\nUnfortunately, there are many players across this sport who do not receive that support. From their family, their friends, their team, their coaching staff, and their agents. There are dozens of people required to support a player at every level, and they must all be pulling you, the player, in the same direction.\n\nI’ve been in those locker rooms. I’ve sat down with those coaches. The ones that don’t even realise what they’re saying when they talk down about men who might love other men. And the ones who do, who use that word as a serious insult across the ice.\n\nSo I call upon every player on every team to stand against this. Because being like this can only ever make your game worse. It keeps good players from reaching the top of their game. It stops talented kids from attending their camps. It makes teammates unable to trust each other on the ice.\n\nSo I call on every team, to pledge an end to this kind of locker room talk. I call on every captain to stop it on your ice. From my fellow MLH captains to the peewee coaches. We can help each other to play better hockey, and to be better friends.\n\nThere are teams out there — at all levels of play — that may not have supported me. That might have made the last year hell. I know there are parts of the MLH that still don’t like what I am, and what I stand for.\n\nThank you to the teams that have reached out and already pledged. You are making the sport better for everyone.\n\nWe, the players, are the face of this organisation.\n\nWe can change the game for everyone if we want.\n\n@NYAdmirals @OttawaCentaurs @BostonBears @BuffaloBroads @PhoenixCoyotes @LAQueens @HoustonDrillers @MNNomads @BrooklynScouts", { verified: true, time: "2m", replies: "1.2K", reposts: "8.4K", likes: "41K", views: "2.1M", saveClick: true }]
        ]
      },
      {
        chat: { type: "wa", pov: "Ilya", group: true, header: "bar", title: "Canada is most gay", sub: "Hockey Bear, Old Man Scott, You", gpFrom: "Canada group", bar: "none" },
        msgs: [
          ["Scott", "Thanks for the captains you sent my way."],
          ["Scott", "Sorry we couldn’t get Toronto on the list"],
          ["Ryan", "Honestly I’m not surprised. But it wont matter for long."]
        ]
      }

    ]
  }
];
})();
