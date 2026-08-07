import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CadastroUsuario from './CadastroUsuario';
import supabase from '../services/supabase';

jest.mock('../services/supabase', () => ({
  __esModule: true,
  default: {
    auth: {
      signUp: jest.fn(),
    },
  },
}));

describe('CadastroUsuario proteção 429', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('aplica cooldown quando Supabase responde 429 e bloqueia novo envio temporariamente', async () => {
    supabase.auth.signUp.mockResolvedValue({
      error: {
        status: 429,
        message: 'Too many requests',
      },
    });

    render(
      <MemoryRouter>
        <CadastroUsuario />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/E-mail/i), {
      target: { value: 'novo@usuario.com' },
    });

    fireEvent.change(screen.getByLabelText(/^Senha$/i), {
      target: { value: '123456' },
    });

    fireEvent.change(screen.getByLabelText(/Confirmar Senha/i), {
      target: { value: '123456' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Cadastrar/i }));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/Muitas tentativas de cadastro/i)).toBeTruthy();
      expect(screen.getByRole('button', { name: /Tente novamente em 60s/i }).disabled).toBe(true);
    });

    fireEvent.click(screen.getByRole('button', { name: /Tente novamente em 60s/i }));

    expect(supabase.auth.signUp).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('button', { name: /Tente novamente em 57s/i }).disabled).toBe(true);

    act(() => {
      jest.advanceTimersByTime(57000);
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Cadastrar/i }).disabled).toBe(false);
    });
  });
});
