import type { Question, Rng, ItemId, ShapeId, Choice, LString } from '../types';
import { L, numberWord, ITEM_NAME, itemName, SHAPE_NAME, T } from '../i18n/strings';

/* ============================================================
   Seeded randomness — mulberry32.
   A level's questions are stable for one run but differ between
   runs, so replaying a step is practice, not memorisation.
   ============================================================ */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ri = (rng: Rng, min: number, max: number) =>
  min + Math.floor(rng() * (max - min + 1));

export function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const oneOf = <T,>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

const SWEET: ItemId[] = ['cupcake', 'cookie', 'donut', 'cake', 'croissant', 'pie', 'pretzel', 'candy', 'lollipop'];
const FRUIT: ItemId[] = ['strawberry', 'cherry'];

export const anyItem = (rng: Rng): ItemId => oneOf(rng, SWEET);
export const anyFruit = (rng: Rng): ItemId => oneOf(rng, [...FRUIT, 'candy' as ItemId]);

let uid = 0;
const nextId = () => `q${++uid}`;

/** Capitalise a sentence that begins with an interpolated word. */
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/* ============================================================
   Distractors.

   Wrong answers are chosen to mirror real counting errors —
   off-by-one from double-counting or skipping — rather than
   being random. A near-miss makes the child re-count; a wild
   miss teaches nothing.
   ============================================================ */
function numericOptions(
  rng: Rng, correct: number, howMany: number, lo: number, hi: number,
): { options: Choice[]; correct: number } {
  const pool = new Set<number>();
  // nearest neighbours first — the mistakes children actually make
  for (const d of [1, -1, 2, -2, 3, -3]) {
    const v = correct + d;
    if (v >= lo && v <= hi && v !== correct) pool.add(v);
    if (pool.size >= howMany - 1 + 2) break;
  }
  let guard = 0;
  while (pool.size < howMany - 1 && guard++ < 60) {
    const v = ri(rng, lo, hi);
    if (v !== correct) pool.add(v);
  }
  const wrong = shuffle(rng, [...pool]).slice(0, howMany - 1);
  const values = shuffle(rng, [correct, ...wrong]);
  return {
    options: values.map(v => ({ kind: 'number', value: v }) as Choice),
    correct: values.indexOf(correct),
  };
}

function wordOptions(rng: Rng, correct: LString, wrong: LString[]): { options: Choice[]; correct: number } {
  const all = shuffle(rng, [correct, ...wrong]);
  return {
    options: all.map(w => ({ kind: 'word', label: w }) as Choice),
    correct: all.findIndex(w => w === correct),
  };
}

/* ============================================================
   Question builders, one per skill
   ============================================================ */

/** "How many cupcakes?" — count a loose set, choose the numeral. */
export function qCountChoose(rng: Rng, count: number, lo: number, hi: number, opts: {
  item?: ItemId; layout?: 'scatter' | 'row' | 'grid'; choices?: number;
} = {}): Question {
  const item = opts.item ?? anyItem(rng);
  const { options, correct } = numericOptions(rng, count, opts.choices ?? 3, lo, hi);
  return {
    id: nextId(),
    // always plural in the question ("How many cookies?"), singular
    // only in the celebration ("One cookie!")
    prompt: L(`How many ${itemName(item, 2).en}?`, `Berapa banyak ${ITEM_NAME[item].ms}?`),
    hint: L('Point at each one and count out loud.', 'Tunjuk satu-satu dan kira dengan kuat.'),
    celebrate: L(cap(`${numberWord(count).en} ${itemName(item, count).en}!`), cap(`${numberWord(count).ms} ${ITEM_NAME[item].ms}!`)),
    stage: { type: 'items', item, count, layout: opts.layout ?? 'scatter' },
    input: { type: 'choice', options, correct },
  };
}

/** One-to-one correspondence: tap each item exactly once. */
export function qTapCount(rng: Rng, count: number): Question {
  const item = anyItem(rng);
  return {
    id: nextId(),
    prompt: L(`Tap each ${ITEM_NAME[item].en} to count them.`, `Ketik setiap ${ITEM_NAME[item].ms} untuk mengira.`),
    hint: L('Tap them one at a time — do not miss any!', 'Ketik satu demi satu — jangan tertinggal!'),
    celebrate: L(cap(`${numberWord(count).en} altogether!`), cap(`${numberWord(count).ms} semuanya!`)),
    stage: { type: 'items', item, count, layout: 'scatter', tappable: true },
    input: { type: 'tapCount', target: count },
  };
}

