import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface WelcomeSetupScreenProps {
  onConfirm: (childName: string) => void;
}

export function WelcomeSetupScreen({ onConfirm }: WelcomeSetupScreenProps) {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onConfirm(trimmed);
  };

  return (
    <main className="welcome-screen">
      <div className="welcome-brand">
        <div className="brand-pill" aria-label="Alfabetiza">
          <span className="brand-dot" aria-hidden="true">
            A
          </span>
          <span>Alfabetiza</span>
        </div>
      </div>

      <section className="welcome-card" aria-labelledby="welcome-title">
        <h1 id="welcome-title" className="welcome-title">
          Bem-vindo ao Alfabetiza!
        </h1>
        <p className="welcome-subtitle">
          Informe o nome da criança para personalizar o aplicativo desde o começo.
        </p>

        <form className="welcome-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="welcome-child-name" className="form-label">
              Nome da criança
            </label>
            <input
              ref={inputRef}
              id="welcome-child-name"
              name="childName"
              type="text"
              className="text-input welcome-input"
              placeholder="Ex.: Sofia"
              value={name}
              maxLength={24}
              autoFocus
              autoComplete="given-name"
              autoCapitalize="words"
              enterKeyHint="done"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="primary-btn welcome-submit-btn"
            disabled={!canSubmit}
          >
            <span>Começar</span>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </form>

        <p className="welcome-footnote">
          Você poderá alterar o nome depois na Área dos Pais.
        </p>
      </section>
    </main>
  );
}
