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
    cast: [{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"imsg","pov":"Shane","barMic":false,"picDesc":"","altPics":"","grpBg":true},
    msgs: [
      ["sys","Today 11:48 PM"],
      ["Ilya","",{"call":"voice","missed":true,"callLen":"11:48 PM","callBack":true}],
      ["Ilya","are you awake"],
      ["Shane","no"],
      ["Ilya","liar",{"reacts":[["Shane","😂"]]}],
      ["Shane","ok yes. go to sleep, we have a game tomorrow",{"reacts":[["Ilya","👎"]]}],
      ["Ilya","cannot sleep. hotel is too quiet. own rooms before a game is stupid rule. im in the lobby with a cat"],
      ["Ilya","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"},{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true}]}],
      ["Shane","that's Izzy. she doesn't usually look at people.",{"reply":7}],
      ["Ilya","I have been blessed. everyone loves me the most"],
      ["Ilya","",{"photos":[{"desc":"A blurry photo of the same cat, mid-swipe at Ilya's hand"}]}],
      ["Ilya","",{"photos":[{"desc":"Video: Cat is running back and forth across the lobby, meowing loudly"}],"vidMode":"still"}],
      ["Ilya","{{Zamboni|He has called her this since the day he met her.}} plays better defence than Pike"],
      ["Shane","her name is Izzy"],
      ["Shane","read this instead <<nhl.com/news/sleep-before-a-game>>",{"link":{"url":"nhl.com","title":"How to sleep the night before a game","img":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurred photo of a hockey game"}}],
      ["Ilya","you go to sleep. I am busy with cat",{"reply":5}],
      ["Ilya","",{"vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","vidMode":"real","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true}],
      ["Ilya","",{"voice":"0:14"}],
      ["Ilya","she is [[мурлычет|purring]] so loud"],
      ["Shane","what if I skate to the wrong bench tomorrow"],
      ["Ilya","then Pike sends you back. he promised me"],
      ["Shane","call me?"],
      ["Ilya","",{"call":"video","callLen":"9 min"}],
      ["Shane","now go to sleep",{"status":"Read 12:04 AM"}],
      ["typing","",{"by":"Ilya","anim":true}]
    ]
  },
  {
    label: "iMessage: a group chat",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"Scott","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png","alt":"Profile picture of Scott Hunter"},{"name":"Max","colour":"2","showInitials":true},{"name":"Ryan","colour":"3","showInitials":true},{"name":"Wyatt","colour":"4","showInitials":true}],
    chat: {"type":"imsg","pov":"Shane","group":true,"title":"gays and europeans (and hayden)","sub":"iMessage group","bar":"typed","barText":"he cried because he scored. happy tears","barMic":false,"cursor":true,"gpTwo":true,"faces":["Ilya","Hayden"],"picDesc":"","altPics":""},
    msgs: [
      ["sys","Today 6:12 AM"],
      ["Hayden","day two of camp. who's awake"],
      ["Scott","unfortunately me"],
      ["Shane","been up since 5. the cones are in my car",{"edited":true}],
      ["Max","do we have enough pucks or do I need to stop by the rink office"],
      ["Max","also some kid left a mouthguard in my bag yesterday. gross"],
      ["Shane","can't check, the signal in this rink is terrible",{"sms":true}],
      ["Shane","did they change the wifi password?",{"sms":true}],
      ["Ryan","I've got the pucks. and the juice boxes from Yuna"],
      ["Ryan","",{"call":"voice","missed":true,"callLen":"6:42 AM","callBack":true}],
      ["Ryan","sorry. that was my pocket"],
      ["sys","Lily added Wyatt to the conversation"],
      ["Wyatt","👋"],
      ["Wyatt","why is it called that. I'm not either of those"],
      ["Ilya","you are goalie. goalies are their own country"],
      ["Scott","reminder that nobody is letting Roz run the drills again",{"reacts":[["Shane","😂"],["Hayden","‼️"],["Ryan","👍"]]}],
      ["Shane","the kids loved it though",{"reacts":[["Ilya","❤️"],["Scott","👎"]]}],
      ["Ilya","they loved me. I am the fun coach",{"edited":true}],
      ["Max","you made a nine year old cry"],
      ["Wyatt","I thought I was gonna be the fun coach.",{"reacts":[["Ilya","👎"]]}],
      ["typing","",{"by":"Ilya","anim":false}]
    ]
  },
  {
    label: "WhatsApp: a one-to-one chat",
    cast: [{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"wa","pov":"Shane","header":"bar","picDesc":"","altPics":"","grpBg":true},
    msgs: [
      ["sys","YESTERDAY"],
      ["Ilya","you are still awake?",{"time":"23:41","tick":""}],
      ["Shane","unfortunately",{"time":"23:42"}],
      ["Shane","can't stop thinking about tomorrow",{"time":"23:42"}],
      ["Ilya","you will be great. you are always great. is very annoying",{"time":"23:43","waReacts":"❤️","tick":""}],
      ["sys","TODAY"],
      ["Shane","it's done. I told them I'm not signing. I'm alive",{"time":"14:05","edited":true}],
      ["Ilya","tell me everything. or come to my house. i have no plans",{"time":"14:05","tick":""}],
      ["Shane","after I eat. and after I stop thinking about playing against them",{"time":"14:06","reply":7}],
      ["Ilya","I am proud of you, [[мой помидор|my tomato]]. was very hard",{"time":"14:07","tick":"","reply":6}],
      ["Ilya","",{"time":"14:08","tick":"","voice":"0:47"}],
      ["Ilya","",{"time":"14:09","tick":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Video: Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree"}],"vidMode":"still"}],
      ["Ilya","Zamboni is also proud",{"time":"14:09","tick":""}],
      ["Shane","Izzy. Her name is Izzy.",{"time":"14:10","reply":11}],
      ["Ilya","Haas sends this from his Worlds camp. whole Swiss room is jealous of Canada's new stuff.",{"time":"14:12","tick":"","link":{"url":"fakehockeynews.com","title":"New Canada Hockey Designs announced","desc":"After the popularity of their last Olympic Design, Hockey Canada is looking...","img":"https://images.squidge.org/images/2026/12/23/canada-fleece.jpg","alt":"White Fleece, with a red Canada in all caps embroidered across the back.","top":"img"}}],
      ["Ilya","also people need to stop playing the gay songs at hockey games. they cannot be mad at us and play tATu",{"time":"14:13","tick":"","link":{"url":"archive.org","title":"All The Things She Hockey","imgdesc":"Video: a fan edit of Shane and Ilya on the ice, set to 'All The Things She Said'","video":"https://archive.org/embed/all-the-things-she-hockey"}}],
      ["Shane","🙄",{"time":"14:15","big":true}],
      ["Shane","",{"time":"14:20","link":{"url":"https://recipes.example.com/pierogi","title":"Pierogi from Scratch","desc":"Easier than you think","imgdesc":"The page's picture: a plate of golden fried pierogi with sour cream","showUrl":true}}],
      ["Shane","I'll come over if you get the ingredients for this. if that's what you want",{"time":"14:20"}],
      ["Ilya","",{"time":"14:22","waReacts":"😍","tick":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat4.jpg","alt":"Izzy, a black and white cat, sitting in an open red suitcase"}]}],
      ["Ilya","she says she wants pierogi too",{"time":"14:24","tick":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"}]}],
      ["typing","",{"by":"Ilya","anim":false}]
    ]
  },
  {
    label: "WhatsApp: a group chat",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"Jackie Pike","colour":"9","showInitials":true}],
    chat: {"type":"wa","pov":"Ilya","group":true,"title":"Dinner","sub":"Rose, Jane, Hayden, You","header":"bar","gp":{"colour":"5","showInitials":true,"initials":"D","pic":"","alt":"","land":false},"picDesc":"","altPics":""},
    msgs: [
      ["sys","TODAY"],
      ["sys","Rose created group \"Dinner\""],
      ["Rose","DINNER PARTY. my place, saturday at 7 🥂",{"time":"09:12","tick":"","waNo":true}],
      ["Rose","I'm doing the lamb!!! everyone has to come",{"time":"09:12","waReacts":"🎉","waCount":"2","tick":"","waNo":true}],
      ["Ilya","who is this number. are you selling something. I am interested",{"time":"09:12"}],
      ["Rose","it's ROSE. Some asshole leaked my number so I had to get a new everything. save me",{"time":"09:13","tick":"","waNo":true}],
      ["Hayden","should I bring the kids?",{"time":"09:13","tick":""}],
      ["Hayden","",{"time":"09:13","tick":"","call":"voice","missed":true}],
      ["Ilya","yes. they are better company than you",{"time":"09:14","waReacts":"❤️ 😂","waCount":"3","reply":6}],
      ["Shane","be nice",{"time":"09:15","tick":"","reply":8}],
      ["Ilya","what do we bring?",{"time":"09:16","reply":3}],
      ["Rose","",{"time":"09:18","tick":"","photos":[{"desc":"Photo of a bottle of red wine with a gold label and a very long French name"},{"desc":"Photo of the same bottle, held up next to Rose's very pleased face"}],"waNo":true}],
      ["Ilya","Shane will not drink this. more for me",{"time":"09:20"}],
      ["Shane","",{"time":"09:21","tick":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish","land":true},{"desc":"Photo of a lunchbox with a label: SHANE. NOT FOR SHARING"},{"url":"https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg","alt":"Roast chicken and vegetables on a plate","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg","alt":"A glass bowl full of strawberries"}]}],
      ["Shane","I'm bringing my own. it's not personal",{"time":"09:21","tick":""}],
      ["Rose","it's a little personal",{"time":"09:22","tick":"","waNo":true}],
      ["Hayden","",{"time":"09:24","tick":"","vDesc":"Video: a fan edit of Shane and Ilya on the ice, set to 'All The Things She Said'","dcVideoSrc":"https://archive.org/embed/all-the-things-she-hockey","dcVideoTitle":"All The Things She Hockey","vVert":false,"vidMode":"real"}],
      ["Hayden","the twins found this. they want to know why uncle Ilya is in a music video",{"time":"09:24","tick":""}],
      ["Ilya","is art. show them again. tell them uncle Ilya did all his own stunts",{"time":"09:25"}],
      ["Hayden","",{"time":"09:26","tick":"","contact":"Jackie Pike"}],
      ["Hayden","Rose, that's Jackie. she wants to bring dessert. Ilya already texts her more than I do",{"time":"09:26","tick":""}],
      ["typing","",{"by":"Rose","anim":true,"waNo":true}]
    ]
  },
  {
    label: "WhatsApp: a chat with calls and your own wallpaper",
    cast: [{"name":"Yuna","profile":"yuna"},{"name":"Shane","profile":"shane"}],
    chat: {"type":"wa","pov":"Shane","sub":"last seen today at 10:04","bar":"typed","barText":"can you make the pierogi? the ones with the potato and cheese","bg":"custom","header":"bar","wall":"https://images.squidge.org/images/2026/12/23/canada-fleece.jpg","cursor":true,"picDesc":"","altPics":"","grpBg":true},
    msgs: [
      ["sys","TODAY"],
      ["Yuna","",{"time":"09:40","tick":"","call":"video","missed":true}],
      ["Shane","",{"time":"09:47","tick":"","call":"voice","callLen":"44 secs"}],
      ["Yuna","Sunday. Six sharp. You are both coming.",{"time":"10:02","tick":""}],
      ["Shane","Yes. Both of us",{"time":"10:03"}],
      ["Shane","Reminder: the rink is closed on Sunday, so no practice",{"time":"10:05","tick":"delivered","fwd":true}],
      ["Shane","",{"time":"10:06","tick":"delivered","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"},{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat4.jpg","alt":"Izzy, a black and white cat, sitting in an open red suitcase"}]}],
      ["Shane","she misses you",{"time":"10:07","tick":"sent"}]
    ]
  },
  {
    label: "Grindr: a chat",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Matteo","colour":"8","showInitials":true}],
    chat: {"type":"gr","pov":"Matteo","sub":"85 meters away","bar":"typed","barText":"by the bar. green shirt","grHead":true,"meLabel":"","picDesc":"","altPics":""},
    msgs: [
      ["sys","Thu, Jun 17"],
      ["Matteo","You're in the café by the rink?",{"grTail":""}],
      ["Matteo","You're basically looking right at me",{"time":"3:41PM","grTail":""}],
      ["Luca","lol are you watching me right now",{"time":"3:42PM","grTail":"","grLike":true}],
      ["Matteo","Yes. You have {{Senfsosse|mustard}} on your sleeve",{"time":"3:43PM","reply":3,"grTail":""}],
      ["grtap","Luca tapped you"],
      ["Matteo","",{"time":"3:44PM","photos":[{"desc":"A selfie: one raised eyebrow and a coffee cup"}],"grMap":false,"grOnce":true,"grTail":""}],
      ["Luca","[[nöd schlächt|not bad]]",{"time":"3:44PM","grTail":""}],
      ["Matteo","you play? or just watch",{"grTail":""}],
      ["Luca","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurred photo of a hockey game","land":true}],"grMap":false,"grTail":""}],
      ["Luca","a bit",{"time":"3:46PM","grTail":""}],
      ["Luca","",{"vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true,"vidMode":"real","grOldVid":false,"grMap":false,"grTail":""}],
      ["Luca","also this is my cat. she lives in Canada, long story",{"time":"3:47PM","grTail":""}],
      ["Matteo","",{"photos":[{"desc":"Location: the café by the rink, Oerlikon"}],"grMap":true,"grTail":""}],
      ["Matteo","Come say hi properly",{"time":"3:48PM","grTail":""}]
    ]
  },
  {
    label: "Grindr: a profile",
    cast: [{"name":"Luca","profile":"luca"}],
    chat: {"type":"grprof","pov":"","sub":"85 meters away","from":"Luca","grPills":[{"icon":"flame","text":"Tapped you 1min ago"},{"icon":"eye","text":"Viewed you 10min ago"}],"grPics":[{"grImg":"https://images.squidge.org/images/2026/12/16/LucaGrindr2.png","grAlt":"Luca Haas, shirtless, gym mirror selfie","grLand":false},{"grImg":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","grAlt":"Luca's third photo: Izzy, a black and white cat, holding out a paw on a cat tree","grLand":true}],"grTag":"For You 23:59","grImg":"https://images.squidge.org/images/2026/12/15/LucaGrindr.jpg","grAlt":"Luca Haas, shirtless, by the sea","grLand":false,"grAge":"21","grLines":"Hockey fan · 180 cm | 77 kg | Toned","grFoot":true,"grMinus":true,"grTapBtn":true,"grChatBtn":true,"grBarPh":"","altPics":""},
    msgs: [
    ]
  },
  {
    label: "Grindr: people nearby",
    cast: [{"name":"Matteo","colour":"8","showInitials":true}],
    chat: {"type":"grgrid","pov":"Matteo","grViews":"12","grFilterBar":true,"grRowSub":"Refreshes in 23:59","grBoost":true,"grNav":true,"picDesc":"","altPics":"","grpMore":false},
    msgs: [
      ["","",{"grRow":"foryou","grImg":"https://images.squidge.org/images/2026/12/16/grindr1.png","grAlt":"Shirtless, cross necklace, in a field","grLand":false,"grName":"Nico","grCount":"","grOnline":false,"grFav":false,"grNew":false}],
      ["","",{"grRow":"foryou","grImg":"https://images.squidge.org/images/2026/12/16/grindr6.png","grAlt":"Shirtless on a beach with a paddleboard","grLand":false,"grName":"Kai","grCount":"","grOnline":true,"grFav":false,"grNew":false}],
      ["","",{"grRow":"foryou","grImg":"https://images.squidge.org/images/2026/12/16/grindr7.png","grAlt":"Shirtless, dog-tag necklace","grLand":false,"grName":"Leo","grCount":"","grOnline":false,"grFav":false,"grNew":false}],
      ["","",{"grRow":"","grImg":"https://images.squidge.org/images/2026/12/15/LucaGrindr.jpg","grAlt":"Luca Haas, shirtless, by the sea","grLand":false,"grName":"Luca","grCount":"","grOnline":true,"grFav":true,"grNew":false}],
      ["","",{"grRow":"","grImg":"https://images.squidge.org/images/2026/12/16/grindr4.png","grAlt":"Shirtless gym body, dark background","grLand":false,"grName":"Marco","grCount":"","grOnline":true,"grFav":false,"grNew":true}],
      ["","",{"grRow":"","grImg":"https://images.squidge.org/images/2026/12/16/grindr5.png","grAlt":"Shirtless in a cap, holding a drink","grLand":false,"grName":"Jonas","grCount":"","grOnline":true,"grFav":false,"grNew":false}],
      ["","",{"grRow":"","grImg":"https://images.squidge.org/images/2026/12/16/grindr3.png","grAlt":"Shirtless with a beard, towel round his waist","grLand":false,"grName":"Julio","grCount":"3","grOnline":false,"grFav":false,"grNew":true}],
      ["","",{"grRow":"","grImg":"https://images.squidge.org/images/2026/12/16/grindr2.png","grAlt":"Smiling, checked shirt, black and white","grLand":false,"grName":"DJ","grCount":"","grOnline":true,"grFav":false,"grNew":false}],
      ["","",{"grRow":"","grDesc":"A photo of a man holding a fish","grName":"Sam","grCount":"","grOnline":false,"grFav":false,"grNew":false}]
    ]
  },
  {
    label: "Twitter/X: a timeline of tweets",
    cast: [{"name":"Yuna","profile":"yuna"},{"name":"Ilya","profile":"ilya"},{"name":"Hockey Fan","colour":"6","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Profile picture of hockeyfan, a blurred photo of a hockey game","handle":"hockeyfan"},{"name":"Scott Hunter","colour":"7","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png","handle":"SHunter"},{"name":"Shane Hollander is my babygirl","colour":"10","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/Goalie.png","alt":"Profile picture of SharksSwim, a hockey goalie","handle":"SharksSwim"},{"name":"Pace Off","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Profile picture of Pace_Off_Puckers, a hockey goal","handle":"Pace_Off_Puckers"},{"name":"Montreal Sports Desk","colour":"4","showInitials":true,"handle":"MTLSportsDesk"},{"name":"hayley","colour":"2","showInitials":true,"handle":"hockeyhayley"},{"name":"Geri","colour":"2","showInitials":false,"handle":"Geronimum"}],
    chat: {"type":"twfeed","pov":"Ilya","tabs":"NHL Official\nHockey Twitter","povCls":true,"picDesc":"","altPics":"","grpTop":true},
    msgs: [
      ["Ilya","Season is finished. [[Спасибо, Оттава|Thank you, Ottawa]] even if we didn't make playoffs. Now I sleep for a week",{"time":"12m","reposts":"1.1K","likes":"19K","replies":"214","views":"402K","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}],
      ["Hockey Fan","Can't believe that overtime goal.",{"time":"2h","reposts":"3","likes":"13","replies":"1","views":"351","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":true,"hasLink":false,"nameSpan":false,"noLabel":false,"vidMode":"still","vPic":"https://images.squidge.org/images/2026/12/05/Goal.png","vAlt":"Video: the overtime goal, filmed off the TV","vLand":false}],
      ["Scott Hunter","{{no comment.|mad as hell that he might have to be nice to Ilya Rozanov now}} <<#NoComment>>",{"time":"5m","verified":true,"qName":"Reporter","qHandle":"sportsdesk","qText":"News sources have been reaching out to Scott Hunter to comment on the recent outing of Shane Hollander and Ilya Rozanov.","note":"Readers added context: Scott Hunter is the first openly gay hockey player in the league. <<wikipedia.org/scott-hunter>>","reposts":"912","likes":"8,204","replies":"77","views":"222K","saveClick":true,"hasPoll":false,"hasQuote":true,"hasNote":true,"hasPics":false,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false}],
      ["Yuna","Cat sitting again.",{"time":"2h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat1.jpg","alt":"Izzy, a black and white cat, staring through a gap between a screen and a desk, with blue sky behind","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"},{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true},{"desc":"A photo of a black and white tail disappearing into an open fridge"}],"label":"Only people in @MetrosMomager's Twitter Circle can see this Tweet.","likes":"41","replies":"3","views":"512","saveClick":true,"likeClick":false,"noRepost":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}],
      ["Shane Hollander is my babygirl","My Captain.",{"time":"2h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/captainmack.jpg","alt":"Mack in Canada's red jersey and black helmet, surrounded by sparkles, a red vignette, and hearts containing the Canadian flag"}],"likes":"13","replies":"3","views":"28","saveClick":true,"locked":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"nameSpan":true,"noLabel":false}],
      ["Pace Off","Last Voyageurs game of the regular season and <<@ShaneHollanderHockeyPlayer>> looks miserable.",{"time":"3h","photos":[{"desc":"Shane Hollander looking tired at a press conference"}],"reposts":"402","likes":"2.4K","replies":"88","views":"61K","saveClick":true,"likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false}],
      ["Montreal Sports Desk","Voyageurs captain Shane Hollander skips media day, fuelling speculation that he is on the outs with Voyageurs management after the leaked video.",{"time":"3h","photos":[{"desc":"An empty chair behind a table of microphones, with a Voyageurs name card"}],"link":{"url":"mtlsportsdesk.example/voyageurs-media-day","showUrl":true,"title":"Hollander a no-show at media day, again","desc":"The captain was seen leaving by the back door with a green smoothie.","img":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurred photo of a hockey game"},"label":"Promoted","reposts":"96","likes":"517","replies":"240","views":"48K","saveClick":true,"likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":true,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Hockey Fan","whoever made this edit owes me a new heart",{"time":"1h","reposts":"19","likes":"210","replies":"5","vUrl":"https://archive.org/embed/all-the-things-she-hockey","vTitle":"All The Things She Hockey","vDesc":"Video: a fan edit of Shane and Ilya on the ice, set to 'All The Things She Said'","views":"4K","saveClick":true,"likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":true,"hasLink":false,"nameSpan":false,"noLabel":false,"vVert":false}],
      ["hayley","my cat has watched every Voyageurs game this season. she has opinions",{"time":"18h","photos":[{"desc":"A grey cat asleep in front of a TV showing a hockey game"},{"desc":"The same cat, awake, with one paw on the screen"},{"desc":"The cat with her back turned to the final score"}],"verified":true,"reposts":"8","likes":"61","replies":"3","views":"1.2K","saveClick":true,"fan":"Fan account","fanMask":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Hockey Fan","Who's got the cup this year?",{"time":"1d","reposts":"1","likes":"9","replies":"2","poll":"Montreal 75%\nNew York 25%","pollinfo":"97 votes · Final results","views":"260","saveClick":true,"likeClick":false,"hasPoll":true,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false,"pollKind":"results"}],
      ["Geri","Rink at night vs rink in the morning. Guess which one I prefer",{"time":"4h","photos":[{"desc":"A photo of the empty rink at night"},{"desc":"A photo of the same rink at 6am, full of children in helmets"}],"reposts":"145","likes":"1.2K","replies":"31","warn":true,"views":"22K","saveClick":true,"likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false,"picDesc":""}]
    ]
  },
  {
    label: "Twitter/X: a tweet and its replies",
    cast: [{"name":"Stan","profile":"stan"},{"name":"Jack Zimmerman","profile":"zim"},{"name":"Holster","profile":"holster"},{"name":"Rose","profile":"rose"},{"name":"Sam","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Profile picture of samthecat, a black and white cat screaming at the camera","handle":"samthecat"}],
    chat: {"type":"twthread","pov":"Jack Zimmerman","povCls":false,"altPics":""},
    msgs: [
      ["Jack Zimmerman","Reminder to everyone that there could be (and likely are) queer players on many other teams out there that are watching this closely. Thoughts go out to them. <<#HunterShortlist>> <<@SHunter>>",{"time":"3h","date":"8:23 AM · 11 May 21","reposts":"580","likes":"2,615","replies":"10","liked":true,"reposted":true,"views":"71K","saved":true,"likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}],
      ["Holster","I played all through college with a guy whose boyfriend was also on the team. That man now plays professionally. This is not the whole story of queer hockey.",{"time":"2h","reply":0,"likes":"12","replies":"1","views":"324","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}],
      ["Sam","this is lovely. anyway feed me",{"time":"1h","reply":1,"likes":"3","views":"81","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"nameSpan":false,"noLabel":false}],
      ["Stan","Settle something for me while we're all here. Who's got the cup this year?",{"time":"45m","reply":0,"reposts":"2","likes":"9","replies":"4","poll":"Montreal 58%\nNew York 31%\nToronto 11%","pollinfo":"179 votes · 13 minutes left","views":"243","saveClick":true,"pollTap":true,"pollVote":"pick","hasPoll":true,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noLabel":false,"pollKind":"tap","pollPick":[["58","31","11"],["58","31","11"],["58","31","11"]],"pollPickInfo":["","",""],"picDesc":""}],
      ["Rose","The Ottawa crowd last night 🏳️‍🌈",{"time":"30m","reply":0,"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat1.jpg","alt":"Izzy, a black and white cat, staring through a gap between a screen and a desk, with blue sky behind","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"}],"likes":"31","views":"837","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}],
      ["Stan","Rose those are cats.",{"time":"20m","reply":4,"likes":"57","replies":"1","views":"1.5K","saveClick":true,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noLabel":false,"picDesc":""}]
    ]
  },
  {
    label: "Twitter/X: a one-to-one DM",
    cast: [{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"twdm","pov":"Ilya","bg":"sky","nav":true,"badge":"3","barMic":false,"picDesc":"","altPics":"","grpBg":true},
    msgs: [
      ["sys","Thu 17 Sep at 22:14"],
      ["Shane","",{"call":"voice","missed":true,"callBack":true}],
      ["Shane","saw your tweet"],
      ["Ilya","it was meant to be funny"],
      ["Shane","it wasn't"],
      ["Ilya","it was a little bit funny",{"edited":true,"editedFrom":"it was the funniest thing I have ever tweeted"}],
      ["Shane","ok it was a little bit funny",{"waReacts":"😏","waCount":"1"}],
      ["Ilya","I am always funny",{"waReacts":"🙄","waCount":"1"}],
      ["Ilya","",{"call":"video","callLen":"4 min"}],
      ["sys","Today 09:02"],
      ["Shane","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg","alt":"Roast chicken and vegetables on a plate","land":true}]}],
      ["Ilya","",{"photos":[{"desc":"A photo of Ilya pulling a face at the camera"},{"desc":"Another photo of Ilya pulling an even worse face"}]}],
      ["Shane","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Video: the goal Ilya was tweeting about, filmed off the TV"}],"vidMode":"still"}],
      ["Ilya","",{"vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","vidMode":"real","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true}],
      ["Ilya","new rookie has a cat. she does not respect me. I call her {{Zamboni|Her name is Izzy. He knows this}}"],
      ["Shane","read this before you tweet again <<nhl.com/news/rivalry-week>>",{"link":{"url":"nhl.com","title":"Rivalry week: the five games to watch","img":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurred photo of a hockey game"}}],
      ["Ilya","you laughed. I heard you. [[спокойной ночи|good night]]",{"reply":4}],
      ["Ilya","",{"status":"Seen","voice":"0:02","statusIn":false}],
      ["typing","",{"by":"Shane","anim":false}]
    ]
  },
  {
    label: "Twitter/X: a group DM",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"Scott","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png","alt":"Profile picture of Scott Hunter"}],
    chat: {"type":"twdm","pov":"Ilya","group":true,"title":"Rookie Dinner","bar":"typed","barText":"still not agreeing","gp":{"colour":"3","showInitials":true,"initials":"RD","pic":"","alt":"","land":false},"nav":true,"badge":"3","barMic":false,"cursor":true,"picDesc":"","altPics":""},
    msgs: [
      ["sys","Today 18:55"],
      ["Hayden","are we still going out?"],
      ["Hayden","Jackie says I'm allowed"],
      ["Scott","newest coach buys. I know. I've been told four times"],
      ["Shane","no. Ilya is paying",{"waReacts":"👍 😂","waCount":"3"}],
      ["Ilya","I did not agree to this",{"reply":4}],
      ["Scott","you did, actually. there are witnesses",{"statusIn":false}],
      ["typing","",{"by":"Ilya","anim":true}]
    ]
  },
  {
    label: "Classic Twitter 2012-15: a timeline",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Stan","profile":"stan"},{"name":"Jack Zimmerman","profile":"zim"},{"name":"Rose","profile":"rose"},{"name":"Bears Fans For Rozanov Forever And Ever","colour":"6","showInitials":true,"handle":"BearsForRozanov"}],
    chat: {"type":"twfeed","pov":"Stan","bar":"none","era":"tw2012","twcBird":true,"twcNav":true,"altPics":"Luca: juniors","grpTop":true,"grpMore":true},
    msgs: [
      ["Stan","Shane Hollander on the ice at Voyageurs practice today. Third year in and he still looks faster than everyone <<#hockey>>",{"time":"33m","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"noLabel":true,"details":true,"picDesc":""}],
      ["Jack Zimmerman","Rookie camp is officially open and someone has already lost a skate. Not a pair. One skate",{"time":"1h","label":"Retweeted by Holster","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"nameSpan":false,"noLabel":false,"labelIcon":"","picDesc":""}],
      ["Luca","[[d Izzy cha jetzt de Chüelschrank ufmache. hilfe|Izzy can open the fridge now. help]] <<twitpic.com/c4tfr1dg3>>",{"time":"2h","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Bears Fans For Rozanov Forever And Ever","Rozanov is arguing with a blogger about who is faster. Captain material",{"time":"2h","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Rose","Table read done. Coffee count: four. Scenes I cried in: also four",{"time":"3h","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"noLabel":true,"picDesc":""}]
    ]
  },
  {
    label: "Classic Twitter 2012-15: a tweet and its replies",
    cast: [{"name":"Stan","profile":"stan"},{"name":"Jack Zimmerman","profile":"zim"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"twthread","pov":"Stan","barText":"Reply to Ilya","era":"tw2012","app":"app","twcBird":false,"twcNav":true,"altPics":""},
    msgs: [
      ["Stan","Shane Hollander on the ice at Voyageurs practice today. Third year in and he still looks faster than everyone <<#hockey>>",{"time":"33m","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"noLabel":true,"picDesc":""}],
      ["Ilya","<<@PuckStan>> he is not that fast. I have seen faster. I am faster",{"big":true,"date":"9/17/13, 2:26 PM","reposts":"11","likes":"17","liked":true,"reposted":true,"views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"noLabel":true,"twcShare":false,"picDesc":""}],
      ["Jack Zimmerman","<<@irozanov>> <<@PuckStan>> said the man who fell over at the blue line yesterday",{"time":"16m","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Stan","<<@irozanov>> {{sure mate|Stan has the clip saved. He will post it in 2017}}",{"time":"9m","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":true,"chain":false,"noLabel":true,"picDesc":""}]
    ]
  },
  {
    label: "Classic Twitter 2016-19: a timeline",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Stan","profile":"stan"},{"name":"Jack Zimmerman","profile":"zim"},{"name":"Holster","profile":"holster"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Montreal Sports Desk","colour":"4","showInitials":true,"handle":"MTLSportsDesk"}],
    chat: {"type":"twfeed","pov":"Shane","bar":"none","badge":"3","era":"tw2016","twcBird":false,"twcNav":true,"picDesc":"","altPics":"Luca: juniors"},
    msgs: [
      ["Jack Zimmerman","Rookie camp is officially open and someone has already lost a skate. Not a pair. One skate. <<#preseason>>",{"time":"3h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurry photo of rookie camp on the ice"},{"url":"https://images.squidge.org/images/2026/12/05/Goalie.png","alt":"A goalie in full kit at rookie camp"},{"desc":"One skate, on its own, on an empty bench"}],"label":"Shane Hollander Retweeted","reposts":"52","likes":"310","replies":"14","reposted":true,"views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":false,"labelIcon":"","nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Montreal Sports Desk","Voyageurs captain Shane Hollander skips media day. Again.",{"time":"2h","photos":[{"desc":"An empty chair behind a table of microphones, with a Voyageurs name card"}],"link":{"url":"mtlsportsdesk.example/hollander-media-day","showUrl":true,"title":"Hollander a no-show at media day","img":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"A blurred photo of a hockey game"},"reposts":"41","likes":"132","replies":"64","views":"-","likeClick":false,"hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":true,"noMenu":false,"chain":false,"nameSpan":false,"noLabel":false,"picDesc":""}],
      ["Holster","nearly lost my lunch watching Shane try and swing a baseball bat",{"time":"33m","photos":[{"desc":"Shane mid-swing at a charity softball game, eyes shut"},{"desc":"The bat, in the air, a long way from Shane"}],"reposts":"27","likes":"173","replies":"7","views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":true,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":true,"noLabel":true,"picDesc":""}],
      ["Rose","now you know how it feels watching you try to play defence",{"time":"27s","reposts":"1","likes":"8","liked":true,"views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":false,"noLabel":true,"replying":"@HolsterInLaw","picDesc":""}],
      ["Luca","[[d Izzy het hüt kei Luscht uf Training|Izzy doesn't feel like practice today]]",{"time":"4h","label":"Stan Retweeted","reposts":"6","likes":"48","replies":"2","vUrl":"https://archive.org/embed/izzy-unbothered","vTitle":"Izzy, unbothered","vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":true,"hasLink":false,"noMenu":false,"chain":false,"labelIcon":"","nameSpan":false,"noLabel":false,"vidMode":"","vVert":true,"picDesc":""}],
      ["Stan","If there's one thing I've learnt it's that you're always right",{"time":"5h","label":"Rose Landry liked","qName":"Zim","qHandle":"ZimBits","qText":"Biggest robbery of the preseason. That was offside and everyone in the building knew it","reposts":"160","likes":"593","replies":"21","views":"-","hasPoll":false,"hasQuote":true,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":false,"labelIcon":"like","noLabel":true,"picDesc":""}]
    ]
  },
  {
    label: "Classic Twitter 2016-19: a tweet and its replies",
    cast: [{"name":"Stan","profile":"stan"},{"name":"Jack Zimmerman","profile":"zim"},{"name":"Holster","profile":"holster"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"twthread","pov":"Stan","badge":"3","era":"tw2016","app":"app","twcBird":false,"twcNav":true,"altPics":""},
    msgs: [
      ["Stan","If there's one thing I've learnt it's that you're always right",{"time":"5m","qName":"Zim","qHandle":"ZimBits","qText":"Biggest robbery of the preseason. That was offside and everyone in the building knew it","reposts":"160","likes":"593","replies":"21","views":"-","hasPoll":false,"hasQuote":true,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":true,"noLabel":true,"picDesc":""}],
      ["Jack Zimmerman","love you too, Stan",{"big":true,"date":"10:09 PM · 9/26/17 · Twitter for iPhone","reposts":"88","likes":"1,204","views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":false,"nameSpan":false,"noLabel":false,"replying":"@PuckStan","picDesc":""}],
      ["Holster","this is the most romantic thing that has ever happened on this website",{"time":"2m","likes":"42","replies":"1","views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":false,"hasLink":false,"noMenu":false,"chain":false,"noLabel":true,"replying":"@ZimBits @PuckStan","picDesc":""}],
      ["Ilya","{{it was not offside|It was offside. He knows. Hollander scored on the power play after}}",{"time":"1m","reposts":"2","likes":"9","replies":"4","views":"-","hasPoll":false,"hasQuote":false,"hasNote":false,"hasPics":false,"hasVideo":true,"hasLink":false,"noMenu":false,"chain":false,"noLabel":true,"replying":"@ZimBits @PuckStan","vidMode":"still","vPic":"https://images.squidge.org/images/2026/12/05/Goal.png","vAlt":"Video: the goal again, slowed right down, with the blue line circled","vLand":false,"picDesc":""}]
    ]
  },
  {
    label: "Instagram: a feed",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Yuna","profile":"yuna"},{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"scott.h","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/20/scott-hunter-pfp-1.png","alt":"Profile picture of Scott Hunter"},{"name":"jane_t","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/07/lilac.jpg","alt":"Profile picture of jane_t","land":true},{"name":"Sam the Cat","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Profile picture of Sam, a black and white cat screaming at the camera"},{"name":"Ash","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/07/waterlily.jpg","alt":"Profile picture of Ash, a close-up photo of a water lily","land":true},{"name":"David Hollander","colour":"4","showInitials":true},{"name":"kip.grady","colour":"7","initials":"KG","showInitials":true},{"name":"gemma_bakes","colour":"5","initials":"GB","showInitials":true},{"name":"ML","colour":"10","initials":"ML","showInitials":true}],
    chat: {"type":"igfeed","pov":"Ilya","stories":"Rose (close)\nShane\nLuca\nscott.h","igNav":false,"igScript":false,"igAppIcon":false,"igIcon":"heart","altPics":"","grpTop":true,"grpStories":true},
    msgs: [
      ["Rose","made enough for the whole committee. nobody came. <<#galaprep>>",{"time":"20 minutes ago","photos":[{"desc":"A photo of a very large lasagne, with one corner already missing"}],"likes":"312","likeClick":false,"likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"","noStats":false,"noSave":true,"noShare":false,"cmCount":"2","likesCount":"","capName":"RoseLandry","comments":"ilya.r: I am coming now","picDesc":""}],
      ["Ilya","imagine him in this jersey 🥵 <<#shanehollander>>",{"time":"3 hours ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/captainmack.jpg","alt":"Canada's captain at the Worlds in his red jersey and black helmet, surrounded by sparkles, a red vignette, and hearts containing the Canadian flag"}],"acc":"shanewife","reposts":"12","likes":"2,431","likesLine":"faces","faces":["jane_t","Sam the Cat","Ash"],"follow":"link","story":true,"noCut":true,"song":true,"under":"Boney M. - Rasputin","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"84","likedBy":"jane_t","capName":"hollanderswife","viewAll":true,"comments":"jane_t: the SONG. who are you\nash.lilies: third post today. I respect it","picDesc":""}],
      ["Shane","saturday meal prep with my favourite sous chefs 🍓 <<#mealprep>>",{"time":"2 hours ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish"},{"url":"https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg","alt":"Roast chicken and vegetables on a plate"},{"url":"https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg","alt":"A glass bowl full of strawberries"}],"likes":"18.6K","likesLine":"none","tags":[["Ilya","none",false,false,true,"Ilya Rozanov"],["Yuna","following",false,false,true,"Yuna Hollander"],["David Hollander","follow",false,true,false,""]],"follow":"","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"402","capName":"shanehollanderhockeyplayer","comments":"ilya.r: I ate the strawberries. sorry","picDesc":""}],
      ["Ilya","{{Zamboni|Her name is still Izzy, Ilya is just stubborn}} is on my desk again. Haas, your cat does not respect captain",{"time":"1 hour ago","likes":"41.2K","vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","likesLine":"none","follow":"","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"real","noStats":false,"noSave":false,"noShare":false,"cmCount":"933","capName":"ilya.r","comments":"HockeyHaas: [[isch sie brav?|is she being good?]] also she looks fat. no more cheese","picDesc":"","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true}],
      ["scott.h","patio's open. thank you all for coming",{"time":"2 hours ago","photos":[{"desc":"A photo of a bar patio strung with lights, with a queue round the block"}],"verified":true,"likes":"1,207","liked":true,"saved":true,"likesLine":"none","follow":"","story":false,"song":false,"under":"New York, New York","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"40","capName":"","comments":""}],
      ["Hayden","saturday skate. the crew is ready, the coffee is not",{"time":"1 hour ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus"}],"likes":"3,482","likesLine":"none","follow":"button","story":false,"noCut":true,"song":false,"under":"Montreal, Quebec","vidMode":"still","noStats":false,"noSave":false,"noShare":false,"cmCount":"156","capName":"","more":true,"comments":"","picDesc":""}],
      ["Shane","pierogi night. the kitchen will probably recover\nAlso don't listen to Ilya when he says the recipe is a secret: it's written on the back of the flour",{"time":"3 hours ago","photos":[{"desc":"A tall photo of Shane and Ilya in matching aprons, both covered in flour"}],"likes":"52.3K","likesLine":"none","collabs":[["Ilya",false]],"follow":"","shape":"portrait","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"1,876","capName":"shanehollanderhockeyplayer","comments":"","picDesc":""}],
      ["kip.grady","my favourite husband, but you never know when you'll need blackmail material.",{"time":"5 hours ago","photos":[{"desc":"A photo of a man asleep on a sofa, one sock half off, with a hockey game still on the TV"}],"likes":"38","likeClick":false,"locked":true,"likesLine":"none","follow":"","shape":"sq","story":false,"song":false,"under":"New York, New York","vidMode":"","noStats":false,"noSave":true,"noShare":false,"cmCount":"3","capName":"","comments":"","picDesc":""}],
      ["gemma_bakes","it's a puck. it's bread. it's a pread <<#sourdough>>",{"time":"1 hour ago","photos":[{"desc":"A photo of a sourdough loaf shaped like a hockey puck"}],"likesLine":"faces","faces":["Sam the Cat","Ash","ML"],"follow":"","story":false,"song":false,"under":"Toronto, Ontario","vidMode":"","noStats":true,"noSave":false,"noShare":false,"likedBy":"samthecat","capName":"","comments":"ash.lilies: please never say pread again\nmarlavender: pread 🏒","picDesc":""}]
    ]
  },
  {
    label: "Instagram: a post with comments",
    cast: [{"name":"Rose","profile":"rose"}],
    chat: {"type":"igone","pov":"","altPics":""},
    msgs: [
      ["Rose","made enough for the whole committee. nobody came. <<#galaprep>>",{"time":"20 minutes ago","photos":[{"desc":"A photo of a very large lasagne, with one corner already missing"}],"likes":"312","likeClick":false,"likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"","noStats":false,"noSave":true,"noShare":false,"cmCount":"2","likesCount":"","capName":"RoseLandry","comments":"ilya.r: I am coming now\nshanehollanderhockeyplayer: does my diet plan mean nothing to you?","picDesc":""}]
    ]
  },
  {
    label: "Instagram: a one-to-one DM",
    cast: [{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"igdm","pov":"Ilya","title":"shanehollanderhocke…","bar":"empty","bg":"blush","app":true,"barMic":false,"picDesc":"","altPics":"","grpBg":true},
    msgs: [
      ["Shane","you replied to my story"],
      ["Ilya","I did not"],
      ["Shane","",{"shared":true,"storyText":"Shared a story from @shanehollanderhockeyplayer: \"6am skate. Again.\""}],
      ["Ilya","",{"shared":true,"storyText":"Shared a story from @ilya.r: \"Morning skate. Better than yours.\""}],
      ["Shane","this story. you replied with a heart"],
      ["Ilya","ok maybe I did",{"edited":true,"editedFrom":"ok maybe I did. it was a good skate"}],
      ["Ilya","",{"hasPost":true,"postReel":false,"postSave":false,"postShare":true,"postNoComma":false,"postBy":"Shane","postDesc":"The post's picture: Shane on the ice at 6am, alone, with the arena lights half on","postCap":"6am skate. Again.","picDesc":""}],
      ["Ilya","what time on saturday, [[солнышко|little sun]]?"],
      ["Shane","7. don't be late. Rose notices",{"reply":7}],
      ["Ilya","I am {{never late|He was eleven minutes late last Saturday. He blamed the cat}}",{"reply":8}],
      ["Ilya","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Video: an old goal of Ilya's against Montreal, filmed off the TV"}],"vidMode":"still"}],
      ["Shane","you sent me a goal you scored on me",{"reply":10}],
      ["Ilya","",{"vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","vidMode":"real","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true}],
      ["Shane","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish"},{"url":"https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg","alt":"Roast chicken and vegetables on a plate"}]}],
      ["Shane","also the wife account posted three times on saturday. go outside"],
      ["Ilya","I do not know this account"],
      ["Shane","",{"call":"voice","missed":true,"callLen":"17:16","callBack":true}],
      ["Shane","",{"voice":"0:09"}],
      ["Ilya","are you coming or not",{"status":"Seen"}],
      ["typing","",{"by":"Shane","anim":false}]
    ]
  },
  {
    label: "Instagram: a group DM",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"igdm","pov":"Ilya","group":true,"title":"gala committee 🥂","sub":"2 active 2h ago","bar":"typed","barText":"wait how did I miss the garlic bread","app":true,"barMic":false,"cursor":true,"picDesc":"","altPics":"","chev":true},
    msgs: [
      ["Rose","the lasagne is still here if anyone wants it"],
      ["Rose","and the garlic bread. I made too much",{"waReacts":"😂","faces":["Shane","Hayden"]}],
      ["Shane","on my way"],
      ["Shane","",{"call":"voice","missed":true,"callLen":"19:02","callBack":true}],
      ["Rose","bring a tupperware",{"reply":2}],
      ["Hayden","save me some. I'm two hours away and I mean it"],
      ["Ilya","I already ate half of it. was very good, Rose",{"waReacts":"💀❤️","waCount":"3","status":"Seen by 3"}],
      ["typing","",{"by":"Rose","anim":true}]
    ]
  },
  {
    label: "Instagram: a DM sharing posts and links",
    cast: [{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"igdm","pov":"Ilya","sub":"Active 5m ago","picDesc":"","altPics":""},
    msgs: [
      ["Rose","have you seen this"],
      ["Rose","",{"hasPost":true,"postReel":false,"postSave":true,"postShare":true,"postNoComma":false,"postAcc":"fakehockeynews","postCol":"3","postIni":"FH","postImg":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","postAlt":"Chopped onion, carrot and celery in a dish","postLand":false,"postCap":"Team dinner before the gala: the captain cooked, and nobody has stopped talking about it","picDesc":""}],
      ["Ilya","he's never cooked for me",{"reply":1}],
      ["Rose","",{"hasPost":true,"postReel":false,"postSave":true,"postShare":true,"postNoComma":false,"postBy":"Shane","postImg":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","postAlt":"Chopped onion, carrot and celery in a dish","postDesc":"","postLand":false,"postMore":[{"url":"https://images.squidge.org/images/2026/12/05/Chicken_and_vegetables_roasted.jpg","alt":"Roast chicken and vegetables on a plate","desc":"","land":false},{"url":"https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg","alt":"A glass bowl full of strawberries","desc":"","land":false}],"postCap":"saturday meal prep with my favourite sous chefs","picDesc":""}],
      ["Rose","he cooks for you every day. I've seen the meal prep"],
      ["Rose","",{"hasPost":true,"postReel":true,"postSave":true,"postShare":true,"postNoComma":false,"postAcc":"puppiesdaily","postCol":"5","postIni":"PD","postImg":"https://images.squidge.org/images/2026/12/05/Black_puppy.jpg","postAlt":"A black puppy looking up","postLand":false,"picDesc":""}],
      ["Rose","",{"link":{"url":"grandmaskitchen.example","title":"The only lasagne recipe you'll ever need","imgdesc":"The page's picture: a tray of lasagne, fresh out of the oven"},"linkShare":true,"linkInfo":true}],
      ["Ilya","",{"link":{"url":"fakehockeynews.com","title":"The 2022 Cup run: Opinion","img":"https://images.squidge.org/images/2026/12/05/ScotiaBank_Place_Inside_empty_2006.jpg","alt":"An empty ice hockey arena","top":"img"},"linkShare":true,"linkInfo":true}],
      ["Ilya","",{"photos":[{"desc":"Photo: an empty lasagne dish with one fork left in it"}]}]
    ]
  },
  {
    label: "Classic Instagram 2012-16: a feed",
    cast: [{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"zuerich.katzen","colour":"4","initials":"ZK","showInitials":true}],
    chat: {"type":"igfeed","pov":"","era":"igc12","igStories":false,"myStory":false,"igNav":true,"igTab":0,"igAdd":false,"igSearch":false,"igScript":false,"igAppIcon":false,"igIcon":"inbox","altPics":"","grpTop":true,"grpNav":true,"grpMore":false},
    msgs: [
      ["Shane","first time making borscht. {{no reason|you know why}}. mom says it's wrong <<#homecooking>>",{"time":"5h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish","land":true}],"likes":"48","likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Montreal, Quebec","vidMode":"","noStats":false,"noSave":true,"noShare":true,"cmCount":"2","likesCount":"","capName":"shanehollanderhockeyplayer","comments":"MetrosMomager: it's not wrong, it's different ❤️\nilya.r: Is wrong","picDesc":""}],
      ["Ilya","[[завтрак чемпиона|breakfast of champions]]",{"time":"1d","photos":[{"desc":"A photo of a hotel breakfast: six boiled eggs on a plate and nothing else"}],"likes":"9,112","likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Toronto, Ontario","vidMode":"","noStats":false,"noSave":true,"noShare":true,"cmCount":"140","likesCount":"","capName":"ilya.r","comments":"","picDesc":""}],
      ["Ilya","watched it 40 times. will watch it 40 more <<#shanehollander>>",{"time":"3d","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Video: Shane's overtime goal, filmed off the TV","land":true}],"acc":"shanewife","likes":"131","likeClick":false,"likesLine":"count","follow":"","story":true,"noCut":true,"song":false,"under":"Montreal, Quebec","vidMode":"still","noStats":false,"noSave":true,"noShare":true,"cmCount":"9","likesCount":"","capName":"hollanderswife","comments":"","picDesc":""}],
      ["zuerich.katzen","Izzy from Oerlikon, unbothered. filmed by Luca (15) <<#katzenvonzürich>>",{"time":"2d","likes":"2,204","vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","likesLine":"count","follow":"","story":false,"song":false,"under":"Zürich, Switzerland","vidMode":"real","noStats":false,"noSave":true,"noShare":true,"cmCount":"31","likesCount":"","capName":"","comments":"ilya.r: this cat does not respect anyone. I like her","picDesc":"","dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true}]
    ]
  },
  {
    label: "Classic Instagram 2016-20: a feed",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"igfeed","pov":"Ilya","era":"igc16","stories":"Rose\nShane\nHayden","igNav":true,"igTab":0,"igAdd":false,"igSearch":false,"igScript":false,"igAppIcon":false,"igIcon":"inbox","altPics":"","grpTop":true,"grpNav":true,"grpStories":true},
    msgs: [
      ["Rose","night shoots. send snacks",{"time":"2 hours ago","photos":[{"desc":"A photo of a film set at night, with a ring of lights round an empty chair"}],"likes":"9,804","likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Los Angeles, California","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"210","likesCount":"","capName":"RoseLandry","comments":"shanehollanderhockeyplayer: on their way","picDesc":""}],
      ["Shane","lunch, then the market 🍓 <<#offseason>>",{"time":"1 day ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg","alt":"A glass bowl full of strawberries"}],"likes":"12.1K","likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Ottawa, Ontario","vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"288","likesCount":"12,140","capName":"shanehollanderhockeyplayer","comments":"","picDesc":""}],
      ["Ilya","summer is too long <<#shanehollander>>",{"time":"3 days ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Video: an old Shane Hollander goal, filmed off the TV","land":true}],"acc":"shanewife","likes":"1,870","likesLine":"count","follow":"","story":false,"noCut":true,"song":false,"under":"Canada","vidMode":"still","noStats":false,"noSave":false,"noShare":false,"cmCount":"64","likesCount":"","capName":"hollanderswife","comments":"","picDesc":""}],
      ["Ilya","the lake is cold. I am told this is [[характер|character]]",{"time":"4 days ago","photos":[{"desc":"A tall photo of a dock at sunrise, with two towels and one pair of running shoes"}],"likes":"88.4K","likesLine":"count","follow":"","shape":"portrait","story":false,"noCut":true,"vidMode":"","noStats":false,"noSave":false,"noShare":false,"cmCount":"1,204","likesCount":"","capName":"ilya.r","comments":"RoseLandry: whose shoes are those\nilya.r: {{mine|They are two sizes too small for him}}","picDesc":""}]
    ]
  },
  {
    label: "Tumblr posts: a reblog chain and a poll",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"fridge-enthusiast","colour":"8","initials":"FE","showInitials":true},{"name":"sleepy-teapot-82","colour":"5","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/16/tumblrcube.png","alt":"Profile picture of sleepy-teapot-82, Tumblr's default cube on blue","picColour":true},{"name":"rinkrat","colour":"2","initials":"RR","showInitials":true}],
    chat: {"type":"tbone","pov":"","altPics":""},
    msgs: [
      ["fridge-enthusiast","",{"time":"18m ago","likes":"2,982","replies":"31","tbChain":[{"reblog":false,"noMenu":false,"follow":true,"checks":"","who":"Luca","acc":"","time":"6h ago","photos":[],"text":"my cat has opened the fridge again. I am no longer in charge of this household"},{"reblog":true,"noMenu":false,"follow":false,"checks":"","who":"Ilya","acc":"","time":"5h ago","photos":[],"text":"Is not problem. Is cat with ambition. Give her job"},{"reblog":true,"noMenu":false,"follow":false,"checks":"","who":"Shane","acc":"","time":"5h ago","photos":[],"text":"or you could put a child lock on the fridge?"},{"reblog":true,"noMenu":false,"follow":false,"checks":"","who":"Ilya","acc":"","time":"4h ago","photos":[],"text":"coward"},{"reblog":true,"noMenu":false,"follow":false,"checks":"","who":"sleepy-teapot-82","acc":"","time":"2h ago","photos":[],"text":"op please keep us updated on the cat's career"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":true,"follow":false,"checks":"","noMenu":false,"rbFrom":"sleepy-teapot-82","tbTags":"#cats #the cat is right #I love this website","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"1,204"}],
      ["rinkrat","how do you watch the games",{"time":"1h ago","likes":"1,077","replies":"41","poll":"On the couch, screaming 52%\nAt the rink, screaming 31%\nYo ho yo ho 12%\nIm bald (I don't) 5%","pollinfo":"Remaining time: 6 days 23 hours","pollTap":true,"pollVote":"pick","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"4","noMenu":false,"hasPoll":true,"pollKind":"tap","pollPick":[["52","31","12","5"],["52","31","12","5"],["31","12","52","5"],["52","31","12","5"]],"pollPickInfo":["4,813 votes · Remaining time: 6 days 23 hours","4,813 votes · Remaining time: 6 days 23 hours","4,813 votes · Remaining time: 6 days 23 hours","4,813 votes · Remaining time: 6 days 23 hours"],"pollVoter":"Luca","tbTags":"#polls #the neighbours have complained","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"612"}]
    ]
  },
  {
    label: "Tumblr dashboard",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Rose","profile":"rose"},{"name":"rinkrat","colour":"2","initials":"RR","showInitials":true},{"name":"benchwarmer88","colour":"3","initials":"BW","showInitials":true},{"name":"anonymous","colour":"1","showInitials":true,"pic":"https://images.squidge.org/images/2026/11/16/tumblr-anon.png","alt":"Tumblr's picture for an anonymous asker"},{"name":"hollanov-edits","colour":"6","initials":"HE","showInitials":true},{"name":"rivalry-gifs","colour":"4","initials":"RG","showInitials":true,"tbsq":true}],
    chat: {"type":"tbfeed","pov":"","top":"plain","tbNavOn":"0","tbTab":"0","altPics":""},
    msgs: [
      ["Luca","Commissions are closed right now, sorry!\nBut a cat in armour is a very good idea and I might steal it.",{"time":"37m ago","acc":"art","likes":"89","replies":"4","asks":[{"who":"benchwarmer88","acc":"","verb":"asked","text":"Do you take commissions? I would like a drawing of my cat as a knight"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"tbTags":"#answered #knight cat agenda","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"12","hasPoll":false}],
      ["rinkrat","knight cat agenda. I'm in",{"time":"20m ago","likes":"41","replies":"2","tbChain":[{"reblog":false,"noMenu":false,"follow":false,"checks":"","who":"Luca","acc":"art","time":"37m ago","photos":[],"text":"Commissions are closed right now, sorry!\nBut a cat in armour is a very good idea and I might steal it."}],"asks":[{"who":"benchwarmer88","acc":"","verb":"asked","text":"Do you take commissions? I would like a drawing of my cat as a knight"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":true,"follow":false,"checks":"","noMenu":false,"rbFrom":"gremlin-sketches","tbTags":"#knight cat agenda","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"9"}],
      ["Luca","[photos]\nfine. one (1) cat with a job",{"time":"25m ago","photos":[{"desc":"Art slot: a pencil drawing of a black and white cat in a tiny hard hat, holding a clipboard"}],"acc":"art","likes":"1,340","replies":"22","asks":[{"who":"anonymous","acc":"","verb":"asked","text":"the fridge cat needs a job. draw her with a job"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"rows":"","tbTags":"#answered #my art #she is the foreman now","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"512"}],
      ["Luca","the fridge saga continues\n[photos]\nupdate: she has not learned to close the fridge. [[es isch e Katastrophe|it's a disaster]]. <<@oghollanovtruther>> she still does not have a job",{"time":"1h ago","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat1.jpg","alt":"Izzy, a black and white cat, staring through a gap between a screen and a desk, with blue sky behind"},{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug"}],"likes":"612","replies":"9","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"rows":"1 2","tbTags":"#cats #the fridge saga","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"146","hasPoll":false}],
      ["Rose","",{"time":"1h ago","likes":"1,307","replies":"3","tbLike":true,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":true,"follow":false,"checks":"","noMenu":false,"rbFrom":"alliknowishockey","rbQuiet":true,"quote":"I go where I want.","source":"Scott Hunter, to a very brave reporter","tbTags":"#iconic #no further questions","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"418"}],
      ["hollanov-edits","made this {{instead of sleeping|And instead of an essay on the Helvetic Republic}}. the t.A.T.u. was not negotiable",{"time":"2h ago","likes":"3,457","replies":"14","vDesc":"Video: a fan edit of Shane and Ilya on the ice, set to 'All The Things She Said'","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"dcVideoSrc":"https://archive.org/embed/all-the-things-she-hockey","dcVideoTitle":"All The Things She Hockey","vVert":false,"vidMode":"real","tbTags":"#hockey #my edits #all the things she said","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"1,092"}],
      ["rivalry-gifs","game seven, 2019. the last two minutes. i will not be taking questions",{"time":"2h ago","photos":[{"desc":"Art slot 1: Shane and Ilya face off at centre ice, sticks down, neither of them looking at the puck"},{"desc":"Art slot 2: Ilya grinning through his visor"},{"desc":"Art slot 3: the puck going in off the post"},{"desc":"Art slot 4: Ilya on the bench with his head down"},{"desc":"Art slot 5: the handshake line, Shane and Ilya's gloves meeting"},{"desc":"Art slot 6: Shane looking back over his shoulder as he skates off"}],"likes":"5,980","replies":"31","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"tbLead":"Gifset: 6 gifs","rows":"1w 3w 2w","tbTags":"#hollanov #gifset #they shook hands for 4 whole seconds","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"2,614"}],
      ["rinkrat","",{"time":"2h ago","likes":"2,079","replies":"22","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"chat":"Shane: why are you awake\nIlya: thinking\nShane: that's never good","tbTags":"#hollanov #this is how I imagine every night","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"803"}],
      ["benchwarmer88","new chapter!! they finally talk about it (they do not talk about it)",{"time":"3h ago","likes":"240","replies":"6","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":false,"reblog":false,"follow":false,"checks":"","noMenu":false,"tbLink":true,"tbLImg":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","tbLAlt":"A blurry photo of a hockey game","tbLImgDesc":"","tbLTitle":"Overtime - Chapter 12","tbLHref":"","tbLDesc":"The season is over. Neither of them is ready for it to be.","tbLUrl":"archiveofourown.org","tbTags":"#my fic #hollanov","viaFirst":false,"noStats":false,"noReplies":false,"noShare":false,"reblogs":"58"}]
    ]
  },
  {
    label: "Old style Tumblr posts",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"rinkrat","colour":"2","initials":"RR","showInitials":true},{"name":"benchwarmer88","colour":"3","initials":"BW","showInitials":true},{"name":"penalty-box-art","colour":"6","initials":"PB","showInitials":true,"tbsq":true}],
    chat: {"type":"tbold","pov":"","altPics":"Luca: juniors"},
    msgs: [
      ["Rose","this is the content I'm here for",{"tbChain":[{"who":"rinkrat","acc":"","photos":[],"text":"hot take: the zamboni driver is the most powerful person in any building"},{"who":"Shane","acc":"","photos":[],"text":"he once made a whole practice wait because he hadn't finished his sandwich. nobody said a word"},{"who":"Ilya","acc":"old","photos":[],"text":"I have heard this story. It was a very big sandwich. He was right to finish it"}],"tbLike":true,"side":true,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"rbFrom":"","rbQuiet":false,"viaFirst":true,"via":"via Tumblr for iPhone","noStats":false,"noReplies":true,"noShare":true,"notes":"4,812","notesDate":"Mar 16th, 2014","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["rinkrat","the zamboni driver is the most powerful person in any building",{"tbLike":true,"side":true,"btnsTop":true,"dateTop":true,"oldStyle":true,"reblog":false,"follow":true,"checks":"","noMenu":false,"title":"hot take","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"3","notesDate":"Mar 14th, 2014","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["penalty-box-art","the suitcase cat is coming to every game now. those are the rules",{"tbChain":[{"who":"rinkrat","acc":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/ScotiaBank_Place_Inside_empty_2006.jpg","alt":"An empty ice hockey arena","desc":"","land":false}],"rows":"","text":"[photos]\nnobody here yet. best time to be in any rink"},{"who":"Luca","acc":"","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat4.jpg","alt":"A black and white kitten sitting in an open red suitcase, on a red patterned rug","desc":"","land":false}],"rows":"","text":"[photos]\nme, packed for hockey camp three weeks early. the kitten is coming too"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"rbFrom":"","rbQuiet":false,"viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"2,306","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["Ilya","No. Is lie. I was not speeding, I was *{{early|The ticket is framed. It hangs in his kitchen}}*.",{"acc":"old","asks":[{"who":"benchwarmer88","acc":"","verb":"asked","text":"is it true you got a speeding ticket on the way to practice"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"tbTags":"#asks #I was early","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"1,047","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["Rose","",{"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"quote":"I go where I want.","source":"Scott Hunter, to a very brave reporter","tbTags":"#iconic #no further questions","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"3,982","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["penalty-box-art","",{"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"chat":"coach: who drew on the whiteboard\neveryone: ...\ncoach: it's a good likeness. that's not the point","tbTags":"#it was me #it's always me","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"512","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["Shane","[photos]\nthe under-8s at the outdoor rink this morning. the future of the league",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus"}],"tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"vidMode":"still","rows":"","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"608","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}],
      ["Luca","[[sie isch nöd beidruckt|she is not impressed]]",{"vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","tbLike":false,"side":false,"btnsTop":false,"dateTop":false,"oldStyle":true,"reblog":false,"follow":false,"checks":"","noMenu":false,"dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true,"vidMode":"real","tbTags":"#izzy #my cat","viaFirst":false,"noStats":false,"noReplies":true,"noShare":true,"notes":"14","notesDate":"","bareDate":false,"reblogs":"","notesWay":"total"}]
    ]
  },
  {
    label: "Email: a plain email",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Yuna","profile":"yuna"}],
    chat: {"type":"mail","pov":"Luca","title":"Charity gala - forms to sign","subject":"Re: Charity gala - forms to sign","sig":"Yuna Hollander\nDirector, The Irina Foundation","mails":[{"from":"","fromAcc":"","fromText":"Yuna Hollander","name":"","addr":"","date":"07-06, 10:02","to":"","cc":"","body":"Shane, the gala forms are coming tomorrow. Sign all of them.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"Shane Hollander","name":"","addr":"","date":"08-06, 18:02","to":"","cc":"","body":"Do I really have to sign them all again? I signed them last year.","atts":[{"name":"signed-last-year.jpg (64 KB)","kind":"img"}],"colour":""},{"from":"Yuna","fromAcc":"work","fromText":"","name":"","addr":"","date":"","to":"shane@hollander.com","cc":"ilya@example.com","body":"Hi Shane,\n\nYes. Last year you were a guest. This year your name is on the foundation, so it is on every page. Please sign them before Friday, and send me a headshot that isn't the one where you're asleep on the plane.\n\nThis is the one from last year, eyes open. Something like this:\n\n[picture: Shane's headshot from last year: team jersey, eyes open]\n\nIlya, I know you read these. Yours are in the same envelope.","atts":[{"name":"gala-forms.doc (9 KB)","kind":"doc"},{"name":"headshot.gif (70 KB)","kind":"img"},{"name":"last-year.zip (5 MB)","kind":""}],"colour":""}],"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: a long email",
    cast: [{"name":"Luca","profile":"luca"}],
    chat: {"type":"mail","pov":"Luca","subject":"Terms and conditions","mails":[{"from":"","fromAcc":"","fromText":"Shane Hollander","name":"","addr":"","date":"02-03, 11:40","to":"","cc":"","body":"Nam quis nulla. Integer malesuada. In in enim a arcu imperdiet malesuada. Sed vel lectus. Donec odio urna, tempus molestie, porttitor ut, iaculis quis, sem. Phasellus rhoncus. Aenean id metus id velit ullamcorper pulvinar. Vestibulum fermentum tortor id mi. Pellentesque ipsum. Nulla non arcu lacinia neque faucibus fringilla.\n\nCurabitur sagittis hendrerit ante. Aliquam erat volutpat. Vivamus ac leo pretium faucibus. Fusce consectetuer risus a nunc. Aliquam ornare wisi eu metus. Integer pellentesque quam vel velit. Duis pulvinar. Morbi gravida libero nec velit. Morbi scelerisque luctus velit. Etiam dui sem, fermentum vitae, sagittis id, malesuada in, quam.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"noreply@example.com","name":"","addr":"","date":"","to":"","cc":"","body":"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus metus tortor, ultricies molestie mattis vel, sollicitudin et dui. Morbi pellentesque ipsum est, vel venenatis nisi ultrices nec. Praesent tincidunt metus purus, et ultricies magna vulputate tristique. Proin vel dolor semper metus molestie eleifend vel quis leo. Aliquam at ornare nisl. Duis egestas viverra eros, quis euismod libero varius vitae. Donec laoreet vulputate sapien at molestie. Phasellus congue commodo arcu a pulvinar. Fusce tincidunt sem ac nisl semper dignissim. Integer pulvinar tristique consequat. Mauris in mauris pretium, aliquet leo ac, pulvinar leo.\n\nMaecenas tempor, augue eget porta imperdiet, mi massa facilisis augue, sed consequat mauris nunc eu nibh. Mauris id lorem bibendum, euismod turpis nec, vulputate odio. Curabitur nec tellus sit amet nisl vehicula pellentesque sit amet id elit. Duis massa quam, fringilla eget nunc quis, cursus efficitur ligula. Duis convallis, nulla at vestibulum lobortis, orci justo suscipit mauris, at auctor purus metus vitae risus. Donec fringilla pellentesque nisl sed auctor. Nunc sit amet magna risus. Etiam eleifend nisi erat, in venenatis odio cursus ac. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.\n\nMauris auctor justo vel tortor interdum fermentum et ac lacus. Etiam tempus diam malesuada sapien venenatis, sit amet viverra justo porttitor. Donec posuere eleifend ipsum et efficitur. Nullam vel elementum dolor. Quisque ac nisl ullamcorper, hendrerit ligula quis, iaculis risus. Praesent fringilla lacinia ante, nec tristique ipsum interdum non. Phasellus blandit eu quam vel rhoncus.\n\nUt rutrum nisi id erat faucibus, sed interdum nunc tempor. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Nunc commodo interdum sapien id ultricies. Duis mi erat, posuere sit amet ultricies sit amet, vehicula id dolor. Cras ut nibh vitae sem hendrerit egestas a at quam. Nullam pretium mattis odio, at pretium orci commodo sit amet. Nunc tempus, erat a convallis porttitor, nisi velit malesuada eros, eget tempor est sem et purus. Duis at scelerisque eros. Morbi malesuada ex vitae nisl feugiat, et egestas mauris tristique. Duis arcu ipsum, suscipit ac mi a, aliquet tempus magna. Phasellus in commodo nulla. Vivamus bibendum risus semper commodo consequat. Suspendisse aliquet sit amet diam et sollicitudin. Nunc ultricies vulputate mi eget ullamcorper.\n\nSuspendisse suscipit malesuada sodales. Vestibulum eros mi, sodales vitae nulla eleifend, imperdiet mattis magna. Nulla facilisis sodales ex, sit amet dapibus urna aliquam et. Quisque vehicula pretium sem in laoreet. Morbi vitae sem eros. Cras quis mauris viverra, commodo massa sed, feugiat dolor. Maecenas in molestie arcu. Pellentesque malesuada felis nec dui rutrum, non finibus lacus ornare. Vivamus et lacus sed felis mollis tincidunt.","atts":[],"colour":""}],"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: a Gmail thread",
    cast: [{"name":"Yuna","profile":"yuna"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"mail","pov":"","look":"gm","headBtns":"","subject":"Sunday dinner","btns":"Reply\nReply all\nForward","mails":[{"from":"Yuna","fromAcc":"","fromText":"","name":"Yuna Hollander","addr":"","date":"Feb 8, 5:38 AM","to":"to me, Ilya","cc":"","body":"Hi both,\n\nDinner is at 6 on Sunday. Ilya, please don't bring dessert again. We still have *half* of the last one, and Shane tells me he has stopped eating sugar.\n\nLove, Mom","atts":[],"colour":"","folded":false,"gmMore":false,"gmCount":"","oldAddr":false},{"from":"Ilya","fromAcc":"","fromText":"","name":"Ilya Rozanov","addr":"ilya@example.com","date":"Feb 8, 9:12 AM","to":"to Yuna, me","cc":"","body":"Yuna, the cake was a gift.\n\nI will bring a smaller one. [[Медовик|Medovik, a Russian honey cake]]. Honey is {{not sugar|It is sugar. Shane sent him the label}}.","atts":[],"colour":"","folded":false,"gmMore":false,"gmCount":"","oldAddr":false},{"from":"Shane","fromAcc":"","fromText":"","name":"Shane Hollander","addr":"","date":"Feb 8, 9:20 AM","to":"to Mom, Ilya","cc":"","body":"Please do not bring a cake. I've hidden your whisk.\n\nMom, we'll see you at 6. I'm bringing the **salad**.","atts":[{"name":"salad.jpg","kind":"img"},{"name":"recipe.doc","kind":"doc"}],"colour":"","folded":false,"gmMore":false,"gmCount":"","oldAddr":false}],"gmTop":true,"gmReact":true,"gmRound":true,"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: a long Gmail thread",
    cast: [{"name":"Yuna","profile":"yuna"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"mail","pov":"","look":"gm","headBtns":"","btns":"Reply\nReply all\nForward","noTitle":true,"noFooter":true,"mails":[{"from":"Yuna","fromAcc":"","fromText":"","name":"Yuna Hollander","addr":"","date":"Feb 8, 5:38 AM","to":"to me, Ilya","cc":"","body":"Hi both,\n\nDinner is at 6 on Sunday. Ilya, please don't bring dessert again. We still have *half* of the last one, and Shane tells me he has stopped eating sugar.\n\nLove, Mom","atts":[],"colour":"","folded":true,"gmOpen":true,"gmMore":false,"gmCount":"","oldAddr":false},{"from":"Ilya","fromAcc":"","fromText":"","name":"Ilya Rozanov","addr":"ilya@example.com","date":"Feb 8, 9:12 AM","to":"to Yuna, me","cc":"","body":"Yuna, the cake was a gift.\n\nI will bring a smaller one. [[Медовик|Medovik, a Russian honey cake]]. Honey is {{not sugar|It is sugar. Shane sent him the label}}.","atts":[],"colour":"","folded":true,"gmOpen":true,"gmMore":true,"gmCount":"","oldAddr":false},{"from":"Shane","fromAcc":"","fromText":"","name":"Shane Hollander","addr":"","date":"Feb 8, 9:20 AM","to":"to Mom, Ilya","cc":"","body":"Please do not bring a cake. I've hidden your whisk.\n\nMom, we'll see you at 6. I'm bringing the **salad**.","atts":[{"name":"salad.jpg","kind":"img"},{"name":"recipe.doc","kind":"doc"}],"colour":"","folded":false,"gmMore":true,"gmCount":"","oldAddr":false},{"from":"Ilya","fromAcc":"","fromText":"","name":"Ilya Rozanov","addr":"ilya@example.com","date":"Feb 8, 9:31 AM","to":"to Yuna, me","cc":"","body":"I have a second whisk.","atts":[],"colour":"","folded":true,"gmOpen":true,"gmMore":true,"gmCount":"","oldAddr":false},{"from":"Yuna","fromAcc":"","fromText":"","name":"Yuna Hollander","addr":"","date":"Feb 8, 10:05 AM","to":"to me, Ilya","cc":"","body":"Ilya. Small means small.","atts":[],"colour":"","folded":true,"gmOpen":true,"gmMore":false,"gmCount":"","oldAddr":false},{"from":"Shane","fromAcc":"","fromText":"","name":"Shane Hollander","addr":"","date":"Feb 8, 10:12 AM","to":"to Mom, Ilya","cc":"","body":"He's making a cake shaped like the Stanley Cup.","atts":[],"colour":"","folded":false,"gmMore":false,"gmCount":"","oldAddr":false}],"gmTop":false,"gmReact":true,"gmRound":false,"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: Hotmail",
    cast: [{"name":"Luca","profile":"luca"}],
    chat: {"type":"mail","pov":"Luca","title":"Windows Live Hotmail","look":"hm07","headBtns":"Inbox · Contacts · Calendar","subject":"Re: Sunday dinner","sig":"Mom","btns":"Reply\nReply all\nForward","mails":[{"from":"","fromAcc":"","fromText":"Yuna Hollander","name":"","addr":"","date":"11-11, 08:00","to":"","cc":"","body":"Dinner on Sunday at six.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"Shane Hollander","name":"","addr":"","date":"12-11, 20:15","to":"","cc":"","body":"Are we still on for Sunday? Hayden wants to know if he should bring anything.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"yuna.hollander@hotmail.com","name":"","addr":"","date":"","to":"shane@hollander.com","cc":"david.hollander@hotmail.com","body":"Bring Hayden. And dessert, not chips.\n\nYour father has already bought the good mustard so don't argue.","atts":[{"name":"directions.doc (9 KB)","kind":"doc"},{"name":"mustard.jpg (70 KB)","kind":"img"}],"colour":""}],"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: Yahoo Mail",
    cast: [{"name":"Luca","profile":"luca"}],
    chat: {"type":"mail","pov":"Luca","title":"Inbox","look":"ym19","headBtns":"☆ ⋯","subject":"Re: Sunday dinner","sig":"Dad","btns":"Reply\nReply all\nForward","mails":[{"from":"","fromAcc":"","fromText":"David Hollander","name":"","addr":"","date":"17-10, 08:00","to":"","cc":"","body":"Your mother says six on Sunday.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"Shane Hollander","name":"","addr":"","date":"17-10, 20:15","to":"","cc":"","body":"We'll be there. Ilya is asking what he should bring this year.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"david.hollander@yahoo.com","name":"","addr":"","date":"","to":"shane@hollander.com","cc":"ilya@example.com","body":"Tell him nothing. He brought three desserts last year and your mother is still finding room in the freezer.\n\nI bought the good mustard again. I think it's a tradition now.","atts":[{"name":"freezer.jpg (70 KB)","kind":"img"}],"colour":""}],"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Email: Outlook",
    cast: [{"name":"Luca","profile":"luca"}],
    chat: {"type":"mail","pov":"Luca","title":"Inbox","look":"ol18","headBtns":"☆ ⋯","subject":"Re: Sunday dinner","sig":"Mom","btns":"Reply\nReply all\nForward","mails":[{"from":"","fromAcc":"","fromText":"Yuna Hollander","name":"","addr":"","date":"11-10, 08:00","to":"","cc":"","body":"Dinner on Sunday at six.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"Shane Hollander","name":"","addr":"","date":"12-10, 20:15","to":"","cc":"","body":"Are we still on for Sunday? Ilya's in Ottawa now. He wants to know if he should bring anything.","atts":[],"colour":""},{"from":"","fromAcc":"","fromText":"yuna.hollander@outlook.com","name":"","addr":"","date":"","to":"shane@hollander.com","cc":"ilya@example.com","body":"Bring Ilya. And dessert, not chips.\n\nHe is to sit next to your father, who has already bought the good mustard, so don't argue.","atts":[{"name":"seating-plan.doc (9 KB)","kind":"doc"},{"name":"mustard.jpg (70 KB)","kind":"img"}],"colour":""}],"altPics":""},
    msgs: [
    ]
  },
  {
    label: "Discord channel: a server channel",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"},{"name":"jackiepike","colour":"8","showInitials":true,"pic":"https://images.squidge.org/images/2026/12/05/Goal.png","alt":"Profile picture of jackiepike, a hockey goal"},{"name":"RideBot","colour":"7","showInitials":true}],
    chat: {"type":"dc","pov":"","title":"cottage-rides","sub":"who's driving who to the cottage","typers":["Luca","Hayden"],"nameColour":"","namePfp":false,"dcFootBtns":false,"typersAnim":false,"typersAnimCol":"","altPics":""},
    msgs: [
      ["Hayden","ok who's driving up to the cottage on saturday",{"time":"05/05/2021","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","I've got the minivan, so I can take **four**.",{"time":"05/05/2021","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","Jackie says I can only take *three*, because of the car seats.",{"dcQuote":false,"jumbo":false}],
      ["Hayden","fine. three",{"time":"05/05/2021","edited":true,"bot":false,"dcQuote":false,"jumbo":false,"editedFrom":"fine. three. the car seats can go on the roof"}],
      ["sys","May 6, 2021"],
      ["dcjoin","Welcome, jackiepike. We hope you brought pie.",{"time":"Yesterday at 8:02 AM","by":"jackiepike","plainB":false}],
      ["RideBot","🚗 Ride sign-ups are open! Drivers, react with 🚗. Need a seat? React with 🙋.",{"time":"Yesterday at 8:03 AM","bot":true,"dcQuote":false,"jumbo":false,"dcReacts":[{"emoji":"🚗","count":"3","me":true},{"emoji":"🙋","count":"5","me":false}]}],
      ["Ilya","I will drive. I am fastest",{"time":"Yesterday at 9:40 AM","reply":1,"bot":false,"dcQuote":false,"jumbo":false,"dcReacts":[{"emoji":"🚗","count":"3","me":true},{"emoji":"😬","count":"6","me":false},{"emoji":"","pic":"https://images.squidge.org/images/2026/12/05/pleading-discord.png","alt":"Pleading face","count":"2","me":false}]}],
      ["Hayden","also I got Shane a present. it's ||a secret, shane||",{"time":"Yesterday at 9:41 AM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Rose","that is the problem, ilya",{"time":"Yesterday at 9:41 AM","reply":7,"bot":false,"dcQuote":false,"jumbo":false,"dcReplyMe":true}],
      ["Luca","Izzy is coming. this is how she feels about car rides",{"time":"Yesterday at 9:42 AM","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat2.jpg","alt":"Izzy, a black and white cat, screaming at the camera on a red patterned rug","spoiler":true}],"bot":false,"dcQuote":false,"jumbo":false,"dcVideo":false,"vidMode":""}],
      ["Hayden","hey <@lucaaa> Izzy rides with you. directions are in <#cottage-info>",{"time":"Yesterday at 11:15 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","<@shanehollander> tell Hayden I am excellent driver 🏎️",{"time":"Yesterday at 11:20 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","<@&drivers> we leave from mine at 9, don't be late",{"time":"Yesterday at 11:21 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","and no racing",{"time":"Yesterday at 11:34 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","<@!irozanov> that means you",{"dcQuote":false,"jumbo":false}],
      ["dcnew","May 7, 2021"],
      ["Luca","packing is going well",{"time":"Today at 9:02 AM","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat4.jpg","alt":"Izzy, a black and white cat, sitting in an open red suitcase on a red patterned rug"},{"url":"https://images.squidge.org/images/2026/12/05/Cat3.jpg","alt":"Izzy, a black and white cat, holding out a paw daintily on a beige and green cat tree","land":true},{"url":"https://images.squidge.org/images/2026/12/05/Cat1.jpg","alt":"Izzy, a black and white cat, staring through a gap between a screen and a desk, with blue sky behind","land":true}],"bot":false,"dcQuote":false,"jumbo":false,"dcVideo":false,"vidMode":""}],
      ["Luca","",{"time":"Today at 9:03 AM","photos":[{"url":"https://images.squidge.org/images/2026/12/05/Cat1.jpg","alt":"Video: Izzy on the desk, ignoring a hand held out to her","land":true}],"bot":false,"dcVideo":true,"vidMode":"still"}],
      ["Luca","she is practising for the weekend. [[sie ignoriert alli|she ignores everyone]]",{"dcQuote":false,"jumbo":false}],
      ["Ilya","she practises on me every day",{"time":"Today at 9:04 AM","reply":18,"bot":false,"dcQuote":false,"jumbo":false}],
      ["Rose","first song on the playlist. Ilya picked it <<https://youtube.com/watch?v=allthethings>>",{"time":"Today at 9:10 AM","link":{"site":"YouTube","author":"hollanov-edits","title":"All The Things She Hockey","alt":"All The Things She Hockey","video":"https://archive.org/embed/all-the-things-she-hockey","siteCls":"youtube","vidMode":"real"},"bot":false,"dcQuote":false}],
      ["Hayden","this is going to be us on saturday <<https://tiktok.com/@hockeyroadtrips>>",{"time":"Today at 9:11 AM","link":{"title":"Hockey Road Trips (<<@hockeyroadtrips>>)","img":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Video: a blurred photo of a hockey game","caption":"rookies vs the team minivan 🚐 #hockey #roadtrip","dcVideo":true,"vidMode":"still","bottom":"🎵 TikTok • a month ago • <<Link>>"},"bot":false,"dcQuote":false}],
      ["Rose","and the rest of it <<https://open.spotify.example/playlist/cottage>>",{"time":"Today at 9:11 AM","link":{"site":"Spotify","title":"Songs to Survive Ilya's Driving","desc":"Playlist · Rose Landry · 41 songs, most of them slow on purpose","thumb":"https://images.squidge.org/images/2026/12/05/Cat2.jpg"},"bot":false,"dcQuote":false}],
      ["Hayden","Yuna's rules for saturday:",{"time":"Today at 9:12 AM","bot":false,"dcQuote":false,"dcQuoteText":"Be at the cottage by 4pm.\nNo hockey talk at the dinner table. I mean it, Shane.","dcAfter":"she means it"}],
      ["Hayden","`47 Lakeshore Road, gate code 2468`",{"dcQuote":false,"jumbo":false}],
      ["Ilya","",{"time":"Today at 9:13 AM","voice":"0:15","bot":false,"voiceLen":"","voiceHeard":"half"}],
      ["Ilya","is me singing to Rose's playlist. {{you are welcome|He knows every word of the t.A.T.u.}}",{"dcQuote":false,"jumbo":false}],
      ["Hayden","Reminder for Saturday:",{"time":"Today at 9:14 AM","fwd":true,"bot":false,"fwdFrom":"🎂 Shane's 30th • 06:33","dcQuoteText":"Parking is on the lawn.\nNOT in my flower beds.","dcAfter":"See you all soon!","dcReacts":[{"emoji":"😂","count":"3","me":true}]}],
      ["Hayden","",{"voice":"0:07","fwd":true,"fwdFrom":"🎂 Shane's 30th • 06:40","voiceLen":"short","voiceHeard":"played"}],
      ["Hayden","that one is David. he says the same thing but nicer",{"dcQuote":false,"jumbo":false}],
      ["Rose","🎂",{"time":"Today at 9:14 AM","bot":false,"dcQuote":false,"jumbo":true}],
      ["Shane","I'm driving myself. nobody is getting in a car with <@!irozanov>",{"time":"Today at 9:15 AM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya",":1:",{"time":"Today at 9:15 AM","bot":false,"dcQuote":false,"jumbo":false,"dcEmo":[{"url":"https://images.squidge.org/images/2026/12/05/pleading-discord.png","alt":"Pleading face"}]}],
      ["jackiepike","I made three pies. who has room in their car",{"time":"Today at 9:16 AM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","<@jackiepike> I have room. pies sit in front. Hayden can go in trunk",{"time":"Today at 9:16 AM","bot":false,"dcQuote":false,"jumbo":false}]
    ]
  },
  {
    label: "Discord DM: a one-to-one DM",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"dcdm","pov":"Hayden","title":"irozanov","bar":"typed","barText":"you're a legend","dcBack":true,"dcBadge":"12","dcHeadBtns":true,"headSet":"","dcStatus":"idle","nameColour":"","namePfp":true,"barMic":false,"cursor":true,"dcFootBtns":true,"dcStart":true,"dmWith":"Ilya","startHandle":"","startFaceList":[{"emoji":"","pic":"https://images.squidge.org/images/2026/12/05/GayCrosedHockeySticks.png","alt":"Server icon: rainbow crossed hockey sticks"},{"emoji":"","pic":"https://images.squidge.org/images/2026/12/05/Puck.png","alt":"Server icon: a hockey puck"}],"startBtnList":[{"text":"Remove Friend","colour":""},{"text":"Block","colour":""}],"startServers":"2 Mutual Servers","picDesc":"","altPics":""},
    msgs: [
      ["sys","May 5, 2021"],
      ["Hayden","ok I need your help and you can't tell Shane",{"time":"Today at 2:14 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","I am very good at secrets",{"time":"Today at 2:15 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","does he already have a Vitamix",{"time":"Today at 2:15 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Hayden","the smoothie maker. the really expensive one",{"dcQuote":false,"jumbo":false}],
      ["Ilya","no. he has NutriBullet. is small and very loud",{"time":"Today at 2:17 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","",{"voice":"0:07","voiceLen":"short","voiceHeard":"played"}],
      ["Ilya","this is it at 6am. every day.",{"dcQuote":false,"jumbo":false}],
      ["Hayden","this one? <<https://vitamix.com/ascent>>",{"time":"Today at 2:18 PM","link":{"site":"Vitamix","title":"Ascent Series Smart Blender"},"bot":false,"dcQuote":false}],
      ["Ilya","yes. he will cry. then he will make smoothie for every person at dinner",{"time":"Today at 2:19 PM","reply":8,"bot":false,"dcQuote":false,"jumbo":false,"dcReacts":[{"emoji":"😂","count":"1","me":true}]}],
      ["Hayden",":1:",{"time":"Today at 2:19 PM","bot":false,"dcQuote":false,"jumbo":false,"dcEmo":[{"url":"https://images.squidge.org/images/2026/12/05/RainbowCheer.gif","alt":"Rainbow Cheer"}]}],
      ["Hayden","ok ordered. it's getting delivered to yours",{"time":"Today at 2:20 PM","edited":true,"bot":false,"dcQuote":false,"jumbo":false,"editedFrom":"ok ordered. it was $700, never tell Jackie"}],
      ["Ilya","I will hide it in ||my hockey bag||. he never looks in there",{"time":"Today at 2:21 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","Jackie already knows. she told me to tell you it is fine",{"time":"Today at 2:22 PM","bot":false,"dcQuote":false,"jumbo":false}],
      ["dccall","Missed call from irozanov",{"missed":true,"callLen":"05/05/2021 14:25","ongoing":false}],
      ["dccall","Call Ended",{"callLen":"12 minutes – 05/05/2021 14:34","ongoing":false,"callFaces":["Hayden","Ilya"]}]
    ]
  },
  {
    label: "Discord DM: a group DM",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"dcdm","pov":"","title":"Ilya's Car of Doom","chan":"group","dcBack":true,"dcBadge":"4","dcCall":"in","dcHeadBtns":true,"headSet":"","groupPics":["Rose","Hayden"],"online":"1 Online","dcFootBtns":true,"dcStart":true,"startText":"","startOpts":[{"icon":"members","text":"Add Members","bottom":""},{"icon":"link","text":"Copy Invite Link","bottom":"Invite links expire in 24 hours"}],"callBar":true,"profBox":true,"callBarWho":"Ilya","profDot":"online","profText":"🚗 driving everyone to the cottage","callMuted":false,"callWith":"","callName":"","picDesc":"","altPics":""},
    msgs: [
      ["dcjoin","irozanov added haydenpike to the group.",{"time":"08/05/2021 10:02","by":"Hayden","plainB":true}],
      ["dccall","Call Ended",{"callLen":"20 minutes – 08/05/2021 10:31","ongoing":false,"callFaces":["Ilya","Rose"]}],
      ["dcrenamed","PoseyRosey changed the group name: **Ilya's Car of Doom**. <<Edit group>>",{"time":"08/05/2021 10:34"}],
      ["Rose","it's a term of endearment",{"time":"08/05/2021 10:34","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","I do not endear. I drive",{"time":"08/05/2021 10:35","bot":false,"dcQuote":false,"jumbo":false}],
      ["dccall","Ongoing Call",{"callLen":"00:07:48","ongoing":true,"callFaces":["Ilya","Rose"]}],
      ["Hayden","why are you two on a call. you're in the same car",{"time":"08/05/2021 10:43","bot":false,"dcQuote":false,"jumbo":false}],
      ["Ilya","Rose is in back seat with the pies. she is navigator. I cannot hear her over music",{"time":"08/05/2021 10:44","bot":false,"dcQuote":false,"jumbo":false}]
    ]
  },
  {
    label: "Facebook: a post",
    cast: [{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbone","pov":"","altPics":""},
    msgs: [
      ["Rose","Night shoots all week. Someone please send snacks to set <<@Shane Hollander>>",{"time":"2h","photos":[{"desc":"A film set at night, lit by one big lamp"}],"liked":true,"cms":[{"id":"cmy167gt8430","from":"Shane","text":"on my way with {{fruit|And churros, under the fruit, where nobody on his team will see them}}","time":"1h","author":false,"reacts":"❤️ 2","more":"View 4 more replies","replies":[{"id":"cmy167gt8432","from":"Rose","text":"fruit is not a snack","time":"58m","author":true,"reacts":"😆 5","more":"","replies":[{"id":"cmy167gt8433","from":"Ilya","text":"<<@Rose Landry>> I bring chips. Real snacks. [[Не фрукты|Not fruit]]","time":"40m","author":false,"reacts":"","more":"","replies":[]}]}]},{"id":"cmy167gt8435","from":"Ilya","text":"I am coming too. We are in Montreal until Thursday","time":"30m","author":false,"reacts":"👍 1","more":"","replies":[]}],"sortOn":true,"msgbar":true,"fbReacts":"👍❤️😆","fbN":"214","fbC":"38","fbS":"12","sortText":"Most relevant","msgTyped":"bringing churros","picDesc":""}]
    ]
  },
  {
    label: "Facebook: a feed",
    cast: [{"name":"Luca","profile":"luca"},{"name":"Yuna","profile":"yuna"},{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbfeed","pov":"Ilya","fbTab":"0","altPics":""},
    msgs: [
      ["Rose","FOUR MORE NIGHTS",{"time":"20m","sortOn":false,"msgbar":false,"fbBg":"purple-pink","fbReacts":"👍❤️","fbN":"24","fbC":"3","noShare":true,"picDesc":""}],
      ["Yuna","Best seats in the house for Shane's game tonight ❤️",{"time":"1h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/centrebell.jpg","alt":"The inside of the arena from high in the stands, the ice lit up and every seat full","land":true},{"desc":"Shane waving at the stands in the warm-up"},{"desc":"Two hot dogs and a giant popcorn"},{"desc":"The scoreboard: 2-0 after the first"}],"liked":true,"sortOn":false,"msgbar":false,"fbTall":false,"fbMore":"+5","fbReacts":"❤️👍😮","fbN":"87","fbC":"12","fbS":"3","picDesc":""}],
      ["Rose","Night shoots all week. Someone please send snacks to set",{"time":"2h","photos":[{"desc":"A film set at night, lit by one big lamp"}],"sortOn":false,"msgbar":false,"fbReacts":"👍❤️","fbN":"214","fbC":"38","fbS":"12","picDesc":""}],
      ["Shane","Rink at 7. Bring skates, not excuses.",{"time":"3h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus"}],"liked":true,"sortOn":false,"msgbar":false,"fbPortrait":false,"vidMode":"still","fbReacts":"👍","fbN":"9","fbC":"1","fbS":"","picDesc":""}],
      ["Luca","three weeks away at camp and this is my welcome home. [[sie het mich nöd vermisst|she did not miss me]]",{"time":"4h","vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","aud":"👥","sortOn":false,"msgbar":false,"fbPortrait":false,"dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true,"vidMode":"real","fbReacts":"😆❤️","fbN":"31","fbC":"4","fbS":"","picDesc":""}],
      ["Ilya","Someone has eaten the good mustard. {{I know who|It was him. It is always him}}. He knows I know",{"time":"5h","photos":[{"desc":"An empty mustard jar, licked clean","title":"Exhibit A"},{"desc":"Shane on the sofa, looking far too innocent","title":"The suspect"},{"desc":"A yellow smear on the fridge door","title":"The evidence"}],"aud":"👥","sortOn":false,"msgbar":false,"fbCarousel":true,"fbReacts":"😆😮😡","fbN":"41","fbC":"7","fbS":"","picDesc":""}],
      ["Hayden","Sold out AGAIN. This city <<hockeydesk.example/voyageurs-home-opener>>",{"time":"6h","sortOn":false,"msgbar":false,"fbLink":true,"fbLVid":"","fbLImgDesc":"The Montreal bench on their feet after a goal","fbLUrl":"hockeydesk.example","fbLTitle":"Voyageurs sell out the home opener again","fbLDesc":"Fans packed the stands on Saturday night.","fbReacts":"👍❤️","fbN":"56","fbC":"4","fbS":"9","picDesc":""}]
    ]
  },
  {
    label: "Facebook: a Messenger chat",
    cast: [{"name":"Rose","profile":"rose"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbm","pov":"Ilya","bar":"typed","barText":"fine. churros","online":true,"cursor":true,"picDesc":"","altPics":""},
    msgs: [
      ["sys","Today 21:41"],
      ["Rose","are you coming to set tonight"],
      ["Rose","bring snacks. real ones"],
      ["Ilya","I bring chips",{"waReacts":"😆","oldReact":false}],
      ["Ilya","and Shane, who is also a snack",{"waReacts":"😆❤️","oldReact":false}],
      ["Ilya","",{"photos":[{"url":"https://images.squidge.org/images/2026/12/05/Vegetable_Trinity.jpg","alt":"Chopped onion, carrot and celery in a dish"},{"url":"https://images.squidge.org/images/2026/12/05/Garden_Strawberries_in_Germany.jpg","alt":"A glass bowl full of strawberries"}]}],
      ["Ilya","this is what he packed for you. I am sorry",{"seenBy":"Rose Landry"}],
      ["Rose","absolutely not",{"waReacts":"❤️","reply":5,"oldReact":false}],
      ["Rose","",{"link":{"url":"montrealeats.example","title":"The best churros in Montreal","imgdesc":"A tray of churros with a pot of chocolate sauce"}}],
      ["Rose","",{"call":"video","missed":true,"callLen":"21:52","callBack":true}]
    ]
  },
  {
    label: "Facebook: a Messenger group chat",
    cast: [{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbm","pov":"Ilya","group":true,"title":"craft services 🎬","online":false,"gpTwo":true,"faces":["Rose","Shane"],"picDesc":"","altPics":""},
    msgs: [
      ["sys","Today 23:15"],
      ["Rose","I can see the snack table from here. it's all fruit"],
      ["Shane","you're welcome"],
      ["Hayden","I told him. I said nobody wants an apple at midnight"],
      ["Ilya","I am at the gate with churros. security does not believe I know you"],
      ["Rose","",{"voice":"0:06"}],
      ["Rose","that was me telling security"],
      ["Shane","he's not on the list. I'm on the list",{"reply":4}],
      ["Hayden","leave him out there. keep the churros",{"reply":4}],
      ["Ilya","",{"photos":[{"desc":"A selfie: Ilya at a film set gate holding up a paper bag, next to a security guard who is not smiling"}]}],
      ["Ilya","Pike, I will remember this",{"seenBy":"Rose Landry, Hayden"}]
    ]
  },
  {
    label: "Classic Facebook 2013-16: a feed",
    cast: [{"name":"Yuna","profile":"yuna"},{"name":"Hayden","profile":"hayden"},{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbfeed","pov":"Shane","fbLook":"fbc13","fbTab":"0","altPics":""},
    msgs: [
      ["Rose","we wrapped!!!",{"time":"20m","sortOn":false,"msgbar":false,"fbBg":"purple-pink","fbReacts":"👍❤️","fbN":"24","fbC":"3","noShare":true,"picDesc":""}],
      ["Yuna","Best seats in the house for Shane's game tonight ❤️",{"time":"1h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/centrebell.jpg","alt":"The inside of the arena from high in the stands, the ice lit up and every seat full","land":true},{"desc":"Shane waving at the stands in the warm-up"},{"desc":"Two hot dogs and a giant popcorn"},{"desc":"The scoreboard: 2-0 after the first"}],"liked":true,"sortOn":false,"msgbar":false,"fbTall":false,"fbMore":"+5","fbReacts":"❤️👍😮","fbN":"87","fbC":"12","fbS":"3","picDesc":""}],
      ["Rose","Last night shoot. Someone please send snacks to set",{"time":"2h","photos":[{"desc":"A film set at night, lit by one big lamp"}],"sortOn":false,"msgbar":false,"fbReacts":"👍❤️","fbN":"24","fbC":"3","fbS":"2","picDesc":""}],
      ["Shane","Rink at 7. Bring skates, not excuses.",{"time":"3h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/HockeyBlur.png","alt":"Video: four kids in matching Montreal jerseys skating flat out, too fast to stay in focus"}],"liked":true,"sortOn":false,"msgbar":false,"fbPortrait":false,"vidMode":"still","fbReacts":"👍","fbN":"9","fbC":"1","fbS":"","picDesc":""}],
      ["Ilya","Someone has eaten the good mustard. {{I know who|He doesn't. It was him}}. He knows I know. [[Горчица!|Mustard!]]",{"time":"5h","photos":[{"desc":"An empty mustard jar, licked clean","title":"Exhibit A"},{"desc":"A Bears defenceman on a sofa, looking far too innocent","title":"The suspect"},{"desc":"A yellow smear on the fridge door","title":"The evidence"}],"sortOn":false,"msgbar":false,"fbCarousel":true,"fbReacts":"😆😮😡","fbN":"41","fbC":"7","fbS":"","picDesc":""}],
      ["Hayden","Sold out AGAIN. This city <<hockeydesk.example/voyageurs-sold-out>>",{"time":"6h","sortOn":false,"msgbar":false,"fbLink":true,"fbLVid":"","fbLImgDesc":"The Montreal bench on their feet after a goal","fbLUrl":"hockeydesk.example","fbLTitle":"Voyageurs sell out again, and it's only December","fbLDesc":"Fans packed the stands on Saturday night.","fbReacts":"👍❤️","fbN":"56","fbC":"4","fbS":"9","picDesc":""}]
    ]
  },
  {
    label: "Classic Facebook 2017-19: a post",
    cast: [{"name":"Rose","profile":"rose"},{"name":"Shane","profile":"shane"},{"name":"Ilya","profile":"ilya"}],
    chat: {"type":"fbone","pov":"","fbLook":"fbc17","altPics":""},
    msgs: [
      ["Rose","Night shoots all week. Someone please send snacks to set <<@Shane Hollander>>",{"time":"2h","photos":[{"desc":"A film set at night, lit by one big lamp"}],"liked":true,"cms":[{"id":"cmy167gu7484","from":"Shane","text":"on my way with {{fruit|And churros, under the fruit, where nobody on his team will see them}}","time":"1h","author":false,"reacts":"❤️ 2","more":"View 4 more replies","replies":[{"id":"cmy167gu7485","from":"Rose","text":"fruit is not a snack","time":"58m","author":true,"reacts":"😆 5","more":"","replies":[{"id":"cmy167gu7486","from":"Ilya","text":"<<@Rose Landry>> I bring chips. Real snacks. [[Не фрукты|Not fruit]]","time":"40m","author":false,"reacts":"","more":"","replies":[]}]}]},{"id":"cmy167gu7487","from":"Ilya","text":"I am coming too. We are in Montreal until Thursday","time":"30m","author":false,"reacts":"👍 1","more":"","replies":[]}],"sortOn":true,"msgbar":true,"fbReacts":"👍❤️😆","fbNames":"Ilya Rozanov and 213 others","fbN":"214","fbC":"38","fbS":"12","sortText":"Most relevant","msgTyped":"bringing churros","picDesc":""}]
    ]
  },
  {
    label: "Reddit: a thread",
    cast: [{"name":"Luca","profile":"luca"},{"name":"voyageurs_til_i_die","colour":"2","showInitials":true},{"name":"puck_bunny_no_more","colour":"6","showInitials":true},{"name":"BostonGarlicBread","colour":"3","showInitials":true},{"name":"hockey-ModTeam","colour":"5","initials":"M","showInitials":true}],
    chat: {"type":"rdthread","pov":"Luca","rdOld":false,"rdHere":"2.1k people are here","rdBanner":"","rdOn":true,"rdTyped":"rule 4 is my favourite rule","picDesc":"","altPics":""},
    msgs: [
      ["voyageurs_til_i_die","Saw them at the café on Saint-Laurent this morning. Same table. LAUGHING. Rozanov bought Hollander a muffin.\n\nSince when are they friends?? Not saying anything, just asking questions.",{"time":"4h","cms":[{"id":"cmy167gu9492","from":"puck_bunny_no_more","text":"They've known each other since World Juniors. Rivals are allowed to get coffee","time":"3h","author":false,"reacts":"","more":"","replies":[{"id":"cmy167gu9494","from":"BostonGarlicBread","text":"Rozanov doesn't have friends. He has people he hasn't beaten yet","time":"3h","author":false,"reacts":"","more":"","replies":[{"id":"cmy167gu9496","from":"","text":"Comment removed by moderator","time":"2h","author":false,"reacts":"","more":"","replies":[{"id":"cmy167gu9497","from":"voyageurs_til_i_die","text":"lol we all saw what you wrote before it got removed","time":"2h","author":false,"reacts":"","more":"","replies":[],"deleted":false,"rdTag":"op","rdUF":"none","noAward":false,"rdClick":false,"rdVoted":"upvoted","rdN":"57"}],"deleted":true,"rdUF":"none","noAward":true,"rdClick":false,"rdVoted":"","rdN":"31"}],"deleted":false,"rdUF":"typed","rdUFText":"Bears, still bitter","noAward":false,"rdClick":false,"rdVoted":"","rdN":"288"}],"deleted":false,"rdUF":"none","noAward":false,"rdClick":true,"rdVoted":"","rdN":"412","rdOff":"","rdPlus":"","rdMinus":""},{"id":"cmy167gu9498","from":"Luca","text":"it was a {{muffin|He knows which kind. He will never say how}}, not a ring. [[chömed abe|calm down]]","time":"2h","author":false,"reacts":"","more":"","replies":[],"deleted":false,"rdUF":"","noAward":false,"rdClick":false,"rdVoted":"","rdN":"96"},{"id":"cmy167gu9499","from":"hockey-ModTeam","text":"Friendly reminder that rule 4 is no guessing about players' private lives. Keep it to hockey, please.","time":"1h","author":false,"reacts":"","more":"","replies":[],"deleted":false,"rdTag":"mod","rdUF":"none","noAward":true,"rdClick":false,"rdVoted":"","rdN":"120"}],"rdNoTop":false,"rdNoStats":false,"rdUF":"none","rdNoDash":false,"rdTitle":"Hollander and Rozanov were seen getting coffee together and I need answers","rdFlair":"Rumour","rdClick":true,"rdVoted":"","rdN":"892","rdOff":"","rdPlus":"","rdMinus":"","rdC":"214","rdAward":false,"picDesc":""}]
    ]
  },
  {
    label: "Reddit: a subreddit",
    cast: [{"name":"Luca","profile":"luca"},{"name":"voyageurs_til_i_die","colour":"2","showInitials":true},{"name":"BostonGarlicBread","colour":"3","showInitials":true},{"name":"rinkside_rachel","colour":"1","showInitials":true},{"name":"StatsGuy99","colour":"1","showInitials":true}],
    chat: {"type":"rdfeed","pov":"","rdOld":false,"rdBanner":"","rdNoDash":false,"rdOnline":"4.8k","rdMembers":"2.1M","rdDesc":"News, highlights and arguments about hockey, from the NHL to your local rink.","picDesc":"","altPics":""},
    msgs: [
      ["voyageurs_til_i_die","Saw them at the café on Saint-Laurent this morning. Same table. LAUGHING. Rozanov bought Hollander a muffin.\n\nSince when are they friends?? Not saying anything, just asking questions.",{"time":"4h","rdNoTop":false,"rdNoStats":false,"rdUF":"none","rdTitle":"Hollander and Rozanov were seen getting coffee together and I need answers","rdFlair":"Rumour","rdClick":true,"rdVoted":"","rdN":"892","rdOff":"","rdPlus":"","rdMinus":"","rdC":"214","rdAward":false}],
      ["rinkside_rachel","",{"time":"6h","photos":[{"url":"https://images.squidge.org/images/2026/12/05/centrebell.jpg","alt":"The inside of the arena from high in the stands, the ice lit up and every seat full"},{"desc":"The crowd on its feet, arms up"},{"desc":"Hollander at centre ice with his stick in the air"}],"rdNoTop":false,"rdNoStats":false,"rdUF":"none","rdTitle":"Montreal last night. You could feel it when Hollander scored","fbTall":false,"rdClick":false,"rdVoted":"upvoted","rdN":"2.1k","rdC":"96","rdAward":false}],
      ["StatsGuy99","",{"time":"7h","photos":[{"desc":"A chart of Hollander's points per game, climbing","title":"Points"},{"desc":"A chart of his ice time, flat","title":"Ice time"},{"desc":"A chart of his points against Ottawa, off the top of the page","title":"Against Ottawa"}],"rdNoTop":false,"rdNoStats":false,"rdUF":"none","rdTitle":"Hollander's season so far, in three charts","rdFlair":"Stats","fbCarousel":true,"rdClick":false,"rdVoted":"","rdN":"640","rdC":"133","rdAward":false}],
      ["Luca","",{"time":"8h","vDesc":"Video: Izzy wanders across the desk and ignores every hand held out to her","rdNoTop":false,"rdNoStats":false,"rdUF":"","rdTitle":"My cat's review of last night's game in Zürich","fbPortrait":false,"dcVideoSrc":"https://archive.org/embed/izzy-unbothered","dcVideoTitle":"Izzy, unbothered","vVert":true,"vidMode":"real","rdClick":false,"rdVoted":"","rdN":"318","rdC":"27","rdAward":false}],
      ["BostonGarlicBread","",{"time":"9h","rdNoTop":false,"rdNoStats":false,"rdUF":"none","rdTitle":"TIL the ice resurfacer is 69 years old and still the best thing on the ice","fbLink":true,"fbLVid":"","fbLImg":"https://images.squidge.org/images/2026/12/05/ScotiaBank_Place_Inside_empty_2006.jpg","fbLAlt":"An empty ice hockey arena","fbLImgDesc":"","fbLUrl":"en.wikipedia.org","fbLHref":"https://en.wikipedia.org/wiki/Ice_resurfacer","fbLTitle":"Ice resurfacer - Wikipedia","rdClick":false,"rdVoted":"","rdN":"1.4k","rdC":"88","rdAward":false}]
    ]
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