/** Subitising in a five- or ten-frame. */
export function qFrame(rng: Rng, count: number, size: 5 | 10 | 20, lo: number, hi: number): Question {
  const item = anyItem(rng);
  const { options, correct } = numericOptions(rng, count, 3, lo, hi);
  return {
    id: nextId(),
    prompt: L('How many are in the tray?', 'Berapa banyak dalam dulang?'),
    hint: size === 10
      ? L('A full row is five. Count on from there.', 'Satu baris penuh ialah lima. Kira dari situ.')
      : L('Look at the empty spaces too.', 'Lihat ruang kosong juga.'),
    celebrate: L(cap(numberWord(count).en), cap(numberWord(count).ms)),
    stage: { type: 'frame', item, count, size },
    input: { type: 'choice', options, correct },
  };
}

/** Produce a set: put exactly N items on the tray. */
export function qBuildSet(rng: Rng, target: number, max: number): Question {
  const item = anyItem(rng);
  return {
    id: nextId(),
    prompt: L(`Put ${numberWord(target).en} ${itemName(item, target).en} on the tray.`,
              `Letak ${numberWord(target).ms} ${ITEM_NAME[item].ms} di atas dulang.`),
    hint: L('Tap + to add one, − to take one away.', 'Ketik + untuk tambah, − untuk buang.'),
    celebrate: L('The tray is ready!', 'Dulang sudah siap!'),
    stage: { type: 'none' },
    input: { type: 'buildSet', target, max, item },
  };
}

/** Match a spoken/shown numeral to the tray holding that many. */
export function qMatchNumeral(rng: Rng, target: number, lo: number, hi: number): Question {
  const item = anyItem(rng);
  const others = new Set<number>();
  for (const d of [1, -1, 2, -2]) {
    const v = target + d;
    if (v >= lo && v <= hi && v !== target) others.add(v);
  }
  const wrong = shuffle(rng, [...others]).slice(0, 2);
  const counts = shuffle(rng, [target, ...wrong]);
  return {
    id: nextId(),
    prompt: L(`Which tray has ${numberWord(target).en}?`, `Dulang mana ada ${numberWord(target).ms}?`),
    hint: L('Count each tray carefully.', 'Kira setiap dulang dengan teliti.'),
    celebrate: L('That is the one!', 'Itu dia!'),
    stage: { type: 'groups', groups: counts.map(c => ({ item, count: c })) },
    input: {
      type: 'choice',
      options: counts.map((_, i) => ({ kind: 'word', label: L(`Tray ${i + 1}`, `Dulang ${i + 1}`) }) as Choice),
      correct: counts.indexOf(target),
    },
  };
}

/** Compare two quantities: more / fewer / same. */
export function qCompare(rng: Rng, a: number, b: number, which: 'more' | 'fewer'): Question {
  const item = anyItem(rng);
  const other = oneOf(rng, SWEET.filter(s => s !== item));
  const groups = [{ item, count: a }, { item: other, count: b }];
  const winner = which === 'more' ? (a > b ? 0 : 1) : (a < b ? 0 : 1);
  return {
    id: nextId(),
    prompt: which === 'more'
      ? L('Which plate has MORE?', 'Pinggan mana LEBIH BANYAK?')
      : L('Which plate has FEWER?', 'Pinggan mana KURANG?'),
    hint: L('Match them up one to one. Which one runs out first?',
            'Padankan satu lawan satu. Mana yang habis dahulu?'),
    celebrate: which === 'more'
      ? L(cap(`${numberWord(Math.max(a, b)).en} is more than ${numberWord(Math.min(a, b)).en}.`),
          cap(`${numberWord(Math.max(a, b)).ms} lebih banyak daripada ${numberWord(Math.min(a, b)).ms}.`))
      : L(cap(`${numberWord(Math.min(a, b)).en} is fewer than ${numberWord(Math.max(a, b)).en}.`),
          cap(`${numberWord(Math.min(a, b)).ms} kurang daripada ${numberWord(Math.max(a, b)).ms}.`)),
    stage: { type: 'groups', groups },
    input: {
      type: 'choice',
      options: [
        { kind: 'word', label: L('Left plate', 'Pinggan kiri') },
        { kind: 'word', label: L('Right plate', 'Pinggan kanan') },
      ],
      correct: winner,
    },
  };
}

