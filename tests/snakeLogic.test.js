import test from 'node:test';
import assert from 'node:assert/strict';

import { advanceState, createInitialState, setDirection, spawnFood } from '../snakeLogic.js';

test('setDirection prevents immediate reversal', () => {
  const state = createInitialState(10);
  const next = setDirection(state, 'left');
  assert.equal(next, state);
});

test('advanceState moves snake one cell in active direction', () => {
  const state = {
    ...createInitialState(10),
    started: true,
    direction: 'right',
    nextDirection: 'right',
    food: { x: 0, y: 0 },
  };

  const next = advanceState(state, () => 0);
  assert.deepEqual(next.snake[0], { x: state.snake[0].x + 1, y: state.snake[0].y });
  assert.equal(next.score, 0);
});

test('advanceState grows snake and increments score when eating food', () => {
  const state = {
    ...createInitialState(10),
    started: true,
    direction: 'right',
    nextDirection: 'right',
  };
  const head = state.snake[0];
  state.food = { x: head.x + 1, y: head.y };

  const next = advanceState(state, () => 0);
  assert.equal(next.snake.length, state.snake.length + 1);
  assert.equal(next.score, 1);
});

test('advanceState ends game on wall collision', () => {
  const state = {
    size: 4,
    snake: [{ x: 3, y: 1 }],
    direction: 'right',
    nextDirection: 'right',
    food: { x: 0, y: 0 },
    score: 0,
    gameOver: false,
    started: true,
  };

  const next = advanceState(state, () => 0);
  assert.equal(next.gameOver, true);
});

test('spawnFood selects only unoccupied cells', () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];

  const food = spawnFood(3, snake, () => 0);
  assert.deepEqual(food, { x: 0, y: 1 });
});


test('advanceState allows stepping into previous tail position when not eating', () => {
  const state = {
    size: 5,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ],
    direction: 'left',
    nextDirection: 'left',
    food: { x: 4, y: 4 },
    score: 0,
    gameOver: false,
    started: true,
  };

  const next = advanceState(state, () => 0);
  assert.equal(next.gameOver, false);
  assert.deepEqual(next.snake[0], { x: 1, y: 2 });
});
