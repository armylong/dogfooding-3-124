(function() {
    'use strict';

    class InputHandler {
        constructor(game, renderer) {
            this.game = game;
            this.renderer = renderer;
            this.setupKeyboardListeners();
            this.setupButtonListeners();
        }

        setupKeyboardListeners() {
            document.addEventListener('keydown', (e) => {
                if (e.key === 'p' || e.key === 'P') {
                    e.preventDefault();
                    this.game.togglePause();
                    return;
                }

                if (!this.game.started || this.game.gameOver || this.game.paused) return;

                switch(e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        this.game.moveLeft();
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        this.game.moveRight();
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        this.game.moveDown();
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        this.game.rotateBlock();
                        break;
                    case ' ':
                        e.preventDefault();
                        this.game.hardDrop();
                        break;
                }
            });
        }

        setupButtonListeners() {
            const startBtn = document.getElementById('startBtn');
            const pauseBtn = document.getElementById('pauseBtn');
            const overlayBtn = document.getElementById('overlayBtn');

            startBtn.addEventListener('click', () => {
                this.game.start();
                startBtn.textContent = '重新开始';
                pauseBtn.disabled = false;
            });

            pauseBtn.addEventListener('click', () => {
                this.game.togglePause();
                pauseBtn.textContent = this.game.paused ? '继续' : '暂停';
            });

            overlayBtn.addEventListener('click', () => {
                if (this.game.gameOver) {
                    this.game.start();
                    startBtn.textContent = '重新开始';
                    pauseBtn.disabled = false;
                } else if (this.game.paused) {
                    this.game.togglePause();
                    pauseBtn.textContent = '暂停';
                }
            });
        }
    }

    class TetrisApp {
        constructor() {
            this.game = new Tetris.Game();
            
            const gameCanvas = document.getElementById('gameCanvas');
            const nextCanvas = document.getElementById('nextCanvas');
            
            this.renderer = new Tetris.Renderer(this.game, gameCanvas, nextCanvas);
            this.inputHandler = new InputHandler(this.game, this.renderer);
            
            this.animationId = null;
            this.start();
        }

        start() {
            this.gameLoop(0);
        }

        gameLoop(timestamp) {
            this.game.update(timestamp);
            this.renderer.render();
            this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        new TetrisApp();
    });
})();