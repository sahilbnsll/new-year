/* ------------------------------------------------------------------
   EVERYTHING YOU MIGHT WANT TO CHANGE IS IN THIS FILE.
   Keep the quotes and commas, change the words.
------------------------------------------------------------------- */
export const CARD = {
  name: "Astha",
  petName: "Mutkhi",
  // At midnight, every tap on the sky brings up the next one.
  otherNames: ["Puchki", "Chunnu Munnu", "Cheeku Peeku", "Astha"],
  greeting: "Meri Mutkhi",
  alias: "(Astha, to everyone else)",
  address: ["A rooftop in Jaipur,", "right next to me"],
  from: "Sahil",

  // The story told while the drone flies over the city. First the small line, then the big one. Leave one empty to skip it.
  story: [
    ["", "I folded our whole story into one little city."],
    ["", "Hold on tight, Mutkhi."],
    ["28 September", "The day I first talked to you."],
    ["", "After that, every street led to you."],
    ["29 November", "Our first kiss."],
    ["19 and 20 December", "Our first date. A whole concert, and I kept looking at you."],
    ["31 December", "One rooftop. Just you and me."],
    ["", "In Jaipur, even the red lights are hearts."]
  ],

  // Small captions between two scenes.
  between: {
    months: ["", "I left twelve little promises up here for you."],
    dawn: ["", "And then comes our first morning of 2027."]
  },

  // What appears when she touches things on the rooftop.
  touch: {
    cat: "Even the cat stayed up for midnight.",
    us: "That's us. Don't move, it's perfect.",
    birds: "Two lovebirds. I wonder who they remind me of.",
    chai: "Two chais. One for you, one for me.",
    star: "You caught a falling star! Make a wish, Mutkhi."
  },

  // Photos and videos live in public/media. To swap one, replace the file and keep its name.
  photo: "us",
  photoCaption: "my favourite view",
  letterVideo: "hug",
  videoCaption: "us, on loop",

  // Twelve notes, one behind each dark window. She taps them before the countdown.
  windowNotes: [
    "Puchki, your laugh is my favourite sound.",
    "You make ordinary days worth remembering.",
    "I still get happy when your name lights up my phone.",
    "Cheeku Peeku, you're cute when you're angry. Sorry, it's true.",
    "You're the first person I want to tell everything to.",
    "Home feels like wherever you are.",
    "You're stronger than you give yourself credit for.",
    "Chunnu Munnu, I'd pick you again. Every single time.",
    "I keep making up new names for you. They all mean the same thing.",
    "You're beautiful, even on the days you don't feel it.",
    "Thank you for putting up with me this year.",
    "Meri Mutkhi. Sirf meri."
  ],

  // What the sealed letter says when she tries to open it before midnight.
  notYet: ["Not yet, Mutkhi.", "Patience, Puchki.", "Nice try, Chunnu Munnu.", "Still no, Cheeku Peeku.", "Astha. Midnight. Promise."],

  letter: [
    "It's 2027, and I wanted the first thing you read this year to be from me.",
    "Thank you for last year, and for the ordinary days most of all. The good mornings, the late nights, the small fights that never lasted, the laughing at nothing. You turned a regular year into one I want to keep.",
    "Astha is a beautiful name, and I hardly ever use it. You're Mutkhi, Puchki, Chunnu Munnu, Cheeku Peeku, and whatever I come up with tomorrow.",
    "I don't always say it properly. So I built you a little Jaipur out of paper, put the two of us on a roof, and made the whole sky wait for midnight. It's the closest I could get to showing you how it feels to have you.",
    "I don't have a long list of resolutions. I just want more of you. More of your laugh, more of your stories, more of us figuring things out together.",
    "Tum ho, toh sab kuch hai.",
    "Happy New Year, my love."
  ],

  // After the letter the two of you throw these into a campfire, one tap each. Then she writes a wish on a lantern.
  leaveBehind: ["Overthinking", "Stress", "Silly fights", "Bad days", "\"I'm fine\""],

  // What appears after each one burns.
  burnLines: ["Poof. Gone.", "Bye bye.", "We never needed that one.", "Good riddance.", "And that was the last one."],

  // One wish for each month of 2027.
  wishes: [
    "A slow, soft start. Hot chai and zero stress.",
    "So much love that you get tired of it. You won't.",
    "Colour everywhere, on Holi and on every other day.",
    "Something new that scares you a little and goes beautifully.",
    "Cold mangoes, long evenings, and me next to you for both.",
    "Your birthday month. Cake first, then anything you want.",
    "First rain, hot pakoras, and you stealing the last one.",
    "My birthday wish: good health for you and everyone you love.",
    "The month I first talked to you. I never wanted to stop.",
    "Diwali lights in every window, and you still the brightest.",
    "The month I first kissed you. I'm still not over it.",
    "Our first date was a concert. Let's do it all over again."
  ],

  // Our days. Each one gets a paper heart on the calendar and its own note.
  // photos: up to two, for example ["photos/concert.jpg"]. They replace the drawing on that page.
  ourDays: [
    { days: ["6-11"], note: "your birthday", photos: ["her"] },
    { days: ["8-24"], note: "my birthday", photos: ["him"] },
    { days: ["9-28"], note: "the day I first talked to you", photos: ["call"] },
    { days: ["11-29"], note: "our first kiss", photos: ["nap"] },
    { days: ["12-19", "12-20"], note: "our first date, at the concert", photos: ["concert", "show"] }
  ],

  // Photos and videos for the other months, by month number. They hide under gold foil too.
  monthPhotos: { 1: ["coat"], 2: ["dinner"], 3: ["laugh"], 4: ["goofy"], 5: ["sunny"], 7: ["aliens"], 10: ["night"] },

  // Other days, simply circled: "month-day": "what it is".
  dates: {
    "1-1": "today",
    "2-14": "ours",
    "3-22": "Holi",
    "10-29": "Diwali",
    "12-31": "back on this roof"
  },

  // Photos on the string of lights at sunrise. The first four (six on a laptop) hang there; "Our photos" shows them all.
  stringPhotos: ["silly", "lift2", "lift3", "laugh", "night", "nap", "aliens", "evening", "dinner", "sunny", "goofy", "show", "concert", "coat", "call", "her", "him", "us", "hug"]
};

/* turn: how a sideways phone video has to be rotated. focus: which part of it to show. */
export const VIDEO = {
  hug: {}, silly: { turn: -1 }, goofy: { turn: -1 }, sunny: { turn: -1 }, show: { turn: -1, focus: .57 }, night: { turn: -1 },
  evening: { turn: 1 }, coat: { turn: 1, focus: .44, up: true }
};
