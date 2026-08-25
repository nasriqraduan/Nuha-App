/* ============================================================
   Core domain types
   ============================================================ */

/** Every piece of user-facing text carries both languages. */
export interface LString { en: string; ms: string }

export type Lang = 'en' | 'ms';

/** The bakery goods used as countable manipulatives. */
export type ItemId =
  | 'cupcake' | 'cookie' | 'donut' | 'cake' | 'croissant' | 'pie'
  | 'bread' | 'pretzel' | 'candy' | 'lollipop' | 'strawberry'
  | 'cherry' | 'egg' | 'jar' | 'teapot';

export type ShapeId =
  | 'circle' | 'square' | 'triangle' | 'rectangle'
  | 'oval' | 'star' | 'heart' | 'diamond'
  | 'cube' | 'sphere' | 'cone' | 'cylinder';

/* ------------------------------------------------------------
   Stage — what the child SEES
   ------------------------------------------------------------ */
export type Stage =
  | { type: 'none' }
  /** Loose items to count, in a scatter / row / grouped layout. */
  | { type: 'items'; item: ItemId; count: number; layout: 'scatter' | 'row' | 'grid'; tappable?: boolean }
  /** Five- or ten-frame: the canonical structure for subitising. */
  | { type: 'frame'; item: ItemId; count: number; size: 5 | 10 | 20 }
  /** Two or more trays side by side, for comparison. */
  | { type: 'groups'; groups: { item: ItemId; count: number }[] }
  /** A number track with one cell blanked out. */
  | { type: 'numberLine'; from: number; to: number; missing: number }
  /** Pictorial equation: 3 cupcakes + 2 cupcakes = ? */
  | { type: 'equation'; item: ItemId; a: number; b: number; op: '+' | '-'; showResult?: boolean }
  /** Singapore number bond: a whole splitting into two parts. */
  | { type: 'bond'; item: ItemId; whole: number | null; parts: [number | null, number | null] }
  /** A repeating pattern with trailing blanks. */
  | { type: 'pattern'; sequence: (ItemId | null)[] }
  /** Geometric shapes, optionally one highlighted. */
  | { type: 'shapes'; shapes: ShapeId[]; big?: boolean }
  /** Objects of differing size for measurement comparison. */
  | { type: 'sizes'; item: ItemId; sizes: number[] }
  /** Fair-sharing: a pile of items and N plates. */
  | { type: 'sharing'; item: ItemId; total: number; plates: number }
  /** Positional language: an item above/below/beside a reference. */
  | { type: 'position'; item: ItemId; anchor: ItemId; where: 'above' | 'below' | 'left' | 'right' | 'on' };

/* ------------------------------------------------------------
   Input — how the child ANSWERS
   ------------------------------------------------------------ */
export type Choice =
  | { kind: 'number'; value: number }
  | { kind: 'word'; label: LString }
  | { kind: 'item'; item: ItemId; count?: number }
  | { kind: 'shape'; shape: ShapeId };

export type Input =
  /** Pick one of 2-4 big buttons. */
  | { type: 'choice'; options: Choice[]; correct: number }
  /** Tap each object exactly once to count it, then confirm. */
  | { type: 'tapCount'; target: number }
  /** Add/remove items on a tray until it holds N. */
  | { type: 'buildSet'; target: number; max: number; item: ItemId }
  /** Tap the options in the right order (e.g. smallest to largest). */
  | { type: 'sequence'; options: Choice[]; correctOrder: number[]; prompt: LString }
  /** Drag items onto plates until every plate is equal. */
  | { type: 'share'; total: number; plates: number; item: ItemId };

/* ------------------------------------------------------------
   Question
   ------------------------------------------------------------ */
export interface Question {
  id: string;
  prompt: LString;
  /** Shown after a mistake — a nudge, never the answer outright. */
  hint?: LString;
  /** Spoken aloud on success, e.g. "Five cupcakes!" */
  celebrate?: LString;
  stage: Stage;
  input: Input;
}

/* ------------------------------------------------------------
   Curriculum
   ------------------------------------------------------------ */

/** Standards this skill maps to, shown in the Parent Zone. */
export interface Alignment {
  /** US Common Core Kindergarten, e.g. "K.CC.B.4" */
  ccss?: string[];
  /** Malaysian preschool standard (KSPK Awal Matematik), e.g. "MA 2.1" */
  kspk?: string[];
  /** UK EYFS Early Learning Goal / White Rose block */
  eyfs?: string[];
  /** Singapore MOE Kindergarten Numeracy learning objective */
  sg?: string[];
}

export interface Level {
  id: string;
  title: LString;
  /** One-line description of the maths, for the Parent Zone. */
  objective: LString;
  /** Story beat spoken by the mascot before the level starts. */
  story: LString;
  alignment: Alignment;
  /** How many questions in one run of this level. */
  length: number;
  /** Builds the question bank; `rng` is seeded so runs are reproducible. */
  build: (rng: Rng) => Question[];
}

export interface World {
  id: string;
  title: LString;
  subtitle: LString;
  /** The chapter of the story this world tells. */
  story: LString;
  /** Emoji signboard for the shop on the bakery street. */
  emblem: string;
  /** CSS colour token name. Each has a matching `--<name>-dark`
      used for label text, so contrast holds on white cards. */
  colour: 'strawberry' | 'caramel' | 'mint' | 'blueberry' | 'lemon' | 'cocoa' | 'leaf' | 'grape';
  /** The decoration unlocked for her bakery when the world is cleared. */
  reward: { emoji: string; name: LString };
  levels: Level[];
}

/* ------------------------------------------------------------
   Progress
   ------------------------------------------------------------ */
export interface LevelProgress {
  stars: 0 | 1 | 2 | 3;
  /** Number of completed runs. */
  plays: number;
  bestScore: number;
  lastPlayed: number;
  /** Per-question-type accuracy, used by the Parent Zone. */
  correct: number;
  attempted: number;
}

export interface Progress {
  version: 1;
  childName: string;
  lang: Lang;
  /** Second language shown as an echo under the primary. */
  bilingual: boolean;
  sound: boolean;
  voice: boolean;
  levels: Record<string, LevelProgress>;
  /** Rewards collected, by world id. */
  rewards: string[];
  totalStars: number;
  /** ISO date -> minutes played, for the parent chart. */
  activity: Record<string, number>;
}

/** Tiny seeded PRNG so a level's questions are stable within a run. */
export type Rng = () => number;
