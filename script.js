const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const gameOverScreen = document.getElementById('game-over-screen');

let currentScore = 0;
let gameLoop;
let timeLeft = 0;
let keys = {};

window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

function showGameOver(title) {
    clearInterval(gameLoop);
    document.getElementById('modal-title').innerText = title;
    document.getElementById('final-score').innerText = currentScore;
    gameOverScreen.classList.remove('hidden');
}

function backToMenu() {
    gameOverScreen.classList.add('hidden');
    clearUI();
    document.getElementById('welcome-screen').classList.remove('hidden');
}

function clearUI() {
    clearInterval(gameLoop);
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('memory-config').classList.add('hidden');
    document.getElementById('memory-grid').classList.add('hidden');
    canvas.classList.add('hidden');
    currentScore = 0;
    scoreDisplay.innerText = "0";
    timerDisplay.innerText = "0";
}

// --- SNAKE ---
function startSnake() {
    clearUI();
    canvas.classList.remove('hidden');
    let snake = [{x: 200, y: 200}];
    let food = {x: 100, y: 100};
    let dx = 20, dy = 0;
    let speed = 150;

    function move() {
        if (keys['ArrowUp'] && dy === 0) { dx = 0; dy = -20; }
        if (keys['ArrowDown'] && dy === 0) { dx = 0; dy = 20; }
        if (keys['ArrowLeft'] && dx === 0) { dx = -20; dy = 0; }
        if (keys['ArrowRight'] && dx === 0) { dx = 20; dy = 0; }

        const head = {x: snake[0].x + dx, y: snake[0].y + dy};

        if (head.x < 0 || head.x >= 400 || head.y < 0 || head.y >= 400 || snake.some(s => s.x === head.x && s.y === head.y)) {
            return showGameOver("SNAKE CRASHED!");
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            currentScore += 10;
            scoreDisplay.innerText = currentScore;
            food = {x: Math.floor(Math.random()*20)*20, y: Math.floor(Math.random()*20)*20};
            clearInterval(gameLoop);
            speed = Math.max(50, speed - 5);
            gameLoop = setInterval(move, speed);
        } else {
            snake.pop();
        }

        ctx.fillStyle = "white"; ctx.fillRect(0,0,400,400);
        ctx.fillStyle = "#ff1493"; ctx.fillRect(food.x, food.y, 18, 18);
        ctx.fillStyle = "#ff69b4";
        snake.forEach(p => ctx.fillRect(p.x, p.y, 18, 18));
    }
    gameLoop = setInterval(move, speed);
}

// --- RACE ---
function startRace() {
    clearUI();
    canvas.classList.remove('hidden');
    let carX = 180;
    let enemies = [];
    
    function move() {
        if (keys['ArrowLeft'] && carX > 0) carX -= 7;
        if (keys['ArrowRight'] && carX < 360) carX += 7;
        if (Math.random() < 0.05) enemies.push({x: Math.random()*360, y: -50});

        ctx.fillStyle = "#fff0f5"; ctx.fillRect(0,0,400,400);
        ctx.fillStyle = "#ff1493"; ctx.fillRect(carX, 320, 40, 70); 

        enemies.forEach((en, i) => {
            en.y += 6;
            ctx.fillStyle = "#333"; ctx.fillRect(en.x, en.y, 40, 40);
            if (en.y > 400) { enemies.splice(i, 1); currentScore += 5; scoreDisplay.innerText = currentScore; }
            if (en.y > 300 && en.y < 390 && en.x > carX - 35 && en.x < carX + 35) {
                showGameOver("CAR CRASHED!");
            }
        });
    }
    gameLoop = setInterval(move, 20);
}

// --- MEMORY ---
function showMemoryConfig() { clearUI(); document.getElementById('memory-config').classList.remove('hidden'); }

function initMemory() {
    const size = parseInt(document.getElementById('grid-size').value);
    timeLeft = parseInt(document.getElementById('time-limit').value);
    clearUI();
    const grid = document.getElementById('memory-grid');
    grid.classList.remove('hidden');
    grid.style.gridTemplateColumns = `repeat(${size}, 60px)`;
    grid.innerHTML = "";
    
    let icons = ['🌸','🎀','🍭','🦄','🍦','🍓','💎','🌈','🦋','🎨','🌙','⭐'].slice(0, (size*size)/2);
    let cards = [...icons, ...icons].sort(() => 0.5 - Math.random());
    let flipped = [];
    let matchedCount = 0;

    gameLoop = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        if (timeLeft <= 0) { showGameOver("TIME'S UP!"); }
    }, 1000);

    cards.forEach(icon => {
        const card = document.createElement('div');
        card.className = 'card'; card.dataset.icon = icon;
        card.onclick = () => {
            if (flipped.length < 2 && !card.classList.contains('flipped')) {
                card.classList.add('flipped'); card.innerText = icon;
                flipped.push(card);
                if (flipped.length === 2) {
                    if (flipped[0].dataset.icon === flipped[1].dataset.icon) {
                        flipped.forEach(c => c.classList.add('matched'));
                        matchedCount += 2;
                        flipped = []; currentScore += 20; scoreDisplay.innerText = currentScore;
                        if (matchedCount === cards.length) { showGameOver("VICTORY!"); }
                    } else {
                        setTimeout(() => {
                            flipped.forEach(c => { c.classList.remove('flipped'); c.innerText = ''; });
                            flipped = [];
                        }, 800);
                    }
                }
            }
        };
        grid.appendChild(card);
    });
}