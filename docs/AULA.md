Perfeito 🚀! Um **mini-blog** é um ótimo projeto didático: simples, mas com recursos suficientes para exercitar CRUD, relacionamentos e autenticação. Vou montar um **plano de aula completo e progressivo**.

---

# 📚 Aula Prática: Construindo um Mini-Blog com Express + SQLite

## 🎯 Objetivos

* Ensinar **conceitos fundamentais de banco relacional**: tabelas, relacionamentos, chaves estrangeiras.
* Criar uma aplicação **monolítica simples** em Node.js (CommonJS) + Express.
* Implementar **login/autenticação básica**.
* Criar recursos de **postagens, comentários e curtidas**.
* Diferenciar permissões de **usuário autenticado vs visitante**.

---

## 🛠️ Preparação do Projeto

### Estrutura de pastas

```
mini-blog/
│── db/
│   └── database.js       # conexão com banco
│── routes/
│   ├── users.js          # rotas de usuários (cadastro/login)
│   ├── posts.js          # rotas de postagens
│   ├── comments.js       # rotas de comentários
│   └── likes.js          # rotas de curtidas
│── middleware/
│   └── auth.js           # autenticação
│── app.js
│── server.js
```

### Instalação

```bash
mkdir mini-blog && cd mini-blog
npm init -y
npm install express sqlite3
```

---

## 🗄️ Banco de Dados

Arquivo: **db/database.js**

```js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db/app.db');

// Criar tabelas
db.serialize(() => {
  // Usuários
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )`);

  // Postagens
  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Comentários
  db.run(`CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER,
    user_id INTEGER,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Curtidas
  db.run(`CREATE TABLE IF NOT EXISTS likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER,
    user_id INTEGER,
    UNIQUE(post_id, user_id),
    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

module.exports = db;
```

---

## 🔑 Middleware de Autenticação

Arquivo: **middleware/auth.js**

```js
const db = require('../db/database');

function auth(req, res, next) {
  const { user_id } = req.headers; // autenticação simplificada
  if (!user_id) return res.status(401).json({ error: "Não autenticado" });

  db.get(`SELECT * FROM users WHERE id=?`, [user_id], (err, row) => {
    if (err || !row) return res.status(401).json({ error: "Usuário inválido" });
    req.user = row;
    next();
  });
}

module.exports = auth;
```

👉 Simplificação: em vez de tokens JWT, usamos `user_id` no header para didática. (Prof pode depois propor JWT como desafio).

---

## 🌐 Configuração do Express

Arquivo: **app.js**

```js
const express = require('express');
const app = express();

app.use(express.json());

app.use('/users', require('./routes/users'));
app.use('/posts', require('./routes/posts'));
app.use('/comments', require('./routes/comments'));
app.use('/likes', require('./routes/likes'));

module.exports = app;
```

Arquivo: **server.js**

```js
const app = require('./app');
app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));
```

---

## 👤 Rotas de Usuário

Arquivo: **routes/users.js**

```js
const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Cadastro
router.post('/signup', (req, res) => {
  const { username, password } = req.body;
  db.run(`INSERT INTO users (username, password) VALUES (?, ?)`,
    [username, password],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, username });
    });
});

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get(`SELECT * FROM users WHERE username=? AND password=?`,
    [username, password],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(401).json({ error: "Credenciais inválidas" });
      res.json({ message: "Login ok", user_id: row.id });
    });
});

module.exports = router;
```

---

## 📝 Rotas de Postagens

Arquivo: **routes/posts.js**

```js
const express = require('express');
const router = express.Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

// Criar postagem
router.post('/', auth, (req, res) => {
  const { title, content } = req.body;
  db.run(`INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)`,
    [req.user.id, title, content],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, title, content, user: req.user.username });
    });
});

// Listar postagens (com autor e total de curtidas)
router.get('/', (req, res) => {
  db.all(`
    SELECT posts.id, posts.title, posts.content, posts.created_at, users.username,
    (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) as likes
    FROM posts
    JOIN users ON users.id = posts.user_id
    ORDER BY posts.created_at DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
```

---

## 💬 Rotas de Comentários

Arquivo: **routes/comments.js**

```js
const express = require('express');
const router = express.Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

// Comentar em uma postagem
router.post('/:post_id', auth, (req, res) => {
  const { content } = req.body;
  db.run(`INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)`,
    [req.params.post_id, req.user.id, content],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, content, user: req.user.username });
    });
});

// Listar comentários de uma postagem
router.get('/:post_id', (req, res) => {
  db.all(`
    SELECT comments.id, comments.content, comments.created_at, users.username
    FROM comments
    JOIN users ON users.id = comments.user_id
    WHERE comments.post_id=?
    ORDER BY comments.created_at ASC
  `, [req.params.post_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
```

---

## 👍 Rotas de Curtidas

Arquivo: **routes/likes.js**

```js
const express = require('express');
const router = express.Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

// Curtir uma postagem
router.post('/:post_id', auth, (req, res) => {
  db.run(`INSERT INTO likes (post_id, user_id) VALUES (?, ?)`,
    [req.params.post_id, req.user.id],
    function (err) {
      if (err) return res.status(400).json({ error: "Já curtiu ou erro: " + err.message });
      res.json({ message: "Curtiu!" });
    });
});

// Remover curtida
router.delete('/:post_id', auth, (req, res) => {
  db.run(`DELETE FROM likes WHERE post_id=? AND user_id=?`,
    [req.params.post_id, req.user.id],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ removed: this.changes });
    });
});

module.exports = router;
```

---

## 🚀 Testando a Aplicação

1. Criar usuário: `POST /users/signup`
2. Login: `POST /users/login` → retorna `user_id`
3. Criar post (autenticado): `POST /posts` com `header: { user_id }`
4. Listar posts: `GET /posts`
5. Comentar em post: `POST /comments/:post_id` com `header: { user_id }`
6. Curtir post: `POST /likes/:post_id` com `header: { user_id }`

---

## 💡 Exercícios/Desafios para alunos

1. Criar rota `/posts/:id` que mostra **detalhes do post + comentários + número de curtidas**.
2. Implementar **edição e exclusão de postagens** (somente o autor pode).
3. Adicionar **hash de senha** (`bcrypt`).
4. Criar rota `/users/:id/posts` que lista postagens de um usuário específico.
5. Criar página HTML simples para consumir as rotas (formulários e listagem).

---

👉 Assim os alunos praticam:

* **CRUD completo** (usuários, posts, comentários).
* **Relacionamentos** (1-N e N-N com likes).
* **Autenticação e permissões básicas**.
* **Organização mínima de projeto**.

---

Quer que eu prepare também um **roteiro de fala para professor** (explicações e analogias para cada etapa) ou prefere que eu monte **um guia para os alunos seguirem passo a passo**?
