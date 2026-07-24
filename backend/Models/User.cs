using System.ComponentModel.DataAnnotations;

namespace backend.Models
{
    // Sistemdeki kullanıcıları tutan basit sınıf
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        // Rol bilgisi (Örn: "Admin" veya "Müşteri")
        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = "Müşteri";
    }
}