/** Are these two groups equal? Builds the idea of "same". */
export function qSameOrNot(rng: Rng, a: number, b: number): Question {
  const item = anyItem(rng);
  const other = oneOf(rng, SWEET.filter(s => s !== item));
  const equal = a === b;
  return {
    id: nextId(),
    prompt: L('Do both plates have the SAME number?', 'Adakah kedua-dua pinggan SAMA BANYAK?'),
    hint: L('Count one plate, then the other.', 'Kira satu pinggan, kemudian yang lain.'),
    celebrate: equal ? L('Yes — the same!', 'Ya — sama banyak!') : L('No — different!', 'Tidak — berbeza!'),
    stage: { type: 'groups', groups: [{ item, count: a }, { item: other, count: b }] },
    input: {
      type: 'choice',
      options: [
        { kind: 'word', label: L('Yes, same', 'Ya, sama') },
        { kind: 'word', label: L('No, different', 'Tidak, berbeza') },
      ],
      correct: equal ? 0 : 1,
    },
  };
}

/** Order numerals from smallest to largest. */
export function qOrder(rng: Rng, values: number[], dir: 'up' | 'down' = 'up'): Question {
  const shown = shuffle(rng, values);
  const sorted = [...values].sort((x, y) => (dir === 'up' ? x - y : y - x));
  return {
    id: nextId(),
    prompt: dir === 'up'
      ? L('Tap the numbers from smallest to biggest.', 'Ketik nombor dari terkecil ke terbesar.')
      : L('Tap the numbers from biggest to smallest.', 'Ketik nombor dari terbesar ke terkecil.'),
    hint: L('Which number would you say first when counting?', 'Nombor mana kamu sebut dahulu semasa mengira?'),
    celebrate: L('In order!', 'Tersusun!'),
    stage: { type: 'none' },
    input: {
      type: 'sequence',
      options: shown.map(v => ({ kind: 'number', value: v }) as Choice),
      correctOrder: sorted.map(v => shown.indexOf(v)),
      prompt: dir === 'up' ? L('smallest first', 'terkecil dahulu') : L('biggest first', 'terbesar dahulu'),
    },
  };
}

/** A missing number on the number track. */
export function qNumberLine(rng: Rng, from: number, to: number): Question {
  const missing = ri(rng, from + 1, to - 1);
  const { options, correct } = numericOptions(rng, missing, 3, from, to);
  return {
    id: nextId(),
    prompt: L('Which number is missing?', 'Nombor mana yang hilang?'),
    hint: L('Count along the track out loud.', 'Kira sepanjang trek dengan kuat.'),
    celebrate: L(cap(numberWord(missing).en), cap(numberWord(missing).ms)),
    stage: { type: 'numberLine', from, to, missing },
    input: { type: 'choice', options, correct },
  };
}

/** One more / one less — the hinge of early number sense. */
export function qOneMoreLess(rng: Rng, n: number, dir: 'more' | 'less', lo: number, hi: number): Question {
  const answer = dir === 'more' ? n + 1 : n - 1;
  const { options, correct } = numericOptions(rng, answer, 3, lo, hi);
  const item = anyItem(rng);
  return {
    id: nextId(),
    prompt: dir === 'more'
      ? L(`There are ${numberWord(n).en}. One MORE is baked. How many now?`,
          `Ada ${numberWord(n).ms}. Satu LAGI dibakar. Berapa sekarang?`)
      : L(`There are ${numberWord(n).en}. One is eaten. How many are LEFT?`,
          `Ada ${numberWord(n).ms}. Satu dimakan. Berapa yang TINGGAL?`),
    hint: dir === 'more'
      ? L('Count on one step from the number.', 'Kira ke hadapan satu langkah.')
      : L('Count back one step.', 'Kira ke belakang satu langkah.'),
    celebrate: L(cap(numberWord(answer).en), cap(numberWord(answer).ms)),
    stage: { type: 'items', item, count: n, layout: 'row' },
    input: { type: 'choice', options, correct },
  };
}

/** Pictorial addition. */
export function qAdd(rng: Rng, a: number, b: number, max: number): Question {
  const item = anyItem(rng);
  const { options, correct } = numericOptions(rng, a + b, 3, 0, max);
  return {
    id: nextId(),
    prompt: L('How many altogether?', 'Berapa semuanya?'),
    hint: L('Count the first group, then keep counting the second.',
            'Kira kumpulan pertama, kemudian teruskan mengira kumpulan kedua.'),
    celebrate: L(cap(`${numberWord(a).en} and ${numberWord(b).en} make ${numberWord(a + b).en}.`),
                 cap(`${numberWord(a).ms} dan ${numberWord(b).ms} jadi ${numberWord(a + b).ms}.`)),
    stage: { type: 'equation', item, a, b, op: '+' },
    input: { type: 'choice', options, correct },
  };
}

