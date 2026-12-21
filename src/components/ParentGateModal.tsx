import { Delete, Lock, X } from 'lucide-react';
import { useState } from 'react';
import { generateMathChallenge } from '../engine/mathGate';

interface ParentGateModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export function ParentGateModal({ onSuccess, onClose }: ParentGateModalProps) {
  const [challenge, setChallenge] = useState(() => generateMathChallenge());
  const [typed, setTyped] = useState('');
  const [hasError, setHasError] = useState(false);

  const handleDigit = (digit: string) => {
    setHasError(false);
    if (typed.length >= 2) return;
    setTyped((prev) => prev + digit);
  };

  const handleBackspace = () => {
    setHasError(false);
    setTyped((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (Number(typed) === challenge.answer) {
      onSuccess();
      return;
    }
    setHasError(true);
    setTyped('');
    setChallenge(generateMathChallenge());
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={20} color="#2563eb" />
            <h2 id="gate-title" className="modal-title">
              Área dos Pais
            </h2>
          </div>
          <button
            type="button"
            className="small-icon-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <p className="form-help" style={{ marginTop: 0, marginBottom: 14 }}>
          Resolva a continha abaixo para entrar nas configurações e gerenciar palavras.
        </p>

        <div className="math-prompt-box">
          <div className="math-expression">{challenge.prompt}</div>
          <div
            className={`math-answer-display ${hasError ? 'math-answer-display--error' : ''}`}
            aria-live="polite"
          >
            {typed || (hasError ? 'Tente outra conta' : '—')}
          </div>
        </div>

        <div className="keypad-grid">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              className="keypad-btn"
              onClick={() => handleDigit(digit)}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            className="keypad-btn"
            onClick={handleBackspace}
            aria-label="Apagar"
          >
            <Delete size={20} />
          </button>
          <button type="button" className="keypad-btn" onClick={() => handleDigit('0')}>
            0
          </button>
          <button
            type="button"
            className="keypad-btn keypad-btn--confirm"
            onClick={handleSubmit}
            disabled={!typed}
          >
            Entrar
          </button>
        </div>
      </div>
    </div>
  );
}
