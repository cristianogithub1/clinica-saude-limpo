// electron/main.js
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    icon: path.join(__dirname, 'assets', 'app-icon.png'), // Coloque aqui o caminho para seu ícone personalizado (PNG para desenvolvimento; para o instalador, usaremos o .ico)
    webPreferences: {
      nodeIntegration: true,      // ATENÇÃO: Ative isso somente se for necessário; veja as recomendações de segurança.
      contextIsolation: false,    // Ou configure conforme as melhores práticas de segurança do Electron.
    }
  });

  // Carrega o index.html gerado pelo build do React
  mainWindow.loadFile(path.join(__dirname, '../build/index.html'));

  // Opcional: Abre as ferramentas de desenvolvedor para debug
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // Em macOS, recria a janela se não houver nenhuma aberta
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // Encerra a aplicação no Windows e Linux quando todas as janelas forem fechadas
  if (process.platform !== 'darwin') app.quit();
});