/** Pictorial subtraction — the crossed-out items stay visible. */
export function qSub(rng: Rng, a: number, b: number): Question {
  const item = anyItem(rng);
  const { options, correct } = numericOptions(rng, a - b, 3, 0, a);
  return {
    id: nextId(),
    prompt: L(cap(`${numberWord(b).en} got eaten. How many are left?`),
              cap(`${numberWord(b).ms} sudah dimakan. Berapa yang tinggal?`)),
    hint: L('Count only the ones that are still whole.', 'Kira yang masih elok sahaja.'),
    celebrate: L(cap(`${numberWord(a).en} take away ${numberWord(b).en} leaves ${numberWord(a - b).en}.`),
                 cap(`${numberWord(a).ms} tolak ${numberWord(b).ms} tinggal ${numberWord(a - b).ms}.`)),
    stage: { type: 'equation', item, a, b, op: '-' },
    input: { type: 'choice', options, correct },
  };
}

/** Number bond — find the whole from two parts. */
export function qBondWhole(rng: Rng, p1: number, p2: number, max: number): Question {
  const item = anyItem(rng);
  const { options, correct } = numericOptions(rng, p1 + p2, 3, 0, max);
  return {
    id: nextId(),
    prompt: L('Two parts join together. What is the whole?', 'Dua bahagian bercantum. Berapa keseluruhannya?'),
    hint: L('Put the two parts together and count them all.', 'Cantumkan dua bahagian dan kira semuanya.'),
    celebrate: L(cap(`${numberWord(p1).en} and ${numberWord(p2).en} make ${numberWord(p1 + p2).en}.`),
                 cap(`${numberWord(p1).ms} dan ${numberWord(p2).ms} jadi ${numberWord(p1 + p2).ms}.`)),
    stage: { type: 'bond', item, whole: null, parts: [p1, p2] },
    input: { type: 'choice', options, correct },
  };
}

/** Number bond — find the missing part. This is the seed of algebra. */
export function qBondPart(rng: Rng, whole: number, known: number): Question {
  const item = anyItem(rng);
  const missing = whole - known;
  const { options, correct } = numericOptions(rng, missing, 3, 0, whole);
  const hideFirst = rng() < 0.5;
  return {
    id: nextId(),
    prompt: L('One part is hidden. What is it?', 'Satu bahagian tersembunyi. Berapakah ia?'),
    hint: L(`Start at ${numberWord(known).en} and count up to ${numberWord(whole).en}.`,
            `Mula dari ${numberWord(known).ms} dan kira sampai ${numberWord(whole).ms}.`),
    celebrate: L(cap(`${numberWord(known).en} and ${numberWord(missing).en} make ${numberWord(whole).en}.`),
                 cap(`${numberWord(known).ms} dan ${numberWord(missing).ms} jadi ${numberWord(whole).ms}.`)),
    stage: {
      type: 'bond', item, whole,
      parts: hideFirst ? [null, known] : [known, null],
    },
    input: { type: 'choice', options, correct },
  };
}

/* ============================================================
   Geometry
   ============================================================ */
const SOLIDS: ShapeId[] = ['cube', 'sphere', 'cone', 'cylinder'];

export function qShapeId(rng: Rng, target: ShapeId, pool: ShapeId[]): Question {
  const others = shuffle(rng, pool.filter(s => s !== target)).slice(0, 2);
  const shown = shuffle(rng, [target, ...others]);
  // solids are cake tins, not biscuits — a cube of dough is not a cookie
  const noun = SOLIDS.includes(target) ? L('cake tin', 'tin kek') : L('cookie', 'biskut');
  return {
    id: nextId(),
    prompt: L(`Which ${noun.en} is a ${SHAPE_NAME[target].en}?`,
              `${noun.ms.charAt(0).toUpperCase() + noun.ms.slice(1)} mana berbentuk ${SHAPE_NAME[target].ms}?`),
    hint: L('Trace the edge with your finger.', 'Surih tepinya dengan jari kamu.'),
    celebrate: SHAPE_NAME[target],
    stage: { type: 'shapes', shapes: shown, big: true },
    input: {
      type: 'choice',
      options: shown.map(s => ({ kind: 'shape', shape: s }) as Choice),
      correct: shown.indexOf(target),
    },
  };
}

