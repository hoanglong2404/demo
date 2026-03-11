import React, { useEffect, useMemo, useState } from 'https://esm.sh/react@18';
import { createRoot } from 'https://esm.sh/react-dom@18/client';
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

function SnakeApp() {
  const [state, setState] = useState(() => createInitialState(GRID_SIZE));
  const [paused, setPaused] = useState(false);
  const [scoreboard, setScoreboard] = useState([]);
  const [name, setName] = useState('');

  useEffect(() => {
    fetch('/api/scoreboard')
      .then((res) => res.json())
      .then((data) => setScoreboard(data.scores ?? []))
      .catch(() => setScoreboard([]));
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      const direction = keyToDirection[event.key] ?? keyToDirection[event.key.toLowerCase()];
      if (!direction) {
        return;
      }
      event.preventDefault();
      setState((prev) => setDirection(prev, direction));
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (paused || state.gameOver || !state.started) {
      return undefined;
    }

    const timer = setInterval(() => {
      setState((prev) => advanceState(prev));
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [paused, state.gameOver, state.started]);

  const grid = useMemo(() => {
    const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => 'cell');
    for (const segment of state.snake) {
      const idx = segment.y * GRID_SIZE + segment.x;
      cells[idx] = `${cells[idx]} snake`;
    }
    const foodIndex = state.food.y * GRID_SIZE + state.food.x;
    if (cells[foodIndex]) {
      cells[foodIndex] = `${cells[foodIndex]} food`;
    }
    return cells;
  }, [state]);

  const submitScore = async () => {
    if (!state.gameOver || !name.trim()) {
      return;
    }

    const payload = { name: name.trim(), score: state.score };
    const response = await fetch('/api/scoreboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const refreshed = await fetch('/api/scoreboard').then((r) => r.json());
      setScoreboard(refreshed.scores ?? []);
      setName('');
    }
  };

  const status = state.gameOver
    ? 'Game over. Submit your score and restart.'
    : paused
      ? 'Paused'
      : !state.started
        ? 'Use arrows or WASD to start.'
        : 'Collect food and avoid walls or your tail.';

  return React.createElement(
    'main',
    { className: 'app' },
    React.createElement('h1', null, 'Snake'),
    React.createElement(
      'div',
      { className: 'hud' },
      React.createElement('p', null, `Score: ${state.score}`),
      React.createElement(
        'div',
        { className: 'hud-buttons' },
        React.createElement(
          'button',
          { type: 'button', onClick: () => setPaused((value) => !value), disabled: state.gameOver || !state.started },
          paused ? 'Resume' : 'Pause',
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              setPaused(false);
              setState(createInitialState(GRID_SIZE));
            },
          },
          'Restart',
        ),
      ),
    ),
    React.createElement('p', { id: 'status' }, status),
    React.createElement(
      'div',
      { className: 'grid', role: 'grid', 'aria-label': 'Snake board' },
      ...grid.map((className, index) => React.createElement('div', { key: index, className })),
    ),
    React.createElement(
      'div',
      { className: 'controls' },
      React.createElement(
        'button',
        { type: 'button', onClick: () => setState((prev) => setDirection(prev, 'up')) },
        '↑',
      ),
      React.createElement(
        'div',
        { className: 'row' },
        React.createElement(
          'button',
          { type: 'button', onClick: () => setState((prev) => setDirection(prev, 'left')) },
          '←',
        ),
        React.createElement(
          'button',
          { type: 'button', onClick: () => setState((prev) => setDirection(prev, 'down')) },
          '↓',
        ),
        React.createElement(
          'button',
          { type: 'button', onClick: () => setState((prev) => setDirection(prev, 'right')) },
          '→',
        ),
      ),
    ),
    React.createElement(
      'section',
      { className: 'scoreboard' },
      React.createElement('h2', null, 'Scoreboard'),
      React.createElement(
        'div',
        { className: 'submit-row' },
        React.createElement('input', {
          value: name,
          onChange: (event) => setName(event.target.value),
          maxLength: 20,
          placeholder: 'Your name',
        }),
        React.createElement('button', { type: 'button', onClick: submitScore, disabled: !state.gameOver }, 'Submit'),
      ),
      React.createElement(
        'ol',
        null,
        ...scoreboard.map((entry, idx) =>
          React.createElement('li', { key: `${entry.name}-${entry.score}-${idx}` }, `${entry.name}: ${entry.score}`),
        ),
      ),
    ),
  );
}

createRoot(document.getElementById('root')).render(React.createElement(SnakeApp));
