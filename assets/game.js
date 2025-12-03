/* SISTEMA DE JUEGOS: AHORCADO + ROMPECABEZAS
  Autor: Kevin Hernández
*/

// --- CONFIGURACIÓN AHORCADO ---
const dbTerms = [
    { word: "RELACIONAL", hint: "Tablas conectadas entre sí." },
    { word: "MYSQL", hint: "Gestor de BD open source de Oracle." },
    { word: "CONSULTA", hint: "Petición de datos (Query)." },
    { word: "LLAVE", hint: "Identificador único (PK)." },
    { word: "MONGODB", hint: "Base de datos NoSQL popular." },
    { word: "REGISTRO", hint: "Una fila en una tabla." }
];

let currentItem = {};
let guessedLetters = [];
let mistakes = 0;
const maxMistakes = 6;

// Referencias DOM Ahorcado
const wordDisplay = document.getElementById('word-display');
const hintDisplay = document.getElementById('game-hint');
const keyboardDiv = document.getElementById('keyboard');
const livesDisplay = document.getElementById('lives-container');
const canvas = document.getElementById('hangman-canvas');
const ctx = canvas.getContext('2d');

// --- CONFIGURACIÓN ROMPECABEZAS ---
const puzzleBoard = document.getElementById('puzzle-board');
const puzzleMsg = document.getElementById('puzzle-msg');
let puzzleState = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // 0 es el hueco vacío
let solvedState = [1, 2, 3, 4, 5, 6, 7, 8, 0];

// --- GESTIÓN DE PESTAÑAS (SWITCHER) ---
document.getElementById('btn-mode-hangman').addEventListener('click', (e) => {
    switchGame('ahorcado', e.target);
});
document.getElementById('btn-mode-puzzle').addEventListener('click', (e) => {
    switchGame('rompecabezas', e.target);
    initPuzzle(); // Iniciar puzzle al cambiar
});

function switchGame(game, btn) {
    document.getElementById('game-ahorcado').style.display = 'none';
    document.getElementById('game-rompecabezas').style.display = 'none';
    document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`game-${game}`).style.display = 'block';
    btn.classList.add('active');
}

// ==========================================
// LÓGICA DEL AHORCADO (CON DIBUJO)
// ==========================================

function initHangman() {
    currentItem = dbTerms[Math.floor(Math.random() * dbTerms.length)];
    guessedLetters = [];
    mistakes = 0;
    
    hintDisplay.textContent = `💡 Pista: ${currentItem.hint}`;
    updateLives();
    updateWordDisplay();
    createKeyboard();
    clearCanvas();
    drawGallows();
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#333";
    ctx.lineCap = "round";
}

function drawGallows() {
    ctx.beginPath();
    ctx.moveTo(20, 230); ctx.lineTo(180, 230);
    ctx.moveTo(50, 230); ctx.lineTo(50, 20);
    ctx.lineTo(120, 20);
    ctx.lineTo(120, 50);
    ctx.stroke();
}

function drawBodyPart(mistakeCount) {
    ctx.beginPath();
    switch(mistakeCount) {
        case 1: ctx.arc(120, 70, 20, 0, Math.PI * 2); break; // Cabeza
        case 2: ctx.moveTo(120, 90); ctx.lineTo(120, 160); break; // Cuerpo
        case 3: ctx.moveTo(120, 100); ctx.lineTo(90, 130); break; // Brazo I
        case 4: ctx.moveTo(120, 100); ctx.lineTo(150, 130); break; // Brazo D
        case 5: ctx.moveTo(120, 160); ctx.lineTo(90, 200); break; // Pierna I
        case 6: ctx.moveTo(120, 160); ctx.lineTo(150, 200); break; // Pierna D
    }
    ctx.stroke();
}

function handleGuess(letter) {
    if (guessedLetters.includes(letter) || mistakes >= maxMistakes) return;
    guessedLetters.push(letter);
    
    const btn = document.getElementById(`btn-${letter}`);
    if(btn) { btn.disabled = true; btn.style.opacity = "0.5"; }

    if (!currentItem.word.includes(letter)) {
        mistakes++;
        updateLives();
        drawBodyPart(mistakes);
    }
    updateWordDisplay();
    checkHangmanWinLoss();
}

function updateLives() {
    let hearts = "❤️".repeat(maxMistakes - mistakes) + "💔".repeat(mistakes);
    livesDisplay.textContent = hearts;
}

function updateWordDisplay() {
    const display = currentItem.word.split('').map(l => guessedLetters.includes(l) ? l : '_').join(' ');
    wordDisplay.textContent = display;
}

function createKeyboard() {
    keyboardDiv.innerHTML = '';
    'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').forEach(l => {
        const btn = document.createElement('button');
        btn.textContent = l;
        btn.id = `btn-${l}`;
        btn.addEventListener('click', () => handleGuess(l));
        keyboardDiv.appendChild(btn);
    });
}

function checkHangmanWinLoss() {
    if (mistakes >= maxMistakes) {
        wordDisplay.textContent = `💀 PERDISTE: ${currentItem.word}`;
        wordDisplay.style.color = "red";
        disableKeyboard();
    } else if (!wordDisplay.textContent.includes('_')) {
        wordDisplay.textContent = "🎉 ¡GANASTE!";
        wordDisplay.style.color = "green";
        disableKeyboard();
    }
}

function disableKeyboard() {
    keyboardDiv.querySelectorAll('button').forEach(b => b.disabled = true);
}

// ==========================================
// LÓGICA DEL ROMPECABEZAS
// ==========================================

function initPuzzle() {
    do {
        puzzleState = [...solvedState].sort(() => Math.random() - 0.5);
    } while (!isSolvable(puzzleState));
    
    renderPuzzle();
    puzzleMsg.textContent = "Mueve las piezas para completar la imagen.";
    puzzleMsg.style.color = "#333";
}

function renderPuzzle() {
    puzzleBoard.innerHTML = '';
    puzzleState.forEach((val, index) => {
        const div = document.createElement('div');
        div.className = val === 0 ? 'puzzle-piece empty-piece' : 'puzzle-piece';
        
        if (val !== 0) {
            const row = Math.floor((val - 1) / 3);
            const col = (val - 1) % 3;
            div.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
            div.addEventListener('click', () => movePiece(index));
        }
        puzzleBoard.appendChild(div);
    });
    checkPuzzleWin();
}

function movePiece(index) {
    const emptyIndex = puzzleState.indexOf(0);
    const validMoves = [index - 1, index + 1, index - 3, index + 3];
    
    if (validMoves.includes(emptyIndex)) {
        const currentRow = Math.floor(index / 3);
        const emptyRow = Math.floor(emptyIndex / 3);
        if (Math.abs(index - emptyIndex) === 1 && currentRow !== emptyRow) return;

        [puzzleState[index], puzzleState[emptyIndex]] = [puzzleState[emptyIndex], puzzleState[index]];
        renderPuzzle();
    }
}

function isSolvable(arr) {
    let inversions = 0;
    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            if (arr[i] > arr[j] && arr[i] !== 0 && arr[j] !== 0) inversions++;
        }
    }
    return inversions % 2 === 0;
}

function checkPuzzleWin() {
    if (JSON.stringify(puzzleState) === JSON.stringify(solvedState)) {
        puzzleMsg.textContent = "🎉 ¡Imagen completada!";
        puzzleMsg.style.color = "green";
    }
}

// INICIALIZACIÓN
document.getElementById('reset-hangman').addEventListener('click', initHangman);
document.getElementById('reset-puzzle').addEventListener('click', initPuzzle);
document.addEventListener('DOMContentLoaded', () => { initHangman(); });