import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultWords, DEFAULT_SETTINGS } from '../data/defaultWords';
import * as speechService from '../services/speechService';
import { GameScreen } from './GameScreen';

vi.mock('../services/soundEffectsService', () => ({
  playPop: vi.fn(),
  playRemove: vi.fn(),
  playGentleRetry: vi.fn(),
  playSuccess: vi.fn(),
}));

describe('GameScreen — leitura completa da última sílaba', () => {
  const bola = createDefaultWords().find((w) => w.word === 'BOLA')!;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(speechService, 'unlockSpeech').mockImplementation(() => {});
    vi.spyOn(speechService, 'stopSpeech').mockImplementation(() => {});
    vi.spyOn(speechService, 'speakWord').mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('aguarda a fala da última sílaba terminar antes de iniciar a celebração de acerto', async () => {
    let resolveLastSyllable!: () => void;
    const speakSyllableSpy = vi
      .spyOn(speechService, 'speakSyllableTile')
      .mockImplementationOnce(() => Promise.resolve())
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            resolveLastSyllable = resolve;
          }),
      );

    const celebrationSpy = vi
      .spyOn(speechService, 'speakCelebrationSequence')
      .mockResolvedValue();

    render(
      <GameScreen
        level={1}
        words={[bola]}
        settings={{ ...DEFAULT_SETTINGS, roundSize: 1, autoSpeakWord: false }}
        onExit={vi.fn()}
        onCompleteRound={vi.fn()}
      />,
    );

    // Toca em BO e depois em LA (última sílaba)
    fireEvent.click(screen.getByRole('button', { name: 'Sílaba BO' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sílaba LA' }));

    expect(speakSyllableSpy).toHaveBeenCalledTimes(2);

    // Mesmo passando 1000ms, a celebração NÃO pode começar enquanto a última sílaba não terminar
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(celebrationSpy).not.toHaveBeenCalled();

    // Agora a última sílaba conclui sua fala
    await act(async () => {
      resolveLastSyllable();
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(celebrationSpy).toHaveBeenCalledTimes(1);
  });

  it('aguarda a fala da última sílaba terminar antes de ler o erro ("labo")', async () => {
    let resolveLastSyllable!: () => void;
    vi.spyOn(speechService, 'speakSyllableTile')
      .mockImplementationOnce(() => Promise.resolve())
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            resolveLastSyllable = resolve;
          }),
      );

    const speakTextSpy = vi.spyOn(speechService, 'speakText').mockResolvedValue();

    render(
      <GameScreen
        level={1}
        words={[bola]}
        settings={{ ...DEFAULT_SETTINGS, roundSize: 1, autoSpeakWord: false }}
        onExit={vi.fn()}
        onCompleteRound={vi.fn()}
      />,
    );

    // Monta invertido: LA + BO
    fireEvent.click(screen.getByRole('button', { name: 'Sílaba LA' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sílaba BO' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });
    expect(speakTextSpy).not.toHaveBeenCalled();

    await act(async () => {
      resolveLastSyllable();
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(speakTextSpy).toHaveBeenCalledWith(
      'labo',
      expect.anything(),
      expect.objectContaining({ cancelPrevious: true }),
    );
  });

  it('cancela a avaliação pendente se a criança limpar enquanto a última sílaba ainda fala', async () => {
    let resolveLastSyllable!: () => void;
    vi.spyOn(speechService, 'speakSyllableTile')
      .mockImplementationOnce(() => Promise.resolve())
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            resolveLastSyllable = resolve;
          }),
      );

    const celebrationSpy = vi
      .spyOn(speechService, 'speakCelebrationSequence')
      .mockResolvedValue();

    render(
      <GameScreen
        level={1}
        words={[bola]}
        settings={{ ...DEFAULT_SETTINGS, roundSize: 1, autoSpeakWord: false }}
        onExit={vi.fn()}
        onCompleteRound={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sílaba BO' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sílaba LA' }));

    // Criança toca em LIMPAR antes de terminar a última sílaba
    fireEvent.click(screen.getByRole('button', { name: 'LIMPAR' }));

    await act(async () => {
      resolveLastSyllable();
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(celebrationSpy).not.toHaveBeenCalled();
  });
});
