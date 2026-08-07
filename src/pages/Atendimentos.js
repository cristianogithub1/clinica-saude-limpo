import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../services/supabase'; // Importa o cliente Supabase
import { toast } from 'react-toastify'; // Biblioteca para notificações
import { format, toZonedTime } from 'date-fns-tz'; // Para ajustar a data com fuso horário correto

const Atendimentos = () => {
  const navigate = useNavigate();
  const [atendimentos, setAtendimentos] = useState([]); // Estado para armazenar todos os atendimentos
  const [filtro, setFiltro] = useState(''); // Estado para armazenar o texto do filtro
  const [atendimentosFiltrados, setAtendimentosFiltrados] = useState([]); // Estado para armazenar atendimentos filtrados

  // Função para buscar todos os atendimentos
  useEffect(() => {
    const fetchAtendimentos = async () => {
      try {
        const { data, error } = await supabase
          .from('atendimentos')
          .select('*, pacientes(*)')
          .order('data', { ascending: false });

        if (error) {
          console.error('❌ Erro ao buscar atendimentos:', error.message);
          toast.error('Erro ao carregar os atendimentos.');
          return;
        }

        console.log('✅ Atendimentos recebidos:', data);
        setAtendimentos(data);
        setAtendimentosFiltrados(data);
      } catch (error) {
        console.error('❌ Erro ao buscar atendimentos:', error.message);
        toast.error('Erro ao carregar os atendimentos.');
      }
    };

    fetchAtendimentos();

  }, []);

  // Função chamada ao clicar no botão "Buscar"
  const handleFiltro = () => {
    const filtroNormalizado = filtro.toString().toLowerCase();

    const filtrados = atendimentos.filter((atendimento) => {
      const nomePaciente = atendimento.pacientes?.nome?.toLowerCase() || '';
      const cpf = atendimento.pacientes?.cpf ? String(atendimento.pacientes.cpf) : '';
      const idAtendimento = String(atendimento.id) || '';

      return (
        nomePaciente.includes(filtroNormalizado) ||
        cpf.includes(filtroNormalizado) ||
        idAtendimento.includes(filtroNormalizado)
      );
    });

    setAtendimentosFiltrados(filtrados);
  };

  // Função para ajustar a data no fuso horário local
  const formatarData = (dataUTC) => {
    if (!dataUTC) return 'Data não informada';

    try {
      const timeZone = 'America/Sao_Paulo'; // Define o fuso horário (Horário de Brasília)
      const dataNoFuso = toZonedTime(dataUTC, timeZone); // Converte para o fuso horário
      return format(dataNoFuso, 'dd/MM/yyyy', { timeZone }); // Formata a data

    } catch (error) {
      console.error('Erro ao formatar data:', error);
      return 'Data inválida';
    }
  };

  // Abre a visualização do atendimento para impressão via browser
  const handleImprimirAtendimento = (atendimento) => {
    const pacienteId = atendimento.pacientes?.id || atendimento.paciente_id || atendimento.pacienteId;

    if (!pacienteId || !atendimento.id) {
      toast.error('Dados do atendimento inválidos para impressão.');
      return;
    }

    window.open(`/pacientes/${pacienteId}/atendimentos/${atendimento.id}`, '_blank');
  };

  const handleExcluirAtendimento = async (atendimentoId) => {
    try {
      console.log('🗑️ Tentando excluir o atendimento com ID:', atendimentoId); // Log do ID enviado

      if (!atendimentoId) {
        console.error('❌ ID do atendimento é inválido.');
        toast.error('ID do atendimento inválido.');
        return;
      }

      const { error } = await supabase
        .from('atendimentos')
        .delete()
        .eq('id', atendimentoId);

      if (error) {
        console.error('❗ Erro ao excluir atendimento:', error.message);
        toast.error('Erro ao excluir o atendimento.');
        return;
      }

      const novosAtendimentos = atendimentos.filter((a) => a.id !== atendimentoId);
      setAtendimentos(novosAtendimentos);
      setAtendimentosFiltrados(novosAtendimentos);

      toast.success('Atendimento excluído com sucesso!');
    } catch (error) {
      console.error('❗ Erro ao excluir atendimento:', error);
      toast.error('Erro ao excluir o atendimento.');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Todos os Atendimentos</h2>

      {/* Campo de Busca */}
      <div className="mb-3">
        <input
          type="text"
          placeholder="Buscar por Nome, CPF ou ID..."
          className="form-control"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleFiltro()}
        />
      </div>

      {atendimentosFiltrados.length > 0 ? (
        <ul className="list-group">
          {atendimentosFiltrados.map((atendimento) => (
            <li
              key={atendimento.id}
              className="list-group-item d-flex justify-content-between align-items-center gap-3"
            >
              <div className="flex-grow-1">
                <div>
                  <strong>{atendimento.pacientes?.nome || 'Não informado'}</strong> - {atendimento.pacientes?.cpf || 'Não informado'}
                </div>
                <small className="text-muted">
                  ID: {atendimento.id} | Data: {formatarData(atendimento.data)} | Horário: {atendimento.horario || 'Não informado'}
                </small>
              </div>
              <div className="d-flex gap-2">
                <button
                  onClick={() => handleImprimirAtendimento(atendimento)}
                  className="btn btn-sm btn-primary"
                >
                  Imprimir
                </button>
                <button
                  onClick={() => handleExcluirAtendimento(atendimento.id)}
                  className="btn btn-sm btn-danger"
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="alert alert-info" role="alert">
          Nenhum atendimento encontrado.
        </div>
      )}
    </div>
  );
};

export default Atendimentos;
