// THUNDER LEAGUE — keyboard and mouse input: a live key set, edge-triggered
// presses (so a tap is seen exactly once), and click positions for menus.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };

  const GAME_KEYS = [
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space',
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyX', 'KeyC', 'KeyZ', 'Enter',
    'ShiftLeft', 'ShiftRight',
  ];

  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });

  return input;
}

export function down(input, ...codes) {
  return codes.some((c) => input.keys.has(c));
}

export function hit(input, ...codes) {
  return codes.some((c) => input.pressed.has(c));
}

// Movement direction from WASD or the arrow keys, as a unit-ish vector.
export function moveVector(input) {
  let x = 0;
  let y = 0;
  if (down(input, 'KeyA', 'ArrowLeft')) x -= 1;
  if (down(input, 'KeyD', 'ArrowRight')) x += 1;
  if (down(input, 'KeyW', 'ArrowUp')) y -= 1;
  if (down(input, 'KeyS', 'ArrowDown')) y += 1;
  return { x, y };
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}

export function clickIn(input, x, y, w, h) {
  return input.mouse.clicked
    && input.mouse.clickX >= x && input.mouse.clickX <= x + w
    && input.mouse.clickY >= y && input.mouse.clickY <= y + h;
}

export function hoverIn(input, x, y, w, h) {
  return input.mouse.x >= x && input.mouse.x <= x + w
    && input.mouse.y >= y && input.mouse.y <= y + h;
}
