import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Question, Lang } from '../types';
import { findLevel, levelIndex } from '../curriculum/worlds';
import { makeRng } from '../curriculum/gen';
import { T, randomOf } from '../i18n/strings';
import { speakL, cancelSpeech } from '../audio/speech';
import { sfxCorrect, sfxWrong, sfxTap, sfxTick } from '../audio/sound';
import Stage from '../components/Stage';
import Answer, { type Verdict } from '../components/Answer';
import Mascot, { type Mood } from '../components/Mascot';
import { Pips, Say, FlashYes, TopBar } from '../components/bits';
import { recordLevelRun } from '../state/progress';

/* A monotonic seed source: keeps question generation out of
   render-time impurity while still varying between runs. */
let runSeed = Math.floor(Math.random() * 100000);
const nextRunSeed = () => (runSeed = (runSeed + 7919) % 100000);

interface Props {
  levelId: string;
  lang: Lang;
  bilingual: boolean;
  onExit: () => void;
  onFinish: (r: { stars: 1 | 2 | 3; worldJustCleared: boolean; firstTry: number; total: number }) => void;
}

export default function PlayScreen({ levelId, lang, bilingual, onExit, onFinish }: Props) {
  const entry = findLevel(levelId)!;
  const { world, level } = entry;

  /* Questions are built once per mount. The seed mixes the level
     index with the clock, so a replay is fresh practice rather
     than a memory test. */
  const questions: Question[] = useMemo(() => {
    const rng = makeRng(levelIndex(levelId) * 7919 + nextRunSeed());
    return level.build(rng).slice(0, level.length);
  }, [levelId, level]);

  const [i, setI] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [counted, setCounted] = useState<Set<number>>(new Set());
  const [results, setResults] = useState<(boolean | null)[]>(() => questions.map(() => null));
  const [mood, setMood] = useState<Mood>('idle');
  const [banner, setBanner] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);

  const startedAt = useRef(0);
  const firstTry = useRef(0);
  const finished = useRef(false);

  const q = questions[i];

  /* Read the prompt aloud whenever a new question appears. */
  useEffect(() => {
    if (!q) return;
    setMood('idle');
    const t = setTimeout(() => speakL(q.prompt, lang, bilingual), 420);
    return () => { clearTimeout(t); cancelSpeech(); };
  }, [q, lang, bilingual]);

  useEffect(() => {
    startedAt.current = Date.now();
    return () => cancelSpeech();
  }, []);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const minutes = Math.max(0.5, (Date.now() - startedAt.current) / 60000);
    const res = recordLevelRun(levelId, world.id, firstTry.current, questions.length, minutes);
    onFinish({
      stars: res.stars,
      worldJustCleared: res.worldJustCleared,
      firstTry: firstTry.current,
      total: questions.length,
    });
  }, [levelId, world.id, questions.length, onFinish]);

  const advance = useCallback(() => {
    setVerdict(null);
    setChosen(null);
    setMisses(0);
    setCounted(new Set());
    setBanner(null);
    if (i + 1 >= questions.length) finish();
    else setI(i + 1);
  }, [i, questions.length, finish]);

  const handleAnswer = useCallback((correct: boolean, idx: number | null) => {
    if (verdict) return;
    setChosen(idx);

    if (correct) {
      const clean = misses === 0;
      if (clean) firstTry.current += 1;
      setResults(r => r.map((v, k) => (k === i ? clean : v)));
      setVerdict('right');
      setMood('cheer');
      setFlash(true);
      sfxCorrect();
      setTimeout(() => setFlash(false), 500);

      const praise = randomOf(T.praise);
      setBanner(praise[lang]);
      // celebrate the maths, not just the tap — naming the fact
      // out loud is what makes it stick
      setTimeout(() => speakL(q.celebrate ?? praise, lang, bilingual), 260);
      setTimeout(advance, 1750);
    } else {
      const n = misses + 1;
      setMisses(n);
      setResults(r => r.map((v, k) => (k === i ? false : v)));
      setVerdict('wrong');
      setMood('oops');
      sfxWrong();

      const nudge = randomOf(T.encourage);
      setBanner(nudge[lang]);
      // first miss: gentle encouragement. second: the actual hint.
      setTimeout(() => speakL(n >= 2 && q.hint ? q.hint : nudge, lang, bilingual), 220);

      // let her try again rather than moving on — a wrong answer
      // is a chance to re-look, not a door closing
      setTimeout(() => {
        setVerdict(null);
        setChosen(null);
        setMood('think');
        setBanner(n >= 2 && q.hint ? q.hint[lang] : null);
      }, 1500);
    }
  }, [verdict, misses, i, q, lang, bilingual, advance]);

  const tapItem = useCallback((idx: number) => {
    setCounted(prev => {
      if (prev.has(idx)) return prev;
      const next = new Set(prev);
      next.add(idx);
      sfxTap(next.size - 1);
      return next;
    });
  }, []);

  if (!q) return null;

  const accent = `var(--${world.colour})`;
  const ink = `var(--${world.colour}-dark)`;

  return (
    <div className="screen" style={{ background: `linear-gradient(180deg, ${accent}14, transparent 240px)` }}>
      <FlashYes on={flash} />

      <TopBar
        onBack={() => { sfxTick(); setConfirmQuit(true); }}
        title={<span style={{ color: ink }}>{world.emblem} {level.title[lang]}</span>}
        right={
          <button className="icon-btn" onClick={() => speakL(q.prompt, lang, bilingual)} aria-label="Hear again">
            🔊
          </button>
        }
      />

      <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: 6 }}>
        <Pips results={results} current={i} />
      </div>

      {/* ---------- prompt ---------- */}
      <div style={{ padding: '4px 20px 10px', textAlign: 'center' }}>
        <h2 className="h2" style={{ lineHeight: 1.2 }}>
          <Say text={q.prompt} lang={lang} bilingual={bilingual} />
        </h2>
      </div>

      {/* ---------- stage + answer ---------- */}
      <div className="scroll" style={{ padding: '0 16px 20px' }}>
        <div style={{
          display: 'grid', gap: 26, justifyItems: 'center',
          paddingBottom: 20, minHeight: '100%', alignContent: 'center',
        }}>
          <Stage
            stage={q.stage}
            lang={lang}
            counted={counted}
            onTapItem={tapItem}
            frozen={verdict !== null}
          />
          <Answer
            /* remounting per question resets the working state */
            key={q.id}
            input={q.input}
            lang={lang}
            bilingual={bilingual}
            verdict={verdict}
            chosen={chosen}
            scaffold={misses >= 2}
            counted={counted}
            onAnswer={handleAnswer}
          />
        </div>
      </div>

      {/* ---------- mascot + feedback ---------- */}
      <div style={{
        flex: 'none', display: 'flex', alignItems: 'flex-end', gap: 12,
        padding: '0 16px 20px', minHeight: 118,
      }}>
        <Mascot mood={mood} size={92} className={mood === 'idle' ? 'bob' : ''} />
        {banner && (
          <div className="bubble" style={{ marginBottom: 14, fontSize: '1.15rem' }}>
            {banner}
          </div>
        )}
      </div>

      {/* ---------- quit confirmation ---------- */}
      {confirmQuit && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 70,
          background: 'rgba(74,51,36,.45)', display: 'grid', placeItems: 'center', padding: 24,
        }}>
          <div className="card" style={{ padding: 28, display: 'grid', gap: 18, justifyItems: 'center', maxWidth: 380 }}>
            <Mascot mood="think" size={90} />
            <h2 className="h2" style={{ textAlign: 'center' }}>
              <Say text={T.quit} lang={lang} bilingual={bilingual} />
            </h2>
            <button className="btn btn--mint" onClick={() => setConfirmQuit(false)}>
              <Say text={T.quitNo} lang={lang} bilingual={bilingual} />
            </button>
            <button className="btn btn--ghost" onClick={() => { cancelSpeech(); onExit(); }}>
              <Say text={T.quitYes} lang={lang} bilingual={bilingual} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
