'use strict';
/* MUZIK - sound klasöründe parça varsa onları sırayla çalar; klasör boşsa buradaki operasyon müziği çalar.
   Hazır müzik gerilimi izler: sessiz ilerleyişte yalnız derin bir uğultu ve saat tıkırtısı, çatışmada davul, yaylı ve bakır. */
const Muzik = (() => {
  const S = { liste: [], sira: -1, calan: '', kaynak: 'hazir', durum: 'aranıyor', gerilim: 0 }; let ses = null, bag = null, istendi = false, isci = 0;

  /* ---- sound klasöründeki parçaları bul ---- */
  const UZANTI = /\.(mp3|ogg|wav|m4a|aac|opus)$/i, AD = 'golge-timi.muzik', sirala = (L) => [...new Set(L)].filter(a => UZANTI.test(a)).sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
  async function bul() {
    const web = /^https?:$/.test(location.protocol); let L = null;
    if (web) {
      try { const y = await fetch('sound/liste.json', { cache: 'no-cache' }); if (y.ok) { const j = await y.json(); if (Array.isArray(j) && j.length) L = sirala(j.map(String)); } } catch (e) { /* liste yoksa sorun değil */ }
      // GitHub Pages: klasörün içini GitHub'a sor, dosya adı ne olursa olsun bulunsun
      const gh = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname); if (!L && gh) { const depo = location.pathname.split('/').filter(Boolean)[0] || gh[1] + '.github.io'; let o = null; try { o = JSON.parse(localStorage.getItem(AD) || 'null'); } catch (e) { /* kayıt yok */ } if (o && Date.now() - o.t < 6e5) L = o.L; else try { const y = await fetch(`https://api.github.com/repos/${gh[1]}/${depo}/contents/sound`, { headers: { accept: 'application/vnd.github+json' } }); if (y.ok) { const j = await y.json(); L = sirala(j.filter(a => a.type === 'file').map(a => a.name)); try { localStorage.setItem(AD, JSON.stringify({ t: Date.now(), L })); } catch (e) { /* kayıt tutulmaz */ } } else if (o) L = o.L; } catch (e) { if (o) L = o.L; } }
      // klasör listesi veren sunucular (bilgisayarda deneme)
      if (!L || !L.length) try { const y = await fetch('sound/', { cache: 'no-cache' }); if (y.ok && /html/.test(y.headers.get('content-type') || '')) { const m = await y.text(); L = sirala([...m.matchAll(/href="([^"?#]+)"/gi)].map(a => decodeURIComponent(a[1].split('/').pop()))); } } catch (e) { /* liste yok */ }
    }
    // son çare: 1.mp3, 2.mp3, 3.mp3 ... (oyun çift tıklanarak açıldığında da çalışır)
    if (!L || !L.length) { L = []; for (let i = 1; i <= 60; i++) { const ad = i + '.mp3'; const var_ = await new Promise(r => { if (web) { fetch('sound/' + ad, { method: 'HEAD' }).then(y => r(y.ok), () => r(false)); return; } const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => r(true); a.onerror = () => r(false); setTimeout(() => r(false), 3000); a.src = 'sound/' + ad; }); if (!var_) break; L.push(ad); } }
    S.liste = L; S.durum = L.length ? `${L.length} parça bulundu` : 'Klasör boş, operasyon müziği çalıyor'; S.kaynak = L.length ? 'klasor' : 'hazir'; Olay.yay('muzik', S); if (istendi) cal();
  }
  function parca(n) { if (!S.liste.length) { S.kaynak = 'hazir'; S.calan = ''; hazirCal(); return; } S.sira = (n + S.liste.length) % S.liste.length; const ad = S.liste[S.sira]; if (!ses) { ses = new Audio(); ses.preload = 'auto'; ses.addEventListener('ended', () => parca(S.sira + 1)); ses.addEventListener('error', () => { if (!ses.src) return; const i = S.sira; S.liste.splice(i, 1); parca(i); }); } if (!bag && Ses.ac && /^https?:$/.test(location.protocol)) try { bag = Ses.ac.createMediaElementSource(ses); const g = Ses.ac.createGain(); g.gain.value = .8; bag.connect(g); g.connect(Ses.muzikHat); } catch (e) { bag = null; } ses.src = 'sound/' + encodeURIComponent(ad); S.calan = ad.replace(UZANTI, '').replace(/[_-]+/g, ' ').trim(); if (!bag) ses.volume = Kayit.a.muzikSes; if (Kayit.a.muzik) ses.play().catch(() => { }); Olay.yay('muzik', S); }
  function cal() { istendi = true; if (!Ses.ac) return; if (S.kaynak === 'klasor' && S.liste.length) { dur_(); if (S.sira < 0) parca(0); else if (Kayit.a.muzik) ses.play().catch(() => { }); } else hazirCal(); }
  const ileri = () => { if (S.kaynak === 'klasor') parca(S.sira + 1); };
  function ayar() { if (ses) { if (!Kayit.a.muzik) ses.pause(); else if (istendi && S.kaynak === 'klasor') ses.play().catch(() => { }); if (!bag) ses.volume = Kayit.a.muzikSes; } }
  function uyut() { if (ses) ses.pause(); } function kaldir() { if (ses && istendi && Kayit.a.muzik && S.kaynak === 'klasor') ses.play().catch(() => { }); }

  /* ---- hazır operasyon müziği ---- */
  const BPM = 104, AD16 = 60 / BPM / 4, N = (n) => 440 * 2 ** ((n - 69) / 12); // sekiz ölçülük döngü, re minör
  const AKOR = [[38, [50, 53, 57]], [38, [50, 53, 57]], [34, [50, 53, 58]], [36, [48, 52, 55]], [38, [50, 53, 57]], [41, [48, 53, 57]], [43, [50, 55, 58]], [45, [49, 52, 57]]], DIZI = [0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 0];
  let K = null, t16 = 0, i16 = 0;
  const KAT = { ugultu: [0, 0, .95], tik: [.08, .22, .5], nabiz: [.22, .45, .62], davul: [.38, .62, .95], yay: [.45, .72, .42], bando: [.66, .88, .5], ezgi: [0, 0, .5] };
  function kurHat() { const ac = Ses.ac; K = {}; for (const a in KAT) { const g = ac.createGain(); g.gain.value = .0001; g.connect(Ses.muzikHat); K[a] = g; } const d = ac.createDelay(1); d.delayTime.value = AD16 * 3; const g = ac.createGain(), w = ac.createGain(); g.gain.value = .32; w.gain.value = .35; K.yay.connect(d); K.ezgi.connect(d); d.connect(g); g.connect(d); d.connect(w); w.connect(Ses.muzikHat); }
  function sesli(h, t, f, sure, guc, o = {}) { const ac = Ses.ac, g = ac.createGain(), s = ac.createBiquadFilter(); s.type = 'lowpass'; s.Q.value = o.q || 1; s.frequency.setValueAtTime(o.f0 || 400, t); s.frequency.linearRampToValueAtTime(o.f1 || 1200, t + (o.atak || .01) + sure * .25); s.frequency.exponentialRampToValueAtTime(o.f2 || o.f0 || 400, t + sure); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(guc, t + (o.atak || .01)); g.gain.setValueAtTime(guc, t + Math.max(o.atak || .01, sure * .6)); g.gain.linearRampToValueAtTime(.0001, t + sure); s.connect(g); g.connect(h); for (const d of o.dt || [0]) { const q = ac.createOscillator(); q.type = o.tip || 'sawtooth'; q.frequency.value = f; q.detune.value = d; q.connect(s); q.start(t); q.stop(t + sure + .02); } }
  function adim(t, i) {
    const o = Math.floor(i / 16) % 8, s = i % 16, [kok, ak] = AKOR[o], tur = Math.floor(i / 128), G = S.gerilim;
    if (s === 0) { sesli(K.ugultu, t, N(kok - 12), AD16 * 17, .30, { dt: [-7, 6], f0: 90, f1: 210, f2: 90, atak: .5 }); sesli(K.ugultu, t, N(kok), AD16 * 17, .12, { dt: [-9, 8], f0: 160, f1: 420, f2: 150, atak: .9 }); for (const n of ak) sesli(K.ugultu, t, N(n), AD16 * 17, .035, { dt: [-11, 10], f0: 240, f1: 760, f2: 260, atak: 1.1 }); }
    if (s % 2 === 0) Ses.his(K.tik, t, .018, 7200, 6000, 3, s % 4 === 0 ? .30 : .16, 'bandpass'); if (s === 6 || s === 14) Ses.ton(K.tik, t, 1900, 1750, .03, .12, 'square'); if (G > .5 && s % 2 === 1) Ses.his(K.tik, t, .012, 9000, 8000, 2, .09, 'highpass');
    { const v = [1, 0, .6, .7, 0, .8, .6, 0, 1, 0, .6, .7, .5, .8, 0, .6][s]; if (v) sesli(K.nabiz, t, N(kok + (s === 5 || s === 13 ? 12 : s === 10 ? 7 : 0)), AD16 * .92, .42 * v, { f0: 180, f1: 380 + G * 900, f2: 140, q: 5 }); }
    { const d = K.davul; if (s === 0 || s === 10 || (s === 7 && o % 2)) { Ses.ton(d, t, 128, 42, .26, .95); Ses.his(d, t, .03, 1800, 600, .7, .35, 'lowpass'); } if (s === 4 || s === 12) { Ses.his(d, t, .15, 1700, 900, .7, .55, 'bandpass'); Ses.ton(d, t, 210, 120, .09, .4, 'triangle'); } if ([3, 6, 11, 14].includes(s) && G > .6) Ses.ton(d, t, 180 - (s % 5) * 14, 76, .16, .42); if (o === 7 && s >= 8) Ses.ton(d, t, 96 + s * 9, 60, .13, .5 + (s - 8) * .05); if (i % 128 === 0) Ses.his(d, t, 1.5, 6500, 2400, .4, .22, 'highpass', .01); }
    { const n = ak[DIZI[s]] + 12 + (tur % 2 && s % 8 === 7 ? 12 : 0); sesli(K.yay, t, N(n), AD16 * .8, s % 4 === 0 ? .17 : .11, { dt: [-6, 7], f0: 700, f1: 2600, f2: 600, atak: .006 }); if (G > .8 && s % 2 === 0) sesli(K.yay, t, N(n + 12), AD16 * .7, .06, { dt: [-5, 5], f0: 900, f1: 3200, f2: 800, atak: .005 }); }
    if (s === 0 && o % 2 === 0) for (const n of [kok + 12, ...ak]) sesli(K.bando, t, N(n), AD16 * (o % 4 === 2 ? 5 : 12), .15, { dt: [-8, 0, 9], f0: 260, f1: 1700, f2: 420, atak: .05 }); if (o === 3 && (s === 8 || s === 11 || s === 14)) for (const n of ak) sesli(K.bando, t, N(n), AD16 * 1.8, .17, { dt: [-8, 8], f0: 500, f1: 2300, f2: 500, atak: .012 });
    if (tur % 2 === 0 || G < .3) { const m = { 0: [62, 10], 12: [69, 4], 16: [68, 12], 32: [65, 10], 44: [64, 4], 48: [60, 14], 64: [62, 10], 76: [65, 4], 80: [69, 14], 96: [70, 8], 104: [69, 4], 108: [67, 4], 112: [64, 16] }[i % 128]; if (m) sesli(K.ezgi, t, N(m[0]), AD16 * m[1], .13, { tip: 'triangle', dt: [-4, 5], f0: 500, f1: 1500, f2: 500, atak: .12 }); }
  }
  function besle() { const ac = Ses.ac; if (!ac || ac.state !== 'running' || !K || S.kaynak !== 'hazir') return; const G = S.gerilim; for (const a in KAT) { const [x, y, g] = KAT[a]; K[a].gain.setTargetAtTime(a === 'ezgi' ? g * (1 - yum(.3, .6, G)) * .8 : a === 'ugultu' ? g * (1 - .45 * G) : x === y ? g : g * yum(x, y, G), ac.currentTime, .6); } if (!Kayit.a.muzik) { t16 = ac.currentTime + .1; return; } if (t16 < ac.currentTime - .3) { const n = Math.ceil((ac.currentTime - t16) / AD16); i16 += n; t16 += n * AD16; } while (t16 < ac.currentTime + .28) { adim(t16, i16++); t16 += AD16; } }
  function hazirCal() { if (!Ses.ac || S.kaynak !== 'hazir') return; if (!K) { kurHat(); t16 = Ses.ac.currentTime + .1; i16 = 0; } if (!isci) isci = setInterval(besle, 90); }
  function dur_() { if (isci) { clearInterval(isci); isci = 0; } if (K) for (const a in K) K[a].gain.setTargetAtTime(.0001, Ses.ac.currentTime, .2); }
  return Object.assign(S, { bul, cal, ileri, ayar, uyut, kaldir });
})();
