// Game variables
const GRID_SIZE = 20;
const CELL_SIZE = 25;
const INIT_SPEED_MS = 200;
const SPEED_INCREMENT_PER_LEVEL = 20;

let canvas, ctx;
let snake = [];
let food = { x: 8, y: 10 };
let direction = { dx: 1, dy: 0 };
let nextDirection = { dx: 1, dy: 0 };
let score = 0;
let level = 1;
let gameActive = false;
let gameInterval = null;
let gameSpeed = INIT_SPEED_MS;

// DOM elements
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreSpan = document.getElementById('scoreValue');
const levelSpan = document.getElementById('levelValue');
const finalScoreSpan = document.getElementById('finalScoreSpan');

function resetSnake() {
    snake = [
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 }
    ];
    direction = { dx: 1, dy: 0 };
    nextDirection = { dx: 1, dy: 0 };
}

function generateRandomFood() {
    if (!snake.length) return;
    const maxAttempts = 2000;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const randX = Math.floor(Math.random() * GRID_SIZE);
        const randY = Math.floor(Math.random() * GRID_SIZE);
        if (!snake.some(segment => segment.x === randX && segment.y === randY)) {
            food = { x: randX, y: randY };
            return;
        }
    }
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (!snake.some(s => s.x === x && s.y === y)) {
                food = { x, y };
                return;
            }
        }
    }
}

function updateUI() {
    scoreSpan.textContent = score;
    levelSpan.textContent = level;
}

function stopGameLoop() {
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
}

function gameOver() {
    if (!gameActive) return;
    gameActive = false;
    stopGameLoop();
    finalScoreSpan.textContent = score;
    gameOverScreen.classList.remove('hidden');
    drawCanvas();
}

function advanceLevel() {
    level++;
    gameSpeed = Math.max(80, INIT_SPEED_MS - (level-1) * SPEED_INCREMENT_PER_LEVEL);
    if (gameActive) {
        stopGameLoop();
        gameInterval = setInterval(gameTick, gameSpeed);
    }
    updateUI();
}

function setDirection(newDx, newDy) {
    if (!gameActive) return;
    // Prevent reversing
    if (direction.dx !== -newDx || direction.dy !== -newDy) {
        nextDirection = { dx: newDx, dy: newDy };
    }
}

function gameTick() {
    if (!gameActive) return;

    if ((nextDirection.dx !== 0 || nextDirection.dy !== 0) &&
        (direction.dx !== -nextDirection.dx || direction.dy !== -nextDirection.dy)) {
        direction = { dx: nextDirection.dx, dy: nextDirection.dy };
    }

    const head = snake[0];
    const newHead = {
        x: head.x + direction.dx,
        y: head.y + direction.dy
    };

    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        gameOver();
        return;
    }

    const eatsFood = (newHead.x === food.x && newHead.y === food.y);
    let newSnake = [newHead, ...snake];

    if (eatsFood) {
        snake = newSnake;
        score += 10;

        const newLevel = Math.floor(score / 50) + 1;
        if (newLevel > level) {
            advanceLevel();
        } else {
            updateUI();
        }
        generateRandomFood();
    } else {
        newSnake.pop();
        snake = newSnake;
    }

    const headPos = snake[0];
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === headPos.x && snake[i].y === headPos.y) {
            gameOver();
            return;
        }
    }

    if (snake.some(seg => seg.x === food.x && seg.y === food.y)) {
        generateRandomFood();
    }

    drawCanvas();
}

