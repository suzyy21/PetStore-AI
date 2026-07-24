import { test, expect } from '@playwright/test';

// Web Arayüzü E2E Test Senaryosu
test.describe('PetStore Web E2E Akışları', () => {
  
  test('Ana sayfa yüklenmeli, arama yapılabilmeli, detaya gidilebilmeli', async ({ page }) => {
    // 1. Ana sayfayı aç
    await page.goto('/');
    
    // Logoyu kontrol et
    await expect(page.locator('.logo')).toContainText('PetStore AI');

    // 2. Arama kutusuna "Pamuk" yazıp ara
    const searchInput = page.locator('.search-input');
    await searchInput.fill('Pamuk');
    await page.click('button[type="submit"]');

    // Arama sonucunda "Pamuk" isimli pet kartının geldiğini doğrula
    const petCard = page.locator('.pet-card').first();
    await expect(petCard.locator('.pet-name')).toContainText('Pamuk');

    // 3. Pet kartına tıklayarak detay sayfasına git
    await petCard.click();
    
    // URL veya detay sayfası başlığını kontrol et
    await expect(page.locator('h2')).toContainText('Pamuk');
    await expect(page.locator('.detail-desc-box')).toBeVisible();

    // 4. Geri dön butonuna tıklayarak ana sayfaya dön
    await page.click('text=Geri Dön');
    await expect(page.locator('.search-input')).toBeVisible();
  });

  test('Favorilere ekleme akışı çalışmalı', async ({ page }) => {
    await page.goto('/');

    // İlk hayvanın favori butonunu bulalım
    const firstFavBtn = page.locator('.fav-btn').first();
    
    // İlk tıklama: Favoriye Ekle
    await firstFavBtn.click();
    await expect(firstFavBtn).toHaveClass(/is-fav/);

    // Favorilerim sayfasına gidelim ve favori sayısının arttığını kontrol edelim
    await page.click('text=Favorilerim');
    await expect(page.locator('.pet-card')).toHaveCount(1);

    // Favorilerden çıkaralım
    await page.locator('.fav-btn').first().click();
    await expect(page.locator('text=Henüz Favori Yok')).toBeVisible();
  });
});

// AI Servisi API Testleri
test.describe('PetStore AI API Testleri', () => {
  const AI_URL = 'http://localhost:8000';

  test('Açıklama üretme endpointi JSON şemasına uygun dönmeli', async ({ request }) => {
    const response = await request.post(`${AI_URL}/generate-description`, {
      data: {
        species: 'Kedi',
        breed: 'Tekir',
        age: '3 Aylık',
        gender: 'Erkek'
      }
    });

    // Durum kodu 200 olmalı
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    // JSON şeması doğrulama
    expect(body).toHaveProperty('description');
    expect(typeof body.description).toBe('string');
    expect(body.description.length).toBeGreaterThan(10);
  });

  test('RAG Öneri endpointi uygun formatta dönmeli', async ({ request }) => {
    const response = await request.post(`${AI_URL}/recommend-pet`, {
      data: {
        lifestyle: 'Apartmanda yaşıyorum, küçük sessiz bir kedi'
      }
    });

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body).toHaveProperty('recommendations');
    expect(Array.isArray(body.recommendations)).toBeTruthy();

    if (body.recommendations.length > 0) {
      const firstRec = body.recommendations[0];
      expect(firstRec).toHaveProperty('petId');
      expect(firstRec).toHaveProperty('name');
      expect(firstRec).toHaveProperty('reason');
    }
  });
});
