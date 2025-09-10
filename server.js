// importa o aplicação configurada no app.js
const app = require('./app');

// inicia o servidor na porta 3000
app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));