function drawCanvas() {
    if (!ctx) {
        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');
    }

    ctx.clearRect(0, 0, 500, 500);
    ctx.fillStyle = '#1f3a1f';
    ctx.fillRect(0, 0, 500, 500);

    for (let i = 0; i <= GRID_SIZE; i++) {
        const pos = i * CELL_SIZE;
        ctx.strokeStyle = i % 5 === 0 ? '#3f6a3f' : '#2a4d2a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, 500);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(500, pos);
        ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#e63e2e';
    ctx.shadowColor = '#500';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(food.x * CELL_SIZE + CELL_SIZE/2, food.y * CELL_SIZE + CELL_SIZE/2, 10, 0, 2*Math.PI);
    ctx.fill();
    ctx.fillStyle = '#7fb47f';
    ctx.shadowBlur = 2;
    ctx.beginPath();
    ctx.ellipse(food.x * CELL_SIZE + 15, food.y * CELL_SIZE + 7, 4, 6, 0.2, 0, 2*Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Snake
    for (let i = 0; i < snake.length; i++) {
        const seg = snake[i];
        const x = seg.x * CELL_SIZE;
        const y = seg.y * CELL_SIZE;
        const isHead = (i === 0);

        if (isHead) {
            ctx.fillStyle = '#f8d86a';
            ctx.shadowColor = '#b37b2e';
            ctx.shadowBlur = 6;
            ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#11151b';
            const eyeXOffset = (direction.dx === 1) ? 14 : (direction.dx === -1) ? 6 : 10;
            const eyeYOffset = (direction.dy === 1) ? 14 : (direction.dy === -1) ? 6 : 8;
            ctx.beginPath();
            ctx.arc(x + eyeXOffset, y + eyeYOffset, 3, 0, 2*Math.PI);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x + eyeXOffset - 1, y + eyeYOffset - 1, 1, 0, 2*Math.PI);
            ctx.fill();
        } else {
            ctx.fillStyle = '#f5944c';
            ctx.shadowColor = '#a35320';
            ctx.shadowBlur = 5;
            ctx.fillRect(x + 3, y + 3, CELL_SIZE - 6, CELL_SIZE - 6);
            ctx.fillStyle = '#d47a38';
            ctx.shadowBlur = 0;
            ctx.fillRect(x + 8, y + 8, 4, 4);
            ctx.fillRect(x + 14, y + 14, 4, 4);
        }
    }
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
}

function startNewGame() {
    stopGameLoop();
    resetSnake();
    score = 0;
    level = 1;
    gameSpeed = INIT_SPEED_MS;
    direction = { dx: 1, dy: 0 };
    nextDirection = { dx: 1, dy: 0 };
    generateRandomFood();
    gameActive = true;
    updateUI();
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    drawCanvas();
    gameInterval = setInterval(gameTick, gameSpeed);
}

// Keyboard controls
function handleKeydown(e) {
    const key = e.key;
    e.preventDefault();

    if (!gameActive) return;

    switch (key) {
        case 'ArrowUp':    setDirection(0, -1); break;
        case 'ArrowDown':  setDirection(0, 1); break;
        case 'ArrowLeft':  setDirection(-1, 0); break;
        case 'ArrowRight': setDirection(1, 0); break;
        default: return;
    }
}

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Setup canvas
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    resetSnake();
    generateRandomFood();
    drawCanvas();
    
    // Show start screen
    startScreen.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    
    // Button event listeners
    playBtn.addEventListener('click', startNewGame);
    restartBtn.addEventListener('click', startNewGame);
    
    // Touch control buttons - works on both mouse and touch
    const controlBtns = document.querySelectorAll('.control-btn');
    
    controlBtns.forEach(btn => {
        // For mouse clicks
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const direction = this.getAttribute('data-direction');
            handleDirection(direction);
        });
        
        // For touch events
        btn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            const direction = this.getAttribute('data-direction');
            handleDirection(direction);
        });
        
        // For mousedown (more responsive)
        btn.addEventListener('mousedown', function(e) {
            e.preventDefault();
            const direction = this.getAttribute('data-direction');
            handleDirection(direction);
        });
    });
    
    // Keyboard controls
    document.addEventListener('keydown', handleKeydown);
    
    // Prevent arrow key scrolling
    window.addEventListener('keydown', function(e) {
        if (e.key.startsWith('Arrow')) {
            e.preventDefault();
        }
    });
});

// Handle direction from buttons
function handleDirection(dir) {
    if (!gameActive) return;
    
    switch(dir) {
        case 'up':
            setDirection(0, -1);
            break;
        case 'down':
            setDirection(0, 1);
            break;
        case 'left':
            setDirection(-1, 0);
            break;
        case 'right':
            setDirection(1, 0);
            break;
    }
}