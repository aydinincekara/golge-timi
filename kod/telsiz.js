'use strict';
/* TELSIZ - botların Türkçe konuşmaları. Her duruma uygun sözlerden biri seçilir; aynı söz arka arkaya gelmez.
   Dost sözleri hep duyulur. Akrep sözleri yakındaysa ya da önemliyse, dinlenen telsizden duyulur. */
const Telsiz = (() => {
  const DOST = {
    basla: ['Gölge Timi hazır. İlerliyoruz.', 'Herkes yerinde. Sessiz ve hızlı.', 'Saatler ayarlandı, içeri giriyoruz.', 'Merkez, operasyon başladı.', 'Gözünüz açık olsun, kalabalıklar.'],
    temas: ['Temas! Düşman karşıda!', 'Hedef görüldü!', 'Ateş altındayız, siper alın!', 'Düşman saat on ikide!', 'Gördüm, ateş ediyorum!', 'Temas var, dağılın!', 'Karşıda hareket var!'],
    sag: ['Sağda! Sağına bak!', 'Sağ kanatta düşman!'], sol: ['Solda! Soluna bak!', 'Sol kanattan geliyorlar!'], arka: ['Arkanda! Dön!', 'Arkadan dolaştılar, arkana bak!'],
    oldurdu: ['Biri indi.', 'Hedef etkisiz.', 'Temiz atış.', 'Bir eksik.', 'Yakaladım onu.', 'Bu köşe temiz.'], guzel: ['Güzel atış!', 'Nasıl vurdun onu!', 'İyi iş, devam!', 'Tam isabet!', 'Böyle devam komutanım!'],
    sarjor: ['Şarjör değiştiriyorum!', 'Mermi bitti, beni koru!', 'Dolduruyorum, üç saniye!', 'Koruyun, şarjör!'], vuruldum: ['Vuruldum ama ayaktayım.', 'Sıyırdı, bir şey yok!', 'Yeleğime geldi!', 'Ağır ateş altındayım!'], siper: ['Siperdeyim.', 'Yerimi aldım.', 'Buradan iyi görüyorum.'],
    bomba: ['Bomba geliyor, kaçın!', 'El bombası! Yere yat!', 'Bomba! Uzaklaş!'], yaraliyim: ['Yaralandım, yardım edin!', 'Kalkamıyorum, sıhhiye!', 'Beni bırakmayın!'], geliyorum: ['Dayan, geliyorum!', 'Seni kaldırıyorum, kıpırdama!', 'Yanındayım, tamam.'], kalktim: ['Sağ ol, ayaktayım!', 'Borçlandım sana.', 'Tamam, devam edebilirim.'],
    temiz: ['Bölge temiz.', 'Burada kimse kalmadı.', 'Temiz, ilerleyebiliriz.'], bombaGor: ['Bomba burada! İmha edelim!', 'Bombayı buldum, seni koruyorum!'], coz: ['Sen çöz, ben gözcüyüm.', 'Acele etme, seni koruyoruz.', 'Kırmızı kabloya dikkat.'], cozuldu: ['Bomba etkisiz! Helal olsun!', 'İmha edildi, rahat bir nefes alın.'], sure: ['Zaman azalıyor, acele!', 'Otuz saniye kaldı!'],
    rehine: ['Rehineyi gördüm, dikkatli ateş edin.', 'Rehine burada. Yavaş.'], rehineAl: ['Rehine bizde, çıkışa!', 'Onu çıkışa götürelim, koruyun!'], rehineVur: ['Rehineye dikkat! Ateş etme!', 'Dur, o sivil!'], komutan: ['Komutan göründü, yeleği çok kalın!', 'Büyük hedef! Kafasına nişan alın!'], kazandik: ['Görev tamam. Eve dönüyoruz.', 'Harika iş çıkardınız.', 'Merkez, bölge bizim.'], kaybettik: ['Geri çekiliyoruz, toparlanın.', 'Olmadı. Bir daha deneyeceğiz.'],
    sessiz: ['Ses yapma, yakındalar.', 'Ayak sesi duyuyorum.', 'Köşelere dikkat.', 'Sağı ben alıyorum.', 'Bu sessizlik hoşuma gitmedi.', 'Işığın altından geçme.', 'Mermini say, az kalmasın.'], takviye: ['Takviye geliyor, hazır olun!', 'Yeni grup geliyor!'],
  };
  const DUSMAN = {
    gordu: ['Orada! Orada!', 'Gördüm onu!', 'İçeri girmişler, ateş!', 'Hedef karşımda!', 'Kaçırmayın!', 'Gölge Timi burada!'], duydu: ['Ne sesiydi o?', 'Orada biri mi var?', 'Duydunuz mu?', 'Ben bir bakayım.'], kayip: ['Gözden kaybettim!', 'Nereye gitti?', 'Saklandı, arayın!', 'Buralarda bir yerde.'], kanat: ['Yandan dolaşıyorum!', 'Ben arkasına geçiyorum!', 'Sen oyala, ben dolaşırım!', 'Sağdan sarıyoruz!'], baski: ['Başını kaldırtmayın!', 'Baskı ateşi!', 'Ateşi kesmeyin!'], sarjor: ['Şarjör!', 'Dolduruyorum!', 'Mermim bitti, koruyun!'], bas: ['Şarjör değiştiriyor, üstüne!', 'Şimdi! Saldırın!', 'Sıkıştı, bastırın!'],
    bomba: ['Bomba atıyorum!', 'Al bakalım!', 'Bomba gidiyor!'], geri: ['Geri çekiliyorum!', 'Vuruldum, koruyun beni!', 'Yardım lazım!'], oldu: ['Birini kaybettik!', 'Adamımızı vurdular!', 'Dikkat edin, iyi nişancı!'], yardim: ['Destek gönderin!', 'Buraya takviye lazım!'], komutan: ['Burası benim depom!', 'Hepinizi buradan çıkaracağım!', 'Bu kadar mı, Gölge Timi?'], ara: ['Köşeleri kontrol edin.', 'Yavaş yavaş arayın.', 'Burada değil.'], bombaKur: ['Bombaya yaklaştırmayın!', 'Biraz daha dayanın, patlayacak!'],
  };
  const ISIM = ['Baran', 'Ece', 'Kaya', 'Deniz', 'Tuna', 'Umay', 'Mert', 'Selin', 'Çınar', 'Defne'], SIFAT = ['Sessiz', 'Hızlı', 'Çelik', 'Kara', 'Cesur', 'Keskin', 'Yaman', 'Sakin', 'Çevik', 'Demir'], KOD = ['Kartal', 'Şahin', 'Kurt', 'Pars', 'Atmaca', 'Kaplan', 'Doğan', 'Vaşak', 'Tilki', 'Puma'], adi = (n) => `${SIFAT[Math.floor(n / 10) % 10]} ${KOD[n % 10]}`;
  const son = {}, bekle = {}; let sonZ = -9;
  function sec(L, a) { const s = son[a] || (son[a] = []); let o = L.filter(x => !s.includes(x)); if (!o.length) { s.length = 0; o = L; } const m = rast(o); s.push(m); if (s.length > Math.max(1, L.length - 2)) s.shift(); return m; }
  /* soyle(konuşan, durum, {ara: aynı durum en erken kaç saniye sonra, onem}) */
  function soyle(k, d, o = {}) {
    const z = performance.now() / 1000, dost = k.taraf !== 'dusman', L = (dost ? DOST : DUSMAN)[d]; if (!L) return false; const a = (dost ? 'd' : 'a') + d; if (z < (bekle[a] || 0) || (z - sonZ < (o.onem ? .4 : 1.7))) return false; if (!dost && !o.onem) { const m = Math.hypot(k.x - Sahne.goz.x, k.z - Sahne.goz.z); if (m > 24) return false; }
    bekle[a] = z + (o.ara === undefined ? 6 : o.ara); sonZ = z; const m = sec(L, a), ses = k.ses || (k.ses = { perde: dost ? rnd(.82, 1.12) : rnd(.45, .72), hiz: rnd(1.08, 1.26), no: Math.floor(Math.random() * 4) }); Ses.konus(m, ses, o.onem || 0); Olay.yay('telsiz', { ad: k.ad, metin: m, dost, onem: o.onem || 0 }); if (!dost) k.konus = z; return true;
  }
  const merkez = { ad: 'Merkez', taraf: 'dost', ses: { perde: 1.05, hiz: 1.12, no: 1 }, x: 0, z: 0 }; function duyuru(m, onem = 1) { sonZ = performance.now() / 1000; Ses.konus(m, merkez.ses, onem); Olay.yay('telsiz', { ad: 'Merkez', metin: m, dost: true, onem }); }
  // oyuncuların hazır mesajları: serbest yazı yoktur
  const MESAJ = ['İlerleyelim', 'Beni koruyun', 'Buraya gelin', 'Burada bekleyin', 'Düşman var!', 'Mermim az', 'Tamam', 'Teşekkürler'];
  return { soyle, duyuru, adi, ISIM, MESAJ, DOST, DUSMAN, merkez };
})();
