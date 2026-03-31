let size = 3;
let maze = []; 
let playerPos = {x: 0, y: 0};
let moves = 0;
let timer = 0;
let timerInterval = null;
let isAccepting = false;

// DOM Elements
const gridEl = document.getElementById('gridElement');
const playerEl = document.getElementById('playerElement');
const movesEl = document.getElementById('movesCount');
const timerEl = document.getElementById('timerDisplay');
const stateEl = document.getElementById('currentState');
const coordEl = document.getElementById('coordState');
const logEl = document.getElementById('transitionLog');
const errorToast = document.getElementById('errorToast');

// Setup Game
function initLevel(num) {
    size = num;
    document.querySelectorAll('.level-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.size) === num);
    });
    
    generateMazeMap();
    renderMaze();
    resetStats();
    updatePlayer();
    logEl.innerHTML = '';
    logAction(`System Initialized at Start State q0`, 'accept');
    updateStateDisplay();
}

function generateMazeMap() {
    let valid = false;
    while (!valid) {
        maze = Array(size).fill().map(() => Array(size).fill(0));
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if ((x === 0 && y === 0) || (x === size - 1 && y === size - 1)) continue;
                // Place random walls, roughly ~25% density
                if (Math.random() < 0.25) maze[y][x] = 1;
            }
        }
        valid = checkMazePath(); // Verify there is at least 1 valid path to the goal
    }
}

// Guaranteed Path Validation
function checkMazePath() {
    let visited = Array(size).fill().map(() => Array(size).fill(false));
    let queue = [{x: 0, y: 0}];
    visited[0][0] = true;
    while (queue.length > 0) {
        let curr = queue.shift();
        if (curr.x === size - 1 && curr.y === size - 1) return true;
        
        const dirs = [[0,1], [1,0], [0,-1], [-1,0]];
        for (let d of dirs) {
            let nx = curr.x + d[0], ny = curr.y + d[1];
            if (nx >= 0 && nx < size && ny >= 0 && ny < size && maze[ny][nx] === 0 && !visited[ny][nx]) {
                visited[ny][nx] = true;
                queue.push({x: nx, y: ny});
            }
        }
    }
    return false;
}

function renderMaze() {
    gridEl.innerHTML = '';
    gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    gridEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (x === 0 && y === 0) cell.classList.add('start');
            else if (x === size - 1 && y === size - 1) cell.classList.add('goal');
            else if (maze[y][x] === 1) cell.classList.add('wall');
            gridEl.appendChild(cell);
        }
    }
    
    playerEl.innerHTML = '<div class="player-dot"></div>';
    playerEl.style.width = `${100 / size}%`;
    playerEl.style.height = `${100 / size}%`;
}

function resetStats() {
    playerPos = {x: 0, y: 0};
    moves = 0;
    timer = 0;
    isAccepting = false;
    movesEl.textContent = moves;
    timerEl.textContent = '0.0s';
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (isAccepting) return;
        timer += 0.1;
        timerEl.textContent = timer.toFixed(1) + 's';
    }, 100);
}

function updateStateDisplay() {
    const qState = `q${playerPos.y * size + playerPos.x}`;
    stateEl.textContent = qState;
    coordEl.textContent = `(${playerPos.x}, ${playerPos.y})`;
}

function logAction(msg, type = 'success') {
    const li = document.createElement('li');
    li.className = `log-item ${type}`;
    li.textContent = msg;
    logEl.appendChild(li);
    logEl.scrollTop = logEl.scrollHeight;
}

function move(dx, dy, dirName) {
    if (isAccepting) return;
    
    let nx = playerPos.x + dx;
    let ny = playerPos.y + dy;
    let currState = `q${playerPos.y * size + playerPos.x}`;
    
    // Validate bounds
    if (nx < 0 || nx >= size || ny < 0 || ny >= size) {
        showError("Invalid Transition! Boundary detected.");
        logAction(`δ(${currState}, ${dirName}) = ∅ (Rejected)`, 'error');
        return;
    }
    
    // Validate walls
    if (maze[ny][nx] === 1) {
        showError("Invalid Transition! Wall state.");
        logAction(`δ(${currState}, ${dirName}) = ∅ (Rejected)`, 'error');
        return;
    }
    
    // Success: State Transition mapping
    playerPos = {x: nx, y: ny};
    moves++;
    movesEl.textContent = moves;
    
    let nextState = `q${ny * size + nx}`;
    logAction(`δ(${currState}, ${dirName}) → ${nextState}`);
    updateStateDisplay();
    updatePlayer();
    
    // Accept state logic
    if (nx === size - 1 && ny === size - 1) {
        isAccepting = true;
        clearInterval(timerInterval);
        logAction(`Input sequence accepted by ${nextState}`, 'accept');
        setTimeout(showWinModal, 300);
    }
}

function updatePlayer() {
    playerEl.style.transform = `translate(${playerPos.x * 100}%, ${playerPos.y * 100}%)`;
}

function showError(msg) {
    errorToast.textContent = msg;
    errorToast.classList.remove('hidden');
    clearTimeout(errorToast.timer);
    errorToast.timer = setTimeout(() => errorToast.classList.add('hidden'), 2000);
}

function showWinModal() {
    document.getElementById('finalMoves').textContent = moves;
    document.getElementById('finalTime').textContent = timer.toFixed(1) + 's';
    document.getElementById('winModal').classList.remove('hidden');
}

// Controller Listeners
window.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp': 
        case 'w': move(0, -1, 'UP'); break;
        case 'ArrowDown': 
        case 's': move(0, 1, 'DOWN'); break;
        case 'ArrowLeft': 
        case 'a': move(-1, 0, 'LEFT'); break;
        case 'ArrowRight': 
        case 'd': move(1, 0, 'RIGHT'); break;
    }
});

document.getElementById('btn-up').onclick = () => move(0, -1, 'UP');
document.getElementById('btn-down').onclick = () => move(0, 1, 'DOWN');
document.getElementById('btn-left').onclick = () => move(-1, 0, 'LEFT');
document.getElementById('btn-right').onclick = () => move(1, 0, 'RIGHT');

document.querySelectorAll('.level-btn').forEach(btn => {
    btn.onclick = () => initLevel(parseInt(btn.dataset.size));
});

document.getElementById('restartBtn').onclick = () => {
    document.getElementById('winModal').classList.add('hidden');
    initLevel(size); // reload current level sizing
};

// Application Boot
initLevel(3);
