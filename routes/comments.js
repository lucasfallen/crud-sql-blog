// importa o express
const express = require('express');
// cria o roteador para agrupar as rotas de comentários
const router = express.Router();
// importa o banco de dados
const db = require('../db/database');
// importa o middleware de autenticação
const auth = require('../middleware/auth');

// Comentar em uma postagem
router.post('/:post_id', auth, (req, res) => {
    const { content } = req.body;
    // insere o comentário no banco de dados
    db.run(`INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)`,
        [req.params.post_id, req.user.id, content],
        function (err) {
            // se houver erro(ex: conteúdo muito longo), retorna erro 400
            if (err) return res.status(400).json({ error: err.message });
            // se não houver erro, retorna o comentário criado
            res.json({ id: this.lastID, content, user: req.user.username });
        });
});

// Listar comentários de uma postagem
router.get('/:post_id', (req, res) => {
    // pega todos os comentários da postagem do banco de dados
    db.all(`
        SELECT comments.id, comments.content, comments.created_at, users.username
        FROM comments
        JOIN users ON users.id = comments.user_id
        WHERE comments.post_id=?
        ORDER BY comments.created_at ASC
    `, [req.params.post_id], (err, rows) => {
        // se houver erro, retorna erro 500
        if (err) return res.status(500).json({ error: err.message });
        // se não houver erro, retorna os comentários
        res.json(rows);
    });
});

//deletar comentário
router.delete('/:post_id', auth, (req, res) => {
    db.run(`DELETE FROM comments WHERE id=? AND user_id=?`, 
        [req.params.post_id, req.user.id], 
        function (err) {
            if (err) return res.status(400).json({ error: err.message });
            if (this.changes === 0) return res.status(400).json({ error: "Comentário não encontrado" });
        res.json({ removed: this.changes });    
    });
});
// exporta o roteador para ser usado nas rotas
module.exports = router;