// ■ js/game.js（画面制御・イベント管理・最適化）

const setupPanel = document.getElementById('setupPanel');
const stage = document.getElementById('stage');
const imgInput = document.getElementById('imgInput');
const wordInput = document.getElementById('wordInput');
const effectSelect = document.getElementById('effectSelect');
const runBtn = document.getElementById('runBtn');
const backBtn = document.getElementById('backBtn');

const targetImg = document.getElementById('targetImg');
const scanline = document.getElementById('scanline');
const detectedText = document.getElementById('detectedText');

let uploadedImageUrl = '';
let scanInterval = null;
let autoNextTimer = null; // 連続再生用タイマー
let lastEffect = '';      // 直前と同じものが連続しないように記憶

// 連続再生で切り替える間隔（ミリ秒）— お好みで調整してください
const AUTO_NEXT_MS = 4500;

// 【最適化】スマホの高解像度写真を最大600pxに自動リサイズして軽量化する
function resizeImageFile(file, maxSize = 600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        // 最大サイズ以下ならそのまま返す
        if (width <= maxSize && height <= maxSize) {
          resolve(ev.target.result);
          return;
        }
        // 縦横比を保ってリサイズ
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // 透過を保ちたいPNGはPNGのまま、写真等は軽量なJPEGで出力
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.85));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 画像ファイルを選択したときに自動リサイズ＆プリロード
imgInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    uploadedImageUrl = await resizeImageFile(file, 600);
    if (typeof preloadEffectImage === 'function') {
      preloadEffectImage(uploadedImageUrl);
    }
  } catch (err) {
    console.error('画像の読み込みに失敗しました:', err);
  }
});

// 画像未選択時用のダミーSVG画像
const defaultImage = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="220">
    <rect width="100%" height="100%" fill="#222"/>
    <circle cx="160" cy="110" r="65" fill="#ff3333" opacity="0.8"/>
    <text x="50%" y="52%" font-size="36" fill="#fff" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif">WARNING</text>
  </svg>
`);

// 直前とかぶらないランダムなエフェクトを1つ選ぶ
function pickRandomEffect() {
  if (EFFECT_LIST.length <= 1) return EFFECT_LIST[0];
  let next = '';
  do {
    next = EFFECT_LIST[Math.floor(Math.random() * EFFECT_LIST.length)];
  } while (next === lastEffect);
  lastEffect = next;
  return next;
}

// 1回分のエフェクトをリセットして再生する
function startSingleEffect(effect, imgSrc, word) {
  clearDynamicEffects();
  targetImg.src = imgSrc;
  targetImg.className = '';
  targetImg.style.opacity = '1';

  playEffect(effect, imgSrc, word);

  if (effect === 'hearts') {
    detectedText.style.color = '#ff99c2';
    detectedText.style.textShadow = '0 0 8px #ff4d94';
  } else if (effect === 'snow') {
    detectedText.style.color = '#a8e6ff';
    detectedText.style.textShadow = '0 0 8px #00aaff';
  } else {
    detectedText.style.color = '#ff4444';
    detectedText.style.textShadow = '0 0 10px #ff0000';
  }

  detectedText.textContent = `お使いの端末から\n「${word}」が検出されました。`;
  detectedText.style.whiteSpace = 'pre-line';
}

// スキャン開始ボタン
runBtn.addEventListener('click', () => {
  const word = wordInput.value.trim() || '謎のデータ';
  const selected = effectSelect.value;
  const imgSrc = uploadedImageUrl || defaultImage;

  // 表示・タイマーリセット
  clearInterval(scanInterval);
  clearInterval(autoNextTimer);
  autoNextTimer = null;
  clearDynamicEffects();

  // スキャン中に裏で画像をプリロードしておく
  if (typeof preloadEffectImage === 'function') {
    preloadEffectImage(imgSrc);
  }

  targetImg.src = imgSrc;
  targetImg.className = '';
  targetImg.style.opacity = '0';
  backBtn.classList.add('hidden');
  detectedText.style.color = '#00ff88';
  detectedText.style.textShadow = 'none';
  detectedText.textContent = '端末をスキャンしています...';

  setupPanel.classList.add('hidden');
  stage.classList.remove('hidden');

  // スキャンライン演出
  scanline.style.display = 'block';
  let pos = 0;
  scanInterval = setInterval(() => {
    const areaH = fxRefs.imageArea.clientHeight || 530;
    pos = (pos + 6) % areaH;
    scanline.style.top = pos + 'px';
  }, 20);

  // 1.5秒後に「検出」演出へ移行
  setTimeout(() => {
    clearInterval(scanInterval);
    scanline.style.display = 'none';

    if (selected === 'randomLoop') {
      // ランダム（連続再生）：まず1つ目を再生し、以降は一定間隔で延々と切り替え
      startSingleEffect(pickRandomEffect(), imgSrc, word);
      autoNextTimer = setInterval(() => {
        startSingleEffect(pickRandomEffect(), imgSrc, word);
      }, AUTO_NEXT_MS);
    } else {
      const effect = selected === 'random' ? pickRandomEffect() : selected;
      lastEffect = effect;
      startSingleEffect(effect, imgSrc, word);
    }

    backBtn.classList.remove('hidden');
  }, 1500);
});

// 設定に戻る
backBtn.addEventListener('click', () => {
  clearInterval(scanInterval);
  clearInterval(autoNextTimer);
  autoNextTimer = null;
  clearDynamicEffects();
  targetImg.className = '';
  stage.classList.add('hidden');
  setupPanel.classList.remove('hidden');
});

// 【スマホ対応】ダブルタップによる意図しない拡大を防止
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd <= 300) {
    e.preventDefault();
  }
  lastTouchEnd = now;
}, { passive: false });

// 【メモリ漏れ対策】アプリをバックグラウンドに回した際に連続再生タイマーを停止
document.addEventListener('visibilitychange', () => {
  if (document.hidden && autoNextTimer) {
    clearInterval(autoNextTimer);
    autoNextTimer = null;
  }
});