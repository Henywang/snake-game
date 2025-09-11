// 贪吃蛇游戏主逻辑
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.exitBtn = document.getElementById('exitBtn');
        this.resetHighScoreBtn = document.getElementById('resetHighScoreBtn');
        
        // 游戏配置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.snake = [{ x: 10, y: 10 }];
        this.food = { x: 15, y: 15 };
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        
        // 速度设置
        this.speeds = {
            slow: 200,
            medium: 150,
            fast: 100
        };
        this.currentSpeed = 'slow';
        this.gameSpeed = this.speeds.slow;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.generateFood();
        this.updateHighScore();
        this.draw();
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning || this.gamePaused) return;
            
            switch(e.key) {
                case 'ArrowUp':
                    if (this.dy !== 1) {
                        this.dx = 0;
                        this.dy = -1;
                    }
                    break;
                case 'ArrowDown':
                    if (this.dy !== -1) {
                        this.dx = 0;
                        this.dy = 1;
                    }
                    break;
                case 'ArrowLeft':
                    if (this.dx !== 1) {
                        this.dx = -1;
                        this.dy = 0;
                    }
                    break;
                case 'ArrowRight':
                    if (this.dx !== -1) {
                        this.dx = 1;
                        this.dy = 0;
                    }
                    break;
                case ' ':
                    e.preventDefault();
                    this.togglePause();
                    break;
            }
        });
        
        // 速度按钮
        document.querySelectorAll('.speed-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const speed = btn.dataset.speed;
                this.setSpeed(speed);
                
                // 更新按钮状态
                document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // 暂停按钮
        this.pauseBtn.addEventListener('click', () => {
            this.togglePause();
        });
        
        // 退出按钮
        this.exitBtn.addEventListener('click', () => {
            this.exitGame();
        });
        
        // 重置最高分按钮
        this.resetHighScoreBtn.addEventListener('click', () => {
            this.resetHighScore();
        });
        
        // 点击画布开始游戏
        this.canvas.addEventListener('click', () => {
            if (!this.gameRunning && !this.gamePaused) {
                this.startGame();
            }
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 1;
        this.dy = 0;
        this.score = 0;
        this.updateScore();
        this.generateFood();
        this.gameOverElement.style.display = 'none';
        document.body.classList.remove('game-paused');
        this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
    }
    
    update() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.moveSnake();
        
        if (this.checkCollision()) {
            this.gameOver();
            return;
        }
        
        if (this.checkFoodCollision()) {
            this.eatFood();
        }
        
        this.draw();
    }
    
    moveSnake() {
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
        this.snake.unshift(head);
        
        // 如果没有吃到食物，移除尾部
        if (!this.checkFoodCollision()) {
            this.snake.pop();
        }
    }
    
    checkCollision() {
        const head = this.snake[0];
        
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    checkFoodCollision() {
        const head = this.snake[0];
        return head.x === this.food.x && head.y === this.food.y;
    }
    
    eatFood() {
        this.score += 10;
        this.updateScore();
        this.generateFood();
    }
    
    generateFood() {
        let foodPosition;
        do {
            foodPosition = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === foodPosition.x && segment.y === foodPosition.y));
        
        this.food = foodPosition;
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制蛇
        this.ctx.fillStyle = '#007aff';
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头使用更深的颜色
                this.ctx.fillStyle = '#0056cc';
            } else {
                this.ctx.fillStyle = '#007aff';
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });
        
        // 绘制食物
        this.ctx.fillStyle = '#ff3b30';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        
        // 如果游戏未开始，显示提示
        if (!this.gameRunning && !this.gamePaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '24px -apple-system, BlinkMacSystemFont, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('点击开始游戏', this.canvas.width / 2, this.canvas.height / 2);
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateHighScore();
        }
    }
    
    updateHighScore() {
        this.highScoreElement.textContent = this.highScore;
    }
    
    loadHighScore() {
        const saved = localStorage.getItem('snakeHighScore');
        return saved ? parseInt(saved) : 0;
    }
    
    saveHighScore() {
        localStorage.setItem('snakeHighScore', this.highScore.toString());
    }
    
    resetHighScore() {
        this.highScore = 0;
        localStorage.removeItem('snakeHighScore');
        this.updateHighScore();
    }
    
    setSpeed(speed) {
        this.currentSpeed = speed;
        this.gameSpeed = this.speeds[speed];
        
        // 如果游戏正在运行，重新设置定时器
        if (this.gameRunning && !this.gamePaused) {
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            clearInterval(this.gameLoop);
            this.pauseBtn.textContent = 'Resume';
            document.body.classList.add('game-paused');
        } else {
            this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
            this.pauseBtn.textContent = 'Pause';
            document.body.classList.remove('game-paused');
        }
    }
    
    exitGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        clearInterval(this.gameLoop);
        this.pauseBtn.textContent = 'Pause';
        document.body.classList.remove('game-paused');
        this.draw();
    }
    
    gameOver() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.style.display = 'block';
        document.body.classList.remove('game-paused');
        this.pauseBtn.textContent = 'Pause';
    }
}

// 重新开始游戏
function restartGame() {
    game.startGame();
}

// 初始化游戏
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new SnakeGame();
});

// 防止方向键滚动页面
document.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
});