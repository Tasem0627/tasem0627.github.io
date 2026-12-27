# Kum Hattı

Tarayıcıda oynanan 5'e 5 taktik nişancı oyunu. Bilgisayarda ve telefonda çalışır.

Site: https://tasem0627.github.io

## Klasörler

- `index.html`, `gorsel/`, `yazi/`: ana sayfa
- `oyna/`: oyunun kendisi. `oyna/a/` oyunun resimleri ve modelleridir, geri kalanını betik üretir; elle değiştirme.
- `araclar/`: siteyi kuran betik ve kaynaklar
  - `oyun/`, `oyun.html`: oyunun kendisi (haritalar, silahlar, botlar, maç, arayüz). Giriş dosyası `oyun/main.js`, telefon düğmeleri `oyun/dokunma.js`.
  - `silah.kaynak.js`: silahı ele alma, şarjör değiştirme, bıçak çevirme animasyonları
  - `bicak.kaynak.js`: karambit ve kelebek modelleri
  - `kasa.kaynak.js`: sonradan eklenen kasalar ve desenleri
  - `ag.kaynak.js`: çok oyunculu bağlantı (lobi, grup, maç)
  - `defter.kaynak.js`, `ad.kaynak.js`: bir adı ilk alan onun sahibidir. Kayıtlar ortak rölelerde durur, bir ay girilmezse düşer.
  - `telefon/`: telefon için hazır küçük dosyalar (sade modeller, küçük resimler)
  - `bellek.kaynak.js`, `kucult.mjs`: telefona küçük resimler, çökerse daha hafif açılış
  - `yonetim.kaynak.js`: yönetim paneli, hediyeler ve etkinlik düğmeleri. `yoneticiler.json` içinde yalnızca açık anahtarlar durur, gizli kodlar durmaz.
  - `etkinlik.kaynak.js`, `etkinlik/`: YILBAŞI ve NOEL etkinlikleri. Yalnızca yönetici başlatınca iner ve çalışır.
  - `sayfa/`: ana sayfa, 404, robots.txt ve site haritası şablonları
  - `adres.txt`: sitenin adresi

## Oyunu değiştirmek

`araclar/` içindeki kaynağı değiştir, sonra:

    cd araclar
    npm i
    node kur.mjs

Betik `oyna/` klasörünü ve bütün sayfaları yeniden kurar. Değişiklikleri gönderince site birkaç dakikada yenilenir.

## Kendi alan adına geçmek

`araclar/adres.txt` içindeki adresi değiştir (örneğin `https://kumhatti.com`) ve betiği yeniden çalıştır.
Sayfalardaki adresler, site haritası ve `CNAME` dosyası kendiliğinden güncellenir.

# Diva Simülatör

Tarayıcıda oynanan açık dünya diva simülasyonu. Kum Hattı'ndan bağımsızdır, kendi klasöründe durur.

Adres: https://tasem0627.github.io/diva/

- `diva/`: oyunun yayındaki hali. `tex` (dokular), `snd` (sesler), `art` (açılış resimleri), `veri` (modeller ve hareketler) hazır dosyalardır. `index.html`, `oyun.js`, `res/` ve `yazi/` klasörlerini betik üretir; elle değiştirme.
- `diva/kaynaklar.html`: kullanılan hazır kaynaklar ve lisansları
- `araclar/diva/kaynak/`: oyunun kodu. Giriş dosyası `main.js`, hikâye ve görevler `story.js`, şehir `city.js`, polis `police.js`, yazılar ve menüler `ui.js`.

Değiştirmek için kaynağı düzenle, sonra:

    cd araclar/diva
    npm i
    node kur.mjs
