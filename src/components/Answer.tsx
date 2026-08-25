import { useState } from 'react';
import type { Input, Choice, Lang } from '../types';
import { ITEM_EMOJI, T, numberWord } from '../i18n/strings';
import { sfxTap, sfxTick } from '../audio/sound';
import { speak } from '../audio/speech';
import Shape from './Shape';
import { Say } from './bits';

/* ============================================================
   The Answer layer — how a child gives their response.

   Five interaction styles, all tap-only. Nothing here requires
   dragging (unreliable on small fingers), typing, or reading.
   ============================================================ */

export type Verdict = 'right' | 'wrong' | null;

interface Props {
  input: Input;
  lang: Lang;
  bilingual: boolean;
  /** Set while feedback is on screen — blocks further taps. */
  verdict: Verdict;
  /** Which option index was chosen, for highlighting. */
  chosen: number | null;
  /** After two misses we drop to two options and show a nudge. */
  scaffold: boolean;
  /** Counting state lives in the parent so the Stage can show badges. */
  counted: Set<number>;
  onAnswer: (correct: boolean, chosenIndex: number | null) => void;
}

/* ---------- one big answer button ---------- */
function ChoiceButton({ choice, lang, bilingual, state, delay, onClick }: {
  choice: Choice; lang: Lang; bilingual: boolean;
  state: '' | 'right' | 'wrong' | 'dimmed'; delay: number; onClick: () => void;
}) {
  const cls = [
    'choice',
    choice.kind === 'item' || choice.kind === 'shape' ? 'choice--pic' : '',
    choice.kind === 'word' ? 'choice--word' : '',
    state === 'right' ? 'choice--right' : '',
    state === 'wrong' ? 'choice--wrong' : '',
    state === 'dimmed' ? 'choice--dimmed' : '',
  ].join(' ');

  return (
    <button className={cls} style={{ ['--d' as string]: `${delay}ms` }} onClick={onClick}>
      {choice.kind === 'number' && choice.value}
      {choice.kind === 'word' && <Say text={choice.label} lang={lang} bilingual={bilingual} />}
      {choice.kind === 'item' && ITEM_EMOJI[choice.item]}
      {choice.kind === 'shape' && <Shape shape={choice.shape} size={78} tilt={0} />}
    </button>
  );
}

