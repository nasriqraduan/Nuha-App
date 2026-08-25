import { useState } from 'react';
import type { Lang } from '../types';
import { T } from '../i18n/strings';
import { Say } from '../components/bits';
import Mascot from '../components/Mascot';
import { useProgress, setSettings, nextUpLevelId } from '../state/progress';
import { TOTAL_LEVELS } from '../curriculum/worlds';
import { sfxTick, sfxUnlock } from '../audio/sound';
import { speakL } from '../audio/speech';


interface Props {
  onPlay: (levelId: string) => void;
  onMap: () => void;
  onParent: () => void;
}

export default function HomeScreen({ onPlay, onMap, onParent }: Props) {
  const p = useProgress();
  const [naming, setNaming] = useState(false);
  const [draft, setDraft] = useState(p.childName);
  const lang = p.lang;

  const started = p.totalStars > 0;
  const done = Object.values(p.levels).filter(l => l.stars > 0).length;

  const setLang = (l: Lang) => {
    sfxTick();
    setSettings({ lang: l });
    speakL(T.appName, l, false);
  };

  return (
    <div className="screen">
      <div className="scroll">
        <div style={{
          minHeight: '100%', display: 'grid', alignContent: 'center',
          justifyItems: 'center', gap: 18, padding: '28px 22px 40px',
        }}>

          {/* ---- shopfront sign ---- */}
          <div style={{ position: 'relative', display: 'grid', justifyItems: 'center' }}>
            <div style={{ fontSize: '3.4rem', letterSpacing: '.1em' }} className="sway">
              🧁🎂🍩
            </div>
            <h1 className="h1" style={{ textAlign: 'center', color: 'var(--chocolate)', marginTop: 4 }}>
              {p.childName ? (lang === 'ms' ? `Bakeri ${p.childName}` : `${p.childName}'s Bakery`) : T.appName[lang]}
            </h1>
            <p className="sub" style={{ textAlign: 'center' }}>
              <Say text={T.tagline} lang={lang} bilingual={p.bilingual} />
            </p>
          </div>

          <Mascot mood="happy" size={150} className="bob" />

          {/* ---- star tally, only once she has some ---- */}
          {started && (
            <div className="card" style={{ padding: '12px 24px', display: 'flex', gap: 22, alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="display" style={{ fontSize: '1.9rem', color: 'var(--caramel)' }}>⭐ {p.totalStars}</div>
                <div className="tiny">{T.stars[lang]}</div>
              </div>
              <div style={{ width: 2, alignSelf: 'stretch', background: 'rgba(107,74,52,.12)' }} />
              <div style={{ textAlign: 'center' }}>
                <div className="display" style={{ fontSize: '1.9rem', color: 'var(--mint-dark)' }}>
                  {done}<span style={{ fontSize: '1rem', color: 'var(--ink-soft)' }}>/{TOTAL_LEVELS}</span>
                </div>
                <div className="tiny">{T.levelsDone[lang]}</div>
              </div>
            </div>
          )}

          {/* ---- primary action ---- */}
          <button
            className="btn btn--jumbo pulse"
            onClick={() => { sfxUnlock(); onPlay(nextUpLevelId()); }}
            style={{ marginTop: 4 }}
          >
            ▶ {started ? T.keepBaking[lang] : T.play[lang]}
          </button>

          <button className="btn btn--mint" onClick={() => { sfxTick(); onMap(); }}>
            🗺️ <Say text={T.bakeryStreet} lang={lang} bilingual={false} />
          </button>

          {/* ---- language switch ---- */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            {(['ms', 'en'] as Lang[]).map(l => (
              <button
                key={l}
                className={`btn ${lang === l ? 'btn--caramel' : 'btn--ghost'}`}
                style={{ minHeight: 56, fontSize: '1rem', padding: '0 20px' }}
                onClick={() => setLang(l)}
              >
                {l === 'ms' ? '🇲🇾 Bahasa Melayu' : '🇬🇧 English'}
              </button>
            ))}
          </div>

          {/* ---- name ---- */}
          {naming ? (
            <div className="card" style={{ padding: 18, display: 'grid', gap: 12, justifyItems: 'center' }}>
              <div className="tiny">{T.yourName[lang]}</div>
              <input
                value={draft}
                onChange={e => setDraft(e.target.value.slice(0, 14))}
                autoFocus
                style={{
                  font: '700 1.5rem var(--font-display)', textAlign: 'center',
                  padding: '10px 16px', borderRadius: 'var(--r-md)',
                  border: '3px solid var(--cream-deep)', color: 'var(--ink)',
                  background: 'var(--cream)', width: 220,
                }}
              />
              <button className="btn btn--mint" onClick={() => { setSettings({ childName: draft.trim() || 'Nuha' }); setNaming(false); sfxTick(); }}>
                ✓
              </button>
            </div>
          ) : (
            <button className="tiny" style={{ marginTop: 4, textDecoration: 'underline' }} onClick={() => { setDraft(p.childName); setNaming(true); }}>
              {T.whoIsBaking[lang]}
            </button>
          )}
        </div>
      </div>

      {/* ---- parent door, deliberately small and out of the way ---- */}
      <button
        className="icon-btn"
        onClick={onParent}
        aria-label={T.parentZone[lang]}
        style={{ position: 'absolute', right: 16, top: 16, opacity: .75 }}
      >
        👤
      </button>
    </div>
  );
}
