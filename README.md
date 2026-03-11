# Snake Demo

Classic Snake implemented with vanilla HTML/CSS/JavaScript.

## Run locally

1. Start a static server from the repo root:
   - `python3 -m http.server 4173`
2. Open `http://localhost:4173`.

## Tests

- Run `npm test`.

## Manual verification checklist

- [ ] Snake starts moving after first arrow key or WASD input.
- [ ] Snake turns correctly and cannot reverse instantly into itself.
- [ ] Eating food increases score and snake length by 1.
- [ ] Hitting a wall or snake body ends the game with a game-over message.
- [ ] Restart button resets score, snake, and food placement.
- [ ] On touch devices, on-screen arrow buttons control movement.
