# 🧁 Nuha's Bakery — a maths adventure

A bilingual (Bahasa Melayu / English) maths game for **ages 4–6**, built as an
offline-capable web app. It teaches early number sense through a step-by-step
mastery path set in a bakery, aligned to international kindergarten standards.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # production build into dist/
npm run preview      # serve the production build
```

### On the tablet

The app is deployed to GitHub Pages on every push to the default branch:

**https://nasriqraduan.github.io/Nuha-App/**

Open that on the tablet and choose **Add to Home Screen** (Safari: Share → Add to
Home Screen; Chrome: ⋮ → Install app). It gets its own icon, opens fullscreen
with no browser chrome, and **works with no connection** after the first load.

### Deploying elsewhere

```bash
BASE_PATH=/some-sub-path/ npm run build     # omit BASE_PATH for a domain root
```

Then serve `dist/` from any static host. Offline support needs **HTTPS or
localhost** — browsers refuse to register a service worker on a plain LAN
address, so `--host` over Wi-Fi is fine for testing but will not install.

Two things make the offline cache actually work, and both are easy to break:

- **The build output is precached.** The JS and CSS have content hashes in their
  names, so `public/sw.js` cannot know them; the `precacheServiceWorker` plugin in
  `vite.config.ts` stamps the real list in at build time. Without it the first
  visit fetches those files *before* the worker controls the page, they never get
  cached, and the next offline launch is a blank screen.
- **Cache lookups pass `ignoreVary`.** Vite marks its bundles `crossorigin`, so
  the browser sends an `Origin` header and most static hosts reply with
  `Vary: Origin`. The precache requests carry no `Origin`, so a strict match
  misses every asset — fully cached, still blank.

---

## The design brief, and how it is answered

### Should it have a storyline?

**Yes — and it matters more than the maths presentation does.** A five-year-old
has no intrinsic motivation to practise counting, but has enormous motivation to
*help someone*. The story is the engine that turns a worksheet into a game.

The storyline here is deliberately thin and repeatable rather than a plot to
follow:

> Chef Manis's bakery lost its recipe cards to the wind. Nuha joins as the
> apprentice baker and re-opens the eight shops on Bakery Street one at a time.
> Each shop she saves gives her a decoration for her own bakery. The last shop
> bakes the Grand Cake for the street festival.

Three properties make this work at this age:

- **A reason to count.** Every question is a customer's order, not an exercise.
- **Resumable.** A child can leave for three days and come back without having
  lost the thread — the story is one sentence per shop, not a narrative arc.
- **A visible collection.** Eight decorations fill *her* bakery. Empty shelves
  are a stronger pull than a score.

### Why a bakery

Counting cupcakes is *concrete*. Sharing biscuits fairly is division a child can
feel before it has a name. Halving a cake is a fraction. The theme carries real
mathematical structure rather than just decorating it.

---

## The curriculum

48 steps across 8 shops. The sequence follows the international consensus for
this age: **count → cardinality → compare → combine → separate → shape & space →
pattern & measure → place value.**

| # | Shop | Maths | Steps |
|---|------|-------|-------|
| 1 | First Cupcakes | Counting 1–5, subitising, producing a set | 6 |
| 2 | A Dozen Doughnuts | Counting 6–10, one more, number track | 6 |
| 3 | The Magic Scales | More / fewer / same, one less, ordering | 6 |
| 4 | Sweet Mixing | Addition within 10, number bonds, missing addend | 6 |
| 5 | Snack Time | Subtraction within 10, zero, decomposition | 6 |
| 6 | Cookie Cutters | 2D & 3D shapes, sides, positional language | 6 |
| 7 | Ribbons & Rulers | AB/AAB/ABB/ABC patterns, sorting, height, skip counting | 6 |
| 8 | The Grand Cake | Teen numbers as ten-and-ones, to 20, fair shares, halves | 6 |

### Standards alignment

Every step declares the standards it serves; the Parent Zone lists them per step.

- **CCSS** — US Common Core, Kindergarten (`K.CC`, `K.OA`, `K.NBT`, `K.MD`, `K.G`).
  These codes are exact.
- **KSPK** — Malaysia's *Kurikulum Standard Prasekolah Kebangsaan*, Awal
  Matematik. Mapped at **strand** level (e.g. `MA 2.0 Nombor`), not to individual
  standards.
- **EYFS** — England, Early Learning Goals (Number; Numerical Patterns).
- **SG** — Singapore MOE *Nurturing Early Learners*, Numeracy, by objective name.

### Pedagogy the code actually implements

- **Concrete → Pictorial → Abstract.** A numeral never appears alone before the
  picture has done its work. Ten-frames, number bonds and part-whole diagrams are
  the Singapore-style backbone (`src/components/Stage.tsx`).
- **Near-miss distractors.** Wrong answers are `±1` and `±2` — the errors children
  actually make when they double-count or skip — not random numbers. A wild wrong
  option teaches nothing (`numericOptions` in `src/curriculum/gen.ts`).
- **No timers, ever.** A rushed five-year-old guesses, and guessing teaches
  nothing. Stars come from first-try accuracy only.
- **A mistake is not a door closing.** A wrong answer re-opens the same question.
  First miss gives encouragement; second gives the actual hint *and* quietly drops
  one wrong option so success stays in reach.
- **Finishing always earns a star.** Progression is gated on completion, never on
  score, so a child cannot get stuck. Stars two and three are what invite a replay.
- **Everything is spoken.** A five-year-old cannot reliably read, so every prompt,
  hint and celebration is read aloud in the chosen language.

---

## Bilingual behaviour

Bahasa Melayu and English throughout — prompts, hints, praise, number words, item
names and shape names. The primary language is shown large; the other is echoed
beneath in a lighter weight, which is how bilingual reading is actually acquired.

Speech uses the Web Speech API with `ms-MY`, falling back to `id-ID` (phonetically
close for number words) and then to any available voice. Switch languages from the
home screen or the Parent Zone; the echo line can be turned off.

---

## Parent Zone

Behind a small multiplication gate (enough to stop a five-year-old, not real
security):

- **Progress** — stars, steps completed, time played, and a per-step accuracy bar
  per shop so a weak spot is visible at a glance.
- **Curriculum** — every step, its objective, and its standards codes.
- **Settings** — language, bilingual echo, speech, sound, child's name, reset.

All progress lives in `localStorage` on the device. Nothing is sent anywhere;
there is no account, no network call, and no analytics.

---

## Deployment

`.github/workflows/deploy.yml` builds with `BASE_PATH=/Nuha-App/` and publishes
`dist/` to GitHub Pages on every push to `claude/math-app-kids-learning-mhx8jg`
(the repo's default branch). It can also be run manually from the Actions tab.

**One-time setup:** in **Settings → Pages → Build and deployment**, set
**Source** to **GitHub Actions**. This cannot be automated — the workflow's
`GITHUB_TOKEN` is not permitted to create a Pages site, so `configure-pages`
fails with *"Resource not accessible by integration"* until it is enabled by
hand. Re-run the workflow afterwards and it will publish.

If the repository is ever renamed, update `BASE_PATH` in that workflow to match
the new project path — everything else derives its URLs from
`import.meta.env.BASE_URL` and needs no change.

## Project layout

```
src/
  types.ts               domain model (Stage / Input / Question / World)
  curriculum/
    gen.ts               seeded RNG + one builder per skill
    worlds.ts            the 48 steps, story text and standards alignment
  components/
    Stage.tsx            every visual: ten-frames, bonds, number lines, patterns
    Answer.tsx           the five interaction styles
    Mascot.tsx           Chef Manis, in SVG, with moods
    Shape.tsx            2D and 3D geometry as biscuits
  screens/               home, street map, shop, play, reward, bakery, parent
  state/progress.ts      mastery rules and persistence
  audio/                 Web Speech narration + synthesised sound effects
```

**Interaction styles** (`Answer.tsx`): multiple choice, tap-to-count (one-to-one
correspondence), build-a-set with +/−, tap-in-order, and fair sharing onto plates.
All tap-only — no dragging, typing or reading required.

**No audio or image assets.** Sound effects are synthesised with the Web Audio API
in C major so nothing ever sounds jarring; the mascot and shapes are inline SVG;
bakery items are emoji. The whole app is ~90 KB gzipped.

---

## Adding a step

1. Write a builder in `src/curriculum/gen.ts` returning a `Question`.
2. Add a `Level` to the right world in `src/curriculum/worlds.ts` with its
   `title`, `objective`, `story`, `alignment` and `build`.

If the question needs a visual or an interaction that does not exist yet, add a
case to `Stage` or `Input` in `src/types.ts` and render it in `Stage.tsx` /
`Answer.tsx`. The rest — progression, stars, speech, scoring — is automatic.
