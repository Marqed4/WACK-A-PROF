import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import * as THREE from 'three';

let timeLeft = 60;
let score = 0;
let gameInterval;
let moleInterval;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // alpha: true makes background transparent

// Add a very bright light that hits everything
const ambientLight = new THREE.AmbientLight(0xffffff, 2.0); 
scene.add(ambientLight);

// Add a "Sun" light to give it depth
const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
sunLight.position.set(5, 10, 7);
scene.add(sunLight);

renderer.setSize(window.innerWidth, window.innerHeight);
// This attaches the 3D world to your screen
document.body.appendChild(renderer.domElement);

// Add lighting so the sakuratree isn't black
const light = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(light);

camera.position.z = 10; // Move back so you can see the tree

// The loop that actually draws the frame
function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}
animate();

// Create the MTL Loader
const mtlLoader = new MTLLoader();

// 1. Load the Material file
mtlLoader.load('assets/sakuratree.mtl', (materials) => {
    materials.preload(); // Prepare the textures

    Object.values(materials.materials).forEach(material => {
        material.transparent = true;
        material.alphaTest = 0.5; // This cuts out the black edges around leaves
    });

    // 2. Create the OBJ Loader and give it the materials
    const objLoader = new OBJLoader();
    objLoader.setMaterials(materials);

    // 3. Load the OBJ file
    objLoader.load('assets/sakuratree.obj', (object) => {
        scene.add(object);
        
        // Center the object if it's too big or off-screen
        object.position.set(0, 0, 0); 
    }, 
    (xhr) => { console.log((xhr.loaded / xhr.total * 100) + '% loaded'); },
    (error) => { console.error('An error happened while loading the OBJ', error); }
    );
}, 
(xhr) => { console.log('MTL ' + (xhr.loaded / xhr.total * 100) + '% loaded'); },
(error) => { console.error('An error happened while loading the MTL', error); }
);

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

window.showDifficulty = showDifficulty;
window.showRules = showRules;
window.hideRules = hideRules;
window.startGame = startGame;
window.whack = whack;