export function qShapeSides(rng: Rng, shape: ShapeId, sides: number): Question {
  const { options, correct } = numericOptions(rng, sides, 3, 0, 6);
  return {
    id: nextId(),
    prompt: L(`How many sides does this ${SHAPE_NAME[shape].en} have?`,
              `Berapa sisi yang ada pada ${SHAPE_NAME[shape].ms} ini?`),
    hint: L('Touch each straight edge as you count.', 'Sentuh setiap tepi lurus sambil mengira.'),
    celebrate: L(cap(`${numberWord(sides).en} sides.`), cap(`${numberWord(sides).ms} sisi.`)),
    stage: { type: 'shapes', shapes: [shape], big: true },
    input: { type: 'choice', options, correct },
  };
}

export function qPosition(rng: Rng): Question {
  const where = oneOf(rng, ['above', 'below', 'left', 'right'] as const);
  const item = anyItem(rng);
  const anchor: ItemId = 'cake';
  const labels: Record<typeof where, LString> = {
    above: T.above, below: T.below, left: T.leftOf, right: T.rightOf,
  };
  const wrong = (['above', 'below', 'left', 'right'] as const)
    .filter(w => w !== where).slice(0, 2).map(w => labels[w]);
  const { options, correct } = wordOptions(rng, labels[where], wrong);
  return {
    id: nextId(),
    prompt: L(`Where is the ${ITEM_NAME[item].en}?`, `Di manakah ${ITEM_NAME[item].ms} itu?`),
    hint: L('Look at the big cake in the middle.', 'Lihat kek besar di tengah.'),
    celebrate: labels[where],
    stage: { type: 'position', item, anchor, where },
    input: { type: 'choice', options, correct },
  };
}

/* ============================================================
   Patterns, measurement, sharing
   ============================================================ */
export function qPattern(rng: Rng, kind: 'AB' | 'AAB' | 'ABB' | 'ABC'): Question {
  const items = shuffle(rng, SWEET).slice(0, 3);
  const unit: ItemId[] =
    kind === 'AB'  ? [items[0], items[1]] :
    kind === 'AAB' ? [items[0], items[0], items[1]] :
    kind === 'ABB' ? [items[0], items[1], items[1]] :
                     [items[0], items[1], items[2]];
  const full: ItemId[] = [];
  while (full.length < unit.length * 3 + 1) full.push(unit[full.length % unit.length]);
  const answer = full[full.length - 1];
  const sequence: (ItemId | null)[] = [...full.slice(0, -1), null];
  const others = shuffle(rng, items.filter(i => i !== answer)).slice(0, 2);
  const shown = shuffle(rng, [answer, ...others]);
  return {
    id: nextId(),
    prompt: L('What comes next in the pattern?', 'Apakah yang seterusnya dalam corak ini?'),
    hint: L('Say the pattern out loud, over and over.', 'Sebut corak itu berulang-ulang dengan kuat.'),
    celebrate: L('The pattern goes on!', 'Corak itu berterusan!'),
    stage: { type: 'pattern', sequence },
    input: {
      type: 'choice',
      options: shown.map(i => ({ kind: 'item', item: i }) as Choice),
      correct: shown.indexOf(answer),
    },
  };
}

export function qSizeCompare(rng: Rng, which: 'tallest' | 'shortest'): Question {
  const item = oneOf(rng, ['cake', 'bread', 'jar'] as ItemId[]);
  const sizes = shuffle(rng, [1, 1.5, 2.2]);
  const target = which === 'tallest'
    ? sizes.indexOf(Math.max(...sizes))
    : sizes.indexOf(Math.min(...sizes));
  return {
    id: nextId(),
    prompt: which === 'tallest'
      ? L('Which one is the TALLEST?', 'Yang mana PALING TINGGI?')
      : L('Which one is the SHORTEST?', 'Yang mana PALING RENDAH?'),
    hint: L('Line them up in your mind from the same floor.', 'Bayangkan semuanya berdiri di atas lantai yang sama.'),
    celebrate: which === 'tallest' ? T.taller : T.shorter,
    stage: { type: 'sizes', item, sizes },
    input: {
      type: 'choice',
      options: sizes.map((_, i) => ({ kind: 'word', label: L(`Number ${i + 1}`, `Nombor ${i + 1}`) }) as Choice),
      correct: target,
    },
  };
}

