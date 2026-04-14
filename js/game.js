(function() {
    'use strict';

    const COLS = 10;
    const ROWS = 20;
    const EMPTY = 0;

    const POINTS = {
        1: 100,
        2: 300,
        3: 500,
        4: 800
    };

    class Game {
        constructor() {
            this.COLS = COLS;
            this.ROWS = ROWS;
            this.board = [];
            this.currentBlock = null;
            this.nextBlock = null;
            this.score = 0;
            this.lines = 0;
            this.level = 1;
            this.gameOver = false;
            this.paused = false;
            this.started = false;
            this.dropInterval = 1000;
            this.lastDropTime = 0;
            this.highScore = this.loadHighScore();
            this.isNewHighScore = false;

            this.initBoard();
        }

        initBoard() {
            this.board = [];
            for (let y = 0; y < ROWS; y++) {
                this.board[y] = [];
                for (let x = 0; x < COLS; x++) {
                    this.board[y][x] = EMPTY;
                }
            }
        }

        loadHighScore() {
            const saved = localStorage.getItem('tetris_highscore');
            return saved ? parseInt(saved, 10) : 0;
        }

        saveHighScore() {
            localStorage.setItem('tetris_highscore', this.highScore.toString());
        }

        start() {
            this.reset();
            this.started = true;
            this.paused = false;
            this.gameOver = false;
            this.spawnBlock();
        }

        reset() {
            this.initBoard();
            this.score = 0;
            this.lines = 0;
            this.level = 1;
            this.dropInterval = 1000;
            this.isNewHighScore = false;
            this.highScore = this.loadHighScore();
        }

        spawnBlock() {
            this.currentBlock = this.nextBlock || new Tetris.Block();
            this.nextBlock = new Tetris.Block();
            
            this.currentBlock.x = Math.floor((COLS - this.currentBlock.shape[0].length) / 2);
            this.currentBlock.y = 0;

            if (this.checkCollision(this.currentBlock)) {
                this.endGame();
            }
        }

        checkCollision(block, offsetX = 0, offsetY = 0, shape = null) {
            const blockShape = shape || block.shape;
            const shapeRows = blockShape.length;
            const shapeCols = blockShape[0].length;

            for (let y = 0; y < shapeRows; y++) {
                for (let x = 0; x < shapeCols; x++) {
                    if (blockShape[y][x]) {
                        const newX = block.x + x + offsetX;
                        const newY = block.y + y + offsetY;

                        if (newX < 0 || newX >= COLS || newY >= ROWS) {
                            return true;
                        }

                        if (newY >= 0 && this.board[newY][newX] !== EMPTY) {
                            return true;
                        }
                    }
                }
            }
            return false;
        }

        moveBlock(dx, dy) {
            if (!this.checkCollision(this.currentBlock, dx, dy)) {
                this.currentBlock.x += dx;
                this.currentBlock.y += dy;
                return true;
            }
            return false;
        }

        moveLeft() {
            return this.moveBlock(-1, 0);
        }

        moveRight() {
            return this.moveBlock(1, 0);
        }

        moveDown() {
            const moved = this.moveBlock(0, 1);
            if (!moved) {
                this.lockBlock();
            }
            return moved;
        }

        hardDrop() {
            let dropDistance = 0;
            while (!this.checkCollision(this.currentBlock, 0, dropDistance + 1)) {
                dropDistance++;
            }
            this.currentBlock.y += dropDistance;
            this.lockBlock();
        }

        rotateBlock() {
            const rotatedShape = this.currentBlock.rotate();
            
            if (!this.checkCollision(this.currentBlock, 0, 0, rotatedShape)) {
                this.currentBlock.shape = rotatedShape;
                return;
            }

            const kicks = [-1, 1, -2, 2];
            for (const kick of kicks) {
                if (!this.checkCollision(this.currentBlock, kick, 0, rotatedShape)) {
                    this.currentBlock.x += kick;
                    this.currentBlock.shape = rotatedShape;
                    return;
                }
            }
        }

        lockBlock() {
            const shape = this.currentBlock.shape;
            const shapeRows = shape.length;
            const shapeCols = shape[0].length;

            for (let y = 0; y < shapeRows; y++) {
                for (let x = 0; x < shapeCols; x++) {
                    if (shape[y][x]) {
                        const boardY = this.currentBlock.y + y;
                        const boardX = this.currentBlock.x + x;
                        if (boardY >= 0) {
                            this.board[boardY][boardX] = this.currentBlock.color;
                        }
                    }
                }
            }

            this.clearLines();
            this.spawnBlock();
        }

        clearLines() {
            let linesCleared = 0;

            for (let y = ROWS - 1; y >= 0; y--) {
                if (this.board[y].every(cell => cell !== EMPTY)) {
                    this.board.splice(y, 1);
                    this.board.unshift(new Array(COLS).fill(EMPTY));
                    linesCleared++;
                    y++;
                }
            }

            if (linesCleared > 0) {
                this.score += POINTS[linesCleared] * this.level;
                this.lines += linesCleared;
                this.updateLevel();
                this.checkHighScore();
            }
        }

        updateLevel() {
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            }
        }

        checkHighScore() {
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.isNewHighScore = true;
                this.saveHighScore();
            }
        }

        togglePause() {
            if (!this.started || this.gameOver) return;
            this.paused = !this.paused;
        }

        endGame() {
            this.gameOver = true;
            this.started = false;
            this.checkHighScore();
        }

        update(timestamp) {
            if (!this.started || this.paused || this.gameOver) return;

            if (timestamp - this.lastDropTime > this.dropInterval) {
                this.moveDown();
                this.lastDropTime = timestamp;
            }
        }
    }

    window.Tetris = window.Tetris || {};
    window.Tetris.Game = Game;
})();