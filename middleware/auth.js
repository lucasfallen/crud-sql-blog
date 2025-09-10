// importa o banco de dados
const db = require('../db/database');

// função de autenticação
function auth(req, res, next) {
    //Pega o user_id do cabeçalho da requisição (simulação simples de autenticação/login)
    const { user_id } = req.headers;
    // Se não houver user_id, retorna erro 401 (não autorizado)
    if (!user_id) return res.status(401).json({ error: "Não autenticado" });

    // Busca o usuário no banco de dados pelo user_id
    db.get(`SELECT * FROM users WHERE id=?`, [user_id], (err, row) => {
        // Se houver erro ou usuário não encontrado, retorna erro 401 (não autorizado)
        if (err || !row) return res.status(401).json({ error: "Usuário inválido" });
        // Se usuário encontrado, adiciona ao request para uso nas rotas subsequentes
        req.user = row;
        // Chama a próxima função (middleware ou rota)
        next();
    });
}
//exporta o middleware para ser usado nas rotas
module.exports = auth;