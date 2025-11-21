const board = document.querySelector('.bords');
const scoreEl = document.querySelector('.score');
const highScoreEl = document.querySelector('.high-score');
const timeEl = document.querySelector('.time');
const modal = document.getElementById('gameModal');
const modalTitle = document.getElementById('modalTitle');
const finalScoreText = document.getElementById('finalScoreText');
const finalScoreEl = document.getElementById('finalScore');
const startBtn = document.getElementById('startBtn');

const blockheight = 50;
const blockwidth = 50;
const blocks = {};

// Game State
let snake = [];
let food = null;
let direction = 'down';
let nextDirection = 'down'; // To prevent multiple direction changes in one tick
let score = 0;
let highScore = localStorage.getItem('snake-high-score') || 0;
let time = 0;
let gameInterval = null;
let timeInterval = null;
let isGameRunning = false;

// Initialize Board
const cols = Math.floor(board.clientWidth / blockwidth);
const rows = Math.floor(board.clientHeight / blockheight);

highScoreEl.innerText = highScore;

for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${row}-${col}`] = block;
    }
}

function initGame() {
    // Reset State
    snake = [
        { x: 1, y: 3 },
        { x: 1, y: 4 },
        { x: 1, y: 5 }
    ];
    direction = 'down';
    nextDirection = 'down';
    score = 0;
    time = 0;

    // Clear Board
    document.querySelectorAll('.fill').forEach(el => el.classList.remove('fill'));
    document.querySelectorAll('.food').forEach(el => el.classList.remove('food'));

    // Update UI
    scoreEl.innerText = score;
    timeEl.innerText = "00:00";

    // Generate Food
    generateFood();

    // Draw initial snake
    snake.forEach(segment => {
        if (blocks[`${segment.x}-${segment.y}`]) {
            blocks[`${segment.x}-${segment.y}`].classList.add("fill");
        }
    });

    isGameRunning = true;
    modal.classList.add('hidden');

    // Start Loops
    if (gameInterval) clearInterval(gameInterval);
    if (timeInterval) clearInterval(timeInterval);

    gameInterval = setInterval(render, 200);
    timeInterval = setInterval(updateTime, 1000);
}

function generateFood() {
    let validPosition = false;
    while (!validPosition) {
        const x = Math.floor(Math.random() * rows);
        const y = Math.floor(Math.random() * cols);

        // Check if food spawns on snake
        const onSnake = snake.some(segment => segment.x === x && segment.y === y);
        if (!onSnake && blocks[`${x}-${y}`]) {
            food = { x, y };
            blocks[`${x}-${y}`].classList.add("food");
            validPosition = true;
        }
    }
}

function updateTime() {
    time++;
    const minutes = Math.floor(time / 60).toString().padStart(2, '0');
    const seconds = (time % 60).toString().padStart(2, '0');
    timeEl.innerText = `${minutes}:${seconds}`;
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameInterval);
    clearInterval(timeInterval);

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snake-high-score', highScore);
        highScoreEl.innerText = highScore;
    }

    modalTitle.innerText = "Game Over";
    finalScoreEl.innerText = score;
    finalScoreText.classList.remove('hidden');
    startBtn.innerText = "Play Again";
    modal.classList.remove('hidden');
}

function render() {
    if (!isGameRunning) return;

    direction = nextDirection;
    let head = { ...snake[0] };

    if (direction == "left") head.y -= 1;
    else if (direction == "right") head.y += 1;
    else if (direction == "down") head.x += 1;
    else if (direction == "up") head.x -= 1;

    // Wall Collision
    if (head.x >= rows || head.x < 0 || head.y >= cols || head.y < 0) {
        gameOver();
        return;
    }

    // Check Food
    let ateFood = false;
    if (head.x === food.x && head.y === food.y) {
        ateFood = true;
        score += 10;
        scoreEl.innerText = score;
        blocks[`${food.x}-${food.y}`].classList.remove("food");
        generateFood();
    } else {
        // Remove tail
        const tail = snake.pop();
        if (blocks[`${tail.x}-${tail.y}`]) {
            blocks[`${tail.x}-${tail.y}`].classList.remove("fill");
        }
    }

    // Check Self Collision (after popping tail, so we can chase our tail)
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);
    if (blocks[`${head.x}-${head.y}`]) {
        blocks[`${head.x}-${head.y}`].classList.add("fill");
    }
}

// Input Handling
addEventListener('keydown', (e) => {
    if (!isGameRunning) return;

    if (e.key == "ArrowLeft" && direction !== "right") {
        nextDirection = "left";
    } else if (e.key == "ArrowRight" && direction !== "left") {
        nextDirection = "right";
    } else if (e.key == "ArrowDown" && direction !== "up") {
        nextDirection = "down";
    } else if (e.key == "ArrowUp" && direction !== "down") {
        nextDirection = "up";
    }
});

// Mobile Controls
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

function handleMobileControl(newDirection) {
    if (!isGameRunning) return;

    if (newDirection === "left" && direction !== "right") {
        nextDirection = "left";
    } else if (newDirection === "right" && direction !== "left") {
        nextDirection = "right";
    } else if (newDirection === "down" && direction !== "up") {
        nextDirection = "down";
    } else if (newDirection === "up" && direction !== "down") {
        nextDirection = "up";
    }
}

btnUp.addEventListener('click', () => handleMobileControl('up'));
btnDown.addEventListener('click', () => handleMobileControl('down'));
btnLeft.addEventListener('click', () => handleMobileControl('left'));
btnRight.addEventListener('click', () => handleMobileControl('right'));

// Prevent double tap zoom on buttons
const buttons = [btnUp, btnDown, btnLeft, btnRight];
buttons.forEach(btn => {
    btn.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent default touch behavior (scrolling/zooming)
        btn.click(); // Trigger click
    }, { passive: false });
});

startBtn.addEventListener('click', initGame);