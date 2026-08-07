
import React, { useState, useEffect } from 'react';

import supabase from '../services/supabase';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const RegistroAtendimento = () => {

  const { id, atendimentoId } = useParams(); // Verifica o ID do paciente e do atendimento para editar
  const navigate = useNavigate();
  const isEditMode = Boolean(atendimentoId);
  const [isLoadingAtendimento, setIsLoadingAtendimento] = useState(false);

  const [atendimentoData, setAtendimentoData] = useState({
    data: '',
    horario: '',
    medico: '',
    atendente: '',
    detalhes: '',
    areaDeRisco: '',
    acompanhante: '',
    grauDeParentesco: '',
    atendo: '',
    solicitante: '',
    contato: '',
    convenio: '',
    matricula: '',
    tipoSolicitacao: '',
    origem: '',
    destino: '',
    patologia: '',
    observacao: '',
    setorOrigem: '', // Novo campo
    setorDestino: '', // Novo campo
    queixaPrincipal: '', // Novo campo
    usoO2: '', // Novo campo
    usoDispositivos: '', // Novo campo
    enfermeiro: '', // Novo campo
    condutor: '', // Novo campo
    tecnicoEnfermagem: '', // Novo campo
    medicoTransporte: '',
    medicoReceptor: '',
  });

  const normalizeDateForInput = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      const stringValue = String(value);
      return stringValue.includes('T') ? stringValue.split('T')[0] : stringValue.slice(0, 10);
    }
    return date.toISOString().slice(0, 10);
  };

  const normalizeTimeForInput = (value) => {
    if (!value) return '';
    const stringValue = String(value);
    if (stringValue.includes('T')) {
      const date = new Date(stringValue);
      if (Number.isNaN(date.getTime())) return '';
      return date.toISOString().slice(11, 16);
    }
    return stringValue.slice(0, 5);
  };

  useEffect(() => {
    const fetchAtendimento = async () => {
      if (!isEditMode) return;
      if (!atendimentoId) return;

      setIsLoadingAtendimento(true);

      try {
        const { data, error } = await supabase
          .from('atendimentos')
          .select('*')
          .eq('id', Number(atendimentoId))
          .single();

        if (error) {
          console.error('Erro ao buscar atendimento para edição:', error);
          toast.error('Não foi possível carregar o atendimento para edição.');
          return;
        }

        if (data) {
          setAtendimentoData({
            data: normalizeDateForInput(data.data),
            horario: normalizeTimeForInput(data.horario),
            medico: data.medico || '',
            atendente: data.atendente || '',
            detalhes: data.detalhes || '',
            areaDeRisco: data.area_de_risco || '',
            acompanhante: data.acompanhante || '',
            grauDeParentesco: data.grau_de_parentesco || '',
            atendo: data.atendo || '',
            solicitante: data.solicitante || '',
            contato: data.contato || '',
            convenio: data.convenio || '',
            matricula: data.matricula || '',
            tipoSolicitacao: data.tipo_solicitacao || '',
            origem: data.origem || '',
            destino: data.destino || '',
            patologia: data.patologia || '',
            observacao: data.observacao || '',
            setorOrigem: data.setor_origem || '',
            setorDestino: data.setor_destino || '',
            queixaPrincipal: data.queixa_principal || '',
            usoO2: data.uso_o2 || '',
            usoDispositivos: data.uso_dispositivos || '',
            enfermeiro: data.enfermeiro || '',
            condutor: data.condutor || '',
            tecnicoEnfermagem: data.tecnico_enfermagem || '',
            medicoTransporte: data.medico_transporte || '',
            medicoReceptor: data.medico_receptor || '',
          });
        }
      } catch (error) {
        console.error('Erro ao carregar atendimento para edição:', error);
        toast.error('Não foi possível carregar o atendimento para edição.');
      } finally {
        setIsLoadingAtendimento(false);
      }
    };

    fetchAtendimento();
  }, [atendimentoId, isEditMode]);


  // Função para registrar o atendimento
  const handleAtendimentoSubmit = async (e) => {
    e.preventDefault(); // Previne o comportamento padrão do formulário

    if (!id) {
      console.error('❌ ID do paciente não encontrado');
      toast.error('ID do paciente não encontrado.'); // Exibe erro se o ID do paciente estiver ausente
      return;
    }

    if (!atendimentoData.data || !atendimentoData.horario || !atendimentoData.atendente || !atendimentoData.origem || !atendimentoData.destino) {
      toast.error('Preencha os campos obrigatórios: data, horário, atendente, origem e destino.');
      return;
    }

    console.log('📋 Iniciando registro de atendimento para paciente ID:', id);

    // Filtrando campos vazios para enviar apenas os campos preenchidos
    const filteredData = Object.fromEntries(
      Object.entries(atendimentoData).filter(([_, value]) => value !== '') // Remove chaves com valores vazios
    );

    try {
      // Prepara os dados para inserção
      const dataToInsert = {
        paciente_id: Number(id),
        data: filteredData.data || null,
        horario: atendimentoData.horario || null,
        medico: filteredData.medico || null,
        atendente: filteredData.atendente || null,
        detalhes: filteredData.detalhes || null,
        area_de_risco: filteredData.areaDeRisco || null,
        acompanhante: filteredData.acompanhante || null,
        grau_de_parentesco: filteredData.grauDeParentesco || null,
        atendo: filteredData.atendo || null,
        solicitante: filteredData.solicitante || null,
        contato: filteredData.contato || null,
        convenio: filteredData.convenio || null,
        matricula: filteredData.matricula || null,
        tipo_solicitacao: filteredData.tipoSolicitacao || null,
        setor_origem: filteredData.setorOrigem || null,
        setor_destino: filteredData.setorDestino || null,
        origem: filteredData.origem || null,
        destino: filteredData.destino || null,
        patologia: filteredData.patologia || null,
        queixa_principal: filteredData.queixaPrincipal || null,
        uso_o2: filteredData.usoO2 || null,
        uso_dispositivos: filteredData.usoDispositivos || null,
        observacao: filteredData.observacao || null,
        medico_transporte: filteredData.medicoTransporte || null,
        enfermeiro: filteredData.enfermeiro || null,
        condutor: filteredData.condutor || null,
        tecnico_enfermagem: filteredData.tecnicoEnfermagem || null,
        medico_receptor: filteredData.medicoReceptor || null,
      };

      console.log('📦 Dados para salvar atendimento:', dataToInsert);
      console.log('🚀 Enviando para Supabase...');

      let response;
      if (isEditMode) {
        response = await supabase
          .from('atendimentos')
          .update(dataToInsert)
          .eq('id', Number(atendimentoId))
          .select();
      } else {
        response = await supabase
          .from('atendimentos')
          .insert([dataToInsert])
          .select();
      }

      const { data, error, status } = response;

      console.log('📬 Resposta do Supabase:', { status, error, data });

      if (error) {
        console.error('❌ Erro Supabase:', {
          message: error.message,
          code: error.code,
          status: error.status,
          hint: error.hint,
          details: error.details
        });
        
        // Mensagem de erro mais específica
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          toast.error('❌ Permissão negada. Execute o SQL de configuração do RLS no Supabase.');
        } else if (error.status === 401 || error.code === 'PGRST301') {
          toast.error('❌ Sessão expirada. Faça login novamente.');
        } else {
          toast.error(`Erro ao registrar atendimento: ${error.message}`);
        }
        return;
      }

      if (!data || data.length === 0) {
        console.error('❌ Resposta vazia do Supabase');
        toast.error('Erro ao registrar atendimento: Nenhum dado retornado');
        return;
      }

      const savedAtendimentoId = data[0].id;
      console.log('✅ Atendimento registrado com sucesso! ID:', savedAtendimentoId);

      // Redireciona para a visualização do atendimento
      toast.success(isEditMode ? 'Atendimento atualizado com sucesso!' : 'Atendimento registrado com sucesso!');
      navigate(`/pacientes/${id}/atendimentos/${savedAtendimentoId}/visualizar`);

      if (!isEditMode) {
        // Limpa os dados do formulário após o registro
        setAtendimentoData({
          data: '',
          horario: '',
          medico: '',
          atendente: '',
          detalhes: '',
          areaDeRisco: '',
          acompanhante: '',
          grauDeParentesco: '',
          atendo: '',
          solicitante: '',
          contato: '',
          convenio: '',
          matricula: '',
          tipoSolicitacao: '',
          origem: '',
          destino: '',
          patologia: '',
          observacao: '',
          setorOrigem: '',
          setorDestino: '',
          queixaPrincipal: '',
          usoO2: '',
          usoDispositivos: '',
          enfermeiro: '',
          condutor: '',
          tecnicoEnfermagem: '',
          medicoTransporte: '',
          medicoReceptor: '',
        });
      }
    } catch (error) {
      // Exibe mensagem de erro e loga o erro para depuração
      console.error('❌ Erro ao registrar atendimento:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      toast.error('Erro ao registrar atendimento: Verifique o console para mais detalhes.');
    }
  };

  if (isEditMode && isLoadingAtendimento) {
    return <div className="container mt-5">Carregando atendimento para edição...</div>;
  }

  return (
    <div className="container mt-5">
      <h2>{isEditMode ? 'Editar Atendimento' : 'Registro de Atendimento'}</h2>
      <form onSubmit={handleAtendimentoSubmit}>

        <div className="mb-3">
          <label>Data do Atendimento</label>
          <input
            type="date"
            name="data"
            value={atendimentoData.data}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
            required
          />
        </div>
        <div className="mb-3">
          <label>Horário</label>
          <input
            type="time"
            name="horario"
            value={atendimentoData.horario}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
            required
          />
        </div>


        <div className="mb-3">
          <label>Atendente</label>
          <input
            type="text"
            name="atendente"
            value={atendimentoData.atendente}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label>Acompanhante</label>
          <input
            type="radio"
            name="acompanhante"
            value="SIM"
            checked={atendimentoData.acompanhante === "SIM"}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, acompanhante: e.target.value })}

          />
          <label>SIM</label>
          <input
            type="radio"
            name="acompanhante"
            value="NÃO"
            checked={atendimentoData.acompanhante === 'NÃO'}
            onChange={(e) =>
              setAtendimentoData({ ...atendimentoData, acompanhante: e.target.value })
            }

          />
          <label>NÃO</label>
        </div>

        <div className="mb-3">
          <label>Grau De Parentesco</label>
          <input
            type="text"
            name="grauDeParentesco"
            value={atendimentoData.grauDeParentesco}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
            required
          />
        </div>

        <h2> DADOS DO TRANSPORTE </h2>
        <div className="mb-3">
          <label>Solicitante</label>
          <input
            type="text"
            name="solicitante"
            value={atendimentoData.solicitante}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Atendo</label>
          <input
            type="radio"
            name="atendo"
            value="SIM"
            checked={atendimentoData.atendo === "SIM"}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, atendo: e.target.value })}

          />
          <label>SIM</label>
          <input
            type="radio"
            name="atendo"
            value="NÃO"
            checked={atendimentoData.atendo === 'NÃO'}
            onChange={(e) =>
              setAtendimentoData({ ...atendimentoData, atendo: e.target.value })
            }

          />
          <label>NÃO</label>
        </div>

        <div className="mb-3">
          <label>Contato</label>
          <input
            type="text"
            name="contato"
            value={atendimentoData.contato}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Convênio</label>
          <input
            type="text"
            name="convenio"
            value={atendimentoData.convenio}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Matrícula</label>
          <input
            type="text"
            name="matricula"
            value={atendimentoData.matricula}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Tipo de Solicitação</label>
          <input
            type="radio"
            name="tipoSolicitacao"
            value="UTI"
            checked={atendimentoData.tipoSolicitacao === "UTI"}
           onChange={(e) => setAtendimentoData({ ...atendimentoData, tipoSolicitacao: e.target.value })}

          />
          <label>UTI</label>
          <input
            type="radio"
            name="tipoSolicitacao"
            value="Básica"
            checked={atendimentoData.tipoSolicitacao === 'Básica'}
            onChange={(e) =>
              setAtendimentoData({ ...atendimentoData, tipoSolicitacao: e.target.value })
            }

          />
          <label>Básica</label>
        </div>

        <div className="mb-3">
          <label>Médico</label>
          <input
            type="radio"
            name="medico"
            value="SIM"
            checked={atendimentoData.medico === "SIM"}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, medico: e.target.value })}

          />
          <label>SIM</label>
          <input
            type="radio"
            name="medico"
            value="NÃO"
            checked={atendimentoData.medico === 'NÃO'}
            onChange={(e) =>
              setAtendimentoData({ ...atendimentoData, medico: e.target.value })
            }

          />
          <label>NÃO</label>
        </div>

        <div className="mb-3">
          <label>Origem</label>
          <input
            type="text"
            name="origem"
            value={atendimentoData.origem}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}
            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label>Destino</label>
          <input
            type="text"
            name="destino"
            value={atendimentoData.destino}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label>Patologia</label>
          <input
            type="text"
            name="patologia"
            value={atendimentoData.patologia}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Observação</label>
          <textarea
            name="observacao"
            value={atendimentoData.observacao}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Área de Risco</label>
          <input
            type="text"
            name="areaDeRisco"
            value={atendimentoData.areaDeRisco}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Setor de Origem</label>
          <input
            type="text"
            name="setorOrigem"
            value={atendimentoData.setorOrigem}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Setor de Destino</label>
          <input
            type="text"
            name="setorDestino"
            value={atendimentoData.setorDestino}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Queixa Principal</label>
          <input
            type="text"
            name="queixaPrincipal"
            value={atendimentoData.queixaPrincipal}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Uso O2</label>
          <input
            type="text"
            name="usoO2"
            value={atendimentoData.usoO2}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Uso de Dispositivos</label>
          <input
            type="text"
            name="usoDispositivos"
            value={atendimentoData.usoDispositivos}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>
        <h2>EQUIPE DA VIATURA</h2>
        <div className="mb-3">
          <label>Médico</label>
          <input
            type="text"
            name="medicoTransporte"
            value={atendimentoData.medicoTransporte}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Condutor</label>
          <input
            type="text"
            name="condutor"
            value={atendimentoData.condutor}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Enfermeiro ou Téc. Enfermagem</label>
          <input
            type="text"
            name="tecnicoEnfermagem"
            value={atendimentoData.tecnicoEnfermagem}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label>Médico Receptor Da Unidade De Saúde</label>
          <input
            type="text"
            name="medicoReceptor"
            value={atendimentoData.medicoReceptor}
            onChange={(e) => setAtendimentoData({ ...atendimentoData, [e.target.name]: e.target.value })}

            className="form-control"
          />
        </div>

        <button type="submit" className="btn btn-primary mt-3">
          {isEditMode ? 'Salvar alterações' : 'Registrar Atendimento'}
        </button>

        {isEditMode && (
          <button
            className="btn btn-secondary mt-3 ms-2"
            onClick={() => {
              const visualizacaoId = atendimentoData.id || atendimentoId;

              if (!id || !visualizacaoId) {
                console.error('ID inválido para visualização:', { id, visualizacaoId });
                toast.error('ID do atendimento inválido para visualização.');
                return;
              }

              const visualizarUrl = `/pacientes/${id}/atendimentos/${visualizacaoId}`;
              try {
                navigate(visualizarUrl);
              } catch (error) {
                console.error('Erro ao redirecionar para a página de visualização:', error);
                toast.error('Erro ao acessar a visualização do atendimento.');
              }
            }}
          >
            Visualizar Atendimento
          </button>
        )}


      </form>
    </div>
  );
};

export default RegistroAtendimento;