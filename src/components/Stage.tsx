import type { Stage as StageT, Lang, ItemId } from '../types';
import { ITEM_EMOJI, SHAPE_NAME } from '../i18n/strings';
import Shape from './Shape';

/* ============================================================
   The Stage — everything the child looks at while solving.

   The guiding rule is Concrete → Pictorial → Abstract: numerals
   never appear on their own until the picture has done its job
   first. Every stage here is the "pictorial" middle step.
   ============================================================ */

interface Props {
  stage: StageT;
  lang: Lang;
  /** Indices of items already tapped, for one-to-one counting. */
  counted?: Set<number>;
  onTapItem?: (index: number) => void;
  /** Locks interaction while feedback is showing. */
  frozen?: boolean;
}

/* A stable pseudo-random offset per item so a scatter looks
   organic but never jumps between renders. */
function scatterOffset(i: number) {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  return {
    x: ((a - Math.floor(a)) - 0.5) * 22,
    y: ((b - Math.floor(b)) - 0.5) * 26,
    r: ((a - Math.floor(a)) - 0.5) * 24,
  };
}

/** Size the items down as the count goes up so a set of 20 still fits. */
function itemSize(count: number) {
  // A set of three should fill the screen: at this age the object
  // is the maths, and a small picture is a small idea.
  if (count <= 3) return 96;
  if (count <= 5) return 78;
  if (count <= 10) return 58;
  if (count <= 15) return 46;
  return 40;
}

/** A tray of `n` identical items, used by the equation stage. */
function EquationGroup({ item, n, from, size, faded }: {
  item: ItemId; n: number; from: number; size: number; faded?: boolean;
}) {
  return (
    <div className="tray" style={{ minWidth: 96, minHeight: 96, padding: 12 }}>
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={`token ${faded ? 'token--ghost' : ''}`}
          style={{ ['--token-size' as string]: `${size}px`, ['--d' as string]: `${(from + i) * 60}ms` }}
        >
          {ITEM_EMOJI[item]}
        </span>
      ))}
    </div>
  );
}

/** One circle of a number-bond diagram. */
function BondNode({ v, tone }: { v: number | null; tone: 'whole' | 'part' }) {
  return (
    <div
      className="choice"
      style={{
        minWidth: 86, minHeight: 86, borderRadius: '50%',
        fontSize: '2.4rem',
        background: v === null ? 'var(--cream-deep)' : tone === 'whole' ? 'var(--blueberry)' : 'var(--icing)',
        color: v === null ? 'var(--caramel)' : tone === 'whole' ? '#fff' : 'var(--chocolate)',
        boxShadow: v === null
          ? 'inset 0 3px 10px rgba(107,74,52,.18)'
          : tone === 'whole' ? '0 6px 0 var(--blueberry-dark)' : '0 6px 0 rgba(107,74,52,.16)',
      }}
    >
      {v === null ? '?' : v}
    </div>
  );
}

