# Gölge Timi

Türkçe operasyon oyunu. Bilgisayarda sanal haritada, telefonda ise gerçek alanda, kamera görüntüsünün üstünde oynanır.

**Oyna:** https://aydinincekara.github.io/golge-timi/

Beş raunt vardır: bölgeyi temizle, bombayı imha et, rehineyi kurtar, ikinci bomba ve komutan. Raunt aralarında kazandığın parayla cephanelikten silah, yelek ve bomba alırsın.

## Müzik eklemek

1. `sound` klasörünü aç.
2. **Add file > Upload files** ile MP3'lerini yükle, **Commit changes**'a bas.
3. Bir iki dakika sonra oyunu yenile.

Dosya adı fark etmez, bir dosya en çok 25 MB olabilir. Parçalar ada göre sırayla çalar, bitince başa döner. Sıralamak için başına `01`, `02` yaz. Klasörde MP3 yoksa oyunun kendi müziği çalar. Müzik, silah sesleri ve telsiz Ayarlar'dan ayrı ayrı kapanır.

## Kodlar

Bilgisayarda **T**, telefonda **KOD** düğmesi. Oyun sürer, yazarken hasar almazsın. Birden çok kod boşlukla yazılır: `can yelek mermi`

| Kod | Ne verir | Kod | Ne verir |
|---|---|---|---|
| `can` | Can 100 | `tufek` | Şahin, taarruz tüfeği |
| `yelek` | Yelek 100 | `nisanci` | Atmaca, nişancı tüfeği |
| `mermi` | Bütün silahlara mermi | `keskin` | Kartal, keskin nişancı |
| `bomba` | 5 el bombası | `agir` | Mamut, ağır makineli |
| `sis` | 3 sis bombası | `roket` | Ejder, roketatar |
| `flas` | 3 flaş bombası | `kalkan` | 30 saniye hasar almazsın |
| `tabanca` | Akbaba, ağır tabanca | `para` | 5000 ₺ |
| `seri` | Ebabil, hafif makineli | `ekip` | İki dost asker |
| `pompa` | Koç, pompalı | `kit` | İmha takımı |
| `hepsi` | Bütün silahlar ve cephane | | |

## Bilgisayar tuşları

| Tuş | İş | Tuş | İş |
|---|---|---|---|
| W A S D | Yürü | G / H | Bomba at / türünü değiştir |
| Sol tık | Ateş | 1 ile 0 | Silah seç |
| Sağ tık | Dürbün, yeniden basınca yaklaştır | Q | Önceki silah |
| Shift | Koş, dürbünde nefes tut | B | Cephanelik |
| C / Boşluk | Çömel / zıpla | T | Kod yaz |
| R | Şarjör değiştir | V | Ekibe mesaj |
| E | Çöz, aç, kaldır | M / Esc | Haritayı büyüt / mola |

## Ekip

**Ekip kur** dört rakamlı bir oda açar, arkadaşların **Ekibe katıl** ile girer. En çok 6 kişi. Boş yerleri dost botlar doldurur, dost ateşi kapalıdır, yaralanan arkadaşını kaldırabilirsin.

Gerçek alanda birlikte oynarken iki kişi bir büyük adım arayla karşı karşıya durur ve aynı anda **Buradayım**'a basar. Böylece iki telefon aynı düşmanları aynı yerde görür.

Ekip bağlantısı Kıkırgiller ile aynı Firebase projesini kullanır, kuralları değiştirmek gerekmez. Yalnız takma ad numarası, yer, yön, can ve isabet sayısı gönderilir. Kamera görüntüsü, ses ve yazı gönderilmez.

## Gerçek alan

- Kamera ve hareket izni ister, adres `https` ile başlamalıdır.
- AR destekleyen Android telefonda yürüdükçe her şey yerinde kalır. iPhone'da ve AR'sız telefonda kamera görüntüsü ve hareket sensörü kullanılır.
- Kapı pervazı gibi belirgin kenarların ardından düşman uzanabilir.
- Size ait, güvenli bir alanda oynayın; yürürken önünüze bakın. Okulda, sokakta ve kalabalıkta oynamayın.

## Dosyalar

| Yer | İçinde ne var |
|---|---|
| `index.html`, `stil.css` | Ekranlar ve görünüş |
| `ayarlar.js` | Firebase bilgisi. Yeni sürüm yüklerken üzerine yazma |
| `sound/` | Senin MP3'lerin |
| `kod/silah.js` | Silahların gücü, mermisi, fiyatı, rütbeler |
| `kod/oyun.js` | Rauntlar, zorluk, görevler, kodlar |
| `kod/bot.js` | Düşmanların davranışı |
| `kod/telsiz.js` | Botların sözleri |
| `kod/harita.js` | Depo 03, Liman 7 ve gerçek alan |
| `kod/takip.js`, `kod/alan.js` | Kamera, hareket ve AR |
| `kod/ekip.js` | Odalar ve ekip bağlantısı |

Çizim için [Three.js](https://threejs.org) (MIT), yazılar için Saira (SIL OFL) kullanılır. Lisansları `kod` ve `yazi` klasörlerindedir. Silahlar, haritalar, sesler ve müzik bu oyun için yapılmıştır.
