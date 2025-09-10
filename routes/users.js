// importa o express
const express = require('express');
// cria o roteador para agrupar as rotas de usuários
const router = express.Router();

// importa o banco de dados
const db = require('../db/database');

// Cadastro
// cria a rota para cadastrar um novo usuário
router.post('/signup', (req, res) => {
    // pega o username e password do corpo da requisição
    const { username, password } = req.body;
    // insere o usuário no banco de dados
    db.run(`INSERT INTO users (username, password) VALUES (?, ?)`,
        [username, password],
        function (err) {
            // se houver erro(ex: username já existe), retorna erro 400
            if (err) return res.status(400).json({ error: err.message });
            // se não houver erro, retorna o usuário criado
            res.json({ id: this.lastID, username });
        });
});

// Login
router.post('/login', (req, res) => {
    // pega o username e password do corpo da requisição
    const { username, password } = req.body;
    // verifica se o usuário existe no banco de dados com o username e password
    db.get(`SELECT * FROM users WHERE username=? AND password=?`,
        [username, password],
        (err, row) => {
            // se houver erro, retorna erro 500
            if (err) return res.status(500).json({ error: err.message });
            // se o usuário não existir, retorna erro 401
            if (!row) return res.status(401).json({ error: "Credenciais inválidas" });
            // se o usuário existir, retorna o usuário
            res.json({ message: "Login ok", user_id: row.id });
        });
});

// Listar usuários
router.get('/', (req, res) => {
    // pega todos os usuários do banco de dados
    db.all(`SELECT * FROM users`, [], (err, rows) => {
        res.json(rows);
    });
});
// exporta o roteador para ser usado nas rotas
module.exports = router;