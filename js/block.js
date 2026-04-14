const BlockTypes = {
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
        color: '#ffeb3b'
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#9c27b0'
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: '#4caf50'
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: '#f44336'
    },
    J: {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#2196f3'
    },
    L: {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#ff9800'
    }
};

const BlockTypeKeys = Object.keys(BlockTypes);

class Block {
    constructor(type) {
        this.type = type;
        this.shape = BlockTypes[type].shape.map(row => [...row]);
        this.color = BlockTypes[type].color;
        this.x = Math.floor(10 / 2) - Math.floor(this.shape[0].length / 2);
        this.y = 0;
    }

    rotate() {
        const rows = this.shape.length;
        const cols = this.shape[0].length;
        const rotated = [];
        
        for (let i = 0; i < cols; i++) {
            rotated[i] = [];
            for (let j = 0; j < rows; j++) {
                rotated[i][j] = this.shape[rows - 1 - j][i];
            }
        }
        
        return rotated;
    }

    setShape(newShape) {
        this.shape = newShape;
    }

    static createRandom() {
        const randomType = BlockTypeKeys[Math.floor(Math.random() * BlockTypeKeys.length)];
        return new Block(randomType);
    }
}
