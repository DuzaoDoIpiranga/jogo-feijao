const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('game-container');

let W, H;
function resize() {
  W = container.clientWidth;
  H = container.clientHeight;
  canvas.width = W;
  canvas.height = H;
}
resize();
window.addEventListener('resize', resize);

const STATE = { START: 'start', PLAYING: 'playing', GAMEOVER: 'gameover' };
let state = STATE.START;

let score = 0;
let lives = 3;
let lane = 1;
const LANE_COUNT = 3;

const player = { x: 0, y: 0, w: 70, h: 70, targetX: 0 };

let objects = [];
let baseSpeed = 2.2;
let spawnTimer = 0;
let spawnInterval = 55;

let caquiHintTimer = 0;
let caquiHintLane = -1;

let touchStartX = 0;

function laneX(l) {
  const margin = W * 0.12;
  const usable = W - margin * 2;
  return margin + usable * (l / (LANE_COUNT - 1));
}

function resetGame() {
  score = 0;
  lives = 3;
  lane = 1;
  objects = [];
  baseSpeed = 2.2;
  spawnTimer = 0;
  spawnInterval = 55;
  caquiHintTimer = 0;
  caquiHintLane = -1;
  player.x = laneX(1);
  player.targetX = player.x;
  player.y = H - 90;
  updateUI();
}

function updateUI() {
  document.getElementById('hearts').textContent = '‚ù§Ô∏è'.repeat(lives) + 'Ì†ΩÌ∂§'.repeat(3 - lives);
  document.getElementById('score').textContent = score;
}

function spawnObject() {
  const r = Math.random();
  let type;
  if (r < 0.35) type = 'fofu';
  else if (r < 0.65) type = 'sombrio';
  else type = 'pedra';

  const l = Math.floor(Math.random() * LANE_COUNT);
  const w = type === 'fofu' ? 42 : (type === 'sombrio' ? 50 : 55);
  const h = type === 'fofu' ? 42 : (type === 'sombrio' ? 50 : 50);

  objects.push({ type, lane: l, y: -60, w, h, speed: baseSpeed });

  if (type !== 'fofu' && Math.random() < 0.7) {
    caquiHintLane = l;
    caquiHintTimer = 90;
    const hintEl = document.getElementById('caqui-hint');
    hintEl.textContent = `Ì†ΩÌ∞± ${l === 0 ? '‚Üê' : l === 1 ? '‚Üë' : '‚Üí'}`;
    hintEl.style.opacity = '1';
  }
}

function checkCollision(obj) {
  const px = player.x - player.w / 2;
  const py = player.y - player.h / 2;
  const ox = laneX(obj.lane) - obj.w / 2;
  const oy = obj.y - obj.h / 2;
  return px < ox + obj.w && px + player.w > ox && py < oy + obj.h && py + player.h > oy;
}

function update() {
  if (state !== STATE.PLAYING) return;

  baseSpeed += 0.0008;
  spawnInterval = Math.max(28, 55 - score * 0.15);

  player.x += (player.targetX - player.x) * 0.25;

  spawnTimer++;
  if (spawnTimer >= spawnInterval) {
    spawnTimer = 0;
    spawnObject();
  }

  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    o.y += o.speed;

    if (checkCollision(o)) {
      if (o.type === 'fofu') {
        score += 10;
        updateUI();
        objects.splice(i, 1);
        continue;
      } else {
        lives--;
        updateUI();
        objects.splice(i, 1);
        if (lives <= 0) {
          gameOver();
          return;
        }
        continue;
      }
    }

    if (o.y > H + 80) {
      objects.splice(i, 1);
    }
  }

  if (caquiHintTimer > 0) {
    caquiHintTimer--;
    if (caquiHintTimer === 0) {
      document.getElementById('caqui-hint').style.opacity = '0';
    }
  }
}

function gameOver() {
  state = STATE.GAMEOVER;
  document.getElementById('game-over-screen').style.display = 'flex';
  document.getElementById('final-score').textContent = `Pontua√ß√£o: ${score}`;
  document.getElementById('caqui-hint').style.opacity = '0';
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#3a3a5c');
  grad.addColorStop(0.6, '#2d2d44');
  grad.addColorStop(1, '#1f1f33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < LANE_COUNT; i++) {
    const x = laneX(i);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  for (const o of objects) {
    const x = laneX(o.lane);
    if (o.type === 'fofu') {
      const glow = ctx.createRadialGradient(x, o.y, 2, x, o.y, o.w);
      glow.addColorStop(0, '#ffe4b5');
      glow.addColorStop(0.5, '#ffb347');
      glow.addColorStop(1, 'rgba(255,180,71,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, o.y, o.w, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8e7';
      ctx.beginPath();
      ctx.arc(x - 6, o.y - 6, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.type === 'sombrio') {
      ctx.fillStyle = 'rgba(80, 40, 120, 0.85)';
      ctx.beginPath();
      ctx.arc(x, o.y, o.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffdd00';
      ctx.beginPath();
      ctx.arc(x - 8, o.y - 4, 5, 0, Math.PI * 2);
      ctx.arc(x + 8, o.y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#6b6b7a';
      ctx.beginPath();
      ctx.roundRect(x - o.w / 2, o.y - o.h / 2, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#55556a';
      ctx.beginPath();
      ctx.roundRect(x - o.w / 2 + 6, o.y - o.h / 2 + 6, o.w - 12, o.h - 12, 6);
      ctx.fill();
    }
  }

  const px = player.x;
  const py = player.y;
  ctx.fillStyle = '#c49a6c';
  ctx.beginPath();
  ctx.ellipse(px, py, player.w / 2, player.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b0885a';
  ctx.beginPath();
  ctx.ellipse(px - 22, py - 28, 14, 18, -0.3, 0, Math.PI * 2);
  ctx.ellipse(px + 22, py - 28, 14, 18, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(px - 14, py - 8, 12, 0, Math.PI * 2);
  ctx.arc(px + 14, py - 8, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(px - 12, py - 6, 7, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2a3e';
  ctx.beginPath();
  ctx.ellipse(px, py + 6, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2a3e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py + 12, 10, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function moveLeft() {
  if (state !== STATE.PLAYING) return;
  lane = Math.max(0, lane - 1);
  player.targetX = laneX(lane);
}
function moveRight() {
  if (state !== STATE.PLAYING) return;
  lane = Math.min(LANE_COUNT - 1, lane + 1);
  player.targetX = laneX(lane);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLeft();
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveRight();
});

canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  if (state !== STATE.PLAYING) return;
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 30) {
    if (diff < 0) moveLeft();
    else moveRight();
  }
}, { passive: true });

canvas.addEventListener('mousedown', (e) => {
  if (state !== STATE.PLAYING) return;
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  if (clickX < W / 2) moveLeft();
  else moveRight();
});

document.getElementById('start-btn').addEventListener('click', () => {
  document.getElementById('start-screen').style.display = 'none';
  resetGame();
  state = STATE.PLAYING;
});

document.getElementById('restart-btn').addEventListener('click', () => {
  document.getElementById('game-over-screen').style.display = 'none';
  resetGame();
  state = STATE.PLAYING;
});

resetGame();
loop();