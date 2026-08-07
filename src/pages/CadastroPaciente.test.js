import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CadastroPaciente from './CadastroPaciente';
import supabase from '../services/supabase';
import { toast } from 'react-toastify';

const mockInsert = jest.fn();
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

describe('CadastroPaciente', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFrom.mockReturnValue({
      insert: mockInsert,
    });
    mockInsert.mockResolvedValue({ data: [{ id: 1 }], error: null });
  });

  it('cadastra paciente com sucesso', async () => {
    render(<CadastroPaciente />);

    fireEvent.change(screen.getByLabelText(/Nome completo/i), { target: { value: 'Ana Silva' } });
    fireEvent.change(screen.getByLabelText(/CPF/i), { target: { value: '12345678900' } });
    fireEvent.change(screen.getByLabelText(/Data de nascimento/i), { target: { value: '1990-01-01' } });
    fireEvent.change(screen.getByLabelText(/Telefone/i), { target: { value: '11999999999' } });
    fireEvent.change(screen.getByLabelText(/Endere.o/i), { target: { value: 'Rua A' } });
    fireEvent.change(screen.getByLabelText(/N.mero/i), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/Cidade/i), { target: { value: 'Sao Paulo' } });
    fireEvent.change(screen.getByLabelText(/Estado/i), { target: { value: 'SP' } });
    fireEvent.change(screen.getByLabelText(/Ponto de refer.ncia/i), { target: { value: 'Padaria' } });
    fireEvent.change(screen.getByLabelText(/Sexo/i), { target: { value: 'Feminino' } });
    fireEvent.change(screen.getByLabelText(/^Idade$/i), { target: { value: '34' } });

    fireEvent.click(screen.getByRole('button', { name: /Confirmar cadastro/i }));

    await waitFor(() => {
      expect(supabase.from).toBeTruthy();
      expect(mockFrom).toHaveBeenCalledWith('pacientes');
      expect(mockInsert).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Paciente cadastrado com sucesso!');
    });
  });
});
