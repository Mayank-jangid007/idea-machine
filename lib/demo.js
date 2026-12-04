// Template-based fallback for when no Gemini API key is configured.
// Everything is built from the topic itself, so demo results still feel
// specific instead of showing one canned block of text.

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pick(list, seed, count) {
  const out = [];
  const used = new Set();
  let i = seed % list.length;
  while (out.length < Math.min(count, list.length)) {
    if (!used.has(i)) {
      out.push(list[i]);
      used.add(i);
    }
    i = (i + 3) % list.length;
    if (used.size === list.length) break;
  }
  return out;
}

const TITLES = {
  Song: {
    English: [
      (t) => `${t} | Official Music Video`,
      (t) => `${t} (Official Audio) — The One on Repeat`,
      (t) => `This ${t} Song Hits Different`,
      (t) => `${t} | Lyrics Video`,
      (t) => `POV: ${t} Just Dropped`,
      (t) => `Why Everyone Is Talking About ${t}`,
      (t) => `${t} — A Song You'll Feel in Your Chest`,
      (t) => `${t} But Make It a Banger`,
      (t) => `The Story Behind ${t} | New Song`,
      (t) => `${t} — Play This Once, Thank Us Later`,
      (t) => `${t} | Official Release`,
      (t) => `If ${t} Was a Feeling, This Is the Song`,
    ],
    Hinglish: [
      (t) => `${t} Wala Gaana Jo Sabko Pasand Aayega`,
      (t) => `${t} — Dil Ko Chhu Jane Wala Song`,
      (t) => `${t} Sun Ke Sab Hairaan Reh Gaye`,
      (t) => `Ye ${t} Wala Gaana Repeat Pe Chalega`,
      (t) => `${t} | Naya Gaana, Purani Yaadein`,
      (t) => `${t} — Ek Baar Suno, Baar Baar Sunoge`,
      (t) => `${t} Gaana Jo Seedha Dil Tak Jata Hai`,
      (t) => `${t} | Official Song — Full Feel Ke Saath`,
      (t) => `${t} Wala Mood, ${t} Wala Gaana`,
      (t) => `${t} — Is Gaane Ne Sabko Rula Diya`,
    ],
    Hindi: [
      (t) => `${t} | नया गाना जो सबको पसंद आएगा`,
      (t) => `${t} — दिल को छू जाने वाला गीत`,
      (t) => `${t} | आधिकारिक संगीत वीडियो`,
      (t) => `यह ${t} वाला गाना बार-बार सुनोगे`,
      (t) => `${t} — एक गाना, हज़ार एहसास`,
      (t) => `${t} | गीत के बोल के साथ`,
      (t) => `${t} सुनकर सब भावुक हो गए`,
      (t) => `${t} — इस गाने ने सबका दिल जीत लिया`,
      (t) => `${t} | नया रिलीज़`,
      (t) => `${t} — सुनो, महसूस करो`,
    ],
  },
  'Short Film': {
    English: [
      (t) => `${t} | A Short Film That Stays With You`,
      (t) => `What Happens When ${t}… | Short Film`,
      (t) => `${t} — The Ending Nobody Saw Coming`,
      (t) => `${t} | Award-Worthy Short Film`,
      (t) => `He Chose ${t}. Then Everything Changed.`,
      (t) => `${t} | A Story in Under 15 Minutes`,
      (t) => `The Last Scene of ${t} Will Break You`,
      (t) => `${t} — A Short Film About Choices`,
      (t) => `${t} | Watch Till the End`,
      (t) => `${t} — Some Stories Don't Need Words`,
    ],
    Hinglish: [
      (t) => `${t} | Ek Short Film Jo Sochne Par Majboor Kar Degi`,
      (t) => `${t} — Aakhir Me Jo Hua, Koi Soch Nahi Sakta`,
      (t) => `${t} | Dil Ko Chhu Lene Wali Kahani`,
      (t) => `${t} — 10 Minute Ki Film, Zindagi Bhar Ka Asar`,
      (t) => `${t} | Short Film — Ant Tak Dekho`,
      (t) => `${t} — Ek Chhoti Si Kahani, Bada Sa Sach`,
      (t) => `${t} | Ye Film Aapko Rula Degi`,
      (t) => `${t} — Jab Usne ${t} Chuna, Sab Badal Gaya`,
      (t) => `${t} | Short Film Hindi Me`,
      (t) => `${t} — Kahani Jo Har Kisi Ki Hai`,
    ],
    Hindi: [
      (t) => `${t} | एक लघु फिल्म जो सोचने पर मजबूर कर देगी`,
      (t) => `${t} — अंत कोई सोच नहीं सकता`,
      (t) => `${t} | दिल को छू लेने वाली कहानी`,
      (t) => `${t} — छोटी फिल्म, बड़ा सच`,
      (t) => `${t} | अंत तक ज़रूर देखें`,
      (t) => `${t} — यह फिल्म आपको रुला देगी`,
      (t) => `${t} | हिंदी लघु फिल्म`,
      (t) => `${t} — एक कहानी, हज़ार एहसास`,
      (t) => `${t} | चुनावों पर एक फिल्म`,
      (t) => `${t} — कुछ कहानियों को शब्द नहीं चाहिए`,
    ],
  },
  'YouTube Video': {
    English: [
      (t) => `${t} — Everything You Need to Know`,
      (t) => `I Tried ${t} for 7 Days — Here's What Happened`,
      (t) => `${t} Explained in 10 Minutes`,
      (t) => `5 Things About ${t} Nobody Tells You`,
      (t) => `${t}: Beginner to Pro (Full Guide)`,
      (t) => `The Truth About ${t}`,
      (t) => `${t} — Watch This Before You Start`,
      (t) => `Why ${t} Is Blowing Up Right Now`,
      (t) => `${t} Mistakes Everyone Makes (And How to Fix Them)`,
      (t) => `${t} | Honest Review & Breakdown`,
    ],
    Hinglish: [
      (t) => `${t} — Sab Kuch Jo Aapko Jaanna Chahiye`,
      (t) => `${t} Ke Baare Me 5 Baatein Jo Koi Nahi Batata`,
      (t) => `Maine 7 Din ${t} Try Kiya — Phir Jo Hua…`,
      (t) => `${t} | Poori Guide Hindi Me`,
      (t) => `${t} Ki Asli Sachai`,
      (t) => `${t} Shuru Karne Se Pehle Ye Dekh Lo`,
      (t) => `${t} — Galtiyan Jo Sab Karte Hain`,
      (t) => `${t} Aajkal Itna Viral Kyun Hai?`,
      (t) => `${t} | Honest Review`,
      (t) => `${t} Samjho Sirf 10 Minute Me`,
    ],
    Hindi: [
      (t) => `${t} — सब कुछ जो आपको जानना चाहिए`,
      (t) => `${t} के बारे में 5 बातें जो कोई नहीं बताता`,
      (t) => `${t} | पूरी जानकारी हिंदी में`,
      (t) => `${t} की असली सच्चाई`,
      (t) => `${t} शुरू करने से पहले यह देख लो`,
      (t) => `${t} — गलतियाँ जो सब करते हैं`,
      (t) => `${t} आजकल इतना वायरल क्यों है?`,
      (t) => `${t} | ईमानदार समीक्षा`,
      (t) => `${t} समझो सिर्फ 10 मिनट में`,
      (t) => `मैंने 7 दिन ${t} आज़माया — फिर जो हुआ…`,
    ],
  },
};

