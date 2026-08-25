import type { Lang } from '../types';
import { WORLDS } from '../curriculum/worlds';
import { T } from '../i18n/strings';
import { Say, TopBar } from '../components/bits';
import { useProgress, isWorldUnlocked, worldStars, worldComplete } from '../state/progress';
import { sfxTick, sfxWrong } from '../audio/sound';
import { speakL } from '../audio/speech';

/* ============================================================
   Bakery Street — the world map.

   Shops run down the street in curriculum order. A locked shop
   still shows its sign and its maths topic: knowing what is
   coming is part of what pulls a child forward.
   ============================================================ */

interface Props {
  lang: Lang;
  onOpenWorld: (worldId: string) => void;
  onBack: () => void;
  onBakery: () => void;
}

export default function MapScreen({ lang, onOpenWorld, onBack, onBakery }: Props) {
  const p = useProgress();

  return (
    <div className="screen">
      <TopBar
        onBack={onBack}
        title={<Say text={T.bakeryStreet} lang={lang} bilingual={false} />}
        right={
          <button className="icon-btn" onClick={() => { sfxTick(); onBakery(); }} aria-label={T.myBakery[lang]}>
            🏠
          </button>
        }
      />

      <div style={{ textAlign: 'center', paddingBottom: 8 }}>
        <span className="tiny">{T.chooseShop[lang]}</span>
      </div>

      <div className="scroll" style={{ padding: '0 18px 32px' }}>
        <div style={{ maxWidth: 620, margin: '0 auto', position: 'relative' }}>

          {/* the pavement running behind the shops */}
          <div style={{
            position: 'absolute', left: 40, top: 30, bottom: 30, width: 10,
            background: 'repeating-linear-gradient(180deg, var(--counter) 0 18px, transparent 18px 34px)',
            borderRadius: 6, zIndex: 0,
          }} />

          {WORLDS.map((w, wi) => {
            const unlocked = isWorldUnlocked(w.id);
            const stars = worldStars(w.id);
            const max = w.levels.length * 3;
            const complete = worldComplete(w.id);
            const accent = `var(--${w.colour})`;
            const ink = `var(--${w.colour}-dark)`;

            return (
              <button
                key={w.id}
                onClick={() => {
                  if (!unlocked) { sfxWrong(); speakL(T.locked, lang, false); return; }
                  sfxTick();
                  onOpenWorld(w.id);
                }}
                className="card"
                style={{
                  position: 'relative', zIndex: 1,
                  display: 'grid', gridTemplateColumns: 'auto 1fr auto',
                  gap: 16, alignItems: 'center', textAlign: 'left',
                  width: '100%', padding: '16px 18px', marginBottom: 16,
                  opacity: unlocked ? 1 : .62,
                  filter: unlocked ? undefined : 'grayscale(.7)',
                  borderLeft: `10px solid ${accent}`,
                  animation: 'screen-in .4s cubic-bezier(.22,1.2,.36,1) both',
                  animationDelay: `${wi * 55}ms`,
                }}
              >
                {/* shop sign */}
                <div style={{
                  width: 74, height: 74, borderRadius: 'var(--r-md)',
                  display: 'grid', placeItems: 'center', fontSize: '2.4rem',
                  background: unlocked ? `color-mix(in srgb, ${accent} 22%, white)` : 'var(--cream-deep)',
                  boxShadow: 'inset 0 -4px 0 rgba(107,74,52,.10)',
                  flex: 'none',
                }}>
                  {unlocked ? w.emblem : '🔒'}
                </div>

                <div style={{ minWidth: 0 }}>
                  <div className="tiny" style={{ color: ink }}>
                    {lang === 'ms' ? 'Kedai' : 'Shop'} {wi + 1}
                  </div>
                  <div className="display" style={{ fontSize: '1.3rem', color: 'var(--chocolate)' }}>
                    {w.title[lang]}
                  </div>
                  <div style={{ color: 'var(--ink-soft)', fontSize: '.95rem' }}>
                    {w.subtitle[lang]}
                  </div>
                  {unlocked && (
                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        flex: 1, height: 9, borderRadius: 5, maxWidth: 150,
                        background: 'rgba(107,74,52,.12)', overflow: 'hidden',
                      }}>
                        <div style={{
                          width: `${(stars / max) * 100}%`, height: '100%',
                          background: accent, borderRadius: 5, transition: 'width .5s',
                        }} />
                      </div>
                      <span className="tiny">⭐ {stars}/{max}</span>
                    </div>
                  )}
                  {!unlocked && (
                    <div className="tiny" style={{ marginTop: 6 }}>{T.locked[lang]}</div>
                  )}
                </div>

                <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
                  {complete && <div style={{ fontSize: '1.6rem' }}>{w.reward.emoji}</div>}
                  <div style={{ fontSize: '1.6rem', color: 'var(--ink-soft)' }}>›</div>
                </div>
              </button>
            );
          })}

          {/* the end of the street */}
          <div style={{ textAlign: 'center', padding: '10px 0 20px', opacity: .7 }}>
            <div style={{ fontSize: '2rem' }}>🎪</div>
            <div className="tiny">
              {lang === 'ms' ? 'Pesta Jalan Bakeri' : 'Bakery Street Festival'}
            </div>
            <div className="tiny" style={{ textTransform: 'none', marginTop: 4 }}>
              ⭐ {p.totalStars}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
