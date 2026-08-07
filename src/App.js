import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import CadastroPaciente from './pages/CadastroPaciente';
import ListagemPacientes from './pages/ListagemPacientes';
import RegistroAtendimento from './pages/RegistroAtendimento';
import HistoricoPaciente from './pages/HistoricoPaciente';
import NotFound from './pages/NotFound';
import VisualizarAtendimento from './pages/VisualizarAtendimento'; // Adicionado: Importa o novo componente VerificarAtendimento
import { ToastContainer } from 'react-toastify'; // Importa o ToastContainer para notificações
import 'react-toastify/dist/ReactToastify.css'; // Importa o CSS do Toastify para estilizar as notificações
import Login from './pages/Login';
import CadastroUsuario from './pages/CadastroUsuario';
import Dashboard from './pages/Dashboard';
import PrivateRoute from './components/PrivateRoute';
import Atendimentos from './pages/Atendimentos'; // Novo componente
import SupabaseConfigurador from './components/SupabaseConfigurador'; // Diagnóstico do Supabase
import supabase from './services/supabase';




const App = () => {
  const [userEmail, setUserEmail] = useState('');
  const showSupabaseDiagnostico = process.env.NODE_ENV !== 'production';

  useEffect(() => {
    let mounted = true;

    const syncSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setUserEmail(data?.session?.user?.email || '');
    };

    syncSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email || '');
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Nao foi possivel sair da conta. Tente novamente.');
      console.error(error);
      return;
    }

    setUserEmail('');
    alert('Sessao encerrada com sucesso.');
    window.location.assign('/login');
  };

  return (
    <Router>
      <div>
        {/* Barra de Navegação */}
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm py-3">
          <div className="container-fluid">
            <Link className="navbar-brand fw-bold text-primary" to="/">
              Clínica Saúde
            </Link>

            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#mainNavbar"
              aria-controls="mainNavbar"
              aria-expanded="false"
              aria-label="Alternar navegação"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="mainNavbar">
              <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-2">
                <li className="nav-item">
                  <Link className="nav-link text-secondary" to="/">Cadastro</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-secondary" to="/pacientes">Listagem</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-secondary" to="/atendimentos">Atendimentos</Link>
                </li>
              </ul>

              <div className="d-flex align-items-center gap-2">
                {userEmail ? (
                  <span className="small text-muted">{userEmail}</span>
                ) : (
                  <Link className="btn btn-outline-primary btn-sm" to="/login">
                    Entrar
                  </Link>
                )}
                <Link className="btn btn-primary btn-sm" to="/dashboard">
                  Dashboard
                </Link>
                {userEmail && (
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleSignOut}>
                    Sair
                  </button>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Toastify Container para notificações */}
        <ToastContainer
          position="top-right"
          autoClose={5000} // Fecha automaticamente após 5 segundos

          hideProgressBar={false} // Exibe a barra de progresso
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />

        {/* Componente de Diagnóstico do Supabase */}
        {showSupabaseDiagnostico && <SupabaseConfigurador />}

        {/* Configuração de Rotas */}
        <Routes>

          <Route path="/login" element={<Login />} />
          <Route path="/cadastro-usuario" element={<CadastroUsuario />} />
          <Route
            path="/pacientes/:id/atendimentos/:atendimentoId"
            element={
              <PrivateRoute>
                <VisualizarAtendimento />
              </PrivateRoute>
            }
          />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <CadastroPaciente />
              </PrivateRoute>
            }
          />
          <Route
            path="/atendimentos"
            element={
              <PrivateRoute>
                <Atendimentos />
              </PrivateRoute>
            }
          />
          <Route
            path="/pacientes"
            element={
              <PrivateRoute>
                <ListagemPacientes />
              </PrivateRoute>
            }
          />
          <Route
            path="/pacientes/:id/atendimentos/:atendimentoId/visualizar"
            element={
              <PrivateRoute>
                <VisualizarAtendimento />
              </PrivateRoute>
            }
          />
          <Route
            path="/pacientes/:id/atendimentos/:atendimentoId/editar"
            element={
              <PrivateRoute>
                <RegistroAtendimento />
              </PrivateRoute>
            }
          />
          <Route
            path="/pacientes/:id/atendimentos"
            element={
              <PrivateRoute>
                <RegistroAtendimento />
              </PrivateRoute>
            }
          />
          <Route
            path="/pacientes/:id/historico"
            element={
              <PrivateRoute>
                <HistoricoPaciente />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute> {/* Protege a rota do Dashboard */}
                <Dashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
