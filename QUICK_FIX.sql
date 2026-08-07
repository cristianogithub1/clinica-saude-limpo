-- QUICK FIX SEGURO PARA ERRO 401 NO SUPABASE
--
-- Objetivo:
-- 1) Manter RLS habilitado
-- 2) Permitir acesso somente para usuarios autenticados
-- 3) Evitar exposicao publica de dados clinicos

-- ============================================================================
-- 1) GARANTIR TABELAS BASICAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS pacientes (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  cpf BIGINT,
  data_nascimento DATE,
  telefone BIGINT,
  endereco TEXT,
  numero INTEGER,
  cidade TEXT,
  estado TEXT,
  ponto_de_referencia TEXT,
  sexo TEXT,
  idade INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS atendimentos (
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

CREATE INDEX IF NOT EXISTS idx_atendimentos_paciente_id ON atendimentos(paciente_id);

-- ============================================================================
-- 2) RLS SEGURO (NAO DESABILITAR)
-- ============================================================================

ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pacientes_select_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_insert_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_update_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_delete_authenticated ON pacientes;

DROP POLICY IF EXISTS atendimentos_select_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_insert_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_update_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_delete_authenticated ON atendimentos;

CREATE POLICY pacientes_select_authenticated
  ON pacientes
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY pacientes_insert_authenticated
  ON pacientes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY pacientes_update_authenticated
  ON pacientes
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY pacientes_delete_authenticated
  ON pacientes
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY atendimentos_select_authenticated
  ON atendimentos
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY atendimentos_insert_authenticated
  ON atendimentos
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY atendimentos_update_authenticated
  ON atendimentos
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY atendimentos_delete_authenticated
  ON atendimentos
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- 3) VERIFICACAO
-- ============================================================================

SELECT
  t.schemaname,
  t.tablename,
  t.rowsecurity,
  (SELECT count(*) FROM pg_policies p WHERE p.tablename = t.tablename AND p.schemaname = t.schemaname) AS policy_count
FROM pg_tables t
WHERE t.schemaname = 'public'
  AND t.tablename IN ('pacientes', 'atendimentos')
ORDER BY t.tablename;

-- Resultado esperado:
-- rowsecurity = true
-- policy_count >= 4 por tabela