const VIBE_TITLES = {
  Hype: [
    (t) => `${t} 🔥 This One Is About to Blow Up`,
    (t) => `${t} — The Internet Isn't Ready for This`,
  ],
  Emotional: [
    (t) => `${t} — This One Will Stay in Your Heart`,
    (t) => `For Anyone Who Ever Felt ${t}…`,
  ],
  Funny: [
    (t) => `${t} But It Keeps Getting Funnier`,
    (t) => `Nobody Expected ${t} to Go Like THIS 😂`,
  ],
  Cinematic: [
    (t) => `${t} | A Visual Experience`,
    (t) => `${t} — Shot Like a Film, Felt Like a Dream`,
  ],
};

const HOOKS = {
  Song: [
    (t) => `Some songs you hear. ${t} is one you feel.`,
    (t) => `We made ${t} for the moments words can't explain.`,
  ],
  'Short Film': [
    (t) => `Fifteen minutes. One story. ${t} will stay with you long after it ends.`,
    (t) => `What would you do if you were in ${t}? Watch and decide.`,
  ],
  'YouTube Video': [
    (t) => `Everything about ${t} — explained simply, honestly, and in one video.`,
    (t) => `You asked, we delivered: the complete ${t} breakdown is here.`,
  ],
};

const TYPE_TAGS = {
  Song: ['newsong', 'musicvideo', 'newmusic', 'originalsong', 'songrelease', 'musiclovers', 'nowplaying', 'musicvideo2026', 'indiemusic', 'songoftheday'],
  'Short Film': ['shortfilm', 'shortmovie', 'indiefilm', 'filmmaking', 'shortfilmfestival', 'indiecinema', 'mustwatch', 'emotionalfilm', 'storytelling', 'filmcommunity'],
  'YouTube Video': ['youtubevideo', 'mustwatch', 'viralvideo', 'trendingnow', 'watchtillend', 'newvideo', 'youtubecreator', 'videobreakdown', 'explained', 'fullguide'],
};

