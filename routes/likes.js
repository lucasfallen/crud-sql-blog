// importa o express
const express = require('express'); 
// cria o roteador para agrupar as rotas de curtidas
const router = express.Router();
// importa o banco de dados
const db = require('../db/database');
// importa o middleware de autenticação
const auth = require('../middleware/auth');

// Curtir uma postagem
router.post('/:post_id', auth, (req, res) => {
    db.run(`INSERT INTO likes (post_id, user_id) VALUES (?, ?)`, // insere a curtida no banco de dados
        [req.params.post_id, req.user.id],
        function (err) {
            if (err) return res.status(400).json({ error: "Já curtiu ou erro: " + err.message }); // se houver erro(ex: já curtiu), retorna erro 400
            res.json({ message: "Curtiu!" }); // se não houver erro, retorna a mensagem de curtida
        });
});

// Remover curtida
router.delete('/:post_id', auth, (req, res) => {
    db.run(`DELETE FROM likes WHERE post_id=? AND user_id=?`, // remove a curtida no banco de dados
        [req.params.post_id, req.user.id],
        function (err) {
            if (err) return res.status(400).json({ error: err.message }); // se houver erro(ex: não curtiu), retorna erro 400
            res.json({ removed: this.changes }); // se não houver erro, retorna a mensagem de remoção
        });
});
// exporta o roteador para ser usado nas rotas
module.exports = router;