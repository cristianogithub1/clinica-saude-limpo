const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;

const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

const envPath = path.resolve(process.cwd(), '.env.local');

function readEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('Arquivo .env.local nao encontrado.');
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const map = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    map[key] = value;
  }

  return map;
}

function isValidSupabaseUrl(value) {
  if (!value) return false;

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co');
  } catch {
    return false;
  }
}

async function checkDns(hostname) {
  try {
    const result = await dns.lookup(hostname);
    return { ok: true, detail: `${hostname} -> ${result.address}` };
  } catch (error) {
    return { ok: false, detail: `${hostname} (falha DNS: ${error.code || error.message})` };
  }
}

async function checkHealth(url, key) {
  try {
    const response = await fetch(`${url}/auth/v1/health`, {
      method: 'GET',
      headers: {
        apikey: key,
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        detail: `Health endpoint respondeu HTTP ${response.status}`,
      };
    }

    return { ok: true, detail: 'Health endpoint respondeu com sucesso.' };
  } catch (error) {
    return {
      ok: false,
      detail: `Falha ao chamar health endpoint: ${error.message}`,
    };
  }
}

async function run() {
  console.log('\nVerificacao automatica do Supabase\n');

  let env;
  try {
    env = readEnvLocal(envPath);
  } catch (error) {
    console.error(`${RED}ERRO${RESET} ${error.message}`);
    process.exit(1);
  }

  const url = env.REACT_APP_SUPABASE_URL;
  const key = env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

  if (!url) {
    console.error(`${RED}ERRO${RESET} REACT_APP_SUPABASE_URL ausente no .env.local`);
    process.exit(1);
  }

  if (!key) {
    console.error(`${RED}ERRO${RESET} REACT_APP_SUPABASE_PUBLISHABLE_KEY ausente no .env.local`);
    process.exit(1);
  }

  if (!isValidSupabaseUrl(url)) {
    console.error(`${RED}ERRO${RESET} URL invalida: ${url}`);
    console.log('Formato esperado: https://<project-ref>.supabase.co');
    process.exit(1);
  }

  const hostname = new URL(url).hostname;

  const dnsResult = await checkDns(hostname);
  if (dnsResult.ok) {
    console.log(`${GREEN}OK${RESET} DNS: ${dnsResult.detail}`);
  } else {
    console.log(`${RED}ERRO${RESET} DNS: ${dnsResult.detail}`);
  }

  const healthResult = await checkHealth(url, key);
  if (healthResult.ok) {
    console.log(`${GREEN}OK${RESET} Conectividade: ${healthResult.detail}`);
  } else {
    console.log(`${RED}ERRO${RESET} Conectividade: ${healthResult.detail}`);
  }

  if (dnsResult.ok && healthResult.ok) {
    console.log(`\n${GREEN}SUCESSO${RESET} URL e chave Supabase estao validas.`);
    process.exit(0);
  }

  console.log(`\n${YELLOW}ATENCAO${RESET} Corrija a URL/chave no .env.local e rode novamente.`);
  process.exit(1);
}

run();
