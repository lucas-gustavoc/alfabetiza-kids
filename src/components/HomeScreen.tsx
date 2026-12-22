import { Download, Settings, Share, X } from 'lucide-react';
import { getEligibleWords } from '../engine/gameEngine';
import { formatDisplayName } from '../engine/syllableHelper';
import type { PwaInstallState } from '../hooks/usePwaInstall';
import { unlockSpeech } from '../services/speechService';
import type { AppSettings, DifficultyLevel, WordItem } from '../types/models';

interface HomeScreenProps {
  settings: AppSettings;
  words: WordItem[];
  pwa: PwaInstallState;
  onSelectLevel: (level: DifficultyLevel) => void;
  onOpenParents: () => void;
}

export function HomeScreen({
  settings,
  words,
  pwa,
  onSelectLevel,
  onOpenParents,
}: HomeScreenProps) {
  const countL1 = getEligibleWords(words, 1).length;
  const countL2 = getEligibleWords(words, 2).length;
  const countL3 = getEligibleWords(words, 3).length;

  const handleStart = (level: DifficultyLevel) => {
    unlockSpeech();
    onSelectLevel(level);
  };

  return (
    <main className="kid-screen">
      <header className="home-topbar">
        <div
          className="brand-pill"
          aria-label={`Alfabetiza ${formatDisplayName(settings.childName)}`}
        >
          <span className="brand-dot" aria-hidden="true">
            A
          </span>
          <span>ALFABETIZA {settings.childName}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenParents}
          aria-label="Abrir Área dos Pais"
          title="Área dos Pais"
        >
          <Settings size={22} />
        </button>
      </header>

      <section className="home-hero">
        <h1 className="home-greeting">OLÁ, {settings.childName}!</h1>
        <p className="home-subtitle">ESCOLHA UM NÍVEL PARA BRINCAR</p>
      </section>

      <section className="levels-stack" aria-label="Escolha de nível">
        <button
          type="button"
          className="level-card level-card--1"
          onClick={() => handleStart(1)}
          disabled={countL1 === 0}
        >
          <div className="level-badge" aria-hidden="true">
            1
          </div>
          <div className="level-info">
            <h2 className="level-title">NÍVEL 1</h2>
            <p className="level-desc">
              {countL1 > 0 ? '2 SÍLABAS SIMPLES' : 'SEM PALAVRAS ATIVAS'}
            </p>
            <div className="level-dots" aria-hidden="true">
              <span className="level-dot" />
              <span className="level-dot" />
            </div>
          </div>
        </button>

        <button
          type="button"
          className="level-card level-card--2"
          onClick={() => handleStart(2)}
          disabled={countL2 === 0}
        >
          <div className="level-badge" aria-hidden="true">
            2
          </div>
          <div className="level-info">
            <h2 className="level-title">NÍVEL 2</h2>
            <p className="level-desc">
              {countL2 > 0 ? '3 SÍLABAS SIMPLES' : 'SEM PALAVRAS ATIVAS'}
            </p>
            <div className="level-dots" aria-hidden="true">
              <span className="level-dot" />
              <span className="level-dot" />
              <span className="level-dot" />
            </div>
          </div>
        </button>

        <button
          type="button"
          className="level-card level-card--3"
          onClick={() => handleStart(3)}
          disabled={countL3 === 0}
        >
          <div className="level-badge" aria-hidden="true">
            3
          </div>
          <div className="level-info">
            <h2 className="level-title">NÍVEL 3</h2>
            <p className="level-desc">
              {countL3 > 0 ? 'COM 1 SÍLABA INTRUSA' : 'SEM PALAVRAS ATIVAS'}
            </p>
            <div className="level-dots" aria-hidden="true">
              <span className="level-dot" />
              <span className="level-dot" />
              <span className="level-dot level-dot--intruder" />
            </div>
          </div>
        </button>
      </section>

      {!pwa.dismissed && pwa.canPromptInstall && (
        <aside className="pwa-banner" aria-label="Instalar aplicativo">
          <div className="pwa-banner-text">
            <strong>Instalar no celular</strong> — funciona sem internet direto da tela inicial.
          </div>
          <button
            type="button"
            className="pwa-install-btn"
            onClick={() => void pwa.promptInstall()}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Download size={15} /> Instalar
            </span>
          </button>
          <button
            type="button"
            className="pwa-dismiss-btn"
            onClick={pwa.dismiss}
            aria-label="Fechar aviso"
          >
            <X size={18} />
          </button>
        </aside>
      )}

      {!pwa.dismissed && !pwa.canPromptInstall && pwa.isIosSafari && (
        <aside className="pwa-banner" aria-label="Instalar no iPhone ou iPad">
          <div className="pwa-banner-text">
            <strong>Adicionar à Tela de Início:</strong> toque em{' '}
            <Share size={13} style={{ verticalAlign: 'middle' }} /> Compartilhar e depois em{' '}
            <em>Adicionar à Tela de Início</em>.
          </div>
          <button
            type="button"
            className="pwa-dismiss-btn"
            onClick={pwa.dismiss}
            aria-label="Fechar aviso"
          >
            <X size={18} />
          </button>
        </aside>
      )}
    </main>
  );
}
