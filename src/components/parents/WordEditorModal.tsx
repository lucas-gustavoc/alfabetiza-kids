import {
  Camera,
  ChevronDown,
  ChevronUp,
  Smile,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CARD_PALETTE } from '../../data/defaultWords';
import {
  formatSyllablesInput,
  normalizeUpper,
  parseSyllablesInput,
  suggestSyllables,
} from '../../engine/syllableHelper';
import { compressImageFile } from '../../services/imageService';
import {
  getSyllableSpokenText,
  speakText,
  unlockSpeech,
} from '../../services/speechService';
import type { AppSettings, ImageType, WordItem } from '../../types/models';

interface WordEditorModalProps {
  initialWord?: WordItem | null;
  settings: AppSettings;
  onSave: (word: WordItem) => Promise<void>;
  onClose: () => void;
}

const QUICK_EMOJIS = [
  '⚽', '🦆', '🐱', '🐄', '🐸', '🎲', '🐺', '🍰', '🏠', '🛏️',
  '🥾', '🥤', '🕯️', '🧤', '🍌', '🍅', '🥔', '🐵', '🐴', '👟',
  '🪟', '🐪', '🦉', '🐊', '🥒', '🍿', '🍳', '🦒', '🚗', '🚀',
  '🚲', '🎈', '🐶', '🦋', '🍓', '🧀', '📚', '✏️', '🎸', '⭐',
];

