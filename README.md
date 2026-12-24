# Kum Hattı

Tarayıcıda oynanan 5'e 5 taktik nişancı oyunu. Bilgisayarda ve telefonda çalışır.

Site: https://tasem0627.github.io

## Klasörler

- `index.html`, `gorsel/`, `yazi/`: ana sayfa
- `oyna/`: oyunun kendisi. Betik üretir, elle değiştirme.
- `araclar/`: siteyi kuran betik ve kaynaklar
  - `ag.kaynak.js`: çok oyunculu bağlantı (lobi, grup, maç)
  - `defter.kaynak.js`, `ad.kaynak.js`: bir adı ilk alan onun sahibidir. Kayıtlar ortak rölelerde durur, bir ay girilmezse düşer.
  - `dokun.kaynak.js`: telefon kontrolleri
  - `bellek.kaynak.js`, `kucult.mjs`: telefona küçük resimler, çökerse daha hafif açılış
  - `yonetim.kaynak.js`: yönetim paneli ve hediyeler. `yoneticiler.json` içinde yalnızca açık anahtarlar durur, gizli kodlar durmaz.
  - `sayfa/`: ana sayfa, 404, robots.txt ve site haritası şablonları
  - `adres.txt`: sitenin adresi

## Oyunu güncellemek

Oyunun yeni sürümünü (index.html, game.js ve a klasörü) bir yere aç, sonra:

    npm i esbuild @noble/secp256k1 sharp
    node araclar/kur.mjs <oyun klasörü>

Betik `oyna/` klasörünü ve bütün sayfaları yeniden kurar. Değişiklikleri gönderince site birkaç dakikada yenilenir.

## Kendi alan adına geçmek

`araclar/adres.txt` içindeki adresi değiştir (örneğin `https://kumhatti.com`) ve betiği yeniden çalıştır.
Sayfalardaki adresler, site haritası ve `CNAME` dosyası kendiliğinden güncellenir.
