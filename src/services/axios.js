
import axios from 'axios';

// Cria uma instância do axios com a configuração base
const api = axios.create({
  baseURL: 'http://localhost:3000', // ou outra URL, se estiver usando outra porta ou hostname
});

// Adiciona um interceptor para incluir o token nas requisições autenticadas
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // Busca o token armazenado no localStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // Adiciona o token ao cabeçalho Authorization
  }
  return config; // Retorna a configuração atualizada
});

export default api; // Exporta a instância do axios

