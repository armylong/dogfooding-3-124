class UI {
    constructor(game) {
        this.game = game;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.levelElement = document.getElementById('level');
        this.linesElement = document.getElementById('lines');
        this.pauseOverlay = document.getElementById('pauseOverlay');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        this.finalScoreElement = document.getElementById('finalScore');
        this.highScoreDisplayElement = document.getElementById('highScoreDisplay');
        this.newRecordElement = document.getElementById('newRecord');
        
        this.clearingFrame = 0;
        this.clearingAnimationId = null;
    }

    drawBlock(ctx, x, y, color, size = BLOCK_SIZE, isGhost = false) {
        const padding = 1;
        
        if (isGhost) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 1;
            ctx.fillRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
            ctx.strokeRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
            return;
        }

        const gradient = ctx.createLinearGradient(
            x * size, y * size,
            x * size + size, y * size + size
        );
        gradient.addColorStop(0, this.lightenColor(color, 30));
        gradient.addColorStop(0.5, color);
        gradient.addColorStop(1, this.darkenColor(color, 30));
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(x * size + padding, y * size + padding, size - padding * 2, 3);
        ctx.fillRect(x * size + padding, y * size + padding, 3, size - padding * 2);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x * size + padding, y * size + size - padding - 3, size - padding * 2, 3);
        ctx.fillRect(x * size + size - padding - 3, y * size + padding, 3, size - padding * 2);
        
        ctx.strokeStyle = this.darkenColor(color, 50);
        ctx.lineWidth = 1;
        ctx.strokeRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
    }

    drawBoard() {
        this.ctx.fillStyle = '#0a0a15';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x <= COLS; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * BLOCK_SIZE, 0);
            this.ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }
        for (let y = 0; y <= ROWS; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
            this.ctx.stroke();
        }
        
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (this.game.board[row][col]) {
                    this.drawBlock(this.ctx, col, row, this.game.board[row][col]);
                }
            }
        }
        
        if (this.game.clearingAnimation && this.game.linesToClear.length > 0) {
            this.drawClearingAnimation();
        }
    }

    drawClearingAnimation() {
        const flash = Math.sin(this.clearingFrame * 0.3) > 0;
        
        for (const row of this.game.linesToClear) {
            for (let col = 0; col < COLS; col++) {
                if (flash) {
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    this.ctx.fillRect(
                        col * BLOCK_SIZE + 1,
                        row * BLOCK_SIZE + 1,
                        BLOCK_SIZE - 2,
                        BLOCK_SIZE - 2
                    );
                } else {
                    this.drawBlock(this.ctx, col, row, '#ffffff');
                }
            }
        }
        
        this.clearingFrame++;
        
        if (this.clearingFrame >= 20) {
            this.game.clearLines();
            this.clearingFrame = 0;
        }
    }

    drawCurrentBlock() {
        if (!this.game.currentBlock) return;
        
        const ghostY = this.game.getGhostPosition();
        if (ghostY !== null && ghostY !== this.game.currentBlock.y) {
            const shape = this.game.currentBlock.shape;
            for (let row = 0; row < shape.length; row++) {
                for (let col = 0; col < shape[row].length; col++) {
                    if (shape[row][col]) {
                        this.drawBlock(
                            this.ctx,
                            this.game.currentBlock.x + col,
                            ghostY + row,
                            this.game.currentBlock.color,
                            BLOCK_SIZE,
                            true
                        );
                    }
                }
            }
        }
        
        const shape = this.game.currentBlock.shape;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    this.drawBlock(
                        this.ctx,
                        this.game.currentBlock.x + col,
                        this.game.currentBlock.y + row,
                        this.game.currentBlock.color
                    );
                }
            }
        }
    }

    drawNextBlock() {
        this.nextCtx.fillStyle = '#0a0a15';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (!this.game.nextBlock) return;
        
        const shape = this.game.nextBlock.shape;
        const blockSize = 25;
        const offsetX = (this.nextCanvas.width - shape[0].length * blockSize) / 2;
        const offsetY = (this.nextCanvas.height - shape.length * blockSize) / 2;
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const x = offsetX + col * blockSize;
                    const y = offsetY + row * blockSize;
                    
                    const gradient = this.nextCtx.createLinearGradient(x, y, x + blockSize, y + blockSize);
                    gradient.addColorStop(0, this.lightenColor(this.game.nextBlock.color, 30));
                    gradient.addColorStop(0.5, this.game.nextBlock.color);
                    gradient.addColorStop(1, this.darkenColor(this.game.nextBlock.color, 30));
                    
                    this.nextCtx.fillStyle = gradient;
                    this.nextCtx.fillRect(x + 1, y + 1, blockSize - 2, blockSize - 2);
                    
                    this.nextCtx.strokeStyle = this.darkenColor(this.game.nextBlock.color, 50);
                    this.nextCtx.lineWidth = 1;
                    this.nextCtx.strokeRect(x + 1, y + 1, blockSize - 2, blockSize - 2);
                }
            }
        }
    }

    updateInfo() {
        this.scoreElement.textContent = this.game.score;
        this.highScoreElement.textContent = this.game.highScore;
        this.levelElement.textContent = this.game.level;
        this.linesElement.textContent = this.game.lines;
    }

    showPauseOverlay() {
        this.pauseOverlay.classList.remove('hidden');
    }

    hidePauseOverlay() {
        this.pauseOverlay.classList.add('hidden');
    }

    showGameOver() {
        const isNewRecord = this.game.saveHighScore();
        
        this.finalScoreElement.textContent = `得分: ${this.game.score}`;
        this.highScoreDisplayElement.textContent = `最高分: ${this.game.highScore}`;
        
        if (isNewRecord) {
            this.newRecordElement.classList.remove('hidden');
        } else {
            this.newRecordElement.classList.add('hidden');
        }
        
        this.gameOverOverlay.classList.remove('hidden');
    }

    hideGameOver() {
        this.gameOverOverlay.classList.add('hidden');
    }

    render() {
        this.drawBoard();
        this.drawCurrentBlock();
        this.drawNextBlock();
        this.updateInfo();
    }
}
