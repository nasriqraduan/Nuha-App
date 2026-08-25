import { useEffect, useState } from 'react';
import type { Lang } from '../types';
import { findLevel, nextLevelId } from '../curriculum/worlds';
import { T } from '../i18n/strings';
import { Say, Stars, Confetti } from '../components/bits';
import Mascot from '../components/Mascot';
import { sfxStar, sfxFanfare, sfxWorldClear } from '../audio/sound';
import { speakL } from '../audio/speech';
import { isLevelUnlocked } from '../state/progress';

interface Props {
  levelId: string;
  stars: 1 | 2 | 3;
  firstTry: number;
  total: number;
  worldJustCleared: boolean;
  lang: Lang;
  bilingual: boolean;
  onReplay: () => void;
  onNext: (levelId: string) => void;
  onMap: () => void;
}

export default function RewardScreen({
  levelId, stars, firstTry, total, worldJustCleared, lang, bilingual, onReplay, onNext, onMap,
}: Props) {
  const { world, level } = findLevel(levelId)!;
  const accent = `var(--${world.colour})`;
  const ink = `var(--${world.colour}-dark)`;
  const nextId = nextLevelId(levelId);
  const nextUnlocked = nextId ? isLevelUnlocked(nextId) : false;
  const perfect = firstTry === total;

  const [showStars, setShowStars] = useState(false);

  useEffect(() => {
    const t0 = setTimeout(() => setShowStars(true), 300);
    // one chime per star, landing with each star's drop animation
    const chimes = Array.from({ length: stars }, (_, i) =>
      setTimeout(() => sfxStar(i), 600 + i * 260));
    const t1 = setTimeout(() => (worldJustCleared ? sfxWorldClear() : sfxFanfare()), 600 + stars * 260);
    const t2 = setTimeout(() => {
      speakL(worldJustCleared ? T.worldDone : perfect ? T.perfectRun : T.levelDone, lang, bilingual);
    }, 900 + stars * 260);
    return () => { [t0, t1, t2, ...chimes].forEach(clearTimeout); };
  }, [stars, worldJustCleared, perfect, lang, bilingual]);

  return (
    <div className="screen" style={{ background: `linear-gradient(180deg, ${accent}22, transparent 340px)` }}>
      <Confetti run pieces={worldJustCleared ? 40 : 24} />

      <div className="scroll">
        <div style={{
          minHeight: '100%', display: 'grid', alignContent: 'center', justifyItems: 'center',
          gap: 20, padding: '30px 22px 44px', textAlign: 'center',
        }}>

          <Mascot mood="cheer" size={140} className="bob" />

          <h1 className="h1" style={{ color: 'var(--chocolate)' }}>
            <Say text={worldJustCleared ? T.worldDone : T.levelDone} lang={lang} bilingual={bilingual} />
          </h1>

          <div style={{ minHeight: 64 }}>
            {showStars && <Stars count={stars} size={3.2} animate />}
          </div>

          {perfect && (
            <div className="card" style={{ padding: '10px 22px', background: 'var(--yes)', color: '#fff' }}>
              <span className="display">✨ {T.perfectRun[lang]}</span>
            </div>
          )}

          <div className="card" style={{ padding: '14px 26px' }}>
            <div className="tiny">{level.title[lang]}</div>
            <div className="display" style={{ fontSize: '1.6rem', color: ink }}>
              {firstTry} / {total}
            </div>
          </div>

          {/* ---- the shop's decoration, on clearing a world ---- */}
          {worldJustCleared && (
            <div className="card" style={{
              padding: 22, display: 'grid', justifyItems: 'center', gap: 8,
              border: `4px solid ${accent}`,
            }}>
              <div style={{ fontSize: '3.4rem' }} className="pulse">{world.reward.emoji}</div>
              <div className="tiny">{T.newDecoration[lang]}</div>
              <div className="display" style={{ fontSize: '1.3rem' }}>{world.reward.name[lang]}</div>
            </div>
          )}

          {/* ---- what next ---- */}
          <div style={{ display: 'grid', gap: 12, width: 'min(90vw, 340px)', marginTop: 6 }}>
            {nextId && nextUnlocked && (
              <button className="btn btn--jumbo" onClick={() => onNext(nextId)}>
                ▶ <Say text={T.nextStep} lang={lang} bilingual={false} />
              </button>
            )}
            {stars < 3 && (
              <button className="btn btn--mint" onClick={onReplay}>
                ↻ <Say text={T.playAgain} lang={lang} bilingual={false} />
              </button>
            )}
            <button className="btn btn--ghost" onClick={onMap}>
              🗺️ <Say text={T.backToMap} lang={lang} bilingual={false} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
