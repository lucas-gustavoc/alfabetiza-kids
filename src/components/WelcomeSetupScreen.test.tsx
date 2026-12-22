import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WelcomeSetupScreen } from './WelcomeSetupScreen';

describe('WelcomeSetupScreen', () => {
  it('inicia com o campo focado, botão Começar desabilitado e nota sobre a Área dos Pais', () => {
    render(<WelcomeSetupScreen onConfirm={vi.fn()} />);

    const input = screen.getByLabelText('Nome da criança');
    const button = screen.getByRole('button', { name: /Começar/i });

    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('maxLength', '24');
    expect(button).toBeDisabled();
    expect(
      screen.getByText(/Você poderá alterar o nome depois na Área dos Pais/i),
    ).toBeInTheDocument();
  });

  it('mantém o botão desabilitado quando apenas espaços são digitados', () => {
    const onConfirm = vi.fn();
    render(<WelcomeSetupScreen onConfirm={onConfirm} />);

    const input = screen.getByLabelText('Nome da criança');
    const button = screen.getByRole('button', { name: /Começar/i });

    fireEvent.change(input, { target: { value: '    ' } });
    expect(button).toBeDisabled();

    fireEvent.submit(input.closest('form')!);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('habilita o botão e envia o nome sem espaços extras ao confirmar', () => {
    const onConfirm = vi.fn();
    render(<WelcomeSetupScreen onConfirm={onConfirm} />);

    const input = screen.getByLabelText('Nome da criança');
    const button = screen.getByRole('button', { name: /Começar/i });

    fireEvent.change(input, { target: { value: '  Sofia  ' } });
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith('Sofia');
  });
});
