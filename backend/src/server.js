import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import pg from 'pg';

const { Pool } = pg;

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

async function ensureSchema() {
  await pool.query(`
    create table if not exists notes (
      id serial primary key,
      body text not null,
      created_at timestamptz not null default now()
    )
  `);
}

app.get('/health', async (_req, res) => {
  try {
    await pool.query('select 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/notes', async (_req, res) => {
  const result = await pool.query(
    'select id, body, created_at from notes order by created_at desc'
  );
  res.json(result.rows);
});

app.post('/notes', async (req, res) => {
  const body = String(req.body?.body || '').trim();

  if (!body) {
    res.status(400).json({ error: 'Note body is required.' });
    return;
  }

  const result = await pool.query(
    'insert into notes (body) values ($1) returning id, body, created_at',
    [body]
  );

  res.status(201).json(result.rows[0]);
});

app.delete('/notes/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'A numeric note id is required.' });
    return;
  }

  await pool.query('delete from notes where id = $1', [id]);
  res.status(204).send();
});

ensureSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`Notes API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Unable to initialize database schema:', error);
    process.exit(1);
  });
