import React, { useEffect, useState } from 'react';
import supabase from '../services/supabase'; // Cliente Supabase
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const navigate = useNavigate(); // Para redirecionamento

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        navigate('/');
      }
    };

    checkSession();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert('Erro ao fazer login. Verifique e-mail e senha.');
        console.error(error);
        return;
      }

      alert('Login realizado com sucesso!');
      navigate('/');
    } catch (error) {
      alert('Erro ao fazer login. Tente novamente.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordRecovery = async () => {
    if (!email) {
      alert('Informe seu e-mail para recuperar a senha.');
      return;
    }

    setRecovering(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });

      if (error) {
        alert('Nao foi possivel enviar o e-mail de recuperacao.');
        console.error(error);
        return;
      }

      alert('Enviamos um link de recuperacao para o seu e-mail.');
    } catch (error) {
      alert('Erro ao solicitar recuperacao de senha.');
      console.error(error);
    } finally {
      setRecovering(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <div className="mb-3">
          <label htmlFor="email">Usuário (e-mail)</label>
          <input
            type="email"
            id="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="password">Senha</label>
          <input
            type="password"
            id="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <button
          type="button"
          className="btn btn-link"
          onClick={handlePasswordRecovery}
          disabled={recovering}
        >
          {recovering ? 'Enviando e-mail...' : 'Esqueci minha senha'}
        </button>
      </form>
      <div className="mt-3 text-center">
        <Link to="/cadastro-usuario">Não tem conta? Cadastre-se</Link>
      </div>
    </div>
  );
};

export default Login;
