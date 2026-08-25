import type { LString, ItemId, ShapeId, Lang } from '../types';

/** Shorthand for building a bilingual string. */
export const L = (en: string, ms: string): LString => ({ en, ms });

export const pick = (s: LString, lang: Lang) => s[lang];

/* ============================================================
   Number words — spoken and shown
   ============================================================ */
const EN_ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten',
  'eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];

const MS_ONES = ['kosong','satu','dua','tiga','empat','lima','enam','tujuh','lapan','sembilan','sepuluh',
  'sebelas','dua belas','tiga belas','empat belas','lima belas','enam belas','tujuh belas','lapan belas',
  'sembilan belas','dua puluh'];

export function numberWord(n: number): LString {
  if (n <= 20 && n >= 0) return L(EN_ONES[n], MS_ONES[n]);
  if (n < 100) {
    const tens = Math.floor(n / 10), ones = n % 10;
    const enTens = ['','ten','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'][tens];
    const en = ones ? `${enTens}-${EN_ONES[ones]}` : enTens;
    const ms = ones ? `${MS_ONES[tens]} puluh ${MS_ONES[ones]}` : `${MS_ONES[tens]} puluh`;
    return L(en, ms);
  }
  if (n === 100) return L('one hundred', 'seratus');
  return L(String(n), String(n));
}

/* ============================================================
   Bakery goods
   ============================================================ */
export const ITEM_EMOJI: Record<ItemId, string> = {
  cupcake: '🧁', cookie: '🍪', donut: '🍩', cake: '🍰', croissant: '🥐',
  pie: '🥧', bread: '🍞', pretzel: '🥨', candy: '🍬', lollipop: '🍭',
  strawberry: '🍓', cherry: '🍒', egg: '🥚', jar: '🍯', teapot: '🫖',
};

export const ITEM_NAME: Record<ItemId, LString> = {
  cupcake: L('cupcake', 'kek cawan'),  cookie: L('cookie', 'biskut'),
  donut:   L('doughnut', 'donat'),     cake:   L('cake', 'kek'),
  croissant: L('croissant', 'kroisan'), pie:   L('pie', 'pai'),
  bread:   L('bread roll', 'roti'),    pretzel: L('pretzel', 'pretzel'),
  candy:   L('sweet', 'gula-gula'),    lollipop: L('lollipop', 'lolipop'),
  strawberry: L('strawberry', 'strawberi'), cherry: L('cherry', 'ceri'),
  egg:     L('egg', 'telur'),          jar:    L('honey jar', 'balang madu'),
  teapot:  L('teapot', 'teko'),
};

/** Plural for English; Malay pluralises by context so it stays the same. */
export function itemName(item: ItemId, count: number): LString {
  const n = ITEM_NAME[item];
  return L(count === 1 ? n.en : `${n.en}s`, n.ms);
}

/* ============================================================
   Shapes
   ============================================================ */
export const SHAPE_NAME: Record<ShapeId, LString> = {
  circle: L('circle', 'bulatan'),
  square: L('square', 'segi empat sama'),
  triangle: L('triangle', 'segi tiga'),
  rectangle: L('rectangle', 'segi empat tepat'),
  oval: L('oval', 'bujur'),
  star: L('star', 'bintang'),
  heart: L('heart', 'hati'),
  diamond: L('diamond', 'wajik'),
  cube: L('cube', 'kubus'),
  sphere: L('sphere', 'sfera'),
  cone: L('cone', 'kon'),
  cylinder: L('cylinder', 'silinder'),
};

export const SHAPE_SIDES: Partial<Record<ShapeId, number>> = {
  circle: 0, oval: 0, triangle: 3, square: 4, rectangle: 4, diamond: 4,
};

/* ============================================================
   UI copy
   ============================================================ */
