// importa o express
const express = require('express');
// cria uma instância do express
const app = express();
// Permite que o servidor entenda requisições em formato JSON no corpo da requisição
app.use(express.json());
// rota inicial /
app.get('/', (req, res) => {
    res.send('API do mini-blog');
});
// usa as rotas de usuários
app.use('/users', require('./routes/users'));
// usa as rotas de postagens
app.use('/posts', require('./routes/posts'));
// usa as rotas de comentários
app.use('/comments', require('./routes/comments'));
// usa as rotas de curtidas
app.use('/likes', require('./routes/likes'));

// exporta a instância do express
module.exports = app;
