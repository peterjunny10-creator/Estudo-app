import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'estudo.db');
const db = new Database(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS materias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cor TEXT DEFAULT '#aa3bff',
    professor TEXT DEFAULT '',
    nota INTEGER NOT NULL CHECK(nota IN (1,2))
  );

  CREATE TABLE IF NOT EXISTS horarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    materia_id INTEGER NOT NULL,
    dia_semana TEXT NOT NULL CHECK(dia_semana IN ('segunda','terca','quarta','quinta','sexta','sabado')),
    hora_inicio TEXT NOT NULL,
    hora_fim TEXT NOT NULL,
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT DEFAULT '',
    materia_id INTEGER,
    data_entrega TEXT NOT NULL,
    concluida INTEGER DEFAULT 0,
    prioridade TEXT DEFAULT 'media' CHECK(prioridade IN ('baixa','media','alta')),
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS notas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    materia_id INTEGER NOT NULL,
    bimestre INTEGER NOT NULL CHECK(bimestre BETWEEN 1 AND 4),
    valor REAL NOT NULL CHECK(valor BETWEEN 0 AND 10),
    descricao TEXT DEFAULT '',
    FOREIGN KEY (materia_id) REFERENCES materias(id) ON DELETE CASCADE
  );
`);

// Seed matérias padrão
const count = db.prepare('SELECT COUNT(*) as c FROM materias').get();
if (count.c === 0) {
  const seed = db.prepare('INSERT INTO materias (nome, cor, professor, nota) VALUES (?, ?, ?, ?)');
  seed.run('Matemática', '#6366f1', '', 1);
  seed.run('Português', '#f43f5e', '', 1);
  seed.run('Ciências', '#10b981', '', 1);
  seed.run('História', '#f59e0b', '', 1);
  seed.run('Geografia', '#3b82f6', '', 1);
  seed.run('Inglês', '#8b5cf6', '', 1);
}

db.close();
console.log('Database created at:', dbPath);