export function WordEditorModal({
  initialWord,
  settings,
  onSave,
  onClose,
}: WordEditorModalProps) {
  const isEditing = Boolean(initialWord);

  const [wordText, setWordText] = useState(initialWord?.word ?? '');
  const [syllablesText, setSyllablesText] = useState(
    initialWord ? formatSyllablesInput(initialWord.syllables) : '',
  );
  const [syllablesTouched, setSyllablesTouched] = useState(isEditing);
  const [imageType, setImageType] = useState<ImageType>(initialWord?.imageType ?? 'emoji');
  const [emojiValue, setEmojiValue] = useState(
    initialWord?.imageType === 'emoji' ? initialWord.imageValue : '⭐',
  );
  const [photoDataUrl, setPhotoDataUrl] = useState(
    initialWord?.imageType === 'photo' ? initialWord.imageValue : '',
  );
  const [cardColor, setCardColor] = useState(initialWord?.cardColor ?? CARD_PALETTE[0]);

  const [intruderSyllable, setIntruderSyllable] = useState(
    initialWord?.intruderSyllable ?? '',
  );
  const [intruderPronunciation, setIntruderPronunciation] = useState(
    initialWord?.intruderPronunciation ?? '',
  );

  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(
      initialWord?.wordPronunciation ||
        initialWord?.syllablePronunciations?.some(Boolean) ||
        initialWord?.intruderPronunciation,
    ),
  );
  const [wordPronunciation, setWordPronunciation] = useState(
    initialWord?.wordPronunciation ?? '',
  );
  const [syllablePronunciations, setSyllablePronunciations] = useState<string[]>(
    initialWord?.syllablePronunciations ?? [],
  );

  const [compressing, setCompressing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const parsedSyllables = parseSyllablesInput(syllablesText);

  const handleWordChange = (value: string) => {
    const upper = value.toLocaleUpperCase('pt-BR');
    setWordText(upper);
    setErrorMsg('');
    if (!syllablesTouched) {
      const suggested = suggestSyllables(upper);
      setSyllablesText(formatSyllablesInput(suggested));
    }
  };

  const handleSyllablesChange = (value: string) => {
    setSyllablesTouched(true);
    setSyllablesText(value.toLocaleUpperCase('pt-BR'));
    setErrorMsg('');
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
      setImageType('photo');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao processar a foto.');
    } finally {
      setCompressing(false);
      event.target.value = '';
    }
  };

  const handlePronunciationChange = (idx: number, val: string) => {
    setSyllablePronunciations((prev) => {
      const next = [...prev];
      while (next.length <= idx) next.push('');
      next[idx] = val;
      return next;
    });
  };

  const handleTestVoice = (text: string) => {
    unlockSpeech();
    void speakText(text, settings, { cancelPrevious: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanWord = normalizeUpper(wordText);
    const syllables = parseSyllablesInput(syllablesText);

    if (!cleanWord) {
      setErrorMsg('Digite o nome da palavra.');
      return;
    }
    if (syllables.length < 2 || syllables.length > 5) {
      setErrorMsg('Informe entre 2 e 5 sílabas separadas por hífen (ex: BO-LA).');
      return;
    }
    if (imageType === 'photo' && !photoDataUrl) {
      setErrorMsg('Escolha uma foto da galeria ou mude para Emoji.');
      return;
    }

    const alignedPronunciations = syllables.map((_, idx) =>
      (syllablePronunciations[idx] ?? '').trim(),
    );
    const hasAnySyllablePron = alignedPronunciations.some(Boolean);
    const cleanIntruder = normalizeUpper(intruderSyllable).replace(/[^A-ZÁÉÍÓÚÂÊÔÃÕÇ]/gi, '');

    const item: WordItem = {
      id: initialWord?.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      word: cleanWord,
      syllables,
      syllablePronunciations: hasAnySyllablePron ? alignedPronunciations : undefined,
      wordPronunciation: wordPronunciation.trim() || undefined,
      intruderSyllable: cleanIntruder || undefined,
      intruderPronunciation: intruderPronunciation.trim() || undefined,
      imageType,
      imageValue: imageType === 'photo' ? photoDataUrl : emojiValue.trim() || '⭐',
      cardColor,
      enabled: initialWord?.enabled ?? true,
      isDefault: initialWord?.isDefault ?? false,
      createdAt: initialWord?.createdAt ?? Date.now(),
    };

    await onSave(item);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="editor-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="editor-title" className="modal-title">
            {isEditing ? 'Editar palavra' : 'Nova palavra'}
          </h2>
          <button
            type="button"
            className="small-icon-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)}>
          {errorMsg && (
            <div className="alert-banner alert-banner--error" style={{ marginBottom: 12 }}>
              {errorMsg}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="word-input" className="form-label">
              Palavra
            </label>
            <input
              id="word-input"
              type="text"
              className="text-input text-input--upper"
              placeholder="EX: BOLA"
              value={wordText}
              onChange={(e) => handleWordChange(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="form-field">
            <label htmlFor="syllables-input" className="form-label">
              Sílabas (separadas por hífen)
            </label>
            <input
              id="syllables-input"
              type="text"
              className="text-input text-input--upper"
              placeholder="EX: BO-LA ou MA-CA-CO"
              value={syllablesText}
              onChange={(e) => handleSyllablesChange(e.target.value)}
              autoComplete="off"
            />
            <span className="form-help">
              2 sílabas aparecem nos Níveis 1 e 3; 3 sílabas aparecem nos Níveis 2 e 3.
            </span>
          </div>

          {/* Imagem: Emoji ou Foto */}
          <div className="form-field">
            <span className="form-label">Figura</span>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <button
                type="button"
                className={imageType === 'emoji' ? 'primary-btn' : 'secondary-btn'}
                style={{ flex: 1, padding: '9px 12px' }}
                onClick={() => setImageType('emoji')}
              >
                <Smile size={16} /> Emoji
              </button>
              <button
                type="button"
                className={imageType === 'photo' ? 'primary-btn' : 'secondary-btn'}
                style={{ flex: 1, padding: '9px 12px' }}
                onClick={() => setImageType('photo')}
              >
                <Camera size={16} /> Foto
              </button>
            </div>

            {imageType === 'emoji' ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    className="word-thumb"
                    style={{ backgroundColor: cardColor, width: 60, height: 60, fontSize: '2.3rem' }}
                  >
                    {emojiValue || '⭐'}
                  </div>
                  <input
                    type="text"
                    className="text-input"
                    value={emojiValue}
                    onChange={(e) => setEmojiValue(e.target.value)}
                    placeholder="Toque para escolher no teclado de emojis"
                    aria-label="Emoji da palavra"
                  />
                </div>
                <div className="emoji-quick-grid">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className="emoji-quick-btn"
                      onClick={() => setEmojiValue(em)}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  className="word-thumb"
                  style={{ backgroundColor: cardColor, width: 72, height: 72 }}
                >
                  {photoDataUrl ? <img src={photoDataUrl} alt="Prévia" /> : <Camera size={24} />}
                </div>
                <div style={{ flex: 1 }}>
                  <label className="secondary-btn" style={{ width: '100%', cursor: 'pointer' }}>
                    <Camera size={16} />
                    <span>{compressing ? 'Comprimindo...' : 'Escolher foto da galeria'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePhotoUpload(e)}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <div className="form-help" style={{ marginTop: 6 }}>
                    A foto é recortada e comprimida automaticamente para ocupar pouco espaço.
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-field">
            <span className="form-label">Cor do cartão</span>
            <div className="color-swatches">
              {CARD_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch ${cardColor === color ? 'color-swatch--active' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setCardColor(color)}
                  aria-label={`Cor ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="intruder-input" className="form-label">
              Sílaba intrusa no Nível 3 (opcional)
            </label>
            <input
              id="intruder-input"
              type="text"
              className="text-input text-input--upper"
              placeholder="Deixe vazio para sortear automaticamente"
              value={intruderSyllable}
              onChange={(e) => setIntruderSyllable(e.target.value.toLocaleUpperCase('pt-BR'))}
              maxLength={4}
            />
          </div>

          {/* Ajuste fino de pronúncia (seção avançada retrátil) */}
          <div className="pronunciation-box">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: 700,
                fontSize: '0.88rem',
                color: '#1e293b',
              }}
            >
              <span>Ajuste fino de pronúncia (avançado)</span>
              {showAdvanced ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showAdvanced && (
              <div style={{ marginTop: 10 }}>
                <p className="form-help" style={{ marginTop: 0 }}>
                  Se uma sílaba soar estranha no sintetizador (ex: <strong>BO</strong> lido como
                  &quot;bô&quot; em vez de &quot;bó&quot;), escreva abaixo como ela deve ser falada.
                </p>

                {/* Palavra inteira */}
                <div className="pronunciation-row">
                  <span className="pronunciation-badge" style={{ minWidth: 74 }}>
                    PALAVRA
                  </span>
                  <input
                    type="text"
                    className="text-input"
                    placeholder={wordText ? wordText.toLocaleLowerCase('pt-BR') : 'ex: bola'}
                    value={wordPronunciation}
                    onChange={(e) => setWordPronunciation(e.target.value)}
                  />
                  <button
                    type="button"
                    className="small-icon-btn"
                    title="Testar voz da palavra"
                    aria-label="Testar voz da palavra"
                    onClick={() =>
                      handleTestVoice(wordPronunciation.trim() || wordText.toLocaleLowerCase('pt-BR'))
                    }
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                {/* Cada sílaba */}
                {parsedSyllables.map((syl, idx) => {
                  const customVal = syllablePronunciations[idx] ?? '';
                  return (
                    <div key={`${syl}-${idx}`} className="pronunciation-row">
                      <span className="pronunciation-badge">{syl}</span>
                      <input
                        type="text"
                        className="text-input"
                        placeholder={`Padrão: ${getSyllableSpokenText(syl)}`}
                        value={customVal}
                        onChange={(e) => handlePronunciationChange(idx, e.target.value)}
                      />
                      <button
                        type="button"
                        className="small-icon-btn"
                        title={`Testar sílaba ${syl}`}
                        aria-label={`Testar sílaba ${syl}`}
                        onClick={() => handleTestVoice(getSyllableSpokenText(syl, customVal))}
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>
                  );
                })}

                {intruderSyllable.trim() && (
                  <div className="pronunciation-row">
                    <span className="pronunciation-badge" style={{ background: '#ffedd5' }}>
                      {normalizeUpper(intruderSyllable)}
                    </span>
                    <input
                      type="text"
                      className="text-input"
                      placeholder="Pronúncia da intrusa (opcional)"
                      value={intruderPronunciation}
                      onChange={(e) => setIntruderPronunciation(e.target.value)}
                    />
                    <button
                      type="button"
                      className="small-icon-btn"
                      title="Testar sílaba intrusa"
                      aria-label="Testar sílaba intrusa"
                      onClick={() =>
                        handleTestVoice(
                          getSyllableSpokenText(intruderSyllable, intruderPronunciation),
                        )
                      }
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="secondary-btn" style={{ flex: 1 }} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="primary-btn" style={{ flex: 1 }}>
              Salvar palavra
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
