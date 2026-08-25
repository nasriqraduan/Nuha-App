import type { Lang } from '../types';
import { WORLDS } from '../curriculum/worlds';
import { T } from '../i18n/strings';
import { Say, TopBar } from '../components/bits';
import Mascot from '../components/Mascot';
import { useProgress } from '../state/progress';

/* ============================================================
   My Bakery — the trophy room.

   Every shop cleared adds one decoration. Long-run motivation
   for a five-year-old is visual and possessive: this is *her*
   bakery, and the empty shelves are an invitation.
   ============================================================ */

interface Props { lang: Lang; bilingual: boolean; onBack: () => void }

export default function BakeryScreen({ lang, bilingual, onBack }: Props) {
  const p = useProgress();
  const earned = new Set(p.rewards);

  return (
    <div className="screen">
      <TopBar onBack={onBack} title={<Say text={T.myBakery} lang={lang} bilingual={false} />} />

      <div className="scroll" style={{ padding: '0 18px 34px' }}>
        <div style={{ maxWidth: 560, margin: '0 auto', display: 'grid', gap: 20, justifyItems: 'center' }}>

          {/* ---- the room ---- */}
          <div style={{
            width: '100%', borderRadius: 'var(--r-lg)', padding: '26px 20px 0',
            background: 'linear-gradient(180deg, var(--cream-deep), var(--counter))',
            boxShadow: 'var(--lift-2)', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12,
              minHeight: 130, alignContent: 'start',
            }}>
              {WORLDS.map(w => {
                const has = earned.has(w.id);
                return (
                  <div key={w.id} style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
                    <div style={{
                      width: 62, height: 62, borderRadius: 'var(--r-md)',
                      display: 'grid', placeItems: 'center', fontSize: '2rem',
                      background: has ? 'var(--icing)' : 'rgba(255,255,255,.35)',
                      boxShadow: has ? 'var(--lift-1)' : 'inset 0 0 0 3px rgba(107,74,52,.12)',
                      filter: has ? undefined : 'grayscale(1) opacity(.4)',
                    }}
                      className={has ? 'bob' : undefined}
                    >
                      {has ? w.reward.emoji : '·'}
                    </div>
                    <div className="tiny" style={{ fontSize: '.62rem', textAlign: 'center', lineHeight: 1.2 }}>
                      {has ? w.reward.name[lang] : '???'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* counter and mascot at the bottom of the room */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginTop: 6 }}>
              <Mascot mood={earned.size >= WORLDS.length ? 'cheer' : 'happy'} size={104} className="bob" />
            </div>
            <div style={{ height: 22, background: 'var(--cocoa)', margin: '0 -20px', opacity: .35 }} />
          </div>

          <div className="card" style={{ padding: '14px 24px', textAlign: 'center' }}>
            <div className="display" style={{ fontSize: '1.5rem', color: 'var(--caramel)' }}>
              {earned.size} / {WORLDS.length}
            </div>
            <div className="tiny">
              {lang === 'ms' ? 'Hiasan dikumpul' : 'Decorations collected'}
            </div>
          </div>

          {earned.size === WORLDS.length && (
            <div className="bubble bubble--center" style={{ textAlign: 'center' }}>
              <Say
                text={{
                  en: `The whole street is yours, ${p.childName}! Chef Manis could not be prouder.`,
                  ms: `Seluruh jalan milik kamu, ${p.childName}! Chef Manis sangat bangga.`,
                }}
                lang={lang}
                bilingual={bilingual}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
