import { ArrowLeft, BookOpen, HardDrive, Sliders } from 'lucide-react';
import { useState } from 'react';
import type { AppStore } from '../../hooks/useAppStore';
import { BackupTab } from './BackupTab';
import { SettingsTab } from './SettingsTab';
import { WordList } from './WordList';

interface ParentAreaProps {
  store: AppStore;
  onExit: () => void;
}

type ParentTab = 'words' | 'settings' | 'backup';

export function ParentArea({ store, onExit }: ParentAreaProps) {
  const [activeTab, setActiveTab] = useState<ParentTab>('words');

  return (
    <main className="parents-screen">
      <header className="parents-header">
        <div className="parents-header-left">
          <button
            type="button"
            className="icon-btn"
            onClick={onExit}
            aria-label="Voltar para a tela da criança"
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <h1 className="parents-title">Área dos Pais</h1>
            <p className="parents-subtitle">Gerencie palavras, voz e backups locais</p>
          </div>
        </div>
      </header>

      <nav className="tabs-bar" aria-label="Seções da Área dos Pais">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'words' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('words')}
        >
          <BookOpen size={16} />
          <span>Palavras</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'settings' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Sliders size={16} />
          <span>Ajustes</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'backup' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('backup')}
        >
          <HardDrive size={16} />
          <span>Backup</span>
        </button>
      </nav>

      {activeTab === 'words' && (
        <WordList
          words={store.words}
          settings={store.settings}
          onAddWord={store.addWord}
          onUpdateWord={store.updateWord}
          onDeleteWord={store.deleteWord}
          onToggleEnabled={store.toggleWordEnabled}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsTab
          settings={store.settings}
          onUpdateSettings={store.updateSettings}
        />
      )}

      {activeTab === 'backup' && (
        <BackupTab
          settings={store.settings}
          words={store.words}
          onRestoreBackup={store.restoreBackup}
          onResetDefaultWords={store.resetDefaultWords}
        />
      )}
    </main>
  );
}
