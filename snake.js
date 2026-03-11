import { GRID_SIZE, advanceState, createInitialState, setDirection } from './snakeLogic.js';

const TICK_MS = 140;
const keyToDirection = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

const gridElement = document.querySelector('#grid');
const scoreElement = document.querySelector('#score');
const statusElement = document.querySelector('#status');
const restartButton = document.querySelector('#restart');
const controlButtons = document.querySelectorAll('.controls button[data-dir]');

let state = createInitialState(GRID_SIZE);
let timer = null;

function initializeGrid() {
  gridElement.innerHTML = '';
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    gridElement.append(cell);
  }
}

function render() {
  const cells = Array.from(gridElement.children);
  for (const cell of cells) {
    cell.className = 'cell';
  }

  for (const segment of state.snake) {
    const index = segment.y * GRID_SIZE + segment.x;
    cells[index]?.classList.add('snake');
  }

  const foodIndex = state.food.y * GRID_SIZE + state.food.x;
  cells[foodIndex]?.classList.add('food');

  scoreElement.textContent = String(state.score);
  if (state.gameOver) {
    statusElement.textContent = 'Game over. Press Restart to play again.';
  } else if (!state.started) {
    statusElement.textContent = 'Use arrow keys or WASD to start.';
  } else {
    statusElement.textContent = 'Collect food and avoid walls or your tail.';
  }
}

function tick() {
  state = advanceState(state);
  render();

  if (state.gameOver && timer) {
    clearInterval(timer);
    timer = null;
  }
}

function startLoop() {
  if (!timer) {
    timer = setInterval(tick, TICK_MS);
  }
}

function handleDirectionInput(direction) {
  const updatedState = setDirection(state, direction);
  if (updatedState !== state) {
    state = updatedState;
    render();
    if (state.started) {
      startLoop();
    }
  }
}

function resetGame() {
  state = createInitialState(GRID_SIZE);
  render();
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

document.addEventListener('keydown', (event) => {
  const direction = keyToDirection[event.key] ?? keyToDirection[event.key.toLowerCase()];
  if (direction) {
    event.preventDefault();
    handleDirectionInput(direction);
  }
});

for (const button of controlButtons) {
  button.addEventListener('click', () => {
    handleDirectionInput(button.dataset.dir);
  });
}

restartButton.addEventListener('click', resetGame);

initializeGrid();
render();
