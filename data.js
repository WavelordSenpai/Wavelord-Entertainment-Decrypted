const WL_CORE = [
  "The Holy Mountain","Everything Everywhere All At Once","Booksmart","John Wick 1",
  "Invincible (Season 1-2)","Blood of Zeus","Solo Leveling","Occultic Nine",
  "Shangri-La Frontier","Mashle Season 2","The Wrong Way to Use Healing Magic","Gate",
  "Goblin Slayer Season 2","Eighty Six (86)","Apotheosis Season 2","Jujutsu Kaisen Season 2",
  "The Apothecary Diaries","The Kingdoms of Ruin","Berserk of Gluttony","Claymore",
  "Dr. Stone: New World Season 2","K (Season 1-2)","Talentless Nana","Eminence in Shadow Season 2",
  "Rising of the Shield Hero Season 3","Loki Season 1-2","Timmy Failure: Mistakes Were Made",
  "The Last Kingdom (Season 1-5)","Time After Time","The Time Machine","Rakka","Moon Knight",
  "Wonka","Kung Fu Panda 4","Matrix Resurrections","Avatar: Way of Water",
  "Aquaman and the Lost Kingdom","Pathaan","Fighter","Edge of Tomorrow","Young Sheldon",
  "Foundation","The Boys","Wu Assassins","Raised by Wolves","Cyberpunk: Edgerunners",
  "House of the Dragon","Rurouni Kenshin (2012)","Red Notice","6 Underground",
  "Star Wars: The Clone Wars","The Mandalorian","IF","Incoming","Gemini Man","Game of Thrones",
  "Altered Carbon","Orion and the Dark","Replicas","Monkey King (Netflix Animation)",
  "Locke & Key","Preacher","Black Sails","The Walking Dead","Mortal Kombat (2021)",
  "The Mummy (Lee Cronin)","Se7en","Zodiac","Widows' Bay",
  "Master and Commander: The Far Side of the World","The Northman","The Green Knight","Peaky Blinders"
];

const WL_2025 = [
  "Hero No.1","Sinners","Panda Plan","The Devil's Advocate","Silence of the Lambs",
  "Angel Heart","Hannibal","Sakamoto Days","Penny Dreadful","The OA","The Leftovers",
  "Dispatches from Elsewhere","1899","Sense8","Touch","Archive 81","Severance"
];

const WL_ANIME = [
  "Dandadan","Wistoria: Wand and Sword","Why Does Nobody Remember Me in This World?",
  "Phi Brain","My Instant Death Ability is Overpowered","Blue Miburo","Re:Zero","Suzume"
];

const WL_TEMPLATE = [
  "Theme",
  "Symbolism",
  "Concept Layer",
  "Etymology / Philology",
  "Geometria",
  "Debate",
  "Deeper Meaning",
  "Wavelord Perspective"
];

const WL_TITLES = [
  ...WL_CORE.map((t, i) => ({ title: t, cat: "Core", num: i + 1 })),
  ...WL_2025.map((t, i) => ({ title: t, cat: "2025", num: 74 + i })),
  ...WL_ANIME.map((t, i) => ({ title: t, cat: "Anime", num: 91 + i }))
];
