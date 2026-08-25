import { useEffect, useState, type ReactNode } from 'react';
import type { ItemId, LString, Lang } from '../types';
import { ITEM_EMOJI } from '../i18n/strings';

/* ============================================================
   Small shared pieces
   ============================================================ */

/** A bilingual line: primary language large, the other echoed beneath. */
export function Say({ text, lang, bilingual, className = '' }: {
  text: LString; lang: Lang; bilingual: boolean; className?: string;
}) {
  const other: Lang = lang === 'en' ? 'ms' : 'en';
  return (
    <span className={className}>
      {text[lang]}
      {bilingual && text[other] !== text[lang] && <span className="echo">{text[other]}</span>}
    </span>
  );
}

/** One bakery item. */
export function Token({ item, size, className = '', delay = 0, onClick, style }: {
  item: ItemId; size?: number; className?: string; delay?: number;
  onClick?: () => void; style?: React.CSSProperties;
}) {
  return (
    <span
      className={`token ${className}`}
      onClick={onClick}
      style={{
        ...style,
        ['--token-size' as string]: size ? `${size}px` : undefined,
        ['--d' as string]: `${delay}ms`,
      }}
      role={onClick ? 'button' : undefined}
    >
      {ITEM_EMOJI[item]}
    </span>
  );
}

/** Three stars, filled to `count`. */
export function Stars({ count, size = 1.5, animate = false }: {
  count: number; size?: number; animate?: boolean;
}) {
  return (
    <span className="stars">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className={`star ${i < count ? '' : 'star--off'} ${animate && i < count ? 'star--pop' : ''}`}
          style={{ fontSize: `${size}rem`, ['--d' as string]: `${300 + i * 260}ms` }}
        >
          ⭐
        </span>
      ))}
    </span>
  );
}

/** Progress dots across the top of a level. */
export function Pips({ results, current }: { results: (boolean | null)[]; current: number }) {
  return (
    <div className="pips">
      {results.map((r, i) => (
        <span
          key={i}
          className={`pip ${i === current ? 'pip--now' : r === true ? 'pip--done' : r === false ? 'pip--miss' : ''}`}
        />
      ))}
    </div>
  );
}

/** Chef Manis's speech bubble. */
export function Bubble({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return <div className={`bubble ${center ? 'bubble--center' : ''}`}>{children}</div>;
}

/** Falling sweets on a win. Unmounts itself when the animation ends. */
export function Confetti({ pieces = 26, run = true }: { pieces?: number; run?: boolean }) {
  const [alive, setAlive] = useState(run);
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setAlive(false), 3200);
    return () => clearTimeout(t);
  }, [run]);
  if (!alive) return null;
  const bits = ['🧁', '🍩', '🍪', '⭐', '🍬', '🎉', '🍓', '✨'];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: pieces }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 97) % 100}%`,
            ['--dur' as string]: `${1.9 + ((i * 7) % 14) / 10}s`,
            ['--delay' as string]: `${((i * 13) % 12) / 10}s`,
            ['--spin' as string]: `${((i % 2) ? 1 : -1) * (360 + (i * 47) % 500)}deg`,
            fontSize: `${1.2 + ((i * 5) % 10) / 10}rem`,
          }}
        >
          {bits[i % bits.length]}
        </i>
      ))}
    </div>
  );
}

/** Brief green wash across the screen on a correct answer. */
export function FlashYes({ on }: { on: boolean }) {
  return on ? <div className="flash-yes" aria-hidden /> : null;
}

/** Top bar with a back button and centred title. */
export function TopBar({ onBack, title, right }: {
  onBack?: () => void; title?: ReactNode; right?: ReactNode;
}) {
  return (
    <div className="topbar">
      {onBack
        ? <button className="icon-btn" onClick={onBack} aria-label="Back">←</button>
        : <span style={{ width: 58 }} />}
      <div className="topbar__spacer" style={{ textAlign: 'center' }}>
        {title && <div className="topbar__title">{title}</div>}
      </div>
      {right ?? <span style={{ width: 58 }} />}
    </div>
  );
}
