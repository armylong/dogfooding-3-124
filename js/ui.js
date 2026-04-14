(function() {
    'use strict';

    class Renderer {
        constructor(game, gameCanvas, nextCanvas) {
            this.game = game;
            this.gameCanvas = gameCanvas;
            this.nextCanvas = nextCanvas;
            this.gameCtx = gameCanvas.getContext('2d');
            this.nextCtx = nextCanvas.getContext('2d');
            this.cellSize = 30;
            this.nextCellSize = 22;
            
            this.overlay = document.getElementById('gameOverlay');
            this.overlayTitle = document.getElementById('overlayTitle');
            this.overlayMessage = document.getElementById('overlayMessage');
            this.overlayBtn = document.getElementById('overlayBtn');
        }

        clear() {
            this.gameCtx.clearRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
            this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        }

        drawGrid() {
            this.gameCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            this.gameCtx.lineWidth = 1;

            for (let x = 0; x <= this.game.COLS; x++) {
                this.gameCtx.beginPath();
                this.gameCtx.moveTo(x * this.cellSize, 0);
                this.gameCtx.lineTo(x * this.cellSize, this.gameCanvas.height);
                this.gameCtx.stroke();
            }

            for (let y = 0; y <= this.game.ROWS; y++) {
                this.gameCtx.beginPath();
                this.gameCtx.moveTo(0, y * this.cellSize);
                this.gameCtx.lineTo(this.gameCanvas.width, y * this.cellSize);
                this.gameCtx.stroke();
            }
        }

        drawCell(ctx, x, y, color, cellSize) {
            const padding = 1;
            
            ctx.fillStyle = color;
            ctx.fillRect(
                x * cellSize + padding,
                y * cellSize + padding,
                cellSize - padding * 2,
                cellSize - padding * 2
            );

            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(
                x * cellSize + padding,
                y * cellSize + padding,
                cellSize - padding * 2,
                cellSize / 3
            );

            ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.lineWidth = 1;
            ctx.strokeRect(
                x * cellSize + padding,
                y * cellSize + padding,
                cellSize - padding * 2,
                cellSize - padding * 2
            );
        }

        drawBoard() {
            for (let y = 0; y < this.game.ROWS; y++) {
                for (let x = 0; x < this.game.COLS; x++) {
                    if (this.game.board[y][x]) {
                        this.drawCell(this.gameCtx, x, y, this.game.board[y][x], this.cellSize);
                    }
                }
            }
        }

        drawGhostPiece() {
            if (!this.game.currentBlock) return;

            let dropDistance = 0;
            while (!this.game.checkCollision(this.game.currentBlock, 0, dropDistance + 1)) {
                dropDistance++;
            }

            const shape = this.game.currentBlock.shape;
            const shapeRows = shape.length;
            const shapeCols = shape[0].length;

            this.gameCtx.globalAlpha = 0.2;
            for (let y = 0; y < shapeRows; y++) {
                for (let x = 0; x < shapeCols; x++) {
                    if (shape[y][x]) {
                        this.drawCell(
                            this.gameCtx,
                            this.game.currentBlock.x + x,
                            this.game.currentBlock.y + y + dropDistance,
                            this.game.currentBlock.color,
                            this.cellSize
                        );
                    }
                }
            }
            this.gameCtx.globalAlpha = 1;
        }

        drawBlock() {
            if (!this.game.currentBlock) return;

            const shape = this.game.currentBlock.shape;
            const shapeRows = shape.length;
            const shapeCols = shape[0].length;

            for (let y = 0; y < shapeRows; y++) {
                for (let x = 0; x < shapeCols; x++) {
                    if (shape[y][x]) {
                        const drawY = this.game.currentBlock.y + y;
                        if (drawY >= 0) {
                            this.drawCell(
                                this.gameCtx,
                                this.game.currentBlock.x + x,
                                drawY,
                                this.game.currentBlock.color,
                                this.cellSize
                            );
                        }
                    }
                }
            }
        }

        drawNextBlock() {
            if (!this.game.nextBlock) return;

            const shape = this.game.nextBlock.shape;
            const shapeRows = shape.length;
            const shapeCols = shape[0].length;

            const offsetX = (this.nextCanvas.width / this.nextCellSize - shapeCols) / 2;
            const offsetY = (this.nextCanvas.height / this.nextCellSize - shapeRows) / 2;

            for (let y = 0; y < shapeRows; y++) {
                for (let x = 0; x < shapeCols; x++) {
                    if (shape[y][x]) {
                        this.drawCell(
                            this.nextCtx,
                            offsetX + x,
                            offsetY + y,
                            this.game.nextBlock.color,
                            this.nextCellSize
                        );
                    }
                }
            }
        }

        updateStats() {
            document.getElementById('score').textContent = this.game.score;
            document.getElementById('highScore').textContent = this.game.highScore;
            document.getElementById('lines').textContent = this.game.lines;
            document.getElementById('level').textContent = this.game.level;

            const highScoreEl = document.getElementById('highScore');
            if (this.game.isNewHighScore && this.game.gameOver) {
                highScoreEl.classList.add('new-record');
            } else {
                highScoreEl.classList.remove('new-record');
            }
        }

        showOverlay(title, message, btnText) {
            this.overlayTitle.textContent = title;
            this.overlayMessage.textContent = message;
            this.overlayBtn.textContent = btnText;
            this.overlay.classList.add('active');
        }

        hideOverlay() {
            this.overlay.classList.remove('active');
        }

        updateOverlay() {
            if (this.game.gameOver) {
                const message = this.game.isNewHighScore 
                    ? `🎉 新纪录！最终得分: ${this.game.score}`
                    : `最终得分: ${this.game.score}`;
                this.showOverlay('游戏结束', message, '重新开始');
            } else if (this.game.paused) {
                this.showOverlay('游戏暂停', '休息一下，准备好了再继续！', '继续游戏');
            } else {
                this.hideOverlay();
            }
        }

        render() {
            this.clear();
            this.drawGrid();
            this.drawBoard();
            this.drawGhostPiece();
            this.drawBlock();
            this.drawNextBlock();
            this.updateStats();
            this.updateOverlay();
        }
    }

    window.Tetris = window.Tetris || {};
    window.Tetris.Renderer = Renderer;
})();