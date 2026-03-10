import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('ndx.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS history (
    id TEXT PRIMARY KEY,
    network TEXT,
    volume TEXT,
    price INTEGER,
    phone TEXT,
    date TEXT
  );
  
  CREATE TABLE IF NOT EXISTS wallet (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    balance INTEGER DEFAULT 0
  );
  
  INSERT OR IGNORE INTO wallet (id, balance) VALUES (1, 0);
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/history', (req, res) => {
    const history = db.prepare('SELECT * FROM history ORDER BY date DESC LIMIT 20').all();
    res.json(history);
  });

  app.post('/api/history', (req, res) => {
    const { id, network, volume, price, phone, date } = req.body;
    db.prepare('INSERT INTO history (id, network, volume, price, phone, date) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, network, volume, price, phone, date);
    res.json({ status: 'ok' });
  });

  app.get('/api/wallet', (req, res) => {
    const row = db.prepare('SELECT balance FROM wallet WHERE id = 1').get() as { balance: number };
    res.json({ balance: row.balance });
  });

  app.post('/api/wallet/topup', (req, res) => {
    const { amount } = req.body;
    db.prepare('UPDATE wallet SET balance = balance + ? WHERE id = 1').run(amount);
    const row = db.prepare('SELECT balance FROM wallet WHERE id = 1').get() as { balance: number };
    res.json({ balance: row.balance });
  });

  app.post('/api/wallet/pay', (req, res) => {
    const { amount } = req.body;
    const row = db.prepare('SELECT balance FROM wallet WHERE id = 1').get() as { balance: number };
    if (row.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    db.prepare('UPDATE wallet SET balance = balance - ? WHERE id = 1').run(amount);
    const newRow = db.prepare('SELECT balance FROM wallet WHERE id = 1').get() as { balance: number };
    res.json({ balance: newRow.balance });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
