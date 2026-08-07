# Guia Seguro - Resolver Erro 401 no Supabase

## Causa mais comum
Erro 401 neste projeto quase sempre ocorre quando:
1. Sessao de usuario esta ausente ou expirada.
2. RLS esta habilitado sem politicas para `authenticated`.
3. Variaveis de ambiente do Supabase estao ausentes.

## Passo 1 - Verifique variaveis de ambiente
Confirme `.env.local`:

```env
REACT_APP_SUPABASE_URL=https://SEU-PROJETO.supabase.co
REACT_APP_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Reinicie o frontend apos qualquer alteracao.

## Passo 2 - Aplique RLS seguro (nao desabilitar)
No SQL Editor do Supabase, execute o arquivo [QUICK_FIX.sql](QUICK_FIX.sql) ou [RLS_FIX.sql](RLS_FIX.sql).

Esses scripts:
1. Mantem `ROW LEVEL SECURITY` habilitado.
2. Criam politicas para perfil `authenticated`.
3. Evitam acesso anonimo aos dados clinicos.

## Passo 3 - Teste login e sessao
1. Faca login com usuario valido.
2. Acesse paginas protegidas (`/`, `/pacientes`, `/atendimentos`).
3. Se houver redirecionamento para login, refaca autenticacao.

## Passo 4 - Validar leitura e gravacao
1. Cadastre um paciente.
2. Liste pacientes.
3. Registre atendimento.
4. Edite atendimento.

## Verificacoes SQL uteis
```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('pacientes', 'atendimentos');
```

```sql
SELECT schemaname, tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('pacientes', 'atendimentos')
ORDER BY tablename, policyname;
```

## Importante
Nao use scripts que desabilitam RLS em producao. Isso expoe dados sensiveis e quebra requisitos basicos de seguranca.
