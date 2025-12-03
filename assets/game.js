/* SISTEMA DE JUEGOS MODULARIZADO: AHORCADO + ROMPECABEZAS
  Autor: Kevin Hernández
  Versión Refactorizada: 2.0
*/

// --- MÓDULO DE CAMBIO DE JUEGO (Game Switcher) ---
const GameSwitcher = {
    init() {
        document.getElementById('btn-mode-hangman').addEventListener('click', (e) => {
            this.switch('ahorcado', e.target);
            HangmanGame.init();
        });
        document.getElementById('btn-mode-puzzle').addEventListener('click', (e) => {
            this.switch('rompecabezas', e.target);
            PuzzleGame.init();
        });
    },
    switch(game, btn) {
        document.getElementById('game-ahorcado').style.display = 'none';
        document.getElementById('game-rompecabezas').style.display = 'none';
        document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
        document.getElementById(`game-${game}`).style.display = 'block';
        btn.classList.add('active');
    }
};

// ==========================================
// MÓDULO DEL JUEGO DEL AHORCADO
// ==========================================
const HangmanGame = {
    // --- Configuración y Estado ---
    dbTerms: [
        { word: "RELACIONAL", hint: "Tablas conectadas entre sí." },
        { word: "MYSQL", hint: "Gestor de BD open source de Oracle." },
        { word: "CONSULTA", hint: "Petición de datos (Query)." },
        { word: "LLAVE", hint: "Identificador único (PK)." },
        { word: "MONGODB", hint: "Base de datos NoSQL popular." },
        { word: "REGISTRO", hint: "Una fila en una tabla." }
    ],
    currentItem: {},
    guessedLetters: [],
    mistakes: 0,
    maxMistakes: 6,

    // --- Referencias DOM ---
    elements: {
        wordDisplay: document.getElementById('word-display'),
        hintDisplay: document.getElementById('game-hint'),
        keyboardDiv: document.getElementById('keyboard'),
        livesDisplay: document.getElementById('lives-container'),
        canvas: document.getElementById('hangman-canvas'),
        resetBtn: document.getElementById('reset-hangman')
    },
    
    // --- Métodos ---
    init() {
        this.currentItem = this.dbTerms[Math.floor(Math.random() * this.dbTerms.length)];
        this.guessedLetters = [];
        this.mistakes = 0;
        
        this.elements.hintDisplay.textContent = `💡 Pista: ${this.currentItem.hint}`;
        this.updateLives();
        this.updateWordDisplay();
        this.createKeyboard();
        this.clearCanvas();
        this.drawGallows();

        // Resetear estilos de victoria/derrota
        this.elements.wordDisplay.style.color = 'var(--primary)';
    },

    clearCanvas() {
        const ctx = this.elements.canvas.getContext('2d');
        ctx.clearRect(0, 0, this.elements.canvas.width, this.elements.canvas.height);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#333";
        ctx.lineCap = "round";
    },

    drawGallows() {
        const ctx = this.elements.canvas.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(20, 230); ctx.lineTo(180, 230); // Base
        ctx.moveTo(50, 230); ctx.lineTo(50, 20);   // Poste
        ctx.lineTo(120, 20);  // Viga
        ctx.lineTo(120, 50);  // Cuerda
        ctx.stroke();
    },

    drawBodyPart(mistakeCount) {
        const ctx = this.elements.canvas.getContext('2d');
        ctx.beginPath();
        switch(mistakeCount) {
            case 1: ctx.arc(120, 70, 20, 0, Math.PI * 2); break; // Cabeza
            case 2: ctx.moveTo(120, 90); ctx.lineTo(120, 160); break; // Cuerpo
            case 3: ctx.moveTo(120, 100); ctx.lineTo(90, 130); break;  // Brazo I
            case 4: ctx.moveTo(120, 100); ctx.lineTo(150, 130); break; // Brazo D
            case 5: ctx.moveTo(120, 160); ctx.lineTo(90, 200); break;  // Pierna I
            case 6: ctx.moveTo(120, 160); ctx.lineTo(150, 200); break; // Pierna D
        }
        ctx.stroke();
    },

    handleGuess(letter) {
        if (this.guessedLetters.includes(letter) || this.mistakes >= this.maxMistakes) return;
        this.guessedLetters.push(letter);
        
        const btn = document.getElementById(`btn-${letter}`);
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = "0.5";
        }

        if (!this.currentItem.word.includes(letter)) {
            this.mistakes++;
            this.updateLives();
            this.drawBodyPart(this.mistakes);
        }
        this.updateWordDisplay();
        this.checkWinLoss();
    },

    updateLives() {
        let hearts = "❤️".repeat(this.maxMistakes - this.mistakes) + "💔".repeat(this.mistakes);
        this.elements.livesDisplay.textContent = hearts;
    },

    updateWordDisplay() {
        const display = this.currentItem.word.split('').map(l => this.guessedLetters.includes(l) ? l : '_').join(' ');
        this.elements.wordDisplay.textContent = display;
    },

    createKeyboard() {
        this.elements.keyboardDiv.innerHTML = '';
        'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').forEach(l => {
            const btn = document.createElement('button');
            btn.textContent = l;
            btn.id = `btn-${l}`;
            btn.setAttribute('aria-label', `Letra ${l}`);
            btn.addEventListener('click', () => this.handleGuess(l));
            this.elements.keyboardDiv.appendChild(btn);
        });
    },

    checkWinLoss() {
        if (this.mistakes >= this.maxMistakes) {
            this.elements.wordDisplay.textContent = `💀 PERDISTE: ${this.currentItem.word}`;
            this.elements.wordDisplay.style.color = "red";
            this.disableKeyboard();
        } else if (!this.elements.wordDisplay.textContent.includes('_')) {
            this.elements.wordDisplay.textContent = "🎉 ¡GANASTE!";
            this.elements.wordDisplay.style.color = "green";
            this.disableKeyboard();
        }
    },

    disableKeyboard() {
        this.elements.keyboardDiv.querySelectorAll('button').forEach(b => b.disabled = true);
    }
};

