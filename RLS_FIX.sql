-- MIGRATION: Configurar RLS de forma segura para Supabase
-- Execute no SQL Editor do Supabase

-- 1) Garantir RLS habilitado nas tabelas de dados clínicos
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimentos ENABLE ROW LEVEL SECURITY;

-- 2) Remover políticas antigas para evitar conflito de nomes/comportamento
DROP POLICY IF EXISTS pacientes_select_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_insert_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_update_authenticated ON pacientes;
DROP POLICY IF EXISTS pacientes_delete_authenticated ON pacientes;

DROP POLICY IF EXISTS atendimentos_select_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_insert_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_update_authenticated ON atendimentos;
DROP POLICY IF EXISTS atendimentos_delete_authenticated ON atendimentos;

-- 3) Políticas: somente usuário autenticado acessa dados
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

-- 4) Opcional: proteger também a tabela users local (se estiver em uso)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 5) Verificação final
SELECT
  t.schemaname,
  t.tablename,
  t.rowsecurity,
  (SELECT count(*) FROM pg_policies p WHERE p.tablename = t.tablename AND p.schemaname = t.schemaname) AS policy_count
FROM pg_tables t
WHERE t.schemaname = 'public'
  AND t.tablename IN ('pacientes', 'atendimentos', 'users')
ORDER BY t.tablename;
