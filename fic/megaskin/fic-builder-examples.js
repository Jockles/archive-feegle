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
//          Discord channels ("dc") can set chan ("hashtag", "locked" or "none"); Discord DMs ("dcdm") can set chan ("dm" for their picture,
//          "at-symbol" for an @, "group", "group-none" or "dm-none"). Both can set dmWith (a cast name), title, sub (the channel's description), nameColour, dcEmojis (server emoji you reuse, one per line: ":name: link", or "name link" for alt text without colons, or "name link alt text"; type :name: in a message or reaction), dcBack and dcBadge (a back arrow and its count), dcHeadBtns and dcFootBtns
//          (the buttons in the header and by the message box), dcStatus ("online", "idle" or "dnd"), dcStart with
//          startHandle, startServers, startFaces (emojis; or startFaceList, { emoji } or { pic, alt } each) and startBtnList ({ text, colour: "", "blue" or "red" }; or startBtns, typed with commas) (the start of a DM) and typers (cast names). Their messages take time (a new name line), bot, reply, dcQuote, photos (with spoiler),
//          link (siteCls: "youtube", "tumblr", "ao3" or "twitter" for the colour down the side; site, author, title, desc, img, alt; for a video, thumb, caption, dcVideo and bottom), dcVideo (the picture is a video's), dcQuoteText (a longer quote, one paragraph per line) and dcAfter (words after it), voice (a voice message's length, with voiceLen "short" or "long" and voiceHeard "half" or "played"), fwd and fwdFrom (a forwarded message, and the line at its bottom), edited (with editedFrom, what it said before), jumbo (a big emoji) and dcReacts ({ emoji, count, me }). "dcnew" is a NEW line (its text is
//          an optional date), and "dcjoin" is someone joining (by: who joined; the text is the line, with their name in it). "dcrenamed" is a group's name changing (the text is the line, with **the new name**; time).
//          A group DM has chan "group", groupPics (one or two cast names), online, headSet ("phone search" and so on), and with dcStart,
//          startText and startOpts ({ icon: "members" or "link", text, bottom }). "dccall" is a call (the text is its title;
//          callLen, missed, and callFaces: cast names).
(function () {
var CAT1 = "https://images.squidge.org/images/2026/12/05/Cat1.jpg";
var CAT2 = "https://images.squidge.org/images/2026/12/05/Cat2.jpg";
var CAT3 = "https://images.squidge.org/images/2026/12/05/Cat3.jpg";
var CAT4 = "https://images.squidge.org/images/2026/12/05/Cat4.jpg";
var PUCK = "https://images.squidge.org/images/2026/12/05/Puck.png";
var PUCKPRIDE = "https://images.squidge.org/images/2026/12/05/GayCrosedHockeySticks.png";
var PLEADING = "https://images.squidge.org/images/2026/12/05/pleading-discord.png";
var HOCKEYBLUR = "https://images.squidge.org/images/2026/12/05/HockeyBlur.png";
var ALT1 = "Black and white cat staring through a gap between a screen and a desk, with blurred cables hanging down around and blue sky behind";
var ALT2 = "Black and white cat screaming at the camera, on a red patterned rug";
var ALT3 = "Black and white cat holding out a paw daintily, on a beige and green cat tree. The cat looks to be stepping into the frame from the left";
var MACK = "https://images.squidge.org/images/2026/12/05/captainmack.jpg";
var MACKALT = "Macklin Celebrini at the IHF Worlds, dressed in his red jersey and black helmet. He's surrounded by sparkles, a red vignette, and hearts containing the Canadian flag";
var ROSEPIC = "https://images.squidge.org/images/2026/12/05/Roseclose.jpg";
var SCOTTPIC = "https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png";
var LILYPIC = "https://images.squidge.org/images/2026/12/07/waterlily.jpg";
var LAVPIC = "https://images.squidge.org/images/2026/12/07/lilac.jpg";
var ALT4 = "Black and white cat sitting in an opened red suitcase, carry on size, on the floor behind a white door, and on a red patterned rug";

window.FB_EXAMPLES = [
  {
    label: "iMessage: a one-to-one chat",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Ilya", profile: "ilya" }],
    chat: { povCls: false, type: "imsg", pov: "Shane", title: "Ilya", sub: "iMessage", headPic: true, bar: "empty" },
    msgs: [
      ["sys", "Today 11:48 PM"],
      ["Ilya", "", { call: "voice", missed: true, callLen: "11:48 PM", callBack: true }],
      ["Ilya", "are you awake"],
      ["Shane", "no"],
      ["Ilya", "liar", { reacts: [["Shane", "😂"]] }],
      ["Shane", "ok yes. go to sleep, you have a game tomorrow", { reacts: [["Ilya", "👎"]] }],
      ["Ilya", "cannot sleep. hotel is too quiet. but there is a cat"],
      ["Ilya", "", { photos: [{ url: CAT4, alt: "A cat curled up inside an open suitcase" }, { url: CAT3, alt: "The same cat on a cat tree, holding out a paw", land: true }] }],
      ["Ilya", "", { photos: [{ desc: "A blurry photo of the same cat, now asleep on Ilya's hotel bed" }] }],
      ["Ilya", "", { vidMode: "still", photos: [{ desc: "Video: the cat wakes up and chases Ilya's phone charger across the hotel carpet" }] }],
      ["Shane", "", { link: { url: "nhl.com", title: "How to sleep the night before a game", img: HOCKEYBLUR, alt: "A blurred photo of a hockey game" } }],
      ["Ilya", "you go to sleep. I am busy with cat", { reply: 5 }],
      ["Ilya", "", { voice: "0:14" }],
      ["Shane", "call me?", { status: "Read 11:52 PM" }],
      ["typing", "", { by: "Ilya" }]
    ]
  },
  {
    label: "iMessage: a group chat",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Hayden" }, { name: "Scott", pic: SCOTTPIC, alt: "Profile picture of Scott Hunter" }, { name: "Max" }, { name: "Ryan" }, { name: "Wyatt" }, { name: "Ilya" }],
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
      ["Ryan", "", { call: "voice", missed: true, callLen: "6:42 AM", callBack: true }],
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
      ["Lily", "", { time: "14:08", voice: "0:47" }],
      ["Lily", "", { time: "14:09", vidMode: "still", photos: [{ url: CAT3, alt: "Video: a black and white cat holding out a paw daintily, on a beige and green cat tree" }] }],
      ["Lily", "", { time: "14:12", link: { url: "https://fakehockeynews.com", title: "Captain Mack", desc: "All the reasons Mack deserves the C",
        img: "https://images.squidge.org/images/2026/12/05/captainmack.jpg",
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
      { name: "Rose", colour: "1", num: "+353 85 123 4567", land: true, pic: "https://images.squidge.org/images/2026/12/05/Roseclose.jpg",
        alt: "Profile picture of Rose, a close-up photo of a rose" }, // not saved on Ilya's phone
      { name: "Hayden", profile: "hayden" },
      { name: "Jane", colour: "3", pic: LAVPIC, land: true,
        alt: "Profile picture of Jane, a sprig of lilac" }, // Shane, saved as Jane on Ilya's phone
      { name: "Jackie Pike", colour: "9", initials: "JP" } // only in the chat as a shared contact
    ],
    chat: { povCls: false, type: "wa", pov: "Ilya", group: true, header: "bar", title: "dinner", sub: "Rose, Jane, Hayden, You", bar: "empty" },
    msgs: [
      ["sys", "TODAY"],
      ["sys", "Rose changed this group's icon"],
      ["Rose", "DINNER PARTY. my place, saturday at 7 🥂", { time: "09:12" }],
      ["Rose", "I'm doing the lamb!!! everyone has to come", { time: "09:12", waReacts: "🎉", waCount: "2" }],
      ["Hayden", "should I bring the kids?", { time: "09:13" }],
      ["Hayden", "", { time: "09:13", call: "voice", missed: true }],
      ["Ilya", "yes. they are better company than you", { time: "09:14", reply: 4, waReacts: "❤️ 😂", waCount: "3" }],
      ["Jane", "be nice", { time: "09:15", reply: 6 }],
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
    label: "Grindr: a chat",
    cast: [{ name: "Ilya", colour: "8" }, { name: "Luca", colour: "6" }],
    chat: { type: "gr", pov: "Ilya", sub: "282 feet away", online: true, bar: "typed", barText: "by the bar. green shirt" },
    msgs: [["sys", "Thu, Dec 4"],
      ["Ilya", "You are in the caf\u00e9 by the rink?"],
      ["Ilya", "I can see the back of your head", { time: "9:41PM" }],
      ["Luca", "lol are you watching me right now", { time: "9:42PM", grLike: true }],
      ["Ilya", "Yes. You have mustard on your sleeve", { time: "9:43PM", reply: 3 }],
      ["grtap", "Luca tapped you"],
      ["Ilya", "", { photos: [{ desc: "A selfie: one raised eyebrow and a coffee cup" }], grOnce: true, time: "9:44PM" }],
      ["Ilya", "", { photos: [{ desc: "Location: the caf\u00e9 by the rink, Saint-Laurent" }], grMap: true }],
      ["Ilya", "Come say hi properly", { time: "9:45PM" }]]
  },
  {
    label: "Grindr: a profile",
    cast: [{ name: "Luca", colour: "6" }],
    chat: { type: "grprof", from: "Luca", grAge: "27", grTag: "For You 23:59", grImg: "https://images.squidge.org/images/2026/12/15/LucaGrindr.jpg", grAlt: "Luca Haas, shirtless, by the sea",
      grPics: [{ grImg: "https://images.squidge.org/images/2026/12/16/LucaGrindr2.png", grAlt: "Luca Haas, shirtless, gym mirror selfie" },
        { grImg: "https://images.squidge.org/images/2026/12/05/Cat3.jpg", grAlt: "Luca's third photo: a black and white cat holding out a paw on a cat tree", grLand: true }],
      grPills: [{ icon: "flame", text: "Tapped you 1min ago" }, { icon: "eye", text: "Viewed you 10min ago" }], grOnline: "Online Now", sub: "282 feet away", grLines: "Hockey fan \u00b7 5'11\" | 170 lb | Toned" },
    msgs: []
  },
  {
    label: "Grindr: people nearby",
    cast: [{ name: "Ilya Rozanov", colour: "8" }],
    chat: { type: "grgrid", pov: "Ilya Rozanov", grViews: "12", grRowSub: "Refreshes in 23:59" },
    msgs: [["", "", { grName: "Matt", grImg: "https://images.squidge.org/images/2026/12/16/grindr1.png", grAlt: "Shirtless, cross necklace, in a field", grRow: "foryou" }],
      ["", "", { grName: "Kai", grImg: "https://images.squidge.org/images/2026/12/16/grindr6.png", grAlt: "Shirtless on a beach with a paddleboard", grOnline: true, grRow: "foryou" }],
      ["", "", { grName: "Leo", grImg: "https://images.squidge.org/images/2026/12/16/grindr7.png", grAlt: "Shirtless, dog-tag necklace", grRow: "foryou" }],
      ["", "", { grName: "Luca", grImg: "https://images.squidge.org/images/2026/12/15/LucaGrindr.jpg", grAlt: "Luca Haas, shirtless, by the sea", grOnline: true, grFav: true }],
      ["", "", { grName: "Marco", grImg: "https://images.squidge.org/images/2026/12/16/grindr4.png", grAlt: "Shirtless gym body, dark background", grOnline: true }],
      ["", "", { grName: "Jayson", grImg: "https://images.squidge.org/images/2026/12/16/grindr5.png", grAlt: "Shirtless in a cap, holding a drink", grOnline: true }],
      ["", "", { grName: "Julio", grImg: "https://images.squidge.org/images/2026/12/16/grindr3.png", grAlt: "Shirtless with a beard, towel round his waist", grNew: true, grCount: "3" }],
      ["", "", { grName: "DJ", grImg: "https://images.squidge.org/images/2026/12/16/grindr2.png", grAlt: "Smiling, checked shirt, black and white", grOnline: true }],
      ["", "", { grName: "Sam", grImg: "https://images.squidge.org/images/2026/12/16/grindr1.png", grAlt: "Shirtless, cross necklace, in a field" }]]
  },
  {
    label: "Twitter/X: a timeline of tweets",
    cast: [
      { name: "Ilya", profile: "ilya" },
      { name: "Hockey Fan", handle: "hockeyfan", pic: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", alt: "Profile picture of hockeyfan, a blurred photo of a hockey game" },
      { name: "Scott Hunter", handle: "SHunter", pic: SCOTTPIC, alt: "Profile picture of Scott Hunter" },
      { name: "Yuna", profile: "yuna" },
      { name: "Shane Hollander is my babygirl", handle: "SharksSwim", pic: "https://images.squidge.org/images/2026/12/05/Goalie.png", alt: "Profile picture of SharksSwim, a hockey goalie" },
      { name: "Pace Off", handle: "Pace_Off_Puckers", pic: "https://images.squidge.org/images/2026/12/05/Goal.png", alt: "Profile picture of Pace_Off_Puckers, a hockey goal" },
      { name: "Geri", handle: "Geronimum", colour: "2", showInitials: false },
      { name: "hayley", handle: "hockeyhayley", colour: "2" },
      { name: "Montreal Sports Desk", handle: "MTLSportsDesk", colour: "4", initials: "MS" }
    ],
    chat: { type: "twfeed", app: "app", pov: "Ilya", povCls: true, tabs: "Metros Fans\nHockey Twitter" },
    msgs: [
      ["Hockey Fan", "Can't believe that overtime goal.", { time: "2h", hasVideo: true, vidMode: "still", vPic: "https://images.squidge.org/images/2026/12/05/Goal.png", vAlt: "Video: the overtime goal, filmed off the TV", replies: "1", reposts: "3", likes: "13", views: "351", saveClick: true }],
      ["Scott Hunter", "no comment. #NoComment", { time: "5m", verified: true, qName: "Reporter", qHandle: "sportsdesk", qText: "Sources say the trade is happening.",
        note: "Readers added context: the trade has not been confirmed.", replies: "77", reposts: "912", likes: "8,204", views: "222K", saveClick: true }],
      ["Yuna", "Cat sitting again.", { time: "2h", label: "Only people in @MetrosMomager's Twitter Circle can see this Tweet.", likeClick: false,
        photos: [{ url: CAT1, alt: ALT1, land: true }, { url: CAT2, alt: ALT2 }, { url: CAT3, alt: ALT3, land: true }, { url: CAT4, alt: ALT4 }],
        replies: "3", noRepost: true, likes: "41", views: "512", saveClick: true }],
      ["Shane Hollander is my babygirl", "My Captain.", { time: "2h", photos: [{ url: MACK, alt: MACKALT }], locked: true, nameSpan: true, likeClick: false, replies: "12", likes: "230", views: "3.1K", saveClick: true }],
      ["Pace Off", "Last Metros game of the regular season and @SHollanderHockeyPlayer looks miserable.", { time: "3h", photos: [{ desc: "Shane Hollander looking tired at a press conference" }],
        likeClick: false, replies: "88", reposts: "402", likes: "2.4K", views: "61K", saveClick: true }],
      ["Montreal Sports Desk", "Metros captain Shane Hollander skips media day for the second year running.", { time: "3h",
        photos: [{ desc: "An empty chair behind a table of microphones, with a Metros name card" }],
        link: { url: "mtlsportsdesk.com/metros-media-day", showUrl: true, title: "Hollander a no-show at media day, again", img: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", alt: "A blurred photo of a hockey game" },
        likeClick: false, replies: "240", reposts: "96", likes: "517", views: "48K", saveClick: true }],
      ["Hockey Fan", "Ilya Rozanov you will always be famous to me", { time: "1h", vUrl: "https://player.vimeo.com/video/1169167060?badge=0&autopause=0&player_id=0&app_id=58479",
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
    label: "Twitter/X: a one-to-one DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Shane", profile: "shane" }],
    chat: { type: "twdm", pov: "Ilya", title: "Shane Hollander", bar: "empty", nav: true, badge: "3" },
    msgs: [
      ["sys", "Thu 17 Sep at 22:14"],
      ["Shane", "saw your tweet"],
      ["Ilya", "it was meant to be funny"],
      ["Shane", "it wasn't"],
      ["Ilya", "it was a little bit funny", { edited: true, editedFrom: "it was the funniest thing I have ever tweeted" }],
      ["Shane", "ok it was a little bit funny", { waReacts: "😏 1" }],
      ["Ilya", "I am always funny", { waReacts: "🙄 1" }],
      ["sys", "Today 09:02"],
      ["Shane", "", { photos: [{ url: MACK, alt: MACKALT }] }],
      ["Ilya", "", { photos: [{ desc: "A photo of Ilya pulling a face at the camera" }, { desc: "Another photo of Ilya pulling an even worse face" }] }],
      ["Shane", "", { vidMode: "still", photos: [{ url: "https://images.squidge.org/images/2026/12/05/Goal.png", alt: "Video: the goal Ilya was tweeting about, filmed off the TV" }] }],
      ["Shane", "read this before you tweet again <<nhl.com/news/rivalry-week>>", { link: { url: "nhl.com", title: "Rivalry week: the five games to watch", img: HOCKEYBLUR, alt: "A blurred photo of a hockey game" } }],
      ["Ilya", "you laughed. I heard you", { reply: 3 }],
      ["Ilya", "", { voice: "0:02", status: "Seen" }],
      ["typing", "", { by: "Shane" }]
    ]
  },
  {
    label: "Twitter/X: a group DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Hayden", profile: "hayden" }, { name: "Shane", profile: "shane" },
      { name: "Scott", pic: SCOTTPIC, alt: "Profile picture of Scott Hunter" }],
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
    label: "Classic Twitter: a 2012-15 timeline",
    cast: [{ name: "Stan", profile: "stan" }, { name: "Zim", colour: "10", initials: "JZ", handle: "ZimBits" }, { name: "Luca", profile: "luca" }, { name: "Rose", profile: "rose" }],
    chat: { type: "twfeed", era: "tw2012", pov: "Stan", twcNav: true, twcBird: true },
    msgs: [
      ["Stan", "Shane Hollander on the ice in practice today. The rookie looks fast #hockey", { time: "33m" }],
      ["Zim", "Rookie camp is officially open and someone has already lost a skate. Not a pair. One skate", { verified: true, time: "1h", label: "Retweeted by Holster" }],
      ["Luca", "my cat has learnt to open the fridge. send help <<twitpic.com/c4tfr1dg3>>", { time: "2h" }],
      ["Rose", "Table read done. Coffee count: four. Scenes I cried in: also four", { time: "3h" }]
    ]
  },
  {
    label: "Classic Twitter: a 2012-15 tweet and its replies",
    cast: [{ name: "Stan", profile: "stan" }, { name: "Ilya", profile: "ilya" }, { name: "Zim", colour: "10", initials: "JZ", handle: "ZimBits" }],
    chat: { type: "twthread", era: "tw2012", pov: "Stan", bar: "empty", barText: "Reply to Ilya Rozanov", twcNav: true },
    msgs: [
      ["Stan", "Shane Hollander on the ice in practice today. The rookie looks fast #hockey", { time: "33m" }],
      ["Ilya", "@PuckStan he is not that fast. I have seen faster. I am faster", { big: true, date: "8/2/13, 2:26 PM", reposts: "11", likes: "17" }],
      ["Zim", "@irozanov @PuckStan said the man who fell over at the blue line yesterday", { verified: true, time: "16m" }],
      ["Stan", "@irozanov sure mate", { time: "9m" }]
    ]
  },
  {
    label: "Classic Twitter: a 2016-19 timeline",
    cast: [{ name: "Shane", profile: "shane" }, { name: "Zim", colour: "10", initials: "JZ", handle: "ZimBits" }, { name: "Holster", profile: "holster" }, { name: "Rose", profile: "rose" }, { name: "Stan", profile: "stan" },
      { name: "Montreal Sports Desk", handle: "MTLSportsDesk", colour: "4", initials: "MS" }],
    chat: { type: "twfeed", era: "tw2016", pov: "Shane", badge: "3", twcNav: true },
    msgs: [
      ["Zim", "Rookie camp is officially open and someone has already lost a skate. Not a pair. One skate. #preseason", { verified: true, time: "3h", label: "Shane Hollander Retweeted",
        hasPics: true, photos: [{ url: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", alt: "A blurry photo of rookie camp on the ice" },
          { url: "https://images.squidge.org/images/2026/12/05/Goalie.png", alt: "A goalie in full kit at rookie camp" }, { desc: "One skate, on its own, on an empty bench" }], replies: "14", reposts: "52", likes: "310" }],
      ["Montreal Sports Desk", "Rookie Shane Hollander skips his first media day.", { time: "2h",
        hasPics: true, photos: [{ desc: "An empty chair behind a table of microphones, with a Metros name card" }],
        link: { url: "mtlsportsdesk.com/hollander-media-day", showUrl: true, title: "Hollander a no-show at his first media day", img: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", alt: "A blurred photo of a hockey game" },
        likeClick: false, replies: "64", reposts: "41", likes: "132" }],
      ["Holster", "nearly lost my lunch watching Shane try and swing a baseball bat", { time: "33m", chain: true, replies: "7", reposts: "27", likes: "173" }],
      ["Rose", "now you know how it feels watching you try to play defence", { time: "27s", replying: "@HolsterInLaw", reposts: "1", likes: "8", liked: true }],
      ["Stan", "If there's one thing I've learnt it's that you're always right", { time: "5h", label: "Rose Landry liked", labelIcon: "like",
        hasQuote: true, qName: "Zim", qHandle: "ZimBits", qText: "Biggest robbery of the season. That was offside and everyone in the building knew it", replies: "21", reposts: "160", likes: "593" }]
    ]
  },
  {
    label: "Classic Twitter: a 2016-19 tweet and its replies",
    cast: [{ name: "Stan", profile: "stan" }, { name: "Zim", colour: "10", initials: "JZ", handle: "ZimBits" }, { name: "Holster", profile: "holster" }, { name: "Ilya", profile: "ilya" }],
    chat: { type: "twthread", era: "tw2016", pov: "Stan", bar: "empty", badge: "3", twcNav: true },
    msgs: [
      ["Stan", "If there's one thing I've learnt it's that you're always right", { time: "5m", chain: true,
        hasQuote: true, qName: "Zim", qHandle: "ZimBits", qText: "Biggest robbery of the season. That was offside and everyone in the building knew it", replies: "21", reposts: "160", likes: "593" }],
      ["Zim", "love you too, Stan", { verified: true, big: true, replying: "@PuckStan", date: "10:09 PM · 4/3/18 · Twitter for iPhone", reposts: "88", likes: "1,204" }],
      ["Holster", "this is the most romantic thing that has ever happened on this website", { time: "2m", replying: "@ZimBits @PuckStan", replies: "1", likes: "42" }],
      ["Ilya", "it was not offside", { time: "1m", replying: "@ZimBits @PuckStan", replies: "4", reposts: "2", likes: "9", hasVideo: true, vidMode: "still", vPic: "https://images.squidge.org/images/2026/12/05/Goal.png", vAlt: "Video: the goal again, slowed right down, with the blue line circled" }]
    ]
  },
  {
    label: "Instagram: a feed",
    cast: [{ name: "Ilya", profile: "ilya", accounts: [{ acc: "shanewife", app: "ig", name: "Shane Hollander's Wife \u{1F3F3}\uFE0F\u200D\u{1F308}\u{1F4A6}", handle: "hollanderswife" }] },
      { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" }, { name: "Luca", profile: "luca" }, { name: "Yuna", profile: "yuna" },
      { name: "Scott", pic: SCOTTPIC, alt: "Profile picture of Scott Hunter", ighandle: "scott.h" }, { name: "Hayden", profile: "hayden" },
      { name: "Kip Grady", colour: "7", ighandle: "smudged.charcoal" },
      { name: "gemma_bakes", colour: "5", pic: ROSEPIC, alt: "Profile picture of Gemma, a close-up photo of a rose", land: true },
      { name: "shane.h", colour: "1", pic: ROSEPIC, alt: "Profile picture of shane.h", land: true },
      { name: "scott.h", colour: "2", pic: LILYPIC, alt: "Profile picture of scott.h", land: true },
      { name: "jane_t", colour: "3", pic: LAVPIC, alt: "Profile picture of jane_t", land: true },
      { name: "Sam", colour: "8", pic: CAT2, alt: "Profile picture of Sam, a black and white cat screaming at the camera" },
      { name: "Ash", colour: "9", pic: LILYPIC, alt: "Profile picture of Ash, a close-up photo of a water lily", land: true },
      { name: "Mar", colour: "10", pic: LAVPIC, alt: "Profile picture of Mar, a sprig of lilac", land: true }],
    chat: { type: "igfeed", pov: "Ilya", top: "new", igStories: true, myStory: true, stories: "Rose (close)\nShane\nLuca\nScott" },
    msgs: [
      ["Rose", "made enough for the whole committee. nobody came. <<#galaprep>>", { time: "20 minutes ago", under: "Ottawa, Ontario", capName: "RoseLandry",
        photos: [{ desc: "A photo of a very large lasagne, with one corner already missing" }], likes: "312", likeClick: false, likesLine: "count", noSave: true,
        cmCount: "2", comments: "ilya.r: I am coming now" }],
      ["Ilya", "imagine him in this jersey 🥵 <<#shanehollander>>", { time: "3 hours ago", acc: "shanewife", story: true, follow: "link", song: true,
        under: "Boney M. - Rasputin", capName: "hollanderswife", photos: [{ url: MACK, alt: MACKALT }], likes: "2,431", cmCount: "84", reposts: "12",
        likesLine: "faces", faces: ["shane.h", "scott.h", "jane_t"], likedBy: "shane.h", viewAll: true, comments: "shane.h: why are you awake\nscott.h: I see you 👀" }],
      ["Shane", "sunday meal prep with my favourite sous chefs 🍓 <<#mealprep>>", { time: "2 hours ago", under: "Ottawa, Ontario", capName: "shanehollanderhockeyplayer",
        photos: [{ url: "https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg", alt: "Chopped onion, carrot and celery in a dish" },
          { url: "https://images.squidge.org/images/2026/12/05/Halloumi__Roasted_Vegetables_sandwich_-_Sunbirds_2023-09-14.jpg", alt: "A toasted sandwich and red cabbage on a plate" },
          { url: "https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg", alt: "Roast chicken and vegetables on a plate" },
          { url: "https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg", alt: "A glass bowl full of strawberries" }],
        tags: [["Ilya", "none", false, false, true, "Ilya Rozanov"], ["Yuna", "following", false, false, true, "Yuna Hollander"], ["Kip Grady", "follow", false, true]],
        likes: "18.6K", likesLine: "none", cmCount: "402", comments: "ilya.r: I ate the strawberries. sorry" }],
      ["Scott", "opening day. thank you all for coming", { time: "2 hours ago", verified: true, under: "New York, New York",
        photos: [{ desc: "A photo of a smoothie stand with a queue round the block" }], likes: "1,207", liked: true, saved: true, likesLine: "none", cmCount: "40" }],
      ["Hayden", "game day. the crew is ready, the coffee is not", { time: "1 hour ago", follow: "button", under: "Montreal, Quebec",
        photos: [{ url: HOCKEYBLUR, alt: "Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus" }], vidMode: "still", likes: "3,482", likesLine: "none", cmCount: "156", more: true }],
      ["Shane", "pierogi night. the kitchen will recover", { time: "3 hours ago", collabs: [["Ilya"]], shape: "portrait", under: "Montreal, Quebec", capName: "shanehollanderhockeyplayer",
        photos: [{ desc: "A tall photo of Shane and Ilya in matching aprons, both covered in flour" }], likes: "52.3K", likesLine: "none", cmCount: "1,876", noCut: true }],
      ["Kip Grady", "my favourite model, who will never know about this post", { time: "5 hours ago", locked: true, shape: "sq", under: "Toronto, Ontario",
        photos: [{ desc: "A charcoal sketch of a man asleep on a sofa, one sock half off" }], likes: "38", likeClick: false, likesLine: "none", noSave: true, cmCount: "3" }],
      ["gemma_bakes", "it's a puck. it's bread. it's a pread <<#sourdough>>", { time: "1 hour ago", under: "Toronto, Ontario",
        photos: [{ desc: "A photo of a sourdough loaf shaped like a hockey puck" }], noStats: true, likesLine: "faces", faces: ["Sam", "Ash", "Mar"], likedBy: "samthecat",
        comments: "ash.lilies: please never say pread again\nmarlavender: pread 🏒" }]
    ]
  },
  {
    label: "Instagram: a post with comments",
    cast: [{ name: "Rose", profile: "rose" }, { name: "Ilya", profile: "ilya" }],
    chat: { type: "igone", pov: "Ilya" },
    msgs: [
      ["Rose", "made enough for the whole committee. nobody came. <<#galaprep>>", { time: "20 minutes ago", under: "Ottawa, Ontario", capName: "RoseLandry",
        photos: [{ desc: "A photo of a very large lasagne, with one corner already missing" }], likes: "312", likeClick: false, likesLine: "count", noSave: true,
        cmCount: "2", comments: "ilya.r: I am coming now" }]
    ]
  },
  {
    label: "Instagram: a one-to-one DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Shane", profile: "shane" }],
    chat: { type: "igdm", pov: "Ilya", title: "shane.h", sub: "Active now", app: true, bar: "empty" },
    msgs: [
      ["Shane", "you replied to my story"],
      ["Ilya", "I did not"],
      ["Shane", "", { shared: true, storyText: "Shared a story from @shane.h: \"6am skate. Again.\"" }],
      ["Ilya", "", { shared: true, storyText: "Shared a story from @ilya.r: \"Morning skate. Better than yours.\"" }],
      ["Shane", "this story. you replied with a heart"],
      ["Ilya", "ok maybe I did", { edited: true, editedFrom: "ok maybe I did. it was a good skate" }],
      ["Ilya", "", { hasPost: true, postShare: true, postSave: false, postBy: "Shane", postDesc: "The post's picture: Shane on the ice at 6am, alone, with the arena lights half on", postCap: "6am skate. Again." }],
      ["Ilya", "what time on saturday?"],
      ["Shane", "7. don't be late", { reply: 7 }],
      ["Ilya", "I am never late", { reply: 8 }],
      ["Ilya", "", { vidMode: "still", photos: [{ url: "https://images.squidge.org/images/2026/12/05/Goal.png", alt: "Video: Ilya's goal from last night, filmed off the TV" }] }],
      ["Shane", "", { photos: [{ url: "https://images.squidge.org/images/2026/12/05/Halloumi__Roasted_Vegetables_sandwich_-_Sunbirds_2023-09-14.jpg", alt: "A toasted sandwich and red cabbage on a plate" },
        { url: "https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg", alt: "Roast chicken and vegetables on a plate" }] }],
      ["Shane", "", { call: "voice", missed: true, callLen: "17:16", callBack: true }],
      ["Shane", "", { voice: "0:09" }],
      ["Ilya", "are you coming or not", { status: "Seen" }],
      ["typing", "", { by: "Shane" }]
    ]
  },
  {
    label: "Instagram: a group DM",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" },
      { name: "Hayden", profile: "hayden" }],
    chat: { type: "igdm", pov: "Ilya", group: true, title: "gala committee 🥂", sub: "2 active 2h ago", app: true, chev: true,
      bar: "typed", barText: "wait who said there was garlic bread" },
    msgs: [
      ["Rose", "the lasagne is still here if anyone wants it"],
      ["Rose", "and the garlic bread. I made too much", { waReacts: "😂", faces: ["Shane", "Hayden"] }],
      ["Shane", "on my way"],
      ["Shane", "", { call: "voice", missed: true, callLen: "19:02", callBack: true }],
      ["Rose", "bring a tupperware", { reply: 2 }],
      ["Hayden", "save me some"],
      ["Ilya", "I already ate half of it", { status: "Seen by 3", waReacts: "💀❤️", waCount: "3" }],
      ["typing", "", { by: "Rose" }]
    ]
  },
  {
    label: "Classic Instagram: a 2012-16 feed",
    cast: [{ name: "Ilya", profile: "ilya", accounts: [{ acc: "shanewife", app: "ig", name: "Shane Hollander's Wife \u{1F3F3}\uFE0F\u200D\u{1F308}\u{1F4A6}", handle: "hollanderswife" }] }, { name: "Shane", profile: "shane" }],
    chat: { type: "igfeed", era: "igc12", pov: "Ilya", top: "new", myStory: false, igNav: true },
    msgs: [
      ["Shane", "first time making borscht. mom says it's wrong <<#homecooking>>", { time: "5h", under: "Montreal, Quebec", capName: "shanehollanderhockeyplayer",
        photos: [{ url: "https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg", land: true, alt: "Chopped onion, carrot and celery in a dish" }], likes: "48", likesLine: "count", cmCount: "2",
        comments: "MetrosMomager: it's not wrong, it's different ❤️\nilya.r: It is wrong" }],
      ["Ilya", "watched it 40 times. will watch it 40 more <<#shanehollander>>", { time: "10w", acc: "shanewife", story: true, under: "Bell Centre", capName: "hollanderswife",
        photos: [{ url: "https://images.squidge.org/images/2026/12/05/Goal.png", alt: "Video: Shane's overtime goal, filmed off the TV", land: true }], vidMode: "still",
        likes: "131", likeClick: false, likesLine: "count", cmCount: "9" }]
    ]
  },
  {
    label: "Classic Instagram: a 2016-20 feed",
    cast: [{ name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }, { name: "Shane", profile: "shane" },
      { name: "shane.h", pic: ROSEPIC, alt: "Profile picture of shane.h", land: true }],
    chat: { type: "igfeed", era: "igc16", pov: "Ilya", top: "new", igStories: true, myStory: true, stories: "Rose\nShane\nshane.h", igNav: true },
    msgs: [
      ["Rose", "night shoots. send snacks", { time: "2 hours ago", under: "Los Angeles, California", capName: "RoseLandry",
        photos: [{ desc: "A photo of a film set at night, with a ring of lights round an empty chair" }], likes: "9,804", likesLine: "count", cmCount: "210", comments: "shane.h: on their way" }],
      ["Shane", "lunch, then the market 🍓 <<#offseason>>", { time: "1 day ago", under: "Ottawa, Ontario", capName: "shanehollanderhockeyplayer",
        photos: [{ url: "https://images.squidge.org/images/2026/12/05/Halloumi__Roasted_Vegetables_sandwich_-_Sunbirds_2023-09-14.jpg", alt: "A toasted sandwich and red cabbage on a plate" },
          { url: "https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg", alt: "A glass bowl full of strawberries" }],
        likes: "12.1K", likesLine: "count", likesCount: "12,140", cmCount: "288" }]
    ]
  },
  {
    label: "Tumblr post: a reblog chain",
    cast: [{name: "Shane", profile: "shane"}, {name: "Ilya", profile: "ilya"}, {name: "Luca", profile: "luca"}, {name: "fridge-enthusiast", colour: "8", initials: "FE", showInitials: true}, {name: "sleepy-teapot-82", colour: "5", showInitials: true, pic: "https://images.squidge.org/images/2026/11/16/tumblrcube.png", alt: "Profile picture of sleepy-teapot-82, Tumblr's default cube on blue", picColour: true}],
    chat: {type: "tbone"},
    msgs: [
      ["fridge-enthusiast", "", {time: "18m ago", likes: "2,982", replies: "31", tbChain: [{follow: true, who: "Luca", time: "6h ago", text: "my cat has learned how to open the fridge. I am no longer in charge of this household"}, {reblog: true, who: "Ilya", time: "5h ago", text: "This is not a problem. This is a cat with ambition. Give him a job"}, {reblog: true, who: "Shane", time: "5h ago", text: "or you could put a child lock on the fridge?"}, {reblog: true, who: "Ilya", time: "4h ago", text: "coward"}, {reblog: true, who: "sleepy-teapot-82", time: "2h ago", text: "op please keep us updated on the cat's career"}], reblog: true, rbFrom: "sleepy-teapot-82", tbTags: "#cats #the cat is right #I love this website", reblogs: "1,204"}]
    ]
  },
  {
    label: "Tumblr post: a poll",
    cast: [{name: "Shane", profile: "shane"}, {name: "Ilya", profile: "ilya"}, {name: "Luca", profile: "luca"}, {name: "rinkrat", colour: "2", initials: "RR", showInitials: true}],
    chat: {type: "tbone"},
    msgs: [
      ["rinkrat", "how do you watch the games", {time: "1h ago", likes: "1,077", replies: "41", poll: "On the couch, screaming 52%\nAt the rink, screaming 31%\nThrough my fingers 12%\nSee Results 5%", pollinfo: "Remaining time: 6 days 23 hours", pollTap: true, pollVote: "pick", checks: "4", pollPick: [["52", "31", "12", "5"], ["52", "31", "12", "5"], ["52", "31", "12", "5"], ["52", "31", "12", "5"]], pollPickInfo: ["4,813 votes · Remaining time: 6 days 23 hours", "4,813 votes · Remaining time: 6 days 23 hours", "4,813 votes · Remaining time: 6 days 23 hours", "4,813 votes · Remaining time: 6 days 23 hours"], pollVoter: "Luca", tbTags: "#polls #the neighbours have complained", reblogs: "612"}]
    ]
  },
  {
    label: "Tumblr dashboard",
    cast: [{name: "Shane", profile: "shane"}, {name: "Ilya", profile: "ilya"}, {name: "Luca", profile: "luca"}, {name: "Rose", profile: "rose"}, {name: "benchwarmer88", colour: "3", initials: "BW", showInitials: true}, {name: "rinkrat", colour: "2", initials: "RR", showInitials: true}, {name: "hollanov-edits", colour: "6", initials: "HE", showInitials: true}, {name: "luca-blogs-things", colour: "1", showInitials: true}, {name: "rivalry-gifs", colour: "4", initials: "RG", showInitials: true}],
    chat: {type: "tbfeed", top: "plain", tbTabs: true, tbTab: "0", tbNav: true, tbNavOn: "0"},
    msgs: [
      ["Luca", "Commissions are closed right now, sorry!\nBut a cat in armour is a very good idea and I might steal it.", {time: "37m ago", acc: "art", likes: "89", replies: "4", asks: [{who: "benchwarmer88", verb: "asked", text: "Do you take commissions? I would like a drawing of my cat as a knight"}], tbTags: "#answered #knight cat agenda", reblogs: "12"}],
      ["Luca", "the fridge saga continues\n[photos]\nupdate: he has not learned to close the fridge. <<@oghollanovtruther>> he still does not have a job", {time: "1h ago", photos: [{url: "https://images.squidge.org/images/2026/12/05/Cat1.jpg", alt: "Black and white cat staring through a gap between a screen and a desk, with blurred cables hanging down around and blue sky behind"}, {url: "https://images.squidge.org/images/2026/12/05/Cat3.jpg", alt: "Black and white cat holding out a paw daintily, on a beige and green cat tree", land: true}, {url: "https://images.squidge.org/images/2026/12/05/Cat4.jpg", alt: "Black and white cat sitting in an opened red suitcase, on a red patterned rug"}], likes: "612", replies: "9", rows: "1 2", tbTags: "#cats #the fridge saga", reblogs: "146"}],
      ["Rose", "", {time: "1h ago", reblog: true, rbFrom: "alliknowishockey", rbQuiet: true, likes: "1,307", tbLike: true, replies: "3", quote: "I go where I want.", source: "Scott Hunter, to a very brave reporter", tbTags: "#iconic #no further questions", reblogs: "418"}],
      ["hollanov-edits", "made an edit instead of sleeping. no regrets", {time: "2h ago", likes: "3,457", replies: "14", reblogs: "1,092", vidMode: "real", dcVideoSrc: "https://player.vimeo.com/video/1169167060?badge=0&autopause=0&player_id=0&app_id=58479", dcVideoTitle: "Ilya Rozanov | Come Home",
        vDesc: "Video: a tribute edit of Ilya Rozanov, made from Heated Rivalry footage and set to \"Would You Come Home\" by Tyler Blackburn", tbTags: "#ilya rozanov #my edits #hollanov"}],
      ["rivalry-gifs", "game seven, the last two minutes. i will not be taking questions", {time: "2h ago", likes: "5,980", replies: "31", reblogs: "2,614", rows: "1w 3w 2w", tbLead: "Gifset: 6 gifs", photos: [
        {desc: "Art slot 1: Shane and Ilya face off at centre ice, sticks down, neither of them looking at the puck"}, {desc: "Art slot 2: Ilya grinning through his visor"}, {desc: "Art slot 3: the puck going in off the post"},
        {desc: "Art slot 4: Shane on the bench with his head down"}, {desc: "Art slot 5: the handshake line, Shane and Ilya's gloves meeting"}, {desc: "Art slot 6: Ilya looking back over his shoulder as he skates off"}],
        tbTags: "#hollanov #gifset #they shook hands for 4 whole seconds"}],
      ["rinkrat", "", {time: "2h ago", likes: "2,079", replies: "22", chat: "Shane: why are you awake\nIlya: thinking\nShane: that's never good", tbTags: "#hollanov #this is how I imagine every night", reblogs: "803"}],
      ["benchwarmer88", "new chapter!! they finally talk about it (they do not talk about it)", {time: "3h ago", likes: "240", replies: "6", reblogs: "58", tbLink: true, tbLImg: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", tbLAlt: "A blurry photo of a hockey game",
        tbLTitle: "Overtime - Chapter 12", tbLDesc: "The season is over. Neither of them is ready for it to be.", tbLUrl: "archiveofourown.org", tbTags: "#my fic #hollanov"}]
    ]
  },
  {
    label: "Old style Tumblr post: a reblog chain",
    cast: [{name: "Rose", profile: "rose"}, {name: "Shane", profile: "shane"}, {name: "Ilya", profile: "ilya"}, {name: "rinkrat", colour: "2", initials: "RR"}],
    chat: {type: "tbold"},
    msgs: [
      ["Rose", "this is the content I'm here for", {time: "10y ago", tbChain: [{who: "rinkrat", text: "hot take: the zamboni driver is the most powerful person in any building"}, {who: "Shane", text: "he once made a whole practice wait because he hadn't finished his sandwich. nobody said a word"}, {who: "Ilya", text: "I was there. It was a very big sandwich. He was right to finish it"}], oldStyle: true, viaFirst: true, via: "via Tumblr for iPhone", notes: "4,812", tbLike: true, notesDate: "Mar 16th, 2014", side: true}],
      ["rinkrat", "the zamboni driver is the most powerful person in any building", {title: "hot take", follow: true, oldStyle: true, side: true, btnsTop: true, dateTop: true, notes: "3", tbLike: true, notesDate: "Mar 14th, 2014"}]
    ]
  },
  {
    label: "Old style Tumblr post: pictures in a chain",
    cast: [{name: "Rose", profile: "rose"}, {name: "penalty-box-art", colour: "6", initials: "PB", tbsq: true}, {name: "rinkrat", colour: "2", initials: "RR"}],
    chat: {type: "tbold"},
    msgs: [
      ["penalty-box-art", "the suitcase cat is coming to every game now. those are the rules", {time: "9y ago", oldStyle: true, noReplies: true, noShare: true, notes: "2,306", notesWay: "total", tbChain: [
        {who: "rinkrat", photos: [{url: "https://images.squidge.org/images/2026/12/05/ScotiaBank_Place_Inside_empty_2006.jpg", alt: "An empty ice hockey arena"}], text: "[photos]\nnobody here yet. best time to be in any rink"},
        {who: "Rose", photos: [{url: "https://images.squidge.org/images/2026/12/05/Cat4.jpg", alt: "Black and white cat sitting in an opened red suitcase, on a red patterned rug"}], text: "[photos]\nme, packed for opening night three weeks early"}]}]
    ]
  },
  {
    label: "Old style Tumblr post: an ask, reblogged",
    cast: [{name: "Ilya", profile: "ilya"}, {name: "rinkrat", colour: "2", initials: "RR"}, {name: "benchwarmer88", colour: "3", showInitials: false}],
    chat: {type: "tbold"},
    msgs: [
      ["rinkrat", "he got two", {time: "9y ago", oldStyle: true, noReplies: true, noShare: true, notes: "1,047", notesWay: "total", tbTags: "#he got two #I was in the car",
        asks: [{who: "benchwarmer88", verb: "asked", text: "is it true you got a speeding ticket on the way to practice"}],
        tbChain: [{who: "Ilya", text: "No. Is lie. I was not speeding, I was *early*."}]}]
    ]
  },
  {
    label: "Old style Tumblr post: a quote",
    cast: [{name: "Rose", profile: "rose"}],
    chat: {type: "tbold"},
    msgs: [
      ["Rose", "", {oldStyle: true, noReplies: true, noShare: true, notes: "3,982", notesWay: "total", quote: "I go where I want.", source: "Scott Hunter, to a very brave reporter", tbTags: "#iconic #no further questions"}]
    ]
  },
  {
    label: "Old style Tumblr post: a chat",
    cast: [{name: "penalty-box-art", colour: "6", initials: "PB", tbsq: true}],
    chat: {type: "tbold"},
    msgs: [
      ["penalty-box-art", "", {oldStyle: true, noReplies: true, noShare: true, notes: "512", notesWay: "total", chat: "coach: who drew on the whiteboard\neveryone: ...\ncoach: it's a good likeness. that's not the point", tbTags: "#it was me #it's always me"}]
    ]
  },
  {
    label: "Old style Tumblr post: a video",
    cast: [{name: "Shane", profile: "shane"}],
    chat: {type: "tbold"},
    msgs: [
      ["Shane", "[photos]\nthe under-8s at the outdoor rink this morning. the future of the league", {oldStyle: true, noReplies: true, noShare: true, notes: "608", notesWay: "total", vidMode: "still",
        photos: [{url: "https://images.squidge.org/images/2026/12/05/HockeyBlur.png", alt: "Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus"}]}]
    ]
  },
  {
    label: "Email: a plain email",
    cast: [{ name: "Yuna", profile: "yuna" }],
    chat: { type: "mail", headBtns: "_ X", title: "Charity gala - forms to sign", subject: "Re: Charity gala - forms to sign", sig: "Yuna Hollander\nHollander Hockey Management", btns: "Reply\nForward\nDelete", mails: [
      { fromText: "Yuna Hollander", date: "23-01, 10:02", body: "Shane, the gala forms are coming tomorrow. Sign all of them." },
      { fromText: "Shane Hollander", date: "24-01, 18:02", body: "Do I really have to sign them all again? I signed them last year.", atts: [{ name: "signed-last-year.jpg (64 KB)", kind: "img" }] },
      { from: "Yuna", fromAcc: "work", to: "shane@example.com", cc: "ilya@example.com",
        atts: [{ name: "gala-forms.doc (9 KB)", kind: "doc" }, { name: "headshot.gif (70 KB)", kind: "img" }, { name: "last-year.zip (5 MB)", kind: "" }],
        body: "Hi Shane,\n\nYes. Please sign the forms before Friday, and send me a headshot that isn't the one where you're asleep on the plane.\n\nThis is the one from last year, eyes open. Something like this:\n\n[picture: Shane's headshot from last year's gala: navy suit, team pin, eyes open]" }] },
    msgs: []
  },
  {
    label: "Email: a long email",
    cast: [],
    chat: { type: "mail", headBtns: "_ X", subject: "Terms and conditions", btns: "Reply\nForward\nDelete", mails: [
      { fromText: "Shane Hollander", date: "02-03, 11:40", body: "Nam quis nulla. Integer malesuada. In in enim a arcu imperdiet malesuada. Sed vel lectus. Donec odio urna, tempus molestie, porttitor ut, iaculis quis, sem. Phasellus rhoncus. Aenean id metus id velit ullamcorper pulvinar. Vestibulum fermentum tortor id mi. Pellentesque ipsum. Nulla non arcu lacinia neque faucibus fringilla.\n\nCurabitur sagittis hendrerit ante. Aliquam erat volutpat. Vivamus ac leo pretium faucibus. Fusce consectetuer risus a nunc. Aliquam ornare wisi eu metus. Integer pellentesque quam vel velit. Duis pulvinar. Morbi gravida libero nec velit. Morbi scelerisque luctus velit. Etiam dui sem, fermentum vitae, sagittis id, malesuada in, quam." },
      { fromText: "noreply@example.com", body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus metus tortor, ultricies molestie mattis vel, sollicitudin et dui. Morbi pellentesque ipsum est, vel venenatis nisi ultrices nec. Praesent tincidunt metus purus, et ultricies magna vulputate tristique. Proin vel dolor semper metus molestie eleifend vel quis leo. Aliquam at ornare nisl. Duis egestas viverra eros, quis euismod libero varius vitae. Donec laoreet vulputate sapien at molestie. Phasellus congue commodo arcu a pulvinar. Fusce tincidunt sem ac nisl semper dignissim. Integer pulvinar tristique consequat. Mauris in mauris pretium, aliquet leo ac, pulvinar leo.\n\nMaecenas tempor, augue eget porta imperdiet, mi massa facilisis augue, sed consequat mauris nunc eu nibh. Mauris id lorem bibendum, euismod turpis nec, vulputate odio. Curabitur nec tellus sit amet nisl vehicula pellentesque sit amet id elit. Duis massa quam, fringilla eget nunc quis, cursus efficitur ligula. Duis convallis, nulla at vestibulum lobortis, orci justo suscipit mauris, at auctor purus metus vitae risus. Donec fringilla pellentesque nisl sed auctor. Nunc sit amet magna risus. Etiam eleifend nisi erat, in venenatis odio cursus ac. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.\n\nMauris auctor justo vel tortor interdum fermentum et ac lacus. Etiam tempus diam malesuada sapien venenatis, sit amet viverra justo porttitor. Donec posuere eleifend ipsum et efficitur. Nullam vel elementum dolor. Quisque ac nisl ullamcorper, hendrerit ligula quis, iaculis risus. Praesent fringilla lacinia ante, nec tristique ipsum interdum non. Phasellus blandit eu quam vel rhoncus.\n\nUt rutrum nisi id erat faucibus, sed interdum nunc tempor. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Nunc commodo interdum sapien id ultricies. Duis mi erat, posuere sit amet ultricies sit amet, vehicula id dolor. Cras ut nibh vitae sem hendrerit egestas a at quam. Nullam pretium mattis odio, at pretium orci commodo sit amet. Nunc tempus, erat a convallis porttitor, nisi velit malesuada eros, eget tempor est sem et purus. Duis at scelerisque eros. Morbi malesuada ex vitae nisl feugiat, et egestas mauris tristique. Duis arcu ipsum, suscipit ac mi a, aliquet tempus magna. Phasellus in commodo nulla. Vivamus bibendum risus semper commodo consequat. Suspendisse aliquet sit amet diam et sollicitudin. Nunc ultricies vulputate mi eget ullamcorper.\n\nSuspendisse suscipit malesuada sodales. Vestibulum eros mi, sodales vitae nulla eleifend, imperdiet mattis magna. Nulla facilisis sodales ex, sit amet dapibus urna aliquam et. Quisque vehicula pretium sem in laoreet. Morbi vitae sem eros. Cras quis mauris viverra, commodo massa sed, feugiat dolor. Maecenas in molestie arcu. Pellentesque malesuada felis nec dui rutrum, non finibus lacus ornare. Vivamus et lacus sed felis mollis tincidunt." }] },
    msgs: []
  },
  {
    label: "Email: a Gmail thread",
    cast: [{ name: "Yuna", profile: "yuna" },
      { name: "Ilya Rozanov", pic: "https://images.squidge.org/images/2026/12/05/Ilyapfp3.png" },
      { name: "Shane Hollander", colour: "5" }],
    chat: { type: "mail", look: "gm", headBtns: "", title: "", btns: "Reply\nReply all\nForward", subject: "Sunday dinner", gmLabel: "Inbox", gmTop: true, gmReact: true, gmRound: true, mails: [
      { from: "Yuna", name: "Yuna Hollander", date: "Jan 25, 5:38 AM", to: "to me, Ilya",
        body: "Hi both,\n\nDinner is at 6 on Sunday. Ilya, please don't bring dessert again. We still have *half* of the last one.\n\nLove, Mom" },
      { from: "Ilya Rozanov", addr: "ilya@example.com", date: "Jan 25, 9:12 AM", to: "to Yuna, me", body: "Yuna, the cake was a gift.\n\nI will bring a smaller one." },
      { from: "Shane Hollander", addr: "shane@example.com", date: "Jan 25, 9:20 AM", to: "to Mom, Ilya", body: "Please do not bring a cake.\n\nWe'll see you at 6. I'm bringing the **salad**.",
        atts: [{ name: "salad.jpg", kind: "img" }, { name: "recipe.doc", kind: "doc" }] }] },
    msgs: []
  },
  {
    label: "Email: a long Gmail thread",
    cast: [{ name: "Yuna Hollander", colour: "3" }, { name: "Ilya Rozanov", colour: "8" }, { name: "Shane Hollander", colour: "5" }],
    chat: { type: "mail", look: "gm", headBtns: "", title: "", btns: "Reply\nReply all\nForward", subject: "", noTitle: true, noFooter: true, gmReact: true, mails: [
      { from: "Yuna Hollander", addr: "yuna@example.com", date: "Jan 24, 8:02 AM", to: "to me, Ilya", folded: true, gmOpen: true,
        body: "Hi both,\n\nDinner is at 6 on Sunday. Ilya, please don't bring dessert again. We still have *half* of the last one.\n\nLove, Mom" },
      { from: "Ilya Rozanov", addr: "ilya@example.com", date: "Jan 24, 8:40 AM", to: "to Yuna, Shane", folded: true, gmOpen: true, gmMore: true, body: "I will bring a small dessert." },
      { from: "Shane Hollander", addr: "shane@example.com", date: "Jan 24, 9:20 AM", to: "to Mom, Ilya", gmMore: true, body: "We'll be there. I've hidden his whisk." },
      { from: "Ilya Rozanov", addr: "ilya@example.com", date: "Jan 24, 9:31 AM", to: "to Yuna, Shane", folded: true, gmOpen: true, gmMore: true, body: "I have a second whisk." },
      { from: "Yuna Hollander", addr: "yuna@example.com", date: "Jan 24, 10:05 AM", to: "to me, Ilya", folded: true, gmOpen: true, body: "Ilya. Small means small." },
      { from: "Shane Hollander", addr: "shane@example.com", date: "Jan 24, 10:12 AM", to: "to Mom, Ilya", body: "He's making a cake shaped like the Stanley Cup." }] },
    msgs: []
  },
  {
    label: "Email: Hotmail",
    cast: [],
    chat: { type: "mail", look: "hm07", headBtns: "Inbox \u00b7 Contacts \u00b7 Calendar", title: "Windows Live Hotmail", subject: "Re: Sunday dinner", sig: "Mom", btns: "Reply\nReply all\nForward", mails: [
      { fromText: "Yuna Hollander", date: "23-01, 08:00", body: "Dinner on Sunday at six." },
      { fromText: "Shane Hollander", date: "24-01, 20:15", body: "Are we still on for Sunday? Ilya wants to know if he should bring anything." },
      { fromText: "yuna.hollander@hotmail.com", to: "shane@example.com", cc: "ilya@example.com",
        atts: [{ name: "seating-plan.doc (9 KB)", kind: "doc" }, { name: "mustard.jpg (70 KB)", kind: "img" }],
        body: "Bring Ilya. And dessert, not chips.\n\nYour father has already bought the good mustard so don't argue." }] },
    msgs: []
  },
  {
    label: "Email: Yahoo Mail",
    cast: [],
    chat: { type: "mail", look: "ym19", headBtns: "\u2606 \u22ef", title: "Inbox", subject: "Re: Sunday dinner", sig: "Mom", btns: "Reply\nReply all\nForward", mails: [
      { fromText: "Yuna Hollander", date: "23-01, 08:00", body: "Dinner on Sunday at six." },
      { fromText: "Shane Hollander", date: "24-01, 20:15", body: "Are we still on for Sunday? Ilya wants to know if he should bring anything." },
      { fromText: "yunahollander@yahoo.com", to: "shane@example.com", cc: "ilya@example.com",
        atts: [{ name: "seating-plan.doc (9 KB)", kind: "doc" }, { name: "mustard.jpg (70 KB)", kind: "img" }],
        body: "Bring Ilya. And dessert, not chips.\n\nYour father has already bought the good mustard so don't argue." }] },
    msgs: []
  },
  {
    label: "Email: Outlook",
    cast: [],
    chat: { type: "mail", look: "ol18", headBtns: "\u2606 \u22ef", title: "Inbox", subject: "Re: Sunday dinner", sig: "Mom", btns: "Reply\nReply all\nForward", mails: [
      { fromText: "Yuna Hollander", date: "23-01, 08:00", body: "Dinner on Sunday at six." },
      { fromText: "Shane Hollander", date: "24-01, 20:15", body: "Are we still on for Sunday? Ilya wants to know if he should bring anything." },
      { fromText: "yuna.hollander@outlook.com", to: "shane@example.com", cc: "ilya@example.com",
        atts: [{ name: "seating-plan.doc (9 KB)", kind: "doc" }, { name: "mustard.jpg (70 KB)", kind: "img" }],
        body: "Bring Ilya. And dessert, not chips.\n\nYour father has already bought the good mustard so don't argue." }] },
    msgs: []
  },
  {
    label: "Discord channel: a server channel",
    cast: [{ name: "haydenpike", profile: "hayden" }, { name: "jackiepike", colour: "8", pic: "https://images.squidge.org/images/2026/12/05/Goal.png", alt: "Profile picture of jackiepike, a hockey goal" },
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
      ["Luca", "packing is going well", { time: "Today at 9:02 AM", photos: [{ url: CAT4, alt: "Black and white cat sitting in an opened red suitcase, on a red patterned rug" },
        { url: "https://images.squidge.org/images/2026/12/05/Cat3.jpg", alt: "Black and white cat holding out a paw daintily, on a beige and green cat tree", land: true },
        { url: "https://images.squidge.org/images/2026/12/05/Cat1.jpg", alt: "Black and white cat staring through a gap between a screen and a desk, with blurred cables hanging down around and blue sky behind" }] }],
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
    label: "Discord DM: a one-to-one DM",
    cast: [{ name: "haydenpike", profile: "hayden" }, { name: "Ilya", profile: "ilya" }],
    chat: { type: "dcdm", chan: "dm", dcStatus: "idle", dcEmojis: "rainbowcheer https://images.squidge.org/images/2026/12/05/RainbowCheer.gif Rainbow Cheer", dcBack: true, dcBadge: "12", dcHeadBtns: true, dcFootBtns: true, bar: "typed", barText: "you're a legend", cursor: true, title: "irozanov", pov: "haydenpike", dmWith: "Ilya",
      dcStart: true, startServers: "2 Mutual Servers",
      startFaceList: [{ pic: PUCKPRIDE, alt: "Server icon: rainbow crossed hockey sticks" }, { pic: PUCK, alt: "Server icon: a hockey puck" }],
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
    label: "Discord DM: a group DM",
    cast: [{ name: "haydenpike", profile: "hayden" }, { name: "Ilya", profile: "ilya" }, { name: "Rose", profile: "rose" }],
    chat: { type: "dcdm", chan: "group", title: "Ilya's Car of Doom", groupPics: ["Rose", "haydenpike"], online: "1 Online", dcBack: true, dcBadge: "4",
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
    label: "Facebook: a post",
    cast: [{ name: "Rose Landry", colour: "3" }, { name: "Shane Hollander", colour: "5" }, { name: "Ilya Rozanov", colour: "8" }],
    chat: { type: "fbone" },
    msgs: [["Rose Landry", "Night shoots all week. Someone please send snacks to set @Shane Hollander", { time: "2h", aud: "\ud83c\udf10",
      photos: [{ desc: "A film set at night, lit by one big lamp" }], fbReacts: "\ud83d\udc4d\u2764\ufe0f\ud83d\ude06", fbN: "214", fbC: "38", fbS: "12", liked: true,
      sortOn: true, sortText: "Most relevant", msgbar: true, msgTyped: "bringing churros",
      cms: [{ from: "Shane Hollander", text: "on my way with fruit", time: "1h", reacts: "\u2764\ufe0f 2", more: "View 4 more replies",
          replies: [{ from: "Rose Landry", text: "fruit is not a snack", time: "58m", author: true, reacts: "\ud83d\ude06 5",
            replies: [{ from: "Ilya Rozanov", text: "@Rose Landry I bring chips. Real snacks", time: "40m" }] }] },
        { from: "Ilya Rozanov", text: "I am coming too", time: "30m", reacts: "\ud83d\udc4d 1" }] }]]
  },
  {
    label: "Facebook: a feed",
    cast: [{ name: "Rose Landry", colour: "3" }, { name: "Shane Hollander", colour: "5" }, { name: "Ilya Rozanov", colour: "8" }, { name: "Yuna Hollander", colour: "2" }, { name: "Hayden Pike", profile: "hayden" }],
    chat: { type: "fbfeed", pov: "Ilya Rozanov" },
    msgs: [["Rose Landry", "we wrapped!!!", { time: "20m", aud: "\ud83c\udf10", fbBg: "purple-pink", fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "24", fbC: "3", noShare: true }],
      ["Yuna Hollander", "Best seats in the house for Shane's game tonight \u2764\ufe0f", { time: "1h", aud: "\ud83c\udf10",
      photos: [{ url: "https://images.squidge.org/images/2026/12/03/centrebell.jpg", alt: "The inside of the Bell Centre from high in the stands, the ice lit up and every seat full", land: true },
        { desc: "Shane waving at the stands in the warm-up" }, { desc: "Two hot dogs and a giant popcorn" }, { desc: "The scoreboard: 2-0 after the first" }], fbMore: "+5", fbReacts: "\u2764\ufe0f\ud83d\udc4d\ud83d\ude2e", fbN: "87", fbC: "12", fbS: "3", liked: true }],
      ["Rose Landry", "Night shoots all week. Someone please send snacks to set", { time: "2h", aud: "\ud83c\udf10",
      photos: [{ desc: "A film set at night, lit by one big lamp" }], fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "24", fbC: "3", fbS: "2" }],
      ["Shane Hollander", "Rink at 7. Bring skates, not excuses.", { time: "3h", aud: "\ud83c\udf10", vidMode: "still",
        photos: [{ url: HOCKEYBLUR, alt: "Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus" }], fbReacts: "\ud83d\udc4d", fbN: "9", fbC: "1", liked: true }],
      ["Ilya Rozanov", "Someone has eaten the good mustard. I know who. He knows I know", { time: "5h", aud: "\ud83d\udc65", fbCarousel: true,
        photos: [{ desc: "An empty mustard jar, licked clean", title: "Exhibit A" }, { desc: "Shane on the sofa, looking far too innocent", title: "The suspect" }, { desc: "A yellow smear on the fridge door", title: "The evidence" }], fbReacts: "\ud83d\ude06\ud83d\ude2e\ud83d\ude21", fbN: "41", fbC: "7" }],
      ["Hayden Pike", "Sold out AGAIN. This city <<nhl.com/news/montreal>>", { time: "6h", aud: "\ud83c\udf10", fbLink: true, fbLImgDesc: "The Montreal bench on their feet after a goal", fbLUrl: "nhl.com",
        fbLTitle: "Montreal sells out the Bell Centre for the home opener", fbLDesc: "Fans packed the stands on Saturday night.", fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "56", fbC: "4", fbS: "9" }]]
  },
  {
    label: "Facebook: a Messenger chat",
    cast: [{ name: "Ilya", colour: "8" }, { name: "Rose", colour: "3", initials: "RL" }, { name: "Shane", colour: "5" }],
    chat: { type: "fbm", pov: "Ilya", title: "Rose Landry", sub: "Active now", online: true, bar: "typed", barText: "fine. churros", cursor: true },
    msgs: [["sys", "Today 09:41"], ["Rose", "are you coming to set tonight"], ["Rose", "bring snacks. real ones"],
      ["Ilya", "I bring chips", { waReacts: "\ud83d\ude06" }], ["Ilya", "and Shane, who is also a snack"],
      ["Ilya", "", { seenBy: "Rose", photos: [{ url: "https://images.squidge.org/images/2026/12/05/Halloumi__Roasted_Vegetables_sandwich_-_Sunbirds_2023-09-14.jpg", alt: "A toasted sandwich and red cabbage on a plate" },
        { url: "https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg", alt: "A glass bowl full of strawberries" }] }],
      ["Rose", "absolutely not", { waReacts: "\u2764\ufe0f" }],
      ["Rose", "", { link: { url: "yelp.ca", showUrl: false, title: "The best churros in Montreal", desc: "", img: "", alt: "", video: "", imgdesc: "A tray of churros with a pot of chocolate sauce" } }], ["Rose", "", { call: "video", missed: true, callLen: "09:52", callBack: true }]]
  },
  {
    label: "Classic Facebook: a feed",
    cast: [{ name: "Rose Landry", colour: "3" }, { name: "Shane Hollander", colour: "5" }, { name: "Ilya Rozanov", colour: "8" }, { name: "Yuna Hollander", colour: "2" }, { name: "Hayden Pike", profile: "hayden" }],
    chat: { type: "fbfeed", pov: "Ilya Rozanov", fbLook: "fbc13" },
    msgs: [["Rose Landry", "we wrapped!!!", { time: "20m", aud: "\ud83c\udf10", fbBg: "purple-pink", fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "24", fbC: "3", noShare: true }],
      ["Yuna Hollander", "Best seats in the house for Shane's game tonight \u2764\ufe0f", { time: "1h", aud: "\ud83c\udf10",
      photos: [{ url: "https://images.squidge.org/images/2026/12/03/centrebell.jpg", alt: "The inside of the Bell Centre from high in the stands, the ice lit up and every seat full", land: true },
        { desc: "Shane waving at the stands in the warm-up" }, { desc: "Two hot dogs and a giant popcorn" }, { desc: "The scoreboard: 2-0 after the first" }], fbMore: "+5", fbReacts: "\u2764\ufe0f\ud83d\udc4d\ud83d\ude2e", fbN: "87", fbC: "12", fbS: "3", liked: true }],
      ["Rose Landry", "Night shoots all week. Someone please send snacks to set", { time: "2h", aud: "\ud83c\udf10",
      photos: [{ desc: "A film set at night, lit by one big lamp" }], fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "24", fbC: "3", fbS: "2" }],
      ["Shane Hollander", "Rink at 7. Bring skates, not excuses.", { time: "3h", aud: "\ud83c\udf10", vidMode: "still",
        photos: [{ url: HOCKEYBLUR, alt: "Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus" }], fbReacts: "\ud83d\udc4d", fbN: "9", fbC: "1", liked: true }],
      ["Ilya Rozanov", "Someone has eaten the good mustard. I know who. He knows I know", { time: "5h", aud: "\ud83d\udc65", fbCarousel: true,
        photos: [{ desc: "An empty mustard jar, licked clean", title: "Exhibit A" }, { desc: "Shane on the sofa, looking far too innocent", title: "The suspect" }, { desc: "A yellow smear on the fridge door", title: "The evidence" }], fbReacts: "\ud83d\ude06\ud83d\ude2e\ud83d\ude21", fbN: "41", fbC: "7" }],
      ["Hayden Pike", "Sold out AGAIN. This city <<nhl.com/news/montreal>>", { time: "6h", aud: "\ud83c\udf10", fbLink: true, fbLImgDesc: "The Montreal bench on their feet after a goal", fbLUrl: "nhl.com",
        fbLTitle: "Montreal sells out the Bell Centre for the home opener", fbLDesc: "Fans packed the stands on Saturday night.", fbReacts: "\ud83d\udc4d\u2764\ufe0f", fbN: "56", fbC: "4", fbS: "9" }]]
  },
  {
    label: "Classic Facebook: a post",
    cast: [{ name: "Rose Landry", colour: "3" }, { name: "Shane Hollander", colour: "5" }, { name: "Ilya Rozanov", colour: "8" }],
    chat: { type: "fbone", fbLook: "fbc17" },
    msgs: [["Rose Landry", "Night shoots all week. Someone please send snacks to set @Shane Hollander", { time: "2h", aud: "\ud83c\udf10",
      photos: [{ desc: "A film set at night, lit by one big lamp" }], fbReacts: "\ud83d\udc4d\u2764\ufe0f\ud83d\ude06", fbNames: "Ilya Rozanov and 213 others", fbN: "214", fbC: "38", fbS: "12", liked: true,
      sortOn: true, sortText: "Most relevant", msgbar: true, msgTyped: "bringing churros",
      cms: [{ from: "Shane Hollander", text: "on my way with fruit", time: "1h", reacts: "\u2764\ufe0f 2", more: "View 4 more replies",
          replies: [{ from: "Rose Landry", text: "fruit is not a snack", time: "58m", author: true, reacts: "\ud83d\ude06 5",
            replies: [{ from: "Ilya Rozanov", text: "@Rose Landry I bring chips. Real snacks", time: "40m" }] }] },
        { from: "Ilya Rozanov", text: "I am coming too", time: "30m", reacts: "\ud83d\udc4d 1" }] }]]
  },
  {
    label: "Reddit: a thread",
    cast: [{ name: "Ilya Rozanov", colour: "8" }, { name: "habs_til_i_die", colour: "2" }, { name: "puck_bunny_no_more", colour: "6" }, { name: "BostonGarlicBread", colour: "3" }, { name: "hockey-ModTeam", colour: "5", initials: "M" }],
    chat: { type: "rdthread", pov: "Ilya Rozanov", rdSub: "hockey", rdSubCol: "4", rdHere: "2.1k people are here", rdTyped: "rule 4 is my favourite rule", rdOn: true },
    msgs: [["habs_til_i_die", "Saw them at the caf\u00e9 on Saint-Laurent this morning. Same table. LAUGHING. Rozanov bought Hollander a muffin.\n\nSince when are they friends?? Not saying anything, just asking questions.", { time: "4h",
      rdTitle: "Hollander and Rozanov were seen getting coffee together and I need answers", rdFlair: "Rumour", rdN: "892", rdClick: true, rdC: "214",
      cms: [{ from: "puck_bunny_no_more", text: "They played juniors together, they've known each other forever. Rivals are allowed to get coffee", time: "3h", rdN: "412", rdClick: true,
          replies: [{ from: "BostonGarlicBread", text: "Rozanov doesn't have friends. He has people he hasn't beaten yet", time: "3h", rdN: "288",
            replies: [{ deleted: true, text: "Comment removed by moderator", time: "2h", noAward: true, rdN: "31",
              replies: [{ from: "habs_til_i_die", rdTag: "op", text: "lol we all saw what you wrote before it got removed", time: "2h", rdN: "57", rdVoted: "upvoted" }] }] }] },
        { from: "hockey-ModTeam", rdTag: "mod", text: "Friendly reminder that rule 4 is no guessing about players' private lives. Keep it to hockey, please.", time: "1h", noAward: true, rdN: "120" }] }]]
  },
  {
    label: "Reddit: a subreddit",
    cast: [{ name: "habs_til_i_die", colour: "2" }, { name: "rinkside_rachel", colour: "3" }, { name: "StatsGuy99", colour: "5" }],
    chat: { type: "rdfeed", rdSub: "hockey", rdSubCol: "4", rdMembers: "2.1M", rdOnline: "4.8k", rdBtn: "joined", rdDesc: "News, highlights and arguments about hockey, from the NHL to your local rink.", rdSort: "Best" },
    msgs: [["habs_til_i_die", "Saw them at the caf\u00e9 on Saint-Laurent this morning. Same table. LAUGHING. Rozanov bought Hollander a muffin.\n\nSince when are they friends?? Not saying anything, just asking questions.", { time: "4h",
      rdTitle: "Hollander and Rozanov were seen getting coffee together and I need answers", rdFlair: "Rumour", rdN: "892", rdClick: true, rdC: "214" }],
      ["rinkside_rachel", "", { time: "6h", rdTitle: "The Bell Centre last night. You could feel it when Hollander scored",
        photos: [{ url: "https://images.squidge.org/images/2026/12/03/centrebell.jpg", alt: "The inside of the Bell Centre from high in the stands, the ice lit up and every seat full" }], rdN: "2.1k", rdVoted: "upvoted", rdC: "96" }],
      ["StatsGuy99", "", { time: "9h", rdTitle: "Hollander is quietly having the best season of his career", fbLink: true, fbLImgDesc: "A chart of Shane Hollander's points, season by season", fbLUrl: "nhl.com",
        fbLTitle: "Hollander on pace for his best season yet", rdN: "640", rdC: "133" }]]
  },
  {
    // Part 7 of Ilya's Big Gay Bromance: lots of WhatsApp chats on Ilya's phone and a tweet, with the story text left out
    label: "Many Chats, different types",
    // the fic's own profiles: they go in the profile CSS box, as if pasted in
    pasted: "/* PROFILE: Scott Hunter */\n#workskin .pfp.pfp-scott { background-image: url(https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png); }\n#workskin .wa .who.pfp-scott, #workskin .dc .who.pfp-scott { color: #8e5cc7; }\n#workskin .name.pfp-scott::before { content: \"Scott Hunter\"; }\n#workskin .pov-ilya .name.pfp-scott::before { content: \"Old Man Scott\"; }\n#workskin .handle.pfp-scott::after { content: \"HunterScott\"; }\n\n/* PROFILE: Ryan Price */\n#workskin .pfp.pfp-ryan { background-image: url(https://images.squidge.org/images/2026/11/20/ryan-price-pfp-1.jpg); }\n#workskin .wa .who.pfp-ryan, #workskin .dc .who.pfp-ryan { color: #1f9e5a; }\n#workskin .name.pfp-ryan::before { content: \"Ryan Price\"; }\n#workskin .pov-ilya .name.pfp-ryan::before { content: \"Hockey Bear\"; }\n#workskin .handle.pfp-ryan::after { content: \"PRyan\"; }\n/* the picture Ilya gives him when he saves him as Hockey Bear */\n#workskin .pov-ilya .pfp.pfp-ryan { background-image: url(https://images.squidge.org/images/2026/12/05/BearPrideHeart.png); }\n\n/* Shane (the Megaskin's own profile): a different picture on WhatsApp in this series */\n#workskin .wa .pfp.pfp-shane { background-image: url(https://images.squidge.org/images/2026/12/05/HockeyBlur.png); }\n\n/* GROUP: the gay hockey players' group chat (\"Canada is most gay\" / \"Canada has best gays\").\n   Use <span class=\"pfp pfp-gc-canada\"></span> in the group's header picture. */\n#workskin .name.pfp-gc-canada::before { content: \"Canada is most gay\"; }\n#workskin .pfp.pfp-gc-canada { background-image: url(https://images.squidge.org/images/2026/11/20/canadahockey.jpg); }",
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