const LANG_TAGS = {
  English: ['english'],
  Hinglish: ['hinglish', 'desi', 'indiancreator'],
  Hindi: ['hindi', 'hindivideo', 'desi'],
};

const VIBE_TAGS = {
  Hype: ['viral', 'trending', 'blowup'],
  Emotional: ['emotional', 'feelings', 'hearttouching'],
  Funny: ['funny', 'comedy', 'lol'],
  Cinematic: ['cinematic', 'visualart', 'aesthetic'],
};

function squish(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function buildHashtags(topic, type, language, vibe) {
  const tags = new Set();
  const clean = topic.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').trim();
  const words = clean.split(/\s+/).filter((w) => w.length > 2);
  if (clean) tags.add(squish(topic));
  words.forEach((w) => tags.add(w));
  if (words.length > 1) tags.add(words.slice(0, 2).join(''));
  TYPE_TAGS[type].forEach((t) => tags.add(t));
  LANG_TAGS[language].forEach((t) => tags.add(t));
  VIBE_TAGS[vibe].forEach((t) => tags.add(t));
  tags.add('youtube');
  return [...tags].slice(0, 20);
}

function buildDescription(topic, type, language, vibe, seed) {
  const hook = HOOKS[type][seed % HOOKS[type].length](topic);
  const vibeLine = {
    Hype: 'Turn the volume up — this one is made to be shared.',
    Emotional: 'Best experienced with headphones, somewhere quiet.',
    Funny: 'Fair warning: you will laugh at least once. Probably more.',
    Cinematic: 'Shot and graded like a film — watch it on the biggest screen you have.',
  }[vibe];

  if (type === 'Song') {
    return `${hook}\n\n"${topic}" is our newest release, and it's the one we keep coming back to in the studio. Built around a melody that refuses to leave your head, this track blends honest writing with a sound made for late-night drives, long playlists and louder speakers. ${vibeLine}\n\nIf it connects with you, tell us the one line that stayed with you — we read every comment. Stream it, save it, and share it with the one person who needs to hear it today.\n\n🎧 Listen, like and subscribe for a new release every week.\n🔔 Turn on notifications so you never miss a drop.`;
  }
  if (type === 'Short Film') {
    return `${hook}\n\n"${topic}" is a short film about the moments that quietly change everything. No big speeches, no shortcuts — just a story told the way it deserves to be told, with performances that let the silences speak. ${vibeLine}\n\nWe made this film with a small crew and a lot of heart, and we'd love to know what the ending meant to you. Drop your interpretation in the comments — the best ones get pinned.\n\n🎬 Subscribe for a new short film every month.\n❤️ Share this with someone who loves good stories.`;
  }
  return `${hook}\n\nIn this video we break down ${topic} step by step — what it is, why it matters right now, the mistakes most people make, and how to actually get it right. No fluff, no filler: just the useful stuff, in the order you need it. ${vibeLine}\n\nTimestamps and resources are pinned in the comments so you can jump straight to the part you came for. If this helped you, a like genuinely helps the channel reach more people like you.\n\n👍 Like, comment your biggest takeaway, and subscribe for a new video every week.\n🔔 Hit the bell so you don't miss the next one.`;
}

export function generateDemo({ topic, type, language, vibe }) {
  const seed = hashCode(topic + type + language + vibe);
  const bank = TITLES[type][language] || TITLES[type].English;
  const titles = pick(bank, seed, 8).map((fn) => fn(topic));
  (VIBE_TITLES[vibe] || []).forEach((fn) => titles.push(fn(topic)));
  return {
    titles: titles.slice(0, 10),
    description: buildDescription(topic, type, language, vibe, seed),
    hashtags: buildHashtags(topic, type, language, vibe),
  };
}
