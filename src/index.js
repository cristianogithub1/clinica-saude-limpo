import React from 'react';
import ReactDOM from 'react-dom/client';

import './colors.css';
import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App';
import reportWebVitals from './reportWebVitals';

// --- Renderiza a aplicação React ---
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Relatórios de performance (opcional)
reportWebVitals();

// ---------------------------------------------------------------------------
// Injeta estilos e elementos de background/watermark em runtime.
// Usamos process.env.PUBLIC_URL para referenciar arquivos dentro de /public
// sem que o bundler tente resolver paths durante o build.
// ---------------------------------------------------------------------------
function injectBackgroundAndWatermark() {
  try {
    const publicUrl = process.env.PUBLIC_URL || '';
    const bgUrl = `${publicUrl}/logo.reference.png`;

    // Background global (opacidade leve)
    const bgCss = `
      body::before {
        content: "";
        position: fixed;
        inset: 0;
        background-image: url("${bgUrl}");
        background-repeat: no-repeat;
        background-position: center center;
        background-size: contain;
        opacity: 0.06;
        pointer-events: none;
        z-index: -1;
      }
    `;
    const bgStyle = document.createElement('style');
    bgStyle.setAttribute('data-injected-bg', 'true');
    bgStyle.innerHTML = bgCss;
    document.head.appendChild(bgStyle);

    // Marca d'água: elemento <img> controlado por CSS para exibir em tela e impressão
    const watermark = document.createElement('img');
    watermark.src = bgUrl;
    watermark.alt = 'Watermark';
    watermark.className = 'print-watermark';
    // Começa hidden, a visibilidade será ativada pela CSS injetada
    watermark.style.display = 'none';
    document.body.appendChild(watermark);

    const watermarkCss = `
      .print-watermark {
        display: block !important;
        position: fixed !important;
        left: 16px !important;
        bottom: 16px !important;
        width: 120px !important;
        height: auto !important;
        opacity: 0.12 !important;
        pointer-events: none !important;
        z-index: 9999 !important;
      }
      @media print {
        .print-watermark {
          left: 12mm !important;
          bottom: 12mm !important;
          width: 50mm !important;
          opacity: 0.12 !important;
        }
      }
    `;
    const watermarkStyle = document.createElement('style');
    watermarkStyle.setAttribute('data-injected-print-watermark', 'true');
    watermarkStyle.innerHTML = watermarkCss;
    document.head.appendChild(watermarkStyle);
  } catch (err) {
    // Não interromper a aplicação se ocorrer erro; logamos para depuração
    // eslint-disable-next-line no-console
    console.warn('Falha ao injetar background/watermark:', err);
  }
}

// Executa a injeção após o carregamento inicial
injectBackgroundAndWatermark();
