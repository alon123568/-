(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const ui = document.getElementById('ui');
  const startBtn = document.getElementById('startBtn');

  // Resize canvas to full-viewport, handle DPR for sharpness
  const resize = () => {
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener('resize', resize);
  resize();

  // Game constants
  const GRAVITY = 2000;       // px/s^2
  const JUMP_VELOCITY = -750; // px/s
  const GROUND_H = 90;        // ground height
  const PLAYER_SIZE = 40;     // square
  const PIPE_W = 70;
  const GAP_MIN = 160;
  const GAP_MAX = 230;
  const PIPE_SPEED = 200;     // px/s
  const SPAWN_EVERY = 1.2;    // seconds

  // Game state
  let running = false;
  let lastTime = 0;
  let player, pipes, score, spawnTimer, best = 0, gameOver = false;

  const reset = () => {
    player = {
      x: Math.max(50, canvas.width/2/ (ctx.getTransform().a) * 0.3),
      y: canvas.height/ (ctx.getTransform().a) * 0.4,
      vy: 0
    };
    pipes = [];
    score = 0;
    spawnTimer = 0;
    gameOver = false;
  };

  const rand = (a,b) => a + Math.random()*(b-a);

  function spawnPipe() {
    const h = canvas.height / (ctx.getTransform().a);
    const gap = rand(GAP_MIN, GAP_MAX);
    const topH = rand(50, h - GROUND_H - 50 - gap);
    const bottomY = topH + gap;
    pipes.push({
      x: canvas.width / (ctx.getTransform().a) + PIPE_W,
      topH,
      bottomY,
      passed: false
    });
  }

  function update(dt) {
    if (gameOver) return;
    // Player physics
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;

    // Ground collision
    const h = canvas.height / (ctx.getTransform().a);
    if (player.y + PLAYER_SIZE/2 >= h - GROUND_H) {
      player.y = h - GROUND_H - PLAYER_SIZE/2;
      gameOver = true;
    }
    if (player.y - PLAYER_SIZE/2 <= 0) {
      player.y = PLAYER_SIZE/2;
      player.vy = 0;
    }

    // Pipes
    spawnTimer += dt;
    if (spawnTimer >= SPAWN_EVERY) {
      spawnTimer = 0;
      spawnPipe();
    }
    for (let i = pipes.length-1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= PIPE_SPEED * dt;
      // Scoring
      if (!p.passed && p.x + PIPE_W < player.x - PLAYER_SIZE/2) {
        p.passed = true;
        score++;
        best = Math.max(best, score);
      }
      // Off-screen
      if (p.x + PIPE_W < -5) pipes.splice(i,1);
      // Collision
      const px1 = player.x - PLAYER_SIZE/2, px2 = player.x + PLAYER_SIZE/2;
      const py1 = player.y - PLAYER_SIZE/2, py2 = player.y + PLAYER_SIZE/2;
      const topRect = {x:p.x, y:0, w:PIPE_W, h:p.topH};
      const botRect = {x:p.x, y:p.bottomY, w:PIPE_W, h:h - GROUND_H - p.bottomY};
      if (rectOverlap(px1, py1, PLAYER_SIZE, PLAYER_SIZE, topRect.x, topRect.y, topRect.w, topRect.h) ||
          rectOverlap(px1, py1, PLAYER_SIZE, PLAYER_SIZE, botRect.x, botRect.y, botRect.w, botRect.h)) {
        gameOver = true;
      }
    }
  }

  function rectOverlap(x1,y1,w1,h1,x2,y2,w2,h2){
    return !(x1+w1 < x2 || x1 > x2+w2 || y1+h1 < y2 || y1 > y2+h2);
  }

  function draw() {
    const w = canvas.width / (ctx.getTransform().a);
    const h = canvas.height / (ctx.getTransform().a);

    // Sky
    ctx.fillStyle = '#0a0d1a';
    ctx.fillRect(0,0,w,h);

    // Parallax stars
    ctx.fillStyle = '#ffffff';
    for (let i=0;i<40;i++){
      const sx = (i*97 % w);
      const sy = (i*71 % (h - GROUND_H - 20));
      ctx.fillRect((sx - (performance.now()/50 % w) + w) % w, sy, 2, 2);
    }

    // Ground
    ctx.fillStyle = '#223';
    ctx.fillRect(0, h - GROUND_H, w, GROUND_H);

    // Pipes
    ctx.fillStyle = '#39c5bb';
    pipes.forEach(p => {
      ctx.fillRect(p.x, 0, PIPE_W, p.topH);
      ctx.fillRect(p.x, p.bottomY, PIPE_W, h - GROUND_H - p.bottomY);
    });

    // Player
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(player.x - PLAYER_SIZE/2, player.y - PLAYER_SIZE/2, PLAYER_SIZE, PLAYER_SIZE);

    // Score
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui, Arial';
    ctx.textAlign = 'left';
    ctx.fillText('נקודות: ' + score, 12, 32);
    ctx.textAlign = 'right';
    ctx.fillText('שיא: ' + best, w - 12, 32);

    if (gameOver) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 28px system-ui, Arial';
      ctx.fillText('נגמר המשחק!', w/2, h/2 - 10);
      ctx.font = '18px system-ui, Arial';
      ctx.fillText('גע במסך כדי לשחק שוב', w/2, h/2 + 20);
    }
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.033, (ts - lastTime)/1000); // clamp
    lastTime = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function jump() {
    if (!running) return;
    if (gameOver) {
      reset();
      return;
    }
    player.vy = JUMP_VELOCITY;
  }

  function start() {
    ui.style.display = 'none';
    running = true;
    lastTime = 0;
    reset();
    requestAnimationFrame(loop);
  }

  // Input
  canvas.addEventListener('touchstart', e => { e.preventDefault(); jump(); }, {passive:false});
  canvas.addEventListener('mousedown', jump);
  window.addEventListener('keydown', (e)=> {
    if (e.code === 'Space' || e.code === 'ArrowUp') jump();
  });

  startBtn.addEventListener('click', start);
})();