const board = document.querySelector(".board");
const modal = document.querySelector(".modal");
const startUI = document.querySelector(".start-game");
const gameOverUI = document.querySelector(".game-over");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const timeEl = document.getElementById("time");

const BLOCK_SIZE = 50;
const COLS = 12;
const ROWS = 10;

board.style.gridTemplateColumns = `repeat(${COLS}, ${BLOCK_SIZE}px)`;
board.style.gridTemplateRows = `repeat(${ROWS}, ${BLOCK_SIZE}px)`;

let blocks = {};
let snake, food, direction;
let intervalId, timeInterval;
let score = 0;
let seconds = 0;

let highScore = localStorage.getItem("snakeHighScore") || 0;
highScoreEl.textContent = highScore;

/* ---------- GRID ---------- */
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const div = document.createElement("div");
    div.className = "block";
    board.appendChild(div);
    blocks[`${r}-${c}`] = div;
  }
}

/* ---------- GAME LOGIC ---------- */
function startGame() {
  modal.style.display = "none";
  startUI.style.display = "none";
  gameOverUI.style.display = "none";

  snake = [{ x: 5, y: 5 }];
  direction = "right";
  score = 0;
  seconds = 0;
  scoreEl.textContent = score;
  timeEl.textContent = "00:00";

  spawnFood();
  render();

  intervalId = setInterval(gameLoop, 300);
  timeInterval = setInterval(updateTime, 1000);
}

function gameLoop() {
  const head = { ...snake[0] };

  if (direction === "up") head.x--;
  if (direction === "down") head.x++;
  if (direction === "left") head.y--;
  if (direction === "right") head.y++;

  // collision
  if (
    head.x < 0 || head.y < 0 ||
    head.x >= ROWS || head.y >= COLS ||
    snake.some(s => s.x === head.x && s.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    spawnFood();
  } else {
    snake.pop();
  }

  render();
}

function render() {
  Object.values(blocks).forEach(b => {
    b.classList.remove("fill", "food");
  });

  snake.forEach(s => blocks[`${s.x}-${s.y}`].classList.add("fill"));
  blocks[`${food.x}-${food.y}`].classList.add("food");
}

function spawnFood() {
  food = {
    x: Math.floor(Math.random() * ROWS),
    y: Math.floor(Math.random() * COLS),
  };
}

function endGame() {
  clearInterval(intervalId);
  clearInterval(timeInterval);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
    highScoreEl.textContent = highScore;
  }

  modal.style.display = "flex";
  gameOverUI.style.display = "flex";
}

function updateTime() {
  seconds++;
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  timeEl.textContent = `${m}:${s}`;
}

/* ---------- EVENTS ---------- */
document.querySelector(".btn-start").onclick = startGame;
document.querySelector(".btn-restart").onclick = startGame;

window.addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && direction !== "down") direction = "up";
  if (e.key === "ArrowDown" && direction !== "up") direction = "down";
  if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
  if (e.key === "ArrowRight" && direction !== "left") direction = "right";
});
