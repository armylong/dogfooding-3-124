(function() {
    'use strict';

    const SHAPES = {
        I: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 1, 1],
                [0, 0, 0, 0],
                [0, 0, 0, 0]
            ],
            color: '#00f5ff'
        },
        O: {
            shape: [
                [1, 1],
                [1, 1]
            ],
            color: '#ffd700'
        },
        T: {
            shape: [
                [0, 1, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            color: '#9b59b6'
        },
        S: {
            shape: [
                [0, 1, 1],
                [1, 1, 0],
                [0, 0, 0]
            ],
            color: '#2ecc71'
        },
        Z: {
            shape: [
                [1, 1, 0],
                [0, 1, 1],
                [0, 0, 0]
            ],
            color: '#e74c3c'
        },
        J: {
            shape: [
                [1, 0, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            color: '#3498db'
        },
        L: {
            shape: [
                [0, 0, 1],
                [1, 1, 1],
                [0, 0, 0]
            ],
            color: '#e67e22'
        }
    };

    const SHAPE_NAMES = Object.keys(SHAPES);

    class Block {
        constructor(type) {
            this.type = type || this.getRandomType();
            this.shape = JSON.parse(JSON.stringify(SHAPES[this.type].shape));
            this.color = SHAPES[this.type].color;
            this.x = 0;
            this.y = 0;
        }

        getRandomType() {
            return SHAPE_NAMES[Math.floor(Math.random() * SHAPE_NAMES.length)];
        }

        rotate() {
            const n = this.shape.length;
            const rotated = [];
            
            for (let i = 0; i < n; i++) {
                rotated[i] = [];
                for (let j = 0; j < n; j++) {
                    rotated[i][j] = this.shape[n - 1 - j][i];
                }
            }
            
            return rotated;
        }

        rotateClockwise() {
            this.shape = this.rotate();
        }

        rotateCounterClockwise() {
            for (let i = 0; i < 3; i++) {
                this.shape = this.rotate();
            }
        }

        clone() {
            const block = new Block(this.type);
            block.shape = JSON.parse(JSON.stringify(this.shape));
            block.x = this.x;
            block.y = this.y;
            return block;
        }
    }

    window.Tetris = window.Tetris || {};
    window.Tetris.Block = Block;
    window.Tetris.SHAPES = SHAPES;
})();