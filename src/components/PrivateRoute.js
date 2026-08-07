import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import supabase from '../services/supabase';

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setIsAuthenticated(!!data?.session);
      } catch (error) {
        if (!mounted) return;
        console.error('Falha ao validar sessão no PrivateRoute:', error);
        setIsAuthenticated(false);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return <div className="container mt-4">Verificando sessão...</div>;
  }

  if (!isAuthenticated) {
    console.log('❌ Acesso negado: Usuário não logado');
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  console.log('✅ Acesso permitido: Usuário logado');
  return children;
};

export default PrivateRoute;