export const T = {
  /* --- home --- */
  appName:       L("Nuha's Bakery", 'Bakeri Nuha'),
  tagline:       L('A maths adventure', 'Pengembaraan matematik'),
  play:          L('Play', 'Main'),
  keepBaking:    L('Keep baking!', 'Terus membakar!'),
  whoIsBaking:   L('Who is baking today?', 'Siapa membakar hari ini?'),
  yourName:      L('Your name', 'Nama kamu'),
  start:         L("Let's bake!", 'Jom bakar!'),
  chooseLang:    L('Choose your language', 'Pilih bahasa kamu'),

  /* --- map --- */
  bakeryStreet:  L('Bakery Street', 'Jalan Bakeri'),
  chooseShop:    L('Tap a shop to bake!', 'Ketik kedai untuk membakar!'),
  locked:        L('Finish the shop before this one', 'Habiskan kedai sebelum ini'),
  lockedLevel:   L('Finish the step before this one', 'Habiskan langkah sebelum ini'),
  step:          L('Step', 'Langkah'),
  myBakery:      L('My Bakery', 'Bakeri Saya'),
  stars:         L('stars', 'bintang'),

  /* --- play --- */
  tapToHear:     L('Tap to hear again', 'Ketik untuk dengar lagi'),
  checkIt:       L('Check', 'Semak'),
  next:          L('Next', 'Seterusnya'),
  tryAgain:      L('Try again', 'Cuba lagi'),
  countAloud:    L('Tap each one to count', 'Ketik satu-satu untuk kira'),
  toShare:       L('to share', 'untuk dikongsi'),
  howMany:       L('How many?', 'Berapa banyak?'),
  quit:          L('Leave this step?', 'Tinggalkan langkah ini?'),
  quitYes:       L('Yes, leave', 'Ya, keluar'),
  quitNo:        L('Keep baking', 'Terus main'),

  /* --- praise, rotated at random --- */
  praise: [
    L('Perfect!', 'Sempurna!'),
    L('You did it!', 'Kamu berjaya!'),
    L('Yummy!', 'Sedap!'),
    L('Well done!', 'Syabas!'),
    L('Brilliant!', 'Bagus sekali!'),
    L('Chef Manis is proud!', 'Chef Manis bangga!'),
    L('Sweet!', 'Manis!'),
    L('Amazing!', 'Hebat!'),
  ] as LString[],

  encourage: [
    L('Almost! Look again.', 'Hampir! Tengok sekali lagi.'),
    L('Not quite — try once more.', 'Belum tepat — cuba sekali lagi.'),
    L('Have another go!', 'Cuba lagi ya!'),
    L("Let's count slowly.", 'Jom kira perlahan-lahan.'),
  ] as LString[],

  /* --- results --- */
  levelDone:     L('Step complete!', 'Langkah selesai!'),
  worldDone:     L('Shop complete!', 'Kedai selesai!'),
  youEarned:     L('You earned', 'Kamu dapat'),
  newDecoration: L('New decoration for your bakery!', 'Hiasan baharu untuk bakeri kamu!'),
  playAgain:     L('Play again', 'Main lagi'),
  backToMap:     L('Back to the street', 'Kembali ke jalan'),
  nextStep:      L('Next step', 'Langkah seterusnya'),
  perfectRun:    L('Perfect! No mistakes!', 'Sempurna! Tiada salah!'),

  /* --- parent zone --- */
  parentZone:    L('Parent Zone', 'Ruang Ibu Bapa'),
  parentGate:    L('For grown-ups — what is', 'Untuk dewasa — berapakah'),
  parentGateSub: L('Tap the answer to continue', 'Ketik jawapan untuk teruskan'),
  progress:      L('Progress', 'Kemajuan'),
  settings:      L('Settings', 'Tetapan'),
  curriculum:    L('Curriculum', 'Kurikulum'),
  accuracy:      L('Accuracy', 'Ketepatan'),
  timePlayed:    L('Played', 'Dimainkan'),
  notStarted:    L('Not started', 'Belum mula'),
  mastered:      L('Mastered', 'Dikuasai'),
  practising:    L('Practising', 'Berlatih'),
  soundOn:       L('Sound effects', 'Kesan bunyi'),
  voiceOn:       L('Spoken instructions', 'Arahan bersuara'),
  showBoth:      L('Show both languages', 'Tunjuk dua bahasa'),
  language:      L('Main language', 'Bahasa utama'),
  resetAll:      L('Reset all progress', 'Set semula semua kemajuan'),
  resetSure:     L('This erases every star. Are you sure?', 'Ini memadam semua bintang. Anda pasti?'),
  alignedTo:     L('Aligned to', 'Diselaraskan dengan'),
  totalStars:    L('Total stars', 'Jumlah bintang'),
  levelsDone:    L('Steps done', 'Langkah selesai'),

  /* --- comparison words reused across question types --- */
  more:          L('more', 'lebih banyak'),
  fewer:         L('fewer', 'kurang'),
  same:          L('the same', 'sama banyak'),
  taller:        L('taller', 'lebih tinggi'),
  shorter:       L('shorter', 'lebih rendah'),
  bigger:        L('bigger', 'lebih besar'),
  smaller:       L('smaller', 'lebih kecil'),
  above:         L('above', 'di atas'),
  below:         L('below', 'di bawah'),
  leftOf:        L('to the left', 'di sebelah kiri'),
  rightOf:       L('to the right', 'di sebelah kanan'),
};

/** Pick a random entry from a bilingual list. */
export const randomOf = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
