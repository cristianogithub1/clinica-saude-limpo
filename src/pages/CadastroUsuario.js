import React, { useEffect, useRef, useState } from 'react';
import supabase from '../services/supabase';
import { Link } from 'react-router-dom';

const COOLDOWN_SECONDS = 60;

const CadastroUsuario = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const cooldownTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearInterval(cooldownTimerRef.current);
      }
    };
  }, []);

  const isRateLimitError = (authError) => {
    const messageText = (authError?.message || '').toLowerCase();

    return (
      Number(authError?.status) === 429 ||
      messageText.includes('too many requests') ||
      messageText.includes('rate limit')
    );
  };

  const startCooldown = (seconds = COOLDOWN_SECONDS) => {
    if (cooldownTimerRef.current) {
      clearInterval(cooldownTimerRef.current);
    }

    setCooldownSeconds(seconds);

    cooldownTimerRef.current = setInterval(() => {
      setCooldownSeconds((previous) => {
        if (previous <= 1) {
          clearInterval(cooldownTimerRef.current);
          cooldownTimerRef.current = null;
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
  };

  const handleCadastro = async (e) => {
    e.preventDefault();

    if (loading || cooldownSeconds > 0) {
      return;
    }

    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        if (isRateLimitError(signUpError)) {
          startCooldown(COOLDOWN_SECONDS);
          setError(`Muitas tentativas de cadastro em pouco tempo. Aguarde ${COOLDOWN_SECONDS}s e tente novamente.`);
        } else if (signUpError.message.includes('User already registered')) {
          setError('Este e-mail já está cadastrado.');
        } else {
          setError(`Erro ao cadastrar: ${signUpError.message}`);
        }
        return;
      }

      setMessage('Usuário cadastrado com sucesso! Verifique seu e-mail para confirmar o cadastro, depois faça login.');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError('Erro inesperado. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 480 }}>
      <h2 className="mb-4">Cadastrar Novo Usuário</h2>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}
      {cooldownSeconds > 0 && (
        <div className="alert alert-warning" role="status" aria-live="polite">
          Aguarde {cooldownSeconds}s para tentar novo cadastro.
        </div>
      )}

      <form onSubmit={handleCadastro}>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">E-mail</label>
          <input
            type="email"
            id="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label">Senha</label>
          <input
            type="password"
            id="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <div className="form-text">Mínimo 6 caracteres.</div>
        </div>

        <div className="mb-3">
          <label htmlFor="confirmPassword" className="form-label">Confirmar Senha</label>
          <input
            type="password"
            id="confirmPassword"
            className="form-control"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={loading || cooldownSeconds > 0}>
          {loading ? 'Cadastrando...' : cooldownSeconds > 0 ? `Tente novamente em ${cooldownSeconds}s` : 'Cadastrar'}
        </button>
      </form>

      <div className="mt-3 text-center">
        <Link to="/login">Já tem conta? Faça login</Link>
      </div>
    </div>
  );
};

export default CadastroUsuario;
