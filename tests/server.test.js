import test from 'node:test';
import assert from 'node:assert/strict';

import { createApp } from '../server.js';

function makeStore() {
  const rows = [];
  return {
    async addScore(name, score) {
      rows.push({ name, score });
      rows.sort((a, b) => b.score - a.score);
    },
    async listScores(limit) {
      return rows.slice(0, limit);
    },
  };
}

test('scoreboard API stores and returns scores', async () => {
  const app = createApp(makeStore());
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const post = await fetch(`http://127.0.0.1:${port}/api/scoreboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ada', score: 12 }),
    });
    assert.equal(post.status, 201);

    const list = await fetch(`http://127.0.0.1:${port}/api/scoreboard`);
    const payload = await list.json();
    assert.deepEqual(payload.scores[0], { name: 'Ada', score: 12 });
  } finally {
    server.close();
  }
});

test('scoreboard API rejects invalid payload', async () => {
  const app = createApp(makeStore());
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const post = await fetch(`http://127.0.0.1:${port}/api/scoreboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', score: -1 }),
    });
    assert.equal(post.status, 400);
  } finally {
    server.close();
  }
});
