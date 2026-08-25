import { useMemo, useState } from 'react';
import type { Lang } from '../types';
import { WORLDS } from '../curriculum/worlds';
import { T } from '../i18n/strings';
import { Say, TopBar } from '../components/bits';
import {
  useProgress, setSettings, resetAll, summarise, totalMinutes, levelProgress,
} from '../state/progress';
import { setSoundEnabled } from '../audio/sound';
import { setVoiceEnabled } from '../audio/speech';

/* ============================================================
   Parent Zone.

   Behind a deliberately simple multiplication gate — enough to
   stop a five-year-old wandering in and resetting her stars,
   not meant as real security.
   ============================================================ */

/* The Parent Zone shows one language only — grown-ups read one,
   and the bilingual echo would just be noise here. */
interface Props { lang: Lang; onBack: () => void }

type Tab = 'progress' | 'curriculum' | 'settings';

function Gate({ lang, onPass }: { lang: Lang; onPass: () => void }) {
  const [a] = useState(() => 3 + Math.floor(Math.random() * 6));
  const [b] = useState(() => 4 + Math.floor(Math.random() * 6));
  const [wrong, setWrong] = useState(false);
  const answer = a * b;
  const options = useMemo(() => {
    const set = new Set([answer, answer + a, answer - b, answer + 7]);
    return [...set].sort(() => Math.random() - 0.5).slice(0, 4);
  }, [answer, a, b]);

  return (
    <div style={{
      minHeight: '100%', display: 'grid', alignContent: 'center', justifyItems: 'center',
      gap: 18, padding: 30, textAlign: 'center',
    }}>
      <div style={{ fontSize: '2.6rem' }}>🔐</div>
      <h2 className="h2">{T.parentGate[lang]} {a} × {b}?</h2>
      <p className="sub">{T.parentGateSub[lang]}</p>
      <div className="choices">
        {options.map(o => (
          <button
            key={o}
            className={`choice ${wrong ? '' : ''}`}
            style={{ fontSize: '1.8rem', minWidth: 88 }}
            onClick={() => (o === answer ? onPass() : setWrong(true))}
          >
            {o}
          </button>
        ))}
      </div>
      {wrong && <p className="tiny" style={{ color: 'var(--oops)' }}>✗</p>}
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', padding: '14px 18px', borderRadius: 'var(--r-md)',
        background: 'var(--icing)', boxShadow: 'var(--lift-1)', textAlign: 'left',
      }}
    >
      <span style={{ fontWeight: 600 }}>{label}</span>
      <span style={{
        width: 58, height: 32, borderRadius: 16, flex: 'none',
        background: on ? 'var(--yes)' : 'rgba(107,74,52,.22)',
        position: 'relative', transition: 'background .2s',
      }}>
        <span style={{
          position: 'absolute', top: 3, left: on ? 29 : 3,
          width: 26, height: 26, borderRadius: '50%', background: '#fff',
          transition: 'left .2s cubic-bezier(.34,1.56,.64,1)',
          boxShadow: '0 2px 4px rgba(0,0,0,.2)',
        }} />
      </span>
    </button>
  );
}

