// ■ js/effectb.js（全体 21〜40）

// 24. 雪の結晶
function startSnowEffect() {
  const { imageArea } = fxRefs;
  const symbols = ['❄', '❅', '❆', '＊'];
  fxInterval = setInterval(() => {
    const el = document.createElement('div');
    el.className = 'snow-particle';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = `${Math.random() * 96}%`;
    el.style.fontSize = `${12 + Math.random() * 30}px`;
    const duration = 2.8 + Math.random() * 2.5;
    el.style.animationDuration = `${duration}s`;
    imageArea.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
  }, 160);
}

// 25. 花火エフェクト
function startFireworksEffect() {
  const { ctx, fxCanvas, imageArea } = fxRefs;
  fxCanvas.width = imageArea.clientWidth;
  fxCanvas.height = imageArea.clientHeight;
  fxCanvas.style.display = 'block';
  const W = fxCanvas.width;
  const H = fxCanvas.height;

  const colors = ['#ff4d4d', '#ffd700', '#00e5ff', '#ff66ff', '#66ff88', '#ff9933'];
  const sparks = [];

  function burst() {
    const cx = 40 + Math.random() * (W - 80);
    const cy = 60 + Math.random() * (H - 180);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const spd = 1.6 + Math.random() * 2.8;
      sparks.push({ x: cx, y: cy, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, color, life: 1, r: 2.5 + Math.random() * 2 });
    }
  }

  burst();
  fxInterval = setInterval(burst, 550);

  const loop = () => {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.04;
      s.life -= 0.018;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 26. FF1風 横向き戦闘画面（ドット絵風キャラ＋ランダムで剣/炎/氷の魔法）
function startFf1Effect(src, word) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let t = 0;
  let flash = 0;
  let currentAction = 'attack'; // 'attack' | 'fire' | 'ice'
  let attacker = 0;
  let spellX = 0;
  let spellY = 0;
  let spellActive = false;

  const sprites = [
    {
      pal: { H: '#882200', S: '#ffcc99', B: '#dd2222', C: '#aaaaaa', E: '#111111' },
      map: [
        '..HHHH..',
        '.HSSSS..',
        '.SESS...',
        '..BBBB..',
        '.CBBBB..',
        '.BCCCC..',
        '..B..B..',
        '..B..B..'
      ]
    },
    {
      pal: { H: '#226622', S: '#ffcc99', B: '#22aa44', C: '#dddd88', E: '#111111' },
      map: [
        '..HHHH..',
        '.HSSSS..',
        '.SESS...',
        '..BBBB..',
        '.BBBB...',
        '.CCCC...',
        '..B..B..',
        '..B..B..'
      ]
    },
    {
      pal: { H: '#ffffff', S: '#ffcc99', B: '#eeeeee', C: '#ff2222', E: '#111111' },
      map: [
        '..HHHH..',
        '.HCHHHH.',
        '.SESSH..',
        '.HBBBB..',
        '.HCBBC..',
        '.HBBBB..',
        '.HH..HH.',
        '..C..C..'
      ]
    },
    {
      pal: { H: '#ddaa00', S: '#111111', B: '#2244cc', C: '#ffdd00', E: '#ffff44' },
      map: [
        '...HH...',
        '..HHHH..',
        '.HSSSSH.',
        '..SES...',
        '..BBBB..',
        '.BBBB...',
        '.BCBBC..',
        '..B..B..'
      ]
    }
  ];

  function drawSprite(sprite, x, y, scale) {
    sprite.map.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        if (ch === '.') continue;
        ctx.fillStyle = sprite.pal[ch];
        ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale);
      }
    });
  }

  const loop = () => {
    t++;
    const turnTick = t % 80;

    if (turnTick === 1) {
      attacker = Math.floor(Math.random() * 4);
      const r = Math.random();
      if (r < 0.4) currentAction = 'attack';
      else if (r < 0.7) currentAction = 'fire';
      else currentAction = 'ice';
      spellActive = false;
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    const bx = 12, by = 52, bw = W - 24, bh = 210;
    ctx.fillStyle = '#183078';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#224422';
    ctx.fillRect(bx + 2, by + bh - 54, bw - 4, 52);

    const enemyX = bx + 28;
    const enemyY = by + 56;
    const enemyShake = flash > 0 ? (t % 2 === 0 ? -6 : 6) : 0;
    if (img.complete) ctx.drawImage(img, enemyX + enemyShake, enemyY, 96, 96);

    const step = turnTick < 32 ? -26 : 0;
    let attackerX = 0;
    let attackerY = 0;

    for (let i = 0; i < 4; i++) {
      const px = bx + bw - 68 + (i === attacker ? step : 0);
      const py = by + 34 + i * 42;
      if (i === attacker) {
        attackerX = px;
        attackerY = py;
      }
      drawSprite(sprites[i], px, py, 3.5);

      if (i === attacker && currentAction === 'attack' && turnTick >= 14 && turnTick < 26) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 22, py + 12, 24, 4);
        ctx.fillStyle = '#ffff44';
        ctx.fillRect(px - 26, py + 10, 6, 8);
      }
    }

    if (turnTick === 22 && currentAction === 'attack') flash = 14;
    if (turnTick === 16 && (currentAction === 'fire' || currentAction === 'ice')) {
      spellActive = true;
      spellX = attackerX - 10;
      spellY = attackerY + 12;
    }

    if (spellActive) {
      const targetX = enemyX + 48;
      const targetY = enemyY + 48;
      spellX += (targetX - spellX) * 0.22;
      spellY += (targetY - spellY) * 0.22;

      if (currentAction === 'fire') {
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(spellX, spellY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(spellX, spellY, 8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#66eeff';
        ctx.beginPath();
        ctx.moveTo(spellX, spellY - 16);
        ctx.lineTo(spellX + 12, spellY);
        ctx.lineTo(spellX, spellY + 16);
        ctx.lineTo(spellX - 12, spellY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (Math.hypot(targetX - spellX, targetY - spellY) < 18) {
        spellActive = false;
        flash = 18;
      }
    }

    if (flash > 0) {
      flash--;
      if (currentAction === 'fire') {
        ctx.fillStyle = 'rgba(255, 80, 0, 0.55)';
        ctx.fillRect(enemyX, enemyY, 96, 96);
      } else if (currentAction === 'ice') {
        ctx.fillStyle = 'rgba(80, 220, 255, 0.55)';
        ctx.fillRect(enemyX, enemyY, 96, 96);
      }
    }

    const wy = by + bh + 10;
    const wh = 120;
    ctx.fillStyle = '#000088';
    ctx.fillRect(bx, wy, bw * 0.56, wh);
    ctx.fillRect(bx + bw * 0.58, wy, bw * 0.42, wh);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(bx, wy, bw * 0.56, wh);
    ctx.strokeRect(bx + bw * 0.58, wy, bw * 0.42, wh);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(word.slice(0, 8), bx + 12, wy + 28);

    if (flash > 0) {
      ctx.fillText(currentAction === 'attack' ? '99 ダメージ！' : '185 ダメージ！', bx + 12, wy + 56);
    } else if (currentAction === 'fire') {
      ctx.fillText('ファイア！', bx + 12, wy + 56);
    } else if (currentAction === 'ice') {
      ctx.fillText('ブリザド！', bx + 12, wy + 56);
    } else {
      ctx.fillText('こうげき中...', bx + 12, wy + 56);
    }

    const menuY = [28, 52, 76, 100];
    const menus = ['たたかう', 'まほう', 'アイテム', 'にげる'];
    const activeMenu = currentAction === 'attack' ? 0 : 1;
    menus.forEach((m, i) => {
      ctx.fillText((i === activeMenu ? '▶ ' : '  ') + m, bx + bw * 0.58 + 10, wy + menuY[i]);
    });

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 27. ファミコン疑似3Dレーシングゲーム風
function startRace3dEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let t = 0;
  const horizon = H * 0.42;

  const loop = () => {
    t += 0.12;
    const curve = Math.sin(t * 0.35) * 60;

    ctx.fillStyle = '#4a8cff';
    ctx.fillRect(0, 0, W, horizon);

    ctx.fillStyle = '#2d5c3b';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(W * 0.25, horizon - 40);
    ctx.lineTo(W * 0.5, horizon - 10);
    ctx.lineTo(W * 0.78, horizon - 50);
    ctx.lineTo(W, horizon);
    ctx.closePath();
    ctx.fill();

    const rows = 36;
    for (let i = 0; i < rows; i++) {
      const p1 = i / rows;
      const p2 = (i + 1) / rows;
      const y1 = horizon + p1 * p1 * (H - horizon);
      const y2 = horizon + p2 * p2 * (H - horizon);
      const stripe = Math.floor(i * 0.9 - t * 3) % 2 === 0;

      ctx.fillStyle = stripe ? '#1fa83a' : '#18882e';
      ctx.fillRect(0, y1, W, y2 - y1 + 1);

      const cx1 = W / 2 + curve * (1 - p1);
      const cx2 = W / 2 + curve * (1 - p2);
      const rw1 = 22 + p1 * (W * 0.46);
      const rw2 = 22 + p2 * (W * 0.46);

      ctx.fillStyle = stripe ? '#ff3333' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx1 - rw1 - 8 * p1, y1);
      ctx.lineTo(cx1 + rw1 + 8 * p1, y1);
      ctx.lineTo(cx2 + rw2 + 8 * p2, y2);
      ctx.lineTo(cx2 - rw2 - 8 * p2, y2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(cx1 - rw1, y1);
      ctx.lineTo(cx1 + rw1, y1);
      ctx.lineTo(cx2 + rw2, y2);
      ctx.lineTo(cx2 - rw2, y2);
      ctx.closePath();
      ctx.fill();

      if (stripe) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(cx1 - 2 * p1, y1, Math.max(2, 5 * p1), y2 - y1);
      }
    }

    const carX = W / 2 + Math.sin(t * 0.7) * 28 - 28;
    const carY = H - 140;
    if (img.complete) ctx.drawImage(img, carX, carY, 56, 56);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SPEED ${210 + Math.floor(Math.sin(t) * 18)} km/h`, 14, 64);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 28. 見下ろし型アクションRPG風（ゼルダの伝説1風）
function startZelda1Effect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let t = 0;
  const hudH = 88;
  const tile = 32;

  let px = W / 2 - 22;
  let py = hudH + 110;
  let dir = 0;
  let moveTimer = 0;
  const speed = 2.0;

  const minX = tile + 4;
  const maxX = W - tile - 48;
  const minY = hudH + tile + 4;
  const maxY = H - 72 - 48;

  const loop = () => {
    t++;
    moveTimer--;
    if (moveTimer <= 0) {
      dir = Math.floor(Math.random() * 4);
      moveTimer = 35 + Math.floor(Math.random() * 40);
    }

    if (dir === 0) px += speed;
    else if (dir === 1) py += speed;
    else if (dir === 2) px -= speed;
    else if (dir === 3) py -= speed;

    if (px < minX) { px = minX; dir = 0; }
    if (px > maxX) { px = maxX; dir = 2; }
    if (py < minY) { py = minY; dir = 1; }
    if (py > maxY) { py = maxY; dir = 3; }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, hudH);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('- LIFE -', W - 126, 58);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#ff3333';
      ctx.fillText('♥', W - 126 + i * 20, 78);
    }
    ctx.fillStyle = '#444';
    ctx.fillRect(14, 48, 72, 34);
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(38, 62, 6, 6);

    ctx.fillStyle = '#c8a858';
    ctx.fillRect(0, hudH, W, H - hudH);

    ctx.fillStyle = '#228b22';
    for (let x = 0; x < W; x += tile) {
      ctx.fillRect(x, hudH, tile - 2, tile - 2);
      ctx.fillRect(x, H - 72, tile - 2, tile - 2);
    }
    for (let y = hudH; y < H - 72; y += tile) {
      ctx.fillRect(0, y, tile - 2, tile - 2);
      ctx.fillRect(W - tile, y, tile - 2, tile - 2);
    }

    if (img.complete) ctx.drawImage(img, px, py, 44, 44);

    if (t % 90 < 28) {
      const dist = (t % 90) * 4;
      ctx.fillStyle = t % 4 < 2 ? '#ffff00' : '#ff4444';
      if (dir === 0) ctx.fillRect(px + 44 + dist, py + 18, 16, 6);
      else if (dir === 2) ctx.fillRect(px - 16 - dist, py + 18, 16, 6);
      else if (dir === 1) ctx.fillRect(px + 18, py + 44 + dist, 6, 16);
      else ctx.fillRect(px + 18, py - 16 - dist, 6, 16);
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 29. ファミコンADV風（上：ドット絵風背景＋コマンド / 下：顔画像＋テキスト）
function startAdvEffect(src, word) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const cmds = ['みる', 'しらべる', 'とる', 'はなす'];
  const msgs = [
    `「${word}」の ことが\nきになる。`,
    `よく しらべてみた。\nなにか あやしい！`,
    `てに いれようとした。\nしかし とれない。`,
    `はなしかけて みたが\nへんじが ないようだ。`
  ];
  let idx = 0;

  function drawPixelScene(x, y, w, h) {
    ctx.fillStyle = '#080838';
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#ffffaa';
    const stars = [[18, 20], [52, 14], [90, 32], [130, 18], [160, 40], [34, 54], [112, 60]];
    stars.forEach(([sx, sy]) => {
      if (sx < w - 6 && sy < h - 60) ctx.fillRect(x + sx, y + sy, 4, 4);
    });

    ctx.fillStyle = '#ffee88';
    ctx.fillRect(x + w - 42, y + 18, 20, 20);
    ctx.fillStyle = '#080838';
    ctx.fillRect(x + w - 34, y + 18, 12, 12);

    const buildings = [
      { bx: 0,   bw: 36, bh: 74, col: '#1a1a55' },
      { bx: 36,  bw: 28, bh: 96, col: '#222266' },
      { bx: 64,  bw: 42, bh: 62, col: '#141444' },
      { bx: 106, bw: 34, bh: 108, col: '#25256e' },
      { bx: 140, bw: 44, bh: 82, col: '#18184e' },
      { bx: 184, bw: 30, bh: 68, col: '#202060' }
    ];
    buildings.forEach((b) => {
      if (b.bx >= w) return;
      const bw = Math.min(b.bw, w - b.bx);
      const by = y + h - b.bh - 18;
      ctx.fillStyle = b.col;
      ctx.fillRect(x + b.bx, by, bw, b.bh);
      ctx.fillStyle = '#ffdd55';
      for (let wy = by + 10; wy < y + h - 30; wy += 16) {
        for (let wx = x + b.bx + 6; wx < x + b.bx + bw - 8; wx += 12) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 6, 8);
        }
      }
    });

    ctx.fillStyle = '#333344';
    ctx.fillRect(x, y + h - 18, w, 18);
    ctx.fillStyle = '#aaaaaa';
    for (let dx = 8; dx < w - 12; dx += 28) {
      ctx.fillRect(x + dx, y + h - 10, 14, 3);
    }
  }

  function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    const pad = 12;
    const gap = 8;
    const topY = 52;
    const topH = 196;
    const cmdW = 112;
    const sceneW = W - pad * 2 - gap - cmdW;

    drawPixelScene(pad, topY, sceneW, topH);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, topY, sceneW, topH);

    const cmdX = pad + sceneW + gap;
    ctx.fillStyle = '#000088';
    ctx.fillRect(cmdX, topY, cmdW, topH);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(cmdX, topY, cmdW, topH);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    cmds.forEach((c, i) => {
      ctx.fillText((i === idx ? '▶ ' : '  ') + c, cmdX + 10, topY + 34 + i * 38);
    });

    const botY = topY + topH + gap;
    const botH = 96;
    const faceW = 96;
    ctx.fillStyle = '#111122';
    ctx.fillRect(pad, botY, faceW, botH);
    if (img.complete) ctx.drawImage(img, pad + 6, botY + 6, faceW - 12, botH - 12);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(pad, botY, faceW, botH);

    const msgX = pad + faceW + gap;
    const msgW = W - pad * 2 - gap - faceW;
    ctx.fillStyle = '#000088';
    ctx.fillRect(msgX, botY, msgW, botH);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(msgX, botY, msgW, botH);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    msgs[idx].split('\n').forEach((line, i) => {
      ctx.fillText(line, msgX + 12, botY + 36 + i * 28);
    });
  }

  img.onload = draw;
  draw();
  fxInterval = setInterval(() => {
    idx = (idx + 1) % cmds.length;
    draw();
  }, 1900);
}

// 30. 段差ハシゴ型風（ロードランナー風）
function startLodeRunnerEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const floors = [130, 220, 310, 400];
  const ladders = [70, 190, 290];

  const waypoints = [
    { x: 40,  y: floors[2] - 32 },
    { x: 190, y: floors[2] - 32 },
    { x: 190, y: floors[1] - 32 },
    { x: 70,  y: floors[1] - 32 },
    { x: 70,  y: floors[0] - 32 },
    { x: 260, y: floors[0] - 32 },
    { x: 70,  y: floors[0] - 32 },
    { x: 70,  y: floors[1] - 32 },
    { x: 190, y: floors[1] - 32 },
    { x: 190, y: floors[2] - 32 },
    { x: 290, y: floors[2] - 32 },
    { x: 290, y: floors[3] - 32 },
    { x: 290, y: floors[2] - 32 },
    { x: 40,  y: floors[2] - 32 }
  ];

  let wpIdx = 0;
  let px = waypoints[0].x;
  let py = waypoints[0].y;
  const speed = 2.0;

  const loop = () => {
    const target = waypoints[wpIdx];
    const dx = target.x - px;
    const dy = target.y - py;
    const dist = Math.hypot(dx, dy);

    if (dist <= speed) {
      px = target.x;
      py = target.y;
      wpIdx = (wpIdx + 1) % waypoints.length;
    } else {
      px += (dx / dist) * speed;
      py += (dy / dist) * speed;
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#cc4422';
    floors.forEach((fy) => {
      for (let x = 0; x < W; x += 24) {
        ctx.fillRect(x, fy, 22, 14);
        ctx.fillRect(x + 10, fy + 16, 22, 10);
      }
    });

    ctx.strokeStyle = '#ffdd55';
    ctx.lineWidth = 3;
    ladders.forEach((lx, i) => {
      const y1 = floors[i];
      const y2 = floors[i + 1];
      ctx.beginPath();
      ctx.moveTo(lx, y1);
      ctx.lineTo(lx, y2);
      ctx.moveTo(lx + 24, y1);
      ctx.lineTo(lx + 24, y2);
      for (let y = y1 + 10; y < y2; y += 14) {
        ctx.moveTo(lx, y);
        ctx.lineTo(lx + 24, y);
      }
      ctx.stroke();
    });

    ctx.fillStyle = '#ffd700';
    [[130, 118], [250, 208], [150, 298], [310, 388]].forEach(([gx, gy]) => {
      ctx.fillRect(gx, gy, 18, 10);
    });

    if (img.complete) ctx.drawImage(img, px - 4, py, 32, 32);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 31. 落ち物パズル風（自動落下＆消去）
function startPuzzleEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const cols = 8;
  const rows = 12;
  const cell = 28;
  const ox = (W - cols * cell) / 2;
  const oy = 68;
  const colors = ['#ff4444', '#44ff88', '#44aaff', '#ffdd44', '#ff66ff'];

  let grid = [];
  function resetGrid() {
    grid = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, () => (r > 7 && Math.random() > 0.2 ? colors[Math.floor(Math.random() * colors.length)] : null))
    );
  }
  resetGrid();

  let fallY = 0;
  let fallX = 3;
  let clearRow = -1;
  let clearTimer = 0;
  let t = 0;

  const loop = () => {
    t++;
    if (clearTimer > 0) {
      clearTimer--;
      if (clearTimer === 0 && clearRow >= 0) {
        grid.splice(clearRow, 1);
        grid.unshift(Array(cols).fill(null));
        clearRow = -1;
      }
    } else {
      fallY += 0.1;
      const nextR = Math.floor(fallY) + 1;
      const hitBottom = nextR >= rows;
      const hitBlock = !hitBottom && (grid[nextR][fallX] || grid[nextR][fallX + 1]);

      if (hitBottom || hitBlock) {
        const landR = Math.floor(fallY);
        if (landR >= 0 && landR < rows) {
          grid[landR][fallX] = colors[Math.floor(Math.random() * colors.length)];
          if (fallX + 1 < cols) grid[landR][fallX + 1] = colors[Math.floor(Math.random() * colors.length)];
        }
        let fullRow = grid.findIndex((row) => row.every((v) => v !== null));
        if (fullRow === -1) {
          const filledRows = grid
            .map((row, r) => (row.filter(Boolean).length >= 5 ? r : -1))
            .filter((r) => r !== -1);
          if (filledRows.length > 0 && Math.random() < 0.45) {
            fullRow = filledRows[filledRows.length - 1];
          }
        }
        if (fullRow !== -1) {
          clearRow = fullRow;
          clearTimer = 22;
        }
        if (grid[2].some(Boolean)) resetGrid();

        fallY = 0;
        fallX = Math.floor(Math.random() * (cols - 1));
      }
    }

    ctx.fillStyle = '#080820';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#000';
    ctx.fillRect(ox, oy, cols * cell, rows * cell);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(ox, oy, cols * cell, rows * cell);

    for (let r = 0; r < rows; r++) {
      if (r === clearRow && Math.floor(t / 3) % 2 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 2, oy + r * cell + 2, cols * cell - 4, cell - 4);
        continue;
      }
      for (let c = 0; c < cols; c++) {
        if (!grid[r][c]) continue;
        const x = ox + c * cell;
        const y = oy + r * cell;
        if (img.complete) ctx.drawImage(img, x + 2, y + 2, cell - 4, cell - 4);
        else {
          ctx.fillStyle = grid[r][c];
          ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        }
      }
    }

    if (clearTimer === 0) {
      const fy = Math.floor(fallY) * cell + oy;
      const fx = ox + fallX * cell;
      if (img.complete) {
        ctx.drawImage(img, fx + 2, fy + 2, cell - 4, cell - 4);
        ctx.drawImage(img, fx + cell + 2, fy + 2, cell - 4, cell - 4);
      }
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 32. ファミコン疑似3Dシューティング風
function startWizardryEffect(src, word) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const vpX = W / 2;
  const vpY = H * 0.36;
  let t = 0;

  const stars = Array.from({ length: 28 }, () => ({
    angle: Math.random() * Math.PI * 2,
    z: 0.05 + Math.random() * 0.95
  }));

  const enemies = Array.from({ length: 4 }, (_, i) => ({
    lane: (Math.random() - 0.5) * 1.4,
    yOff: -0.25 + (Math.random() - 0.5) * 0.4,
    z: 0.1 + i * 0.23
  }));

  let shots = [];
  let explosions = [];

  const loop = () => {
    t++;
    ctx.fillStyle = '#040414';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#fff';
    stars.forEach((s) => {
      s.z += 0.018;
      if (s.z > 1) s.z = 0.05;
      const dist = s.z * s.z * (W * 0.85);
      const sx = vpX + Math.cos(s.angle) * dist;
      const sy = vpY + Math.sin(s.angle) * dist;
      const sz = 1 + s.z * 2.5;
      ctx.fillRect(sx, sy, sz, sz);
    });

    ctx.strokeStyle = '#00aa55';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const p = ((i / 8) + (t * 0.016)) % 1;
      const y = vpY + p * p * (H - vpY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(vpX, vpY);
      ctx.lineTo(vpX + i * 95, H);
      ctx.stroke();
    }

    const px = vpX + Math.sin(t * 0.04) * (W * 0.3);
    const py = H - 108;

    if (t % 14 === 0) shots.push({ x: px, y: py - 10, z: 1.0 });

    for (let i = shots.length - 1; i >= 0; i--) {
      const sh = shots[i];
      sh.z -= 0.045;
      if (sh.z <= 0.06) {
        shots.splice(i, 1);
        continue;
      }
      const sx = vpX + (sh.x - vpX) * sh.z;
      const sy = vpY + (sh.y - vpY) * sh.z;
      const r = 2 + sh.z * 6;
      ctx.fillStyle = '#ffff44';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    enemies.forEach((e) => {
      e.z += 0.012;
      if (e.z > 1.05) {
        e.z = 0.06;
        e.lane = (Math.random() - 0.5) * 1.4;
        e.yOff = -0.25 + (Math.random() - 0.5) * 0.4;
      }
      const ex = vpX + e.lane * (W * 0.5) * e.z;
      const ey = vpY + e.yOff * (H * 0.6) * e.z;
      const size = 10 + e.z * 68;

      let hit = false;
      for (let i = shots.length - 1; i >= 0; i--) {
        const sh = shots[i];
        const sx = vpX + (sh.x - vpX) * sh.z;
        const sy = vpY + (sh.y - vpY) * sh.z;
        if (Math.abs(sh.z - e.z) < 0.14 && Math.hypot(sx - ex, sy - ey) < size * 0.6) {
          shots.splice(i, 1);
          hit = true;
          explosions.push({ x: ex, y: ey, r: 6, life: 14 });
          e.z = 0.06;
          e.lane = (Math.random() - 0.5) * 1.4;
          break;
        }
      }

      if (!hit && img.complete) ctx.drawImage(img, ex - size / 2, ey - size / 2, size, size);
    });

    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.r += 3.2;
      ex.life--;
      ctx.strokeStyle = `rgba(255, 180, 50, ${ex.life / 14})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
      ctx.stroke();
      if (ex.life <= 0) explosions.splice(i, 1);
    }

    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(px, py - 14);
    ctx.lineTo(px - 18, py + 12);
    ctx.lineTo(px + 18, py + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`TARGET: ${word.slice(0, 8)}`, 14, 58);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 33. ハンティング風（照準ロックオン）
function startDuckHuntEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let t = 0;
  let shotFlash = 0;

  const loop = () => {
    t++;
    ctx.fillStyle = '#64b0ff';
    ctx.fillRect(0, 0, W, H);

    const tx = W / 2 + Math.sin(t * 0.05) * (W * 0.32);
    const ty = 150 + Math.cos(t * 0.08) * 65;
    if (img.complete) ctx.drawImage(img, tx - 26, ty - 26, 52, 52);

    const cx = tx + Math.sin(t * 0.14) * 14;
    const cy = ty + Math.cos(t * 0.14) * 14;
    ctx.strokeStyle = '#ff2222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.moveTo(cx - 32, cy); ctx.lineTo(cx + 32, cy);
    ctx.moveTo(cx, cy - 32); ctx.lineTo(cx, cy + 32);
    ctx.stroke();

    ctx.fillStyle = '#55aa22';
    ctx.fillRect(0, H - 150, W, 150);
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(0, H - 96, W, 96);

    if (t % 75 === 0) shotFlash = 6;
    if (shotFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${shotFlash / 6})`;
      ctx.fillRect(0, 0, W, H);
      shotFlash--;
    }

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SHOT  HIT 100%', 16, 62);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 34. ファミコン将棋風（盤面対局）
function startShogiEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const N = 5;
  const boardW = 250;
  const cell = boardW / N;
  const ox = (W - boardW) / 2;
  const oy = 90;
  let pieces = [
    { x: 2, y: 0, label: '王', side: -1 },
    { x: 1, y: 1, label: '飛', side: -1 },
    { x: 3, y: 1, label: '角', side: -1 },
    { x: 2, y: 4, label: '玉', side: 1 },
    { x: 1, y: 3, label: '金', side: 1 },
    { x: 3, y: 3, label: '銀', side: 1 }
  ];

  function draw() {
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#e0b060';
    ctx.fillRect(ox, oy, boardW, boardW);
    ctx.strokeStyle = '#332200';
    ctx.lineWidth = 2;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath();
      ctx.moveTo(ox + i * cell, oy);
      ctx.lineTo(ox + i * cell, oy + boardW);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, oy + i * cell);
      ctx.lineTo(ox + boardW, oy + i * cell);
      ctx.stroke();
    }

    pieces.forEach((p) => {
      const px = ox + p.x * cell;
      const py = oy + p.y * cell;
      ctx.save();
      ctx.translate(px + cell / 2, py + cell / 2);
      if (p.side === -1) ctx.rotate(Math.PI);

      ctx.fillStyle = '#f5dc99';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(17, -10);
      ctx.lineTo(14, 18);
      ctx.lineTo(-14, 18);
      ctx.lineTo(-17, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (img.complete) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.drawImage(img, -12, -12, 24, 24);
        ctx.restore();
      }

      ctx.fillStyle = '#111';
      ctx.font = 'bold 18px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, 0, 2);
      ctx.restore();
    });

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('王手！ 次の手を考え中...', W / 2, oy + boardW + 30);
  }

  img.onload = draw;
  draw();
  fxInterval = setInterval(() => {
    const p = pieces[Math.floor(Math.random() * pieces.length)];
    p.x = Math.max(0, Math.min(N - 1, p.x + (Math.random() > 0.5 ? 1 : -1)));
    p.y = Math.max(0, Math.min(N - 1, p.y + (Math.random() > 0.5 ? 1 : -1)));
    draw();
  }, 900);
}

// 35. Flash風 ポーカーゲーム画面
function startPokerEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', 'K', 'Q', 'J', '10', '7'];
  const hands = ['ROYAL FLUSH!', 'FOUR OF A KIND!', 'FULL HOUSE!', 'FLUSH!', 'ONE PAIR'];
  let cards = [];
  let handText = '';
  let coin = 1000;

  function deal() {
    cards = Array.from({ length: 5 }, (_, i) => ({
      suit: suits[Math.floor(Math.random() * suits.length)],
      rank: ranks[Math.floor(Math.random() * ranks.length)],
      useImg: i === 2 || Math.random() > 0.55
    }));
    handText = hands[Math.floor(Math.random() * hands.length)];
    coin += handText.includes('PAIR') ? -10 : 120;
    draw();
  }

  function draw() {
    ctx.fillStyle = '#0d5e2f';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 52, W - 20, H - 140);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ VIDEO POKER ★', W / 2, 82);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText(`CREDIT: ${coin}`, W / 2, 108);

    const cw = 56;
    const ch = 84;
    const gap = 8;
    const sx = (W - (cw * 5 + gap * 4)) / 2;
    const sy = 155;

    cards.forEach((c, i) => {
      const x = sx + i * (cw + gap);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x, sy, cw, ch);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, sy, cw, ch);

      const isRed = c.suit === '♥' || c.suit === '♦';
      ctx.fillStyle = isRed ? '#dd1122' : '#111';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(c.rank, x + 5, sy + 18);
      ctx.textAlign = 'right';
      ctx.fillText(c.suit, x + cw - 5, sy + 18);

      if (c.useImg && img.complete) {
        ctx.drawImage(img, x + 8, sy + 28, cw - 16, cw - 16);
      } else {
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.suit, x + cw / 2, sy + 58);
      }
    });

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(handText, W / 2, sy + ch + 46);

    ctx.fillStyle = '#ff5500';
    ctx.fillRect(W / 2 - 58, sy + ch + 68, 116, 32);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 58, sy + ch + 68, 116, 32);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('DEAL / DRAW', W / 2, sy + ch + 89);
  }

  img.onload = draw;
  deal();
  fxInterval = setInterval(deal, 1700);
}

// 36. Flash風 吹っ飛ばし画面（ピンボールのフリッパー ＼→／ で跳ね飛ばす）
function startPenguinEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const groundY = H - 115;
  const pivotX = 24;
  const pivotY = groundY - 26;
  const flipLen = 76;

  let phase = 0; // 0: 溜め・落下, 1: 飛行中, 2: 停止待ち
  let px = pivotX + 36, py = groundY - 82;
  let vx = 0, vy = 0;
  let dist = 0;
  let angle = 0;
  let scrollX = 0;
  let timer = 0;
  let flipTimer = 0;

  function reset() {
    phase = 0;
    px = pivotX + 36;
    py = groundY - 82;
    vx = 0;
    vy = 0;
    dist = 0;
    angle = 0;
    scrollX = 0;
    timer = 0;
    flipTimer = 0;
  }

  const loop = () => {
    timer++;
    if (flipTimer > 0) flipTimer--;

    if (phase === 0) {
      if (timer < 24) {
        py += 1.6;
      } else if (timer === 24) {
        phase = 1;
        flipTimer = 18;
        vx = 6.6;
        vy = -10.8;
      }
    } else if (phase === 1) {
      scrollX += vx;
      dist += vx * 0.45;
      py += vy;
      vy += 0.32;
      angle += 0.14;
      if (py >= groundY - 38) {
        py = groundY - 38;
        vy = -vy * 0.52;
        vx *= 0.82;
        if (Math.abs(vy) < 2.2) {
          phase = 2;
          timer = 0;
        }
      }
    } else if (phase === 2) {
      if (timer > 55) reset();
    }

    ctx.fillStyle = '#9ad9ff';
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = '#e6f5ff';
    for (let i = 0; i < 4; i++) {
      const mx = ((i * 140 - scrollX * 0.25) % (W + 140) + (W + 140)) % (W + 140) - 70;
      ctx.beginPath();
      ctx.moveTo(mx, groundY);
      ctx.lineTo(mx + 60, groundY - 90);
      ctx.lineTo(mx + 120, groundY);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#f2fbff';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.strokeStyle = '#66aacc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(W, groundY);
    ctx.stroke();

    const markerX = ((220 - scrollX) % W + W) % W;
    ctx.fillStyle = '#555';
    ctx.fillRect(markerX, groundY - 26, 4, 26);
    ctx.fillStyle = '#ff5555';
    ctx.fillRect(markerX - 18, groundY - 40, 40, 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(dist)}m`, markerX + 2, groundY - 29);

    const fx = pivotX - scrollX;
    if (fx > -flipLen - 20) {
      const flipAngle = flipTimer > 0 ? -0.58 : 0.35;

      ctx.fillStyle = '#445566';
      ctx.fillRect(fx - 8, pivotY, 16, groundY - pivotY);

      ctx.save();
      ctx.translate(fx, pivotY);
      ctx.rotate(flipAngle);
      ctx.fillStyle = flipTimer > 0 ? '#ffdd00' : '#00e5ff';
      ctx.fillRect(0, -6, flipLen, 12);
      ctx.strokeStyle = '#003344';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, -6, flipLen, 12);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(px + 20, py + 20);
    ctx.rotate(angle);
    if (img.complete) ctx.drawImage(img, -20, -20, 40, 40);
    ctx.restore();

    ctx.fillStyle = '#003366';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`DIST: ${dist.toFixed(1)} m`, 14, 68);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 37. Flash風 シンプルテニス画面
function startPongEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let ball = { x: W / 2, y: H / 2, vx: 3.8, vy: 3.4, r: 16 };
  const pw = 12, ph = 64;
  let scoreL = 0, scoreR = 0;

  const loop = () => {
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y - ball.r < 48 || ball.y + ball.r > H - 72) ball.vy *= -1;

    const pyL = Math.max(52, Math.min(H - 72 - ph, ball.y - ph / 2));
    const pyR = Math.max(52, Math.min(H - 72 - ph, ball.y - ph / 2));

    if (ball.x - ball.r < 26 && ball.vx < 0) {
      ball.vx = Math.abs(ball.vx);
      scoreL++;
    }
    if (ball.x + ball.r > W - 26 && ball.vx > 0) {
      ball.vx = -Math.abs(ball.vx);
      scoreR++;
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#666';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 48);
    ctx.lineTo(W / 2, H - 72);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(scoreL, W / 2 - 48, 88);
    ctx.fillText(scoreR, W / 2 + 48, 88);

    ctx.fillStyle = '#00ff88';
    ctx.fillRect(14, pyL, pw, ph);
    ctx.fillRect(W - 14 - pw, pyR, pw, ph);

    if (img.complete) ctx.drawImage(img, ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 38. Flash風 迷路ゲーム画面
function startMazeEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const cell = 34;
  const maze = [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,2,1],
    [1,1,1,1,1,1,1,1,1]
  ];
  const rows = maze.length;
  const cols = maze[0].length;
  const ox = (W - cols * cell) / 2;
  const oy = 76;

  const path = [
    [1,1],[2,1],[3,1],[3,2],[3,3],[4,3],[5,3],[5,4],[5,5],[6,5],[7,5],[7,6],[7,7]
  ];
  let idx = 0;

  function draw() {
    ctx.fillStyle = '#0e0e18';
    ctx.fillRect(0, 0, W, H);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * cell;
        const y = oy + r * cell;
        if (maze[r][c] === 1) {
          ctx.fillStyle = '#2288ff';
          ctx.fillRect(x, y, cell, cell);
          ctx.strokeStyle = '#002266';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cell, cell);
        } else if (maze[r][c] === 2) {
          ctx.fillStyle = '#ff3344';
          ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('GOAL', x + cell / 2, y + cell / 2 + 4);
        } else {
          ctx.fillStyle = '#161622';
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }

    const [px, py] = path[idx];
    if (img.complete) ctx.drawImage(img, ox + px * cell + 3, oy + py * cell + 3, cell - 6, cell - 6);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WALLに触れるな！ 迷路チャレンジ', W / 2, oy - 16);
  }

  img.onload = draw;
  draw();
  fxInterval = setInterval(() => {
    idx = (idx + 1) % path.length;
    draw();
  }, 360);
}

// 39. アミダクジ風（あたり抽選）
function startAmidaEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const cols = 5;
  const topY = 92;
  const bottomY = H - 122;
  const leftX = 48;
  const gapX = (W - leftX * 2) / (cols - 1);

  let rungs = [];
  let path = [];
  let stepIdx = 0;
  let winCol = 2;

  function buildAmida() {
    rungs = [];
    for (let y = topY + 26; y < bottomY - 24; y += 30) {
      const c = Math.floor(Math.random() * (cols - 1));
      rungs.push({ c, y });
    }
    winCol = Math.floor(Math.random() * cols);

    let curCol = Math.floor(Math.random() * cols);
    path = [{ x: leftX + curCol * gapX, y: topY }];
    rungs.forEach((r) => {
      const cx = leftX + curCol * gapX;
      if (r.c === curCol) {
        path.push({ x: cx, y: r.y });
        curCol++;
        path.push({ x: leftX + curCol * gapX, y: r.y });
      } else if (r.c === curCol - 1) {
        path.push({ x: cx, y: r.y });
        curCol--;
        path.push({ x: leftX + curCol * gapX, y: r.y });
      }
    });
    path.push({ x: leftX + curCol * gapX, y: bottomY });
    stepIdx = 0;
  }

  function draw() {
    ctx.fillStyle = '#121220';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('アミダクジ抽選中...', W / 2, 64);

    ctx.strokeStyle = '#888';
    ctx.lineWidth = 3;
    for (let i = 0; i < cols; i++) {
      const x = leftX + i * gapX;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, bottomY);
      ctx.stroke();

      ctx.fillStyle = i === winCol ? '#ff4444' : '#aaaaaa';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(i === winCol ? 'アタリ' : 'ハズレ', x, bottomY + 22);
    }

    rungs.forEach((r) => {
      const x1 = leftX + r.c * gapX;
      const x2 = leftX + (r.c + 1) * gapX;
      ctx.beginPath();
      ctx.moveTo(x1, r.y);
      ctx.lineTo(x2, r.y);
      ctx.stroke();
    });

    ctx.strokeStyle = '#ffdd00';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= stepIdx && i < path.length; i++) {
      if (i === 0) ctx.moveTo(path[i].x, path[i].y);
      else ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();

    const pt = path[Math.min(stepIdx, path.length - 1)];
    if (img.complete) ctx.drawImage(img, pt.x - 16, pt.y - 16, 32, 32);
  }

  img.onload = draw;
  buildAmida();
  draw();
  fxInterval = setInterval(() => {
    stepIdx++;
    if (stepIdx > path.length + 2) buildAmida();
    draw();
  }, 260);
}

