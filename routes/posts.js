// importa o express
const express = require('express');
// cria o roteador para agrupar as rotas de postagens
const router = express.Router();
// importa o banco de dados
const db = require('../db/database');
// importa o middleware de autenticação
const auth = require('../middleware/auth');
//criar postagem
router.post('/', auth, (req, res) => {
    // pega o título e conteúdo do corpo da requisição
    const { title, content } = req.body;
    // insere a postagem no banco de dados
    db.run(`INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)`,
        [req.user.id, title, content],
        function (err) {
            // se houver erro(ex: título já existe), retorna erro 400
            if (err) return res.status(400).json({ error: err.message });
            // se não houver erro, retorna a postagem criada
            res.json({ id: this.lastID, title, content, user: req.user.username });
        });
});

//listar postagens
router.get('/', (req, res) => {
    // pega todas as postagens do banco de dados
    // id, título, conteúdo, data de criação, nome do autor e número de curtidas
    db.all(`
        SELECT posts.id, posts.title, posts.content, posts.created_at, users.username,
        (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) as likes
        FROM posts
        JOIN users ON users.id = posts.user_id
        ORDER BY posts.created_at DESC
        `, [], (err, rows) => {
        // se houver erro, retorna erro 500

        if (err) return res.status(500).json({ error: err.message });
        // se não houver erro, retorna as postagens
        res.json(rows);
    });
});
// exporta o roteador para ser usado nas rotas
module.exports = router;