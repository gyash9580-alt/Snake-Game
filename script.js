const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const restartButton = document.querySelector(".btn-restart");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const scoreEl = document.querySelector("#score");
const highScoreEl = document.querySelector("#high-score");
const timeEl = document.querySelector("#time");

const cols = Math.floor(board.clientWidth / 50);
const rows = Math.floor(board.clientHeight / 50);
board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

const blocks = {};
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement("div");
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${row}-${col}`] = block;
    }
}

let snake, food, direction, nextDirection, score, seconds;
let intervalId, timerId;
let highScore = Number(localStorage.getItem("highScore")) || 0;
highScoreEl.textContent = highScore;

const blockAt = (p) => blocks[`${p.x}-${p.y}`];

// food kabhi snake ke upar nahi aayega
function placeFood() {
    const free = Object.keys(blocks).filter(key => !blocks[key].classList.contains("fill"));
    if (free.length === 0) return endGame();
    const key = free[Math.floor(Math.random() * free.length)];
    const [x, y] = key.split("-").map(Number);
    food = { x, y };
    blocks[key].classList.add("food");
}

function startGame() {
    clearInterval(intervalId);
    clearInterval(timerId);
    Object.values(blocks).forEach(b => b.classList.remove("fill", "food"));

    snake = [{ x: 1, y: 3 }];
    direction = nextDirection = "down";
    score = 0;
    seconds = 0;
    scoreEl.textContent = score;
    timeEl.textContent = "00-00";
    modal.style.display = "none";

    blockAt(snake[0]).classList.add("fill");
    placeFood();

    intervalId = setInterval(render, 300);
    timerId = setInterval(() => {
        seconds++;
        const min = String(Math.floor(seconds / 60)).padStart(2, "0");
        const sec = String(seconds % 60).padStart(2, "0");
        timeEl.textContent = `${min}-${sec}`;
    }, 1000);
}

function endGame() {
    clearInterval(intervalId);
    clearInterval(timerId);
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
}

function render() {
    direction = nextDirection;
    const moves = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    const [dx, dy] = moves[direction];
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) return endGame();

    const ate = head.x === food.x && head.y === food.y;

    // khana nahi khaya to tail hatao
    if (!ate) blockAt(snake.pop()).classList.remove("fill");

    // khud se takkar
    if (snake.some(s => s.x === head.x && s.y === head.y)) return endGame();

    snake.unshift(head);
    blockAt(head).classList.add("fill");

    if (ate) {
        blockAt(head).classList.remove("food");
        score++;
        scoreEl.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreEl.textContent = highScore;
            localStorage.setItem("highScore", highScore);
        }
        placeFood();
    }
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

addEventListener("keydown", (event) => {
    const keys = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    const opposite = { up: "down", down: "up", left: "right", right: "left" };
    const next = keys[event.key];
    if (next && (snake?.length === 1 || next !== opposite[direction])) {
        nextDirection = next;
    }
});