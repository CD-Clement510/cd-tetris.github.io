// scripts/tetrominos.js
const TETROMINOS = [
    {   // I - Cyan
        shapes: [
            [[1,1,1,1]],
            [[1],[1],[1],[1]]
        ],
        color: '#2ad4e3'
    },
    {   // O - Amarillo
        shapes: [
            [[1,1],
             [1,1]]
        ],
        color: '#f7e476'
    },
    {   // T - Morado
        shapes: [
            [[0,1,0],
             [1,1,1]],
            [[1,0],
             [1,1],
             [1,0]],
            [[1,1,1],
             [0,1,0]],
            [[0,1],
             [1,1],
             [0,1]]
        ],
        color: '#c569de'
    },
    {   // S - Verde
        shapes: [
            [[0,1,1],
             [1,1,0]],
            [[1,0],
             [1,1],
             [0,1]]
        ],
        color: '#6fcf97'
    },
    {   // Z - Rojo
        shapes: [
            [[1,1,0],
             [0,1,1]],
            [[0,1],
             [1,1],
             [1,0]]
        ],
        color: '#e66767'
    },
    {   // L - Naranja
        shapes: [
            [[1,0,0],
             [1,1,1]],
            [[1,1],
             [1,0],
             [1,0]],
            [[1,1,1],
             [0,0,1]],
            [[0,1],
             [0,1],
             [1,1]]
        ],
        color: '#e9a26c'
    },
    {   // J - Azul
        shapes: [
            [[0,0,1],
             [1,1,1]],
            [[1,0],
             [1,0],
             [1,1]],
            [[1,1,1],
             [1,0,0]],
            [[1,1],
             [0,1],
             [0,1]]
        ],
        color: '#5dadec'
    }
];

// Función para obtener una pieza aleatoria
function getRandomPiece(x, y){
    const idx = Math.floor(Math.random() * TETROMINOS.length);
    const tet = TETROMINOS[idx];
    const shapeIdx = Math.floor(Math.random() * tet.shapes.length);
    const shape = tet.shapes[shapeIdx].map(row => [...row]);
    return new Piece(shape, tet.color, x, y);
}

// Función para obtener la siguiente pieza
function getNextPiece(){
    return getRandomPiece(0, 0);
}