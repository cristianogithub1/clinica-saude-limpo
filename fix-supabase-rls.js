#!/usr/bin/env node

/**
 * Script para corrigir RLS no Supabase
 * Uso: node fix-supabase-rls.js <service_role_key>
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const loadSupabaseUrl = () => {
  const envPath = path.resolve(process.cwd(), '.env.local');

  try {
    if (!fs.existsSync(envPath)) {
      return '';
    }

    const content = fs.readFileSync(envPath, 'utf8');
    const line = content
      .split(/\r?\n/)
      .find((item) => item.trim().startsWith('REACT_APP_SUPABASE_URL='));

    if (!line) {
      return '';
    }

    return line.split('=')[1]?.trim() || '';
  } catch {
    return '';
  }
};

const SUPABASE_URL = loadSupabaseUrl();

const getSupabaseHostname = () => {
  if (!SUPABASE_URL) return '';

  try {
    return new URL(SUPABASE_URL).hostname;
  } catch {
    return '';
  }
};
const SQL_QUERIES = [
  `ALTER TABLE IF EXISTS pacientes ENABLE ROW LEVEL SECURITY;`,
  `ALTER TABLE IF EXISTS atendimentos ENABLE ROW LEVEL SECURITY;`,
  `DROP POLICY IF EXISTS pacientes_select_authenticated ON pacientes;
   DROP POLICY IF EXISTS pacientes_insert_authenticated ON pacientes;
   DROP POLICY IF EXISTS pacientes_update_authenticated ON pacientes;
   DROP POLICY IF EXISTS pacientes_delete_authenticated ON pacientes;`,
  `DROP POLICY IF EXISTS atendimentos_select_authenticated ON atendimentos;
   DROP POLICY IF EXISTS atendimentos_insert_authenticated ON atendimentos;
   DROP POLICY IF EXISTS atendimentos_update_authenticated ON atendimentos;
   DROP POLICY IF EXISTS atendimentos_delete_authenticated ON atendimentos;`,
  `CREATE POLICY pacientes_select_authenticated
     ON pacientes FOR SELECT TO authenticated USING (true);
   CREATE POLICY pacientes_insert_authenticated
     ON pacientes FOR INSERT TO authenticated WITH CHECK (true);
   CREATE POLICY pacientes_update_authenticated
     ON pacientes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
   CREATE POLICY pacientes_delete_authenticated
     ON pacientes FOR DELETE TO authenticated USING (true);`,
  `CREATE POLICY atendimentos_select_authenticated
     ON atendimentos FOR SELECT TO authenticated USING (true);
   CREATE POLICY atendimentos_insert_authenticated
     ON atendimentos FOR INSERT TO authenticated WITH CHECK (true);
   CREATE POLICY atendimentos_update_authenticated
     ON atendimentos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
   CREATE POLICY atendimentos_delete_authenticated
     ON atendimentos FOR DELETE TO authenticated USING (true);`
];

async function executarSQL(sql, serviceRoleKey) {
  return new Promise((resolve, reject) => {
    const hostname = getSupabaseHostname();

    if (!hostname) {
      reject(new Error('REACT_APP_SUPABASE_URL inválida ou ausente no .env.local'));
      return;
    }

    const data = JSON.stringify({
      query: sql
    });

    const options = {
      hostname,
      port: 443,
      path: '/rest/v1/rpc/exec_sql',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve({ success: true, status: res.statusCode, data: responseData });
        } else {
          reject({ 
            error: true, 
            status: res.statusCode, 
            message: responseData 
          });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(data);
    req.end();
  });
}

async function main() {
  console.log('🔧 Configurando RLS seguro no Supabase...\n');

  const serviceRoleKey = process.argv[2];

  if (!serviceRoleKey) {
    console.log('❌ Erro: Service Role Key não fornecida!\n');
    console.log('📋 Instruções:');
    console.log('1. Vá para: https://app.supabase.com');
    console.log('2. Selecione seu projeto: pohbhhrfheojhaophhyb');
    console.log('3. Vá para: Settings → API');
    console.log('4. Copie a chave "service_role"');
    console.log('5. Execute: node fix-supabase-rls.js <sua_service_role_key>\n');
    process.exit(1);
  }

  if (!getSupabaseHostname()) {
    console.log('❌ Erro: REACT_APP_SUPABASE_URL ausente ou inválida no .env.local\n');
    console.log('Exemplo esperado: REACT_APP_SUPABASE_URL=https://<project-ref>.supabase.co\n');
    process.exit(1);
  }

  try {
    for (let i = 0; i < SQL_QUERIES.length; i++) {
      const query = SQL_QUERIES[i];
      console.log(`⏳ Executando query ${i + 1}/${SQL_QUERIES.length}...`);
      
      const result = await executarSQL(query, serviceRoleKey);
      console.log(`✅ Query ${i + 1} executada com sucesso!\n`);
    }

    console.log('✅ RLS seguro configurado com sucesso!');
    console.log('📌 Próximo passo: validar login e testar CRUD no app.\n');

  } catch (error) {
    console.error('❌ Erro ao executar queries:');
    console.error(error);
    console.log('\n⚠️  Se você não tem a service_role key, execute o SQL manualmente:');
    console.log('1. Vá até o SQL Editor no Supabase');
    console.log('2. Cole o conteúdo do arquivo: RLS_FIX.sql');
    console.log('3. Clique em RUN\n');
  }
}

main();
