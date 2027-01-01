'use strict';
/* CANLI - oyuncuları birbirine bağlar: Firebase Realtime Database (REST ve canlı akış) + adsız giriş. Hazır kütüphane yoktur.
   Yalnız ekip kuran ya da katılan bağlanır. Oyundan çıkınca kayıt silinir. Kıkırgiller'in veritabanı kuralları olduğu gibi yeter. */
const Canli = (() => {
  const A = window.GOLGE_AYAR || {}, DEPO = 'golge-timi.canli', GIRIS = 'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=', YENILE = 'https://securetoken.googleapis.com/v1/token?key=', TAZE = 9000;
  const C = { acik: false, durum: 'kapali', hata: '', uid: null, oda: '', satirGeldi: null, ortakGeldi: null, kisiGitti: null }; let tok = null, es = null, sira = 0, zaman = 0, ortakNo = 0, ortakZ = 0, ortakYaz = false, agac = {}, kisi = new Map(), sapma = 0, enRtt = 1e9, son = null, sonZ = -1e9, yaziyor = false, yk = 0, dene = 0, sonSes = 0, supurge = 0, sekT = -1e9;
  const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  function ayar() { const f = A.firebase || {}, u = /^https:\/\/[a-z0-9.-]+\.(?:firebaseio\.com|firebasedatabase\.app)/i.exec(f.databaseURL || ''); return f.apiKey && u ? { apiKey: f.apiKey, databaseURL: u[0].toLowerCase() } : null; }
  const web = () => /^https?:$/.test(location.protocol);
  const kok = (o = C.oda, f = ayar()) => `${f.databaseURL}/oda/${o}`;

  async function istek(u, o = {}, sn = 12) {
    const k = new AbortController(), z = setTimeout(() => k.abort(), sn * 1000); let y, m; try { y = await fetch(u, { cache: 'no-store', ...o, signal: k.signal }); m = await y.text(); } catch (e) { throw { kod: 'AG', http: 0 }; } finally { clearTimeout(z); }
    let j = null; try { j = m ? JSON.parse(m) : null; } catch (e) { } if (!y.ok) { const e = j && j.error; throw { http: y.status, kod: String(typeof e === 'string' ? e : (e && e.message) || 'HTTP ' + y.status) }; } return j;
  }
  /* adsız giriş: aynı cihaz hep aynı numarayı kullanır. Oyun aynı tarayıcıda ikinci bir sekmede de açıksa o sekme ayrı oyuncu sayılır */
  const SEKME = Math.random().toString(36).slice(2), ikinci = () => { try { const s = JSON.parse(localStorage.getItem(DEPO + '.sekme') || 'null'); return !!s && s.id !== SEKME && Date.now() - s.t < 5000; } catch (e) { return false; } };
  async function jeton(yeniden, f = ayar()) {
    if (!yeniden && tok && tok.k === f.apiKey && tok.bit > Date.now() + 120000) return tok; let d = null; try { d = ikinci() ? null : JSON.parse(localStorage.getItem(DEPO) || 'null'); } catch (e) { }
    const kur = (id, sn, uid, rt) => { tok = { k: f.apiKey, id, uid, bit: Date.now() + sn * 1000 }; try { if (!ikinci()) localStorage.setItem(DEPO, JSON.stringify({ k: f.apiKey, rt })); } catch (e) { /* gizli pencere */ } return tok; };
    if (d && d.k === f.apiKey && d.rt) try { const r = await istek(YENILE + f.apiKey, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(d.rt) }); return kur(r.id_token, +r.expires_in || 3600, r.user_id, r.refresh_token); } catch (e) { if (!/TOKEN|USER_|GRANT|MISMATCH/.test(e.kod || '')) throw e; }
    const r = await istek(GIRIS + f.apiKey, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' }); return kur(r.idToken, +r.expiresIn || 3600, r.localId, r.refreshToken);
  }
  // hatayı anlaşılır türe çevir
  function tur(e) { const k = (e && e.kod) || '', h = e && e.http; if (k === 'AG') return 'ag'; if (/API.?KEY|API key/i.test(k)) return 'anahtar'; if (/ADMIN_ONLY|OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND/.test(k)) return 'adsiz'; if (/TOO_MANY|QUOTA/.test(k)) return 'cok'; if (h === 401 || h === 403 || /denied/i.test(k)) return 'kural'; if (h === 404) return 'adres'; if (h === 402 || h === 429) return 'kota'; return 'baska'; }

  function durum(d, h = '') { if (C.durum === d && C.hata === h) return; C.durum = d; C.hata = h; if (C.degisti) C.degisti(d, h); }
  function basla(o) { if (C.acik || !ayar() || !web()) return; C.oda = o; C.acik = true; dene = 0; son = null; sonZ = -1e9; ortakZ = 0; baglan(++sira); }
  async function baglan(n) {
    clearTimeout(zaman); if (!C.acik || n !== sira) return; durum(C.durum === 'acik' ? 'acik' : 'baglaniyor');
    try { const t = await jeton(); if (n !== sira) return; C.uid = t.uid; while (!son && C.acik && n === sira) await bekle(120); if (n !== sira) return; await yazBen(son.s); if (n !== sira) return; akisAc(n); } catch (e) { sorun(e, n); }
  }
  function sorun(e, n) { if (n !== sira || !C.acik) return; const h = tur(e); akisKapat(); durum(h === 'ag' ? 'kopuk' : 'hata', h); if (/expired/i.test(e.kod || '')) tok = null; const s = h === 'ag' || h === 'baska' ? Math.min(30, 2 * 2 ** dene++) : h === 'cok' ? 75 : 60; clearTimeout(zaman); zaman = setTimeout(() => baglan(n), s * 1000 * (.8 + Math.random() * .4)); }
  function akisKapat() { if (es) { es.close(); es = null; } }
  function akisAc(n) {
    akisKapat(); if (!window.EventSource) { yokla(n); return; } const e = es = new EventSource(`${kok()}.json?auth=${tok.id}`); sonSes = performance.now();
    for (const t of ['put', 'patch']) e.addEventListener(t, m => { if (e !== es) return; sonSes = performance.now(); dene = 0; durum('acik'); try { const d = JSON.parse(m.data); if (d) uygula(d.path, d.data, t === 'patch'); } catch (h) { } });
    e.addEventListener('keep-alive', () => { sonSes = performance.now(); }); e.addEventListener('cancel', () => { if (e === es) { akisKapat(); yokla(n); } });
    e.addEventListener('auth_revoked', () => { if (e !== es) return; akisKapat(); jeton(true).then(() => { if (n === sira) akisAc(n); }, h => sorun(h, n)); });
    e.onerror = () => { if (e !== es) return; if (e.readyState === 2) { akisKapat(); yokla(n); } else if (C.durum === 'acik') durum('kopuk'); };
  }
  // canlı akış açılamazsa saniyede bir sor
  async function yokla(n) {
    clearTimeout(zaman); if (n !== sira || !C.acik || es) return; try { await jeton(); const v = await istek(`${kok()}.json?auth=${tok.id}`); if (n !== sira || es) return; uygula('/', v, false); durum('acik', 'yoklama'); dene = 0; if (++yk % 9 === 0) { akisAc(n); return; } } catch (e) { sorun(e, n); return; }
    zaman = setTimeout(() => yokla(n), 900);
  }

  /* gelen değişiklikleri yerel ağaca işle */
  function uygula(yol, v, yama) {
    if (yama) { for (const k in v || {}) uygula(`${yol}/${k}`, v[k], false); return; } const p = yol.split('/').filter(Boolean);
    if (!p.length) { agac = v && typeof v === 'object' ? v : {}; const g = new Set(kisi.keys()); for (const k in agac.o || {}) { kisiIsle(k, true); g.delete(k); } for (const k of g) sil(k); if (agac.c && C.ortakGeldi) C.ortakGeldi(agac.c, true); return; }
    let a = agac; for (const k of p.slice(0, -1)) a = a[k] && typeof a[k] === 'object' ? a[k] : (a[k] = {}); const s = p[p.length - 1]; if (v === null || v === undefined) delete a[s]; else a[s] = v;
    if (p[0] === 'o') { if (p.length === 1) { for (const k of new Set([...kisi.keys(), ...Object.keys(agac.o || {})])) kisiIsle(k, true); } else kisiIsle(p[1], false); } else if (p[0] === 'c' && agac.c && agac.c.h && C.ortakGeldi) C.ortakGeldi(agac.c, false);
  }
  const sil = (k) => { if (kisi.delete(k) && C.kisiGitti) C.kisiGitti(k); };
  function kisiIsle(k, toplu) {
    const r = (agac.o || {})[k]; if (!r || !r.s) { sil(k); return; } const z = performance.now();
    if (k === C.uid) { if (son && son.gz && r.s === son.gs && r.t) { const g = Date.now() - son.gz; if (g < enRtt || g < 400) { enRtt = Math.min(enRtt, g); sapma = r.t - (son.gz + g / 2); } son.gz = 0; } return; }
    let q = kisi.get(k); if (!q) kisi.set(k, q = { id: k }); q.t = r.t || 0; q.gor = toplu ? z - Math.max(0, simdi() - q.t) : z; q.s = r.s; if (z - q.gor < TAZE && C.satirGeldi) C.satirGeldi(k, r.s, toplu);
  }
  /* kendi satırım */
  async function yazBen(s) { if (!tok) return; yaziyor = true; sonZ = performance.now(); const z = Date.now(); try { await istek(`${kok()}/o/${C.uid}.json?auth=${tok.id}&print=silent`, { method: 'PUT', body: `{"s":"${s}","t":{".sv":"timestamp"}}` }, 6); if (son) { son.gs = s; son.gz = z; } } finally { yaziyor = false; } }
  const taze = (n) => (e) => { if (n !== sira) return; if (/expired/i.test(e.kod || '')) { tok = null; jeton(true).catch(h => sorun(h, n)); } else if (tur(e) === 'ag') durum('kopuk'); else sorun(e, n); };
  function gonder(s, ara) { // s: satır, ara: en az kaç ms arayla
    if (!son) { son = { s, on: '' }; return false; } son.s = s; if (!C.acik || !tok || yaziyor || C.durum !== 'acik') return false; const g = performance.now() - sonZ; if (g < ara || (s === son.on && g < 3500)) return false; son.on = s; if (tok.bit < Date.now() + 90000) jeton().catch(() => { }); yazBen(s).catch(taze(sira)); return true;
  }
  // kurucunun ortak bilgisi: raunt, süre ve botlar
  async function ortak(h, g, ara) { if (!C.acik || !tok || ortakYaz || C.durum !== 'acik' || performance.now() - ortakZ < ara) return; ortakYaz = true; ortakZ = performance.now(); ortakNo = Math.max(ortakNo + 1e-6, simdi() / 60000); const n = sira; try { await istek(`${kok()}/c.json?auth=${tok.id}&print=silent`, { method: 'PUT', body: `{"no":${ortakNo.toFixed(7)},"h":"${h}","g":${kis(g, 1, 30)},"t":{".sv":"timestamp"}}` }, 6); } catch (e) { if (tur(e) !== 'ag' && tur(e) !== 'kural') taze(n)(e); } finally { ortakYaz = false; } }
  function kare() { // arada bir: sessiz kalan akışı yenile, unutulmuş eski satırları sil
    if (!C.acik) return; const z = performance.now(); if (z - sekT > 1500) { sekT = z; try { if (!ikinci()) localStorage.setItem(DEPO + '.sekme', JSON.stringify({ id: SEKME, t: Date.now() })); } catch (e) { /* gizli pencere */ } } if (es && z - sonSes > 80000) { sonSes = z; akisAc(sira); } if (z - supurge > 30000 && C.durum === 'acik' && tok) { supurge = z; for (const [k, q] of kisi) if (z - q.gor > 160000) { sil(k); istek(`${kok()}/o/${k}.json?auth=${tok.id}&print=silent`, { method: 'DELETE' }).catch(() => { }); } }
  }
  function kapat(hizli) { // çıkarken satırı sil
    if (!C.acik) return; const u = tok && C.uid && C.durum !== 'kapali' ? `${kok()}/o/${C.uid}.json?auth=${tok.id}&print=silent` : null; C.acik = false; sira++; clearTimeout(zaman); akisKapat(); kisi.clear(); agac = {}; son = null; durum('kapali');
    if (u) { if (hizli && navigator.sendBeacon) navigator.sendBeacon(u + '&x-http-method-override=DELETE'); istek(u, { method: 'DELETE', keepalive: true }).catch(() => { }); }
  }
  const simdi = () => Date.now() + sapma;
  // oda boş mu, kurucusu var mı? Bir kez okunur
  async function bak(o) { const t = await jeton(), v = await istek(`${kok(o)}.json?auth=${t.id}`), z = simdi(); let n = 0; for (const k in (v && v.o) || {}) if (z - v.o[k].t < 15000 && k !== t.uid) n++; return { n, c: v && v.c && z - v.c.t < 15000 ? v.c : null }; }
  addEventListener('pagehide', () => { if (C.acik) kapat(true); }); addEventListener('online', () => { if (C.acik && C.durum === 'kopuk') { dene = 0; baglan(++sira); } });
  return Object.assign(C, { bak, hataTuru: tur, basla, kapat, gonder, ortak, kare, simdi, ayar, web, taze: (k) => { const q = kisi.get(k); return !!q && performance.now() - q.gor < TAZE; } });
})();

