// scripts/grid.js
class Grid {
    constructor(canvas, rows, cols, cellSize, space){
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.rows = rows;        // 20 filas
        this.cols = cols;        // 10 columnas
        this.cellSize = cellSize; // 30px
        this.space = space;       // espacio entre celdas (opcional)
        this.matriz = [];
        this.inicializarMatriz();
    }

    // Inicializar matriz con ceros
    inicializarMatriz(){
        for(let r = 0; r < this.rows; r++){
            this.matriz[r] = [];
            for(let c = 0; c < this.cols; c++){  // ¡c < this.cols, no rows!
                this.matriz[r][c] = 0;
            }
        }
    }

    // Reiniciar matriz (alias)
    restarMatriz(){
        this.inicializarMatriz();
    }

    // Dibujar un cuadrado (celda)
    drawSquare(x, y, side, color, borderColor = '#2c3e50'){
        const borderSize = Math.max(1, side / 15);
        
        // Sombra sutil
        this.ctx.shadowBlur = 0;
        
        // Relleno
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, side - this.space, side - this.space);
        
        // Borde
        if(borderColor){
            this.ctx.strokeStyle = borderColor;
            this.ctx.lineWidth = borderSize;
            this.ctx.strokeRect(x, y, side - this.space, side - this.space);
        }
        
        // Efecto 3D simple (brillo arriba/izquierda)
        this.ctx.fillStyle = 'rgba(255,255,255,0.2)';
        this.ctx.fillRect(x, y, side - this.space, borderSize);
    }

    // Dibujar toda la cuadrícula (fondo)
    drawGrid(){
        for(let row = 0; row < this.rows; row++){
            for(let col = 0; col < this.cols; col++){
                const x = col * this.cellSize;
                const y = row * this.cellSize;
                const color = this.matriz[row][col] || '#0f1720';
                this.drawSquare(x, y, this.cellSize, color, '#1e2a3a');
            }
        }
    }

    // Verificar si una posición está ocupada
    isOccupied(row, col){
        if(row < 0 || row >= this.rows || col < 0 || col >= this.cols){
            return true; // Fuera de límites
        }
        return this.matriz[row][col] !== 0;
    }

    // Fijar una pieza en la matriz
    setPiece(piece){
        for(let r = 0; r < piece.shape.length; r++){
            for(let c = 0; c < piece.shape[0].length; c++){
                if(piece.shape[r][c] !== 0){
                    const boardRow = piece.y + r;
                    const boardCol = piece.x + c;
                    if(boardRow >= 0 && boardRow < this.rows && 
                       boardCol >= 0 && boardCol < this.cols){
                        this.matriz[boardRow][boardCol] = piece.color;
                    }
                }
            }
        }
    }

    // Eliminar líneas completas y retornar cuántas se eliminaron
    clearLines(){
        let linesCleared = 0;
        
        for(let row = this.rows - 1; row >= 0; ){
            let full = true;
            for(let col = 0; col < this.cols; col++){
                if(this.matriz[row][col] === 0){
                    full = false;
                    break;
                }
            }
            
            if(full){
                // Eliminar fila
                for(let r = row; r > 0; r--){
                    this.matriz[r] = [...this.matriz[r-1]];
                }
                this.matriz[0] = new Array(this.cols).fill(0);
                linesCleared++;
                // No incrementamos row porque las filas bajan
            } else {
                row--;
            }
        }
        
        return linesCleared;
    }

    // Dibujar una pieza flotante (activa)
    drawPiece(piece){
        for(let r = 0; r < piece.shape.length; r++){
            for(let c = 0; c < piece.shape[0].length; c++){
                if(piece.shape[r][c] !== 0){
                    const x = (piece.x + c) * this.cellSize;
                    const y = (piece.y + r) * this.cellSize;
                    this.drawSquare(x, y, this.cellSize, piece.color, '#ffffff');
                }
            }
        }
    }

    // Render completo
    render(piece = null){
        this.drawGrid();
        if(piece){
            this.drawPiece(piece);
        }
    }
}