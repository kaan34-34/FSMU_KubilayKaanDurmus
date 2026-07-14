# Görev Listesi (Todo App)

React + Tailwind CSS ön yüz, Express + MariaDB arka uç ile basit görev yönetimi uygulaması.

## Özellikler

- Görev ekleme (başlık zorunlu; açıklama, son tarih, öncelik opsiyonel)
- Filtreleme: Tümü / Tamamlanmayan / Tamamlanan
- Görev güncelleme, tamamlandı işaretleme ve geri alma, silme
- Son tarihi geçmiş ve tamamlanmamış görevler kırmızı çerçeve ve **Gecikmiş** etiketiyle gösterilir
- Doğrulama: başlık boş olamaz, son tarih geçmişte seçilemez (hem istemci hem sunucu tarafında)

## Gereksinimler

- Node.js 18+
- MariaDB (port 3306, kullanıcı `root`, şifre `rootroot`, veritabanı `todos`)

## Veritabanı şeması

`todos` veritabanında `tasks` tablosu otomatik oluşturulmadıysa:

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  due_date DATE NULL,
  priority ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  completed TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Çalıştırma

```bash
npm install

# 1. terminal: API sunucusu (port 3001)
npm run server

# 2. terminal: Vite dev sunucusu (port 5173)
npm run dev
```

Tarayıcıda http://localhost:5173 adresini açın. Vite, `/api` isteklerini 3001 portundaki Express sunucusuna yönlendirir.

## API uçları

| Metot  | Yol                     | Açıklama                                  |
| ------ | ----------------------- | ----------------------------------------- |
| GET    | `/api/tasks?filter=all\|active\|completed` | Görevleri listele        |
| POST   | `/api/tasks`            | Görev ekle                                |
| PUT    | `/api/tasks/:id`        | Görevi güncelle                           |
| PATCH  | `/api/tasks/:id/toggle` | Tamamlandı / geri al                      |
| DELETE | `/api/tasks/:id`        | Görevi sil                                |
