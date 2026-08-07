import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import supabase from '../services/supabase';

jest.mock('../services/supabase', () => ({
  __esModule: true,
  default: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}));

describe('PrivateRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    supabase.auth.onAuthStateChange.mockReturnValue({
      data: {
        subscription: {
          unsubscribe: jest.fn(),
        },
      },
    });
  });

  it('redireciona para login quando nao autenticado', async () => {
    supabase.auth.getSession.mockResolvedValue({ data: { session: null } });

    render(
      <MemoryRouter initialEntries={['/privada']}>
        <Routes>
          <Route
            path="/privada"
            element={
              <PrivateRoute>
                <div>Conteudo privado</div>
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<div>Tela de login</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Tela de login')).toBeTruthy();
    });
  });

  it('renderiza o conteudo quando autenticado', async () => {
    supabase.auth.getSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1' } } },
    });

    render(
      <MemoryRouter initialEntries={['/privada']}>
        <Routes>
          <Route
            path="/privada"
            element={
              <PrivateRoute>
                <div>Conteudo privado</div>
              </PrivateRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Conteudo privado')).toBeTruthy();
    });
  });
});
