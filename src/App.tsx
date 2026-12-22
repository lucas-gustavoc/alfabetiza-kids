import { useEffect, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { ParentGateModal } from './components/ParentGateModal';
import { RoundCompleteScreen } from './components/RoundCompleteScreen';
import { WelcomeSetupScreen } from './components/WelcomeSetupScreen';
import { ParentArea } from './components/parents/ParentArea';
import { formatDisplayName } from './engine/syllableHelper';
import { useAppStore } from './hooks/useAppStore';
import { usePwaInstall } from './hooks/usePwaInstall';
import type { AppScreen, DifficultyLevel } from './types/models';

export default function App() {
  const store = useAppStore();
  const pwa = usePwaInstall();

  const [screen, setScreen] = useState<AppScreen>({ name: 'home' });
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    if (!store.ready) return;
    const displayName = formatDisplayName(store.settings.childName);
    document.title = displayName ? `Alfabetiza ${displayName}` : 'Alfabetiza';
  }, [store.ready, store.settings.childName]);

  const startLevel = (level: DifficultyLevel) => {
    setScreen({ name: 'game', level, sessionKey: Date.now() });
  };

  if (!store.ready) {
    return (
      <main className="kid-screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="home-subtitle">CARREGANDO...</p>
      </main>
    );
  }

  if (store.needsOnboarding) {
    return (
      <WelcomeSetupScreen
        onConfirm={(name) => {
          void store.completeOnboarding(name);
        }}
      />
    );
  }

  return (
    <>
      {screen.name === 'home' && (
        <HomeScreen
          settings={store.settings}
          words={store.words}
          pwa={pwa}
          onSelectLevel={startLevel}
          onOpenParents={() => setGateOpen(true)}
        />
      )}

      {screen.name === 'game' && (
        <GameScreen
          key={screen.sessionKey}
          level={screen.level}
          words={store.words}
          settings={store.settings}
          onExit={() => setScreen({ name: 'home' })}
          onCompleteRound={(wordsCompleted) =>
            setScreen({ name: 'round-complete', level: screen.level, wordsCompleted })
          }
        />
      )}

      {screen.name === 'round-complete' && (
        <RoundCompleteScreen
          level={screen.level}
          wordsCompleted={screen.wordsCompleted}
          settings={store.settings}
          onPlayAgain={() => startLevel(screen.level)}
          onGoHome={() => setScreen({ name: 'home' })}
        />
      )}

      {screen.name === 'parents' && (
        <ParentArea store={store} onExit={() => setScreen({ name: 'home' })} />
      )}

      {gateOpen && (
        <ParentGateModal
          onClose={() => setGateOpen(false)}
          onSuccess={() => {
            setGateOpen(false);
            setScreen({ name: 'parents' });
          }}
        />
      )}
    </>
  );
}
