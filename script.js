const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const messageEl = document.getElementById('message');
const gameArea = document.getElementById('gameArea');
const target = document.getElementById('target');

let score = 0;
let timeLeft = 20;
let gameActive = false;
let countdownTimer;
let moveTimer;

function updateScore() {
  scoreEl.textContent = score;
}

function updateTime() {
  timeEl.textContent = timeLeft;
}

function placeTarget() {
  if (!gameActive) return;

  const areaWidth = gameArea.clientWidth - target.offsetWidth;
  const areaHeight = gameArea.clientHeight - target.offsetHeight;
  const x = Math.max(0, Math.random() * areaWidth);
  const y = Math.max(0, Math.random() * areaHeight);

  target.style.left = `${x}px`;
  target.style.top = `${y}px`;
}

function startGame() {
  if (gameActive) return;

  gameActive = true;
  score = 0;
  timeLeft = 20;
  updateScore();
  updateTime();
  messageEl.textContent = '¡La misión ha comenzado!';
  startBtn.textContent = 'Jugando...';
  target.classList.add('visible');
  placeTarget();

  clearInterval(countdownTimer);
  clearInterval(moveTimer);

  countdownTimer = setInterval(() => {
    timeLeft -= 1;
    updateTime();

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);

  moveTimer = setInterval(placeTarget, 700);
}

function endGame() {
  clearInterval(countdownTimer);
  clearInterval(moveTimer);
  gameActive = false;
  target.classList.remove('visible');
  startBtn.textContent = 'Iniciar misión';

  if (score >= 10) {
    messageEl.textContent = `¡Misión cumplida! Recolectaste ${score} cristales.`;
  } else {
    messageEl.textContent = `Se acabó el tiempo. Lograste ${score} cristales.`;
  }
}

function resetGame() {
  clearInterval(countdownTimer);
  clearInterval(moveTimer);
  gameActive = false;
  score = 0;
  timeLeft = 20;
  updateScore();
  updateTime();
  target.classList.remove('visible');
  startBtn.textContent = 'Iniciar misión';
  messageEl.textContent = 'Pulsa iniciar para comenzar la misión.';
}

target.addEventListener('click', () => {
  if (!gameActive) return;

  score += 1;
  updateScore();
  messageEl.textContent = '¡Cristal recogido!';

  if (score >= 10) {
    endGame();
  } else {
    placeTarget();
  }
});

startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);
window.addEventListener('resize', placeTarget);

resetGame();
