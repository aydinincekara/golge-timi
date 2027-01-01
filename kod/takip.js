'use strict';
/* AKIS - kameranın ileri mi geri mi gittiğini görüntünün büyüyüp küçülmesinden anlar (AR takibi olmayan telefonlar için).
   Küçük gri görüntüde yüz kadar nokta izlenir; hepsine birden uyan "kayma + büyüme" bulunur. Kare kaydedilmez, gönderilmez. */
const Akis = (() => {
  const G = 81, H = 144, g1 = 40, h1 = 72, R = 3, N = [], kis = (v, a, b) => Math.max(a, Math.min(b, v));
  for (let y = 9; y < H - 8; y += 10) for (let x = 7; x < G - 6; x += 9) N.push([x + .5, y + .5]);
  const n = N.length, W = 2 * R + 1, A = W * W, S = { guven: 0, hiz: 0, tx: 0, ty: 0, buyume: 0, sayi: 0 };
  const K0 = new Float32Array(G * H), K1 = new Float32Array(g1 * h1), C1 = new Float32Array(g1 * h1), T = [0, 1].map(() => ({ p: new Float32Array(n * A), gx: new Float32Array(n * A), gy: new Float32Array(n * A), h: new Float32Array(n * 3), ok: new Uint8Array(n) }));
  const ux = new Float32Array(n), uy = new Float32Array(n), iyi = new Uint8Array(n), w = new Float32Array(n), rs = new Float32Array(n); let var_ = false, yas = 0, sonLam = 0, sonTx = 0, sonTy = 0, durgun = 0;
  function kucult(a, b) { for (let y = 0; y < h1; y++) for (let x = 0; x < g1; x++) { const i = y * 2 * G + x * 2; b[y * g1 + x] = (a[i] + a[i + 1] + a[i + G] + a[i + G + 1]) * .25; } }
  function al(I, en, boy, x, y) { const i = x | 0, j = y | 0; if (i < 0 || j < 0 || i >= en - 1 || j >= boy - 1) return -1; const a = x - i, b = y - j, k = j * en + i; return (I[k] * (1 - a) + I[k + 1] * a) * (1 - b) + (I[k + en] * (1 - a) + I[k + en + 1] * a) * b; }
  // ana kareyi hazırla: her noktanın çevresi, eğimi ve belirginliği
  function anahtar(I) {
    K0.set(I); kucult(K0, K1); for (let s = 0; s < 2; s++) { const q = T[s], J = s ? K1 : K0, en = s ? g1 : G, boy = s ? h1 : H, o = s ? .5 : 1;
      for (let i = 0; i < n; i++) { const cx = N[i][0] * o - (s ? .25 : 0), cy = N[i][1] * o - (s ? .25 : 0); let xx = 0, xy = 0, yy = 0, or = 0, k = i * A, ok = 1; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++, k++) { const v = al(J, en, boy, cx + a, cy + b); if (v < 0) ok = 0; const x1 = al(J, en, boy, cx + a + 1, cy + b), x0 = al(J, en, boy, cx + a - 1, cy + b), y1 = al(J, en, boy, cx + a, cy + b + 1), y0 = al(J, en, boy, cx + a, cy + b - 1), gx = x1 < 0 || x0 < 0 ? 0 : (x1 - x0) / 2, gy = y1 < 0 || y0 < 0 ? 0 : (y1 - y0) / 2; q.p[k] = v; q.gx[k] = gx; q.gy[k] = gy; or += v; xx += gx * gx; xy += gx * gy; yy += gy * gy; }
        or /= A; for (let m = i * A; m < (i + 1) * A; m++) q.p[m] -= or; const tr = xx + yy, dt = xx * yy - xy * xy, kucuk = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - dt)); q.ok[i] = ok && kucuk > (s ? 26 : 34) ? 1 : 0; const d = dt || 1; q.h[i * 3] = yy / d; q.h[i * 3 + 1] = -xy / d; q.h[i * 3 + 2] = xx / d; } }
    ux.fill(0); uy.fill(0); yas = 0; sonLam = 0; sonTx = sonTy = 0; var_ = true;
  }
  function izle(I) { // her noktayı önce küçük, sonra tam görüntüde bul
    kucult(I, C1); let say = 0; for (let i = 0; i < n; i++) { iyi[i] = 0; if (!T[0].ok[i]) continue; let x = ux[i], y = uy[i], tamam = true, son = 9;
      for (let s = T[1].ok[i] ? 1 : 0; s >= 0 && tamam; s--) { const q = T[s], J = s ? C1 : I, en = s ? g1 : G, boy = s ? h1 : H, o = s ? .5 : 1, cx = N[i][0] * o - (s ? .25 : 0), cy = N[i][1] * o - (s ? .25 : 0); let a = x * o, b = y * o;
        for (let t = 0; t < (s ? 4 : 5); t++) { let or = 0, k = 0; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const p = al(J, en, boy, cx + a + u, cy + b + v); if (p < 0) { tamam = false; v = u = 9; break; } YM[k++] = p; or += p; } if (!tamam) break; or /= A; let bx = 0, by = 0, e = 0; for (k = 0; k < A; k++) { const f = YM[k] - or - q.p[i * A + k]; bx += f * q.gx[i * A + k]; by += f * q.gy[i * A + k]; e += f * f; } const dx = -(q.h[i * 3] * bx + q.h[i * 3 + 1] * by), dy = -(q.h[i * 3 + 1] * bx + q.h[i * 3 + 2] * by); if (Math.abs(dx) + Math.abs(dy) > 5) { tamam = false; break; } a += dx; b += dy; son = Math.sqrt(e / A); if (dx * dx + dy * dy < .0004) break; }
        x = a / o; y = b / o; }
      if (tamam && son < 13) { ux[i] = x; uy[i] = y; iyi[i] = 1; say++; } } return say;
  }
  const YM = new Float32Array(A);
  // kayma + büyüme + dönme: aykırı noktalar elenerek en küçük kareler
  function uydur() {
    let tx = 0, ty = 0, s = 0, r = 0, ic = 0; for (let i = 0; i < n; i++) w[i] = iyi[i]; for (let t = 0; t < 7; t++) { let W0 = 0, mx = 0, my = 0, mu = 0, mv = 0; for (let i = 0; i < n; i++) if (w[i]) { W0 += w[i]; mx += w[i] * N[i][0]; my += w[i] * N[i][1]; mu += w[i] * ux[i]; mv += w[i] * uy[i]; } if (W0 < 4) return null; mx /= W0; my /= W0; mu /= W0; mv /= W0; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) if (w[i]) { const X = N[i][0] - mx, Y = N[i][1] - my, U = ux[i] - mu, V = uy[i] - mv; a += w[i] * (X * U + Y * V); b += w[i] * (X * V - Y * U); c += w[i] * (X * X + Y * Y); } s = a / (c || 1); r = b / (c || 1); tx = mu - s * mx + r * my; ty = mv - s * my - r * mx;
      const c2 = [6, 2.5, 1.4, 1, .8, .7, .7][t] ** 2; ic = 0; for (let i = 0; i < n; i++) if (iyi[i]) { const X = N[i][0], Y = N[i][1], ex = ux[i] - (tx + s * X - r * Y), ey = uy[i] - (ty + s * Y + r * X), e = ex * ex + ey * ey; rs[i] = e; w[i] = 1 / (1 + e / c2); if (e < 1.6) ic++; } } return { tx: tx + s * G / 2 - r * H / 2, ty: ty + s * H / 2 + r * G / 2, s, r, ic };
  }
  /* yeni kare. dönüş: { dl: bu karede büyüme (ln), tx, ty: görüntü ortasının kayması (nokta), guven 0..1 } */
  const SN = { dl: 0, tx: 0, ty: 0, guven: 0 };
  function kare(I) {
    S.sayi++; SN.dl = SN.tx = SN.ty = 0; if (!var_) { anahtar(I); SN.guven = S.guven = 0; return SN; } yas++; const say = izle(I), f = say >= 12 ? uydur() : null; if (!f || f.ic < 10 || f.ic < say * .45) { anahtar(I); SN.guven = S.guven = 0; return SN; }
    const l = Math.log(1 + kis(f.s, -.5, .8)); SN.dl = l - sonLam; SN.tx = f.tx - sonTx; SN.ty = f.ty - sonTy; sonLam = l; sonTx = f.tx; sonTy = f.ty; SN.guven = S.guven = kis((f.ic - 8) / 26, 0, 1) * kis(f.ic / say * 1.3, 0, 1);
    const kay = Math.hypot(f.tx, f.ty), hareketli = kay > 1.2 || Math.abs(l) > .012; durgun = hareketli ? 0 : durgun + 1; if (kay > 6 || Math.abs(l) > .10 || say < 26 || yas > (hareketli ? 9 : 45)) anahtar(I); return SN;
  }
  return Object.assign(S, { G, H, kare, sifirla() { var_ = false; }, n });
})();

