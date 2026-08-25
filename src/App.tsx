import { useCallback, useEffect, useRef, useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';
import WorldScreen from './screens/WorldScreen';
import PlayScreen from './screens/PlayScreen';
import RewardScreen from './screens/RewardScreen';
import BakeryScreen from './screens/BakeryScreen';
import ParentScreen from './screens/ParentScreen';
import { useProgress } from './state/progress';
import { findLevel } from './curriculum/worlds';
import { primeSound, setSoundEnabled } from './audio/sound';
import { primeSpeech, setVoiceEnabled, cancelSpeech } from './audio/speech';

/* ============================================================
   Screen routing.

   A plain state machine rather than a router: the app has seven
   screens, no URLs to share, and it must work offline.
   ============================================================ */

type Screen =
  | { name: 'home' }
  | { name: 'map' }
  | { name: 'world'; worldId: string }
  /** `run` increments on every fresh start so a replay remounts
      the screen (and rebuilds its questions) exactly once. */
  | { name: 'play'; levelId: string; run: number }
  | { name: 'reward'; levelId: string; stars: 1 | 2 | 3; firstTry: number; total: number; worldJustCleared: boolean }
  | { name: 'bakery' }
  | { name: 'parent' };

export default function App() {
  const p = useProgress();
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const runRef = useRef(0);

  /* Browsers block audio until a real gesture. Unlock both the
     sound engine and the speech synth on the first tap. */
  useEffect(() => {
    const unlock = () => { primeSound(); primeSpeech(); };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  /* Keep the audio modules in step with the saved settings. */
  useEffect(() => { setSoundEnabled(p.sound); }, [p.sound]);
  useEffect(() => { setVoiceEnabled(p.voice); }, [p.voice]);

  const go = useCallback((s: Screen) => { cancelSpeech(); setScreen(s); }, []);

  const play = useCallback(
    (levelId: string) => go({ name: 'play', levelId, run: ++runRef.current }),
    [go],
  );

  return (
    <div className="app">
      {screen.name === 'home' && (
        <HomeScreen
          onPlay={play}
          onMap={() => go({ name: 'map' })}
          onParent={() => go({ name: 'parent' })}
        />
      )}

      {screen.name === 'map' && (
        <MapScreen
          lang={p.lang}
          onOpenWorld={worldId => go({ name: 'world', worldId })}
          onBack={() => go({ name: 'home' })}
          onBakery={() => go({ name: 'bakery' })}
        />
      )}

      {screen.name === 'world' && (
        <WorldScreen
          worldId={screen.worldId}
          lang={p.lang}
          bilingual={p.bilingual}
          onPlay={play}
          onBack={() => go({ name: 'map' })}
        />
      )}

      {screen.name === 'play' && (
        <PlayScreen
          /* a new run id remounts the screen, giving a replay a
             clean slate and a freshly generated question set */
          key={`${screen.levelId}#${screen.run}`}
          levelId={screen.levelId}
          lang={p.lang}
          bilingual={p.bilingual}
          onExit={() => {
            const w = findLevel(screen.levelId)?.world;
            go(w ? { name: 'world', worldId: w.id } : { name: 'map' });
          }}
          onFinish={r => go({ name: 'reward', levelId: screen.levelId, ...r })}
        />
      )}

      {screen.name === 'reward' && (
        <RewardScreen
          levelId={screen.levelId}
          stars={screen.stars}
          firstTry={screen.firstTry}
          total={screen.total}
          worldJustCleared={screen.worldJustCleared}
          lang={p.lang}
          bilingual={p.bilingual}
          onReplay={() => play(screen.levelId)}
          onNext={play}
          onMap={() => {
            const w = findLevel(screen.levelId)?.world;
            go(w ? { name: 'world', worldId: w.id } : { name: 'map' });
          }}
        />
      )}

      {screen.name === 'bakery' && (
        <BakeryScreen lang={p.lang} bilingual={p.bilingual} onBack={() => go({ name: 'map' })} />
      )}

      {screen.name === 'parent' && (
        <ParentScreen lang={p.lang} onBack={() => go({ name: 'home' })} />
      )}
    </div>
  );
}