// ==========================================
// MÓDULO DEL JUEGO DEL ROMPECABEZAS
// ==========================================
const PuzzleGame = {
    // --- Estado ---
    state: [],
    solvedState: [1, 2, 3, 4, 5, 6, 7, 8, 0], // 0 es el hueco

    // --- Referencias DOM ---
    elements: {
        board: document.getElementById('puzzle-board'),
        message: document.getElementById('puzzle-msg'),
        resetBtn: document.getElementById('reset-puzzle')
    },

    // --- Métodos ---
    init() {
        this.shuffle();
        this.render();
        this.elements.message.textContent = "Ordena las piezas para completar la imagen.";
        this.elements.message.style.color = "var(--text-main)";
    },

    shuffle() {
        // Un algoritmo de barajado más robusto que garantiza que sea solucionable
        this.state = [...this.solvedState];
        let shuffleCount = 200; // Realizar un gran número de movimientos aleatorios
        for (let i = 0; i < shuffleCount; i++) {
            const emptyIndex = this.state.indexOf(0);
            const neighbors = this.getValidMoves(emptyIndex);
            const randomMoveIndex = neighbors[Math.floor(Math.random() * neighbors.length)];
            this.swap(emptyIndex, randomMoveIndex);
        }
    },
    
    getValidMoves(index) {
        const moves = [];
        const row = Math.floor(index / 3);
        const col = index % 3;
        if (col > 0) moves.push(index - 1); // Izquierda
        if (col < 2) moves.push(index + 1); // Derecha
        if (row > 0) moves.push(index - 3); // Arriba
        if (row < 2) moves.push(index + 3); // Abajo
        return moves;
    },

    render(movedIndex = -1) {
        this.elements.board.innerHTML = '';
        this.state.forEach((val, index) => {
            const piece = document.createElement('div');
            piece.className = val === 0 ? 'puzzle-piece empty-piece' : 'puzzle-piece';
            
            if (val !== 0) {
                const row = Math.floor((val - 1) / 3);
                const col = (val - 1) % 3;
                piece.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
                piece.addEventListener('click', () => this.movePiece(index));
            }

            if (index === movedIndex) {
                piece.classList.add('puzzle-piece-move');
                setTimeout(() => piece.classList.remove('puzzle-piece-move'), 300);
            }

            this.elements.board.appendChild(piece);
        });
        this.checkWin();
    },

    movePiece(index) {
        const emptyIndex = this.state.indexOf(0);
        const validMoves = this.getValidMoves(emptyIndex);
        
        if (validMoves.includes(index)) {
            this.swap(index, emptyIndex);
            this.render(emptyIndex); // Pasar el nuevo índice de la pieza movida
        }
    },
    
    swap(i, j) {
        [this.state[i], this.state[j]] = [this.state[j], this.state[i]];
    },

    checkWin() {
        if (JSON.stringify(this.state) === JSON.stringify(this.solvedState)) {
            this.elements.message.textContent = "🎉 ¡Imagen completada!";
            this.elements.message.style.color = "green";
            
            // Llenar el hueco vacío
            const emptyPiece = this.elements.board.querySelector('.empty-piece');
            if(emptyPiece) {
                emptyPiece.classList.remove('empty-piece');
                const val = this.solvedState.indexOf(0) + 1; // Debería ser 9
                const row = Math.floor((val - 1) / 3);
                const col = (val - 1) % 3;
                emptyPiece.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
            }
        }
    }
};

// ==========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ==========================================
const App = {
    init() {
        GameSwitcher.init();
        HangmanGame.init(); // Iniciar con el ahorcado por defecto
        
        // Listeners para los botones de reinicio
        HangmanGame.elements.resetBtn.addEventListener('click', () => HangmanGame.init());
        PuzzleGame.elements.resetBtn.addEventListener('click', () => PuzzleGame.init());
        
        console.log("Sistema de Juegos Inicializado.");
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());