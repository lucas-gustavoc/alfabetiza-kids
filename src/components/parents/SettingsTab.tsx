import { Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { normalizeUpper } from '../../engine/syllableHelper';
import {
  getAvailablePtVoices,
  speakText,
  unlockSpeech,
} from '../../services/speechService';
import type { AppSettings } from '../../types/models';

interface SettingsTabProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

const ROUND_OPTIONS = [3, 5, 8, 10];

export function SettingsTab({ settings, onUpdateSettings }: SettingsTabProps) {
  const [nameDraft, setNameDraft] = useState(settings.childName);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailablePtVoices());

  useEffect(() => {
    setNameDraft(settings.childName);
  }, [settings.childName]);

  useEffect(() => {
    const refreshVoices = () => setVoices(getAvailablePtVoices());
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
      };
    }
  }, []);

  const handleNameBlur = () => {
    const clean = normalizeUpper(nameDraft);
    if (clean && clean !== settings.childName) {
      void onUpdateSettings({ childName: clean.slice(0, 24) });
    } else if (!clean) {
      setNameDraft(settings.childName);
    }
  };

  const handleTestVoice = () => {
    unlockSpeech();
    void speakText(`Olá, ${settings.childName}! Vamos montar a palavra bola!`, settings, {
      cancelPrevious: true,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="panel-card">
        <div className="form-field">
          <label htmlFor="child-name-input" className="form-label">
            Nome da criança
          </label>
          <input
            id="child-name-input"
            type="text"
            className="text-input text-input--upper"
            value={nameDraft}
            maxLength={24}
            onChange={(e) => setNameDraft(e.target.value.toLocaleUpperCase('pt-BR'))}
            onBlur={handleNameBlur}
          />
          <span className="form-help">
            Exibido na tela inicial e na comemoração ao fim da rodada.
          </span>
        </div>

        <div className="form-field" style={{ marginBottom: 0 }}>
          <span className="form-label">Palavras por rodada</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {ROUND_OPTIONS.map((size) => (
              <button
                key={size}
                type="button"
                className={settings.roundSize === size ? 'primary-btn' : 'secondary-btn'}
                style={{ padding: '10px 8px' }}
                onClick={() => void onUpdateSettings({ roundSize: size })}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="form-field">
          <label htmlFor="voice-select" className="form-label">
            Voz em português (Web Speech API)
          </label>
          <select
            id="voice-select"
            className="select-input"
            value={settings.voiceURI ?? ''}
            onChange={(e) =>
              void onUpdateSettings({ voiceURI: e.target.value || null })
            }
          >
            <option value="">Automática (melhor voz pt-BR do aparelho)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="rate-range" className="form-label">
              Velocidade da fala
            </label>
            <strong style={{ fontSize: '0.88rem', color: '#2563eb' }}>
              {settings.speechRate.toFixed(2)}x
            </strong>
          </div>
          <input
            id="rate-range"
            type="range"
            min="0.6"
            max="1.1"
            step="0.05"
            value={settings.speechRate}
            onChange={(e) => void onUpdateSettings({ speechRate: Number(e.target.value) })}
            style={{ width: '100%', accentColor: '#2563eb' }}
          />
          <span className="form-help">
            Recomendado entre 0.75x e 0.90x para facilitar a percepção dos sons das sílabas.
          </span>
        </div>

        <button
          type="button"
          className="secondary-btn"
          style={{ width: '100%' }}
          onClick={handleTestVoice}
        >
          <Volume2 size={18} />
          <span>Testar voz agora</span>
        </button>
      </div>

      <div className="panel-card">
        <div className="toggle-row">
          <div>
            <div className="form-label">Falar figura automaticamente</div>
            <div className="form-help">
              Pronuncia o nome da palavra assim que a figura aparece na tela.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoSpeakWord}
            className={`switch-btn ${settings.autoSpeakWord ? 'switch-btn--on' : ''}`}
            onClick={() => void onUpdateSettings({ autoSpeakWord: !settings.autoSpeakWord })}
          >
            <span className="switch-knob" />
          </button>
        </div>

        <div className="toggle-row">
          <div>
            <div className="form-label">Efeitos sonoros suaves</div>
            <div className="form-help">
              Sons leves ao encaixar sílabas e música curta ao acertar.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEffects}
            className={`switch-btn ${settings.soundEffects ? 'switch-btn--on' : ''}`}
            onClick={() => void onUpdateSettings({ soundEffects: !settings.soundEffects })}
          >
            <span className="switch-knob" />
          </button>
        </div>
      </div>
    </div>
  );
}
