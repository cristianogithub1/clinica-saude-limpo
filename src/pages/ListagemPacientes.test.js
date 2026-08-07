import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ListagemPacientes from './ListagemPacientes';
import { toast } from 'react-toastify';

const mockOrder = jest.fn();
const mockSelect = jest.fn();
const mockEq = jest.fn();
const mockDelete = jest.fn();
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

describe('ListagemPacientes', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockOrder.mockResolvedValue({
      data: [
        { id: 1, nome: 'Ana Silva', cpf: 12345678900 },
        { id: 2, nome: 'Bruno Lima', cpf: 98765432100 },
      ],
      error: null,
    });

    mockSelect.mockReturnValue({ order: mockOrder });

    mockEq.mockResolvedValue({ error: null });
    mockDelete.mockReturnValue({ eq: mockEq });

    mockFrom.mockImplementation(() => ({
      select: mockSelect,
      delete: mockDelete,
    }));

    jest.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    window.confirm.mockRestore();
  });

  it('lista pacientes na carga inicial', async () => {
    render(
      <MemoryRouter>
        <ListagemPacientes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Ana Silva/i)).toBeTruthy();
      expect(screen.getByText(/Bruno Lima/i)).toBeTruthy();
    });
  });

  it('exclui paciente e atualiza lista', async () => {
    render(
      <MemoryRouter>
        <ListagemPacientes />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Ana Silva/i)).toBeTruthy();
    });

    const botoesExcluir = screen.getAllByRole('button', { name: /Excluir/i });
    fireEvent.click(botoesExcluir[0]);

    await waitFor(() => {
      expect(mockEq).toHaveBeenCalledWith('id', 1);
      expect(toast.success).toHaveBeenCalledWith('Paciente excluído com sucesso!');
    });
  });
});
