// scripts/piece.js
class Piece {
    constructor(shape, color, x, y){
        this.shape = shape;      // Matriz 2D (ej: [[1,1,1],[0,1,0]])
        this.color = color;      // Color en formato CSS
        this.x = x;              // Posición X en el grid (columnas)
        this.y = y;              // Posición Y en el grid (filas)
    }

    // Rotar la pieza 90 grados a la derecha
    rotate(){
        const rotated = this.shape[0].map((_, idx) => 
            this.shape.map(row => row[idx]).reverse()
        );
        return new Piece(rotated, this.color, this.x, this.y);
    }

    // Clonar la pieza
    clone(){
        const newShape = this.shape.map(row => [...row]);
        return new Piece(newShape, this.color, this.x, this.y);
    }

    // Obtener ancho de la pieza
    getWidth(){
        return this.shape[0].length;
    }

    // Obtener alto de la pieza
    getHeight(){
        return this.shape.length;
    }
}