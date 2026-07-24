# 🐾 PetStore AI — Yapay Zeka Destekli Evcil Hayvan Sahiplendirme Platformu (2026)

[![VB10 Staj 2026](https://img.shields.io/badge/VB10--Staj-2026-blue.svg)](https://github.com/VB10/staj-2026-intern-assignments)
[![.NET 8.0](https://img.shields.io/badge/.NET-8.0-purple.svg)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green.svg)](https://fastapi.tiangolo.com/)
[![Gemini API](https://img.shields.io/badge/Google--Gemini-API-orange.svg)](https://ai.google.dev/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-red.svg)](https://playwright.dev/)

Bu proje, **VB10 Staj Programı (2026)** kapsamında evcil hayvan sahiplendirme süreçlerini modern yazılım mimarisi, test otomasyonu ve üretken yapay zeka (GenAI) entegrasyonu ile **2026 standartlarına yükselten** çok katmanlı bir web platformudur.

---

## 📹 Proje Demo Videosu

Projenin çalışan halini, uçtan uca akışını ve tüm teknik detaylarını içeren tanıtım videosunu izleyebilirsiniz:
> 🔗 **[PetStore AI — YouTube Demo Videosu](https://www.youtube.com/watch?v=RMi4EGH63fM)**

---

## 👥 Ekip ve İş Bölümü

| Geliştirici | Rol ve Sorumluluklar |
| :--- | :--- |
| **Suzan** | **Backend & AI Architecture** <br> • .NET 8.0 Web API & EF Core SQLite Veritabanı Mimarisi <br> • RFC 9457 Problem Details Standart Hata Yönetimi <br> • Python FastAPI AI Servisi (Google Gemini API RAG & Vision) <br> • Custom AI Skill (`pet-generator`) Otomasyonu |
| **Yağmur** | **Frontend & QA Automation** <br> • React + Vite + TypeScript Frontend Uygulaması <br> • Dark Mode & Glassmorphism UI/UX Tasarımı <br> • Playwright ile E2E & API Test Otomasyonu |

---

## 🏗️ Sistem Mimarisi ve Teknoloji Seçimleri

Proje, günümüz mikroservis standartlarına uygun olarak 3 bağımsız servisten oluşmaktadır:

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
* **Tasarım:** Dark mode temalı, cam efekti (glassmorphism) ve responsive arayüz.
* **Bileşenler:** Filtrelemeli ve sayfalamalı ilan listesi, optimistic favori mekanizması, RAG tabanlı AI sohbet paneli, ilan ekleme/düzenleme ve görsel analizi içeren Yönetici Paneli.
* **Seçim Gerekçesi:** Tip güvenliği (TypeScript) ve Vite'ın yüksek derleme hızı.

### 🔌 2. Backend: Pet Store API (.NET 8.0 Web API)
* **Veritabanı:** SQLite & Entity Framework Core (Code-First yaklaşımı ve otomatik Seed Data).
* **Standartlar:** Swagger OpenAPI dökümantasyonu ve RFC 9457 Problem Details standart hata formatı.

### 🤖 3. AI Service: Akıllı Evcil Hayvan Asistanı (Python + FastAPI)
* **RAG (Retrieval-Augmented Generation):** Yapay zeka asistanı uydurma cevaplar üretmez. Veritabanındaki müsait hayvan listesini bağlam (context) olarak alıp, kullanıcının yaşam tarzına en uygun hayvanları nedenleriyle önerir.
* **AI Vision:** Gemini Vision modeli ile yüklenen resimden hayvan tür ve cinsini otomatik analiz eder.

---

## 🚀 Hızlı Başlangıç (Sıfır Kurulum Altyapısı)

Projeyi yerel bilgisayarınızda çalıştırmak için veritabanı veya karmaşık ortamlar kurmanıza gerek yoktur. Her şey dosya tabanlı (SQLite) ve otomatik script'lerle kurgulanmıştır.

### 1. Gemini API Anahtarını Tanımlama
* Proje ana dizinindeki `.env` dosyasını açın ve API anahtarınızı tanımlayın:
  ```env
  GEMINI_API_KEY=your_gemini_api_key_here
  ```

### 2. Kurulum ve Bağımlılıklar
* Tüm bağımlılıkları yüklemek için ana dizindeki **`setup.bat`** dosyasını çalıştırın.

### 3. Projeyi Çalıştırma
* Servisleri (Backend, AI FastAPI, React Web) tek tıkla başlatmak için **`run.bat`** dosyasını çalıştırın. Tarayıcınız otomatik olarak `http://localhost:5173` adresinde açılacaktır.

---

## 🧪 QA ve Test Otomasyonu

E2E (Uçtan Uca) ve API testleri için **Playwright (TypeScript)** kullanılmıştır.

```bash
cd qa-tests
npm install
npx playwright test
```

### Test Kapsamı:
* **Web E2E:** Ana sayfa yükleme, arama ve filtreleme akışı, favori ve sepet işlemleri.
* **AI API:** `POST /generate-description` ve `POST /recommend-pet` endpoint'lerinin şema doğrulama testleri.

---

## 📄 Lisans ve Haklar
Bu proje **VB10 2026 Staj Programı** ödev teslim standartlarına uygun olarak geliştirilmiştir.
