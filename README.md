# Snake Demo (React + Node + PostgreSQL scoreboard)

Classic Snake game rendered in React with an Express backend API and PostgreSQL-backed scoreboard.

## Run locally

1. Install dependencies:
   - `npm install`
2. Start PostgreSQL and set `DATABASE_URL` (example):
   - `export DATABASE_URL=postgres://postgres:postgres@localhost:5432/snake`
3. Start the app:
   - `npm run dev`
4. Open `http://localhost:4173`.

> If `DATABASE_URL` is not set or Postgres is unavailable, the app falls back to an in-memory scoreboard for local play.

## Tests

- Run `npm test`.

## Manual verification checklist

- [ ] Snake starts moving after first arrow key or WASD input.
- [ ] Snake turns correctly and cannot reverse instantly into itself.
- [ ] Eating food increases score and snake length by 1.
- [ ] Hitting a wall or snake body ends the game.
- [ ] Pause/Resume toggles movement, and Restart resets score/state.
- [ ] Enter a name after game over and submit score; leaderboard refreshes.
- [ ] Boundaries are enforced (no wrapping through edges).
