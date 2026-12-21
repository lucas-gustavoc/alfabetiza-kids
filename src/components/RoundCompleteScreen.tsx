import { Home, RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { playRoundComplete } from '../services/soundEffectsService';
import { speakText, stopSpeech } from '../services/speechService';
import type { AppSettings, DifficultyLevel } from '../types/models';

interface RoundCompleteScreenProps {
  level: DifficultyLevel;
  wordsCompleted: number;
  settings: AppSettings;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function RoundCompleteScreen({
  level,
  wordsCompleted,
  settings,
  onPlayAgain,
  onGoHome,
}: RoundCompleteScreenProps) {
  useEffect(() => {
    playRoundComplete(settings.soundEffects);
    const timer = window.setTimeout(() => {
      void speakText(`Parabéns, ${settings.childName}! Você completou todas as palavras!`, settings, {
        cancelPrevious: true,
      });
    }, 550);

    return () => {
      window.clearTimeout(timer);
      stopSpeech();
    };
  }, [settings]);

  return (
    <main className="kid-screen">
      <div className="complete-content">
        <div className="trophy-circle" aria-hidden="true">
          🏆
        </div>

        <h1 className="complete-title">PARABÉNS, {settings.childName}!</h1>

        <p className="complete-subtitle">
          VOCÊ MONTOU {wordsCompleted} PALAVRAS NO NÍVEL {level}
        </p>

        <div className="complete-stars" aria-hidden="true">
          {Array.from({ length: Math.min(wordsCompleted, 5) }).map((_, i) => (
            <span key={i}>⭐</span>
          ))}
        </div>

        <div className="complete-actions">
          <button type="button" className="next-word-btn" onClick={onPlayAgain}>
            <RotateCcw size={22} />
            <span>JOGAR DE NOVO</span>
          </button>

          <button type="button" className="secondary-big-btn" onClick={onGoHome}>
            <Home size={20} />
            <span>ESCOLHER NÍVEL</span>
          </button>
        </div>
      </div>
    </main>
  );
}
