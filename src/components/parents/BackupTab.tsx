import { Download, RotateCcw, Upload } from 'lucide-react';
import { useState } from 'react';
import {
  downloadBackupFile,
  parseAndValidateBackup,
} from '../../services/storageService';
import type { AppSettings, BackupPayload, WordItem } from '../../types/models';

interface BackupTabProps {
  settings: AppSettings;
  words: WordItem[];
  onRestoreBackup: (payload: BackupPayload) => Promise<void>;
  onResetDefaultWords: () => Promise<void>;
}

export function BackupTab({
  settings,
  words,
  onRestoreBackup,
  onResetDefaultWords,
}: BackupTabProps) {
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<BackupPayload | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const photoCount = words.filter((w) => w.imageType === 'photo').length;

  const handleExport = () => {
    try {
      downloadBackupFile(settings, words);
      setStatusMessage({
        type: 'success',
        text: `Backup exportado com ${words.length} palavras e configurações.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Não foi possível gerar o arquivo de backup.',
      });
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    setPendingImport(null);

    try {
      const content = await file.text();
      const validated = parseAndValidateBackup(content);
      setPendingImport(validated);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Arquivo de backup inválido.',
      });
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingImport) return;
    await onRestoreBackup(pendingImport);
    setStatusMessage({
      type: 'success',
      text: `Backup importado com sucesso (${pendingImport.words.length} palavras restauradas).`,
    });
    setPendingImport(null);
  };

  const handleResetDefaults = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    await onResetDefaultWords();
    setConfirmReset(false);
    setStatusMessage({
      type: 'success',
      text: 'Pacote inicial de 28 palavras restaurado.',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {statusMessage && (
        <div
          className={`alert-banner ${
            statusMessage.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="panel-card">
        <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>Backup em arquivo (.json)</h3>
        <p className="form-help" style={{ marginTop: 0, marginBottom: 14 }}>
          Os dados ficam salvos apenas neste aparelho ({words.length} palavras cadastradas,{' '}
          {photoCount} com foto). Exporte um backup periodicamente para não perder suas palavras ao
          trocar de celular ou limpar o navegador.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" className="primary-btn" onClick={handleExport}>
            <Download size={18} />
            <span>Exportar backup (.json)</span>
          </button>

          <label className="secondary-btn" style={{ cursor: 'pointer' }}>
            <Upload size={18} />
            <span>Importar backup (.json)</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleFileChange(e)}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {pendingImport && (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 14,
              background: '#fef3c7',
              border: '2px solid #fcd34d',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#78350f' }}>
              Confirmar importação?
            </div>
            <p className="form-help" style={{ color: '#92400e', margin: '4px 0 10px' }}>
              Arquivo válido com <strong>{pendingImport.words.length} palavras</strong> (criança:{' '}
              <strong>{pendingImport.settings.childName}</strong>). Isso substituirá a lista atual.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="secondary-btn"
                style={{ flex: 1 }}
                onClick={() => setPendingImport(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="primary-btn"
                style={{ flex: 1 }}
                onClick={() => void handleConfirmImport()}
              >
                Restaurar agora
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="panel-card">
        <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>Restaurar pacote inicial</h3>
        <p className="form-help" style={{ marginTop: 0, marginBottom: 14 }}>
          Recria as 28 palavras originais do aplicativo (14 de 2 sílabas e 14 de 3 sílabas).
          Recomendamos exportar um backup antes se você cadastrou palavras próprias.
        </p>

        <button
          type="button"
          className="danger-btn"
          style={{ width: '100%' }}
          onClick={() => void handleResetDefaults()}
        >
          <RotateCcw size={17} />
          <span>
            {confirmReset
              ? 'Toque novamente para confirmar restauração'
              : 'Restaurar 28 palavras padrão'}
          </span>
        </button>
      </div>
    </div>
  );
}
