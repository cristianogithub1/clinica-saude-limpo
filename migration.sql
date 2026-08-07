-- Migration SQL for Supabase

-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Create pacientes table
CREATE TABLE pacientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    cpf BIGINT UNIQUE NOT NULL,
    data_nascimento DATE NOT NULL,
    telefone BIGINT NOT NULL,
    endereco TEXT NOT NULL,
    numero INTEGER NOT NULL,
    cidade VARCHAR(255) NOT NULL,
    estado VARCHAR(255) NOT NULL,
    ponto_de_referencia TEXT NOT NULL,
    sexo VARCHAR(10) NOT NULL,
    idade INTEGER NOT NULL
);

-- Create atendimentos table
CREATE TABLE atendimentos (
    id SERIAL PRIMARY KEY,
    paciente_id INTEGER REFERENCES pacientes(id) ON DELETE CASCADE,
    data TIMESTAMP DEFAULT NOW(),
    horario VARCHAR(255) NOT NULL,
    medico VARCHAR(3) CHECK (medico IN ('SIM', 'NÃO')) NOT NULL,
    atendente VARCHAR(255) NOT NULL,
    detalhes TEXT,
    area_de_risco TEXT,
    acompanhante VARCHAR(3) CHECK (acompanhante IN ('SIM', 'NÃO')) NOT NULL,
    grau_de_parentesco TEXT,
    atendo VARCHAR(3) CHECK (atendo IN ('SIM', 'NÃO')) NOT NULL,
    solicitante TEXT,
    contato TEXT,
    convenio TEXT,
    matricula TEXT,
    tipo_solicitacao VARCHAR(10) CHECK (tipo_solicitacao IN ('UTI', 'Básica')) NOT NULL,
    setor_origem TEXT,
    setor_destino TEXT,
    origem TEXT,
    destino TEXT,
    patologia TEXT,
    queixa_principal TEXT,
    uso_o2 TEXT,
    uso_dispositivos TEXT,
    observacao TEXT,
    medico_transporte TEXT,
    enfermeiro TEXT,
    condutor TEXT,
    tecnico_enfermagem TEXT,
    medico_receptor TEXT
);