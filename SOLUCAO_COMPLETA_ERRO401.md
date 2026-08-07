# Solucao Completa e Segura - Erro 401 Supabase

## O que foi padronizado
1. Rotas clinicas protegidas por autenticacao no frontend.
2. Estrategia de RLS segura (habilitado + policies para `authenticated`).
3. Testes automatizados para login, rota privada e fluxos principais de paciente.

## Fluxo recomendado para correcao
1. Validar variaveis de ambiente do Supabase.
2. Executar [RLS_FIX.sql](RLS_FIX.sql).
3. Confirmar que `rowsecurity` esta `true` e politicas existem.
4. Testar login e operacoes CRUD no app.

## SQL de validacao final
```sql
SELECT
  t.schemaname,
  t.tablename,
  t.rowsecurity,
  (SELECT count(*) FROM pg_policies p WHERE p.tablename = t.tablename AND p.schemaname = t.schemaname) AS policy_count
FROM pg_tables t
WHERE t.schemaname = 'public'
  AND t.tablename IN ('pacientes', 'atendimentos')
ORDER BY t.tablename;
```

Resultado esperado:
1. `rowsecurity = true`
2. `policy_count >= 4` por tabela

## Anti-padroes que devem ser evitados
1. `ALTER TABLE ... DISABLE ROW LEVEL SECURITY` em ambiente real.
2. Uso da `service_role` no frontend.
3. Exposicao de credenciais em logs publicos.

## Proximas acoes de seguranca
1. Separar politicas por perfil de usuario (por exemplo, operador, gestor).
2. Adicionar auditoria de alteracoes em tabelas clinicas.
3. Habilitar revisao periodica de chaves e sessoes.
