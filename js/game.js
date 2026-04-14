const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const ScoreTable = {
    1: 100,
    2: 300,
    3: 500,
    4: 800
};

class Game {
    constructor() {
        this.board = this.createEmptyBoard();
        this.currentBlock = null;
        this.nextBlock = null;
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.dropInterval = 1000;
        this.lastDropTime = 0;
        this.highScore = this.loadHighScore();
        this.linesToClear = [];
        this.clearingAnimation = false;
    }

    createEmptyBoard() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    }

    loadHighScore() {
        const saved = localStorage.getItem('tetrisHighScore');
        return saved ? parseInt(saved, 10) : 0;
    }

    saveHighScore() {
        if (this.score > 0 && this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('tetrisHighScore', this.highScore.toString());
            return true;
        }
        return false;
    }

    start() {
        this.board = this.createEmptyBoard();
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.dropInterval = 1000;
        this.currentBlock = Block.createRandom();
        this.nextBlock = Block.createRandom();
        this.lastDropTime = Date.now();
        this.linesToClear = [];
        this.clearingAnimation = false;
    }

    isValidMove(block, offsetX = 0, offsetY = 0, newShape = null) {
        const shape = newShape || block.shape;
        const newX = block.x + offsetX;
        const newY = block.y + offsetY;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const boardX = newX + col;
                    const boardY = newY + row;

                    if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
                        return false;
                    }

                    if (boardY >= 0 && this.board[boardY][boardX]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    moveLeft() {
        if (this.currentBlock && this.isValidMove(this.currentBlock, -1, 0)) {
            this.currentBlock.x--;
            return true;
        }
        return false;
    }

    moveRight() {
        if (this.currentBlock && this.isValidMove(this.currentBlock, 1, 0)) {
            this.currentBlock.x++;
            return true;
        }
        return false;
    }

    moveDown() {
        if (this.currentBlock && this.isValidMove(this.currentBlock, 0, 1)) {
            this.currentBlock.y++;
            return true;
        }
        return false;
    }

    rotate() {
        if (!this.currentBlock) return false;
        
        const rotated = this.currentBlock.rotate();
        
        if (this.isValidMove(this.currentBlock, 0, 0, rotated)) {
            this.currentBlock.setShape(rotated);
            return true;
        }
        
        const kicks = [-1, 1, -2, 2];
        for (const kick of kicks) {
            if (this.isValidMove(this.currentBlock, kick, 0, rotated)) {
                this.currentBlock.x += kick;
                this.currentBlock.setShape(rotated);
                return true;
            }
        }
        
        return false;
    }

    hardDrop() {
        if (!this.currentBlock) return 0;
        
        let dropDistance = 0;
        while (this.isValidMove(this.currentBlock, 0, dropDistance + 1)) {
            dropDistance++;
        }
        this.currentBlock.y += dropDistance;
        return dropDistance;
    }

    lockBlock() {
        if (!this.currentBlock) return;

        const shape = this.currentBlock.shape;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const boardY = this.currentBlock.y + row;
                    const boardX = this.currentBlock.x + col;
                    
                    if (boardY < 0) {
                        this.gameOver = true;
                        return;
                    }
                    
                    this.board[boardY][boardX] = this.currentBlock.color;
                }
            }
        }

        this.checkLines();
        this.spawnNewBlock();
    }

    checkLines() {
        this.linesToClear = [];
        
        for (let row = ROWS - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== null)) {
                this.linesToClear.push(row);
            }
        }
        
        if (this.linesToClear.length > 0) {
            this.clearingAnimation = true;
        }
    }

    clearLines() {
        if (this.linesToClear.length === 0) return;
        
        const clearedCount = this.linesToClear.length;
        
        for (const row of this.linesToClear) {
            this.board.splice(row, 1);
            this.board.unshift(Array(COLS).fill(null));
        }
        
        this.lines += clearedCount;
        this.score += ScoreTable[clearedCount] * this.level;
        
        this.updateLevel();
        
        this.linesToClear = [];
        this.clearingAnimation = false;
    }

    updateLevel() {
        const newLevel = Math.floor(this.lines / 10) + 1;
        if (newLevel !== this.level) {
            this.level = Math.min(newLevel, 15);
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 60);
        }
    }

    spawnNewBlock() {
        this.currentBlock = this.nextBlock;
        this.nextBlock = Block.createRandom();
        
        if (!this.isValidMove(this.currentBlock, 0, 0)) {
            this.gameOver = true;
        }
    }

    update() {
        if (this.gameOver || this.paused || this.clearingAnimation) {
            return;
        }

        const now = Date.now();
        if (now - this.lastDropTime >= this.dropInterval) {
            if (!this.moveDown()) {
                this.lockBlock();
            }
            this.lastDropTime = now;
        }
    }

    togglePause() {
        if (this.gameOver) return false;
        this.paused = !this.paused;
        if (!this.paused) {
            this.lastDropTime = Date.now();
        }
        return this.paused;
    }

    getGhostPosition() {
        if (!this.currentBlock) return null;
        
        let ghostY = this.currentBlock.y;
        while (this.isValidMove(this.currentBlock, 0, ghostY - this.currentBlock.y + 1)) {
            ghostY++;
        }
        return ghostY;
    }
}