export default function Answer({
  input, lang, bilingual, verdict, chosen, scaffold, counted, onAnswer,
}: Props) {

  /* These are per-question working state. PlayScreen keys this
     component on the question id, so a new question remounts it
     and every one of these starts fresh — no reset effect needed. */
  const [built, setBuilt] = useState(0);          // buildSet: items on the tray
  const [taps, setTaps] = useState<number[]>([]); // sequence: the order tapped
  const [plates, setPlates] = useState<number[]>(  // share: count per plate
    () => (input.type === 'share' ? Array.from({ length: input.plates }, () => 0) : []),
  );

  const locked = verdict !== null;

  /* =========================================================
     CHOICE
     ========================================================= */
  if (input.type === 'choice') {
    // After repeated misses, quietly remove one wrong option.
    // The child still has to think, but success comes back
    // within reach before frustration sets in.
    let hidden = -1;
    if (scaffold && input.options.length > 2) {
      hidden = input.options.findIndex((_, i) => i !== input.correct && i !== chosen);
    }
    return (
      <div className="choices">
        {input.options.map((c, i) => {
          if (i === hidden) return null;
          const state =
            verdict && i === input.correct ? 'right'
            : verdict === 'wrong' && i === chosen ? 'wrong'
            : verdict ? 'dimmed' : '';
          return (
            <ChoiceButton
              key={i}
              choice={c}
              lang={lang}
              bilingual={bilingual}
              state={state}
              delay={i * 70}
              onClick={() => { if (!locked) onAnswer(i === input.correct, i); }}
            />
          );
        })}
      </div>
    );
  }

  /* =========================================================
     TAP-COUNT — one-to-one correspondence, then say how many
     ========================================================= */
  if (input.type === 'tapCount') {
    const done = counted.size >= input.target;
    if (!done) {
      return (
        <div style={{ textAlign: 'center' }}>
          <div className="bubble bubble--center" style={{ margin: '0 auto' }}>
            <Say text={T.countAloud} lang={lang} bilingual={bilingual} />
          </div>
          <div className="display" style={{ fontSize: '3.4rem', color: 'var(--caramel)', marginTop: 14 }}>
            {counted.size}
          </div>
        </div>
      );
    }
    // Stable near-miss options: one below, the truth, one above.
    const opts = [input.target - 1, input.target, input.target + 1].filter(n => n >= 0);
    const correctIdx = opts.indexOf(input.target);
    return (
      <div style={{ textAlign: 'center' }}>
        <div className="h2" style={{ marginBottom: 14 }}>
          <Say text={T.howMany} lang={lang} bilingual={bilingual} />
        </div>
        <div className="choices">
          {opts.map((n, i) => {
            const state =
              verdict && i === correctIdx ? 'right'
              : verdict === 'wrong' && i === chosen ? 'wrong'
              : verdict ? 'dimmed' : '';
            return (
              <ChoiceButton
                key={n}
                choice={{ kind: 'number', value: n }}
                lang={lang} bilingual={bilingual}
                state={state} delay={i * 70}
                onClick={() => { if (!locked) onAnswer(i === correctIdx, i); }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  /* =========================================================
     BUILD-SET — produce a set of a given size
     ========================================================= */
  if (input.type === 'buildSet') {
    const add = () => {
      if (locked || built >= input.max) return;
      sfxTap(built);
      speak(numberWord(built + 1)[lang], lang, { rate: 0.95 });
      setBuilt(built + 1);
    };
    const remove = () => {
      if (locked || built <= 0) return;
      sfxTick();
      setBuilt(built - 1);
    };
    return (
      <div style={{ display: 'grid', justifyItems: 'center', gap: 18 }}>
        <div className="tray" style={{ minWidth: 'min(88vw, 460px)', minHeight: 150 }}>
          {Array.from({ length: built }, (_, i) => (
            <span
              key={i}
              className="token"
              style={{ ['--token-size' as string]: built > 8 ? '34px' : '46px', ['--d' as string]: '0ms' }}
            >
              {ITEM_EMOJI[input.item]}
            </span>
          ))}
          {built === 0 && <span style={{ color: 'var(--ink-soft)', fontSize: '1.1rem' }}>🧺</span>}
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button className="btn btn--ghost" onClick={remove} disabled={built <= 0 || locked}
                  style={{ fontSize: '2.4rem', width: 88, padding: 0 }} aria-label="Remove one">−</button>
          <div className="display" style={{ fontSize: '3rem', minWidth: 74, textAlign: 'center', color: 'var(--caramel)' }}>
            {built}
          </div>
          <button className="btn btn--mint" onClick={add} disabled={built >= input.max || locked}
                  style={{ fontSize: '2.4rem', width: 88, padding: 0 }} aria-label="Add one">+</button>
        </div>

        <button
          className="btn btn--caramel"
          disabled={locked || built === 0}
          onClick={() => onAnswer(built === input.target, null)}
        >
          <Say text={T.checkIt} lang={lang} bilingual={bilingual} />
        </button>
      </div>
    );
  }

  /* =========================================================
     SEQUENCE — tap the numbers in order
     ========================================================= */
  if (input.type === 'sequence') {
    const nextExpected = input.correctOrder[taps.length];
    const tap = (i: number) => {
      if (locked || taps.includes(i)) return;
      if (i === nextExpected) {
        sfxTap(taps.length);
        const next = [...taps, i];
        setTaps(next);
        if (next.length === input.correctOrder.length) onAnswer(true, null);
      } else {
        onAnswer(false, i);
        setTaps([]);
      }
    };
    return (
      <div style={{ display: 'grid', justifyItems: 'center', gap: 16 }}>
        <div className="tiny"><Say text={input.prompt} lang={lang} bilingual={bilingual} /></div>
        {/* the ordered slots fill up as she taps */}
        <div style={{ display: 'flex', gap: 10 }}>
          {input.correctOrder.map((_, slot) => {
            const filled = taps[slot];
            const opt = filled !== undefined ? input.options[filled] : null;
            return (
              <div
                key={slot}
                className="choice"
                style={{
                  minWidth: 66, minHeight: 66, fontSize: '2rem',
                  background: opt ? 'var(--mint)' : 'var(--cream-deep)',
                  color: opt ? '#fff' : 'var(--caramel)',
                  boxShadow: opt ? '0 5px 0 var(--mint-dark)' : 'inset 0 3px 10px rgba(107,74,52,.18)',
                }}
              >
                {opt && opt.kind === 'number' ? opt.value : slot + 1}
              </div>
            );
          })}
        </div>
        <div className="choices">
          {input.options.map((c, i) => (
            taps.includes(i) ? null : (
              <ChoiceButton
                key={i}
                choice={c} lang={lang} bilingual={bilingual}
                state={verdict === 'wrong' && i === chosen ? 'wrong' : ''}
                delay={i * 60}
                onClick={() => tap(i)}
              />
            )
          ))}
        </div>
      </div>
    );
  }

  /* =========================================================
     SHARE — deal items onto plates until every plate matches
     ========================================================= */
  if (input.type === 'share') {
    const dealt = plates.reduce((a, b) => a + b, 0);
    const left = input.total - dealt;
    const give = (p: number) => {
      if (locked || left <= 0) return;
      sfxTap(dealt);
      setPlates(plates.map((v, i) => (i === p ? v + 1 : v)));
    };
    const takeBack = (p: number) => {
      if (locked || plates[p] <= 0) return;
      sfxTick();
      setPlates(plates.map((v, i) => (i === p ? v - 1 : v)));
    };
    const fair = left === 0 && plates.every(v => v === plates[0]);
    return (
      <div style={{ display: 'grid', justifyItems: 'center', gap: 14 }}>

        {/* ---- the basket still to be shared out ---- */}
        <div style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
          <span className="tiny">
            🧺 <Say text={T.toShare} lang={lang} bilingual={false} /> · {left}
          </span>
          <div className="tray" style={{ width: 'min(86vw, 420px)', minHeight: 78 }}>
            {Array.from({ length: left }, (_, i) => (
              <span key={i} className="token" style={{ ['--token-size' as string]: '36px' }}>
                {ITEM_EMOJI[input.item]}
              </span>
            ))}
            {left === 0 && <span style={{ fontSize: '1.6rem', opacity: .6 }}>✨</span>}
          </div>
        </div>

        <div style={{ fontSize: '1.4rem', color: 'var(--ink-soft)' }}>↓</div>

        {/* ---- the plates ----
             Every plate is the SAME fixed size no matter how much
             is on it. If a plate grew with its contents, "which
             has more" could be read off the shape instead of the
             count, and the whole point of fair sharing is lost. */}
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          {plates.map((n, p) => (
            <div key={p} style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
              <button
                onClick={() => give(p)}
                disabled={locked || left <= 0}
                aria-label={`Plate ${p + 1}`}
                style={{
                  width: 132, height: 132, borderRadius: '50%',
                  display: 'flex', flexWrap: 'wrap', gap: 4,
                  alignContent: 'center', justifyContent: 'center',
                  padding: 16,
                  background: 'var(--icing)',
                  boxShadow: left > 0 && !locked
                    ? `0 6px 0 rgba(107,74,52,.16), 0 0 0 5px var(--mint)`
                    : '0 6px 0 rgba(107,74,52,.16)',
                  transition: 'transform .14s, box-shadow .2s',
                }}
              >
                {/* shrink as the plate fills so nothing spills past
                    the rim, even if she piles everything on one */}
                {Array.from({ length: n }, (_, i) => (
                  <span
                    key={i}
                    className="token"
                    style={{ ['--token-size' as string]: n <= 4 ? '30px' : n <= 6 ? '24px' : '19px' }}
                  >
                    {ITEM_EMOJI[input.item]}
                  </span>
                ))}
                {n === 0 && <span style={{ fontSize: '1.7rem', opacity: .3 }}>🍽️</span>}
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="display" style={{ fontSize: '1.3rem', color: 'var(--caramel)', minWidth: 20 }}>
                  {n}
                </span>
                <button className="icon-btn" style={{ width: 46, height: 46, fontSize: '1.1rem' }}
                        onClick={() => takeBack(p)} disabled={n === 0 || locked}
                        aria-label="Take one back">↩</button>
              </div>
            </div>
          ))}
        </div>

        <button
          className="btn btn--caramel"
          disabled={locked || left > 0}
          onClick={() => onAnswer(fair, null)}
        >
          <Say text={T.checkIt} lang={lang} bilingual={bilingual} />
        </button>
      </div>
    );
  }

  return null;
}
