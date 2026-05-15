let timeLeft = 60;
let score = 0;
let gameInterval;
let moleInterval;

// 1. UI Navigation Functions
function showDifficulty() {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('difficulty-layer').classList.remove('hidden');
}

function showRules() {
    document.getElementById('rules-overlay').classList.remove('hidden');
}

function hideRules() {
    document.getElementById('rules-overlay').classList.add('hidden');
}

// 2. Main Game Start (Triggers on difficulty selection)
function startGame(spawnDelay) {
    // Hide difficulty layer, show game area
    document.getElementById('difficulty-layer').classList.add('hidden');
    document.getElementById('game-area').classList.remove('hidden');
    
    runTimer();
    spawnProfessors(spawnDelay);
}

// 3. Timer Logic
function runTimer() {
    const countdownDiv = document.getElementById('countdown');
    
    gameInterval = setInterval(() => {
        timeLeft--;
        
        let m = Math.floor(timeLeft / 60);
        let s = timeLeft % 60;
        countdownDiv.innerText = `0${m}:${s < 10 ? '0'+s : s}`;
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// 4. Mole Spawning Logic
function spawnProfessors(delay) {
    moleInterval = setInterval(() => {
        // Clear all holes
        for(let i = 0; i < 9; i++) {
            document.getElementById(`hole-${i}`).classList.remove('prof-active');
        }
        
        // Randomly spawn a new professor
        let randomHole = Math.floor(Math.random() * 9);
        document.getElementById(`hole-${randomHole}`).classList.add('prof-active');
    }, delay); // Delay is based on chosen difficulty
}

// 5. Whack Logic
function whack(holeId) {
    let hole = document.getElementById(`hole-${holeId}`);
    if (hole.classList.contains('prof-active')) {
        score += 10;
        // Update score UI (matching Graphics team's ID)
        document.getElementById('current-score').innerText = score;
        hole.classList.remove('prof-active'); 
    }
}

// 6. Game Over Sequence
function endGame() {
    clearInterval(gameInterval);
    clearInterval(moleInterval);
    
    // Hide game area, show game over screen
    document.getElementById('game-area').classList.add('hidden');
    document.getElementById('game-over-screen').classList.remove('hidden');
    
    // Display final score
    document.getElementById('final-score').innerText = score;
}