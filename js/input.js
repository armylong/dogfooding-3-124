class InputHandler {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
        this.keyRepeatDelay = 150;
        this.keyRepeatInterval = 50;
        this.keyTimers = {};
        this.keyStates = {};
        
        this.setupKeyboardListeners();
        this.setupButtonListeners();
    }

    setupKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            
            if (this.keyStates[e.code]) return;
            
            this.keyStates[e.code] = true;
            this.handleKeyDown(e.code);
            
            if (['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.code)) {
                this.keyTimers[e.code] = setTimeout(() => {
                    this.startKeyRepeat(e.code);
                }, this.keyRepeatDelay);
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keyStates[e.code] = false;
            
            if (this.keyTimers[e.code]) {
                clearTimeout(this.keyTimers[e.code]);
                clearInterval(this.keyTimers[e.code]);
                delete this.keyTimers[e.code];
            }
        });
    }

    startKeyRepeat(code) {
        this.keyTimers[code] = setInterval(() => {
            if (this.keyStates[code]) {
                this.handleKeyDown(code);
            }
        }, this.keyRepeatInterval);
    }

    handleKeyDown(code) {
        if (this.game.gameOver) {
            if (code === 'Space' || code === 'Enter') {
                this.restartGame();
            }
            return;
        }

        if (code === 'KeyP') {
            this.togglePause();
            return;
        }

        if (this.game.paused) return;

        switch (code) {
            case 'ArrowLeft':
                this.game.moveLeft();
                break;
            case 'ArrowRight':
                this.game.moveRight();
                break;
            case 'ArrowDown':
                this.game.moveDown();
                this.game.lastDropTime = Date.now();
                break;
            case 'ArrowUp':
                this.game.rotate();
                break;
            case 'Space':
                this.game.hardDrop();
                this.game.lockBlock();
                break;
        }
    }

    setupButtonListeners() {
        const pauseBtn = document.getElementById('pauseBtn');
        const newGameBtn = document.getElementById('newGameBtn');
        const restartBtn = document.getElementById('restartBtn');

        [pauseBtn, newGameBtn, restartBtn].forEach(btn => {
            btn.addEventListener('keydown', (e) => {
                if (e.code === 'Space') {
                    e.preventDefault();
                }
            });
        });

        pauseBtn.addEventListener('click', () => {
            this.togglePause();
        });

        newGameBtn.addEventListener('click', () => {
            this.restartGame();
        });

        restartBtn.addEventListener('click', () => {
            this.restartGame();
        });
    }

    togglePause() {
        const isPaused = this.game.togglePause();
        
        if (isPaused) {
            this.ui.showPauseOverlay();
        } else {
            this.ui.hidePauseOverlay();
        }
        
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.textContent = isPaused ? '继续 (P)' : '暂停 (P)';
    }

    restartGame() {
        this.ui.hideGameOver();
        this.ui.hidePauseOverlay();
        
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.textContent = '暂停 (P)';
        
        this.game.start();
    }
}
