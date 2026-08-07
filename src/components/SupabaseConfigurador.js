import React, { useEffect, useState } from 'react';
import supabase from '../services/supabase';

/**
 * Componente que diagnostica e exibe informações do Supabase
 * Deve ser usado uma única vez na raiz do app
 */
const SupabaseConfigurador = () => {
  const [diagnostico, setDiagnostico] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const isAuthRoute = ['/login', '/cadastro-usuario'].includes(window.location.pathname);

  useEffect(() => {
    realizarDiagnostico();
  }, []);

  const realizarDiagnostico = async () => {
    try {
      console.group('🔍 DIAGNÓSTICO AUTOMÁTICO DO SUPABASE');

      const url = process.env.REACT_APP_SUPABASE_URL;
      const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

      console.log('✓ URL:', url ? '✅ Configurada' : '❌ Faltando');
      console.log('✓ Key:', key ? '✅ Configurada' : '❌ Faltando');

      const resultado = {
        url: !!url,
        key: !!key,
        conectividade: { ok: true, erro: '' },
        tabelas: {}
      };

      if (!url || !key) {
        console.error('❌ Credenciais não configuradas!');
        setDiagnostico(resultado);
        setMostrarModal(true);
        setLoading(false);
        console.groupEnd();
        return;
      }

      // Teste rápido de conectividade: evita spam de erros quando host está inválido
      try {
        const response = await fetch(`${url}/auth/v1/health`, {
          method: 'GET',
          headers: {
            apikey: key,
          },
        });

        if (!response.ok) {
          resultado.conectividade = {
            ok: false,
            erro: `Falha de conectividade com Supabase (HTTP ${response.status}).`,
          };
          setDiagnostico(resultado);
          if (!isAuthRoute) {
            setMostrarModal(true);
          }
          console.error('❌ Falha no endpoint de health do Supabase:', response.status);
          console.groupEnd();
          return;
        }
      } catch (error) {
        resultado.conectividade = {
          ok: false,
          erro: 'Nao foi possivel conectar ao Supabase. Verifique a URL do projeto no .env.local (host pode estar invalido) e sua internet.',
        };
        setDiagnostico(resultado);
        if (!isAuthRoute) {
          setMostrarModal(true);
        }
        console.error('❌ Erro de rede ao conectar no Supabase:', error.message);
        console.groupEnd();
        return;
      }

      // Testar cada tabela principal usada pelo app
      const tabelas = ['pacientes', 'atendimentos'];

      for (const tabela of tabelas) {
        try {
          console.log(`\n📋 Testando tabela: ${tabela}`);
          
          const { error, status } = await supabase
            .from(tabela)
            .select('*', { count: 'exact', head: true });

          if (error) {
            console.error(`  ❌ Erro (${error.code}):`, error.message);
            resultado.tabelas[tabela] = {
              acessivel: false,
              erro: error.message,
              codigo: error.code,
              status: status
            };
          } else {
            console.log(`  ✅ Acessível`);
            resultado.tabelas[tabela] = { acessivel: true };
          }
        } catch (e) {
          console.error(`  ❌ Exceção:`, e.message);
          resultado.tabelas[tabela] = { acessivel: false, erro: e.message };
        }
      }

      setDiagnostico(resultado);

      const tabelaComErro = Object.values(resultado.tabelas).some((info) => info.acessivel === false);
      if (tabelaComErro) {
        if (!isAuthRoute) {
          setMostrarModal(true);
        }
        console.error('\n⚠️  PROBLEMA DETECTADO: alguma tabela está inacessível!');
      }

      console.groupEnd();
    } catch (error) {
      console.error('Erro no diagnóstico:', error);
      setDiagnostico({ erro: error.message });
      if (!isAuthRoute) {
        setMostrarModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;

  // Só mostrar modal se houver problema
  if (!mostrarModal || !diagnostico) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '30px',
          maxWidth: '600px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}
      >
        <h2 style={{ color: '#d32f2f', marginBottom: '20px' }}>
          ⚠️ Problema Detectado no Supabase
        </h2>

        {diagnostico.conectividade && !diagnostico.conectividade.ok && (
          <div style={{
            backgroundColor: '#fff3cd',
            border: '1px solid #ffecb5',
            borderRadius: '4px',
            padding: '12px',
            marginBottom: '20px',
            color: '#664d03'
          }}>
            <strong>Falha de conectividade:</strong>
            <p style={{ margin: '8px 0 0 0' }}>{diagnostico.conectividade.erro}</p>
          </div>
        )}

        <h3 style={{ marginTop: '20px', marginBottom: '10px' }}>📊 Diagnóstico Detalhado:</h3>

        {diagnostico.url ? (
          <p style={{ color: '#4caf50' }}>✅ URL do Supabase: Configurada</p>
        ) : (
          <p style={{ color: '#d32f2f' }}>❌ URL do Supabase: NÃO CONFIGURADA</p>
        )}

        {diagnostico.key ? (
          <p style={{ color: '#4caf50' }}>✅ Chave do Supabase: Configurada</p>
        ) : (
          <p style={{ color: '#d32f2f' }}>❌ Chave do Supabase: NÃO CONFIGURADA</p>
        )}

        {diagnostico.tabelas && Object.keys(diagnostico.tabelas).length > 0 && (
          <div>
            <h4 style={{ marginTop: '15px', marginBottom: '10px' }}>Tabelas:</h4>
            {Object.entries(diagnostico.tabelas).map(([tabela, info]) => (
              <div key={tabela} style={{ marginBottom: '8px', marginLeft: '10px' }}>
                {info.acessivel ? (
                  <p style={{ color: '#4caf50', margin: 0 }}>✅ {tabela}</p>
                ) : (
                  <div>
                    <p style={{ color: '#d32f2f', margin: '0 0 5px 0' }}>❌ {tabela}</p>
                    <p style={{ color: '#666', margin: 0, fontSize: '12px' }}>{info.erro}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '30px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={realizarDiagnostico}
            style={{
              padding: '10px 20px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🔄 Verificar Novamente
          </button>
          <button
            onClick={() => setMostrarModal(false)}
            style={{
              padding: '10px 20px',
              backgroundColor: '#bdbdbd',
              color: 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default SupabaseConfigurador;
