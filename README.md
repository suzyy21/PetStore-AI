# 🐾 PetStore AI — Yapay Zeka Destekli Evcil Hayvan Sahiplendirme Platformu (2026 Sürümü)

Bu proje, **VB10 Staj programı (2026)** kapsamında geçen seneki "Pet Store" projesinin modern yazılım mimarisi, test otomasyonu ve üretken yapay zeka (GenAI) entegrasyonu ile **2026 standartlarına yükseltilmiş** halidir.

## 📹 Proje Demo Videosu
Projenin çalışan halini ve tüm teknik detaylarını içeren tanıtım videosunu aşağıdan izleyebilirsiniz:
> 🔗 **[PetStore AI — YouTube Demo Video Linki](https://www.youtube.com/watch?v=RMi4EGH63fM)**

---

## 🚀 Hızlı Başlangıç (Sıfır Kurulum Altyapısı)

Projeyi yerel bilgisayarınızda çalıştırmak için veritabanı veya karmaşık ortamlar kurmanıza gerek yoktur. Her şey yerel dosya tabanlı (SQLite) ve otomatik başlatıcılarla kurgulanmıştır.

### 1. Gemini API Anahtarını Tanımlama
Yapay zeka asistanının ve resim tanıma özelliklerinin çalışması için bir Google Gemini API anahtarına ihtiyacınız vardır.
*   [Google AI Studio](https://aistudio.google.com) adresinden **ücretsiz** bir API anahtarı oluşturun.
*   Proje ana dizinindeki `.env` dosyasını metin editörüyle açın ve anahtarınızı girin:
    ```env
    GEMINI_API_KEY=AIzaSy...
    ```

### 2. Kurulum ve Bağımlılıkların Yüklenmesi
Tüm .NET, Node.js ve Python kütüphanelerini tek seferde kurmak için ana dizindeki **`setup.bat`** dosyasına çift tıklayın. Script gerekli tüm bağımlılıkları otomatik kuracaktır.

### 3. Projeyi Çalıştırma
Kurulum tamamlandıktan sonra, tüm servisleri (Backend API, AI FastAPI, React Web) tek tıkla başlatmak için **`run.bat`** dosyasına çift tıklayın. Tarayıcınız otomatik olarak `http://localhost:5173` adresinde açılacaktır.

---

## 🏗️ Sistem Mimarisi ve Teknoloji Seçimleri

Proje, günümüz mikroservis ve çok katmanlı mimari standartlarına uygun olarak 3 ana servisten oluşmaktadır:

```
                               ┌─────────────────────────┐
                               │   React Web Frontend    │
                               │  (Vite + TS + Tailwind) │
                               └────────────┬────────────┘
                                            │ (HTTP)
                                            ▼
                 ┌──────────────────────────┴──────────────────────────┐
                 │                                                     │
                 ▼                                                     ▼
   ┌───────────────────────────┐                         ┌───────────────────────────┐
   │    .NET 8.0 Backend API   │                         │     FastAPI AI Service    │
   │  (EF Core + SQLite DB)    │◄───────────────────────►│  (Python + Gemini API)    │
   └───────────────────────────┘         (HTTP)          └───────────────────────────┘
```

### 💻 1. Frontend: Pet Store Web (React + Vite + TypeScript)
*   **Tasarım:** Modern karanlık mod temalı, cam efekti (glassmorphism) ve mikro animasyonlara sahip premium arayüz.
*   **Bileşenler:** Sayfalama ve esnek filtrelemeli ilan listesi, optimistic favori ekleme, RAG tabanlı sohbet asistanı, yeni ilan ekleme/düzenleme ve görsel analizi içeren Yönetici Paneli.
*   **Seçim Gerekçesi:** React'in yüksek hızı, geniş kütüphane desteği ve Vite'in hızlı derleme süresi modern web geliştirme standartlarına tam uyum sağlamaktadır.

### 🔌 2. Backend: Pet Store API (.NET 8.0 Web API)
*   **Veritabanı:** SQLite & Entity Framework Core (Code-First yaklaşımı).
*   **Seçim Gerekçesi:** SQLite dosya tabanlı bir veritabanı olduğu için sunum sırasında veritabanı sunucusu kurulum ihtiyacını ortadan kaldırır. `.Database.EnsureCreated()` fonksiyonu ile ilk açılışta veritabanı şeması ve test verileri (seed) sıfırdan otomatik oluşturulur.
*   **Standartlar:** Swagger OpenAPI dökümantasyonu ve tutarlı hata formatı için **Problem Details (RFC 9457)** standardı uygulanmıştır.

### 🤖 3. AI Service: Akıllı Evcil Hayvan Asistanı (Python + FastAPI)
*   **Altyapı:** FastAPI ve Google GenAI SDK.
*   **RAG (Retrieval-Augmented Generation):** Yapay zeka asistanı uydurma cevaplar üretmez. Backend API'den sahiplendirilmeyi bekleyen gerçek hayvan listesini (context) çekerek, Gemini modeline bağlam olarak sunar ve kullanıcının yaşam tarzına en uygun gerçek hayvanları nedenleriyle önerir.
*   **AI Vision:** Gemini Vision modeli kullanılarak sisteme yüklenen evcil hayvan resminden hayvanın türünü ve cinsini saniyeler içinde analiz edip tahmin eder.

---

## 🧪 QA ve Test Otomasyonu

E2E (Uçtan Uca) ve API testleri için **Playwright (TypeScript)** kullanılmıştır.

### Testleri Çalıştırma:
1. `qa-tests` dizinine gidin: `cd qa-tests`
2. Test bağımlılıklarını kurun: `npm install`
3. Testleri çalıştırın: `npx playwright test`

### Test Kapsamı:
*   **Web E2E:** Ana sayfa yükleme testi, ilan arama ve detaylarına gitme akışı, favorilere ekleme/çıkarma ve sepet akışı.
*   **AI API:** `POST /generate-description` ve `POST /recommend-pet` endpoint'lerinin JSON çıktı şeması doğrulama testleri.

---

## 📄 Lisans ve Haklar
Bu proje **VB10 2026 Staj Programı** ödev teslim standartlarına uygun olarak hazırlanmıştır. Projenin sunum detayları ve provası için [**SUNUM_REHBERI.md**](./SUNUM_REHBERI.md) dosyasını inceleyebilirsiniz.