/* KAMERA - görüntü ekranda gösterilir, küçültülüp hareket ve kenar bulmaya verilir. Hiçbir kare kaydedilmez, gönderilmez. */
const Kamera = (() => {
  const K = { acik: false, hata: null, isik: .8, renk: [1, 1, 1], odakKat: 1, gri: new Float32Array(Akis.G * Akis.H), sayi: 0, zaman: 0 }, UZUN = 66 * Math.PI / 180; let v, akis, kucuk, kx;
  async function ac(video) {
    v = video; K.hata = null; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { K.hata = window.isSecureContext ? 'yok' : 'guvensiz'; return false; }
    try {
      akis = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
      v.srcObject = akis; v.muted = true; v.playsInline = true; await Promise.race([v.play().catch(() => { }), new Promise(r => setTimeout(r, 2500))]); akis.getVideoTracks()[0].addEventListener('ended', () => { K.acik = false; }); K.acik = true; dinle();
    } catch (e) { K.hata = { NotAllowedError: 'izin', SecurityError: 'izin', NotFoundError: 'yok', OverconstrainedError: 'yok', NotReadableError: 'mesgul', AbortError: 'mesgul' }[e.name] || 'yok'; K.acik = false; }
    return K.acik;
  }
  function kapat() { if (akis) akis.getTracks().forEach(t => t.stop()); akis = null; K.acik = false; if (v) v.srcObject = null; }
  async function uyandir() { if (!v || !akis) return; if (akis.getVideoTracks()[0].readyState === 'live') { v.play().catch(() => { }); K.acik = true; } else await ac(v); }
  const odak = () => (Math.max(v.videoWidth, v.videoHeight) / 2) / Math.tan(UZUN / 2) * K.odakKat;
  // ekranda görünen dikey açı (object-fit: cover)
  function gorusAcisi(g, y) { if (!K.acik || !v.videoWidth) return UZUN; const o = Math.max(g / v.videoWidth, y / v.videoHeight); return 2 * Math.atan(y / o / 2 / odak()); }
  // küçük görüntüdeki odak (nokta)
  const kirp = () => { const W = v.videoWidth, H = v.videoHeight, kw = Math.min(W, H * 9 / 16); return [kw, Math.min(H, kw * 16 / 9)]; };
  K.kucukOdak = () => v && v.videoWidth ? odak() * Akis.G / kirp()[0] : Akis.H / 2 / Math.tan(UZUN / 2);
  function oku() { // 81x144 gri görüntü + ortalama renk
    if (!K.acik || v.readyState < 2 || !v.videoWidth) return false; if (!kucuk) { kucuk = document.createElement('canvas'); kucuk.width = Akis.G; kucuk.height = Akis.H; kx = kucuk.getContext('2d', { willReadFrequently: true }); }
    const W = v.videoWidth, H = v.videoHeight, [kw, kh] = kirp(); kx.drawImage(v, (W - kw) / 2, (H - kh) / 2, kw, kh, 0, 0, Akis.G, Akis.H); const d = kx.getImageData(0, 0, Akis.G, Akis.H).data, g = K.gri; let r = 0, y = 0, b = 0;
    for (let i = 0, j = 0; i < g.length; i++, j += 4) { g[i] = .3 * d[j] + .59 * d[j + 1] + .11 * d[j + 2]; r += d[j]; y += d[j + 1]; b += d[j + 2]; } const n = g.length * 255; r /= n; y /= n; b /= n; const m = Math.max(.05, (r + y + b) / 3); K.isik = m; K.renk = [r / m, y / m, b / m]; K.sayi++; return true;
  }
  // her yeni kamera karesinde haber ver
  function dinle() { if (v.requestVideoFrameCallback) { const f = (z, m) => { if (!akis) return; if (oku() && K.yeniKare) K.yeniKare(performance.now(), m && m.captureTime); v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); K.kendi = true; } }
  let sonVT = -1; function yokla() { if (K.kendi || !K.acik || !v) return; if (v.currentTime !== sonVT) { sonVT = v.currentTime; if (oku() && K.yeniKare) K.yeniKare(performance.now()); } }
  return Object.defineProperty(Object.assign(K, { ac, kapat, uyandir, gorusAcisi, yokla }), 'video', { get: () => v });
})();

