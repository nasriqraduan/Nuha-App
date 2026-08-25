import type { ShapeId } from '../types';

/* ============================================================
   Geometry, drawn as biscuits.

   Shapes are shown in varied orientations on purpose — a
   triangle standing on its point is still a triangle, and
   Common Core K.G.A.2 asks children to recognise shapes
   "regardless of their orientation or overall size".
   ============================================================ */

interface Props {
  shape: ShapeId;
  size?: number;
  /** Rotation in degrees, so the same shape is not always upright. */
  tilt?: number;
  colour?: string;
}

const DOUGH = '#E8B478';
const DOUGH_DARK = '#C98B4B';

export default function Shape({ shape, size = 96, tilt = 0, colour = DOUGH }: Props) {
  const s = size;
  const common = {
    fill: colour,
    stroke: DOUGH_DARK,
    strokeWidth: 3,
    strokeLinejoin: 'round' as const,
  };

  const body = (() => {
    switch (shape) {
      case 'circle':
        return <circle cx="50" cy="50" r="40" {...common} />;
      case 'oval':
        return <ellipse cx="50" cy="50" rx="42" ry="28" {...common} />;
      case 'square':
        return <rect x="12" y="12" width="76" height="76" rx="6" {...common} />;
      case 'rectangle':
        return <rect x="6" y="24" width="88" height="52" rx="6" {...common} />;
      case 'triangle':
        return <path d="M50 8 L92 88 L8 88 Z" {...common} />;
      case 'diamond':
        return <path d="M50 6 L94 50 L50 94 L6 50 Z" {...common} />;
      case 'star':
        return (
          <path
            d="M50 5 L61 37 L95 37 L67 57 L78 90 L50 70 L22 90 L33 57 L5 37 L39 37 Z"
            {...common}
          />
        );
      case 'heart':
        return (
          <path
            d="M50 90 C10 62 8 34 26 24 C38 17 50 27 50 38 C50 27 62 17 74 24 C92 34 90 62 50 90 Z"
            {...common}
          />
        );
      /* --- 3D: shaded to read as solid --- */
      case 'cube':
        return (
          <g>
            <path d="M20 38 L50 22 L80 38 L50 54 Z" fill="#F2C795" stroke={DOUGH_DARK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M20 38 L50 54 L50 90 L20 74 Z" fill={DOUGH} stroke={DOUGH_DARK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M80 38 L50 54 L50 90 L80 74 Z" fill="#C98B4B" stroke={DOUGH_DARK} strokeWidth="3" strokeLinejoin="round" />
          </g>
        );
      case 'sphere':
        return (
          <g>
            <circle cx="50" cy="50" r="40" fill={DOUGH} stroke={DOUGH_DARK} strokeWidth="3" />
            <ellipse cx="37" cy="35" rx="14" ry="10" fill="#FFF0DC" opacity=".65" transform="rotate(-25 37 35)" />
            <path d="M14 62 a40 40 0 0 0 72 0 a40 40 0 0 1 -72 0Z" fill="#C98B4B" opacity=".45" />
          </g>
        );
      case 'cone':
        return (
          <g>
            <path d="M50 8 L80 76 L20 76 Z" fill={DOUGH} stroke={DOUGH_DARK} strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="50" cy="76" rx="30" ry="11" fill="#F2C795" stroke={DOUGH_DARK} strokeWidth="3" />
          </g>
        );
      case 'cylinder':
        return (
          <g>
            <rect x="20" y="26" width="60" height="52" fill={DOUGH} stroke={DOUGH_DARK} strokeWidth="3" />
            <ellipse cx="50" cy="78" rx="30" ry="11" fill="#C98B4B" stroke={DOUGH_DARK} strokeWidth="3" />
            <ellipse cx="50" cy="26" rx="30" ry="11" fill="#F2C795" stroke={DOUGH_DARK} strokeWidth="3" />
          </g>
        );
      default:
        return <circle cx="50" cy="50" r="40" {...common} />;
    }
  })();

  const flat = !['cube', 'sphere', 'cone', 'cylinder'].includes(shape);

  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 100 100"
      style={{
        transform: `rotate(${tilt}deg)`,
        filter: 'drop-shadow(0 4px 3px rgba(107,74,52,.28))',
      }}
      aria-hidden
    >
      {body}
      {/* sprinkles, only on flat biscuits — they'd muddle the 3D shading */}
      {flat && (
        <g opacity=".55">
          <circle cx="38" cy="44" r="2.6" fill="#FF6B8A" />
          <circle cx="58" cy="38" r="2.6" fill="#4ECDC4" />
          <circle cx="52" cy="60" r="2.6" fill="#7C6BE8" />
          <circle cx="64" cy="58" r="2.2" fill="#FFD93D" />
        </g>
      )}
    </svg>
  );
}
