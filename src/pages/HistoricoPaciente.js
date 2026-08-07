import React, { useState, useEffect } from 'react';
import supabase from '../services/supabase';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

const HistoricoPaciente = () => {
  const { id } = useParams();
  const [historico, setHistorico] = useState([]);

  useEffect(() => {
    const fetchHistorico = async () => {
      try {
        const { data, error } = await supabase
          .from('atendimentos')
          .select('*')
          .eq('paciente_id', Number(id));

        if (error) {
          toast.error('Erro ao buscar histórico: ' + error.message);
          return;
        }

        setHistorico(data);
      } catch (error) {
        toast.error('Erro ao buscar histórico:', error);
      }
    };
    fetchHistorico();
  }, [id]);

  return (
    <div>
      <h2>Histórico de Atendimentos</h2>
      {historico.length > 0 ? (
        <ul>
          {historico.map((atendimento) => (
            <li key={atendimento.id}>
              Data: {new Date(atendimento.data).toLocaleDateString()} - Médico: {atendimento.medico}
            </li>
          ))}
        </ul>
      ) : (
        <p>Sem atendimentos registrados.</p>
      )}
    </div>
  );
};

export default HistoricoPaciente;
