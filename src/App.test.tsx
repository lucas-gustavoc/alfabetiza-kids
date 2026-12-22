import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { DEFAULT_SETTINGS } from './data/defaultWords';
import * as speechService from './services/speechService';

describe('App — fluxo de configuração inicial', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.title = 'Alfabetiza';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exibe a tela de boas-vindas no primeiro acesso e personaliza o app silenciosamente ao confirmar', async () => {
    const speakTextSpy = vi.spyOn(speechService, 'speakText').mockResolvedValue();

    const { unmount } = render(<App />);

    const input = await screen.findByLabelText('Nome da criança');
    expect(document.title).toBe('Alfabetiza');
    expect(screen.queryByText(/ESCOLHA UM NÍVEL PARA BRINCAR/i)).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'Sofia' } });
    fireEvent.click(screen.getByRole('button', { name: /Começar/i }));

    expect(await screen.findByText('OLÁ, SOFIA!')).toBeInTheDocument();
    expect(screen.getByText('ALFABETIZA SOFIA')).toBeInTheDocument();
    expect(document.title).toBe('Alfabetiza Sofia');
    expect(speakTextSpy).not.toHaveBeenCalled();

    // Ao recarregar, vai direto para a tela inicial já personalizada
    unmount();
    render(<App />);

    expect(await screen.findByText('OLÁ, SOFIA!')).toBeInTheDocument();
    expect(screen.queryByLabelText('Nome da criança')).not.toBeInTheDocument();
  });

  it('pula a configuração inicial para usuários que já possuem nome salvo no aparelho', async () => {
    window.localStorage.setItem(
      'alfabetiza_israel_settings_v1',
      JSON.stringify({ ...DEFAULT_SETTINGS, childName: 'ISRAEL' }),
    );

    render(<App />);

    expect(await screen.findByText('OLÁ, ISRAEL!')).toBeInTheDocument();
    expect(screen.getByText('ALFABETIZA ISRAEL')).toBeInTheDocument();
    expect(screen.queryByLabelText('Nome da criança')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toBe('Alfabetiza Israel');
    });
  });
});
