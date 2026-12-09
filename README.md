# Reelix akışı

Bu repo, [Reelix](https://github.com/mesflit/reelix) uygulamasının **dizini, web sürümü ve moderasyonu**.

## Dağıtık yapı (v2.0+)

Gönderiler tek bir depoda toplanmıyor, herkes kendi hesabında yayınlıyor:

- Uygulama paylaşan kişinin `{kullanıcı}/reels-media` deposunda Discussions'ı açar ve depoyu `reelix-media` konusuyla etiketler.
- Her gönderi bu deponun **Announcements** kategorisinde bir Discussion. Bu kategoride gönderiyi sadece depo sahibi açabiliyor, herkes yorum yapıp beğenebiliyor. Videolar ve fotoğraflar aynı deponun Release dosyaları.
- Bir hesap kapatılırsa sadece o kişinin gönderileri gider. Uygulama ve diğer herkes çalışmaya devam eder. Trafik de tek bir hesapta toplanmaz.
- v2.0'dan önceki gönderiler bu deponun **Reels** kategorisinde kalmaya devam ediyor ve dizine dahil ediliyor.

## Otomatik temizlik

Dizinleyici, dosyası silinmiş gönderileri (kullanıcı depolarında) dizinden kendiliğinden çıkarır. Eski **Reels** kategorisi için ayrıca `.github/workflows/cleanup.yml` her gün bir kez çalışıyor ve açık reellerin video linklerini kontrol ediyor. Videosu silinmiş bir reel bulursa (HTTP 404/410):

1. Discussion'a bir bot notu bırakıyor,
2. Discussion'ı **Outdated** olarak kapatıyor.

Reelix uygulaması kapalı Discussion'ları akışta göstermiyor. Bot hiçbir şeyi silmiyor, sadece kapatıyor. Video geri yüklenirse Discussion elle yeniden açılabilir.

Elle çalıştırmak için: **Actions → Silinmiş videoları temizle → Run workflow**. "Deneme modu" seçilirse hiçbir şeyi kapatmadan sadece rapor veriyor.

## Web sürümü ve herkese açık akış

`site/` klasörü Reelix'in web sürümü. `.github/workflows/pages.yml` iki iş yapıyor:

1. `build_index.py`, `reelix-media` konulu depoları GitHub aramasıyla bulur ve gönderilerini toplar. Her çalışmada bütçe kadar depo okunur (`REPOS_PER_RUN`, varsayılan 200), en uzun süredir okunmayanlar önce. Önceki sonuçlar Pages'teki `state.json.gz`'den devralınır.
2. Sonucu **parçalı** olarak GitHub Pages'te yayınlar: https://mesflit.github.io/reelix-feed/
   - `manifest.json`: küçük; hangi parçaların güncel olduğu ve engellenenler. Uygulama her açılışta sadece bunu doğrular.
   - `s/<özet>.json`: son gönderiler, dile göre son gönderiler, gün gün eski gönderiler ve profiller. Adları içerik özeti olduğu için değişmezler; uygulama bir kez indirip önbellekte tutar.
   - `feed.json`: eski uygulama sürümleri için tek dosya.

Dizin 20 dakikada bir yenileniyor. Giriş yapmış kullanıcılarda beğeni/yorum sayıları ve takip akışı doğrudan GitHub'dan anlık okunuyor; dizin sadece keşif için.

Daha fazla kullanıcı için depoya `INDEXER_TOKEN` sırrı (sadece herkese açık depoları okuyabilen bir kişisel erişim anahtarı) eklenebilir. Bu, Action'ın saatlik API sınırını 1000'den 5000'e çıkarır; `REPOS_PER_RUN` de buna göre artırılabilir.

## Moderasyon

Uygulamadaki **Şikâyet et** bu depoda `[report]` başlıklı bir issue açar. Moderatörler issue'ya `/hide` veya `/block` yazarak gönderiyi ya da hesabı kaldırır. Ayrıntılar: [moderation/README.md](moderation/README.md).

## Lisans

Copyright (C) 2026 Mesflit

Bu program özgür yazılımdır: Free Software Foundation'ın yayımladığı **GNU Genel Kamu Lisansı sürüm 3** (veya isteğe bağlı olarak daha sonraki bir sürüm) koşulları altında yeniden dağıtabilir ve/veya değiştirebilirsiniz. Tam metin için [LICENSE](LICENSE) dosyasına bakın.

Kısaca: kodu kullanabilir, değiştirebilir ve dağıtabilirsiniz, ama bu kodu kullanan her uygulama da GPL-3.0 ile açık kaynak olarak yayımlanmalıdır.

## Gönderi silme

v2.0 ile kullanıcılar kendi depolarında yayınladığı için gönderilerini ve gönderilerine gelen yorumları doğrudan silebiliyor. Aşağıdaki yöntem sadece eski **Reels** kategorisindeki gönderiler için geçerli; orada normal kullanıcılar Discussion silemiyor. Bu yüzden "Sil" denince:

1. Uygulama gönderinin video/fotoğraflarını kullanıcının kendi `reels-media` deposundan siler ve gönderinin içeriğini `<!-- reelix:deleted -->` işaretiyle değiştirir. Gönderi akıştan hemen kaybolur.
2. `.github/workflows/deletions.yml` işaretli gönderileri GitHub'dan tamamen siler. Sadece işareti **gönderinin sahibi** koyduysa silinir.

Yorumları sahipleri doğrudan silebilir. Repo sahibi gönderileri doğrudan silebilir.
