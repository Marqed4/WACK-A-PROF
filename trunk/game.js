// =========================================
// GLOBAL STATE VARIABLES
// =========================================
let timeLeft = 60;
let score = 0;
let missed = 0; 
let gameInterval;
let spawnTimeout; // Replaced setInterval with recursive setTimeout for dynamic speeds

// Load All-Time High Score from Local Storage
let highScore = localStorage.getItem('whackAProfHighScore') || 0;

// =========================================
// CHARACTER DICTIONARY
// =========================================
const CHARACTERS = [
    { type: 'tenured', image: 'image/tenured_prof.gif', points: 100 },
    { type: 'adjunct', image: 'image/adjunct.gif', points: 50 },
    { type: 'chair', image: 'image/deputychair.gif', points: 150 },
    { type: 'staff', image: 'image/staff.gif', points: 75 },
    { type: 'ta', image: 'image/teaching_assistant.gif', points: 25 },
    { type: 'dean', image: 'image/deanWACKAPROF.gif', points: 200 },
    { type: 'cat', image: 'image/cat.gif', points: -50 } 
];

// =========================================
// INITIALIZATION
// =========================================
window.onload = function() {
    document.getElementById('start_high_score').innerText = highScore;
};

function showDifficulty() {
    document.getElementById('start_screen').classList.add('hidden');
    document.getElementById('difficulty_layer').classList.remove('hidden');
}

// =========================================
// COUNTDOWN SEQUENCE (3-2-1-GO!)
// =========================================
function startPreGame(baseSpawnDelay, baseDisplayDuration) {
    document.getElementById('difficulty_layer').classList.add('hidden');
    
    const gameArea = document.getElementById('game_area');
    gameArea.classList.remove('hidden');
    gameArea.style.display = 'flex';
    
    const overlay = document.getElementById('countdown_overlay');
    const countdownText = document.getElementById('countdown_text');
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex'; 
    
    let count = 3;
    countdownText.innerText = count;
    
    let prepInterval = setInterval(() => {
        count--;
        if (count > 0) {
            countdownText.style.animation = 'none';
            void countdownText.offsetWidth; 
            countdownText.style.animation = 'popIn 1s ease-in-out infinite';
            countdownText.innerText = count;
        } else if (count === 0) {
            countdownText.innerText = "GO!";
        } else {
            clearInterval(prepInterval);
            overlay.classList.add('hidden');
            overlay.style.display = 'none';
            // Start actual game loop passing both variables
            startGame(baseSpawnDelay, baseDisplayDuration);
        }
    }, 1000);
}

// =========================================
// GAME CORE LOOPS & TIMER
// =========================================
function startGame(baseSpawnDelay, baseDisplayDuration) {
    runTimer();
    spawnProfessors(baseSpawnDelay, baseDisplayDuration);
}

function runTimer() {
    const countdownDiv = document.getElementById('countdown');
    gameInterval = setInterval(() => {
        timeLeft--;
        const m = Math.floor(timeLeft / 60);
        const s = timeLeft % 60;
        countdownDiv.innerText = `0${m}:${s < 10 ? '0'+s : s}`;
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// =========================================
// SPAWNING ENGINE & RAMP-UP LOGIC
// =========================================
function spawnProfessors(baseSpawnDelay, baseDisplayDuration) {
    
    function spawnNext() {
        if (timeLeft <= 0) return; // Halt spawns when game ends

        // FR6.3 Ramp-Up behavior: Gets up to 2x faster as timer approaches 0
        let speedMultiplier = 0.5 + (0.5 * (timeLeft / 60)); 
        let currentSpawnDelay = baseSpawnDelay * speedMultiplier;
        let currentDisplayDuration = baseDisplayDuration * speedMultiplier;

        // Find available empty holes to allow simultaneous characters
        let emptyHoles = [];
        for(let i = 0; i < 9; i++) {
            if (!document.getElementById(`hole_${i}`).classList.contains('prof_active')) {
                emptyHoles.push(i);
            }
        }

        if (emptyHoles.length > 0) {
            let randomHoleIndex = emptyHoles[Math.floor(Math.random() * emptyHoles.length)];
            let targetHole = document.getElementById(`hole_${randomHoleIndex}`);
            let randomChar = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
            
            // Activate hole
            targetHole.classList.add('prof_active');
            targetHole.dataset.points = randomChar.points;
            targetHole.dataset.type = randomChar.type;
            targetHole.innerHTML = `<img class="prof_img" src="${randomChar.image}" alt="${randomChar.type}">`;
            
            // Set independent timeout for this specific character to retract
            let retractTimeout = setTimeout(() => {
                if (targetHole.classList.contains('prof_active')) {
                    // Check penalties and misses if it retracted without being whacked
                    if (targetHole.dataset.type === 'dean') {
                        score -= 50;
                        if (score < 0) score = 0;
                        document.getElementById('current_score').innerText = score;
                    } else if (targetHole.dataset.type !== 'cat') {
                        missed++;
                        document.getElementById('missed_count').innerText = missed;
                    }
                    
                    // Retract visually
                    targetHole.classList.remove('prof_active');
                    targetHole.innerHTML = '';
                    delete targetHole.dataset.points;
                    delete targetHole.dataset.type;
                }
            }, currentDisplayDuration);

            // Store the timeout ID so we can cancel it if the player whacks it
            targetHole.dataset.timeoutId = retractTimeout;
        }

        // Schedule the next spawn dynamically
        spawnTimeout = setTimeout(spawnNext, currentSpawnDelay);
    }
    
    // Kick off the first spawn
    spawnNext();
}

// =========================================
// CLICK REGISTRATION & SCORING
// =========================================
function whack(holeId) {
    const hole = document.getElementById(`hole_${holeId}`);
    
    if (hole.classList.contains('prof_active')) {
        // Stop the character from retracting naturally
        clearTimeout(hole.dataset.timeoutId);
        
        const pointsEarned = parseInt(hole.dataset.points);
        score += pointsEarned;
        if (score < 0) score = 0; 
        document.getElementById('current_score').innerText = score;
        
        // Show visual hit effect
        hole.classList.remove('prof_active');
        hole.innerHTML = `<img class="hit_effect" src="image/wack.jpg" alt="Whack!">`; 
    }
}

// =========================================
// ROUND END CLEANUP
// =========================================
function endGame() {
    clearInterval(gameInterval);
    clearTimeout(spawnTimeout);
    
    // Clear all active moles immediately
    for(let i = 0; i < 9; i++) {
        let hole = document.getElementById(`hole_${i}`);
        clearTimeout(hole.dataset.timeoutId);
        hole.classList.remove('prof_active');
        hole.innerHTML = '';
    }
    
    // Save High Score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('whackAProfHighScore', highScore);
    }
    
    document.getElementById('game_area').classList.add('hidden');
    document.getElementById('game_area').style.display = ''; 
    
    document.getElementById('game_over_screen').classList.remove('hidden');
    document.getElementById('final_score').innerText = score;
    document.getElementById('end_high_score').innerText = highScore;
    document.getElementById('final_missed').innerText = missed;
}

// =========================================
// RESPONSIVE SCREEN SCALING
// =========================================
function resizeGame() {
    const wrapper = document.getElementById('game_wrapper');
    const scale = Math.min(window.innerWidth / 1520, window.innerHeight / 1080);
    
    if (scale < 1) {
        wrapper.style.transform = `scale(${scale})`;
    } else {
        wrapper.style.transform = 'scale(1)';
    }
}

window.addEventListener('resize', resizeGame);
resizeGame();

