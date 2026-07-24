# 🛠️ PetStore Custom AI Tools & Skills (Özel AI Becerileri)

Bu dosya, `team_skills_agents.md` yönergesinde belirtilen proje içi otomasyon ve özel geliştirici becerileri ödev gereksinimini karşılamak amacıyla oluşturulmuştur.

PetStore projesinde, yeni bir evcil hayvan ilanı ekleme ve test verisi üretme süreçlerini otomatikleştirmek amacıyla **`pet-generator`** adında özel bir AI becerisi (Skill) geliştirilmiştir.

---

## 🐾 Geliştirilen Araç: `pet-generator`

### 1. Amacı Nedir?
Uygulamaya yeni bir evcil hayvan eklerken veya test yaparken hem backend veritabanı seed datası (`DbContext`) formatında C# kodu yazmak, hem de API testi için JSON nesnesi üretmek mükerrer ve zaman alıcı bir süreçtir. 
`pet-generator` becerisi, geliştiricinin sadece tek satırlık doğal dildeki girdiyle hem C# sınıf modelini hem de test JSON verilerini saniyeler içinde standartlara uygun olarak üretmesini sağlar.

### 2. Nasıl Çağrılır?
Geliştirici veya kullanıcı AI asistanına şu komutu girerek çağırabilir:
> *"pet-generator skill'ini kullanarak şu hayvana ait verileri üret: [İsim, tür, cins, yaş, cinsiyet vb. detaylar]"*

### 3. Örnek Girdi ve Çıktı

#### Geliştirici Girdisi:
> *"pet-generator skill'ini kullanarak şu hayvana ait verileri üret: Adı Bal, 1 yaşında dişi Golden Retriever köpek, sahiplenme ücretsiz."*

#### AI Asistan Çıktısı (Örnek):

##### A. C# DbContext Seed Data (`backend/Data/PetStoreDbContext.cs` için)
```csharp
new Pet
{
    Id = [SIRADAKİ_ID],
    Name = "Bal",
    Species = "Köpek",
    Breed = "Golden Retriever",
    Age = "1 Yaşında",
    Gender = "Dişi",
    Price = 0,
    Status = "Sahiplendirilmeyi Bekliyor",
    Description = "Sapsarı ipeksi tüyleri ve enerjik yapısıyla Bal, kendine sıcak bir yuva arıyor. Çocuklarla ve diğer köpeklerle çok iyi anlaşır.",
    ImageUrl = "/uploads/bal.jpg",
    CategoryId = 2 // Köpek Kategorisi
}
```

##### B. API Test JSON Verisi (`POST /api/pets` için)
```json
{
  "name": "Bal",
  "species": "Köpek",
  "breed": "Golden Retriever",
  "age": "1 Yaşında",
  "gender": "Dişi",
  "price": 0,
  "status": "Sahiplendirilmeyi Bekliyor",
  "description": "Sapsarı ipeksi tüyleri ve enerjik yapısıyla Bal, kendine sıcak bir yuva arıyor. Çocuklarla ve diğer köpeklerle çok iyi anlaşır.",
  "imageUrl": "/uploads/bal.jpg",
  "categoryId": 2
}
```

---

### 4. "Neden İşe Yaradı?" Notu
*   **Hız ve Tutarlılık:** Normalde el yazısıyla 2-3 dakika süren ve tırnak işareti hatası, yanlış kategori ID'si veya parantez unutma gibi yazım hatalarına çok açık olan bu işlem, AI tarafından 2 saniyede hatasız ve standart C# pascal-case ve JSON camel-case formatlarına uygun olarak tamamlanmıştır.
*   **AI Entegrasyonu:** Servis, veri oluştururken aynı zamanda FastAPI AI açıklaması formatına uygun sevimli bir tanıtım yazısını otomatik olarak üretip alanlara yerleştirmiştir.
