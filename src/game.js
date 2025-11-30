import './style.css';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = 800;
    this.height = 600;
    
    // Game State
    this.state = 'start'; // start, playing, gameover
    this.score = 0;
    this.highScore = localStorage.getItem('saltarin_highscore') || 0;
    this.lives = 3;
    this.frames = 0;
    this.gameSpeed = 2;
    
    // Input
    this.keys = {
      left: false,
      right: false,
      space: false
    };
    
    // Entities
    this.player = null;
    this.platforms = [];
    this.particles = [];
    
    // Audio Context (initialized on user interaction)
    this.audioCtx = null;
    
    this.init();
    this.setupInputs();
    this.resize();
    
    window.addEventListener('resize', () => this.resize());
    
    // Start loop
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  
  init() {
    // Reset game state
    this.score = 0;
    this.lives = 3;
    this.gameSpeed = 2;
    this.platforms = [];
    this.particles = [];
    
    // Create player
    this.player = {
      x: this.width / 2 - 16,
      y: this.height - 100,
      width: 32,
      height: 32,
      vx: 0,
      vy: 0,
      speed: 5,
      jumpForce: -12,
      grounded: false,
      color: '#00FFFF' // Cyan
    };
    
    // Create initial platforms
    this.generateInitialPlatforms();
    
    this.updateUI();
  }
  
  resize() {
    // Keep aspect ratio but scale to fit container
    const container = document.getElementById('game-container');
    const rect = container.getBoundingClientRect();
    
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    // Handle CSS scaling
    // The canvas internal resolution is fixed (800x600)
    // CSS handles the display size
  }
  
  setupInputs() {
    // Keyboard
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'Space') {
        this.keys.space = true;
        if (this.state === 'start' || this.state === 'gameover') {
          // Handled by buttons, but space also works
          // this.startGame(); 
        } else if (this.state === 'playing' && this.player.grounded) {
          this.jump();
        }
      }
    });
    
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'Space') this.keys.space = false;
    });
    
    // UI Buttons
    document.getElementById('start-btn').addEventListener('click', () => this.startGame());
    document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
    
    // Mobile Controls
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnJump = document.getElementById('btn-jump');
    
    const addTouch = (elem, key, val) => {
      elem.addEventListener('touchstart', (e) => { e.preventDefault(); this.keys[key] = true; if(key === 'space' && this.player.grounded) this.jump(); });
      elem.addEventListener('touchend', (e) => { e.preventDefault(); this.keys[key] = false; });
      elem.addEventListener('mousedown', (e) => { this.keys[key] = true; if(key === 'space' && this.player.grounded) this.jump(); });
      elem.addEventListener('mouseup', (e) => { this.keys[key] = false; });
    };
    
    addTouch(btnLeft, 'left');
    addTouch(btnRight, 'right');
    addTouch(btnJump, 'space');
  }
  
  startGame() {
    this.state = 'playing';
    this.init();
    
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    
    // Check if mobile for controls
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      document.getElementById('mobile-controls').style.display = 'flex';
    }
    
    this.playSound('start');
  }
  
  gameOver() {
    this.state = 'gameover';
    
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('saltarin_highscore', this.highScore);
    }
    
    document.getElementById('final-score').innerText = Math.floor(this.score);
    document.getElementById('game-over-screen').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('mobile-controls').style.display = 'none';
    
    this.playSound('gameover');
  }
  
  jump() {
    this.player.vy = this.player.jumpForce;
    this.player.grounded = false;
    this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height, 5, '#FFF');
    this.playSound('jump');
  }
  
  generateInitialPlatforms() {
    // Ground
    this.platforms.push({
      x: 0,
      y: this.height - 40,
      width: this.width,
      height: 40,
      type: 'ground',
      color: '#D700D7' // Magenta
    });
    
    // Random platforms
    for (let i = 0; i < 6; i++) {
      this.addPlatform(this.height - 150 - (i * 100));
    }
  }
  
  addPlatform(y) {
    const width = 100 + Math.random() * 100;
    const x = Math.random() * (this.width - width);
    
    this.platforms.push({
      x,
      y,
      width,
      height: 20,
      type: 'platform',
      color: Math.random() > 0.5 ? '#00D700' : '#D7D700', // Green or Yellow
      moving: Math.random() > 0.7,
      vx: (Math.random() - 0.5) * 4
    });
  }
  
  createParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 1.0,
        color
      });
    }
  }
  
  playSound(type) {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    
    if (type === 'jump') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, this.audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.1);
    } else if (type === 'score') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
      osc.frequency.setValueAtTime(1200, this.audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.1);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.audioCtx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.5);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.5);
    } else if (type === 'start') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, this.audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.3);
    }
  }
  
  update() {
    if (this.state !== 'playing') return;
    
    this.frames++;
    this.score += 0.05; // Time score
    
    // Increase speed over time
    if (this.frames % 600 === 0) {
      this.gameSpeed += 0.2;
    }
    
    // Player Movement
    if (this.keys.left) this.player.vx = -this.player.speed;
    else if (this.keys.right) this.player.vx = this.player.speed;
    else this.player.vx = 0;
    
    this.player.x += this.player.vx;
    this.player.y += this.player.vy;
    this.player.vy += 0.6; // Gravity
    
    // Screen boundaries
    if (this.player.x < 0) this.player.x = 0;
    if (this.player.x + this.player.width > this.width) this.player.x = this.width - this.player.width;
    
    // Fall check
    if (this.player.y > this.height) {
      this.lives--;
      this.playSound('gameover');
      if (this.lives <= 0) {
        this.gameOver();
      } else {
        // Respawn
        this.player.y = 0;
        this.player.vy = 0;
        // Find highest platform to spawn above
        const highest = this.platforms.reduce((prev, current) => (prev.y < current.y) ? prev : current);
        this.player.x = highest.x + highest.width/2 - this.player.width/2;
      }
    }
    
    // Platform collision
    this.player.grounded = false;
    this.platforms.forEach(p => {
      // Moving platforms
      if (p.moving) {
        p.x += p.vx;
        if (p.x < 0 || p.x + p.width > this.width) p.vx *= -1;
      }
      
      // Collision
      if (this.player.vy > 0 && // Falling
          this.player.x < p.x + p.width &&
          this.player.x + this.player.width > p.x &&
          this.player.y + this.player.height > p.y &&
          this.player.y + this.player.height < p.y + p.height + 10) { // Tolerance
        
        this.player.y = p.y - this.player.height;
        this.player.vy = 0;
        this.player.grounded = true;
        
        // Move with platform
        if (p.moving) {
          this.player.x += p.vx;
        }
      }
    });
    
    // Scroll up
    if (this.player.y < this.height / 3) {
      const diff = (this.height / 3) - this.player.y;
      this.player.y += diff;
      this.platforms.forEach(p => {
        p.y += diff;
        if (p.y > this.height) {
          // Remove platform and add new one
          const index = this.platforms.indexOf(p);
          this.platforms.splice(index, 1);
          this.score += 10;
          this.playSound('score');
          this.addPlatform(this.platforms[this.platforms.length - 1].y - 100 - Math.random() * 50);
        }
      });
    }
    
    // Particles
    this.particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if (p.life <= 0) this.particles.splice(i, 1);
    });
    
    this.updateUI();
  }
  
  updateUI() {
    document.getElementById('score').innerText = Math.floor(this.score).toString().padStart(6, '0');
    document.getElementById('high-score').innerText = Math.floor(this.highScore).toString().padStart(6, '0');
    document.getElementById('lives').innerText = this.lives;
  }
  
  draw() {
    // Clear background
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw Platforms
    this.platforms.forEach(p => {
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(p.x, p.y, p.width, p.height);
      
      // Retro pattern on platforms
      this.ctx.fillStyle = 'rgba(0,0,0,0.2)';
      this.ctx.fillRect(p.x + 4, p.y + 4, p.width - 8, p.height - 8);
    });
    
    // Draw Player
    if (this.state !== 'gameover') {
      this.ctx.fillStyle = this.player.color;
      this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
      
      // Eyes
      this.ctx.fillStyle = '#000';
      if (this.keys.right) {
        this.ctx.fillRect(this.player.x + 20, this.player.y + 8, 4, 4);
        this.ctx.fillRect(this.player.x + 26, this.player.y + 8, 4, 4);
      } else if (this.keys.left) {
        this.ctx.fillRect(this.player.x + 2, this.player.y + 8, 4, 4);
        this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 4, 4);
      } else {
        this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 4, 4);
        this.ctx.fillRect(this.player.x + 20, this.player.y + 8, 4, 4);
      }
    }
    
    // Draw Particles
    this.particles.forEach(p => {
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.fillRect(p.x, p.y, 4, 4);
      this.ctx.globalAlpha = 1.0;
    });
  }
  
  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
}

export default Game;
