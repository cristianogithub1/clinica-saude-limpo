import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RegistroAtendimento from './RegistroAtendimento';

const mockSingle = jest.fn();
const mockEq = jest.fn();
const mockSelect = jest.fn();
const mockFrom = jest.fn();

jest.mock('../services/supabase', () => ({
  __esModule: true,
  default: {
    from: (...args) => mockFrom(...args),
  },
}));

jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe('RegistroAtendimento (edicao)', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockSingle.mockResolvedValue({
      data: {
        id: 10,
        data: '2026-07-01',
        horario: '10:30:00',
        atendente: 'Equipe A',
        origem: 'Hospital A',
        destino: 'Hospital B',
      },
      error: null,
    });

    mockEq.mockReturnValue({ single: mockSingle });
    mockSelect.mockReturnValue({ eq: mockEq });

    mockFrom.mockImplementation(() => ({
      select: mockSelect,
    }));
  });

  it('carrega dados no modo edicao', async () => {
    render(
      <MemoryRouter initialEntries={['/pacientes/1/atendimentos/10/editar']}>
        <Routes>
          <Route
            path="/pacientes/:id/atendimentos/:atendimentoId/editar"
            element={<RegistroAtendimento />}
          />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Editar Atendimento')).toBeTruthy();
      expect(screen.getByDisplayValue('Equipe A')).toBeTruthy();
      expect(mockEq).toHaveBeenCalledWith('id', 10);
    });
  });
});
