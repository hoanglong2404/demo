import express from 'express';
import { Pool } from 'pg';

function createMemoryStore() {
  const entries = [];
  return {
    async addScore(name, score) {
      entries.push({ name, score });
      entries.sort((a, b) => b.score - a.score);
      if (entries.length > 10) {
        entries.length = 10;
      }
    },
    async listScores(limit = 10) {
      return entries.slice(0, limit);
    },
  };
}

async function createScoreStore() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return createMemoryStore();
  }

  const pool = new Pool({ connectionString });
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS snake_scores (
        id SERIAL PRIMARY KEY,
        player_name TEXT NOT NULL,
        score INTEGER NOT NULL CHECK (score >= 0),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    return {
      async addScore(name, score) {
        await pool.query(
          'INSERT INTO snake_scores (player_name, score) VALUES ($1, $2)',
          [name, score],
        );
      },
      async listScores(limit = 10) {
        const result = await pool.query(
          `SELECT player_name AS name, score
           FROM snake_scores
           ORDER BY score DESC, created_at ASC
           LIMIT $1`,
          [limit],
        );
        return result.rows;
      },
      async close() {
        await pool.end();
      },
    };
  } catch (error) {
    await pool.end();
    console.warn('Postgres unavailable, using in-memory scoreboard:', error.message);
    return createMemoryStore();
  }
}

export function createApp(store) {
  const app = express();
  app.use(express.json());
  app.use(express.static('.'));

  app.get('/api/scoreboard', async (req, res) => {
    const scores = await store.listScores(10);
    res.json({ scores });
  });

  app.post('/api/scoreboard', async (req, res) => {
    const name = String(req.body?.name ?? '').trim().slice(0, 20);
    const score = Number(req.body?.score);

    if (!name || !Number.isInteger(score) || score < 0) {
      return res.status(400).json({ error: 'Invalid score payload.' });
    }

    await store.addScore(name, score);
    return res.status(201).json({ ok: true });
  });

  return app;
}

export async function startServer(port = Number(process.env.PORT) || 4173) {
  const store = await createScoreStore();
  const app = createApp(store);
  const server = app.listen(port, () => {
    console.log(`Snake app listening on http://localhost:${port}`);
  });

  server.on('close', async () => {
    if (store.close) {
      await store.close();
    }
  });

  return server;
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer();
}
