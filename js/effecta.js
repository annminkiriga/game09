// ■ js/effecta.js（全体 1〜20）
// ※ 1〜8 はCSSアニメーション系（index.html で定義）
// ※ 9〜20 を以下に配置

// 9. ブラクラ風増殖エフェクト
function startMultiplyEffect(src) {
  const { imageArea } = fxRefs;
  let count = 0;
  const maxClones = 28;
  fxInterval = setInterval(() => {
    if (count >= maxClones) {
      clearInterval(fxInterval);
      return;
    }
    const clone = document.createElement('img');
    clone.src = src;
    clone.className = 'clone-img';

    const size = 45 + Math.random() * 140;
    clone.style.width = `${size}px`;
    clone.style.height = 'auto';
    clone.style.left = `${Math.random() * (imageArea.clientWidth - size * 0.7)}px`;
    clone.style.top = `${Math.random() * (imageArea.clientHeight - size * 0.5)}px`;
    imageArea.appendChild(clone);
    count++;
  }, 180);
}

// 10. ほんわかハートエフェクト
function startHeartsEffect() {
  const { imageArea } = fxRefs;
  const symbols = ['♥', '♡', '💖', '💕'];
  const colors = ['#ff66a3', '#ff99c2', '#ffb3d1', '#ff4d94'];
  fxInterval = setInterval(() => {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.color = colors[Math.floor(Math.random() * colors.length)];
    heart.style.left = `${5 + Math.random() * 88}%`;
    heart.style.fontSize = `${18 + Math.random() * 22}px`;

    const duration = 2.6 + Math.random() * 1.8;
    heart.style.animationDuration = `${duration}s`;
    imageArea.appendChild(heart);

    setTimeout(() => heart.remove(), duration * 1000);
  }, 240);
}

// 11. 縮小停止→急拡大はCSS系（shrinkZoom）

