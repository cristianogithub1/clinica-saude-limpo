
import React, { useState } from 'react';
import supabase from '../services/supabase'; // Importa o cliente Supabase
import { toast } from 'react-toastify'; // Para exibir notificações

const CadastroPaciente = () => {
  // Estado que armazena os dados do formulário
  const [formData, setFormData] = useState({
    nome: '', // Nome do paciente
    cpf: '', // CPF do paciente
    dataNascimento: '', // Data de nascimento
    telefone: '', // Telefone de contato
    endereco: '', // Endereço do paciente
    numero: '', // Número do endereço
    cidade: '', // Cidade do paciente
    estado: '', // Estado do paciente
    pontoDeReferencia: '', // Ponto de referência
    sexo: '', // Sexo do paciente
    idade: '', // Idade do paciente
  });

  // Atualiza os valores no estado conforme o usuário digita
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submete os dados do formulário ao Supabase
  const handleSubmit = async (e) => {
    e.preventDefault(); // Previne o comportamento padrão do formulário

    // Verifica se todos os campos obrigatórios foram preenchidos
    for (const [key, value] of Object.entries(formData)) {
      if (!value) {
        toast.error(`O campo ${key} é obrigatório.`); // Mostra mensagem de erro
        return; // Interrompe o envio caso falte algum campo
      }
    }

    try {
      // Prepara os dados para inserção
      const dataToInsert = {
        nome: formData.nome,
        cpf: Number(formData.cpf),
        data_nascimento: formData.dataNascimento, // Supabase converte string para DATE
        telefone: Number(formData.telefone),
        endereco: formData.endereco,
        numero: Number(formData.numero),
        cidade: formData.cidade,
        estado: formData.estado,
        ponto_de_referencia: formData.pontoDeReferencia,
        sexo: formData.sexo,
        idade: Number(formData.idade),
      };

      // Insere no Supabase
      const { data, error } = await supabase
        .from('pacientes')
        .insert([dataToInsert]);

      if (error) {
        toast.error(`Erro ao cadastrar paciente: ${error.message}`);
        return;
      }

      toast.success('Paciente cadastrado com sucesso!'); // Exibe mensagem de sucesso

      // Reseta o formulário após o cadastro
      setFormData({
        nome: '',
        cpf: '',
        dataNascimento: '',
        telefone: '',
        endereco: '',
        numero: '',
        cidade: '',
        estado: '',
        pontoDeReferencia: '',
        sexo: '',
        idade: '',
      });
    } catch (error) {
      toast.error('Erro ao conectar ao servidor! Verifique sua conexão.');
      console.error('Erro ao cadastrar paciente:', error.message); // Log detalhado do erro no console
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-xl-10">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">
              <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3 mb-4">
                <div>
                  <p className="text-uppercase text-primary fw-bold mb-1">Clínica Saúde</p>
                  <h2 className="h4 mb-2">Cadastro de Paciente</h2>
                  <p className="text-muted mb-0">Preencha os dados abaixo para registrar o paciente de forma rápida e segura.</p>
                </div>
                <div className="text-end">
                  <span className="badge bg-soft-primary text-primary rounded-pill py-2 px-3">Formulário limpo</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-12 col-md-6">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="nome"
                      value={formData.nome}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="nome"
                      placeholder="Nome completo"
                      required
                    />
                    <label htmlFor="nome">Nome completo</label>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="cpf"
                      placeholder="000.000.000-00"
                      required
                    />
                    <label htmlFor="cpf">CPF</label>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="form-floating">
                    <input
                      type="date"
                      name="dataNascimento"
                      value={formData.dataNascimento}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="dataNascimento"
                      placeholder="Data de nascimento"
                      required
                    />
                    <label htmlFor="dataNascimento">Data de nascimento</label>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="form-floating">
                    <input
                      type="tel"
                      name="telefone"
                      value={formData.telefone}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="telefone"
                      placeholder="(00) 00000-0000"
                      required
                    />
                    <label htmlFor="telefone">Telefone</label>
                  </div>
                </div>

                <div className="col-12 col-md-8">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="endereco"
                      value={formData.endereco}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="endereco"
                      placeholder="Rua, avenida ou estabelecimento"
                      required
                    />
                    <label htmlFor="endereco">Endereço</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="numero"
                      value={formData.numero}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="numero"
                      placeholder="Número"
                      required
                    />
                    <label htmlFor="numero">Número</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="cidade"
                      value={formData.cidade}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="cidade"
                      placeholder="Cidade"
                      required
                    />
                    <label htmlFor="cidade">Cidade</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="estado"
                      value={formData.estado}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="estado"
                      placeholder="Estado"
                      required
                    />
                    <label htmlFor="estado">Estado</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <input
                      type="text"
                      name="pontoDeReferencia"
                      value={formData.pontoDeReferencia}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="pontoDeReferencia"
                      placeholder="Ponto de referência"
                      required
                    />
                    <label htmlFor="pontoDeReferencia">Ponto de referência</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <select
                      name="sexo"
                      value={formData.sexo}
                      onChange={handleChange}
                      className="form-select form-select-lg"
                      id="sexo"
                      required
                    >
                      <option value="">Selecione</option>
                      <option value="Masculino">Masculino</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Outro">Outro</option>
                    </select>
                    <label htmlFor="sexo">Sexo</label>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="form-floating">
                    <input
                      type="number"
                      name="idade"
                      value={formData.idade}
                      onChange={handleChange}
                      className="form-control form-control-lg"
                      id="idade"
                      placeholder="Idade"
                      required
                    />
                    <label htmlFor="idade">Idade</label>
                  </div>
                </div>

                <div className="col-12 mt-3">
                  <button type="submit" className="btn btn-primary btn-lg w-100">
                    Confirmar cadastro
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CadastroPaciente;
