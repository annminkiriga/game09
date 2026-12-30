// ■ js/effect.js（共通管理・最適化・エフェクト振り分け専用）

let fxInterval = null;
let gameAnimId = null;

// 【最適化】画像プリロード用キャッシュ（毎回 new Image() しない）
const fxImageCache = {
  src: '',
  img: null,
  ready: false
};

// 画像を事前読み込みしてキャッシュする
function preloadEffectImage(src) {
  return new Promise((resolve) => {
    if (fxImageCache.src === src && fxImageCache.img && fxImageCache.ready) {
      resolve(fxImageCache.img);
      return;
    }
    const img = new Image();
    img.onload = () => {
      fxImageCache.src = src;
      fxImageCache.img = img;
      fxImageCache.ready = true;
      resolve(img);
    };
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

// 【最適化】DOMパーティクルの上限数（連続再生や低スペック端末での重さ防止）
const MAX_DOM_PARTICLES = 40;
function appendLimitedParticle(el, selector) {
  const { imageArea } = fxRefs;
  const current = imageArea.querySelectorAll(selector);
  if (current.length >= MAX_DOM_PARTICLES) {
    current[0].remove(); // 古いものから削除してメモリを守る
  }
  imageArea.appendChild(el);
}

// 【スマホ対応】Canvas上のタップ・クリック座標を内部解像度に合わせて補正するヘルパー
function getCanvasTapPos(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  };
}

// エフェクトを管理する要素（全ファイルから共有）
const fxRefs = {
  stage: document.getElementById('stage'),
  imageArea: document.getElementById('imageArea'),
  targetImg: document.getElementById('targetImg'),
  detectedText: document.getElementById('detectedText'),
  fxCanvas: document.getElementById('fxCanvas'),
  ctx: document.getElementById('fxCanvas').getContext('2d'),
  rpgOverlay: document.getElementById('rpgOverlay'),
  rpgEnemyImg: document.getElementById('rpgEnemyImg'),
  rpgCommands: document.getElementById('rpgCommands'),
  rpgMsg: document.getElementById('rpgMsg')
};

// ランダム選択用のエフェクトID一覧（全52種）
const EFFECT_LIST = [
  'pulse', 'shake', 'glitch', 'zoom',
  'spin', 'invert', 'bounce', 'flicker',
  'multiply', 'hearts', 'shrinkZoom',
  'shooter', 'invader', 'arkanoid',
  'reversi', 'rpg', 'action',
  'fire', 'virus', 'skull', 'warningText',
  'exclaim', 'scrollX', 'snow', 'fireworks',
  'ff1', 'race3d', 'zelda1', 'adv',
  'loderunner', 'puzzle', 'wizardry',
  'duckhunt', 'shogi',
  'poker', 'penguin', 'pong', 'maze',
  'amida', 'gomoku', 'billiard', 'pinball', 'catapult',
  'manhole', 'vermin', 'helmet', 'slot', 'ballroll',
  'bowling', 'ufo', 'rubik', 'tictactoe'
];

// CanvasサイズをimageAreaに合わせる共通ヘルパー
function prepareGameCanvas() {
  const { targetImg, fxCanvas, imageArea } = fxRefs;
  targetImg.style.display = 'none';
  fxCanvas.width = imageArea.clientWidth || 375;
  fxCanvas.height = imageArea.clientHeight || 530;
  fxCanvas.style.display = 'block';
  return { W: fxCanvas.width, H: fxCanvas.height };
}

// 【メモリ漏れ対策】生成した増殖画像・ハート・ポップ要素・Canvasループ・タイマーをすべて解放
function clearDynamicEffects() {
  if (fxInterval) {
    clearInterval(fxInterval);
    fxInterval = null;
  }
  if (gameAnimId) {
    cancelAnimationFrame(gameAnimId);
    gameAnimId = null;
  }
  fxRefs.fxCanvas.style.display = 'none';
  fxRefs.ctx.setTransform(1, 0, 0, 1, 0, 0);
  fxRefs.ctx.globalCompositeOperation = 'source-over';
  fxRefs.ctx.globalAlpha = 1;
  fxRefs.ctx.filter = 'none';
  fxRefs.ctx.clearRect(0, 0, fxRefs.fxCanvas.width, fxRefs.fxCanvas.height);

  fxRefs.rpgOverlay.classList.add('hidden');
  fxRefs.rpgEnemyImg.className = '';
  fxRefs.rpgEnemyImg.src = '';
  fxRefs.targetImg.style.display = '';
  fxRefs.detectedText.style.display = '';

  fxRefs.imageArea
    .querySelectorAll('.clone-img, .heart-particle, .pop-particle, .snow-particle')
    .forEach((el) => el.remove());

  fxRefs.stage.classList.remove('fx-alert-bg', 'fx-heart-bg', 'fx-fire-bg', 'fx-snow-bg');
}

// エフェクトの振り分け（game.js から呼ぶメイン関数）
function playEffect(effect, imgSrc, word) {
  if (effect === 'multiply') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startMultiplyEffect(imgSrc);
  } else if (effect === 'hearts') {
    fxRefs.targetImg.classList.add('fx-hearts');
    fxRefs.stage.classList.add('fx-heart-bg');
    startHeartsEffect();
  } else if (effect === 'shooter') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startShooterEffect(imgSrc);
  } else if (effect === 'invader') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startInvaderEffect(imgSrc);
  } else if (effect === 'arkanoid') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startArkanoidEffect(imgSrc);
  } else if (effect === 'reversi') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startReversiEffect(imgSrc);
  } else if (effect === 'rpg') {
    startRpgEffect(imgSrc, word);
  } else if (effect === 'action') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startActionEffect(imgSrc);
  } else if (effect === 'fire') {
    fxRefs.stage.classList.add('fx-fire-bg');
    startFireEffect();
  } else if (effect === 'virus') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startPopEffect(['🦠', '👾'], ['#7dff47', '#00ff88', '#b8ff00'], 22, 46);
  } else if (effect === 'skull') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startPopEffect(['☠️', '💀'], ['#ffffff', '#ff4444'], 24, 52);
  } else if (effect === 'warningText') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startPopEffect(['warning!!', 'WARNING!!'], ['#ffdd00', '#ff3333', '#ff8800'], 16, 28, true);
  } else if (effect === 'exclaim') {
    fxRefs.stage.classList.add('fx-alert-bg');
    startPopEffect(['！', '!!'], ['#ff3333', '#ffdd00', '#ff0066'], 26, 62, true);
  } else if (effect === 'snow') {
    fxRefs.stage.classList.add('fx-snow-bg');
    startSnowEffect();
  } else if (effect === 'fireworks') {
    startFireworksEffect();
  } else if (effect === 'ff1') {
    startFf1Effect(imgSrc, word);
  } else if (effect === 'race3d') {
    startRace3dEffect(imgSrc);
  } else if (effect === 'zelda1') {
    startZelda1Effect(imgSrc);
  } else if (effect === 'adv') {
    startAdvEffect(imgSrc, word);
  } else if (effect === 'loderunner') {
    startLodeRunnerEffect(imgSrc);
  } else if (effect === 'puzzle') {
    startPuzzleEffect(imgSrc);
  } else if (effect === 'wizardry') {
    startWizardryEffect(imgSrc, word);
  } else if (effect === 'duckhunt') {
    startDuckHuntEffect(imgSrc);
  } else if (effect === 'shogi') {
    startShogiEffect(imgSrc);
  } else if (effect === 'poker') {
    startPokerEffect(imgSrc);
  } else if (effect === 'penguin') {
    startPenguinEffect(imgSrc);
  } else if (effect === 'pong') {
    startPongEffect(imgSrc);
  } else if (effect === 'maze') {
    startMazeEffect(imgSrc);
  } else if (effect === 'amida') {
    startAmidaEffect(imgSrc);
  } else if (effect === 'gomoku') {
    startGomokuEffect(imgSrc);
  } else if (effect === 'billiard') {
    startBilliardEffect(imgSrc);
  } else if (effect === 'pinball') {
    startPinballEffect(imgSrc);
  } else if (effect === 'catapult') {
    startCatapultEffect(imgSrc);
  } else if (effect === 'manhole') {
    startManholeEffect(imgSrc);
  } else if (effect === 'vermin') {
    startVerminEffect(imgSrc);
  } else if (effect === 'helmet') {
    startHelmetEffect(imgSrc);
  } else if (effect === 'slot') {
    startSlotEffect(imgSrc);
  } else if (effect === 'ballroll') {
    startBallRollEffect(imgSrc);
  } else if (effect === 'bowling') {
    startBowlingEffect(imgSrc);
  } else if (effect === 'ufo') {
    startUfoEffect(imgSrc);
  } else if (effect === 'rubik') {
    startRubikEffect(imgSrc);
  } else if (effect === 'tictactoe') {
    startTicTacToeEffect(imgSrc);
  } else {
    fxRefs.targetImg.classList.add(`fx-${effect}`);
    fxRefs.stage.classList.add('fx-alert-bg');
  }
}