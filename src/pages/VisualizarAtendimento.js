import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import supabase from '../services/supabase';
import { toast } from 'react-toastify';
import { format, toZonedTime } from 'date-fns-tz'; // Importa funções necessárias do date-fns-tz

const VisualizarAtendimento = () => {
  const { id, atendimentoId } = useParams(); // Captura os parâmetros da URL

  console.log('ID do paciente:', id);
  console.log('ID do atendimento:', atendimentoId);

  const navigate = useNavigate(); // Hook para navegação
  const [dados, setDados] = useState(null); // Estado para armazenar os dados
  const [titulo, setTitulo] = useState('FICHA DE TRANSPORTE'); // Estado para o título personalizado

  // Função para formatar data no fuso horário de Brasília
  const formatarDataParaBrasilia = (dataUTC) => {
    try {
      const timeZone = 'America/Sao_Paulo'; // Define o fuso horário
      const dataNoFuso = toZonedTime(dataUTC, timeZone); // Ajusta a data para o fuso horário
      const dataFormatada = format(dataNoFuso, 'dd/MM/yyyy HH:mm:ss'); // Formata a data no padrão desejado
      console.log('🕒 Data ajustada para fuso horário de Brasília:', dataFormatada); // Log para depuração
      return dataFormatada.split(' ')[0]; // Retorna a data formatada
    } catch (error) {
      console.error('❗ Erro ao formatar a data no Frontend:', error.message);
      return 'Não informada'; // Retorna valor padrão em caso de erro
    }
  };

  useEffect(() => {
    const fetchDados = async () => {
      try {
        const { data, error } = await supabase
          .from('atendimentos')
          .select('*, paciente:pacientes(*)')
          .eq('id', Number(atendimentoId))
          .single();

        if (error) {
          console.error('Erro ao buscar atendimento:', error);
          toast.error('Erro ao carregar os dados do atendimento.');
          return;
        }

        if (data) {
          setDados(data); // Salva os dados no estado
        } else {
          console.error('Nenhum dado encontrado para o atendimento.');
          toast.error('Nenhum dado encontrado para o atendimento.');
        }
      } catch (error) {
        console.error('Erro ao buscar atendimento:', error);
        toast.error('Erro ao carregar os dados do atendimento.');
      }
    };
    fetchDados();
  }, [id, atendimentoId]);


  const handleImprimir = () => {
    try {
      console.log('Parâmetros Capturados para impressão:', { id, atendimentoId });

      if (!id || !atendimentoId) {
        toast.error('ID do paciente ou atendimento inválido.');
        return;
      }

      window.print();
    } catch (error) {
      console.error('Erro ao tentar imprimir:', error);
      toast.error('Erro ao tentar imprimir o atendimento.');
    }
  };

  const handleNavigate = () => {
    navigate(`/pacientes/${id}/atendimentos/${atendimentoId}/visualizar`); // Navega para a rota desejada
  };

  const handleCorrigirDados = () => {
    // Redireciona para a rota de edição ou para a página anterior
    navigate(`/pacientes/${id}/atendimentos/${atendimentoId}/editar`);
    // Aqui você pode ajustar a rota para o componente onde os dados podem ser corrigidos
  };

  if (!dados) {
    return <div className="container mt-5">Carregando...</div>; // Verifica se os dados estão carregados
  }

  const { paciente = {}, ...atendimento } = dados;

  const campoOuNaoInformado = (valor) => (valor ? valor : 'Não informada');
  const obterCampo = (origem, ...campos) => {
    for (const campo of campos) {
      const valor = origem?.[campo];
      if (valor !== undefined && valor !== null && valor !== '') {
        return valor;
      }
    }

    return '';
  };

  const formatarHora = (valor) => {
    const hora = obterCampo({ valor }, 'valor');
    if (!hora) {
      return 'Não informada';
    }

    return String(hora).slice(0, 5);
  };

  const dataAtendimento = campoOuNaoInformado(
    obterCampo(atendimento, 'data') ? formatarDataParaBrasilia(obterCampo(atendimento, 'data')) : ''
  );

  const linhasPaciente = [
    [
      { rotulo: 'Nome', valor: campoOuNaoInformado(obterCampo(paciente, 'nome')) },
      { rotulo: 'CPF', valor: campoOuNaoInformado(obterCampo(paciente, 'cpf')) },
    ],
    [
      {
        rotulo: 'Data de Nascimento',
        valor: campoOuNaoInformado(
          obterCampo(paciente, 'dataNascimento', 'data_nascimento')
            ? formatarDataParaBrasilia(obterCampo(paciente, 'dataNascimento', 'data_nascimento'))
            : ''
        ),
      },
      { rotulo: 'Telefone', valor: campoOuNaoInformado(obterCampo(paciente, 'telefone')) },
    ],
    [
      { rotulo: 'Endereço', valor: campoOuNaoInformado(obterCampo(paciente, 'endereco')) },
      { rotulo: 'Nº', valor: campoOuNaoInformado(obterCampo(paciente, 'numero')) },
    ],
    [
      { rotulo: 'Cidade', valor: campoOuNaoInformado(obterCampo(paciente, 'cidade')) },
      { rotulo: 'Estado', valor: campoOuNaoInformado(obterCampo(paciente, 'estado')) },
    ],
    [
      {
        rotulo: 'Ponto de Referência',
        valor: campoOuNaoInformado(obterCampo(paciente, 'pontoDeReferencia', 'ponto_de_referencia')),
        colSpan: 2,
      },
    ],
  ];

  const linhasTransporte = [
    [
      { rotulo: 'Origem', valor: campoOuNaoInformado(obterCampo(atendimento, 'origem')) },
      { rotulo: 'Setor de Origem', valor: campoOuNaoInformado(obterCampo(atendimento, 'setorOrigem', 'setor_origem')) },
    ],
    [
      { rotulo: 'Destino', valor: campoOuNaoInformado(obterCampo(atendimento, 'destino')) },
      { rotulo: 'Setor de Destino', valor: campoOuNaoInformado(obterCampo(atendimento, 'setorDestino', 'setor_destino')) },
    ],
    [
      { rotulo: 'Queixa Principal', valor: campoOuNaoInformado(obterCampo(atendimento, 'queixaPrincipal', 'queixa_principal')) },
      { rotulo: 'Uso de O2', valor: campoOuNaoInformado(obterCampo(atendimento, 'usoO2', 'uso_o2')) },
    ],
    [
      { rotulo: 'Uso de Dispositivos', valor: campoOuNaoInformado(obterCampo(atendimento, 'usoDispositivos', 'uso_dispositivos')) },
      { rotulo: 'Acompanhante', valor: campoOuNaoInformado(obterCampo(atendimento, 'acompanhante')) },
    ],
    [
      { rotulo: 'Grau de Parentesco', valor: campoOuNaoInformado(obterCampo(atendimento, 'grauDeParentesco', 'grau_de_parentesco')) },
      { rotulo: 'Solicitante', valor: campoOuNaoInformado(obterCampo(atendimento, 'solicitante')) },
    ],
    [
      { rotulo: 'Contato', valor: campoOuNaoInformado(obterCampo(atendimento, 'contato')) },
      { rotulo: 'Convênio', valor: campoOuNaoInformado(obterCampo(atendimento, 'convenio')) },
    ],
    [
      { rotulo: 'Tipo de Solicitação', valor: campoOuNaoInformado(obterCampo(atendimento, 'tipoSolicitacao', 'tipo_solicitacao')) },
      { rotulo: 'Médico', valor: campoOuNaoInformado(obterCampo(atendimento, 'medico')) },
    ],
    [
      { rotulo: 'Patologia', valor: campoOuNaoInformado(obterCampo(atendimento, 'patologia')) },
      { rotulo: 'Atendo', valor: campoOuNaoInformado(obterCampo(atendimento, 'atendo')) },
    ],
    [
      { rotulo: 'Área de Risco', valor: campoOuNaoInformado(obterCampo(atendimento, 'areaDeRisco', 'area_de_risco')) },
      { rotulo: 'Matrícula', valor: campoOuNaoInformado(obterCampo(atendimento, 'matricula')) },
    ],
    [
      { rotulo: 'Observação', valor: campoOuNaoInformado(obterCampo(atendimento, 'observacao')), colSpan: 2 },
    ],
  ];

  const linhasEquipe = [
    [
      { rotulo: 'Médico', valor: campoOuNaoInformado(obterCampo(atendimento, 'medicoTransporte', 'medico_transporte', 'medico')) },
      { rotulo: 'Condutor', valor: campoOuNaoInformado(obterCampo(atendimento, 'condutor')) },
    ],
    [
      { rotulo: 'Enfermeiro ou Téc. Enfermagem', valor: campoOuNaoInformado(obterCampo(atendimento, 'tecnicoEnfermagem', 'tecnico_enfermagem', 'enfermeiro')) },
      { rotulo: 'Atendente', valor: campoOuNaoInformado(obterCampo(atendimento, 'atendente')) },
    ],
    [
      { rotulo: 'Médico Receptor', valor: campoOuNaoInformado(obterCampo(atendimento, 'medicoReceptor', 'medico_receptor')) },
      { rotulo: 'Detalhes', valor: campoOuNaoInformado(obterCampo(atendimento, 'detalhes')) },
    ],
  ];

  const renderizarLinhas = (linhas) =>
    linhas.map((linha, indiceLinha) => (
      <tr key={`linha-${indiceLinha}`}>
        {linha.map((coluna, indiceColuna) => (
          <td key={`coluna-${indiceLinha}-${indiceColuna}`} colSpan={coluna.colSpan || 1}>
            <span className="sheet-label">{coluna.rotulo}:</span>
            <span className="sheet-value">{coluna.valor}</span>
          </td>
        ))}
      </tr>
    ));

  return (
    <div className="container py-5 printable-page">
      <div className="screen-only">
        <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3 mb-4">
          <div>
            <span className="badge bg-primary mb-2">REFERENCE REMOÇÕES</span>
            <h1 className="h3 mb-2">Ficha de Atendimento</h1>
            <p className="text-muted mb-0">Confira os detalhes do atendimento e gere o PDF quando estiver pronto.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-outline-secondary" onClick={handleCorrigirDados}>
              Corrigir dados
            </button>
            <button className="btn btn-primary" onClick={handleImprimir}>
              Imprimir Atendimento
            </button>
          </div>
        </div>

        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <div className="row g-3 align-items-end">
              <div className="col-12 col-md-8">
                <div className="form-floating">
                  <input
                    type="text"
                    id="tituloInput"
                    className="form-control form-control-lg"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                  />
                  <label htmlFor="tituloInput">Título do PDF</label>
                </div>
              </div>
              <div className="col-12 col-md-4 d-grid">
                <button className="btn btn-success btn-lg" onClick={handleImprimir}>
                  Gerar PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="print-header print-only mb-4">
        <div className="print-logos">
          <img src="/logo.png" alt="Logo Reference" className="print-logo-icon" />
          <img src="/logo.reference.png" alt="Reference Remoções" className="print-logo-text" />
        </div>
        <h1>{titulo}</h1>
      </div>

      <div className="sheet-meta">
        <div className="sheet-meta-column">
          <div className="sheet-meta-item">
            <span className="sheet-meta-label">ATENDENTE:</span>
            <span className="sheet-meta-value">{campoOuNaoInformado(obterCampo(atendimento, 'atendente'))}</span>
          </div>
          <div className="sheet-meta-item">
            <span className="sheet-meta-label">DATA:</span>
            <span className="sheet-meta-value">{dataAtendimento}</span>
          </div>
        </div>
        <div className="sheet-meta-column sheet-meta-column-right">
          <div className="sheet-meta-item">
            <span className="sheet-meta-label">HORÁRIO:</span>
            <span className="sheet-meta-value">{formatarHora(obterCampo(atendimento, 'horario'))}</span>
          </div>
        </div>
      </div>

      <section className="sheet-section">
        <h2 className="sheet-section-title">DADOS DO PACIENTE</h2>
        <table className="sheet-table">
          <tbody>{renderizarLinhas(linhasPaciente)}</tbody>
        </table>
      </section>

      <section className="sheet-section">
        <h2 className="sheet-section-title">DADOS DO TRANSPORTE</h2>
        <table className="sheet-table">
          <tbody>{renderizarLinhas(linhasTransporte)}</tbody>
        </table>
      </section>

      <section className="sheet-section sheet-section-equipe">
        <h2 className="sheet-section-title">EQUIPE DA VIATURA</h2>
        <table className="sheet-table">
          <tbody>{renderizarLinhas(linhasEquipe)}</tbody>
        </table>
      </section>
    </div>
  );
};

export default VisualizarAtendimento;

