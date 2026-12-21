import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { speakWord, unlockSpeech } from '../../services/speechService';
import type { AppSettings, WordItem } from '../../types/models';
import { WordEditorModal } from './WordEditorModal';

interface WordListProps {
  words: WordItem[];
  settings: AppSettings;
  onAddWord: (word: WordItem) => Promise<void>;
  onUpdateWord: (word: WordItem) => Promise<void>;
  onDeleteWord: (id: string) => Promise<void>;
  onToggleEnabled: (id: string) => Promise<void>;
}

type FilterOption = 'all' | '2' | '3' | 'disabled';

export function WordList({
  words,
  settings,
  onAddWord,
  onUpdateWord,
  onDeleteWord,
  onToggleEnabled,
}: WordListProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<WordItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('pt-BR');
    return words.filter((w) => {
      if (filter === '2' && w.syllables.length !== 2) return false;
      if (filter === '3' && w.syllables.length !== 3) return false;
      if (filter === 'disabled' && w.enabled) return false;
      if (q && !w.word.toLocaleLowerCase('pt-BR').includes(q)) return false;
      return true;
    });
  }, [words, query, filter]);

  const count2 = words.filter((w) => w.enabled && w.syllables.length === 2).length;
  const count3 = words.filter((w) => w.enabled && w.syllables.length === 3).length;

  const openCreate = () => {
    setEditingWord(null);
    setEditorOpen(true);
  };

  const openEdit = (word: WordItem) => {
    setEditingWord(word);
    setEditorOpen(true);
  };

  const handleSave = async (item: WordItem) => {
    if (editingWord) {
      await onUpdateWord(item);
    } else {
      await onAddWord(item);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    await onDeleteWord(id);
    setConfirmDeleteId(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="panel-card words-toolbar">
        <div className="words-toolbar-row">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <input
              type="search"
              className="text-input"
              style={{ paddingLeft: 36 }}
              placeholder="Buscar palavra..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="button" className="primary-btn" onClick={openCreate}>
            <Plus size={18} />
            <span>Nova</span>
          </button>
        </div>

        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${filter === 'all' ? 'filter-pill--active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todas ({words.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === '2' ? 'filter-pill--active' : ''}`}
            onClick={() => setFilter('2')}
          >
            2 sílabas ({count2} ativas)
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === '3' ? 'filter-pill--active' : ''}`}
            onClick={() => setFilter('3')}
          >
            3 sílabas ({count3} ativas)
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'disabled' ? 'filter-pill--active' : ''}`}
            onClick={() => setFilter('disabled')}
          >
            Pausadas ({words.filter((w) => !w.enabled).length})
          </button>
        </div>
      </div>

      <div className="word-row-list">
        {filteredWords.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', color: '#64748b' }}>
            Nenhuma palavra encontrada neste filtro.
          </div>
        ) : (
          filteredWords.map((item) => (
            <div
              key={item.id}
              className={`word-row ${item.enabled ? '' : 'word-row--disabled'}`}
            >
              <div className="word-thumb" style={{ backgroundColor: item.cardColor }}>
                {item.imageType === 'photo' ? (
                  <img src={item.imageValue} alt={item.word} />
                ) : (
                  <span>{item.imageValue}</span>
                )}
              </div>

              <div className="word-meta">
                <div className="word-meta-title">{item.word}</div>
                <div className="word-meta-sub">
                  <span>{item.syllables.join(' · ')}</span>
                  {item.syllablePronunciations?.some(Boolean) && (
                    <span className="mini-tag">voz ajustada</span>
                  )}
                  {item.intruderSyllable && (
                    <span className="mini-tag">intrusa: {item.intruderSyllable}</span>
                  )}
                </div>
              </div>

              <div className="word-row-actions">
                <button
                  type="button"
                  className="small-icon-btn"
                  title="Ouvir palavra"
                  aria-label={`Ouvir ${item.word}`}
                  onClick={() => {
                    unlockSpeech();
                    void speakWord(item, settings);
                  }}
                >
                  <Volume2 size={16} />
                </button>
                <button
                  type="button"
                  className="small-icon-btn"
                  title={item.enabled ? 'Pausar palavra' : 'Ativar palavra'}
                  aria-label={item.enabled ? `Pausar ${item.word}` : `Ativar ${item.word}`}
                  onClick={() => void onToggleEnabled(item.id)}
                >
                  {item.enabled ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button
                  type="button"
                  className="small-icon-btn"
                  title="Editar palavra"
                  aria-label={`Editar ${item.word}`}
                  onClick={() => openEdit(item)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="small-icon-btn small-icon-btn--danger"
                  title={
                    confirmDeleteId === item.id
                      ? 'Toque novamente para confirmar exclusão'
                      : 'Excluir palavra'
                  }
                  aria-label={`Excluir ${item.word}`}
                  onClick={() => void handleDelete(item.id)}
                >
                  {confirmDeleteId === item.id ? (
                    <span style={{ fontSize: '0.68rem', fontWeight: 800 }}>OK?</span>
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editorOpen && (
        <WordEditorModal
          initialWord={editingWord}
          settings={settings}
          onSave={handleSave}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  );
}
