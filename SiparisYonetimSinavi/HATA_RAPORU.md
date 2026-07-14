# Hata Raporu — Sipariş Yönetim Sistemi

Tespit edilen ve düzeltilen hatalar, karşılaşma sırasına göre aşağıdadır. Tüm düzeltmeler
uygulandıktan sonra sistem uçtan uca test edilmiştir (form → 201 Created, doğru toplam,
bildirim logu, restart sonrası mükerrer olmayan sipariş numarası).

## 1. Form isteği hiç gönderilemiyordu (fetch GET + body)
- **Semptom:** "Sipariş Oluştur"a tıklanınca istek daha sunucuya ulaşmadan tarayıcıda `TypeError` oluşuyordu.
- **Kök neden:** `app.js` içindeki `createOrder`, `method: 'GET'` ile `body` gönderiyordu; HTTP standardı gereği tarayıcılar GET isteğine gövde eklenmesine izin vermez.
- **Çözüm:** İstek `method: 'POST'` olarak düzeltildi (`src/OrderApi/wwwroot/app.js`).

## 2. Yanlış endpoint adresi → 404
- **Semptom:** Metot düzeltilince bu kez sunucudan **404 Not Found** dönüyordu.
- **Kök neden:** Frontend `/api/order` (tekil) adresini çağırıyordu; controller route'u ise `api/orders` (çoğul) idi (`OrdersController` üzerindeki `[Route("api/orders")]`).
- **Çözüm:** fetch adresi `/api/orders` olarak düzeltildi.

## 3. Alan adları uyuşmazlığı (snake_case) → 400
- **Semptom:** Doğru adrese POST atılınca **400 Bad Request** ve "The CustomerName field is required." tarzı doğrulama hataları dönüyordu.
- **Kök neden:** Frontend `customer_name`, `unit_price` gibi snake_case anahtarlar gönderiyordu; ASP.NET Core'un JSON bağlayıcısı (System.Text.Json) `OrderDto` property'lerini camelCase (`customerName`) ile eşler, bu yüzden alanlar hiç bağlanamıyor ve nullable context açık olduğundan zorunlu sayılan string alanlar doğrulamadan geçemiyordu.
- **Çözüm:** Gönderilen nesnenin anahtarları camelCase yapıldı (`customerName`, `productName`, `unitPrice`, `discountRate`).

## 4. Yanlış indirim hesabı
- **Semptom:** Sipariş oluşuyordu ama toplam tutar hatalıydı; küçük tutarlı siparişlerde toplam negatife bile düşebiliyordu.
- **Kök neden:** `PricingService.CalculateTotal` içinde indirim `dto.DiscountRate * 100` olarak hesaplanıyordu — yani 0–1 arası oran, ara toplamdan bağımsız sabit bir TL tutarına çevriliyordu (0.10 → her siparişte 10 TL).
- **Çözüm:** `discountAmount = subtotal * dto.DiscountRate` yapıldı; örn. 2 × 100 TL + %10 indirim artık doğru şekilde 180 TL veriyor (`src/OrderApi/Services/PricingService.cs`).

## 5. Bildirim servisi yanlış porta gidiyordu (ve hata sessizce yutuluyordu)
- **Semptom:** Siparişler oluşmasına rağmen NotificationApi konsoluna hiçbir bildirim logu düşmüyordu; hiçbir yerde hata da görünmüyordu.
- **Kök neden:** `appsettings.json`'daki `NotificationService:BaseUrl` `http://localhost:5050` idi, oysa NotificationApi `5049` portunda çalışıyordu. `NotificationClient`'taki boş `catch` bloğu bağlantı hatasını tamamen yuttuğu için sorun görünmez kalıyordu.
- **Çözüm:** BaseUrl (ve `Program.cs`'teki fallback) `5049` yapıldı; catch bloğuna `_logger.LogWarning(ex, ...)` eklendi ki bildirim gönderilemezse sipariş akışı yine bozulmasın ama sorun loglarda görünür olsun.

## 6. DbContext'in Singleton kaydedilmesi
- **Semptom:** Tek kullanıcılı testte belirti vermez; eşzamanlı isteklerde `InvalidOperationException` ("A second operation was started on this context...") üretir.
- **Kök neden:** `Program.cs`'te `AddDbContext(..., ServiceLifetime.Singleton)` kullanılmıştı; EF Core `DbContext` thread-safe değildir ve tüm isteklerin tek instance'ı paylaşması yarış koşulu oluşturur.
- **Çözüm:** `ServiceLifetime.Singleton` parametresi kaldırılarak varsayılan **Scoped** yaşam süresine dönüldü (her HTTP isteği kendi context'ini alır).

## 7. Bellekteki statik sipariş numarası sayacı → mükerrer numaralar
- **Semptom:** Uygulama yeniden başlatıldığında sayaç 1000'e sıfırlandığı için veritabanındaki eski kayıtlarla aynı sipariş numaraları (SPR-1001, SPR-1002...) tekrar üretiliyordu; ayrıca `++` işlemi thread-safe değildi.
- **Kök neden:** Benzersizlik gerektiren bir değer, kalıcı olmayan uygulama belleğinde (`static int _lastOrderNumber`) tutuluyordu; benzersizliğin gerçek kaynağı veritabanıdır.
- **Çözüm:** Statik sayaç ve `GenerateOrderNumber()` kaldırıldı; kayıt veritabanına eklendikten sonra numara, SQLite'ın ürettiği otomatik artan `Id` üzerinden `SPR-{1000 + Id}` olarak atanıyor (`src/OrderApi/Controllers/OrdersController.cs`). Restart testi yapıldı: yeniden başlatma sonrası yeni sipariş SPR-1002 aldı, mükerrerlik oluşmadı.

---

### Teşhis yöntemi (özet)
Kaynak kod statik olarak incelendi; ardından tarayıcının **Network** sekmesi (istek URL/metot/durum kodları), API'nin doğrulama yanıtları ve servis konsol logları ile her hata doğrulandı. Düzeltmeler sonrası akış uçtan uca test edildi: `POST /api/orders` → 201, tabloda doğru toplam, NotificationApi konsolunda `[Bildirim] SPR-...` satırı.
