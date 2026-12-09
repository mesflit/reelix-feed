# Moderasyon

Uygulamadaki **Şikâyet et** düğmesi bu depoda `[report]` başlıklı bir issue açar.

`moderators.json` listesindeki bir moderatör issue'ya şunlardan birini yazınca
"Moderasyon" iş akışı çalışır:

| Komut | Etkisi |
| --- | --- |
| `/hide` | Şikâyet edilen gönderiyi akıştan kaldırır |
| `/block` | Şikâyet edilen hesabın bütün gönderilerini kaldırır |
| `/block kullanici` | Belirtilen hesabı engeller |
| `/unblock kullanici` | Engeli kaldırır |
| `/dismiss` | İşlem yapmadan kapatır |

Engellenenler `blocked.json`'a yazılır. Dizin bir sonraki çalışmada onları çıkarır, uygulamalar da
engellenen hesap ve gönderileri hiçbir ekranda göstermez.

Moderatör eklemek için `moderators.json`'a GitHub kullanıcı adını ekleyin.
