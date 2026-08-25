/* ============================================================
   Chef Manis — the guide.

   Drawn as inline SVG rather than an image so the expressions
   can change instantly and it stays crisp at any size. A
   consistent face that reacts to the child's answers does a lot
   of the emotional work: it makes a mistake feel survivable.
   ============================================================ */

export type Mood = 'idle' | 'happy' | 'cheer' | 'think' | 'oops';

interface Props {
  mood?: Mood;
  size?: number;
  className?: string;
}

export default function Mascot({ mood = 'idle', size = 120, className = '' }: Props) {
  const cheering = mood === 'cheer';
  const happy = mood === 'happy' || cheering;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 124"
      className={className}
      role="img"
      aria-label="Chef Manis"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id="furG" cx="42%" cy="34%">
          <stop offset="0%" stopColor="#FFF0DC" />
          <stop offset="100%" stopColor="#F3D6B0" />
        </radialGradient>
        <linearGradient id="hatG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F0E6DA" />
        </linearGradient>
      </defs>

      {/* soft ground shadow */}
      <ellipse cx="60" cy="116" rx="30" ry="6" fill="#6B4A34" opacity=".14" />

      {/* --- chef hat --- */}
      <g className={cheering ? 'sway' : undefined} style={{ transformOrigin: '60px 34px' }}>
        <circle cx="40" cy="22" r="13" fill="url(#hatG)" />
        <circle cx="60" cy="15" r="15" fill="url(#hatG)" />
        <circle cx="80" cy="22" r="13" fill="url(#hatG)" />
        <rect x="38" y="27" width="44" height="13" rx="5" fill="#FFFFFF" />
        <rect x="38" y="34" width="44" height="6" rx="3" fill="#EFE2D2" />
      </g>

      {/* --- ears --- */}
      <circle cx="26" cy="56" r="11" fill="url(#furG)" />
      <circle cx="26" cy="56" r="5.5" fill="#F0A6B8" />
      <circle cx="94" cy="56" r="11" fill="url(#furG)" />
      <circle cx="94" cy="56" r="5.5" fill="#F0A6B8" />

      {/* --- head --- */}
      <circle cx="60" cy="66" r="32" fill="url(#furG)" />

      {/* --- eyes --- */}
      {mood === 'think' ? (
        <>
          {/* looking up and to the side, pondering */}
          <circle cx="47" cy="60" r="5.2" fill="#4A3324" />
          <circle cx="71" cy="60" r="5.2" fill="#4A3324" />
          <circle cx="48.6" cy="58" r="1.9" fill="#fff" />
          <circle cx="72.6" cy="58" r="1.9" fill="#fff" />
        </>
      ) : happy ? (
        <>
          {/* closed, upturned — a genuine smile reaches the eyes */}
          <path d="M41 62 q6 -8 12 0" stroke="#4A3324" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M67 62 q6 -8 12 0" stroke="#4A3324" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'oops' ? (
        <>
          <circle cx="47" cy="62" r="5" fill="#4A3324" />
          <circle cx="71" cy="62" r="5" fill="#4A3324" />
          {/* raised, concerned brows */}
          <path d="M40 51 q7 -3 13 1" stroke="#4A3324" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M67 52 q6 -4 13 -1" stroke="#4A3324" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="47" cy="62" r="5.4" fill="#4A3324" />
          <circle cx="71" cy="62" r="5.4" fill="#4A3324" />
          <circle cx="48.8" cy="60" r="2" fill="#fff" />
          <circle cx="72.8" cy="60" r="2" fill="#fff" />
        </>
      )}

      {/* --- muzzle --- */}
      <ellipse cx="60" cy="77" rx="15" ry="11.5" fill="#FFF6E9" opacity=".85" />
      <path d="M56 73 q4 -3.5 8 0 q-4 4.5 -8 0Z" fill="#C98B6B" />

      {/* --- mouth --- */}
      {cheering ? (
        <path d="M50 80 q10 13 20 0 q-10 6 -20 0Z" fill="#B4573F" />
      ) : happy ? (
        <path d="M52 80 q8 8 16 0" stroke="#8C5A44" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      ) : mood === 'oops' ? (
        <path d="M53 84 q7 -5 14 0" stroke="#8C5A44" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M53 80 q7 5 14 0" stroke="#8C5A44" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      )}

      {/* --- blush --- */}
      <ellipse cx="36" cy="74" rx="6.5" ry="4.4" fill="#FF9DB0" opacity={happy ? 0.75 : 0.45} />
      <ellipse cx="84" cy="74" rx="6.5" ry="4.4" fill="#FF9DB0" opacity={happy ? 0.75 : 0.45} />

      {/* --- neckerchief --- */}
      <path d="M43 94 q17 12 34 0 q-6 12 -17 12 q-11 0 -17 -12Z" fill="#FF6B8A" />
      <path d="M43 94 q17 12 34 0 q-4 4 -17 4 q-13 0 -17 -4Z" fill="#E04E6E" opacity=".55" />

      {/* --- celebration sparkles --- */}
      {cheering && (
        <g>
          <text x="12" y="40" fontSize="16" className="pulse">✨</text>
          <text x="96" y="46" fontSize="14" className="pulse" style={{ animationDelay: '.3s' }}>⭐</text>
          <text x="20" y="96" fontSize="13" className="pulse" style={{ animationDelay: '.6s' }}>✨</text>
        </g>
      )}
    </svg>
  );
}
