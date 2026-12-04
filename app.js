const path = require('path');
const express = require('express');
const router = require('./router');

const app = express();
const PORT = 3000;

// Middlewares globais
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use(router);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
