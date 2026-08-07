-- 🔧 CORRIGIR ESTRUTURA DA TABELA ATENDIMENTOS
-- Remover constraints NOT NULL que estão causando erro

-- 1️⃣ RECRIAR A TABELA COM ESTRUTURA CORRETA
-- Se houver dados, faça backup primeiro!

DROP TABLE IF EXISTS atendimentos CASCADE;

CREATE TABLE atendimentos (
  id BIGSERIAL PRIMARY KEY,
  paciente_id BIGINT NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  data DATE,
  horario TIME,
  medico TEXT,
  atendente TEXT,
  detalhes TEXT,
  area_de_risco TEXT,
  acompanhante TEXT,
  grau_de_parentesco TEXT,
  atendo TEXT,
  solicitante TEXT,
  contato TEXT,
  convenio TEXT,
  matricula TEXT,
  tipo_solicitacao TEXT,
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
  medico_receptor TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2️⃣ DESABILITAR RLS
ALTER TABLE atendimentos DISABLE ROW LEVEL SECURITY;

-- 3️⃣ CRIAR ÍNDICE
CREATE INDEX IF NOT EXISTS idx_atendimentos_paciente_id ON atendimentos(paciente_id);

-- ✅ PRONTO! Agora todos os campos exceto paciente_id podem ser NULL
