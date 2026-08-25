import type { Lang, LString } from '../types';

/* ============================================================
   Spoken narration via the Web Speech API.

   A five-year-old cannot reliably read, so every prompt is
   spoken. Malay uses ms-MY where available and falls back to
   id-ID, which is phonetically close enough for number words.
   ============================================================ */

let voices: SpeechSynthesisVoice[] = [];
let enabled = true;

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function loadVoices() {
  if (!supported()) return;
  voices = window.speechSynthesis.getVoices();
}

if (supported()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function setVoiceEnabled(on: boolean) {
  enabled = on;
  if (!on) cancelSpeech();
}

const LOCALES: Record<Lang, string[]> = {
  en: ['en-GB', 'en-US', 'en-AU', 'en'],
  ms: ['ms-MY', 'ms', 'id-ID', 'id'],
};

function voiceFor(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  for (const tag of LOCALES[lang]) {
    const exact = voices.find(v => v.lang.replace('_', '-').toLowerCase() === tag.toLowerCase());
    if (exact) return exact;
  }
  for (const tag of LOCALES[lang]) {
    const prefix = tag.split('-')[0].toLowerCase();
    const near = voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(prefix));
    if (near) return near;
  }
  return undefined;
}

export function cancelSpeech() {
  if (supported()) window.speechSynthesis.cancel();
}

/**
 * Speak a phrase. Slightly slowed and pitched up — it reads as
 * friendly rather than robotic to a young child.
 */
export function speak(text: string, lang: Lang, opts: { rate?: number; pitch?: number } = {}) {
  if (!enabled || !supported() || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = voiceFor(lang);
  if (v) u.voice = v;
  u.lang = v?.lang ?? LOCALES[lang][0];
  u.rate = opts.rate ?? 0.88;
  u.pitch = opts.pitch ?? 1.15;
  u.volume = 1;
  try { window.speechSynthesis.speak(u); } catch { /* speech is a nicety, never a blocker */ }
}

/** Speak the primary language, then optionally echo the other. */
export function speakL(s: LString, lang: Lang, bilingual = false) {
  if (!enabled || !supported()) return;
  speak(s[lang], lang);
  if (!bilingual) return;
  const other: Lang = lang === 'en' ? 'ms' : 'en';
  if (s[other] === s[lang]) return;
  const u = new SpeechSynthesisUtterance(s[other]);
  const v = voiceFor(other);
  if (v) u.voice = v;
  u.lang = v?.lang ?? LOCALES[other][0];
  u.rate = 0.88;
  u.pitch = 1.15;
  try { window.speechSynthesis.speak(u); } catch { /* ignore */ }
}

/**
 * iOS and Chrome will not speak until a real user gesture has
 * unlocked the synth. Call this from the first tap.
 */
export function primeSpeech() {
  if (!supported()) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  try { window.speechSynthesis.speak(u); } catch { /* ignore */ }
  loadVoices();
}
