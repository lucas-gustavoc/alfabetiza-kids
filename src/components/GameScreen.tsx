import { ArrowLeft, ArrowRight, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildRound,
  buildSyllableTiles,
  evaluateAttempt,
} from '../engine/gameEngine';
import {
  playGentleRetry,
  playPop,
  playRemove,
  playSuccess,
} from '../services/soundEffectsService';
import {
  speakCelebrationSequence,
  speakSyllableTile,
  speakText,
  speakWord,
  stopSpeech,
  unlockSpeech,
} from '../services/speechService';
import type {
  AppSettings,
  DifficultyLevel,
  SyllableTile,
  WordItem,
} from '../types/models';

interface GameScreenProps {
  level: DifficultyLevel;
  words: WordItem[];
  settings: AppSettings;
  onExit: () => void;
  onCompleteRound: (wordsCompleted: number) => void;
}

type WordPhase = 'playing' | 'evaluating' | 'error' | 'celebrating' | 'ready-next';

const CONFETTI_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#F97316'];

export function GameScreen({
  level,
  words,
  settings,
  onExit,
  onCompleteRound,
}: GameScreenProps) {
  const roundWords = useMemo(
    () => buildRound(words, level, settings.roundSize),
    // Mantém a rodada estável durante toda a sessão
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level, settings.roundSize],
  );

  const [wordIndex, setWordIndex] = useState(0);
  const currentWord = roundWords[wordIndex] ?? null;

  const [tiles, setTiles] = useState<SyllableTile[]>([]);
  const [slots, setSlots] = useState<(SyllableTile | null)[]>([]);
  const [phase, setPhase] = useState<WordPhase>('playing');
  const [highlightIndex, setHighlightIndex] = useState<number | null>(null);
  const [highlightWholeWord, setHighlightWholeWord] = useState(false);
  const [errorAssembled, setErrorAssembled] = useState('');
  const [speakingFigure, setSpeakingFigure] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const runTokenRef = useRef(0);
  const evalTimerRef = useRef<number | null>(null);

  const clearPendingEval = useCallback(() => {
    if (evalTimerRef.current !== null) {
      window.clearTimeout(evalTimerRef.current);
      evalTimerRef.current = null;
    }
  }, []);

  // Inicializa cada nova palavra da rodada
  useEffect(() => {
    if (!currentWord) return;
    runTokenRef.current += 1;
    const token = runTokenRef.current;
    clearPendingEval();
    stopSpeech();

    const nextTiles = buildSyllableTiles(currentWord, level, words);
    setTiles(nextTiles);
    setSlots(Array.from({ length: currentWord.syllables.length }, () => null));
    setPhase('playing');
    setHighlightIndex(null);
    setHighlightWholeWord(false);
    setErrorAssembled('');

    if (settings.autoSpeakWord) {
      const speakTimer = window.setTimeout(() => {
        if (runTokenRef.current !== token) return;
        setSpeakingFigure(true);
        void speakWord(currentWord, settings).finally(() => {
          if (runTokenRef.current === token) {
            setSpeakingFigure(false);
          }
        });
      }, 280);
      return () => {
        window.clearTimeout(speakTimer);
      };
    }
  }, [currentWord, level, words, settings, clearPendingEval]);

  // Limpa áudio e timers ao sair da tela
  useEffect(() => {
    return () => {
      runTokenRef.current += 1;
      clearPendingEval();
      stopSpeech();
    };
  }, [clearPendingEval]);

  const handleSpeakFigure = useCallback(() => {
    if (!currentWord) return;
    unlockSpeech();
    const token = runTokenRef.current;
    setSpeakingFigure(true);
    void speakWord(currentWord, settings).finally(() => {
      if (runTokenRef.current === token) {
        setSpeakingFigure(false);
      }
    });
  }, [currentWord, settings]);

  const runEvaluation = useCallback(
    (filledSlots: SyllableTile[], word: WordItem, token: number) => {
      if (runTokenRef.current !== token) return;
      const evaluation = evaluateAttempt(word, filledSlots);

      if (!evaluation.isCorrect) {
        setPhase('error');
        setErrorAssembled(evaluation.assembledWord);
        playGentleRetry(settings.soundEffects);
        void speakText(evaluation.spokenErrorText, settings, {
          cancelPrevious: true,
          rateMultiplier: 0.9,
        });
        return;
      }

      // Acertou! Inicia sequência pedagógica: sílaba por sílaba -> palavra inteira
      setPhase('celebrating');
      setCompletedCount((prev) => Math.max(prev, wordIndex + 1));
      playSuccess(settings.soundEffects);

      void speakCelebrationSequence(
        word,
        settings,
        {
          onHighlightSyllable: (idx) => {
            if (runTokenRef.current !== token) return;
            setHighlightWholeWord(false);
            setHighlightIndex(idx);
          },
          onHighlightWholeWord: () => {
            if (runTokenRef.current !== token) return;
            setHighlightIndex(null);
            setHighlightWholeWord(true);
          },
        },
        () => runTokenRef.current !== token,
      ).finally(() => {
        if (runTokenRef.current === token) {
          setHighlightIndex(null);
          setHighlightWholeWord(true);
          setPhase('ready-next');
        }
      });
    },
    [settings, wordIndex],
  );

  const handleTileTap = (tile: SyllableTile) => {
    if (!currentWord) return;
    if (phase === 'celebrating' || phase === 'ready-next' || phase === 'evaluating') return;

    unlockSpeech();
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    clearPendingEval();
    setSpeakingFigure(false);
    playPop(settings.soundEffects);
    const syllableSpeechPromise = speakSyllableTile(tile, settings);

    const nextSlots = [...slots];
    nextSlots[emptyIdx] = tile;
    setSlots(nextSlots);
    setErrorAssembled('');

    const isComplete = nextSlots.every((s) => s !== null);
    if (isComplete) {
      setPhase('evaluating');
      const token = runTokenRef.current;
      // Aguarda a última sílaba terminar de ser falada antes de avaliar a palavra
      void syllableSpeechPromise.then(() => {
        if (runTokenRef.current !== token) return;
        evalTimerRef.current = window.setTimeout(() => {
          runEvaluation(nextSlots as SyllableTile[], currentWord, token);
        }, 160);
      });
    } else {
      setPhase('playing');
    }
  };

  const handleSlotTap = (slotIdx: number) => {
    if (phase === 'celebrating' || phase === 'ready-next') return;
    const placed = slots[slotIdx];
    if (!placed) return;

    unlockSpeech();
    runTokenRef.current += 1;
    clearPendingEval();
    stopSpeech();
    setSpeakingFigure(false);
    playRemove(settings.soundEffects);

    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setPhase('playing');
    setErrorAssembled('');
  };

  const handleClearSlots = () => {
    if (phase === 'celebrating' || phase === 'ready-next') return;
    unlockSpeech();
    runTokenRef.current += 1;
    clearPendingEval();
    stopSpeech();
    setSpeakingFigure(false);
    playRemove(settings.soundEffects);
    setSlots((prev) => prev.map(() => null));
    setPhase('playing');
    setErrorAssembled('');
  };

  const handleRepeatError = () => {
    if (!errorAssembled) return;
    unlockSpeech();
    void speakText(errorAssembled.toLocaleLowerCase('pt-BR'), settings, {
      cancelPrevious: true,
      rateMultiplier: 0.9,
    });
  };

  const handleNextWord = () => {
    unlockSpeech();
    stopSpeech();
    if (wordIndex + 1 >= roundWords.length) {
      onCompleteRound(roundWords.length);
      return;
    }
    setWordIndex((prev) => prev + 1);
  };

  const placedIds = new Set(slots.filter((s): s is SyllableTile => s !== null).map((s) => s.tileId));
  const hasAnyPlaced = placedIds.size > 0;
  const isSuccessVisual = phase === 'celebrating' || phase === 'ready-next';

  if (!currentWord) {
    return (
      <main className="kid-screen">
        <header className="game-topbar">
          <button type="button" className="icon-btn" onClick={onExit} aria-label="Voltar">
            <ArrowLeft size={22} />
          </button>
        </header>
        <div className="complete-content">
          <h1 className="complete-title">SEM PALAVRAS</h1>
          <p className="complete-subtitle">ATIVE PALAVRAS NA ÁREA DOS PAIS</p>
          <button type="button" className="secondary-big-btn" onClick={onExit}>
            VOLTAR
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="kid-screen kid-screen--locked">
      {isSuccessVisual && (
        <div className="confetti-layer" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, idx) => (
            <span
              key={`${wordIndex}-${idx}`}
              className="confetti-dot"
              style={{
                left: `${5 + ((idx * 19) % 90)}%`,
                backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                animationDelay: `${(idx % 6) * 0.08}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Barra superior com voltar, estrelas e nível */}
      <header className="game-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={onExit}
          aria-label="Voltar ao início"
        >
          <ArrowLeft size={22} />
        </button>

        <div
          className="stars-bar"
          aria-label={`Progresso: ${completedCount} de ${roundWords.length} palavras`}
        >
          {roundWords.map((item, idx) => {
            const done = idx < completedCount;
            return (
              <span
                key={`${item.id}-${idx}`}
                className={`star-item ${done ? 'star-item--done' : 'star-item--pending'}`}
                aria-hidden="true"
              >
                ⭐
              </span>
            );
          })}
        </div>

        <div className="level-chip">NÍVEL {level}</div>
      </header>

      {/* Figura principal tocável */}
      <section className="figure-zone">
        <button
          type="button"
          className={`figure-card ${speakingFigure ? 'figure-card--speaking' : ''} ${
            isSuccessVisual ? 'figure-card--success' : ''
          }`}
          style={{ backgroundColor: currentWord.cardColor }}
          onClick={handleSpeakFigure}
          aria-label="Ouvir o nome da figura"
        >
          {currentWord.imageType === 'photo' ? (
            <img
              src={currentWord.imageValue}
              alt=""
              className="figure-photo"
              draggable={false}
            />
          ) : (
            <span className="figure-emoji" role="img" aria-hidden="true">
              {currentWord.imageValue}
            </span>
          )}
          <span className="figure-speaker-badge" aria-hidden="true">
            <Volume2 size={20} />
          </span>
        </button>

        <div className="word-banner" aria-live="polite">
          {phase === 'error' && errorAssembled && (
            <button
              type="button"
              className="feedback-pill feedback-pill--error"
              onClick={handleRepeatError}
            >
              <Volume2 size={17} />
              <span>LEU: {errorAssembled}</span>
            </button>
          )}
          {isSuccessVisual && (
            <div className="feedback-pill feedback-pill--success">
              <Sparkles size={18} />
              <span>{currentWord.word}!</span>
            </div>
          )}
          {!isSuccessVisual && phase !== 'error' && (
            <span className="feedback-pill feedback-pill--hint">
              TOQUE NA FIGURA PARA OUVIR
            </span>
          )}
        </div>
      </section>

      {/* Espaços de montagem das sílabas */}
      <section className="slots-zone" aria-label="Palavra em montagem">
        <div className={`slots-row ${highlightWholeWord ? 'slots-row--joined' : ''}`}>
          {slots.map((placed, idx) => {
            const isActiveRead = highlightIndex === idx;
            const slotClasses = ['syllable-slot'];
            if (placed) slotClasses.push('syllable-slot--filled');
            if (phase === 'error' && placed) slotClasses.push('syllable-slot--error');
            if (isActiveRead) slotClasses.push('syllable-slot--active-read');
            if (highlightWholeWord) slotClasses.push('syllable-slot--whole-word');

            return (
              <button
                key={idx}
                type="button"
                className={slotClasses.join(' ')}
                onClick={() => handleSlotTap(idx)}
                disabled={!placed || isSuccessVisual}
                aria-label={
                  placed
                    ? `Sílaba ${placed.text} na posição ${idx + 1}. Toque para remover.`
                    : `Espaço ${idx + 1} vazio`
                }
              >
                {placed ? placed.text : <span className="slot-placeholder">{idx + 1}</span>}
              </button>
            );
          })}
        </div>

        <div className="slot-actions">
          {!isSuccessVisual && hasAnyPlaced && (
            <button
              type="button"
              className={`action-chip-btn ${phase === 'error' ? 'action-chip-btn--amber' : ''}`}
              onClick={handleClearSlots}
            >
              <RotateCcw size={16} />
              <span>LIMPAR</span>
            </button>
          )}
        </div>
      </section>

      {/* Bandeja de sílabas disponíveis OU botão PRÓXIMA após acerto */}
      <section className="tray-zone" aria-label="Sílabas disponíveis">
        {isSuccessVisual ? (
          <button
            type="button"
            className="next-word-btn"
            onClick={handleNextWord}
            disabled={phase === 'celebrating'}
          >
            <span>
              {wordIndex + 1 >= roundWords.length ? 'CONCLUIR' : 'PRÓXIMA'}
            </span>
            <ArrowRight size={24} />
          </button>
        ) : (
          <div className="tiles-grid">
            {tiles.map((tile) => {
              const isUsed = placedIds.has(tile.tileId);
              return (
                <button
                  key={tile.tileId}
                  type="button"
                  className={`syllable-tile ${isUsed ? 'syllable-tile--used' : ''}`}
                  onClick={() => handleTileTap(tile)}
                  disabled={isUsed || phase === 'evaluating'}
                  aria-label={`Sílaba ${tile.text}`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