/* EKIP - aynı odadaki oyuncular. Düşmanları kurucunun cihazı yürütür ve ötekilere bildirir; her oyuncu kendi isabetini ve kendi canını hesaplar.
   Giden bilgi yalnız rakamdır: takma ad numarası, yer, yön, can, silah, isabet sayısı. Görüntü, ses ve serbest yazı gönderilmez.
   Kurucu düşerse en küçük numaralı oyuncu yerine geçer. */
const Ekip = (() => {
  const S = { acik: false, kurucu: false, oda: '', no: 0, hal: 'yok', hizali: true }, ARA = 1.35, BOT = 8; // hal: yok, lobi, oyun
  const kisi = new Map(), TIPK = ['er', 'hucum', 'nisanci', 'agir', 'komutan', 'golge'], ALANK = ['dar', 'orta', 'genis'], EKIBIM = { ad: 'Ekip', taraf: 'dost' }; let son = null, sonZ = 0, liste = [], sayfa = 'giris', kod = '', not = '', satirAra = 240, bekT = 0;
  const yuva = Array.from({ length: BOT }, () => ({ b: null, gen: 15, kod: -1, at: 0, ol: 0 })), isb = { say: 0, giden: 0, L: [] }, msj = { no: 0, say: 0 }, etk = { no: 0, say: 0 }, hz = { x: 0, z: 0, y: 0, el: 0, t: -1e9, cx: 0, cz: 0, cy: 0 }; let kalF = 0, kalT = 0;
  const k = (v, n) => { v = Math.round(v); const e = 10 ** n - 1; return String(!(v > 0) ? 0 : v > e ? e : v).padStart(n, '0'); }, der = (a) => ((Math.round(a * 180 / PI) % 360) + 360) % 360;

  /* ---- kendi satırım: 59 rakam ---- */
  function satir() {
    const o = Oyuncu, d = S.hal !== 'oyun' ? 0 : o.durum === 'yarali' ? 2 : 1; let i = ''; for (let n = 0; n < 5; n++) i += isb.L[n] || '000'; const kal = Oyun.etk && Oyun.etk.k === 'kaldir' && Oyun.etkH || performance.now() < kalF;
    return '1' + d + S.no + k(Kayit.v.ad, 2) + rutbeNo() + k((o.x + 50) * 100, 4) + k((o.z + 50) * 100, 4) + k(der(Sahne.yon), 3) + k((Sahne.egim + 1.5) * 33, 2) + ((o.com ? 1 : 0) + (o.ads > .5 ? 2 : 0) + (kal ? 4 : 0)) + k(Math.ceil(o.can * .99), 2) + Math.max(0, SIRA.indexOf(o.elde)) + k(o.atis % 100, 2) + k(isb.say, 2) + i + msj.no + msj.say + etk.no + etk.say + (S.hizali ? 1 : 0) + hz.el + k((hz.x + 50) * 100, 4) + k((hz.z + 50) * 100, 4) + k(der(hz.y), 3);
  }
  function oku(s) { s = String(s); if (s.length !== 59 || s[0] !== '1' || /\D/.test(s)) return null; const n = (a, b) => +s.slice(a, a + b), h = []; for (let i = 0; i < 5; i++) h.push([n(27 + i * 3, 1), n(28 + i * 3, 2) * 4]); return { durum: n(1, 1), no: n(2, 1), adNo: n(3, 2), rutbe: kis(n(5, 1), 0, RUTBE.length - 1), x: n(6, 4) / 100 - 50, z: n(10, 4) / 100 - 50, yon: n(14, 3) * PI / 180, egim: n(17, 2) / 33 - 1.5, bit: n(19, 1), can: n(20, 2) / .99, silah: n(22, 1), atis: n(23, 2), isb: n(25, 2), h, msj: n(42, 1), msjS: n(43, 1), etk: n(44, 1), etkS: n(45, 1), hiz: n(46, 1), el: n(47, 1), ox: n(48, 4) / 100 - 50, oz: n(52, 4) / 100 - 50, oy: n(56, 3) * PI / 180 }; }

  /* ---- ötekiler ---- */
  function satirGeldi(id, s, toplu) {
    const o = oku(s); if (!o) return; let q = kisi.get(id); const z = performance.now(); if (!q) kisi.set(id, q = { id, uzak: true, taraf: 'dost', x: o.x, y: 0, z: o.z, vx: 0, vz: 0, com: false, hal: '', durum: 'ayakta', genis: .27, asker: null, atK: 0, atT: 0, elT: -1e9, ses: { perde: rnd(.85, 1.15), hiz: 1.15, no: o.no }, hasarAl() { } }); const e = q.o; q.o = o; Object.assign(q, { no: o.no, ad: Telsiz.adi(o.adNo), rutbe: o.rutbe, can: o.can, com: !!(o.bit & 1), ayakta: o.durum === 1, yarali: o.durum === 2, durum: o.durum === 2 ? 'yarali' : 'ayakta', kaldirir: !!(o.bit & 4) });
    if (!e || e.durum !== o.durum) lobiCiz(); if (!e) { q.zt = z; numara(); return; } const g = Math.max(.05, (z - q.zt) / 1000); q.zt = z; if (Math.hypot(o.x - e.x, o.z - e.z) < 6) { q.vx = kis((o.x - e.x) / g, -6, 6); q.vz = kis((o.z - e.z) / g, -6, 6); } else { q.x = o.x; q.z = o.z; q.vx = q.vz = 0; } if (e.no !== o.no) numara();
    if (o.msjS !== e.msjS && o.msj) { const m = Telsiz.MESAJ[o.msj - 1]; if (m) { Ses.konus(m, q.ses, 1); Olay.yay('telsiz', { ad: q.ad, metin: m, dost: true, onem: 1 }); } } if (o.el !== e.el && o.hiz) { q.elT = z; eslesme(); } const at = (o.atis - e.atis + 100) % 100; if (at && at < 40) { q.atK = Math.min(8, q.atK + at); if (S.kurucu) Oyun.gurultu(o.x, o.z, 40, q); }
    if (S.kurucu && Oyun.durum === 'oyun') { let n = Math.min(5, (o.isb - e.isb + 100) % 100); while (n-- > 0) { const [y, m] = o.h[n], b = yuva[y] && yuva[y].b; if (b && b.canli && m) { const dx = b.x - o.x, dz = b.z - o.z, u = Math.hypot(dx, dz) || 1; b.hasarAl(m, q, m > 150 ? 'bas' : 'govde', V(dx / u, .05, dz / u)); } } if (o.etkS !== e.etkS) { if (o.etk === 1 && Oyun.gorev === 'bomba') { Oyun.hedef.cozen = q; Oyun.bombaCozuldu(); } if (o.etk === 2 && Oyun.gorev === 'rehine') { Oyun.rehineAl(); if (Oyun.rehineler[0]) Oyun.rehineler[0].pesinde = q; } } }
  }
  function kisiGitti(id) { const q = kisi.get(id); if (!q) return; if (q.asker) q.asker.birak(Sahne.s); kisi.delete(id); if (S.hal === 'oyun') Olay.yay('uyari', `${q.ad} ayrıldı`); lobiCiz(); }
  // herkes odada boş olan en küçük numarayı alır
  function numara() { if (S.kurucu) { S.no = 0; return; } const d = [...kisi.values()].filter(q => Canli.taze(q.id)); if (S.no && !d.some(q => q.no === S.no && q.id < (Canli.uid || ''))) return; for (let n = 1; n < 9; n++) if (!d.some(q => q.no === n)) { S.no = n; return; } }
  function tazele() { liste = S.hal === 'oyun' ? [...kisi.values()].filter(q => q.o && q.o.durum && q.o.hiz && Canli.taze(q.id)) : []; } const oyuncular = () => liste;

  /* ---- kurucunun yayını: raunt, süre, hedef ve en çok 8 bot, 155 rakam ---- */
  function ortakSatir() {
    const O = Oyun, oy = S.hal === 'oyun', d = !oy ? 0 : { hazirlik: 1, oyun: 2, bitti: O.kazanc && O.kazanc.kazandi ? 3 : 4, son: 5 }[O.durum] || 0, a = Arayuz.secim, yer = a.yer === 'depo' ? 0 : a.yer === 'liman' ? 1 : 2 + Math.max(0, ALANK.indexOf(Kayit.a.alan)), m = oy && O.haritaNo === 'alan' ? [Alan.merkez[0], Alan.merkez[1], Harita.yon] : [0, 0, 0], H = Harita, gx = (x) => oy ? (x - H.x0) / (H.x1 - H.x0) * 999 : 0, gz = (z) => oy ? (z - H.z0) / (H.z1 - H.z0) * 999 : 0, r = oy && O.rehineler[0];
    let s = '1' + (oy ? O.raunt : 0) + d + k(d === 1 ? O.hazirT : O.kalanSure || 0, 3) + k(oy ? O.kalan() : 0, 2) + k(oy && O.hedef && O.hedef.ilerle ? O.hedef.ilerle * 99 : 0, 2) + yer + Kayit.a.zorluk + k(S.tohum, 3) + S.no + Math.min(9, Math.max(0, O.kayip || 0)) + k((m[0] + 50) * 100, 4) + k((m[1] + 50) * 100, 4) + k(der(m[2]), 3) + (r ? k(gx(r.x), 3) + k(gz(r.z), 3) + (r.kurtuldu ? 2 : r.serbest ? 1 : 0) : '0000000');
    for (const u of yuva) { const b = u.b; if (!b) { s += '000000000000000'; continue; } const a = b.asker, h = b.h && b.h.gor ? b.h.h : null, hd = !h ? 0 : h === Oyuncu ? S.no + 1 : h.uzak ? h.no + 1 : 0; s += k(Math.max(1, gx(b.x)), 3) + k(Math.max(1, gz(b.z)), 3) + k((((a.bak / TAU) % 1 + 1) % 1) * 99, 2) + k(b.canli ? Math.max(1, b.can / b.canT * 99) : 0, 2) + ((b.com ? 1 : 0) + (a.nisanH ? 2 : 0) + (b.dolduruyor ? 4 : 0)) + k(u.kod, 2) + (b.atisNo || 0) % 10 + Math.min(9, hd); } return s;
  }
  function yuvala() { // botlara numara ver, düşenin numarasını biraz sonra boşalt
    const z = performance.now(), L = Oyun.botlar; for (const u of yuva) if (u.b && (!L.includes(u.b) || (!u.b.canli && (u.ol || (u.ol = z)) && z - u.ol > 1500))) { u.b.yuvada = 2; u.b = null; u.ol = 0; }
    for (const b of L) { if (b.yuvada || !b.canli || b.gecikme > 0) continue; const u = yuva.find(u => !u.b); if (!u) break; const t = TIPK.indexOf(b.tip), w = b.T.silah; let g; if (t === 5) g = b.no % 10; else { g = (u.gen + 1) % 16; for (let i = 0; i < 16 && w[g % w.length] !== b.silah; i++) g = (g + 1) % 16; } u.gen = g; u.kod = t * 16 + g; u.b = b; u.ol = 0; b.yuvada = 1; }
  }
  const bosYer = () => BOT - yuva.filter(u => u.b).length;

  /* ---- konuk: kurucudan gelen bilgiyi uygula ---- */
  function ortakGeldi(c, toplu) {
    const h = String(c.h || ''); if (h.length !== 155 || h[0] !== '1' || /\D/.test(h) || (toplu && Canli.simdi() - c.t > 12000)) return; const n = (a, b) => +h.slice(a, a + b), B = { raunt: n(1, 1), d: n(2, 1), sure: n(3, 3), kalan: n(6, 2), ilerle: n(8, 2) / 99, yer: n(10, 1), zor: kis(n(11, 1), 0, 2), tohum: n(12, 3), no: n(15, 1), kayip: n(16, 1), mx: n(17, 4) / 100 - 50, mz: n(21, 4) / 100 - 50, my: n(25, 3) * PI / 180, rx: n(28, 3), rz: n(31, 3), rf: n(34, 1), bot: [] };
    if (S.kurucu) { if (B.no < S.no) kurucuBirak(); else return; } for (let i = 0; i < BOT; i++) { const a = 35 + i * 15; B.bot.push({ x: n(a, 3), z: n(a + 3, 3), yon: n(a + 6, 2) / 99 * TAU, can: n(a + 8, 2) / 99, dur: n(a + 10, 1), kod: n(a + 11, 2), at: n(a + 13, 1), hd: n(a + 14, 1) }); } const e = son; son = B; sonZ = performance.now(); if (S.hal === 'lobi') { if (!e || e.yer !== B.yer || e.zor !== B.zor || !!e.d !== !!B.d) lobiCiz(); if (B.d && B.d < 5 && B.yer < 2) katil(); return; } if (S.hal === 'oyun') uygula(B);
  }
  const yerAdi = (y) => y === 0 ? 'depo' : y === 1 ? 'liman' : 'alan';
  async function katil() { // konuk oyuna girer
    if (S.hal !== 'lobi' || !son || !son.d) return; S.hal = 'oyun'; const B = son; S.tohum = B.tohum; S.hizali = B.yer < 2; if (B.yer > 1) { S.alanEski = S.alanEski || Kayit.a.alan; Kayit.a.alan = ALANK[B.yer - 2] || 'orta'; } sifirla(); await Ana.basla({ yer: yerAdi(B.yer), zorluk: B.zor, tohum: B.tohum, kurucu: false, ekip: true }); if (Oyun.durum === 'menu') { S.hal = 'lobi'; return; } if (B.yer > 1) hizalaAc(); if (son) uygula(son);
  }
  function uygula(B) {
    const O = Oyun; if (B.d === 0) { if (O.durum !== 'menu') lobiye(); return; } if (O.durum === 'menu') return; if (B.tohum !== S.tohum || B.zor !== O.zorNo) { S.hal = 'lobi'; O.cik(); katil(); return; } if (B.d === 5) { if (O.durum !== 'son') O.operasyonBit(); return; }
    if (B.raunt !== O.raunt || (B.d === 1 && O.durum !== 'hazirlik') || (B.d === 2 && O.durum === 'bitti')) { botlariBirak(); O.raundKur(B.raunt, B.kayip); } if (B.d === 2 && O.durum === 'hazirlik') O.raundBasla(); if ((B.d === 3 || B.d === 4) && O.durum === 'oyun') O.raundBit(B.d === 3, neden(B.d === 3)); if (B.d === 1 && Math.abs(O.hazirT - B.sure) > 1.3) O.hazirT = B.sure; if (B.d === 2 && Math.abs((O.kalanSure || 0) - B.sure) > 1.3) O.kalanSure = B.sure; O.uzakKalan = B.kalan;
    if (O.hedef && O.hedef.tur === 'bomba' && !O.hedef.bitti && !(O.etk && O.etkH)) O.hedef.ilerle = Math.max(O.hedef.ilerle * .98, B.ilerle); const H = Harita, ax = (v) => H.x0 + v / 999 * (H.x1 - H.x0), az = (v) => H.z0 + v / 999 * (H.z1 - H.z0), r = O.rehineler[0]; if (r && B.raunt === O.raunt) { r.ag = [ax(B.rx), az(B.rz)]; if (B.rf && !r.serbest) O.rehineAl(); if (B.rf === 2) r.kurtuldu = true; }
    if (B.d > 2) { B.bot.forEach((q, i) => { const u = yuva[i]; if (u.b && u.b.canli && !q.can) botDus(u); }); return; }
    B.bot.forEach((q, i) => { const u = yuva[i]; if (!q.x && !q.z) { if (u.b && u.b.canli) botDus(u); return; } if (!u.b || u.kod !== q.kod) { if (u.b && u.b.canli) botDus(u); if (!q.can) { u.b = null; u.kod = q.kod; return; } const t = Math.floor(q.kod / 16), g = q.kod % 16, tip = TIPK[t] || 'er', w = TIP[tip].silah; u.kod = q.kod; u.at = q.at; u.b = new Bot({ kukla: true, taraf: t === 5 ? 'dost' : 'dusman', tip, no: t === 5 ? g : i + (g % 8) * 8, x: ax(q.x), z: az(q.z), yon: q.yon, silah: w[g % w.length] }); Oyun.botlar.push(u.b); } const b = u.b; if (!b.canli) return; const at = (q.at - u.at + 10) % 10; u.at = q.at; b.ag = { x: ax(q.x), z: az(q.z), yon: q.yon, com: q.dur & 1, nis: q.dur & 2 ? 1 : 0, dol: q.dur & 4, atis: Math.min(6, (b.ag ? b.ag.atis : 0) + at), hedef: q.hd === S.no + 1 && S.hizali ? 1 : 0 }; b.canY = q.can; if (!q.can) botDus(u); });
  }
  function botDus(u) { const b = u.b, ben = Akil.saat - (b.benT === undefined ? -99 : b.benT) < 2.4; u.b = null; b.ol(ben ? Oyuncu : EKIBIM, ben ? b.benB : '', ben && b.benY ? b.benY : V(rnd(-.3, .3), .1, rnd(-.3, .3)), 34); }
  const neden = (k) => k ? { temizle: 'Bölge temiz', bomba: 'Bomba imha edildi', rehine: 'Rehine güvende', komutan: 'Komutan etkisiz' }[Oyun.gorev] : Oyun.gorev === 'bomba' && Oyun.kalanSure < 2 ? 'Bomba patladı' : Oyun.gorev === 'rehine' && Oyun.kalanSure < 2 ? 'Süre doldu' : 'Ekip düştü';
  function botlariBirak() { for (const u of yuva) { u.b = null; u.kod = -1; u.ol = 0; } } function sifirla() { botlariBirak(); isb.L.length = 0; son && (sonZ = performance.now()); }
  // kuklaya isabet ettirdim: kurucuya bildir
  function vurdum(b, m, bolge, rd) { if (S.kurucu) return; b.benT = Akil.saat; b.benB = bolge; b.benY = rd ? rd.clone() : null; b.katki = (b.katki || 0) + m; const y = yuva.findIndex(u => u.b === b), d = Math.max(1, Math.round(m / 4)); if (y < 0) return; const s = isb.L[0]; if (isb.say !== isb.giden && s && +s[0] === y) { isb.L[0] = y + k(+s.slice(1) + d, 2); return; } isb.say = (isb.say + 1) % 100; isb.L.unshift(y + k(d, 2)); isb.L.length = Math.min(5, isb.L.length); }

  /* ---- kurucu değişimi ---- */
  function devral() { // kurucudan ses yok: numarası en küçük olan oyunu sürdürür
    S.kurucu = Oyun.kurucu = true; for (const u of yuva) { const b = u.b; if (!b) continue; b.yuvada = 1; if (!b.canli) continue; b.kukla = false; b.can = Math.max(8, (b.canY || 1) * b.canT); b.zirh = 0; b.plan = 'dur'; b.planT = 0; b.ag = null; b.ev = [b.x, b.z]; } const n = (Oyun.uzakKalan || 0) - Oyun.say('dusman'); for (let i = 0; i < n; i++) Oyun.kuyruk.push(i % 3 ? 'er' : 'hucum'); const r = Oyun.rehineler[0]; if (r) { r.ag = null; r.pesinde = Oyuncu; } Oyun.bitT = Math.max(2, Math.min(5, Oyun.bitT || 3)); Olay.yay('uyari', 'Kurucu düştü, oyunu sen yönetiyorsun');
  }
  function kurucuBirak() { S.kurucu = Oyun.kurucu = false; for (const b of Oyun.botlar) b.birak(); Oyun.botlar.length = 0; Oyun.kuyruk.length = 0; botlariBirak(); numara(); }

  /* ---- gerçek alanda hizalama: iki oyuncu karşı karşıya durur, aynı anda basar ---- */
  function hizalaAc(yeniden) { if (S.hal !== 'oyun' || !Alan.mod) return; $('hzBas').textContent = S.kurucu || S.hizali ? 'Arkadaşını yanına al' : 'Ekibini bul'; $('hzYazi').textContent = S.kurucu || S.hizali ? 'Arkadaşın tam karşında, bir büyük adım ötende dursun. Telefonları birbirinize doğrultun ve ikiniz birden Buradayım’a basın.' : 'Ekibin olduğu yere gel. Bir arkadaşının tam karşısında, bir büyük adım ötede dur. Telefonları birbirinize doğrultun ve ikiniz birden Buradayım’a basın.'; $('b-hizalaGec').textContent = S.hizali ? 'Kapat' : 'Ayrı yerdeyiz, hizalama'; $('hizala').className = 'var'; }
  function buradayim() { hz.cx = hz.x = Oyuncu.x; hz.cz = hz.z = Oyuncu.z; hz.cy = hz.y = Sahne.yon; hz.el = (hz.el + 1) % 10; hz.t = performance.now(); satirAra = 0; if (!S.hizali) $('hzYazi').textContent = 'Arkadaşın da basınca birbirinizi göreceksiniz.'; else if (S.kurucu || S.hizali) setTimeout(() => { $('hizala').className = ''; }, 1400); eslesme(); }
  function eslesme() { const z = performance.now(); if (S.hizali || z - hz.t > 11000) return; let e = null; for (const q of kisi.values()) { const f = Math.abs(q.elT - hz.t); if (q.o && q.o.hiz && f < 11000 && (!e || f < e.f)) e = { q, f }; } if (!e) return; const o = e.q.o; Alan.hizala(hz.cx, hz.cz, hz.cy, o.ox + Math.sin(o.oy) * ARA, o.oz - Math.cos(o.oy) * ARA, sar(o.oy + PI)); hizalandi(); Ses.cozuldu(); titret([40, 40, 80]); Olay.yay('uyari', `${e.q.ad} ile aynı alandasınız`); }
  function hizalandi() { S.hizali = true; $('hizala').className = ''; if (son && Oyun.durum !== 'menu') { Oyun.raundKur(son.raunt, son.kayip); botlariBirak(); uygula(son); } }
  // ayrı yerdeyiz: kendi alanımı kurucunun başlangıç noktası sayarım
  function hizalaGec() { if (S.kurucu || S.hizali || !son) { $('hizala').className = ''; return; } Alan.hizala(Oyuncu.x, Oyuncu.z, Sahne.yon, son.mx, son.mz, son.my); hizalandi(); }
  // konuk, alanı kurucunun kurduğu yere kurar
  const alan = () => S.acik && !S.kurucu && son && S.hizali ? [son.mx, son.mz, son.my] : null;

  /* ---- her karede ---- */
  function kare(dt) {
    if (!S.acik) return; Canli.kare(); tazele(); const z = performance.now(), oy = S.hal === 'oyun' && Oyun.durum !== 'menu'; if (S.kurucu) { if (oy) yuvala(); Canli.ortak(ortakSatir(), liste.length + 1, oy ? (Oyun.durum === 'oyun' ? 250 : 500) : 2500); } else if (oy && son && z - sonZ > 9000 && Canli.durum === 'acik') { const B = [...kisi.values()].filter(q => q.o && q.o.durum && Canli.taze(q.id)); if (!B.some(q => q.no < S.no)) devral(); }
    const yakin = oy && liste.length; if (Canli.gonder(satir(), Math.min(satirAra, oy ? (yakin ? 230 : 600) : 1500))) { isb.giden = isb.say; satirAra = 9999; } for (const q of liste) oyuncuKare(q, dt); for (const q of kisi.values()) if (q.asker && !liste.includes(q)) { q.asker.birak(Sahne.s); q.asker = null; }
    // yaralıyken arkadaşım yanımda diz çökerse kalkarım; kimse gelmezse merkez beni başlangıca alır
    const o = Oyuncu; if (oy && Oyun.durum === 'oyun' && o.durum === 'yarali') { if (liste.some(q => q.kaldirir && q.ayakta && Math.hypot(q.x - o.x, q.z - o.z) < 3)) { kalT += dt; Oyun.kaldirma = kalT / 2.4; if (kalT > 2.4) { kalT = 0; Oyun.kaldirma = 0; o.kaldir(50); } } else kalT = Math.max(0, kalT - dt); if (o.yaraT > 20 && liste.some(q => q.ayakta)) { if (Harita.sanal) o.yerlestir(Harita.baslangic[0], Harita.baslangic[1], Harita.yon); o.kaldir(60); Olay.yay('uyari', 'Merkezde toparlandın'); } } else kalT = 0;
  }
  function oyuncuKare(q, dt) {
    const o = q.o; if (!q.asker) { q.asker = new Asker('golge', SIRA[o.silah] || 'serce', { x: o.x, z: o.z, yon: PI - o.yon, leke: Sahne.kalite === 0 }); q.x = o.x; q.z = o.z; Sahne.s.add(q.asker.kok); } const a = q.asker, g = Math.min(.35, (performance.now() - q.zt) / 1000), tx = o.x + q.vx * g, tz = o.z + q.vz * g, kx = ussel(7, dt), ex = q.x, ez = q.z; q.x += (tx - q.x) * kx; q.z += (tz - q.z) * kx; q.y += (Harita.zemin(q.x, q.z, q.y + .7) - q.y) * ussel(12, dt); const sl = SIRA[o.silah]; if (sl && a.silah !== sl) a.silahTak(sl);
    a.x = q.x; a.y = q.y; a.z = q.z; a.vx = kar(a.vx, (q.x - ex) / dt, .25); a.vz = kar(a.vz, (q.z - ez) / dt, .25); a.bak += sar(PI - o.yon - a.bak) * ussel(9, dt); a.egim += (o.egim - a.egim) * ussel(8, dt); a.nisanH = q.yarali ? 0 : 1; a.comH = q.com || q.yarali ? 1 : 0; a.diz = q.yarali ? 1 : 0; a.kok.visible = Math.hypot(q.x - Sahne.goz.x, q.z - Sahne.goz.z) > .7; a.guncelle(dt);
    q.atT -= dt; if (q.atK > 0 && q.atT <= 0) { q.atK--; const w = SILAH[sl] || SILAH.serce; q.atT = Math.max(.07, w.ara * 1.05); if (w.bicak) return; const nm = a.namlu(V()), e = Math.cos(o.egim), dx = Math.sin(o.yon) * e, dy = Math.sin(o.egim), dz = -Math.cos(o.yon) * e, h = Harita.isin(nm.x, nm.y, nm.z, dx, dy, dz, 90), t = h ? h.t : 90; a.geri = 1; Efekt.alev(nm.x, nm.y, nm.z, dx, dy, dz, 1); Efekt.izci(nm.x, nm.y, nm.z, nm.x + dx * t, nm.y + dy * t, nm.z + dz * t); Ses.ates(w.ses, nm, .8); }
  }

  /* ---- oda kur, katıl, ayrıl ---- */
  const HATA = { ag: 'İnternet bağlantısı yok. Yeniden deneniyor.', anahtar: 'ayarlar.js içindeki Firebase anahtarı yanlış.', adsiz: 'Firebase’de adsız giriş kapalı. Authentication, Sign-in method, Anonymous bölümünü aç.', kural: 'Veritabanı kuralları izin vermedi. Kıkırgiller’in kuralları bu oyuna da yeter, Firebase’de duruyor mu bak.', adres: 'ayarlar.js içindeki veritabanı adresi bulunamadı.', cok: 'Çok sık denendi. Bir dakika sonra yeniden dene.', kota: 'Veritabanının günlük sınırı doldu.', baska: 'Bağlanılamadı. Yeniden deneniyor.' };
  const baglan = (o) => { S.acik = true; S.oda = o; S.hal = 'lobi'; son = null; S.hizali = true; kisi.clear(); Canli.satirGeldi = satirGeldi; Canli.ortakGeldi = ortakGeldi; Canli.kisiGitti = kisiGitti; Canli.degisti = (d, h) => { not = d === 'hata' || d === 'kopuk' ? HATA[h] || HATA.ag : d === 'baglaniyor' ? 'Bağlanıyor' : ''; lobiCiz(); if (S.hal === 'oyun' && d === 'kopuk') Olay.yay('uyari', 'Bağlantı koptu, yeniden deneniyor'); }; Canli.basla('gt' + o); };
  async function odaKur() { not = 'Oda açılıyor'; sayfa = 'bekle'; ciz(); try { let o = ''; for (let i = 0; i < 6; i++) { o = String(Math.floor(rnd(1000, 9999))); const b = await Canli.bak('gt' + o); if (!b.n && !b.c) break; } if (sayfa !== 'bekle') return; S.kurucu = true; S.no = 0; S.tohum = 1 + Math.floor(Math.random() * 900); not = ''; sayfa = 'lobi'; baglan(o); ciz(); } catch (e) { not = HATA[Canli.hataTuru(e)] || HATA.baska; sayfa = 'giris'; ciz(); } }
  async function odaGir(o) { not = 'Oda aranıyor'; sayfa = 'bekle'; ciz(); try { const b = await Canli.bak('gt' + o); if (sayfa !== 'bekle') return; if (!b.n && !b.c) { not = `${o} numaralı oda yok. Kodu kontrol et.`; kod = ''; sayfa = 'kod'; ciz(); return; } if (b.n >= 6) { not = 'Bu oda dolu.'; sayfa = 'kod'; ciz(); return; } S.kurucu = false; S.no = Math.min(8, Math.max(1, b.n)); not = ''; sayfa = 'lobi'; baglan(o); ciz(); } catch (e) { not = HATA[Canli.hataTuru(e)] || HATA.baska; sayfa = 'kod'; ciz(); } }
  function ayril() { $('hizala').className = ''; for (const q of kisi.values()) if (q.asker) q.asker.birak(Sahne.s); kisi.clear(); liste = []; botlariBirak(); if (S.alanEski) { Kayit.a.alan = S.alanEski; S.alanEski = ''; Kayit.yaz(); } if (S.acik) Canli.kapat(); S.acik = S.kurucu = false; S.hal = 'yok'; S.hizali = true; son = null; sayfa = 'giris'; }
  // operasyon bitti: oda açık kalır, herkes bekleme ekranına döner
  function lobiye() { $('hizala').className = ''; for (const q of kisi.values()) if (q.asker) { q.asker.birak(Sahne.s); q.asker = null; } liste = []; botlariBirak(); S.hal = 'lobi'; if (S.kurucu) S.tohum = 1 + Math.floor(Math.random() * 900); Ana.lobiye(); sayfa = 'lobi'; ciz(); }
  async function baslat() { if (!S.kurucu || S.hal !== 'lobi') return; const a = Arayuz.secim; S.hal = 'oyun'; S.hizali = true; sifirla(); await Ana.basla({ yer: a.yer, zorluk: Kayit.a.zorluk, tohum: S.tohum, kurucu: true, ekip: true }); if (Oyun.durum === 'menu') { S.hal = 'lobi'; return; } if (a.yer === 'alan') hizalaAc(); }

  /* ---- ekip ekranı ---- */
  function ekranAc(o) { if (!Canli.ayar() || !Canli.web()) { sayfa = 'yok'; } else if (S.hal !== 'lobi') sayfa = o ? 'bekle' : 'giris'; not = ''; kod = ''; ciz(); if (o && sayfa === 'bekle') odaGir(o); } function ekranKapat() { ayril(); }
  const dugme = (m, f, s = 'dugme') => { const b = ogeYap('button', s, m); b.onclick = () => { Ses.baslat(); Ses.dugme(); f(); }; return b; }; const lobiCiz = () => { if (document.body.dataset.ekran === 'ekip') ciz(); };
  function ciz() {
    const g = $('ekGovde'); if (!g) return; g.textContent = ''; $('ekNot').textContent = not;
    if (sayfa === 'yok') { g.append(ogeYap('p', '', 'Ekip oyunu internet adresinden açılınca çalışır. Oyunu GitHub Pages adresinden aç ve ayarlar.js içindeki Firebase bilgisini kontrol et.')); return; } if (sayfa === 'bekle') return;
    const ben = () => { const d = ogeYap('div', 'ekUye'); d.append(ogeYap('b', '', `${RUTBE[rutbeNo()][0]} ${Telsiz.adi(Kayit.v.ad)}`), ogeYap('small', '', S.hal === 'lobi' ? (S.kurucu ? 'Sen, kurucu' : 'Sen') : 'Adın')); return d; };
    if (sayfa === 'giris') { const d = ben(); d.append(dugme('Değiştir', () => { Kayit.v.ad = Math.floor(Math.random() * 100); Kayit.yaz(); ciz(); })); g.append(d, dugme('Ekip kur', odaKur, 'dugme buyuk'), dugme('Ekibe katıl', () => { kod = ''; not = ''; sayfa = 'kod'; ciz(); })); $('ekNot').textContent = not || 'En çok 6 kişi. Aynı odada kamerayla ya da uzaktan sanal haritada birlikte oynayabilirsiniz.'; return; }
    if (sayfa === 'kod') { g.append(ogeYap('p', '', 'Kurucunun söylediği dört rakamı gir')); const v = ogeYap('div', 'odaGir', kod); v.setAttribute('aria-live', 'polite'); g.append(v); const r = ogeYap('div', 'rakam'); for (const n of '1234567890') r.append(dugme(n, () => rakam(n), '')); g.append(r, dugme('Sil', () => { kod = kod.slice(0, -1); ciz(); })); return; }
    const d = ogeYap('div'); d.append(ogeYap('p', '', S.kurucu ? 'Bu kodu arkadaşlarına söyle' : 'Oda'), ogeYap('div', 'oda', S.oda)); g.append(d); if (S.kurucu && navigator.share) g.append(dugme('Bağlantıyı gönder', () => { navigator.share({ title: 'Gölge Timi', text: `Gölge Timi ekibime katıl, oda ${S.oda}`, url: `${location.origin}${location.pathname}?ekip=${S.oda}` }).catch(() => { }); }));
    const L = ogeYap('div'); L.append(ben()); for (const q of [...kisi.values()].sort((a, b) => a.no - b.no)) { if (!q.o || !Canli.taze(q.id)) continue; const e = ogeYap('div', 'ekUye'); e.append(ogeYap('b', '', `${RUTBE[q.rutbe][0]} ${q.ad}`), ogeYap('small', '', q.no === 0 ? 'Kurucu' : q.o.durum ? 'Operasyonda' : 'Hazır')); L.append(e); } g.append(L);
    if (S.kurucu) { const s = ogeYap('div', 'sec uc'), z = ogeYap('div', 'sec uc'), A = Arayuz.secim, sc = (k, v, b, su, f) => { const t = ogeYap('button'); t.append(ogeYap('b', '', b)); t.setAttribute('aria-pressed', v === su); t.onclick = () => { Ses.dugme(); f(v); ciz(); }; k.append(t); }; for (const [v, b] of [['depo', 'Depo 03'], ['liman', 'Liman 7'], ['alan', 'Gerçek alan']]) sc(s, v, b, A.yer, (v) => { A.yer = v; }); Oyun.ZOR.forEach((q, i) => sc(z, i, q.ad, Kayit.a.zorluk, (v) => { Kayit.a.zorluk = v; Kayit.yaz(); })); g.append(s); if (A.yer === 'alan') { const w = ogeYap('div', 'sec uc'); for (const [v, b] of [['dar', 'Dar'], ['orta', 'Orta'], ['genis', 'Geniş']]) sc(w, v, b, Kayit.a.alan, (v) => { Kayit.a.alan = v; Kayit.yaz(); }); g.append(w); if (!not) $('ekNot').textContent = 'Herkes aynı yerde olmalı. Size ait, güvenli bir alanda oynayın; okulda ve kalabalıkta oynamayın.'; } g.append(z, dugme('Operasyonu başlat', baslat, 'dugme buyuk')); }
    else if (son && son.d && son.yer > 1) g.append(dugme('Kamerayı aç ve katıl', katil, 'dugme buyuk')); else if (!not) $('ekNot').textContent = (son ? `Görev yeri ${['Depo 03', 'Liman 7'][son.yer] || 'gerçek alan'}, zorluk ${Oyun.ZOR[son.zor].ad.toLocaleLowerCase('tr')}. ` : '') + 'Kurucu başlatınca oyun açılır.';
  }
  function rakam(n) { if (sayfa !== 'kod' || kod.length >= 4) return; kod += n; ciz(); if (kod.length === 4) odaGir(kod); }
  addEventListener('keydown', e => { if (document.body.dataset.ekran !== 'ekip' || sayfa !== 'kod') return; if (/^\d$/.test(e.key)) rakam(e.key); else if (e.key === 'Backspace') { kod = kod.slice(0, -1); ciz(); } });

  return Object.assign(S, { oyuncular, sayi: () => S.acik ? [...kisi.values()].filter(q => Canli.taze(q.id)).length : 0, kare, ayril, lobiye, baslat, katil, vurdum, alan, hizalaAc, hizalaGec, buradayim, bosYer, kisi, yuva, ekranAc, ekranKapat, etki(a) { if (S.kurucu || !S.acik) return; if (a === 'bomba' || a === 'rehine') { etk.no = a === 'bomba' ? 1 : 2; etk.say = (etk.say + 1) % 10; satirAra = 0; } }, kaldir() { kalF = performance.now() + 1500; }, mesaj(i) { msj.no = i + 1; msj.say = (msj.say + 1) % 10; satirAra = 0; }, satir, ortakSatir });
})();