/* TAKIP - telefon nerede, nereye bakıyor? Görüntü ve hareket sensörü birlikte kullanılır (iPhone ve AR'ı olmayan Android).
   Dünya ekseni: x sağ, y yukarı, -z ileri, yer y=0. R = [sağ, yukarı, arka] (kameranın eksenleri). Android'in kendi AR takibi Alan'dadır. */
const Takip = (() => {
  const PI = Math.PI, GOZ = 1.38, D = { mod: 'fare', R: [1, 0, 0, 0, 1, 0, 0, 0, 1], p: [0, GOZ, 0], yaw: 0, yuruYon: 0, pitch: 0, egim: 0, fov: 1.15, hiz: 0, ileri: 0, adim: 0, sonAdim: -9, hareketsiz: 0, sapma: 0, donus: 0, sensor: false, ivme: false, hazir: false, gecikme: 85, derinlik: 3.6, kay: 0 }, kis = (v, a, b) => Math.max(a, Math.min(b, v)), sar = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let saat = 0;

  /* ---- yön sensörü: zamanlı geçmiş tutulur, görüntüyle aynı ana ait yön kullanılır ---- */
  const carp = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], K45 = Math.SQRT1_2, DUNYA = [-K45, 0, 0, K45], QG = []; let yaw0 = null;
  function yonOlayi(e) {
    if (e.alpha === null || e.beta === null || e.gamma === null) return; const r = PI / 360, x = e.beta * r, y = e.gamma * r, z = e.alpha * r, cx = Math.cos(x), cy = Math.cos(y), cz = Math.cos(z), sx = Math.sin(x), sy = Math.sin(y), sz = Math.sin(z), a = -((screen.orientation && screen.orientation.angle) || window.orientation || 0) * r;
    let q = carp(DUNYA, carp([sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz], [0, 0, Math.sin(a), Math.cos(a)])); const s = QG[QG.length - 1]; if (s && s.q[0] * q[0] + s.q[1] * q[1] + s.q[2] * q[2] + s.q[3] * q[3] < 0) q = q.map(v => -v);
    const t = Math.min(performance.now(), e.timeStamp > 1e3 ? e.timeStamp : performance.now()); if (s && t <= s.t) return; QG.push({ t, q }); if (QG.length > 260) QG.splice(0, 60); D.sensor = true;
  }
  // verilen andaki yön: iki örnek arası
  function yonAl(t) { let i = QG.length - 1; if (i < 0) return null; if (t >= QG[i].t) return QG[i].q; while (i > 0 && QG[i - 1].t > t) i--; if (!i) return QG[0].q; const a = QG[i - 1], b = QG[i], u = kis((t - a.t) / Math.max(.1, b.t - a.t), 0, 1); return a.q.map((v, k) => v + (b.q[k] - v) * u); }
  function yonYumusak(t) { const o = [0, 0, 0, 0]; let w = 0; for (const [k, g] of [[-34, .6], [-17, 1], [0, 1.4], [17, 1], [34, .6]]) { const q = yonAl(t + k); if (!q) return null; for (let i = 0; i < 4; i++) o[i] += q[i] * g; w += g; } const l = Math.hypot(...o) || 1; return o.map(v => v / l); }
  const yawQ = (q) => Math.atan2(-2 * (q[0] * q[2] + q[1] * q[3]), 1 - 2 * (q[0] * q[0] + q[1] * q[1]));
  function matris(q, R) { const [x, y, z, w] = q; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y + z * w); R[2] = 2 * (x * z - y * w); R[3] = 2 * (x * y - z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z + x * w); R[6] = 2 * (x * z + y * w); R[7] = 2 * (y * z - x * w); R[8] = 1 - 2 * (x * x + y * y); }

  /* ---- adım: ivmenin büyüklüğü, yerçekimi çıkarılıp yumuşatılır; tepe-çukur aranır ---- */
  const A = { dc: 9.81, y1: 0, y2: 0, tepe: -9, cukur: 9, yukselen: true, sonT: -9, onceki: -9, ara: .55, var_: .3, ort: 9.81 };
  function ivmeOlayi(e) {
    const g = e.accelerationIncludingGravity; if (!g || g.x === null) return; const t = (e.timeStamp || performance.now()) / 1000, dt = kis(t - (A.t || t - .016), .004, .1); A.t = t; D.ivme = true; const r = e.rotationRate; if (r && r.alpha !== null) { const v = Math.hypot(r.alpha, r.beta, r.gamma); D.donus += (v - D.donus) * Math.min(1, dt * 9); }
    const m = Math.hypot(g.x, g.y, g.z); A.dc += (m - A.dc) * dt / (.9 + dt); const a = dt / (dt + 1 / (2 * PI * 4.2)); A.y1 += (m - A.dc - A.y1) * a; A.y2 += (A.y1 - A.y2) * a; const x = A.y2; A.ort += (m - A.ort) * Math.min(1, dt * 3.2); A.var_ += ((m - A.ort) ** 2 - A.var_) * Math.min(1, dt * 3.2); D.sapma = Math.sqrt(A.var_); const esik = .62;
    if (A.yukselen) { if (x > A.tepe) A.tepe = x; else if (A.tepe - x > esik * .45) { A.yukselen = false; if (A.tepe - A.cukur > esik && D.donus < 230) tepe(t); A.cukur = x; } } else { if (x < A.cukur) A.cukur = x; else if (x - A.cukur > esik * .45) { A.yukselen = true; A.tepe = x; } }
    const sakin = D.sapma < .5 && D.donus < 45; D.hareketsiz = sakin ? D.hareketsiz + dt : Math.max(0, D.hareketsiz - dt * 6);
  }
  function tepe(t) { const f = t - A.sonT; if (f < .27) return; A.onceki = A.sonT; A.sonT = t; if (f < 1.25) { A.ara += (kis(f, .35, .9) - A.ara) * .4; A.dizi = (A.dizi || 0) + 1; bas(f); } else A.dizi = 0; }
  let lamAdim = 0; function bas() { D.adim++; D.sonAdim = saat; // adım boyundan sahnenin ortalama uzaklığını öğren
    const l = Math.abs(lamAdim); if (A.dizi >= 2 && l > .02 && gvn > .5 && D.mod === 'kamera') D.derinlik += (kis(.64 / l, 1.4, 9) - D.derinlik) * .18; lamAdim = 0; if (D.basildi) D.basildi(); }

  /* ---- görüntüden hareket ---- */
  let lam = 0, gvn = 0, isaret = 1, sonKare = 0; const CIFT = [];
  Kamera.yeniKare = (z, cekim) => {
    if (D.mod !== 'kamera') return; const r = Akis.kare(Kamera.gri), dt = kis((z - (sonKare || z - 33)) / 1000, .008, .25); sonKare = z; const g = r.guven; gvn += (g - gvn) * .25; const hz = g > .25 && D.donus < 140 ? r.dl / dt : 0; lam += (kis(hz, -1.2, 1.2) - lam) * Math.min(1, dt * (g > .25 ? 7.5 : 3)); lamAdim += g > .25 ? r.dl : 0; if (lam < -.055) isaret = -1; else if (lam > .02 || gvn < .2) isaret = 1;
    if (cekim && z - cekim > 5 && z - cekim < 320) D.gecikme += (z - cekim + 12 - D.gecikme) * .05; if (g > .5 && Math.abs(r.tx) > .05) { CIFT.push({ t: z, o: z - dt * 1000, tx: r.tx }); if (CIFT.length > 110) CIFT.shift(); } if (++D.kareN % 36 === 0) ayarla(!cekim);
  }; D.kareN = 0;
  /* dönerken görüntünün kayması ile sensörün dönüşünü karşılaştır: kameranın gecikmesi ve gerçek görüş açısı buradan çıkar */
  function ayarla(gecikmeDe) {
    const z = performance.now(), L = CIFT.filter(c => z - c.t < 3600); if (L.length < 24 || !QG.length) return; const cp = Math.cos(D.pitch); let e = null; for (let g = gecikmeDe ? 10 : D.gecikme; g <= (gecikmeDe ? 210 : D.gecikme); g += 10) { let xy = 0, xx = 0, yy = 0; for (const c of L) { const a = yonAl(c.t - g), b = yonAl(c.o - g); if (!a || !b) continue; const d = -sar(yawQ(a) - yawQ(b)) * cp; xy += d * c.tx; xx += d * d; yy += c.tx * c.tx; } if (xx < .012) continue; const f = xy / xx, k = xy / Math.sqrt(xx * yy || 1); if (!e || k > e.k) e = { k, f, g }; }
    if (!e || e.k < .93) return; if (gecikmeDe) D.gecikme += (e.g - D.gecikme) * .3; const o = Kamera.kucukOdak() / Kamera.odakKat; Kamera.odakKat += (kis(e.f / o, .78, 1.35) - Kamera.odakKat) * .22; D.uyum = +e.k.toFixed(3);
  }

  /* ---- sensör yoksa: sürükleyerek bak, tuşlarla yürü ---- */
  let sy = 0, sp = -.06, tus = 0, don = 0; function surukle(a, b) { if (D.sensor) return; sy += a; sp = kis(sp - b, -1.2, 1.1); } function yuru(v) { tus = v; } function dondur(v) { don = v; }

  /* ---- ortak ---- */
  // ekipte ortak eksene geçince bakış yönü d kadar kayar
  function cevirY(d) { if (!d) return; const R = D.R, c = Math.cos(d), s = Math.sin(d); for (const i of [0, 3, 6]) { const x = R[i], z = R[i + 2]; R[i] = x * c - z * s; R[i + 2] = x * s + z * c; } }
  function eksenler() { const R = D.R; D.yaw = Math.atan2(-R[6], R[8]); D.pitch = Math.asin(kis(-R[7], -1, 1)); D.egim = Math.atan2(R[1], R[4]); const uk = D.pitch < 0 ? 1 : -1, k = Math.abs(D.pitch) > .9 ? 1 : 0; D.yuruYon = k ? Math.atan2(-R[6] + R[3] * uk, R[8] - R[5] * uk) : D.yaw; }
  function guncelle(dt) {
    saat += dt; let v = 0;
    if (D.sensor && QG.length) {
      Kamera.yokla(); const q = yonYumusak(performance.now() - (Kamera.acik ? D.gecikme : 0)); if (q) { matris(q, D.R); cevirY(D.kay); } eksenler(); const adimda = saat - D.sonAdim < A.ara * 1.45 && A.dizi >= 1, sakin = D.hareketsiz > .35;
      const vg = lam * D.derinlik, va = kis(.64 / A.ara, .5, 1.6); if (adimda && gvn < .55) v = va * isaret; else if (adimda && Math.abs(lam) > .024) v = Math.sign(lam) * kis(Math.abs(vg) * .8 + va * .2, va * .35, va * 1.6); else if (gvn > .35 && Math.abs(lam) > (sakin ? .040 : .014)) v = kis(vg, -.6, .6);
    } else { sy += don * dt * 1.5; const c = Math.cos(sy), s = Math.sin(sy), cp = Math.cos(sp), t = Math.sin(sp), R = D.R; R[0] = c; R[1] = 0; R[2] = s; R[3] = -s * t; R[4] = cp; R[5] = c * t; R[6] = -s * cp; R[7] = -t; R[8] = c * cp; cevirY(D.kay); eksenler(); }
    if (tus) { v = tus * 1.15; const a = Math.floor(saat / .55); if (a !== D._a) { D._a = a; D.adim++; D.sonAdim = saat; if (D.basildi) D.basildi(); } }
    D.ileri += (v - D.ileri) * Math.min(1, dt * 7); if (Math.abs(D.ileri) < .015 && !v) D.ileri = 0; D.hiz = Math.abs(D.ileri); if (D.mod === 'fare' || !D.ivme) D.hareketsiz = D.hiz < .05 ? D.hareketsiz + dt : 0; D.p[0] += Math.sin(D.yuruYon) * D.ileri * dt; D.p[2] -= Math.cos(D.yuruYon) * D.ileri * dt; D.p[1] = GOZ;
  }

  async function izin() { // iPhone'da mutlaka dokunma anında çağrılmalı
    const ist = []; for (const T of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) if (T && typeof T.requestPermission === 'function') ist.push(T.requestPermission().catch(() => 'denied')); const s = await Promise.all(ist); dinle(); return s.every(v => v === 'granted');
  }
  let dinliyor = false; function dinle() { if (dinliyor) return; dinliyor = true; window.addEventListener('deviceorientation', yonOlayi); window.addEventListener('devicemotion', ivmeOlayi); }

  function sifirla() { D.p[0] = 0; D.p[2] = 0; D.p[1] = GOZ; D.ileri = 0; D.adim = 0; sy = 0; sp = -.06; lam = 0; Akis.sifirla(); }
  return Object.defineProperties(Object.assign(D, { izin, dinle, guncelle, surukle, yuru, dondur, sifirla, cevirY, GOZ }), { saat: { get: () => saat }, lam: { get: () => lam }, gvn: { get: () => gvn }, isaret: { get: () => isaret }, adimda: { get: () => saat - D.sonAdim < A.ara * 1.45 } });
})();
