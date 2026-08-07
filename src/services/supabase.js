import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY

const isValidSupabaseUrl = (value) => {
  if (!value) return false

  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
  } catch {
    return false
  }
}

if (process.env.NODE_ENV !== 'production') {
  console.log('🔍 Supabase URL configurada:', !!supabaseUrl)
  console.log('🔍 Supabase key configurada:', !!supabaseKey)
}

if (!supabaseUrl || !supabaseKey) {
  const msg = '❌ ERRO CRÍTICO: Credenciais do Supabase não configuradas!\n' +
    'Verifique se o arquivo .env.local existe no diretório do projeto e contém as variáveis:\n' +
    '  REACT_APP_SUPABASE_URL=your-supabase-url\n' +
    '  REACT_APP_SUPABASE_PUBLISHABLE_KEY=your-publishable-key\n' +
    'Depois reinicie o servidor de desenvolvimento.'
  console.error(msg)
  // Lançamos um erro claro para interromper a inicialização e evitar o erro obscuro do cliente
  throw new Error(msg)
}

if (!isValidSupabaseUrl(supabaseUrl)) {
  const msg = '❌ ERRO CRÍTICO: REACT_APP_SUPABASE_URL inválida.\n' +
    'Use o formato: https://<project-ref>.supabase.co\n' +
    'Copie a URL oficial em Supabase Dashboard > Settings > API.'
  console.error(msg)
  throw new Error(msg)
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
})

export default supabase