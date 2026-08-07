import supabase from './supabase'

export const diagnosticoSupabase = async () => {
  console.group('🔍 DIAGNÓSTICO DO SUPABASE')
  
  // 1. Verificar credenciais
  console.log('1️⃣  Verificando credenciais...')
  const url = process.env.REACT_APP_SUPABASE_URL
  const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY
  
  console.log(`   URL: ${url ? '✅ Configurada' : '❌ Faltando'}`)
  console.log(`   Chave: ${key ? '✅ Configurada' : '❌ Faltando'}`)
  
  if (!url || !key) {
    console.error('❌ Credenciais não carregadas. Verifique .env.local')
    console.groupEnd()
    return false
  }
  
  // 2. Testar conexão com tabela pacientes
  console.log('\n2️⃣  Testando conexão com tabela pacientes...')
  try {
    const { data, error, status } = await supabase
      .from('pacientes')
      .select('count()', { count: 'exact', head: true })
    
    if (error) {
      console.error(`   ❌ Erro: ${error.message}`)
      console.error(`   Código: ${error.code}`)
      console.error(`   Status: ${status}`)
      console.error(`   Detalhes:`, error)
    } else {
      console.log(`   ✅ Pacientes acessível (${data?.count || 0} registros)`)
    }
  } catch (error) {
    console.error('   ❌ Exceção:', error.message)
  }
  
  // 3. Testar conexão com tabela atendimentos
  console.log('\n3️⃣  Testando conexão com tabela atendimentos...')
  try {
    const { data, error, status } = await supabase
      .from('atendimentos')
      .select('count()', { count: 'exact', head: true })
    
    if (error) {
      console.error(`   ❌ Erro: ${error.message}`)
      console.error(`   Código: ${error.code}`)
      console.error(`   Status: ${status}`)
      console.error(`   Detalhes:`, error)
    } else {
      console.log(`   ✅ Atendimentos acessível (${data?.count || 0} registros)`)
    }
  } catch (error) {
    console.error('   ❌ Exceção:', error.message)
  }
  
  // 4. Tentativa de insert simples em atendimentos
  console.log('\n4️⃣  Testando INSERT em atendimentos...')
  try {
    const testData = {
      paciente_id: 999999, // ID fictício para teste
      data: '2024-01-01',
      horario: '10:00',
      atendente: 'TESTE',
    }
    
    const { data, error, status } = await supabase
      .from('atendimentos')
      .insert([testData])
      .select()
    
    if (error) {
      console.error(`   ❌ Erro: ${error.message}`)
      console.error(`   Código: ${error.code}`)
      console.error(`   Status: ${status}`)
      console.error(`   Hint: ${error.hint}`)
    } else {
      console.log(`   ✅ INSERT funcionando!`)
      // Limpar o teste se funcionou
      if (data?.[0]?.id) {
        await supabase.from('atendimentos').delete().eq('id', data[0].id)
        console.log('   ✅ Registro de teste removido')
      }
    }
  } catch (error) {
    console.error('   ❌ Exceção:', error.message)
  }
  
  console.groupEnd()
}
