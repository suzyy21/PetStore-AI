using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace backend.Models
{
    // Mağazadaki evcil hayvanların bilgilerini tutan sınıf
    public class Pet
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        // Hayvanın türü (Kedi, Köpek, Kuş vb. - Arama kolaylığı için düz metin olarak da tutuyoruz)
        [Required]
        [MaxLength(50)]
        public string Species { get; set; } = string.Empty;

        // Hayvanın cinsi (Örn: Golden Retriever, Tekir, Van Kedisi)
        [MaxLength(100)]
        public string Breed { get; set; } = string.Empty;

        // Hayvanın yaşı (Örn: 2 yaş, 3 aylık gibi esnek olması için string tuttuk)
        [MaxLength(50)]
        public string Age { get; set; } = string.Empty;

        // Cinsiyet (Erkek / Dişi)
        [MaxLength(10)]
        public string Gender { get; set; } = string.Empty;

        // Sahiplendirme/Satış ücreti
        public decimal Price { get; set; }

        // Sitedeki durumu (Örn: "Sahiplendirilmeyi Bekliyor", "Sahiplendirildi")
        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Sahiplendirilmeyi Bekliyor";

        // Hayvan hakkında açıklama (Yapay zeka tarafından da doldurulabilir)
        public string Description { get; set; } = string.Empty;

        // Hayvanın fotoğraf adresi
        public string ImageUrl { get; set; } = string.Empty;

        // Kategori ilişkisi
        [Required]
        public int CategoryId { get; set; }

        [JsonIgnore] // JSON dönerken sonsuz döngüye girmemesi için bunu göz ardı ediyoruz
        public Category? Category { get; set; }
    }
}