/** Fair sharing — the concrete root of division. */
export function qShare(rng: Rng, plates: number, each: number): Question {
  const item = anyItem(rng);
  const total = plates * each;
  return {
    id: nextId(),
    prompt: L(`Share ${numberWord(total).en} ${itemName(item, total).en} fairly onto ${numberWord(plates).en} plates.`,
              `Kongsi ${numberWord(total).ms} ${ITEM_NAME[item].ms} sama rata ke ${numberWord(plates).ms} pinggan.`),
    hint: L('Give one to each plate, then go round again.', 'Beri satu untuk setiap pinggan, kemudian ulang.'),
    celebrate: L(cap(`${numberWord(each).en} on every plate — fair!`), cap(`${numberWord(each).ms} setiap pinggan — adil!`)),
    stage: { type: 'none' },
    input: { type: 'share', total, plates, item },
  };
}

/** Teen numbers as "ten and some more" — the place-value foundation. */
export function qTeen(rng: Rng, n: number): Question {
  const ones = n - 10;
  const { options, correct } = numericOptions(rng, n, 3, 10, 20);
  return {
    id: nextId(),
    prompt: L('Ten in the box, and some more. How many altogether?',
              'Sepuluh dalam kotak, dan beberapa lagi. Berapa semuanya?'),
    hint: L(`Ten and ${numberWord(ones).en} more.`, `Sepuluh dan ${numberWord(ones).ms} lagi.`),
    celebrate: L(`Ten and ${numberWord(ones).en} is ${numberWord(n).en}.`,
                 `Sepuluh dan ${numberWord(ones).ms} ialah ${numberWord(n).ms}.`),
    stage: { type: 'frame', item: anyItem(rng), count: n, size: 20 },
    input: { type: 'choice', options, correct },
  };
}

/** Counting in tens — the first taste of the base-ten system. */
export function qSkipCount(rng: Rng, step: 2 | 5 | 10, upTo: number): Question {
  const len = Math.min(5, Math.floor(upTo / step));
  const start = step;
  const seq = Array.from({ length: len }, (_, i) => start + i * step);
  const answer = seq[len - 1] + step;
  const { options, correct } = numericOptions(rng, answer, 3, step, upTo + step * 2);
  return {
    id: nextId(),
    prompt: L(`Counting in ${numberWord(step).en}s — what comes next?`,
              `Mengira dalam ${numberWord(step).ms} — apa seterusnya?`),
    hint: L(`Add ${numberWord(step).en} more each time.`, `Tambah ${numberWord(step).ms} setiap kali.`),
    celebrate: L(cap(numberWord(answer).en), cap(numberWord(answer).ms)),
    stage: { type: 'numberLine', from: seq[0], to: answer, missing: answer },
    input: { type: 'choice', options, correct },
  };
}

/** Halving a cake — the first fraction. */
export function qHalf(rng: Rng, total: number): Question {
  const { options, correct } = numericOptions(rng, total / 2, 3, 0, total);
  const item = anyItem(rng);
  return {
    id: nextId(),
    prompt: L(`Cut these ${itemName(item, total).en} into two fair halves. How many in each half?`,
              `Bahagi ${ITEM_NAME[item].ms} ini kepada dua bahagian sama. Berapa dalam setiap bahagian?`),
    hint: L('Deal them out — one for you, one for me.', 'Agih-agihkan — satu untuk kamu, satu untuk saya.'),
    celebrate: L(`Half of ${numberWord(total).en} is ${numberWord(total / 2).en}.`,
                 `Separuh daripada ${numberWord(total).ms} ialah ${numberWord(total / 2).ms}.`),
    stage: { type: 'items', item, count: total, layout: 'grid' },
    input: { type: 'choice', options, correct },
  };
}

/** Which one does not belong — sorting by attribute. */
export function qOddOneOut(rng: Rng): Question {
  const [a, b] = shuffle(rng, SWEET).slice(0, 2);
  const shown = shuffle(rng, [a, a, a, b]);
  return {
    id: nextId(),
    prompt: L('Which one does NOT belong?', 'Yang mana TIDAK sepadan?'),
    hint: L('Three of them are the same kind.', 'Tiga daripadanya sejenis.'),
    celebrate: L('You spotted it!', 'Kamu jumpa!'),
    stage: { type: 'none' },
    input: {
      type: 'choice',
      options: shown.map(i => ({ kind: 'item', item: i }) as Choice),
      correct: shown.indexOf(b),
    },
  };
}
