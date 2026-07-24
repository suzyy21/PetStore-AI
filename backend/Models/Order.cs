using System.ComponentModel.DataAnnotations;

namespace backend.Models
{
    // Müşterilerin evcil hayvan sahiplenme/sipariş taleplerini tutan sınıf
    public class Order
    {
        [Key]
        public int Id { get; set; }

        // Hangi hayvanın sahiplenildiği
        [Required]
        public int PetId { get; set; }
        
        public Pet? Pet { get; set; }

        // Kaç adet sahiplenildiği (Genelde 1 olur ama adet alanı istenmiş)
        [Required]
        public int Quantity { get; set; } = 1;

        // Siparişin oluşturulma tarihi
        public DateTime OrderDate { get; set; } = DateTime.Now;

        // Siparişin güncel durumu (Örn: "Hazırlanıyor", "Tamamlandı", "İptal Edildi")
        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Hazırlanıyor";

        // Müşteri bilgileri
        [Required]
        [MaxLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string CustomerEmail { get; set; } = string.Empty;

        [MaxLength(20)]
        public string CustomerPhone { get; set; } = string.Empty;
    }
}
