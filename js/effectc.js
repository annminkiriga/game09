// ■ js/effectc.js（全体 41〜52）

// 41. ビリヤード風（静止 → キューで打つ → 衝突 → 減速して停止 → ループ）
function startBilliardEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const left = 24, right = W - 24, top = 66, bottom = H - 88;
  const centerX = W / 2;

  let balls = [];
  let phase = 'aim';
  let timer = 0;

  function resetTable() {
    phase = 'aim';
    timer = 0;
    const rackTopY = top + 78;
    const r = 14;
    const gap = r * 2 + 2;

    balls = [
      { x: centerX, y: bottom - 76, vx: 0, vy: 0, r: 16, main: true },
      { x: centerX,             y: rackTopY + gap * 1.73, vx: 0, vy: 0, r, color: '#ff3333' },
      { x: centerX - gap * 0.5, y: rackTopY + gap * 0.86, vx: 0, vy: 0, r, color: '#ffdd00' },
      { x: centerX + gap * 0.5, y: rackTopY + gap * 0.86, vx: 0, vy: 0, r, color: '#3388ff' },
      { x: centerX - gap,       y: rackTopY,              vx: 0, vy: 0, r, color: '#ff66cc' },
      { x: centerX,             y: rackTopY,              vx: 0, vy: 0, r, color: '#222222' },
      { x: centerX + gap,       y: rackTopY,              vx: 0, vy: 0, r, color: '#ff8822' }
    ];
  }
  resetTable();

  const loop = () => {
    timer++;

    if (phase === 'aim') {
      if (timer >= 45) {
        balls[0].vx = (Math.random() - 0.5) * 1.4;
        balls[0].vy = -9.6;
        phase = 'play';
        timer = 0;
      }
    } else if (phase === 'play') {
      const friction = 0.985;

      balls.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= friction;
        b.vy *= friction;

        if (Math.hypot(b.vx, b.vy) < 0.08) {
          b.vx = 0;
          b.vy = 0;
        }

        if (b.x - b.r < left)   { b.x = left + b.r;   b.vx = Math.abs(b.vx) * 0.85; }
        if (b.x + b.r > right)  { b.x = right - b.r;  b.vx = -Math.abs(b.vx) * 0.85; }
        if (b.y - b.r < top)    { b.y = top + b.r;    b.vy = Math.abs(b.vy) * 0.85; }
        if (b.y + b.r > bottom) { b.y = bottom - b.r; b.vy = -Math.abs(b.vy) * 0.85; }
      });

      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;

          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;

            const overlap = (minDist - dist) / 2;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const dot = dvx * nx + dvy * ny;
            if (dot > 0) {
              const restitution = 0.92;
              const impulse = dot * restitution;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
            }
          }
        }
      }

      if (balls.every((b) => b.vx === 0 && b.vy === 0)) {
        phase = 'stopWait';
        timer = 0;
      }
    } else if (phase === 'stopWait') {
      if (timer > 70) resetTable();
    }

    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0e6b36';
    ctx.fillRect(left, top, right - left, bottom - top);

    ctx.fillStyle = '#111';
    [[left, top], [right, top], [left, bottom], [right, bottom], [centerX, top], [centerX, bottom]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    if (phase === 'aim') {
      const pull = timer < 32 ? timer * 0.9 : Math.max(0, (45 - timer) * 2.2);
      const cueStartY = balls[0].y + balls[0].r + 6 + pull;
      ctx.strokeStyle = '#e0b878';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(balls[0].x, cueStartY);
      ctx.lineTo(balls[0].x, cueStartY + 86);
      ctx.stroke();
      ctx.strokeStyle = '#3399ff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(balls[0].x, cueStartY);
      ctx.lineTo(balls[0].x, cueStartY + 6);
      ctx.stroke();
    }

    balls.forEach((b) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.clip();
      if (b.main && img.complete) {
        ctx.drawImage(img, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      } else {
        ctx.fillStyle = b.color || '#fff';
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      ctx.restore();

      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 42. ピンボール風（バンパー弾き）
function startPinballEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let ball = { x: W / 2, y: 120, vx: 3.4, vy: -2.0, r: 16 };
  const bumpers = [
    { x: W * 0.3, y: 170, r: 24, hit: 0 },
    { x: W * 0.7, y: 170, r: 24, hit: 0 },
    { x: W * 0.5, y: 245, r: 26, hit: 0 }
  ];
  let score = 0;

  const flipY = H - 102;
  const flipLen = 78;
  const leftPivot = { x: W * 0.16, y: flipY };
  const rightPivot = { x: W * 0.84, y: flipY };
  let flipTimerL = 0;
  let flipTimerR = 0;

  const loop = () => {
    ball.vy += 0.14;
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - ball.r < 18) { ball.x = 18 + ball.r; ball.vx = Math.abs(ball.vx) * 0.96; }
    if (ball.x + ball.r > W - 18) { ball.x = W - 18 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.96; }
    if (ball.y - ball.r < 54) { ball.y = 54 + ball.r; ball.vy = Math.abs(ball.vy); }

    if (ball.y + ball.r > flipY - 8 && ball.vy > 0) {
      if (ball.x <= W / 2) flipTimerL = 12;
      else flipTimerR = 12;
    }

    if (ball.y + ball.r > flipY + 6) {
      ball.y = flipY + 6 - ball.r;
      ball.vy = -(8.6 + Math.random() * 2.2);
      ball.vx = (Math.random() - 0.5) * 7.2;
      if (ball.x <= W / 2) flipTimerL = 12;
      else flipTimerR = 12;
    }

    if (flipTimerL > 0) flipTimerL--;
    if (flipTimerR > 0) flipTimerR--;

    bumpers.forEach((bp) => {
      if (bp.hit > 0) bp.hit--;
      const dx = ball.x - bp.x;
      const dy = ball.y - bp.y;
      const dist = Math.hypot(dx, dy);
      if (dist < ball.r + bp.r && dist > 0) {
        const nx = dx / dist, ny = dy / dist;
        ball.vx = nx * 6.5;
        ball.vy = ny * 6.5;
        ball.x = bp.x + nx * (ball.r + bp.r + 2);
        ball.y = bp.y + ny * (ball.r + bp.r + 2);
        bp.hit = 10;
        score += 100;
      }
    });

    ctx.fillStyle = '#0c0824';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ff00cc';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 50, W - 28, H - 134);

    bumpers.forEach((bp) => {
      ctx.fillStyle = bp.hit > 0 ? '#ffff44' : '#ff3366';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    const angleL = flipTimerL > 0 ? -0.45 : 0.42;
    ctx.save();
    ctx.translate(leftPivot.x, leftPivot.y);
    ctx.rotate(angleL);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(0, -6, flipLen, 12);
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const angleR = flipTimerR > 0 ? 0.45 : -0.42;
    ctx.save();
    ctx.translate(rightPivot.x, rightPivot.y);
    ctx.rotate(angleR);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(-flipLen, -6, flipLen, 12);
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (img.complete) ctx.drawImage(img, ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 24, 74);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 43. 投石タワー破壊風（物理演算）
function startCatapultEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const groundY = H - 106;
  let stone = {};
  let blocks = [];
  let sparks = [];
  let waitTimer = 0;
  let phase = 'aim';
  let aimTimer = 0;

  function resetScene() {
    stone = { x: 48, y: groundY - 44, vx: 0, vy: 0, r: 17, active: true, hitAny: false };
    blocks = [];
    sparks = [];
    const baseX = W - 122;
    for (let r = 0; r < 4; r++) {
      blocks.push({ x: baseX,      y: groundY - (r + 1) * 30, w: 28, h: 30, vx: 0, vy: 0, angle: 0, va: 0, hit: false, color: '#c88040' });
      blocks.push({ x: baseX + 38, y: groundY - (r + 1) * 30, w: 28, h: 30, vx: 0, vy: 0, angle: 0, va: 0, hit: false, color: '#c88040' });
    }
    blocks.push({ x: baseX + 4, y: groundY - 4 * 30 - 22, w: 58, h: 22, vx: 0, vy: 0, angle: 0, va: 0, hit: false, color: '#a0522d' });
    waitTimer = 0;
    phase = 'aim';
    aimTimer = 0;
  }
  resetScene();

  function triggerCollapse(impactX, impactY) {
    blocks.forEach((b) => {
      if (!b.hit) {
        const dx = (b.x + b.w / 2) - impactX;
        const dy = (b.y + b.h / 2) - impactY;
        b.hit = true;
        b.vx = 2.8 + (dx > 0 ? 1.5 : 0.4) + Math.random() * 3.8;
        b.vy = -4.2 - Math.random() * 4.5 + dy * 0.02;
        b.va = (Math.random() - 0.5) * 0.25;
      }
    });
    for (let i = 0; i < 16; i++) {
      sparks.push({
        x: impactX,
        y: impactY,
        vx: (Math.random() - 0.3) * 6,
        vy: -1 - Math.random() * 5,
        r: 4 + Math.random() * 5,
        life: 24 + Math.random() * 14
      });
    }
  }

  const loop = () => {
    ctx.fillStyle = '#7ec8ff';
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = '#4aa036';
    ctx.fillRect(0, groundY, W, H - groundY);

    ctx.strokeStyle = '#6b3e1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(48, groundY);
    ctx.lineTo(48, groundY - 46);
    ctx.stroke();

    if (phase === 'aim') {
      aimTimer++;
      stone.x = 48 - Math.min(20, aimTimer * 0.8);
      stone.y = groundY - 44 + Math.min(10, aimTimer * 0.4);

      ctx.strokeStyle = '#331a00';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(48, groundY - 44);
      ctx.lineTo(stone.x, stone.y);
      ctx.stroke();

      if (aimTimer >= 26) {
        phase = 'fly';
        const g = 0.22;
        const targetX = W - 104;
        const targetY = groundY - 68;
        const frames = 36;
        stone.vx = (targetX - stone.x) / frames;
        stone.vy = (targetY - stone.y - 0.5 * g * frames * frames) / frames;
      }
    }

    if (phase === 'fly' && stone.active) {
      stone.vy += 0.22;
      stone.x += stone.vx;
      stone.y += stone.vy;

      if (stone.y + stone.r > groundY) {
        stone.y = groundY - stone.r;
        stone.vy *= -0.45;
        stone.vx *= 0.8;
      }

      for (const b of blocks) {
        if (!stone.hitAny &&
            stone.x + stone.r > b.x && stone.x - stone.r < b.x + b.w &&
            stone.y + stone.r > b.y && stone.y - stone.r < b.y + b.h) {
          stone.hitAny = true;
          stone.vx *= 0.45;
          stone.vy = -2.2;
          triggerCollapse(stone.x, stone.y);
          break;
        }
      }

      if (stone.x > W + 40 || (stone.hitAny && Math.abs(stone.vx) < 0.3)) {
        phase = 'done';
      }
    }

    if (stone.active && phase !== 'done') {
      if (img.complete) ctx.drawImage(img, stone.x - stone.r, stone.y - stone.r, stone.r * 2, stone.r * 2);
      else {
        ctx.fillStyle = '#ff3333';
        ctx.beginPath();
        ctx.arc(stone.x, stone.y, stone.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    blocks.forEach((b) => {
      if (b.hit) {
        b.vy += 0.28;
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.va;
        if (b.y + b.h > groundY) {
          b.y = groundY - b.h;
          b.vy *= -0.35;
          b.vx *= 0.78;
          b.va *= 0.7;
        }
      }
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.strokeStyle = '#4a280a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.12;
      s.life--;
      ctx.fillStyle = `rgba(255, 230, 180, ${Math.max(0, s.life / 30)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.life <= 0) sparks.splice(i, 1);
    }

    if (phase === 'done') {
      waitTimer++;
      if (waitTimer > 85) resetScene();
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 44. ゲームウォッチ風 落下防止（マンホール）
function startManholeEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const holesX = [W * 0.34, W * 0.66];
  const lanesY = [155, 290];
  let playerPos = 0;
  let walkers = [];
  let score = 0;
  let t = 0;

  function draw() {
    ctx.fillStyle = '#9aa88c';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#222b1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 50, W - 20, H - 126);

    ctx.fillStyle = '#222b1e';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MANHOLE', 22, 74);
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE ${score}`, W - 22, 74);

    lanesY.forEach((ly, row) => {
      ctx.fillStyle = '#222b1e';
      ctx.fillRect(22, ly, W - 44, 6);
      holesX.forEach((hx, col) => {
        const idx = row * 2 + col;
        ctx.fillStyle = '#9aa88c';
        ctx.fillRect(hx - 24, ly, 48, 8);
        if (playerPos === idx) {
          ctx.fillStyle = '#111a0e';
          ctx.fillRect(hx - 25, ly - 2, 50, 8);
          ctx.fillRect(hx - 10, ly + 10, 20, 26);
        } else {
          ctx.fillStyle = 'rgba(34, 43, 30, 0.25)';
          ctx.fillRect(hx - 24, ly + 2, 48, 3);
        }
      });
    });

    walkers.forEach((w) => {
      const wy = lanesY[w.row] - 32;
      if (img.complete) ctx.drawImage(img, w.x - 15, wy, 30, 30);
      else {
        ctx.fillStyle = '#111a0e';
        ctx.fillRect(w.x - 10, wy, 20, 28);
      }
    });
  }

  fxInterval = setInterval(() => {
    t++;
    if (t % 3 === 1) {
      const row = Math.random() > 0.5 ? 0 : 1;
      const fromLeft = Math.random() > 0.5;
      walkers.push({ x: fromLeft ? 28 : W - 28, dir: fromLeft ? 1 : -1, row });
    }
    walkers.forEach((w) => {
      w.x += w.dir * 32;
      holesX.forEach((hx, col) => {
        if (Math.abs(w.x - hx) < 34) {
          playerPos = w.row * 2 + col;
          score += 10;
        }
      });
    });
    walkers = walkers.filter((w) => w.x >= 18 && w.x <= W - 18);
    draw();
  }, 380);

  img.onload = draw;
  draw();
}

// 45. ゲームウォッチ風 もぐら叩き（バーミン）
function startVerminEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const holes = [W * 0.2, W * 0.4, W * 0.6, W * 0.8];
  const groundY = 300;
  let targetIdx = 1;
  let hammerIdx = 1;
  let phase = 0;
  let score = 0;

  function draw() {
    ctx.fillStyle = '#9aa88c';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#222b1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 50, W - 20, H - 126);

    ctx.fillStyle = '#222b1e';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('VERMIN', 22, 74);
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE ${score}`, W - 22, 74);

    ctx.fillRect(22, groundY, W - 44, 4);

    holes.forEach((hx, i) => {
      ctx.fillStyle = '#222b1e';
      ctx.fillRect(hx - 24, groundY - 4, 48, 10);

      if (i === targetIdx && phase >= 1) {
        const rise = phase === 1 ? 18 : 38;
        const size = 36;
        ctx.save();
        ctx.beginPath();
        ctx.rect(hx - 26, groundY - 52, 52, 50);
        ctx.clip();

        if (img.complete) ctx.drawImage(img, hx - size / 2, groundY - rise, size, size);
        else {
          ctx.fillStyle = '#111a0e';
          ctx.fillRect(hx - 14, groundY - rise, 28, 34);
        }
        ctx.restore();
      }
    });

    const px = holes[hammerIdx];
    ctx.fillStyle = '#111a0e';
    ctx.fillRect(px - 10, 140, 20, 46);
    if (phase === 3) {
      ctx.fillRect(px - 16, groundY - 62, 32, 16);
      ctx.fillRect(px - 4, 180, 8, groundY - 240);
    } else {
      ctx.fillRect(px - 22, 128, 44, 14);
    }
  }

  fxInterval = setInterval(() => {
    phase = (phase + 1) % 4;
    if (phase === 1) targetIdx = Math.floor(Math.random() * holes.length);
    else if (phase === 2) hammerIdx = targetIdx;
    else if (phase === 3) score += 10;
    draw();
  }, 360);

  img.onload = draw;
  draw();
}

// 46. ゲームウォッチ風 落ちてくる障害物除け（ヘルメット）
function startHelmetEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const lanes = 5;
  const laneX = (i) => 56 + i * ((W - 112) / (lanes - 1));
  const floorY = 345;
  let playerLane = 0;
  let tools = [
    { lane: 1, y: 120 },
    { lane: 3, y: 200 }
  ];
  let score = 0;

  function isDanger(lane) {
    return tools.some((tl) => tl.lane === lane && tl.y > floorY - 125);
  }

  function draw() {
    ctx.fillStyle = '#9aa88c';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#222b1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 50, W - 20, H - 126);

    ctx.fillStyle = '#222b1e';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HELMET', 22, 74);
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE ${score}`, W - 22, 74);

    ctx.fillRect(18, floorY, W - 36, 4);
    ctx.fillRect(18, floorY - 56, 20, 56);
    ctx.fillRect(W - 38, floorY - 56, 20, 56);

    tools.forEach((tl) => {
      const x = laneX(tl.lane);
      if (img.complete) ctx.drawImage(img, x - 16, tl.y - 16, 32, 32);
      else {
        ctx.fillStyle = '#111a0e';
        ctx.fillRect(x - 10, tl.y - 10, 20, 20);
      }
    });

    const px = laneX(playerLane);
    ctx.fillStyle = '#111a0e';
    ctx.beginPath();
    ctx.arc(px, floorY - 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px - 6, floorY - 26, 12, 24);
  }

  fxInterval = setInterval(() => {
    tools.forEach((tl) => {
      tl.y += 42;
      if (tl.y > floorY - 8) {
        tl.y = 100;
        tl.lane = Math.floor(Math.random() * lanes);
      }
    });

    if (playerLane + 1 < lanes && !isDanger(playerLane + 1)) {
      playerLane++;
    } else if (isDanger(playerLane)) {
      if (playerLane > 0 && !isDanger(playerLane - 1)) playerLane--;
      else if (playerLane + 1 < lanes && !isDanger(playerLane + 1)) playerLane++;
    }
    if (playerLane === lanes - 1) {
      score += 100;
      playerLane = 0;
    }
    draw();
  }, 360);

  img.onload = draw;
  draw();
}

// 47. 昔のスロットマシン風
function startSlotEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const symbols = ['7', '★', 'IMG', '🍒', 'BAR'];
  let reels = ['7', '7', '7'];
  let rolling = [true, true, true];
  let timer = 0;
  let winText = '';

  const loop = () => {
    timer++;
    const cycle = timer % 140;
    if (cycle === 1) {
      rolling = [true, true, true];
      winText = 'SPINNING...';
    } else if (cycle === 45) {
      rolling[0] = false;
      reels[0] = 'IMG';
    } else if (cycle === 75) {
      rolling[1] = false;
      reels[1] = 'IMG';
    } else if (cycle === 105) {
      rolling[2] = false;
      reels[2] = 'IMG';
      winText = '★ JACKPOT!! ★';
    }

    for (let i = 0; i < 3; i++) {
      if (rolling[i] && timer % 4 === 0) {
        reels[i] = symbols[Math.floor(Math.random() * symbols.length)];
      }
    }

    ctx.fillStyle = '#3b0014';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(20, 66, W - 40, 270);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 66, W - 40, 270);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('777 SLOT MACHINE', W / 2, 108);

    const rw = 82, rh = 112;
    const gap = 14;
    const sx = (W - (rw * 3 + gap * 2)) / 2;
    const sy = 138;
    for (let i = 0; i < 3; i++) {
      const rx = sx + i * (rw + gap);
      ctx.fillStyle = '#fff';
      ctx.fillRect(rx, sy, rw, rh);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      ctx.strokeRect(rx, sy, rw, rh);

      if (reels[i] === 'IMG' && img.complete) {
        ctx.drawImage(img, rx + 8, sy + 20, rw - 16, rw - 16);
      } else {
        ctx.fillStyle = reels[i] === '7' ? '#dd1111' : '#111';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(reels[i], rx + rw / 2, sy + rh / 2);
        ctx.textBaseline = 'alphabetic';
      }
    }

    ctx.fillStyle = cycle >= 105 && timer % 8 < 4 ? '#ffff44' : '#ffffff';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(winText, W / 2, 302);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 48. １０円ゲーム風（玉転がし玩具）
function startBallRollEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const rails = [
    { x1: 30,      y1: 96,  x2: W - 44, y2: 146 },
    { x1: W - 30,  y1: 196, x2: 44,     y2: 246 },
    { x1: 30,      y1: 296, x2: W - 44, y2: 346 }
  ];
  let railIdx = 0;
  let p = 0;
  let angle = 0;

  const loop = () => {
    p += 0.018;
    angle += 0.16;
    if (p >= 1) {
      p = 0;
      railIdx = (railIdx + 1) % rails.length;
    }
    const r = rails[railIdx];
    const bx = r.x1 + (r.x2 - r.x1) * p;
    const by = r.y1 + (r.y2 - r.y1) * p - 17;

    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ff6600';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 50, W - 20, H - 126);

    ctx.fillStyle = '#3399ff';
    ctx.fillRect(28, 70, 12, H - 150);
    ctx.fillRect(W - 40, 70, 12, H - 150);

    const railColors = ['#ff4444', '#44bb44', '#ffaa00'];
    rails.forEach((rl, i) => {
      ctx.strokeStyle = railColors[i];
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rl.x1, rl.y1);
      ctx.lineTo(rl.x2, rl.y2);
      ctx.stroke();
    });

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.clip();
    if (img.complete) ctx.drawImage(img, -18, -18, 36, 36);
    else {
      ctx.fillStyle = '#ff3366';
      ctx.fillRect(-18, -18, 36, 36);
    }
    ctx.restore();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#cc4400';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    //ctx.fillText('コロコロ玉転がし玩具', W / 2, 74);

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 49. ボウリング風（ストライク！）
function startBowlingEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let ballY = 0;
  let pins = [];
  let strikeTimer = 0;
  let angle = 0;

  function reset() {
    ballY = H - 105;
    strikeTimer = 0;
    angle = 0;
    pins = [];
    const startY = 128;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c <= r; c++) {
        pins.push({
          x: W / 2 + (c - r / 2) * 26,
          y: startY + r * 20,
          vx: 0,
          vy: 0,
          hit: false,
          rot: 0,
          vr: 0
        });
      }
    }
  }
  reset();

  const loop = () => {
    ctx.fillStyle = '#222230';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e0b878';
    ctx.beginPath();
    ctx.moveTo(W * 0.22, 90);
    ctx.lineTo(W * 0.78, 90);
    ctx.lineTo(W * 0.94, H - 72);
    ctx.lineTo(W * 0.06, H - 72);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#554433';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W * 0.22, 90);
    ctx.lineTo(W * 0.06, H - 72);
    ctx.moveTo(W * 0.78, 90);
    ctx.lineTo(W * 0.94, H - 72);
    ctx.stroke();

    if (strikeTimer === 0) {
      ballY -= 6.0;
      angle += 0.22;
      if (ballY < 195) {
        strikeTimer = 1;
        pins.forEach((p) => {
          p.hit = true;
          p.vx = (p.x - W / 2) * 0.22 + (Math.random() - 0.5) * 4;
          p.vy = -2.5 - Math.random() * 4.5;
          p.vr = (Math.random() - 0.5) * 0.35;
        });
      }
    } else {
      strikeTimer++;
      if (strikeTimer > 75) reset();
    }

    pins.forEach((p) => {
      if (p.hit) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.rot += p.vr;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-5, -14, 10, 24);
      ctx.fillStyle = '#ff2222';
      ctx.fillRect(-5, -8, 10, 4);
      ctx.restore();
    });

    if (strikeTimer < 25) {
      const progress = (H - 105 - ballY) / (H - 300);
      const r = 24 - progress * 6;
      ctx.save();
      ctx.translate(W / 2, ballY);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();
      if (img.complete) ctx.drawImage(img, -r, -r, r * 2, r * 2);
      else {
        ctx.fillStyle = '#1144ff';
        ctx.fillRect(-r, -r, r * 2, r * 2);
      }
      ctx.restore();
    }

    if (strikeTimer > 0) {
      ctx.fillStyle = strikeTimer % 8 < 4 ? '#ffdd00' : '#ff3333';
      ctx.font = 'bold 34px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STRIKE!!', W / 2, 102);
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 50. UFOキャッチャー風（取り出し口への落下アニメ付き）
function startUfoEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let phase = 'move';
  let armX = 64;
  let armY = 95;
  let prizeX = W / 2;
  let prizeY = H - 132;
  let prizeVy = 0;
  let clawOpen = 1;
  let timer = 0;
  const dropHoleX = 64;

  const loop = () => {
    if (phase === 'move') {
      armX += 2.6;
      if (armX >= prizeX) {
        armX = prizeX;
        phase = 'down';
      }
    } else if (phase === 'down') {
      armY += 3.2;
      if (armY >= prizeY - 24) {
        armY = prizeY - 24;
        phase = 'grab';
        timer = 0;
      }
    } else if (phase === 'grab') {
      clawOpen = Math.max(0, clawOpen - 0.06);
      timer++;
      if (timer > 22) phase = 'up';
    } else if (phase === 'up') {
      armY -= 2.4;
      prizeY = armY + 26;
      if (armY <= 105) phase = 'carry';
    } else if (phase === 'carry') {
      armX -= 2.6;
      prizeX = armX;
      if (armX <= dropHoleX) {
        armX = dropHoleX;
        prizeX = dropHoleX;
        prizeVy = 0;
        phase = 'drop';
      }
    } else if (phase === 'drop') {
      clawOpen = Math.min(1, clawOpen + 0.1);
      prizeVy += 0.45;
      prizeY += prizeVy;
      if (prizeY > H - 68) {
        phase = 'wait';
        timer = 0;
      }
    } else if (phase === 'wait') {
      timer++;
      if (timer > 50) {
        phase = 'move';
        clawOpen = 1;
        armX = dropHoleX;
        armY = 95;
        prizeX = W / 2;
        prizeY = H - 132;
        prizeVy = 0;
      }
    }

    ctx.fillStyle = '#ffe6f2';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff66a3';
    ctx.fillRect(0, 46, W, 34);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ UFO CATCHER ★', W / 2, 68);

    ctx.fillStyle = '#ff99cc';
    ctx.fillRect(0, H - 98, W, 98);

    ctx.fillStyle = '#222';
    ctx.fillRect(26, H - 102, 76, 46);

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(armX, 80);
    ctx.lineTo(armX, armY);
    ctx.stroke();

    ctx.strokeStyle = '#666';
    ctx.lineWidth = 5;
    const spread = 12 + clawOpen * 16;
    ctx.beginPath();
    ctx.moveTo(armX, armY);
    ctx.lineTo(armX - spread, armY + 18);
    ctx.lineTo(armX - spread + 8, armY + 34);
    ctx.moveTo(armX, armY);
    ctx.lineTo(armX + spread, armY + 18);
    ctx.lineTo(armX + spread - 8, armY + 34);
    ctx.stroke();

    if (phase !== 'wait') {
      ctx.save();
      if (phase === 'drop') {
        ctx.beginPath();
        ctx.rect(0, 0, W, H - 76);
        ctx.clip();
      }
      if (img.complete) ctx.drawImage(img, prizeX - 24, prizeY - 24, 48, 48);
      else {
        ctx.fillStyle = '#ffdd00';
        ctx.fillRect(prizeX - 20, prizeY - 20, 40, 40);
      }
      ctx.restore();
    }

    ctx.strokeStyle = '#ff3385';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, H - 102, 76, 46);

    if (phase === 'wait') {
      ctx.fillStyle = timer % 10 < 5 ? '#ff3366' : '#ffaa00';
      ctx.font = 'bold 28px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GET!!', W / 2, H / 2 - 20);
    }

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 51. ルービックキューブ風（真っ直ぐ固定・白マスが全て画像になりスライド回転）
function startRubikEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  const colors = ['#ff3333', 'IMG', '#ffdd00', '#00bb44', 'IMG', '#ff8800', '#ff3333', 'IMG', '#2266ff'];
  let grid = [...colors];

  let t = 0;
  let animProgress = 0;
  let isRow = true;
  let targetIdx = 1;
  let isShifting = false;

  const loop = () => {
    t++;
    if (!isShifting && t % 28 === 0) {
      isShifting = true;
      animProgress = 0;
      isRow = Math.random() > 0.5;
      targetIdx = Math.floor(Math.random() * 3);
    }

    if (isShifting) {
      animProgress += 0.08;
      if (animProgress >= 1) {
        isShifting = false;
        animProgress = 0;
        if (isRow) {
          const r = targetIdx * 3;
          const tmp = grid[r + 2];
          grid[r + 2] = grid[r + 1];
          grid[r + 1] = grid[r];
          grid[r] = tmp;
        } else {
          const c = targetIdx;
          const tmp = grid[c + 6];
          grid[c + 6] = grid[c + 3];
          grid[c + 3] = grid[c];
          grid[c] = tmp;
        }
      }
    }

    ctx.fillStyle = '#121220';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CUBE SHUFFLE', W / 2, 72);

    const size = 216;
    const cell = size / 3;

    ctx.save();
    ctx.translate(W / 2, H / 2 - 22);

    ctx.fillStyle = '#111';
    ctx.fillRect(-size / 2 - 6, -size / 2 - 6, size + 12, size + 12);

    ctx.beginPath();
    ctx.rect(-size / 2, -size / 2, size, size);
    ctx.clip();

    const offset = isShifting ? animProgress * cell : 0;

    for (let i = 0; i < 9; i++) {
      const c = i % 3;
      const r = Math.floor(i / 3);
      let dx = 0;
      let dy = 0;
      if (isShifting && isRow && r === targetIdx) dx = offset;
      if (isShifting && !isRow && c === targetIdx) dy = offset;

      const drawCell = (ox, oy) => {
        const x = -size / 2 + c * cell + ox + 3;
        const y = -size / 2 + r * cell + oy + 3;
        const w = cell - 6;
        const h = cell - 6;

        if (grid[i] === 'IMG') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, y, w, h);
          if (img.complete) ctx.drawImage(img, x, y, w, h);
        } else {
          ctx.fillStyle = grid[i];
          ctx.fillRect(x, y, w, h);
        }
      };

      drawCell(dx, dy);
      if (dx > 0) drawCell(dx - size, dy);
      if (dy > 0) drawCell(dx, dy - size);
    }

    ctx.restore();

    gameAnimId = requestAnimationFrame(loop);
  };
  loop();
}

// 52. 〇×ゲーム風（自動対局）
function startTicTacToeEffect(src) {
  const { ctx } = fxRefs;
  const { W, H } = prepareGameCanvas();
  const img = new Image();
  img.src = src;

  let board = Array(9).fill(0);
  let turn = 1;
  let moves = 0;

  function step() {
    const empties = board.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
    if (empties.length === 0 || moves >= 7) {
      board = Array(9).fill(0);
      moves = 0;
      turn = 1;
    } else {
      const pick = empties[Math.floor(Math.random() * empties.length)];
      board[pick] = turn;
      turn = turn === 1 ? 2 : 1;
      moves++;
    }
    draw();
  }

  function draw() {
    ctx.fillStyle = '#182418';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('〇×ゲーム 対局中...', W / 2, 74);

    const size = 240;
    const cell = size / 3;
    const ox = (W - size) / 2;
    const oy = 104;

    ctx.strokeStyle = '#eeffee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ox + cell, oy); ctx.lineTo(ox + cell, oy + size);
    ctx.moveTo(ox + cell * 2, oy); ctx.lineTo(ox + cell * 2, oy + size);
    ctx.moveTo(ox, oy + cell); ctx.lineTo(ox + size, oy + cell);
    ctx.moveTo(ox, oy + cell * 2); ctx.lineTo(ox + size, oy + cell * 2);
    ctx.stroke();

    for (let i = 0; i < 9; i++) {
      const v = board[i];
      if (v === 0) continue;
      const cx = ox + (i % 3) * cell + cell / 2;
      const cy = oy + Math.floor(i / 3) * cell + cell / 2;

      if (v === 1) {
        if (img.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 26, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, cx - 26, cy - 26, 52, 52);
          ctx.restore();
        }
        ctx.strokeStyle = '#ff6666';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 27, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#66ccff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - 22, cy - 22); ctx.lineTo(cx + 22, cy + 22);
        ctx.moveTo(cx + 22, cy - 22); ctx.lineTo(cx - 22, cy + 22);
        ctx.stroke();
      }
    }
  }

  img.onload = draw;
  step();
  fxInterval = setInterval(step, 620);
}