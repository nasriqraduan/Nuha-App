import type { World, Question, Rng } from '../types';
import { L, SHAPE_SIDES } from '../i18n/strings';
import {
  ri, shuffle, oneOf, qCountChoose, qTapCount, qFrame, qBuildSet, qMatchNumeral,
  qCompare, qSameOrNot, qOrder, qNumberLine, qOneMoreLess, qAdd, qSub,
  qBondWhole, qBondPart, qShapeId, qShapeSides, qPosition, qPattern,
  qSizeCompare, qShare, qTeen, qSkipCount, qHalf, qOddOneOut,
} from './gen';

/* ============================================================
   THE CURRICULUM

   Eight shops on Bakery Street, six steps each — 48 steps in
   all. The sequence follows the international consensus for
   ages 4-6: count → cardinality → compare → combine → separate
   → shape & space → pattern & measure → place value.

   Each step is deliberately short (8 questions, 2-3 minutes),
   because sustained attention at five years old is brief and
   mastery comes from many short passes, not long ones.

   Alignment codes below are real published standards:
     ccss — US Common Core, Kindergarten
     kspk — Malaysia KSPK preschool, Awal Matematik (strand level)
     eyfs — England EYFS Early Learning Goals
     sg   — Singapore MOE Nurturing Early Learners, Numeracy
   ============================================================ */

/** Build `n` questions by cycling through a list of makers. */
function mix(n: number, makers: Array<() => Question>): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < n; i++) out.push(makers[i % makers.length]());
  return out;
}

