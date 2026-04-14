class TetrisGame {
    constructor() {
        this.game = new Game();
        this.ui = new UI(this.game);
        this.inputHandler = new InputHandler(this.game, this.ui);
        this.animationFrameId = null;
        this.lastRenderTime = 0;
        
        this.game.start();
        this.startGameLoop();
    }

    startGameLoop() {
        const gameLoop = (currentTime) => {
            this.animationFrameId = requestAnimationFrame(gameLoop);
            
            if (!this.game.gameOver && !this.game.paused) {
                this.game.update();
            }
            
            this.ui.render();
            
            if (this.game.gameOver && !this.ui.gameOverOverlay.classList.contains('hidden') === false) {
                this.ui.showGameOver();
            }
        };
        
        this.animationFrameId = requestAnimationFrame(gameLoop);
    }

    stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }
}

let tetrisGame;

document.addEventListener('DOMContentLoaded', () => {
    tetrisGame = new TetrisGame();
});
