// scripts/main.js - Archivo principal con toda la lógica del Tetris

class TetrisGame {
    constructor(canvasId, nextCanvasId){
        this.canvas = document.getElementById(canvasId);
        this.nextCanvas = document.getElementById(nextCanvasId);
        this.rows = 20;
        this.cols = 10;
        this.cellSize = 30;
        this.space = 1;
        
        this.grid = new Grid(this.canvas, this.rows, this.cols, this.cellSize, this.space);
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.activePiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.gameOver = false;
        this.isPaused = false;
        this.gameInterval = null;
        this.speed = 400;
        
        this.init();
    }
    
    init(){
        this.nextCanvas.width = 120;
        this.nextCanvas.height = 120;
        this.canvas.width = this.cols * this.cellSize;
        this.canvas.height = this.rows * this.cellSize;
        
        this.nextPiece = getNextPiece();
        this.spawnNewPiece();
        
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.startGameLoop();
        this.render();
    }
    
    spawnNewPiece(){
        if(!this.nextPiece){
            this.nextPiece = getNextPiece();
        }
        
        const spawnX = Math.floor((this.cols - this.nextPiece.getWidth()) / 2);
        this.activePiece = new Piece(
            this.nextPiece.shape.map(row => [...row]),
            this.nextPiece.color,
            spawnX,
            0
        );
        
        this.nextPiece = getNextPiece();
        
        if(this.collision()){
            this.gameOver = true;
            this.stopGameLoop();
        }
    }
    
