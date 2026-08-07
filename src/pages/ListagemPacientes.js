import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../services/supabase';
import { toast } from 'react-toastify';

const ListagemPacientes = () => {
  const [pacientes, setPacientes] = useState([]); // Lista original de pacientes
  const [busca, setBusca] = useState(''); // Estado para armazenar o termo de busca

  useEffect(() => {
    const fetchPacientes = async () => {
      try {
        const { data, error } = await supabase
          .from('pacientes')
          .select('*')
          .order('nome');

        if (error) {
          toast.error('Erro ao buscar pacientes: ' + error.message);
          return;
        }

        setPacientes(data); // Armazena os pacientes no estado
      } catch (error) {
        toast.error('Erro ao buscar pacientes:', error);
      }
    };
    fetchPacientes();

    return () => {
      setPacientes([]); // Limpa os dados para evitar inconsistências quando o componente desmontar.
    };
  }, []);

  // Função para filtrar os pacientes com base no termo de busca
  const pacientesFiltrados = pacientes.filter((paciente) =>
    paciente.nome.toLowerCase().includes(busca.toLowerCase())
  );

  // Função para excluir um paciente
  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este paciente?')) {
      try {
        const { error } = await supabase
          .from('pacientes')
          .delete()
          .eq('id', id);

        if (error) {
          toast.error('Erro ao excluir paciente: ' + error.message);
          return;
        }

        setPacientes(pacientes.filter((paciente) => paciente.id !== id)); // Remove o paciente da lista localmente
        toast.success('Paciente excluído com sucesso!');
      } catch (error) {
        toast.error('Erro ao excluir paciente:', error);
        toast.error('Erro ao excluir paciente. Tente novamente!');
      }
    }
  };

  return (
    <div className="container mt-4">
      <h2>Listagem de Pacientes</h2>

      {/* Campo de Busca */}
      <div className="mb-3">
        <input
          type="text"
          placeholder="Buscar paciente pelo nome..."
          className="form-control"
          value={busca}
          onChange={(e) => setBusca(e.target.value)} // Atualiza o estado da busca
        />
      </div>

      <ul className="list-group">
        {pacientesFiltrados.map((paciente) => (
          <li
            key={paciente.id}

            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div>
              <strong>{paciente.nome}</strong> - {paciente.cpf}
            </div>
            <div>
              <Link
                to={`/pacientes/${paciente.id}/atendimentos`}

                className="btn btn-sm btn-primary me-2"
              >
                Realizar Atendimento
              </Link>
              <button
                onClick={() => handleDelete(paciente.id)}

                className="btn btn-sm btn-danger"
              >
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ListagemPacientes;
