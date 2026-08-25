/* ============================================================
   Sound effects, synthesised with the Web Audio API.

   Generating tones avoids shipping audio files entirely, keeps
   the PWA tiny, and lets every cue stay in the same musical key
   (C major) so the app never sounds jarring.
   ============================================================ */

let ctx: AudioContext | null = null;
let on = true;

export function setSoundEnabled(v: boolean) { on = v; }

function audio(): AudioContext | null {
  if (!on) return null;
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Unlock audio on the first user gesture (required on iOS). */
export function primeSound() { audio(); }

interface ToneOpts {
  freq: number;
  start?: number;      // seconds from now
  dur?: number;
  type?: OscillatorType;
  gain?: number;
}

function tone({ freq, start = 0, dur = 0.16, type = 'sine', gain = 0.18 }: ToneOpts) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  // quick attack, gentle exponential release — soft on the ears
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/* Note frequencies, C major */
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.5,
};

/** Soft tick when an object is tapped while counting. */
export function sfxTap(index = 0) {
  const scale = [N.C5, N.D5, N.E5, N.G5, N.C6];
  tone({ freq: scale[index % scale.length], dur: 0.1, type: 'triangle', gain: 0.14 });
}

/** Rising major triad — a correct answer. */
export function sfxCorrect() {
  tone({ freq: N.C5, dur: 0.14, type: 'triangle', gain: 0.16 });
  tone({ freq: N.E5, start: 0.09, dur: 0.14, type: 'triangle', gain: 0.16 });
  tone({ freq: N.G5, start: 0.18, dur: 0.26, type: 'triangle', gain: 0.18 });
}

/** Two low, warm notes. Deliberately gentle — never a buzzer. */
export function sfxWrong() {
  tone({ freq: N.A4, dur: 0.16, type: 'sine', gain: 0.13 });
  tone({ freq: N.F4, start: 0.13, dur: 0.24, type: 'sine', gain: 0.13 });
}

/** Sparkle for each star awarded. */
export function sfxStar(index = 0) {
  const base = [N.C5, N.E5, N.G5][index % 3];
  tone({ freq: base, dur: 0.2, type: 'triangle', gain: 0.16 });
  tone({ freq: base * 2, start: 0.05, dur: 0.3, type: 'sine', gain: 0.1 });
}

/** Little fanfare when a level is finished. */
export function sfxFanfare() {
  const seq: [number, number][] = [[N.C5, 0], [N.E5, 0.12], [N.G5, 0.24], [N.C6, 0.36]];
  seq.forEach(([f, t]) => tone({ freq: f, start: t, dur: 0.3, type: 'triangle', gain: 0.17 }));
  tone({ freq: N.C4, start: 0.36, dur: 0.6, type: 'sine', gain: 0.1 });
}

/** Bigger fanfare when a whole shop (world) is cleared. */
export function sfxWorldClear() {
  const seq: [number, number][] = [
    [N.C5, 0], [N.D5, 0.1], [N.E5, 0.2], [N.G5, 0.3],
    [N.E5, 0.44], [N.G5, 0.54], [N.C6, 0.66],
  ];
  seq.forEach(([f, t]) => tone({ freq: f, start: t, dur: 0.32, type: 'triangle', gain: 0.17 }));
  [N.C4, N.E4, N.G4].forEach(f => tone({ freq: f, start: 0.66, dur: 0.9, type: 'sine', gain: 0.08 }));
}

/** Soft page-turn / navigation blip. */
export function sfxTick() {
  tone({ freq: N.G4, dur: 0.07, type: 'sine', gain: 0.1 });
}

/** Unlock sound when a new shop opens. */
export function sfxUnlock() {
  tone({ freq: N.G4, dur: 0.12, type: 'triangle', gain: 0.14 });
  tone({ freq: N.C5, start: 0.1, dur: 0.12, type: 'triangle', gain: 0.15 });
  tone({ freq: N.E5, start: 0.2, dur: 0.36, type: 'triangle', gain: 0.16 });
}
