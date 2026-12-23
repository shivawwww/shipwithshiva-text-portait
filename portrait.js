/* ============================================
   Love Letter Portrait (portrait.html + home page)
   A portrait written only with "I love you" in many languages.
   Upload any photo and it is redrawn with the words. Photo never leaves the browser.
   Hover / touch lifts the words so they can be read; + / - or pinch zooms.

   The portrait is laid out once on a fixed 640 x 830 sheet and then scaled
   to whatever screen it is on, so every device shows the same full picture
   and the same "I love you" count.
   ============================================ */
(function () {
  const stage = document.getElementById('lp-stage');
  const cv = document.getElementById('lp-canvas');
  const ctx = cv.getContext('2d');

  const WORDS = ['I love you', 'நான் உன்னை காதலிக்கிறேன்', 'నేను నిన్ను ప్రేమిస్తున్నాను',
                 'मैं तुमसे प्यार करती हूँ', 'আমি তোমাকে ভালোবাসি', 'Je t’aime', 'Te amo', 'Ti amo',
                 'Ich liebe dich', '사랑해', '愛してる', 'Seni seviyorum', 'Eu te amo', 'Я тебя люблю'];
  // width of each word in "em", fixed so the layout does not depend on a device's fonts
  const EM = [4.17, 17.45, 13.03, 8.77, 11.87, 3.91, 3.1, 3.01, 5.72, 3, 4, 6.53, 4.33, 6.3];

  const WW = 640, WH = 785;          // the fixed sheet the portrait is written on
  const FONT = 8.8, LINE = 9;
  const BG = '#050307';
  const Z_MAX = 6;

  // close-up on the face: source rectangle in the photo
  let PHOTO = { src: 'data:image/jpeg;base64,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', crop: null }; // null = centre crop of the uploaded photo

  const tone = document.createElement('canvas');     // the photo, tuned for reading as letters
  const layer = document.createElement('canvas');    // the words, filled with that tone
  let words = [], layerKey = '';
  let sw = 0, sh = 0, dpr = 1, s = 1, ox = 0, oy = 0;   // stage size and sheet placement
  const view = { z: 1, x: 0, y: 0 };                    // zoom and pan, in screen pixels
  const mouse = { x: -999, y: -999 };

  // same "random" order on every visit and every device
  function seeded(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function smooth(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }
  function font(px) { return '700 ' + px + 'px serif'; }

  // ---- build the tone picture and the words (once) ----
  function build(img) {
    let c = PHOTO.crop;
    if (!c) { const ar = 450/552; let cw = img.naturalWidth, ch = cw/ar;
      if (ch > img.naturalHeight) { ch = img.naturalHeight; cw = ch*ar; }
      c = [(img.naturalWidth-cw)/2, Math.max(0,(img.naturalHeight-ch)*0.15), cw, ch]; }
    const W = 450, H = 552;
    const src = document.createElement('canvas');
    src.width = W; src.height = H;
    const sx = src.getContext('2d', { willReadFrequently: true });
    sx.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, W, H);
    const px = sx.getImageData(0, 0, W, H).data;

    // a blurred copy, used to boost fine detail (eyes, brows, lips)
    const soft = document.createElement('canvas');
    soft.width = W; soft.height = H;
    const so = soft.getContext('2d', { willReadFrequently: true });
    so.filter = 'blur(' + (W * 0.018).toFixed(1) + 'px)';
    so.drawImage(src, 0, 0);
    const bl = so.getImageData(0, 0, W, H).data;

    // fade the background and every edge to black, so there is no "card" around her
    const mask = new Float32Array(W * H);
    const hist = new Uint32Array(256);
    let total = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const u = x / W, v = y / H;
        const d = Math.hypot((u - 0.53) / 0.58, (v - 0.47) / 0.62);
        const m = (1 - smooth((d - 0.8) / 0.32)) *
                  smooth(Math.min(u, 1 - u) / 0.07) * smooth(v / 0.04) * smooth((1 - v) / 0.1);
        mask[y * W + x] = m;
        if (m > 0.5) {
          const i = (y * W + x) * 4;
          hist[Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2])]++;
          total++;
        }
      }
    }
    const cdf = new Float32Array(256);
    let acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; cdf[v] = total ? acc / total : 0; }

    tone.width = W; tone.height = H;
    const tx = tone.getContext('2d');
    const out = tx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      const lum = 0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2];
      const blum = 0.299 * bl[o] + 0.587 * bl[o + 1] + 0.114 * bl[o + 2];
      const sc = smooth((cdf[Math.round(lum)] - 0.12) / 0.8);
      let v = sc * 0.75 + (lum / 255) * 0.25;
      v = Math.min(1, Math.max(0, v + (lum - blum) / 255 * 1.9)) * mask[i];
      const grey = v * 255, k = grey / Math.max(lum, 8);
      for (let ch = 0; ch < 3; ch++) {
        out.data[o + ch] = Math.min(255, grey * 0.82 + Math.min(255, px[o + ch] * k) * 0.18);
      }
      out.data[o + 3] = 255;
    }
    tx.putImageData(out, 0, 0);

    const rand = seeded(1402);
    let visible = 0;
    words = [];
    for (let y = LINE / 2; y < WH; y += LINE) {
      let x = -rand() * 40;
      while (x < WW) {
        const n = Math.floor(rand() * WORDS.length);
        const w = EM[n] * FONT;
        const py = Math.min(H - 1, Math.round(y / WH * H));
        const at = function (f) { return (py * W + Math.min(W - 1, Math.max(0, Math.round((x + w * f) / WW * W)))) * 4; };
        const i = at(0.5);
        const k = Math.max(1, 175 / Math.max(20, 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]));
        words.push({
          text: WORDS[n], x: x, y: y, w: w,
          color: 'rgb(' + (Math.min(255, px[i] * k) | 0) + ',' + (Math.min(255, px[i + 1] * k) | 0) + ',' +
                 (Math.min(255, px[i + 2] * k) | 0) + ')'
        });
        // count only the words that can actually be seen
        if (out.data[at(0.1)] > 22 || out.data[at(0.5)] > 22 || out.data[at(0.9)] > 22) visible++;
        x += w + 2.5;
      }
    }
    const num = document.getElementById('lp-count-num');
    if (num) num.textContent = visible.toLocaleString('en-IN');
  }

  // ---- fit the whole portrait into the screen ----
  function fit() {
    const r = stage.getBoundingClientRect();
    sw = Math.round(r.width); sh = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = sw * dpr; cv.height = sh * dpr;

    const title = stage.querySelector('.lp-hud-top');
    const count = document.getElementById('lp-count');
    // count sits beside the portrait if there is room, otherwise underneath it
    let bottom = 4, top = 4;
    let scale = Math.min((sw - 8) / WW, (sh - top - bottom) / WH);
    const narrow = (sw - WW * scale) / 2 < 230;
    if (narrow) {
      bottom = 58 + 92;
      top = title ? 76 : 4;
      scale = Math.min((sw - 8) / WW, (sh - top - bottom) / WH);
    }
    stage.parentElement.classList.toggle('lp-wide', !narrow);
    s = Math.max(0.1, scale);
    ox = (sw - WW * s) / 2;
    oy = top + (sh - top - bottom - WH * s) / 2;
    if (count) {
      count.classList.toggle('lp-count-bottom', narrow);
      count.style.width = narrow ? '' : Math.min(280, ox - 16) + 'px';
    }
    reset();
  }

  function reset() { view.z = 1; view.x = 0; view.y = 0; layerKey = ''; stage.classList.remove('lp-zoomed'); }

  // zoom the whole screen, keeping the point under (px, py) fixed
  function zoomAt(factor, px, py) {
    const z = Math.min(Z_MAX, Math.max(1, view.z * factor)), f = z / view.z;
    view.x = px - (px - view.x) * f;
    view.y = py - (py - view.y) * f;
    view.z = z;
    clampView();
  }
  function clampView() {
    view.x = Math.min(0, Math.max(sw * (1 - view.z), view.x));
    view.y = Math.min(0, Math.max(sh * (1 - view.z), view.y));
    stage.classList.toggle('lp-zoomed', view.z > 1.05);
  }
  // sheet -> screen: screen = sheet * k + (ex, ey)
  function transform() { return { k: s * view.z, ex: ox * view.z + view.x, ey: oy * view.z + view.y }; }

  function compose(t) {
    const key = [sw, sh, t.k, t.ex, t.ey].join();
    if (key === layerKey) return;
    layerKey = key;
    layer.width = cv.width; layer.height = cv.height;
    const l = layer.getContext('2d');
    l.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.ex, dpr * t.ey);
    l.font = font(FONT);
    l.textBaseline = 'middle';
    l.fillStyle = l.strokeStyle = '#fff';
    l.lineWidth = FONT * 0.05;
    const x0 = -t.ex / t.k, y0 = -t.ey / t.k, x1 = x0 + sw / t.k, y1 = y0 + sh / t.k;
    for (const wd of words) {
      if (wd.y < y0 - LINE || wd.y > y1 + LINE || wd.x > x1 || wd.x + wd.w < x0) continue;
      l.fillText(wd.text, wd.x, wd.y, wd.w);
      l.strokeText(wd.text, wd.x, wd.y, wd.w);
    }
    l.globalCompositeOperation = 'source-in';
    l.drawImage(tone, 0, 0, WW, WH);
  }

  function draw() {
    if (!cv.width || !cv.height) { requestAnimationFrame(draw); return; }   // hidden or not laid out yet
    const t = transform();
    compose(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(layer, 0, 0);

    if (mouse.x > -900) {
      ctx.setTransform(dpr * t.k, 0, 0, dpr * t.k, dpr * t.ex, dpr * t.ey);
      const mx = (mouse.x - t.ex) / t.k, my = (mouse.y - t.ey) / t.k;
      const rad = 48 / t.k;

      // dim a soft patch so the lifted words are easy to read
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, rad * 1.3);
      g.addColorStop(0, 'rgba(5,3,7,0.9)');
      g.addColorStop(0.7, 'rgba(5,3,7,0.75)');
      g.addColorStop(1, 'rgba(5,3,7,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - rad * 1.3, my - rad * 1.3, rad * 2.6, rad * 2.6);

      // lifted words are a gentle 10px on screen; take every n-th row so they never overlap
      const size = Math.max(FONT, 10 / t.k);
      const every = Math.max(1, Math.ceil(size * 1.35 / LINE));
      ctx.font = font(size);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      let row = -1, edge = 0;
      for (const wd of words) {
        const r = Math.round(wd.y / LINE);
        if (r % every || Math.abs(wd.y - my) > rad) continue;
        const cx = wd.x + wd.w / 2;
        if (Math.hypot(cx - mx, wd.y - my) > rad) continue;
        if (r !== row) { row = r; edge = mx - rad; }
        const width = ctx.measureText(wd.text).width;
        if (edge + width > mx + rad * 1.15) continue;
        ctx.fillStyle = wd.color;
        ctx.fillText(wd.text, edge, wd.y);
        edge += width + size * 0.6;
      }
    }
    requestAnimationFrame(draw);
  }

  // ---- input: hover / touch reads, drag pans, pinch / buttons / ctrl+wheel zoom ----
  const pointers = new Map();
  let pinchDist = 0, last = null;

  function local(e) {
    const r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  cv.addEventListener('pointerdown', function (e) {
    const p = local(e);
    pointers.set(e.pointerId, p);
    mouse.x = p.x; mouse.y = p.y;
    last = p; pinchDist = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  cv.addEventListener('pointermove', function (e) {
    const p = local(e);
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
    if (pointers.size >= 2) {
      const a = Array.from(pointers.values());
      const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
      if (pinchDist) zoomAt(d / pinchDist, (a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2);
      pinchDist = d;
      mouse.x = mouse.y = -999;
      return;
    }
    mouse.x = p.x; mouse.y = p.y;
    if (pointers.size === 1 && last && view.z > 1) {
      view.x += p.x - last.x;
      view.y += p.y - last.y;
      clampView();
    }
    last = p;
  });
  function release(e) {
    pointers.delete(e.pointerId);
    pinchDist = 0; last = null;
    if (e.pointerType !== 'mouse') { mouse.x = mouse.y = -999; }
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  cv.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { mouse.x = mouse.y = -999; }
  });
  cv.addEventListener('wheel', function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const p = local(e);
    zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y);
  }, { passive: false });
  cv.addEventListener('dblclick', function (e) {
    const p = local(e);
    if (view.z < 3) zoomAt(2, p.x, p.y); else reset();
  });
  document.getElementById('lp-zoom-in').addEventListener('click', function () { zoomAt(1.6, sw / 2, sh / 2); });
  document.getElementById('lp-zoom-out').addEventListener('click', function () { zoomAt(1 / 1.6, sw / 2, sh / 2); });

  // saves the whole portrait, whatever is on screen
  document.getElementById('lp-save').addEventListener('click', function () {
    const big = document.createElement('canvas');
    big.width = WW * 2; big.height = WH * 2;
    const b = big.getContext('2d');
    b.scale(2, 2);
    b.font = font(FONT);
    b.textBaseline = 'middle';
    b.fillStyle = '#fff';
    for (const wd of words) b.fillText(wd.text, wd.x, wd.y, wd.w);
    b.globalCompositeOperation = 'source-in';
    b.drawImage(tone, 0, 0, WW, WH);
    b.globalCompositeOperation = 'destination-over';
    b.fillStyle = BG;
    b.fillRect(0, 0, WW, WH);
    const a = document.createElement('a');
    a.download = 'love-letter-portrait.png';
    a.href = big.toDataURL();
    a.click();
  });

  const fileInput = document.getElementById('lp-upload');
  if (fileInput) fileInput.addEventListener('change', function () {
    const f = fileInput.files && fileInput.files[0]; if (!f) return;
    load(URL.createObjectURL(f));
  });
  function load(src) {
  const img = new Image();
  img.onload = function () {
    build(img);
    fit();
    requestAnimationFrame(draw);
    // follow the stage itself: it changes when the header wraps or a phone bar hides
    if (window.ResizeObserver) new ResizeObserver(function () {
      const r = stage.getBoundingClientRect();
      if (Math.round(r.width) !== sw || Math.round(r.height) !== sh) fit();
    }).observe(stage);
    else window.addEventListener('resize', fit);
  };
  img.src = src;
  }
  
  let shareData='';
  const shareBtn=document.getElementById('lp-share');
  if(shareBtn) shareBtn.addEventListener('click',async()=>{const url=location.origin+location.pathname+(shareData?'#p='+shareData:'');try{await navigator.clipboard.writeText(url);shareBtn.textContent='Link copied!';}catch(e){prompt('Copy your share link',url);}setTimeout(()=>shareBtn.textContent='Copy share link',2000);});
  const origLoad=load;
  // wrap upload to make shareable compressed copy in URL hash
  if(fileInput) fileInput.addEventListener('change',()=>{const f=fileInput.files&&fileInput.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,450/img.naturalWidth);c.width=img.naturalWidth*sc;c.height=img.naturalHeight*sc;c.getContext('2d').drawImage(img,0,0,c.width,c.height);shareData=c.toDataURL('image/jpeg',0.72).split(',')[1];history.replaceState(null,'','#p='+shareData);};img.src=URL.createObjectURL(f);});
  const m=location.hash.match(/#p=([A-Za-z0-9+/=]+)/);
  if(m){shareData=m[1];load('data:image/jpeg;base64,'+m[1]);}else load(PHOTO.src);

})();