// 12. 横スクロールシューティング風演出
function startShooterEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let t = 0;
  let bullets = [];
  let enemies = [];
  let explosions = [];
  const stars = Array.from({ length: 30 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    spd: 1 + Math.random() * 2
  }));

  const loop = () => {
    t++;
    ctx.fillStyle = '#070714';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    stars.forEach((s) => {
      s.x -= s.spd;
      if (s.x < 0) { s.x = W; s.y = Math.random() * H; }
      ctx.fillRect(s.x, s.y, 2, 2);
    });

    const px = 44;
    const py = H * 0.48 + Math.sin(t * 0.045) * (H * 0.28);

    if (t % 12 === 0) bullets.push({ x: px + 20, y: py });
    if (t % 38 === 0) enemies.push({ x: W + 20, y: 60 + Math.random() * (H - 160), r: 15 });

    ctx.fillStyle = '#00ff88';
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += 7;
      ctx.fillRect(b.x, b.y - 2, 12, 4);
      if (b.x > W) bullets.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.x -= 2.4;

      let hit = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 8) {
          bullets.splice(j, 1);
          hit = true;
          explosions.push({ x: e.x, y: e.y, r: 4, life: 16 });
          break;
        }
      }
      if (hit || e.x < -30) {
        enemies.splice(i, 1);
        continue;
      }

      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.moveTo(e.x - 14, e.y);
      ctx.lineTo(e.x + 12, e.y - 12);
      ctx.lineTo(e.x + 8, e.y);
      ctx.lineTo(e.x + 12, e.y + 12);
      ctx.closePath();
      ctx.fill();
    }

    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.r += 2.2;
      ex.life--;
      ctx.strokeStyle = `rgba(255, 200, 50, ${ex.life / 16})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
      ctx.stroke();
      if (ex.life <= 0) explosions.splice(i, 1);
    }

    if (img.complete) ctx.drawImage(img, px - 22, py - 22, 44, 44);
    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 13. インベーダー風演出
function startInvaderEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const cols = 5;
  const rows = 3;
  let enemies = [];
  function resetEnemies() {
    enemies = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        enemies.push({ x: 55 + c * 52, y: 70 + r * 46, alive: true });
      }
    }
  }
  resetEnemies();

  let dir = 1;
  let t = 0;
  let px = W / 2;
  let bullets = [];

  const loop = () => {
    t++;
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, W, H);

    px = W / 2 + Math.sin(t * 0.04) * (W * 0.36);

    if (enemies.filter((e) => e.alive).length === 0) resetEnemies();

    let hitEdge = false;
    enemies.forEach((e) => {
      if (!e.alive) return;
      e.x += dir * 1.1;
      if (e.x < 30 || e.x > W - 30) hitEdge = true;
    });
    if (hitEdge) {
      dir *= -1;
      enemies.forEach((e) => { e.y += 14; });
    }

    if (t % 16 === 0) bullets.push({ x: px, y: H - 110 });

    ctx.fillStyle = '#00ff88';
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.y -= 6.5;
      ctx.fillRect(b.x - 2, b.y, 4, 12);

      let removed = false;
      for (const e of enemies) {
        if (e.alive && Math.abs(b.x - e.x) < 18 && Math.abs(b.y - e.y) < 18) {
          e.alive = false;
          bullets.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (!removed && b.y < 0) bullets.splice(i, 1);
    }

    if (img.complete) {
      enemies.forEach((e) => {
        if (e.alive) ctx.drawImage(img, e.x - 16, e.y - 16, 32, 32);
      });
      ctx.drawImage(img, px - 18, H - 110, 36, 36);
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 14. アルカノイド風演出
function startArkanoidEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const colors = ['#ff5555', '#ffaa00', '#ffee55', '#55ff88', '#55aaff'];
  const cols = 6;
  const rows = 5;
  const pad = 6;
  const bw = (W - 40 - pad * (cols - 1)) / cols;
  const bh = 18;
  let blocks = [];

  function resetBlocks() {
    blocks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        blocks.push({
          x: 20 + c * (bw + pad),
          y: 62 + r * (bh + pad),
          w: bw,
          h: bh,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
  }
  resetBlocks();

  let ball = { x: W / 2, y: H - 120, vx: 3.6, vy: -3.8, r: 16 };
  const paddleY = H - 85;
  const paddleW = 76;

  const loop = () => {
    ctx.fillStyle = '#080818';
    ctx.fillRect(0, 0, W, H);

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.vx *= -1;
    if (ball.y - ball.r < 0) ball.vy = Math.abs(ball.vy);
    if (ball.y > H - 60) ball.vy = -Math.abs(ball.vy);

    const paddleX = Math.max(8, Math.min(W - paddleW - 8, ball.x - paddleW / 2));
    if (ball.vy > 0 && ball.y + ball.r >= paddleY && ball.y <= paddleY + 12) {
      ball.vy = -Math.abs(ball.vy);
    }

    let aliveCount = 0;
    blocks.forEach((b) => {
      if (!b.alive) return;
      aliveCount++;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
          ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.alive = false;
        ball.vy *= -1;
      }
    });
    if (aliveCount === 0) resetBlocks();

    blocks.forEach((b) => {
      if (!b.alive) return;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    });

    ctx.fillStyle = '#00ff88';
    ctx.fillRect(paddleX, paddleY, paddleW, 10);

    if (img.complete) ctx.drawImage(img, ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 15. リバーシ風演出
function startReversiEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const N = 6;
  const boardSize = Math.min(W - 36, H - 110);
  const cell = boardSize / N;
  const ox = (W - boardSize) / 2;
  const oy = (H - boardSize) / 2 - 8;

  let board = [];
  let turn = 1;

  function initBoard() {
    board = Array.from({ length: N }, () => Array(N).fill(0));
    const mid = N / 2;
    board[mid - 1][mid - 1] = 2;
    board[mid][mid] = 2;
    board[mid - 1][mid] = 1;
    board[mid][mid - 1] = 1;
    turn = 1;
  }
  initBoard();

  const dirs = [
    [-1, -1], [0, -1], [1, -1],
    [-1, 0],           [1, 0],
    [-1, 1],  [0, 1],  [1, 1]
  ];

  function getFlips(x, y, color) {
    if (board[y][x] !== 0) return [];
    const opp = color === 1 ? 2 : 1;
    const allFlips = [];
    dirs.forEach(([dx, dy]) => {
      const line = [];
      let cx = x + dx;
      let cy = y + dy;
      while (cx >= 0 && cx < N && cy >= 0 && cy < N && board[cy][cx] === opp) {
        line.push([cx, cy]);
        cx += dx;
        cy += dy;
      }
      if (line.length > 0 && cx >= 0 && cx < N && cy >= 0 && cy < N && board[cy][cx] === color) {
        allFlips.push(...line);
      }
    });
    return allFlips;
  }

  function step() {
    const moves = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const flips = getFlips(x, y, turn);
        if (flips.length > 0) moves.push({ x, y, flips });
      }
    }

    if (moves.length > 0) {
      const pick = moves[Math.floor(Math.random() * moves.length)];
      board[pick.y][pick.x] = turn;
      pick.flips.forEach(([fx, fy]) => { board[fy][fx] = turn; });
      turn = turn === 1 ? 2 : 1;
    } else {
      turn = turn === 1 ? 2 : 1;
      let any = false;
      for (let y = 0; y < N && !any; y++) {
        for (let x = 0; x < N && !any; x++) {
          if (getFlips(x, y, turn).length > 0) any = true;
        }
      }
      if (!any) initBoard();
    }
    drawBoard();
  }

  function drawBoard() {
    ctx.fillStyle = '#08180d';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#1b7a3d';
    ctx.fillRect(ox, oy, boardSize, boardSize);
    ctx.strokeStyle = '#0d3d1e';
    ctx.lineWidth = 2;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath();
      ctx.moveTo(ox + i * cell, oy);
      ctx.lineTo(ox + i * cell, oy + boardSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, oy + i * cell);
      ctx.lineTo(ox + boardSize, oy + i * cell);
      ctx.stroke();
    }

    if (img.complete) {
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const v = board[y][x];
          if (v === 0) continue;
          const cx = ox + x * cell + cell / 2;
          const cy = oy + y * cell + cell / 2;
          const r = cell * 0.42;

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.clip();

          if (v === 1) {
            ctx.filter = 'brightness(0.45) contrast(1.4) grayscale(0.6)';
          } else {
            ctx.filter = 'brightness(1.55) contrast(0.9) grayscale(0.5)';
          }
          ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
          ctx.restore();

          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = v === 1 ? '#111' : '#fff';
          ctx.stroke();
        }
      }
    }
  }

  img.onload = drawBoard;
  drawBoard();
  fxInterval = setInterval(step, 550);
}

// 16. ドラクエ戦闘風演出（検出メッセージも下部に表示）
function startRpgEffect(src, word) {
  const { targetImg, rpgOverlay, rpgEnemyImg, rpgCommands, rpgMsg } = fxRefs;
  targetImg.style.display = 'none';
  rpgOverlay.classList.remove('hidden');
  rpgEnemyImg.src = src;

  const cmds = ['たたかう', 'にげる', 'じゅもん', 'ぼうぎょ', word];
  function renderCmds(activeIdx) {
    rpgCommands.innerHTML = cmds
      .map((label, i) => `<div class="rpg-cmd${i === activeIdx ? ' active' : ''}">${label}</div>`)
      .join('');
  }

  const events = [
    { idx: 0, msg: `${word} が あらわれた！`, hit: false },
    { idx: 0, msg: `ゆうしゃの こうげき！\n${word} に 18の ダメージ！`, hit: true },
    { idx: 2, msg: `ゆうしゃは じゅもんを となえた！\n${word} は まばゆい ひかりに つつまれた！`, hit: true },
    { idx: 3, msg: `ゆうしゃは みを まもっている！`, hit: false },
    { idx: 1, msg: `ゆうしゃは にげだした！\nしかし まわりこまれて しまった！`, hit: false },
    { idx: 4, msg: `ゆうしゃは 「${word}」を つかった！\n……しかし なにも おこらなかった！`, hit: false }
  ];

  let stepIdx = 0;
  function showEvent() {
    const ev = events[stepIdx % events.length];
    renderCmds(ev.idx);
    rpgMsg.textContent = ev.msg;
    if (ev.hit) {
      rpgEnemyImg.classList.remove('rpg-hit');
      void rpgEnemyImg.offsetWidth;
      rpgEnemyImg.classList.add('rpg-hit');
    }
    stepIdx++;
  }

  showEvent();
  fxInterval = setInterval(showEvent, 2400);
}

// 17. 横スクロールアクション風演出
function startActionEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const groundY = H - 108;
  const playerSize = 38;
  const playerX = 68;
  let playerY = groundY - playerSize;
  let vy = 0;
  let onGround = true;
  let scrollX = 0;
  let score = 0;
  let t = 0;

  const blocks = [
    { x: W + 40, y: groundY - 36, w: 32, h: 36, color: '#2e8b57' },
    { x: W + 220, y: groundY - 82, w: 64, h: 24, color: '#c87533' },
    { x: W + 380, y: groundY - 46, w: 34, h: 46, color: '#2e8b57' }
  ];
  const coins = [
    { x: W + 130, y: groundY - 70, got: false },
    { x: W + 236, y: groundY - 110, got: false },
    { x: W + 264, y: groundY - 110, got: false },
    { x: W + 392, y: groundY - 95, got: false }
  ];

  const loop = () => {
    t++;
    const speed = 2.8;
    scrollX += speed;

    ctx.fillStyle = '#5c94fc';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 150 - scrollX * 0.3) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const cy = 62 + (i % 2) * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 20, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#8b4513';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = '#2ea043';
    ctx.fillRect(0, groundY, W, 10);

    blocks.forEach((b) => {
      b.x -= speed;
      if (b.x + b.w < 0) b.x = W + 80 + Math.random() * 140;
      const isLow = b.y > groundY - 60;
      if (isLow && onGround && b.x > playerX + 10 && b.x < playerX + 70) {
        vy = -10.5;
        onGround = false;
      }
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    });

    coins.forEach((c) => {
      c.x -= speed;
      if (c.x < -20) {
        c.x = W + 60 + Math.random() * 160;
        c.got = false;
      }
      if (!c.got && Math.hypot(c.x - (playerX + playerSize / 2), c.y - (playerY + playerSize / 2)) < 28) {
        c.got = true;
        score += 100;
      }
      if (!c.got) {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    vy += 0.52;
    playerY += vy;
    if (playerY >= groundY - playerSize) {
      playerY = groundY - playerSize;
      vy = 0;
      onGround = true;
    }

    const bob = onGround ? Math.sin(t * 0.35) * 2.5 : 0;
    if (img.complete) ctx.drawImage(img, playerX, playerY + bob, playerSize, playerSize);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 14, 62);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 18. 炎のように燃え上がるエフェクト
function startFireEffect() {
  const { ctx, fxCanvas, imageArea } = fxRefs;
  fxCanvas.width = imageArea.clientWidth;
  fxCanvas.height = imageArea.clientHeight;
  fxCanvas.style.display = 'block';
  const W = fxCanvas.width;
  const H = fxCanvas.height;

  const particles = [];
  const loop = () => {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      particles.push({
        x: Math.random() * W,
        y: H + 10,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(2.5 + Math.random() * 4.5),
        r: 12 + Math.random() * 24,
        life: 1,
        decay: 0.015 + Math.random() * 0.02
      });
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.r *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      const g = Math.floor(220 * p.life);
      ctx.fillStyle = `rgba(255, ${g}, 0, ${p.life * 0.65})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 19〜22. 共通：あちこちにポップ出現させるエフェクト（virus / skull / warningText / exclaim）
function startPopEffect(symbols, colors, minSize, maxSize, isBoldText = false) {
  const { imageArea } = fxRefs;
  let count = 0;
  const maxCount = 36;
  fxInterval = setInterval(() => {
    if (count >= maxCount) {
      clearInterval(fxInterval);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pop-particle';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    const size = minSize + Math.random() * (maxSize - minSize);
    el.style.fontSize = `${size}px`;
    if (isBoldText) {
      el.style.fontWeight = '900';
      el.style.textShadow = '0 0 8px rgba(0,0,0,0.9), 0 0 6px currentColor';
    }
    el.style.left = `${Math.random() * (imageArea.clientWidth - size * 1.4)}px`;
    el.style.top = `${16 + Math.random() * (imageArea.clientHeight - size * 1.8)}px`;
    el.style.transform = `rotate(${-25 + Math.random() * 50}deg)`;
    imageArea.appendChild(el);
    count++;
  }, 150);
}