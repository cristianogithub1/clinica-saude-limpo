const { exec } = require('child_process');
const path = require('path');

// Caminhos do backend e frontend
const backendPath = path.join(__dirname, 'backend', 'server.js');
const frontendPath = path.join(__dirname, 'frontend');

// Iniciar o backend
const backend = exec(`node ${backendPath}`, (err, stdout, stderr) => {
    if (err) console.error(`Erro no backend: ${stderr}`);
    else console.log(`Backend iniciado: ${stdout}`);
});

// Iniciar o frontend
const frontend = exec(`npm start --prefix ${frontendPath}`, (err, stdout, stderr) => {
    if (err) console.error(`Erro no frontend: ${stderr}`);
    else console.log(`Frontend iniciado: ${stdout}`);
});