export const WORLDS: World[] = [

  /* ==========================================================
     WORLD 1 — Counting 1 to 5
     ========================================================== */
  {
    id: 'w1',
    title: L('First Cupcakes', 'Kek Cawan Pertama'),
    subtitle: L('Counting 1 to 5', 'Mengira 1 hingga 5'),
    story: L(
      "Chef Manis has opened the little cupcake shop, but the wind blew the recipe cards away! Help count the very first batch.",
      'Chef Manis membuka kedai kek cawan kecil, tetapi angin menerbangkan kad resipinya! Bantu kira kumpulan pertama.'),
    emblem: '🧁',
    colour: 'strawberry',
    reward: { emoji: '🎀', name: L('Pink Ribbon', 'Reben Merah Jambu') },
    levels: [
      {
        id: 'w1l1',
        title: L('One, Two, Three', 'Satu, Dua, Tiga'),
        objective: L('Count sets of 1-3 and say how many.', 'Kira set 1-3 dan sebut berapa banyak.'),
        story: L('Three little cupcakes are cooling on the rack.', 'Tiga kek cawan kecil sedang menyejuk di rak.'),
        alignment: { ccss: ['K.CC.B.4', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qCountChoose(r, ri(r, 1, 3), 1, 4, { layout: 'row', choices: 2 }),
          () => qTapCount(r, ri(r, 1, 3)),
          () => qCountChoose(r, ri(r, 1, 3), 1, 4, { layout: 'scatter', choices: 3 }),
          () => qFrame(r, ri(r, 1, 3), 5, 1, 5),
        ]),
      },
      {
        id: 'w1l2',
        title: L('Four and Five', 'Empat dan Lima'),
        objective: L('Count sets of 4-5 accurately.', 'Kira set 4-5 dengan tepat.'),
        story: L('The oven timer dings — five golden cupcakes!', 'Pengatur masa berbunyi — lima kek cawan keemasan!'),
        alignment: { ccss: ['K.CC.B.4', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qCountChoose(r, ri(r, 3, 5), 1, 6, { layout: 'row' }),
          () => qTapCount(r, ri(r, 4, 5)),
          () => qFrame(r, ri(r, 3, 5), 5, 1, 6),
          () => qCountChoose(r, ri(r, 4, 5), 2, 6, { layout: 'scatter' }),
        ]),
      },
      {
        id: 'w1l3',
        title: L('Quick Eyes', 'Mata Pantas'),
        objective: L('Recognise 1-5 in a five-frame without counting one by one (subitising).',
                     'Cam 1-5 dalam bingkai lima tanpa mengira satu-satu (subitisasi).'),
        story: L('Chef Manis works fast. Can you see how many in one glance?',
                 'Chef Manis bekerja pantas. Boleh kamu nampak berapa banyak sekali pandang?'),
        alignment: { ccss: ['K.CC.B.4.a', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Number sense to 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qFrame(r, ri(r, 1, 5), 5, 0, 5),
          () => qFrame(r, ri(r, 2, 5), 5, 1, 6),
        ]),
      },
      {
        id: 'w1l4',
        title: L('Fill the Tray', 'Isi Dulang'),
        objective: L('Produce a set of a given size (count out N objects).',
                     'Hasilkan set mengikut saiz diberi (kira keluar N objek).'),
        story: L('A customer orders exactly four. Not three. Not five!',
                 'Pelanggan memesan tepat empat. Bukan tiga. Bukan lima!'),
        alignment: { ccss: ['K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qBuildSet(r, ri(r, 2, 5), 6),
          () => qBuildSet(r, ri(r, 1, 5), 6),
        ]),
      },
      {
        id: 'w1l5',
        title: L('Find the Number', 'Cari Nombor'),
        objective: L('Match a numeral to the matching quantity.', 'Padankan angka dengan kuantiti yang betul.'),
        story: L('Each tray needs the right price card. Which tray is which?',
                 'Setiap dulang perlu kad harga yang betul. Dulang mana yang mana?'),
        alignment: { ccss: ['K.CC.B.4', 'K.CC.A.3'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Number recognition'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qMatchNumeral(r, ri(r, 1, 5), 1, 5),
          () => qMatchNumeral(r, ri(r, 2, 5), 1, 6),
        ]),
      },
      {
        id: 'w1l6',
        title: L('Opening Day!', 'Hari Pembukaan!'),
        objective: L('Mixed practice of everything in this shop.', 'Latihan campuran semua isi kedai ini.'),
        story: L('The doors open! Show Chef Manis everything you have learned.',
                 'Pintu dibuka! Tunjukkan kepada Chef Manis semua yang kamu pelajari.'),
        alignment: { ccss: ['K.CC.B.4', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => qCountChoose(r, ri(r, 1, 5), 1, 6, { layout: 'scatter' }),
          () => qFrame(r, ri(r, 1, 5), 5, 0, 5),
          () => qTapCount(r, ri(r, 3, 5)),
          () => qMatchNumeral(r, ri(r, 1, 5), 1, 5),
          () => qBuildSet(r, ri(r, 2, 5), 6),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 2 — Counting 6 to 10
     ========================================================== */
  {
    id: 'w2',
    title: L('A Dozen Doughnuts', 'Sedozen Donat'),
    subtitle: L('Counting 6 to 10', 'Mengira 6 hingga 10'),
    story: L(
      'The doughnut fryer is bubbling and the trays are getting fuller. Bigger numbers now!',
      'Penggoreng donat sedang mendidih dan dulang semakin penuh. Nombor lebih besar sekarang!'),
    emblem: '🍩',
    colour: 'caramel',
    reward: { emoji: '🪟', name: L('Shop Window', 'Tingkap Kedai') },
    levels: [
      {
        id: 'w2l1',
        title: L('Six and Seven', 'Enam dan Tujuh'),
        objective: L('Count sets of 6-7 using a ten-frame.', 'Kira set 6-7 menggunakan bingkai sepuluh.'),
        story: L('Six doughnuts, seven doughnuts — the tray is filling up.',
                 'Enam donat, tujuh donat — dulang semakin penuh.'),
        alignment: { ccss: ['K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qFrame(r, ri(r, 6, 7), 10, 4, 9),
          () => qCountChoose(r, ri(r, 6, 7), 4, 9, { layout: 'grid' }),
          () => qTapCount(r, ri(r, 6, 7)),
        ]),
      },
      {
        id: 'w2l2',
        title: L('Eight, Nine, Ten', 'Lapan, Sembilan, Sepuluh'),
        objective: L('Count sets of 8-10 accurately.', 'Kira set 8-10 dengan tepat.'),
        story: L('A full tray holds ten. Can you fill it?', 'Dulang penuh memuatkan sepuluh. Boleh kamu isi?'),
        alignment: { ccss: ['K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qFrame(r, ri(r, 8, 10), 10, 6, 10),
          () => qCountChoose(r, ri(r, 8, 10), 6, 11, { layout: 'grid' }),
          () => qTapCount(r, ri(r, 8, 10)),
        ]),
      },
      {
        id: 'w2l3',
        title: L('One More', 'Satu Lagi'),
        objective: L('Find one more than a number up to 10.', 'Cari satu lebih daripada nombor sehingga 10.'),
        story: L('Chef Manis always bakes one extra, just in case.',
                 'Chef Manis sentiasa bakar satu lebih, untuk berjaga-jaga.'),
        alignment: { ccss: ['K.CC.A.2', 'K.OA.A.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Number relationships'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qOneMoreLess(r, ri(r, 1, 9), 'more', 1, 11),
          () => qOneMoreLess(r, ri(r, 3, 9), 'more', 2, 11),
        ]),
      },
      {
        id: 'w2l4',
        title: L('The Number Track', 'Trek Nombor'),
        objective: L('Fill a missing number in a 1-10 sequence.', 'Isi nombor yang hilang dalam urutan 1-10.'),
        story: L('The price labels fell off the shelf. Which number is missing?',
                 'Label harga tercabut dari rak. Nombor mana yang hilang?'),
        alignment: { ccss: ['K.CC.A.1', 'K.CC.A.2'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting sequence'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qNumberLine(r, 1, 6),
          () => qNumberLine(r, 1, 10),
          () => qNumberLine(r, 4, 10),
        ]),
      },
      {
        id: 'w2l5',
        title: L('Make Ten', 'Buat Sepuluh'),
        objective: L('Produce sets of 6-10 objects.', 'Hasilkan set 6-10 objek.'),
        story: L('A big order! Count out exactly the right number.',
                 'Pesanan besar! Kira keluar nombor yang tepat.'),
        alignment: { ccss: ['K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qBuildSet(r, ri(r, 6, 10), 12),
          () => qBuildSet(r, ri(r, 5, 10), 12),
        ]),
      },
      {
        id: 'w2l6',
        title: L('The Big Order', 'Pesanan Besar'),
        objective: L('Mixed practice with numbers to 10.', 'Latihan campuran nombor hingga 10.'),
        story: L('Ten boxes, all different. Count them all!', 'Sepuluh kotak, semuanya berbeza. Kira semuanya!'),
        alignment: { ccss: ['K.CC.A.1', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Counting to 10'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => qFrame(r, ri(r, 5, 10), 10, 4, 10),
          () => qNumberLine(r, 1, 10),
          () => qOneMoreLess(r, ri(r, 2, 9), 'more', 1, 11),
          () => qCountChoose(r, ri(r, 6, 10), 5, 11, { layout: 'scatter' }),
          () => qBuildSet(r, ri(r, 6, 10), 12),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 3 — Comparing and ordering
     ========================================================== */
  {
    id: 'w3',
    title: L('The Magic Scales', 'Penimbang Ajaib'),
    subtitle: L('More, fewer, and in order', 'Lebih, kurang, dan tersusun'),
    story: L(
      'Chef Manis has magic scales that only balance when the answer is fair. Time to compare!',
      'Chef Manis ada penimbang ajaib yang hanya seimbang bila jawapannya adil. Masa untuk membanding!'),
    emblem: '⚖️',
    colour: 'mint',
    reward: { emoji: '🪴', name: L('Window Plant', 'Pokok Tingkap') },
    levels: [
      {
        id: 'w3l1',
        title: L('Which Has More?', 'Mana Lebih Banyak?'),
        objective: L('Compare two groups and identify which has more.',
                     'Banding dua kumpulan dan kenal pasti mana lebih banyak.'),
        story: L('Two plates, two customers. Who got more?', 'Dua pinggan, dua pelanggan. Siapa dapat lebih?'),
        alignment: { ccss: ['K.CC.C.6'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Comparing sets'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 2, 6), b = ri(r, 1, 9); return qCompare(r, a, b === a ? b + 1 : b, 'more'); },
          () => { const a = ri(r, 1, 5), b = a + ri(r, 1, 4); return qCompare(r, a, b, 'more'); },
        ]),
      },
      {
        id: 'w3l2',
        title: L('Which Has Fewer?', 'Mana Kurang?'),
        objective: L('Compare two groups and identify which has fewer.',
                     'Banding dua kumpulan dan kenal pasti mana kurang.'),
        story: L('The smaller plate goes to the little mouse.', 'Pinggan lebih kecil untuk tikus kecil.'),
        alignment: { ccss: ['K.CC.C.6'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Comparing sets'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 1, 5), b = a + ri(r, 1, 4); return qCompare(r, a, b, 'fewer'); },
          () => { const a = ri(r, 3, 9), b = a - ri(r, 1, 2); return qCompare(r, a, Math.max(1, b), 'fewer'); },
        ]),
      },
      {
        id: 'w3l3',
        title: L('Just the Same', 'Sama Banyak'),
        objective: L('Decide whether two groups are equal.', 'Tentukan sama ada dua kumpulan adalah sama.'),
        story: L('Two friends must get exactly the same. Is it fair?',
                 'Dua kawan mesti dapat sama banyak. Adakah ia adil?'),
        alignment: { ccss: ['K.CC.C.6'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Comparing sets'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 2, 8); return qSameOrNot(r, a, a); },
          () => { const a = ri(r, 2, 8); return qSameOrNot(r, a, a + (r() < 0.5 ? 1 : -1)); },
        ]),
      },
      {
        id: 'w3l4',
        title: L('One Less', 'Satu Kurang'),
        objective: L('Find one less than a number up to 10.', 'Cari satu kurang daripada nombor sehingga 10.'),
        story: L('Someone is nibbling the biscuits when nobody is looking!',
                 'Ada yang mengunyah biskut bila tiada siapa melihat!'),
        alignment: { ccss: ['K.CC.A.2', 'K.OA.A.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Number relationships'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qOneMoreLess(r, ri(r, 2, 10), 'less', 0, 10),
          () => qOneMoreLess(r, ri(r, 4, 10), 'less', 1, 10),
        ]),
      },
      {
        id: 'w3l5',
        title: L('Line Them Up', 'Susun Mereka'),
        objective: L('Order three or four numerals from smallest to largest.',
                     'Susun tiga atau empat angka dari terkecil ke terbesar.'),
        story: L('The cake boxes must go on the shelf in order.',
                 'Kotak kek mesti disusun di rak mengikut urutan.'),
        alignment: { ccss: ['K.CC.C.7'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Number'], sg: ['Ordering numbers'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qOrder(r, shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3), 'up'),
          () => qOrder(r, shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3), 'down'),
          () => qOrder(r, shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4), 'up'),
        ]),
      },
      {
        id: 'w3l6',
        title: L('Balance the Scales', 'Seimbangkan Penimbang'),
        objective: L('Mixed comparing and ordering practice.', 'Latihan campuran membanding dan menyusun.'),
        story: L('The magic scales are ready for the final test!',
                 'Penimbang ajaib bersedia untuk ujian akhir!'),
        alignment: { ccss: ['K.CC.C.6', 'K.CC.C.7'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Comparing sets'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => { const a = ri(r, 1, 8), b = a + ri(r, 1, 2); return qCompare(r, a, b, 'more'); },
          () => { const a = ri(r, 2, 9), b = a - 1; return qCompare(r, a, b, 'fewer'); },
          () => { const a = ri(r, 2, 8); return qSameOrNot(r, a, r() < 0.5 ? a : a + 1); },
          () => qOrder(r, shuffle(r, [1, 3, 5, 6, 7, 8, 9, 10]).slice(0, 3), 'up'),
          () => qOneMoreLess(r, ri(r, 2, 9), r() < 0.5 ? 'more' : 'less', 0, 11),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 4 — Addition within 10
     ========================================================== */
  {
    id: 'w4',
    title: L('Sweet Mixing', 'Adunan Manis'),
    subtitle: L('Adding up to 10', 'Menambah hingga 10'),
    story: L(
      'Two bowls tip into one. That is what adding means — putting groups together.',
      'Dua mangkuk dituang menjadi satu. Itulah maksud menambah — mencantumkan kumpulan.'),
    emblem: '🥣',
    colour: 'blueberry',
    reward: { emoji: '🥄', name: L('Golden Spoon', 'Sudu Emas') },
    levels: [
      {
        id: 'w4l1',
        title: L('Add One More', 'Tambah Satu Lagi'),
        objective: L('Add 1 to numbers within 10.', 'Tambah 1 kepada nombor dalam lingkungan 10.'),
        story: L('One more cherry on top of every cake.', 'Satu ceri lagi di atas setiap kek.'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Addition within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qAdd(r, ri(r, 1, 5), 1, 8),
          () => qAdd(r, 1, ri(r, 1, 6), 8),
        ]),
      },
      {
        id: 'w4l2',
        title: L('Adding to Five', 'Menambah hingga Lima'),
        objective: L('Add two numbers with a total of 5 or less.',
                     'Tambah dua nombor dengan jumlah 5 atau kurang.'),
        story: L('Small bowls, small sums. Perfect for practice.',
                 'Mangkuk kecil, jumlah kecil. Sesuai untuk latihan.'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Addition within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 1, 4); return qAdd(r, a, ri(r, 1, 5 - a), 6); },
          () => { const a = ri(r, 1, 3); return qAdd(r, a, ri(r, 1, 5 - a), 6); },
        ]),
      },
      {
        id: 'w4l3',
        title: L('Adding to Ten', 'Menambah hingga Sepuluh'),
        objective: L('Add two numbers with a total of 10 or less.',
                     'Tambah dua nombor dengan jumlah 10 atau kurang.'),
        story: L('Bigger bowls now. Count on from the biggest group.',
                 'Mangkuk lebih besar sekarang. Kira dari kumpulan terbesar.'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Addition within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 2, 6); return qAdd(r, a, ri(r, 1, 10 - a), 11); },
          () => { const a = ri(r, 1, 5); return qAdd(r, a, ri(r, 2, 10 - a), 11); },
        ]),
      },
      {
        id: 'w4l4',
        title: L('Number Bonds', 'Ikatan Nombor'),
        objective: L('Join two parts to find the whole (part-part-whole).',
                     'Cantum dua bahagian untuk cari keseluruhan (bahagian-bahagian-keseluruhan).'),
        story: L('Chef Manis draws a magic circle. Two parts go in, one whole comes out.',
                 'Chef Manis melukis bulatan ajaib. Dua bahagian masuk, satu keseluruhan keluar.'),
        alignment: { ccss: ['K.OA.A.3'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Number bonds'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 1, 5); return qBondWhole(r, a, ri(r, 1, 10 - a), 11); },
          () => { const a = ri(r, 2, 6); return qBondWhole(r, a, ri(r, 1, 10 - a), 11); },
        ]),
      },
      {
        id: 'w4l5',
        title: L('The Hidden Part', 'Bahagian Tersembunyi'),
        objective: L('Find a missing addend — the foundation of algebra.',
                     'Cari bahagian yang hilang — asas kepada algebra.'),
        story: L('Some cupcakes are hiding under the cloth. How many?',
                 'Beberapa kek cawan bersembunyi di bawah kain. Berapa banyak?'),
        alignment: { ccss: ['K.OA.A.3', 'K.OA.A.4'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Number bonds'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const w = ri(r, 3, 7); return qBondPart(r, w, ri(r, 1, w - 1)); },
          () => qBondPart(r, 10, ri(r, 1, 9)),
        ]),
      },
      {
        id: 'w4l6',
        title: L('The Perfect Mix', 'Adunan Sempurna'),
        objective: L('Mixed addition practice within 10.', 'Latihan campuran penambahan dalam lingkungan 10.'),
        story: L('One last batch before the shop opens. You can do it!',
                 'Satu kumpulan terakhir sebelum kedai dibuka. Kamu boleh!'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2', 'K.OA.A.3'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Addition within 10'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => { const a = ri(r, 1, 5); return qAdd(r, a, ri(r, 1, 10 - a), 11); },
          () => { const a = ri(r, 1, 5); return qBondWhole(r, a, ri(r, 1, 10 - a), 11); },
          () => { const w = ri(r, 4, 9); return qBondPart(r, w, ri(r, 1, w - 1)); },
          () => qAdd(r, ri(r, 1, 4), 1, 8),
          () => qBondPart(r, 10, ri(r, 1, 9)),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 5 — Subtraction within 10
     ========================================================== */
  {
    id: 'w5',
    title: L('Snack Time', 'Masa Kudapan'),
    subtitle: L('Taking away within 10', 'Menolak dalam lingkungan 10'),
    story: L(
      'The customers are hungry! Every time one is eaten, the tray has fewer. That is taking away.',
      'Pelanggan sedang lapar! Setiap kali satu dimakan, dulang berkurang. Itulah menolak.'),
    emblem: '🍪',
    colour: 'cocoa',
    reward: { emoji: '🪑', name: L('Cosy Chair', 'Kerusi Selesa') },
    levels: [
      {
        id: 'w5l1',
        title: L('Take One Away', 'Buang Satu'),
        objective: L('Subtract 1 from numbers within 10.', 'Tolak 1 daripada nombor dalam lingkungan 10.'),
        story: L('Just one bite... how many are left?', 'Satu gigitan sahaja... berapa yang tinggal?'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Subtraction within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qSub(r, ri(r, 2, 6), 1),
          () => qSub(r, ri(r, 4, 9), 1),
        ]),
      },
      {
        id: 'w5l2',
        title: L('Taking from Five', 'Menolak dari Lima'),
        objective: L('Subtract within 5.', 'Tolak dalam lingkungan 5.'),
        story: L('Five cookies on the plate. Some disappear!', 'Lima biskut di pinggan. Ada yang hilang!'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Subtraction within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 2, 5); return qSub(r, a, ri(r, 1, a - 1)); },
          () => { const a = ri(r, 3, 5); return qSub(r, a, ri(r, 1, a)); },
        ]),
      },
      {
        id: 'w5l3',
        title: L('Taking from Ten', 'Menolak dari Sepuluh'),
        objective: L('Subtract within 10.', 'Tolak dalam lingkungan 10.'),
        story: L('A whole tray of ten. The customers are very hungry today.',
                 'Sedulang penuh sepuluh. Pelanggan sangat lapar hari ini.'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Subtraction within 10'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const a = ri(r, 6, 10); return qSub(r, a, ri(r, 1, a - 1)); },
          () => { const a = ri(r, 7, 10); return qSub(r, a, ri(r, 2, a - 1)); },
        ]),
      },
      {
        id: 'w5l4',
        title: L('All Gone', 'Habis Semua'),
        objective: L('Subtract a number from itself, and subtract zero.',
                     'Tolak nombor dengan dirinya sendiri, dan tolak sifar.'),
        story: L('Sometimes everything is eaten. Sometimes nothing is!',
                 'Kadang semuanya dimakan. Kadang tiada langsung!'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Subtraction within 10'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => { const a = ri(r, 2, 8); return qSub(r, a, a); },
          () => { const a = ri(r, 2, 9); return qSub(r, a, 0); },
          () => { const a = ri(r, 3, 9); return qSub(r, a, ri(r, 1, a - 1)); },
        ]),
      },
      {
        id: 'w5l5',
        title: L('What Is Missing?', 'Apa yang Hilang?'),
        objective: L('Use number bonds to find how many were taken.',
                     'Guna ikatan nombor untuk cari berapa yang diambil.'),
        story: L('The tray had ten. Now it has four. What happened?',
                 'Dulang tadi ada sepuluh. Kini tinggal empat. Apa berlaku?'),
        alignment: { ccss: ['K.OA.A.3', 'K.OA.A.4'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Number bonds'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => { const w = ri(r, 4, 8); return qBondPart(r, w, ri(r, 1, w - 1)); },
          () => qBondPart(r, 10, ri(r, 2, 8)),
        ]),
      },
      {
        id: 'w5l6',
        title: L('The Last Crumb', 'Serpihan Terakhir'),
        objective: L('Mixed subtraction practice within 10.', 'Latihan campuran penolakan dalam lingkungan 10.'),
        story: L('Closing time! Count what is left on every tray.',
                 'Masa tutup! Kira apa yang tinggal di setiap dulang.'),
        alignment: { ccss: ['K.OA.A.1', 'K.OA.A.2', 'K.OA.A.5'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Number'], sg: ['Subtraction within 10'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => { const a = ri(r, 3, 10); return qSub(r, a, ri(r, 1, a - 1)); },
          () => qSub(r, ri(r, 5, 10), 1),
          () => { const w = ri(r, 5, 10); return qBondPart(r, w, ri(r, 1, w - 1)); },
          () => { const a = ri(r, 4, 9); return qSub(r, a, ri(r, 2, a - 1)); },
          () => { const a = ri(r, 2, 7); return qAdd(r, a, ri(r, 1, 10 - a), 11); },
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 6 — Shape and space
     ========================================================== */
  {
    id: 'w6',
    title: L('Cookie Cutters', 'Penebuk Biskut'),
    subtitle: L('Shapes and where things are', 'Bentuk dan kedudukan'),
    story: L(
      'A drawer full of cookie cutters — circles, squares, triangles. Time to learn their names.',
      'Satu laci penuh penebuk biskut — bulatan, segi empat, segi tiga. Masa belajar namanya.'),
    emblem: '🍪',
    colour: 'leaf',
    reward: { emoji: '🖼️', name: L('Wall Picture', 'Gambar Dinding') },
    levels: [
      {
        id: 'w6l1',
        title: L('Round and Square', 'Bulat dan Segi Empat'),
        objective: L('Name circles, squares and triangles.', 'Namakan bulatan, segi empat sama dan segi tiga.'),
        story: L('Three cutters to start with. Which is which?',
                 'Tiga penebuk untuk permulaan. Yang mana satu?'),
        alignment: { ccss: ['K.G.A.2'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Shapes'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qShapeId(r, 'circle', ['square', 'triangle', 'rectangle']),
          () => qShapeId(r, 'square', ['circle', 'triangle', 'star']),
          () => qShapeId(r, 'triangle', ['circle', 'square', 'heart']),
        ]),
      },
      {
        id: 'w6l2',
        title: L('More Shapes', 'Lebih Banyak Bentuk'),
        objective: L('Name rectangles, ovals, stars, hearts and diamonds.',
                     'Namakan segi empat tepat, bujur, bintang, hati dan wajik.'),
        story: L('The fancy drawer! These cutters make the party biscuits.',
                 'Laci istimewa! Penebuk ini membuat biskut majlis.'),
        alignment: { ccss: ['K.G.A.2'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Shapes'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qShapeId(r, 'rectangle', ['square', 'triangle', 'circle']),
          () => qShapeId(r, 'star', ['heart', 'diamond', 'circle']),
          () => qShapeId(r, 'heart', ['star', 'oval', 'square']),
          () => qShapeId(r, 'diamond', ['square', 'triangle', 'star']),
        ]),
      },
      {
        id: 'w6l3',
        title: L('Count the Sides', 'Kira Sisi'),
        objective: L('Count the sides of a 2D shape.', 'Kira sisi bentuk 2D.'),
        story: L('Chef Manis says: a shape is more than its name. Count its edges!',
                 'Chef Manis berkata: bentuk lebih daripada namanya. Kira tepinya!'),
        alignment: { ccss: ['K.G.B.4'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Shapes'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qShapeSides(r, 'triangle', 3),
          () => qShapeSides(r, 'square', 4),
          () => qShapeSides(r, 'rectangle', 4),
          () => qShapeSides(r, 'circle', 0),
        ]),
      },
      {
        id: 'w6l4',
        title: L('Above and Below', 'Atas dan Bawah'),
        objective: L('Use positional language: above, below, left, right.',
                     'Guna bahasa kedudukan: atas, bawah, kiri, kanan.'),
        story: L('Where should the cherry go? Listen carefully!',
                 'Di mana ceri patut diletakkan? Dengar dengan teliti!'),
        alignment: { ccss: ['K.G.A.1'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Position'] },
        length: 8,
        build: (r: Rng) => mix(8, [() => qPosition(r)]),
      },
      {
        id: 'w6l5',
        title: L('Solid Shapes', 'Bentuk Padu'),
        objective: L('Recognise 3D shapes: cube, sphere, cone, cylinder.',
                     'Cam bentuk 3D: kubus, sfera, kon, silinder.'),
        story: L('Cake tins are not flat — they are solid shapes!',
                 'Tin kek tidak leper — ia bentuk padu!'),
        alignment: { ccss: ['K.G.A.3', 'K.G.B.4'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Shapes'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qShapeId(r, 'cube', ['sphere', 'cone', 'cylinder']),
          () => qShapeId(r, 'sphere', ['cube', 'cone', 'cylinder']),
          () => qShapeId(r, 'cone', ['cube', 'sphere', 'cylinder']),
          () => qShapeId(r, 'cylinder', ['cube', 'sphere', 'cone']),
        ]),
      },
      {
        id: 'w6l6',
        title: L('Biscuit Party', 'Pesta Biskut'),
        objective: L('Mixed shape and position practice.', 'Latihan campuran bentuk dan kedudukan.'),
        story: L('Every cutter in the drawer, all at once!', 'Semua penebuk dalam laci, sekali gus!'),
        alignment: { ccss: ['K.G.A.1', 'K.G.A.2', 'K.G.B.4'], kspk: ['MA 6.0 Bentuk dan Ruang'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Shapes'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => qShapeId(r, oneOf(r, ['circle', 'square', 'triangle', 'rectangle'] as const),
                         ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart']),
          () => qPosition(r),
          () => { const s = oneOf(r, ['triangle', 'square', 'rectangle', 'circle'] as const);
                  return qShapeSides(r, s, SHAPE_SIDES[s] ?? 0); },
          () => qShapeId(r, oneOf(r, ['cube', 'sphere', 'cone', 'cylinder'] as const),
                         ['cube', 'sphere', 'cone', 'cylinder']),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 7 — Patterns, sorting, measurement
     ========================================================== */
  {
    id: 'w7',
    title: L('Ribbons & Rulers', 'Reben & Pembaris'),
    subtitle: L('Patterns, sorting and measuring', 'Corak, mengasing dan menyukat'),
    story: L(
      'Every cake needs decorating. Repeat the pattern, sort the sprinkles, measure the ribbon.',
      'Setiap kek perlu dihias. Ulang corak, asingkan taburan, sukat reben.'),
    emblem: '🎀',
    colour: 'grape',
    reward: { emoji: '🕰️', name: L('Wall Clock', 'Jam Dinding') },
    levels: [
      {
        id: 'w7l1',
        title: L('Red, Blue, Red, Blue', 'Merah, Biru, Merah, Biru'),
        objective: L('Continue a simple AB repeating pattern.', 'Sambung corak berulang AB yang mudah.'),
        story: L('The ribbon goes one, then the other, then one again...',
                 'Reben itu satu, kemudian yang lain, kemudian satu lagi...'),
        alignment: { ccss: ['K.MD.B.3'], kspk: ['MA 7.0 Pola dan Hubungan'], eyfs: ['ELG: Numerical Patterns'], sg: ['Patterns'] },
        length: 8,
        build: (r: Rng) => mix(8, [() => qPattern(r, 'AB')]),
      },
      {
        id: 'w7l2',
        title: L('Trickier Patterns', 'Corak Lebih Sukar'),
        objective: L('Continue AAB, ABB and ABC patterns.', 'Sambung corak AAB, ABB dan ABC.'),
        story: L('This ribbon has a longer rhythm. Say it out loud!',
                 'Reben ini ada rentak lebih panjang. Sebut dengan kuat!'),
        alignment: { ccss: ['K.MD.B.3'], kspk: ['MA 7.0 Pola dan Hubungan'], eyfs: ['ELG: Numerical Patterns'], sg: ['Patterns'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qPattern(r, 'AAB'),
          () => qPattern(r, 'ABB'),
          () => qPattern(r, 'ABC'),
        ]),
      },
      {
        id: 'w7l3',
        title: L('Sort the Sprinkles', 'Asingkan Taburan'),
        objective: L('Classify objects and spot the odd one out.',
                     'Kelaskan objek dan kesan yang tidak sepadan.'),
        story: L('One of these does not belong in the jar!',
                 'Salah satu daripada ini tidak sepatutnya dalam balang!'),
        alignment: { ccss: ['K.MD.B.3'], kspk: ['MA 1.0 Pra Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Sorting'] },
        length: 8,
        build: (r: Rng) => mix(8, [() => qOddOneOut(r)]),
      },
      {
        id: 'w7l4',
        title: L('Tall and Short', 'Tinggi dan Rendah'),
        objective: L('Compare objects by height directly.', 'Banding objek mengikut ketinggian secara langsung.'),
        story: L('Three cakes on the counter. Which one reaches highest?',
                 'Tiga kek di kaunter. Mana yang paling tinggi?'),
        alignment: { ccss: ['K.MD.A.1', 'K.MD.A.2'], kspk: ['MA 8.0 Ukuran'], eyfs: ['ELG: Shape, Space and Measures'], sg: ['Measurement'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qSizeCompare(r, 'tallest'),
          () => qSizeCompare(r, 'shortest'),
        ]),
      },
      {
        id: 'w7l5',
        title: L('Counting in Twos', 'Mengira Dua-Dua'),
        objective: L('Skip-count in 2s, 5s and 10s.', 'Kira lompat dalam 2, 5 dan 10.'),
        story: L('Cupcakes come in pairs. Two, four, six...',
                 'Kek cawan datang berpasangan. Dua, empat, enam...'),
        alignment: { ccss: ['K.CC.A.1'], kspk: ['MA 7.0 Pola dan Hubungan'], eyfs: ['ELG: Numerical Patterns'], sg: ['Counting patterns'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qSkipCount(r, 2, 12),
          () => qSkipCount(r, 5, 30),
          () => qSkipCount(r, 10, 60),
        ]),
      },
      {
        id: 'w7l6',
        title: L('Decorating Day', 'Hari Menghias'),
        objective: L('Mixed pattern, sorting and measuring practice.',
                     'Latihan campuran corak, mengasing dan menyukat.'),
        story: L('The whole street is coming to see your decorations!',
                 'Seluruh jalan datang melihat hiasan kamu!'),
        alignment: { ccss: ['K.MD.A.2', 'K.MD.B.3'], kspk: ['MA 7.0 Pola dan Hubungan'], eyfs: ['ELG: Numerical Patterns'], sg: ['Patterns'] },
        length: 10,
        build: (r: Rng) => mix(10, [
          () => qPattern(r, oneOf(r, ['AB', 'AAB', 'ABB', 'ABC'] as const)),
          () => qOddOneOut(r),
          () => qSizeCompare(r, r() < 0.5 ? 'tallest' : 'shortest'),
          () => qSkipCount(r, oneOf(r, [2, 5, 10] as const), 40),
        ]),
      },
    ],
  },

  /* ==========================================================
     WORLD 8 — Teen numbers, sharing, halves
     ========================================================== */
  {
    id: 'w8',
    title: L('The Grand Cake', 'Kek Agung'),
    subtitle: L('Numbers to 20 and fair shares', 'Nombor hingga 20 dan bahagian adil'),
    story: L(
      'The whole street is coming to the festival. The Grand Cake needs bigger numbers — and everyone must get a fair share.',
      'Seluruh jalan datang ke pesta. Kek Agung perlukan nombor lebih besar — dan semua orang mesti dapat bahagian yang adil.'),
    emblem: '🎂',
    colour: 'lemon',
    reward: { emoji: '👑', name: L('Golden Crown', 'Mahkota Emas') },
    levels: [
      {
        id: 'w8l1',
        title: L('Ten and Some More', 'Sepuluh dan Beberapa Lagi'),
        objective: L('Understand teen numbers as ten plus ones (place value).',
                     'Faham nombor belasan sebagai sepuluh campur sa (nilai tempat).'),
        story: L('One full box of ten, plus a few loose ones on top.',
                 'Satu kotak penuh sepuluh, campur beberapa yang lepas di atas.'),
        alignment: { ccss: ['K.NBT.A.1', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Numbers to 20'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qTeen(r, ri(r, 11, 15)),
          () => qTeen(r, ri(r, 14, 19)),
        ]),
      },
      {
        id: 'w8l2',
        title: L('Counting to Twenty', 'Mengira hingga Dua Puluh'),
        objective: L('Count and order numbers to 20.', 'Kira dan susun nombor hingga 20.'),
        story: L('Twenty candles for the Grand Cake!', 'Dua puluh lilin untuk Kek Agung!'),
        alignment: { ccss: ['K.CC.A.1', 'K.CC.A.2', 'K.CC.B.5'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Number'], sg: ['Numbers to 20'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qNumberLine(r, 10, 20),
          () => qNumberLine(r, 11, 18),
          () => qOrder(r, shuffle(r, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]).slice(0, 3), 'up'),
          () => qOneMoreLess(r, ri(r, 10, 18), 'more', 10, 20),
        ]),
      },
      {
        id: 'w8l3',
        title: L('Fair Shares', 'Bahagian Adil'),
        objective: L('Share a set equally between plates — early division.',
                     'Kongsi set sama rata antara pinggan — asas pembahagian.'),
        story: L('Two friends, one plate each. Nobody wants less than the other!',
                 'Dua kawan, satu pinggan seorang. Tiada siapa mahu kurang!'),
        alignment: { ccss: ['K.OA.A.3', 'K.MD.B.3'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Sharing'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qShare(r, 2, ri(r, 2, 4)),
          () => qShare(r, 3, ri(r, 2, 3)),
        ]),
      },
      {
        id: 'w8l4',
        title: L('Half Each', 'Separuh Seorang'),
        objective: L('Halve an even number of objects.', 'Bahagi dua nombor genap objek.'),
        story: L('You and Chef Manis split the last batch, right down the middle.',
                 'Kamu dan Chef Manis bahagi dua kumpulan terakhir, tepat di tengah.'),
        alignment: { ccss: ['K.OA.A.3'], kspk: ['MA 3.0 Operasi Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Sharing'] },
        length: 6,
        build: (r: Rng) => mix(6, [
          () => qHalf(r, ri(r, 1, 3) * 2),
          () => qHalf(r, ri(r, 3, 5) * 2),
        ]),
      },
      {
        id: 'w8l5',
        title: L('Counting in Tens', 'Mengira Sepuluh-Sepuluh'),
        objective: L('Count in tens towards 100.', 'Kira dalam sepuluh menuju 100.'),
        story: L('Boxes of ten, stacked to the ceiling!', 'Kotak sepuluh, bertimbun sampai siling!'),
        alignment: { ccss: ['K.CC.A.1', 'K.NBT.A.1'], kspk: ['MA 2.0 Nombor'], eyfs: ['ELG: Numerical Patterns'], sg: ['Counting patterns'] },
        length: 8,
        build: (r: Rng) => mix(8, [
          () => qSkipCount(r, 10, 60),
          () => qSkipCount(r, 10, 90),
          () => qSkipCount(r, 5, 40),
        ]),
      },
      {
        id: 'w8l6',
        title: L('The Festival', 'Pesta'),
        objective: L('Mixed practice of everything learned across all eight shops.',
                     'Latihan campuran semua yang dipelajari di lapan kedai.'),
        story: L('The Grand Cake is ready. The whole street is cheering for you!',
                 'Kek Agung sudah siap. Seluruh jalan bersorak untuk kamu!'),
        alignment: {
          ccss: ['K.CC.B.5', 'K.OA.A.2', 'K.NBT.A.1', 'K.G.A.2', 'K.MD.B.3'],
          kspk: ['MA 2.0 Nombor', 'MA 3.0 Operasi Nombor'],
          eyfs: ['ELG: Number', 'ELG: Numerical Patterns'],
          sg: ['Numbers to 20'],
        },
        length: 12,
        build: (r: Rng) => mix(12, [
          () => qTeen(r, ri(r, 11, 19)),
          () => { const a = ri(r, 2, 7); return qAdd(r, a, ri(r, 1, 10 - a), 11); },
          () => { const a = ri(r, 4, 10); return qSub(r, a, ri(r, 1, a - 1)); },
          () => qShapeId(r, oneOf(r, ['circle', 'square', 'triangle'] as const), ['circle', 'square', 'triangle', 'star']),
          () => qPattern(r, oneOf(r, ['AB', 'ABB'] as const)),
          () => qNumberLine(r, 10, 20),
          () => { const w = ri(r, 5, 10); return qBondPart(r, w, ri(r, 1, w - 1)); },
          () => qSkipCount(r, 10, 50),
        ]),
      },
    ],
  },
];

/* ============================================================
   Lookups
   ============================================================ */
export const ALL_LEVELS = WORLDS.flatMap(w => w.levels.map(l => ({ world: w, level: l })));

export const findLevel = (id: string) => ALL_LEVELS.find(x => x.level.id === id);

export const TOTAL_LEVELS = ALL_LEVELS.length;
export const TOTAL_STARS = TOTAL_LEVELS * 3;

/** The level that comes after this one, across world boundaries. */
export function nextLevelId(id: string): string | null {
  const i = ALL_LEVELS.findIndex(x => x.level.id === id);
  return i >= 0 && i < ALL_LEVELS.length - 1 ? ALL_LEVELS[i + 1].level.id : null;
}

/** Level index used to seed the rng so each replay differs. */
export const levelIndex = (id: string) => ALL_LEVELS.findIndex(x => x.level.id === id);
