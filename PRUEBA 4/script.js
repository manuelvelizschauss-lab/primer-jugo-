const maze = document.getElementById('maze');
const message = document.getElementById('message');
const card = document.getElementById('card');
const cardText = document.getElementById('cardText');
const openCardBtn = document.getElementById('openCardBtn');
const resetBtn = document.getElementById('resetBtn');

const rows = 19;
const cols = 19;
const TRAP = 4;
let layout = [];
let playerPos = { row: 1, col: 1 };

function generarLaberinto() {
  layout = Array.from({ length: rows }, () => Array(cols).fill(1));
  const stack = [[1, 1]];
  layout[1][1] = 0;

  while (stack.length > 0) {
    const [row, col] = stack[stack.length - 1];
    const vecinos = [];

    if (row - 2 > 0 && layout[row - 2][col] === 1) vecinos.push([row - 2, col]);
    if (row + 2 < rows - 1 && layout[row + 2][col] === 1) vecinos.push([row + 2, col]);
    if (col - 2 > 0 && layout[row][col - 2] === 1) vecinos.push([row, col - 2]);
    if (col + 2 < cols - 1 && layout[row][col + 2] === 1) vecinos.push([row, col + 2]);

    if (vecinos.length > 0) {
      const [nextRow, nextCol] = vecinos[Math.floor(Math.random() * vecinos.length)];
      layout[(row + nextRow) / 2][(col + nextCol) / 2] = 0;
      layout[nextRow][nextCol] = 0;
      stack.push([nextRow, nextCol]);
    } else {
      stack.pop();
    }
  }

  layout[1][1] = 2;
  layout[rows - 2][cols - 2] = 3;
}

function renderMaze() {
  maze.innerHTML = '';
  maze.style.position = 'relative';
  maze.style.display = 'grid';
  maze.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  maze.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  maze.style.setProperty('--rows', rows);
  maze.style.setProperty('--cols', cols);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';

      if (layout[row][col] === 1) {
        cell.classList.add('wall');
      } else if (layout[row][col] === 2) {
        cell.classList.add('start');
      } else if (layout[row][col] === 3) {
        cell.classList.add('goal');
      } else if (layout[row][col] === TRAP) {
        cell.classList.add('trap');
      } else {
        cell.classList.add('path');
      }

      maze.appendChild(cell);
    }
  }

  const player = document.createElement('div');
  player.className = 'player';
  player.style.gridRowStart = playerPos.row + 1;
  player.style.gridColumnStart = playerPos.col + 1;
  player.textContent = '🐧';
  maze.appendChild(player);
}

function tieneCamino(grid) {
  const visitados = Array.from({ length: rows }, () => Array(cols).fill(false));
  const cola = [];
  const inicio = { row: 1, col: 1 };
  cola.push(inicio);
  visitados[inicio.row][inicio.col] = true;

  while (cola.length > 0) {
    const { row, col } = cola.shift();

    if (grid[row][col] === 3) {
      return true;
    }

    const vecinos = [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1]
    ];

    for (const [nr, nc] of vecinos) {
      if (
        nr < 0 || nr >= rows || nc < 0 || nc >= cols ||
        visitados[nr][nc]
      ) {
        continue;
      }

      const valor = grid[nr][nc];
      if (valor === 0 || valor === 2 || valor === 3) {
        visitados[nr][nc] = true;
        cola.push({ row: nr, col: nc });
      }
    }
  }

  return false;
}

function activarTrampa() {
  const libres = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (layout[row][col] === 0 && !(row === 1 && col === 1) && !(row === rows - 2 && col === cols - 2) && !(row === playerPos.row && col === playerPos.col)) {
        libres.push([row, col]);
      }
    }
  }

  if (libres.length === 0) {
    return;
  }

  const [row, col] = libres[Math.floor(Math.random() * libres.length)];
  const prueba = layout.map((fila) => [...fila]);
  prueba[row][col] = TRAP;

  if (tieneCamino(prueba)) {
    layout = prueba;
    message.textContent = '¡Cuidado! apareció una trampa';
    renderMaze();
  }
}

function movePlayer(dx, dy) {
  const nextRow = playerPos.row + dy;
  const nextCol = playerPos.col + dx;

  if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) return;

  if (layout[nextRow][nextCol] === 1) {
    message.textContent = 'Bloqueado por piedra';
    return;
  }

  if (layout[nextRow][nextCol] === TRAP) {
    const prueba = layout.map((fila) => [...fila]);
    prueba[nextRow][nextCol] = 1;
    layout = prueba;
    message.textContent = '¡La trampa se cerró en piedra!';
    renderMaze();
    return;
  }

  playerPos = { row: nextRow, col: nextCol };
  renderMaze();

  if (layout[nextRow][nextCol] === 3) {
    message.textContent = '¡Llegaste a la carta!';
    card.classList.remove('hidden');
    resetBtn.style.display = 'block';
  }
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'ArrowUp' || key === 'w' || key === 'W') movePlayer(0, -1);
  if (key === 'ArrowDown' || key === 's' || key === 'S') movePlayer(0, 1);
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') movePlayer(-1, 0);
  if (key === 'ArrowRight' || key === 'd' || key === 'D') movePlayer(1, 0);
});

openCardBtn.addEventListener('click', () => {
  cardText.textContent = '¡Hola mi niña peshosha, quiero decirte que estoy muy feliz de tenerte y que pase lo que pase voy a estar contigo siempre! 🫂🫂';
  openCardBtn.textContent = 'Carta abierta';
  openCardBtn.disabled = true;
});

function reiniciarJuego() {
  playerPos = { row: 1, col: 1 };
  message.textContent = 'Usa flechas o WASD para moverte';
  card.classList.add('hidden');
  openCardBtn.textContent = 'Abrir carta';
  openCardBtn.disabled = false;
  cardText.textContent = 'Haz clic en el botón para abrirla.';
  resetBtn.style.display = 'none';
  generarLaberinto();
  renderMaze();
}

resetBtn.addEventListener('click', reiniciarJuego);
resetBtn.style.display = 'none';

generarLaberinto();
renderMaze();
setInterval(activarTrampa, 3000);
