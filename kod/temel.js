'use strict';
/* TEMEL - her bölümün kullandığı küçük araçlar.
   Dünya ekseni: x sağ, y yukarı, -z ileri. Uzunluklar metre, açılar radyan. */
const T3 = window.THREE, PI = Math.PI, TAU = PI * 2;
const kis = (v, a, b) => v < a ? a : v > b ? b : v;
const kar = (a, b, t) => a + (b - a) * t;
const yum = (a, b, v) => { const u = kis((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const sar = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a, b) => a + Math.random() * (b - a);
const rast = (L) => L[Math.floor(Math.random() * L.length)];
const sans = (p) => Math.random() < p;
const ussel = (hiz, dt) => 1 - Math.exp(-hiz * dt);
const $ = (i) => document.getElementById(i);
const ogeYap = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi !== undefined) e.textContent = yazi; return e; };
const karistir = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// aynı tohum her telefonda aynı diziyi verir: ekipte sandıkların yeri böyle ortak olur
const tohumlu = (t) => { let a = (t >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const renkV = (h) => { const c = new T3.Color(h); return [c.r, c.g, c.b]; };
const V = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z);

/* OLAY - bölümler birbirini buradan duyar: Olay.dinle('ates', f), Olay.yay('ates', bilgi) */
const Olay = (() => {
  const L = new Map();
  return {
    dinle(ad, f) { if (!L.has(ad)) L.set(ad, []); L.get(ad).push(f); },
    yay(ad, b) { const d = L.get(ad); if (d) for (const f of d) f(b); },
  };
})();

/* KAYIT - ilerleme ve ayarlar bu cihazda saklanır */
const Kayit = (() => {
  const AD = 'golge-timi.v1';
  const bos = () => ({
    bicim: 1, puan: 0, para: 800, ad: Math.floor(Math.random() * 100), kaplama: 'fabrika', madalya: {}, oldurme: 0, kafa: 0, operasyon: 0, sonHarita: 0, kodlar: 0,
    ayar: { muzik: true, muzikSes: .6, efekt: true, efektSes: .9, telsiz: true, telsizSes: .9, titresim: true, fare: 1, dokunma: 1, kalite: 'oto', dusman: 'insan', zorluk: 1, ortme: true, sarsinti: true, alan: 'orta' },
  });
  let v = bos();
  function oku() { try { const o = JSON.parse(localStorage.getItem(AD) || 'null'); if (o && o.bicim === 1) { const b = bos(); v = { ...b, ...o, ayar: { ...b.ayar, ...(o.ayar || {}) } }; } } catch (e) { /* kayıt okunamazsa baştan başlanır */ } return v; }
  function yaz() { try { localStorage.setItem(AD, JSON.stringify(v)); } catch (e) { /* gizli pencerede kayıt tutulmaz */ } }
  function sil() { const a = v.ayar; v = bos(); v.ayar = a; yaz(); }
  return { oku, yaz, sil, get v() { return v; }, get a() { return v.ayar; } };
})();
