# Reelix akışı

Bu repo, [Reelix](https://github.com/mesflit/reelix) uygulamasının akışı olarak çalışıyor. Her reel, **Reels** kategorisinde bir Discussion. Videolar ise paylaşan kişinin kendi `reels-media` deposunda Release dosyası olarak duruyor.

## Otomatik temizlik

`.github/workflows/cleanup.yml` her gün bir kez çalışıyor ve açık reellerin video linklerini kontrol ediyor. Videosu silinmiş bir reel bulursa (HTTP 404/410):

1. Discussion'a bir bot notu bırakıyor,
2. Discussion'ı **Outdated** olarak kapatıyor.

Reelix uygulaması kapalı Discussion'ları akışta göstermiyor. Bot hiçbir şeyi silmiyor, sadece kapatıyor. Video geri yüklenirse Discussion elle yeniden açılabilir.

Elle çalıştırmak için: **Actions → Silinmiş videoları temizle → Run workflow**. "Deneme modu" seçilirse hiçbir şeyi kapatmadan sadece rapor veriyor.