export default function ParentScreen({ lang, onBack }: Props) {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('progress');
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = summarise();
  const minutes = totalMinutes();

  if (!open) {
    return (
      <div className="screen">
        <TopBar onBack={onBack} title={<Say text={T.parentZone} lang={lang} bilingual={false} />} />
        <div className="scroll"><Gate lang={lang} onPass={() => setOpen(true)} /></div>
      </div>
    );
  }

  const tabs: [Tab, string][] = [
    ['progress', T.progress[lang]],
    ['curriculum', T.curriculum[lang]],
    ['settings', T.settings[lang]],
  ];

  return (
    <div className="screen">
      <TopBar onBack={onBack} title={<Say text={T.parentZone} lang={lang} bilingual={false} />} />

      <div style={{ display: 'flex', gap: 8, padding: '0 16px 12px', justifyContent: 'center' }}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`btn ${tab === id ? 'btn--berry' : 'btn--ghost'}`}
            style={{ minHeight: 46, fontSize: '.95rem', padding: '0 16px', borderRadius: 'var(--r-md)' }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="scroll" style={{ padding: '0 18px 34px' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 14 }}>

          {/* ================= PROGRESS ================= */}
          {tab === 'progress' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  ['⭐', p.totalStars, T.totalStars[lang]],
                  ['✓', Object.values(p.levels).filter(l => l.stars > 0).length, T.levelsDone[lang]],
                  ['⏱️', `${minutes}m`, T.timePlayed[lang]],
                ].map(([icon, val, label], i) => (
                  <div key={i} className="card" style={{ padding: '14px 8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.3rem' }}>{icon}</div>
                    <div className="display" style={{ fontSize: '1.5rem', color: 'var(--caramel)' }}>{val}</div>
                    <div className="tiny" style={{ fontSize: '.6rem' }}>{label}</div>
                  </div>
                ))}
              </div>

              {WORLDS.map((w, i) => {
                const s = summary[i];
                const accent = `var(--${w.colour})`;
                const ink = `var(--${w.colour}-dark)`;
                const status = s.levelsDone === 0 ? T.notStarted[lang]
                  : s.stars === s.maxStars ? T.mastered[lang] : T.practising[lang];
                return (
                  <div key={w.id} className="card" style={{ padding: 16, borderLeft: `8px solid ${accent}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                      <div className="display" style={{ fontSize: '1.05rem' }}>
                        {w.emblem} {w.title[lang]}
                      </div>
                      <div className="tiny" style={{ color: ink }}>{status}</div>
                    </div>
                    <div className="tiny" style={{ textTransform: 'none', marginTop: 2 }}>{w.subtitle[lang]}</div>

                    <div style={{ display: 'flex', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
                      <span className="tiny">⭐ {s.stars}/{s.maxStars}</span>
                      <span className="tiny">
                        {T.accuracy[lang]}: {s.accuracy === null ? '—' : `${s.accuracy}%`}
                      </span>
                      <span className="tiny">{s.levelsDone}/{s.levelsTotal} {T.step[lang].toLowerCase()}</span>
                    </div>

                    {/* per-step accuracy, so a weak spot is visible */}
                    <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
                      {w.levels.map(l => {
                        const lp = levelProgress(l.id);
                        const acc = lp.attempted > 0 ? lp.correct / lp.attempted : null;
                        const colour = acc === null ? 'rgba(107,74,52,.12)'
                          : acc >= 0.85 ? 'var(--yes)'
                          : acc >= 0.6 ? 'var(--caramel)' : 'var(--oops)';
                        return (
                          <div
                            key={l.id}
                            title={`${l.title[lang]} — ${acc === null ? '—' : Math.round(acc * 100) + '%'}`}
                            style={{ flex: 1, height: 10, borderRadius: 5, background: colour }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {/* ================= CURRICULUM ================= */}
          {tab === 'curriculum' && (
            <>
              <div className="card" style={{ padding: 16 }}>
                <div className="tiny">{T.alignedTo[lang]}</div>
                <ul style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.7, fontSize: '.95rem' }}>
                  <li><strong>CCSS</strong> — US Common Core, Kindergarten</li>
                  <li><strong>KSPK</strong> — Kurikulum Standard Prasekolah Kebangsaan, Awal Matematik</li>
                  <li><strong>EYFS</strong> — England, Early Learning Goals</li>
                  <li><strong>SG</strong> — Singapore MOE, Nurturing Early Learners (Numeracy)</li>
                </ul>
                <p className="tiny" style={{ textTransform: 'none', marginTop: 10, lineHeight: 1.5 }}>
                  {lang === 'ms'
                    ? 'Kod CCSS adalah tepat. Kod KSPK dipetakan pada peringkat tunjang, bukan standard individu.'
                    : 'CCSS codes are exact. KSPK is mapped at strand level rather than to individual standards.'}
                </p>
              </div>

              {WORLDS.map(w => (
                <div key={w.id} className="card" style={{ padding: 16, borderLeft: `8px solid var(--${w.colour})` }}>
                  <div className="display" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                    {w.emblem} {w.title[lang]}
                  </div>
                  {w.levels.map((l, li) => (
                    <div key={l.id} style={{
                      padding: '8px 0',
                      borderTop: li ? '1px solid rgba(107,74,52,.10)' : 'none',
                    }}>
                      <div style={{ fontWeight: 600, fontSize: '.95rem' }}>
                        {li + 1}. {l.title[lang]}
                      </div>
                      <div style={{ color: 'var(--ink-soft)', fontSize: '.88rem', lineHeight: 1.4 }}>
                        {l.objective[lang]}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                        {[
                          ...(l.alignment.ccss ?? []).map(c => ['CCSS', c] as const),
                          ...(l.alignment.kspk ?? []).map(c => ['KSPK', c] as const),
                          ...(l.alignment.eyfs ?? []).map(c => ['EYFS', c] as const),
                          ...(l.alignment.sg ?? []).map(c => ['SG', c] as const),
                        ].map(([sys, code], k) => (
                          <span key={k} style={{
                            fontSize: '.7rem', fontWeight: 700, padding: '3px 8px',
                            borderRadius: 8, background: 'var(--cream-deep)', color: 'var(--cocoa)',
                          }}>
                            {sys} {code}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}

          {/* ================= SETTINGS ================= */}
          {tab === 'settings' && (
            <>
              <div className="card" style={{ padding: 16 }}>
                <div className="tiny" style={{ marginBottom: 10 }}>{T.language[lang]}</div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {(['ms', 'en'] as Lang[]).map(l => (
                    <button
                      key={l}
                      className={`btn ${p.lang === l ? 'btn--berry' : 'btn--ghost'}`}
                      style={{ flex: 1, minHeight: 54, fontSize: '1rem' }}
                      onClick={() => setSettings({ lang: l })}
                    >
                      {l === 'ms' ? 'Bahasa Melayu' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              <Toggle label={T.showBoth[lang]} on={p.bilingual}
                      onChange={v => setSettings({ bilingual: v })} />
              <Toggle label={T.voiceOn[lang]} on={p.voice}
                      onChange={v => { setSettings({ voice: v }); setVoiceEnabled(v); }} />
              <Toggle label={T.soundOn[lang]} on={p.sound}
                      onChange={v => { setSettings({ sound: v }); setSoundEnabled(v); }} />

              <div className="card" style={{ padding: 16 }}>
                <div className="tiny" style={{ marginBottom: 8 }}>{T.yourName[lang]}</div>
                <input
                  value={p.childName}
                  onChange={e => setSettings({ childName: e.target.value.slice(0, 14) })}
                  style={{
                    font: '600 1.2rem var(--font-body)', padding: '10px 14px',
                    borderRadius: 'var(--r-sm)', border: '2px solid var(--cream-deep)',
                    background: 'var(--cream)', color: 'var(--ink)', width: '100%',
                  }}
                />
              </div>

              {!confirmReset ? (
                <button className="btn btn--ghost" style={{ color: 'var(--strawberry-dark)' }}
                        onClick={() => setConfirmReset(true)}>
                  {T.resetAll[lang]}
                </button>
              ) : (
                <div className="card" style={{ padding: 18, display: 'grid', gap: 12 }}>
                  <p style={{ margin: 0 }}>{T.resetSure[lang]}</p>
                  <button className="btn" onClick={() => { resetAll(); setConfirmReset(false); }}>
                    {T.resetAll[lang]}
                  </button>
                  <button className="btn btn--ghost" onClick={() => setConfirmReset(false)}>
                    {T.quitNo[lang]}
                  </button>
                </div>
              )}

              <p className="tiny" style={{ textTransform: 'none', lineHeight: 1.6, textAlign: 'center', marginTop: 8 }}>
                {lang === 'ms'
                  ? 'Semua kemajuan disimpan pada peranti ini sahaja. Tiada data dihantar ke mana-mana.'
                  : 'All progress is stored on this device only. No data is sent anywhere.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
