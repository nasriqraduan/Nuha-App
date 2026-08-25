import type { Lang } from '../types';
import { WORLDS } from '../curriculum/worlds';
import { T } from '../i18n/strings';
import { Say, Stars, TopBar } from '../components/bits';
import Mascot from '../components/Mascot';
import { useProgress, isLevelUnlocked, levelProgress } from '../state/progress';
import { sfxTick, sfxWrong } from '../audio/sound';
import { speakL } from '../audio/speech';

/* ============================================================
   Inside a shop — the six steps, laid out as a winding path.

   The path shape matters: a child reads a line of nodes as a
   journey with an end, which a grid of tiles does not give.
   ============================================================ */

interface Props {
  worldId: string;
  lang: Lang;
  bilingual: boolean;
  onPlay: (levelId: string) => void;
  onBack: () => void;
}

export default function WorldScreen({ worldId, lang, bilingual, onPlay, onBack }: Props) {
  useProgress();
  const w = WORLDS.find(x => x.id === worldId)!;
  const accent = `var(--${w.colour})`;
  const ink = `var(--${w.colour}-dark)`;

  return (
    <div className="screen" style={{ background: `linear-gradient(180deg, ${accent}1F, transparent 300px)` }}>
      <TopBar
        onBack={onBack}
        title={<span style={{ color: ink }}>{w.emblem} {w.title[lang]}</span>}
      />

      <div className="scroll" style={{ padding: '0 18px 36px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>

          {/* ---- the shop's chapter of the story ---- */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 22 }}>
            <Mascot mood="happy" size={86} className="bob" />
            <div className="bubble" style={{ fontSize: '1.05rem', marginBottom: 8, textAlign: 'left' }}>
              <Say text={w.story} lang={lang} bilingual={bilingual} />
            </div>
          </div>

          {/* ---- the path of steps ---- */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', left: '50%', top: 20, bottom: 20, width: 12,
              transform: 'translateX(-50%)',
              background: `repeating-linear-gradient(180deg, ${accent}55 0 14px, transparent 14px 28px)`,
              borderRadius: 8,
            }} />

            {w.levels.map((l, li) => {
              const unlocked = isLevelUnlocked(l.id);
              const prog = levelProgress(l.id);
              // alternate left / right so it reads as a winding path
              const side = li % 2 === 0 ? 'flex-start' : 'flex-end';

              return (
                <div
                  key={l.id}
                  style={{
                    display: 'flex', justifyContent: side, position: 'relative',
                    marginBottom: 14,
                    animation: 'screen-in .4s cubic-bezier(.22,1.2,.36,1) both',
                    animationDelay: `${li * 60}ms`,
                  }}
                >
                  <button
                    className="card"
                    onClick={() => {
                      if (!unlocked) { sfxWrong(); speakL(T.lockedLevel, lang, false); return; }
                      sfxTick();
                      onPlay(l.id);
                    }}
                    style={{
                      width: '78%', padding: '14px 16px', textAlign: 'left',
                      display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 14, alignItems: 'center',
                      opacity: unlocked ? 1 : .55,
                      filter: unlocked ? undefined : 'grayscale(.7)',
                      outline: prog.stars === 0 && unlocked ? `4px solid ${accent}` : 'none',
                      outlineOffset: 3,
                    }}
                  >
                    <div style={{
                      width: 56, height: 56, borderRadius: '50%',
                      display: 'grid', placeItems: 'center', flex: 'none',
                      background: prog.stars > 0 ? accent : unlocked ? 'var(--cream-deep)' : 'rgba(107,74,52,.10)',
                      color: prog.stars > 0 ? '#fff' : 'var(--ink-soft)',
                      font: '800 1.5rem var(--font-display)',
                      boxShadow: 'inset 0 -4px 0 rgba(0,0,0,.10)',
                    }}>
                      {unlocked ? (prog.stars > 0 ? '✓' : li + 1) : '🔒'}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div className="tiny" style={{ color: ink }}>
                        {T.step[lang]} {li + 1}
                      </div>
                      <div className="display" style={{ fontSize: '1.1rem', color: 'var(--chocolate)', lineHeight: 1.2 }}>
                        {l.title[lang]}
                      </div>
                      <div style={{ marginTop: 5 }}>
                        <Stars count={prog.stars} size={1.05} />
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* ---- the prize at the end of the shop ---- */}
          <div className="card" style={{
            marginTop: 18, padding: 18, display: 'flex', gap: 14,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: '2.2rem' }}>{w.reward.emoji}</div>
            <div>
              <div className="tiny">{T.newDecoration[lang]}</div>
              <div className="display" style={{ fontSize: '1.1rem' }}>{w.reward.name[lang]}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
