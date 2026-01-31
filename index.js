import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database("financeiro.db");

// cria tabela
db.prepare(`
  CREATE TABLE IF NOT EXISTS lancamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT,
    descricao TEXT,
    valor REAL,
    data TEXT
  )
`).run();

/* listar */
app.get("/lancamentos", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM lancamentos ORDER BY data DESC, id DESC")
    .all();

  res.json(rows);
});

/* inserir */
app.post("/lancamentos", (req, res) => {
  const { tipo, descricao, valor, data } = req.body;

  if (!tipo || !descricao || !valor || !data) {
    return res.status(400).json({ erro: "Dados incompletos" });
  }

  const info = db.prepare(`
    INSERT INTO lancamentos (tipo, descricao, valor, data)
    VALUES (?, ?, ?, ?)
  `).run(tipo, descricao, valor, data);

  res.json({ id: info.lastInsertRowid });
});

/* remover */
app.delete("/lancamentos/:id", (req, res) => {
  db.prepare("DELETE FROM lancamentos WHERE id = ?")
    .run(req.params.id);

  res.json({ ok: true });
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log("API rodando na porta " + PORT);
});