// 40. 五目並べ風（盤面対局）
function startGomokuEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const N = 9;
  const boardW = 264;
  const cell = boardW / (N - 1);
  const ox = (W - boardW) / 2;
  const oy = 90;

  let stones = [];
  let turn = 1;

  function addStone() {
    if (stones.length > 26) stones = [];
    for (let tries = 0; tries < 30; tries++) {
      const gx = Math.floor(Math.random() * N);
      const gy = Math.floor(Math.random() * N);
      if (!stones.some((s) => s.x === gx && s.y === gy)) {
        stones.push({ x: gx, y: gy, c: turn });
        turn = turn === 1 ? 2 : 1;
        break;
      }
    }
    draw();
  }

  function draw() {
    ctx.fillStyle = '#181410';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#e3b86d';
    ctx.fillRect(ox - 16, oy - 16, boardW + 32, boardW + 32);
    ctx.strokeStyle = '#332200';
    ctx.lineWidth = 1.5;

    for (let i = 0; i < N; i++) {
      ctx.beginPath();
      ctx.moveTo(ox + i * cell, oy);
      ctx.lineTo(ox + i * cell, oy + boardW);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, oy + i * cell);
      ctx.lineTo(ox + boardW, oy + i * cell);
      ctx.stroke();
    }

    stones.forEach((s) => {
      const cx = ox + s.x * cell;
      const cy = oy + s.y * cell;
      const r = cell * 0.42;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = s.c === 1 ? '#111' : '#fff';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      if (img.complete) {
        ctx.globalAlpha = 0.65;
        ctx.filter = s.c === 1 ? 'brightness(0.55)' : 'brightness(1.35)';
        ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = s.c === 1 ? '#000' : '#888';
      ctx.stroke();
    });

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('五目並べ 対局中...', W / 2, oy + boardW + 40);
  }

  img.onload = draw;
  addStone();
  fxInterval = setInterval(addStone, 420);
}