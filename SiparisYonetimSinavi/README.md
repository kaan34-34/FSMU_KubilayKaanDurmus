# Sipariş Yönetim Sistemi — Hata Giderme Senaryosu (Aşama 2)

## Senaryo
Bu proje, bir önceki geliştirici tarafından teslim edilmiş ama tam olarak çalışmayan
bir **Sipariş Yönetim Sistemi**dir. Sistem iki mikroservisten oluşur:

- **OrderApi** (http://localhost:5080): Sipariş oluşturma/listeleme API'si + basit bir
  web arayüzü (wwwroot). SQLite veritabanı kullanır.
- **NotificationApi** (http://localhost:5049): Sipariş oluşturulduğunda müşteriye
  bildirim "göndermiş gibi yapan" basit bir servis (konsola log yazar).

## Göreviniz
Uygulamayı ayağa kaldırıp, karşılaştığınız hataları **kaynağından** tespit edip düzeltin.
Bir hatayı düzelttiğinizde sistem bir adım daha ilerleyebilir, ancak başka bir sorunla
karşılaşabilirsiniz — bu beklenen bir durumdur. Sırasıyla ilerleyin.

Yapay zeka araçlarını (Copilot, ChatGPT, Claude vb.) kullanmakta serbestsiniz;
önemli olan sorunu doğru teşhis edip, kalıcı ve doğru bir çözüm üretebilmeniz ve
neden o hatayla karşılaştığınızı açıklayabilmenizdir.

## Çalıştırma
```bash
# Terminal 1
cd src/NotificationApi
dotnet run

# Terminal 2
cd src/OrderApi
dotnet run
```
Tarayıcıda http://localhost:5080 adresini açın, formu doldurup "Sipariş Oluştur"a
tıklayın ve gözlemleyin.

## Değerlendirme
Değerlendirme sırasında şunlara dikkat edilecektir:
- Hataları teşhis etme yönteminiz (loglar, network sekmesi, debugger, breakpoint vb.)
- Yaptığınız düzeltmenin **kök nedeni** çözüp çözmediği (geçici/yama çözüm değil)
- Kod kalitesi ve yaptığınız değişikliklerin gerekçesini anlatabilmeniz
- Zaman yönetimi

Süre bitiminde bulduğunuz hataları, nedenlerini ve çözümlerinizi kısaca yazılı
olarak da özetlemeniz istenecektir.

Başarılar dileriz.