export default function Stage({ stage, lang, counted, onTapItem, frozen }: Props) {
  switch (stage.type) {

    /* ---------------------------------------------------- */
    case 'none':
      return null;

    /* ---- loose items to count ---------------------------- */
    case 'items': {
      const size = itemSize(stage.count);
      const cols = stage.layout === 'row'
        ? stage.count
        : stage.layout === 'grid'
          ? Math.min(5, Math.ceil(Math.sqrt(stage.count)))
          : Math.min(5, Math.ceil(stage.count / 2) + 1);

      return (
        <div
          className="tray tray--plain"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: stage.layout === 'scatter' ? '4px 8px' : '10px 14px',
            justifyItems: 'center',
            maxWidth: 'min(92vw, 560px)',
            margin: '0 auto',
          }}
        >
          {Array.from({ length: stage.count }, (_, i) => {
            const o = stage.layout === 'scatter' ? scatterOffset(i) : { x: 0, y: 0, r: 0 };
            const isCounted = counted?.has(i);
            return (
              <span key={i} className="token-wrap">
                <span
                  className={[
                    'token',
                    stage.tappable && !frozen ? 'token--tappable' : '',
                    isCounted ? 'token--counted' : '',
                  ].join(' ')}
                  onClick={stage.tappable && !frozen ? () => onTapItem?.(i) : undefined}
                  style={{
                    ['--token-size' as string]: `${size}px`,
                    ['--d' as string]: `${i * 55}ms`,
                    transform: `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg)`,
                  }}
                >
                  {ITEM_EMOJI[stage.item]}
                </span>
                {isCounted && (
                  <span
                    className="token-badge"
                    style={{ transform: `translate(${o.x}px, ${o.y}px)` }}
                  >
                    {[...(counted ?? [])].indexOf(i) + 1}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    }

    /* ---- five / ten / twenty frame ----------------------- */
    case 'frame': {
      const cells = stage.size;
      const cols = 5;
      return (
        <div
          className={`ten-frame ${cells === 20 ? 'ten-frame--twenty' : ''}`}
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            maxWidth: cells === 5 ? 360 : 380,
            margin: '0 auto',
          }}
        >
          {Array.from({ length: cells }, (_, i) => (
            <div key={i} className="ten-frame__cell">
              {i < stage.count && (
                <span
                  className="token"
                  style={{ ['--token-size' as string]: '38px', ['--d' as string]: `${i * 45}ms` }}
                >
                  {ITEM_EMOJI[stage.item]}
                </span>
              )}
            </div>
          ))}
        </div>
      );
    }

    /* ---- groups on separate trays ------------------------ */
    case 'groups':
      return (
        <div style={{
          display: 'flex', gap: 16, justifyContent: 'center',
          alignItems: 'stretch', flexWrap: 'wrap', maxWidth: 'min(94vw, 640px)', margin: '0 auto',
        }}>
          {stage.groups.map((g, gi) => (
            <div key={gi} style={{ flex: '1 1 130px', maxWidth: 220 }}>
              <div className="tray" style={{ minHeight: 128 }}>
                {Array.from({ length: g.count }, (_, i) => (
                  <span
                    key={i}
                    className="token"
                    style={{
                      ['--token-size' as string]: `${g.count > 6 ? 30 : 40}px`,
                      ['--d' as string]: `${gi * 120 + i * 45}ms`,
                    }}
                  >
                    {ITEM_EMOJI[g.item]}
                  </span>
                ))}
              </div>
              <div style={{
                textAlign: 'center', marginTop: 8, fontWeight: 700,
                color: 'var(--ink-soft)', fontSize: '1.05rem',
              }}>
                {gi + 1}
              </div>
            </div>
          ))}
        </div>
      );

    /* ---- number track ------------------------------------ */
    case 'numberLine': {
      const nums: number[] = [];
      const step = stage.to - stage.from > 12 ? Math.max(1, Math.round((stage.to - stage.from) / 5)) : 1;
      for (let n = stage.from; n <= stage.to; n += step) nums.push(n);
      return (
        <div style={{
          display: 'flex', gap: 8, justifyContent: 'center',
          flexWrap: 'wrap', maxWidth: 'min(94vw, 620px)', margin: '0 auto',
        }}>
          {nums.map((n, i) => {
            const blank = n === stage.missing;
            return (
              <div
                key={n}
                className="choice"
                style={{
                  minWidth: 58, minHeight: 66, fontSize: '1.9rem', padding: '8px 12px',
                  background: blank ? 'var(--cream-deep)' : 'var(--icing)',
                  boxShadow: blank
                    ? 'inset 0 3px 10px rgba(107,74,52,.18)'
                    : '0 5px 0 rgba(107,74,52,.14)',
                  color: blank ? 'var(--caramel)' : 'var(--chocolate)',
                  ['--d' as string]: `${i * 60}ms`,
                }}
              >
                {blank ? '?' : n}
              </div>
            );
          })}
        </div>
      );
    }

    /* ---- pictorial equation ------------------------------ */
    case 'equation': {
      const size = stage.a + stage.b > 8 ? 38 : 48;
      return (
        <div style={{
          display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center',
          flexWrap: 'wrap', maxWidth: 'min(94vw, 620px)', margin: '0 auto',
        }}>
          {stage.op === '+' ? (
            <>
              <EquationGroup item={stage.item} n={stage.a} from={0} size={size} />
              <span className="display" style={{ fontSize: '2.6rem', color: 'var(--caramel)' }}>+</span>
              <EquationGroup item={stage.item} n={stage.b} from={stage.a} size={size} />
            </>
          ) : (
            <>
              {/* the eaten ones stay on the tray, greyed out, so
                  "take away" is visible rather than imagined */}
              <div className="tray" style={{ minWidth: 120, padding: 14 }}>
                {Array.from({ length: stage.a }, (_, i) => (
                  <span
                    key={i}
                    className={`token ${i >= stage.a - stage.b ? 'token--ghost' : ''}`}
                    style={{ ['--token-size' as string]: `${size}px`, ['--d' as string]: `${i * 60}ms` }}
                  >
                    {i >= stage.a - stage.b ? '🍽️' : ITEM_EMOJI[stage.item]}
                  </span>
                ))}
              </div>
            </>
          )}
          <span className="display" style={{ fontSize: '2.6rem', color: 'var(--caramel)' }}>=</span>
          <div className="choice" style={{ minWidth: 78, minHeight: 78, background: 'var(--cream-deep)', color: 'var(--caramel)', boxShadow: 'inset 0 3px 10px rgba(107,74,52,.18)' }}>
            ?
          </div>
        </div>
      );
    }

    /* ---- number bond (part-part-whole) ------------------- */
    case 'bond': {
      return (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
          <BondNode v={stage.whole} tone="whole" />
          {/* the two connecting arms of the bond diagram */}
          <svg width="180" height="42" viewBox="0 0 180 42" aria-hidden>
            <path d="M90 2 L34 40" stroke="var(--cocoa)" strokeWidth="5" strokeLinecap="round" opacity=".45" />
            <path d="M90 2 L146 40" stroke="var(--cocoa)" strokeWidth="5" strokeLinecap="round" opacity=".45" />
          </svg>
          <div style={{ display: 'flex', gap: 34 }}>
            <BondNode v={stage.parts[0]} tone="part" />
            <BondNode v={stage.parts[1]} tone="part" />
          </div>
          {/* the concrete layer underneath the diagram */}
          <div style={{ display: 'flex', gap: 26, marginTop: 10 }}>
            {stage.parts.map((p, i) => (
              <div key={i} className="tray" style={{ minWidth: 90, minHeight: 62, padding: 8 }}>
                {p === null
                  ? <span style={{ fontSize: '1.9rem', opacity: .5 }}>🧺</span>
                  : Array.from({ length: p }, (_, j) => (
                      <span key={j} className="token" style={{ ['--token-size' as string]: '26px', ['--d' as string]: `${j * 50}ms` }}>
                        {ITEM_EMOJI[stage.item]}
                      </span>
                    ))}
              </div>
            ))}
          </div>
        </div>
      );
    }

    /* ---- repeating pattern ------------------------------- */
    case 'pattern':
      return (
        <div style={{
          display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center',
          flexWrap: 'wrap', maxWidth: 'min(94vw, 640px)', margin: '0 auto',
        }}>
          {stage.sequence.map((it, i) => (
            <div
              key={i}
              className="choice"
              style={{
                minWidth: 62, minHeight: 62, fontSize: '2.2rem', padding: 8,
                background: it === null ? 'var(--cream-deep)' : 'var(--icing)',
                color: 'var(--caramel)',
                boxShadow: it === null
                  ? 'inset 0 3px 10px rgba(107,74,52,.18)'
                  : '0 5px 0 rgba(107,74,52,.14)',
                ['--d' as string]: `${i * 70}ms`,
              }}
            >
              {it === null ? '?' : ITEM_EMOJI[it]}
            </div>
          ))}
        </div>
      );

    /* ---- geometry ---------------------------------------- */
    case 'shapes':
      return (
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
          {stage.shapes.map((s, i) => (
            <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
              <Shape shape={s} size={stage.big ? 108 : 76} tilt={[0, -14, 12, -8][i % 4]} />
              {stage.shapes.length === 1 && (
                <div style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>
                  {SHAPE_NAME[s][lang]}
                </div>
              )}
            </div>
          ))}
        </div>
      );

    /* ---- measurement ------------------------------------- */
    case 'sizes':
      return (
        <div style={{
          display: 'flex', gap: 24, justifyContent: 'center',
          alignItems: 'flex-end', minHeight: 200,
          borderBottom: '8px solid var(--counter)', paddingBottom: 4,
          maxWidth: 'min(94vw, 520px)', margin: '0 auto',
        }}>
          {stage.sizes.map((sc, i) => (
            <div key={i} style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
              <span
                className="token"
                style={{ ['--token-size' as string]: `${52 * sc}px`, ['--d' as string]: `${i * 120}ms` }}
              >
                {ITEM_EMOJI[stage.item]}
              </span>
              <div style={{ fontWeight: 800, color: 'var(--ink-soft)', fontSize: '1.1rem' }}>{i + 1}</div>
            </div>
          ))}
        </div>
      );

    /* ---- positional language ----------------------------- */
    case 'position': {
      const spot: Record<string, React.CSSProperties> = {
        above: { gridArea: 'top' },
        below: { gridArea: 'bottom' },
        left:  { gridArea: 'left' },
        right: { gridArea: 'right' },
        on:    { gridArea: 'mid' },
      };
      return (
        <div style={{
          display: 'grid',
          gridTemplateAreas: '". top ." "left mid right" ". bottom ."',
          gridTemplateColumns: 'repeat(3, 96px)',
          gridTemplateRows: 'repeat(3, 96px)',
          placeItems: 'center',
          margin: '0 auto',
        }}>
          <span className="token" style={{ gridArea: 'mid', ['--token-size' as string]: '78px' }}>
            {ITEM_EMOJI[stage.anchor]}
          </span>
          <span
            className="token pulse"
            style={{ ...spot[stage.where], ['--token-size' as string]: '52px', ['--d' as string]: '300ms' }}
          >
            {ITEM_EMOJI[stage.item]}
          </span>
        </div>
      );
    }

    /* ---- share / buildSet are driven entirely by the input
           renderer, so nothing is drawn here --------------- */
    default:
      return null;
  }
}
