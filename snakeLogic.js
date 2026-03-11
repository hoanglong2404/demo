export const GRID_SIZE = 16;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export function createInitialState(size = GRID_SIZE) {
  const mid = Math.floor(size / 2);
  const snake = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];

  return {
    size,
    snake,
    direction: 'right',
    nextDirection: 'right',
    food: spawnFood(size, snake, () => 0.5),
    score: 0,
    gameOver: false,
    started: false,
  };
}

export function setDirection(state, requestedDirection) {
  if (!DIRECTIONS[requestedDirection]) {
    return state;
  }

  const current = state.nextDirection || state.direction;
  if (requestedDirection === current || requestedDirection === OPPOSITES[current]) {
    return state;
  }

  return { ...state, nextDirection: requestedDirection, started: true };
}

export function advanceState(state, random = Math.random) {
  if (state.gameOver || !state.started) {
    return state;
  }

  const direction = state.nextDirection;
  const vector = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + vector.x, y: head.y + vector.y };
  const hitsWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.size ||
    nextHead.y >= state.size;

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);

  if (hitsWall || isCollision(nextHead, bodyToCheck)) {
    return { ...state, direction, gameOver: true };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    direction,
    snake: nextSnake,
    food: ateFood ? spawnFood(state.size, nextSnake, random) : state.food,
    score: ateFood ? state.score + 1 : state.score,
  };
}

function isCollision(point, snake) {
  return snake.some((segment) => segment.x === point.x && segment.y === point.y);
}

export function spawnFood(size, snake, random = Math.random) {
  const open = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const occupied = snake.some((segment) => segment.x === x && segment.y === y);
      if (!occupied) {
        open.push({ x, y });
      }
    }
  }

  if (open.length === 0) {
    return { x: -1, y: -1 };
  }

  const index = Math.floor(random() * open.length);
  return open[index];
}
