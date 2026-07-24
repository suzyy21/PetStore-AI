using System.ComponentModel.DataAnnotations;

namespace backend.Models
{
    // Evcil hayvanların kategorilerini tutan sınıf (Kedi, Köpek, Kuş vb.)
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        // Bu kategoriye ait evcil hayvanlar (İlişki için)
        public ICollection<Pet> Pets { get; set; } = new List<Pet>();
    }
}