    collision(piece = this.activePiece, offsetX = 0, offsetY = 0){
        if(!piece) return true;
        
        for(let r = 0; r < piece.shape.length; r++){
            for(let c = 0; c < piece.shape[0].length; c++){
                if(piece.shape[r][c] !== 0){
                    const newRow = piece.y + r + offsetY;
                    const newCol = piece.x + c + offsetX;
                    
                    if(newRow >= this.rows || newCol < 0 || newCol >= this.cols || newRow < 0){
                        return true;
                    }
                    
                    if(newRow >= 0 && this.grid.matriz[newRow][newCol] !== 0){
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    movePiece(dx, dy){
        if(this.gameOver || this.isPaused) return false;
        
        if(!this.collision(this.activePiece, dx, dy)){
            this.activePiece.x += dx;
            this.activePiece.y += dy;
            this.render();
            return true;
        } else if(dy === 1){
            this.lockPiece();
        }
        return false;
    }
    
    rotatePiece(){
        if(this.gameOver || this.isPaused) return;
        
        const rotated = this.activePiece.rotate();
        if(!this.collision(rotated)){
            this.activePiece = rotated;
            this.render();
        } else {
            for(let offset of [-1, 1, -2, 2]){
                if(!this.collision(rotated, offset, 0)){
                    this.activePiece = rotated;
                    this.activePiece.x += offset;
                    this.render();
                    break;
                }
            }
        }
    }
    
    hardDrop(){
        if(this.gameOver || this.isPaused) return;
        
        while(!this.collision(this.activePiece, 0, 1)){
            this.activePiece.y++;
        }
        this.lockPiece();
    }
    
    lockPiece(){
        this.grid.setPiece(this.activePiece);
        
        const linesCleared = this.grid.clearLines();
        if(linesCleared > 0){
            const points = [0, 40, 100, 300, 1200];
            this.score += points[Math.min(linesCleared, 4)];
            this.updateScore();
            
            this.speed = Math.max(100, 400 - Math.floor(this.score / 400) * 30);
            this.restartGameLoop();
        }
        
        this.spawnNewPiece();
        this.render();
        
        if(this.gameOver){
            this.showGameOver();
        }
    }
    
    updateScore(){
        const scoreElement = document.getElementById('scoreValue');
        if(scoreElement){
            scoreElement.textContent = this.score;
        }
    }
    
    render(){
        this.grid.render(this.activePiece);
        this.renderNext();
        
        if(this.gameOver){
            this.grid.ctx.globalAlpha = 0.7;
            this.grid.ctx.fillStyle = '#000';
            this.grid.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.grid.ctx.globalAlpha = 1;
            this.grid.ctx.fillStyle = '#fff';
            this.grid.ctx.font = 'bold 24px monospace';
            this.grid.ctx.textAlign = 'center';
            this.grid.ctx.fillText('GAME OVER', this.canvas.width/2, this.canvas.height/2);
            this.grid.ctx.font = '12px monospace';
            this.grid.ctx.fillText('Presiona REINICIAR', this.canvas.width/2, this.canvas.height/2 + 30);
        }
        
        if(this.isPaused && !this.gameOver){
            this.grid.ctx.globalAlpha = 0.5;
            this.grid.ctx.fillStyle = '#000';
            this.grid.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.grid.ctx.globalAlpha = 1;
            this.grid.ctx.fillStyle = '#fff';
            this.grid.ctx.font = 'bold 24px monospace';
            this.grid.ctx.textAlign = 'center';
            this.grid.ctx.fillText('PAUSADO', this.canvas.width/2, this.canvas.height/2);
        }
    }
    
    renderNext(){
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        this.nextCtx.fillStyle = '#0f1720';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if(this.nextPiece){
            const cellSize = 24;
            const shape = this.nextPiece.shape;
            const startX = (this.nextCanvas.width - (shape[0].length * cellSize)) / 2;
            const startY = (this.nextCanvas.height - (shape.length * cellSize)) / 2;
            
            for(let r = 0; r < shape.length; r++){
                for(let c = 0; c < shape[0].length; c++){
                    if(shape[r][c]){
                        this.nextCtx.fillStyle = this.nextPiece.color;
                        this.nextCtx.fillRect(startX + c * cellSize, startY + r * cellSize, cellSize - 1, cellSize - 1);
                        this.nextCtx.fillStyle = 'rgba(255,255,255,0.3)';
                        this.nextCtx.fillRect(startX + c * cellSize, startY + r * cellSize, cellSize - 4, 2);
                    }
                }
            }
        }
    }
    
    handleKeyDown(e){
        if(this.gameOver){
            if(e.key === ' ' || e.key === 'Space' || e.key === 'ArrowUp' || e.key === 'r' || e.key === 'R'){
                e.preventDefault();
                this.reset();
            }
            return;
        }
        
        if(e.key === 'p' || e.key === 'P'){
            e.preventDefault();
            this.togglePause();
            return;
        }
        
        if(this.isPaused) return;
        
        switch(e.key){
            case 'ArrowLeft': e.preventDefault(); this.movePiece(-1, 0); break;
            case 'ArrowRight': e.preventDefault(); this.movePiece(1, 0); break;
            case 'ArrowDown': e.preventDefault(); this.movePiece(0, 1); break;
            case 'ArrowUp': e.preventDefault(); this.rotatePiece(); break;
            case ' ': case 'Space': e.preventDefault(); this.hardDrop(); break;
        }
    }
    
    togglePause(){
        if(!this.gameOver){
            this.isPaused = !this.isPaused;
            if(this.isPaused){
                this.stopGameLoop();
            } else {
                this.startGameLoop();
            }
            this.render();
        }
    }
    
    startGameLoop(){
        if(this.gameInterval){
            clearInterval(this.gameInterval);
        }
        this.gameInterval = setInterval(() => {
            if(!this.gameOver && !this.isPaused){
                this.movePiece(0, 1);
            }
        }, this.speed);
    }
    
    stopGameLoop(){
        if(this.gameInterval){
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
    }
    
    restartGameLoop(){
        this.stopGameLoop();
        this.startGameLoop();
    }
    
    showGameOver(){
        this.stopGameLoop();
        this.render();
    }
    
    reset(){
        this.stopGameLoop();
        this.grid.inicializarMatriz();
        this.score = 0;
        this.gameOver = false;
        this.isPaused = false;
        this.speed = 400;
        this.updateScore();
        this.nextPiece = getNextPiece();
        this.spawnNewPiece();
        this.startGameLoop();
        this.render();
    }
}

// Inicializar el juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const tetrisCanvas = document.getElementById('tetrisCanvas');
    const nextCanvas = document.getElementById('nextCanvas');
    
    if (!tetrisCanvas || !nextCanvas) {
        console.error('No se encontraron los canvas');
        return;
    }
    
    const game = new TetrisGame('tetrisCanvas', 'nextCanvas');
    
    const resetBtn = document.getElementById('resetBtn');
    if(resetBtn){
        resetBtn.addEventListener('click', () => game.reset());
    }
    
    const pauseBtn = document.getElementById('pauseBtn');
    if(pauseBtn){
        pauseBtn.addEventListener('click', () => game.togglePause());
    }
    
    console.log('🎮 Tetris inicializado - Archivos: grid.js, piece.js, tetrominos.js, main.js');
});