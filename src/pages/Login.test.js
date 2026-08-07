import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import supabase from '../services/supabase';

const mockNavigate = jest.fn();

jest.mock('../services/supabase', () => ({
  __esModule: true,
  default: {
    auth: {
      getSession: jest.fn(),
      signInWithPassword: jest.fn(),
    },
  },
}));

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    supabase.auth.getSession.mockResolvedValue({ data: { session: null } });
    jest.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    window.alert.mockRestore();
  });

  it('faz login com credenciais validas e navega para cadastro', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({ error: null });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Usu.rio \(e-mail\)/i), {
      target: { value: 'teste@clinic.com' },
    });

    fireEvent.change(screen.getByLabelText(/Senha/i), {
      target: { value: '123456' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Entrar/i }));

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'teste@clinic.com',
        password: '123456',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
});
