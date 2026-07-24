using Microsoft.EntityFrameworkCore;
using backend.Models;

namespace backend.Data
{
    // Veritabanı bağlantısını ve tabloları yöneten sınıf
    public class PetStoreDbContext : DbContext
    {
        public PetStoreDbContext(DbContextOptions<PetStoreDbContext> options) : base(options)
        {
        }

        public DbSet<Pet> Pets { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<User> Users { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // İlişkileri tanımlayalım (Kategori - Pet ilişkisi)
            modelBuilder.Entity<Pet>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Pets)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);

            // 1. Kategoriler için Başlangıç Verileri (Seed Data)
            var categories = new List<Category>
            {
                new Category { Id = 1, Name = "Kedi" },
                new Category { Id = 2, Name = "Köpek" },
                new Category { Id = 3, Name = "Kuş" },
                new Category { Id = 4, Name = "Tavşan" }
            };
            modelBuilder.Entity<Category>().HasData(categories);

            // 2. Kullanıcılar için Başlangıç Verileri (Seed Data)
            var users = new List<User>
            {
                new User { Id = 1, Username = "admin", Email = "admin@petstore.com", Role = "Admin" },
                new User { Id = 2, Username = "suzan", Email = "suzan@petstore.com", Role = "Müşteri" },
                new User { Id = 3, Username = "halim", Email = "halim@petstore.com", Role = "Müşteri" }
            };
            modelBuilder.Entity<User>().HasData(users);

            // 3. Evcil Hayvanlar için Başlangıç Verileri (Seed Data)
            var pets = new List<Pet>
            {
                new Pet
                {
                    Id = 1,
                    Name = "Pamuk",
                    Species = "Kedi",
                    Breed = "Van Kedisi",
                    Age = "6 Aylık",
                    Gender = "Dişi",
                    Price = 0, // Sahiplendirme ücretsiz
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Bembeyaz tüyleri ve biri mavi, diğeri yeşil gözleriyle tam bir sevgi kelebeği. Çok oyuncudur ve insanlarla arası harikadır.",
                    ImageUrl = "/uploads/van_kedisi.jpg",
                    CategoryId = 1
                },
                new Pet
                {
                    Id = 2,
                    Name = "Duman",
                    Species = "Kedi",
                    Breed = "British Shorthair",
                    Age = "1 Yaşında",
                    Gender = "Erkek",
                    Price = 1500, // Mama/Aşı desteği ücreti
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Kendi halinde, sakin ve uykuyu çok seven gri bir yakışıklı. Kucağa gelmeyi pek sevmez ama yanınızda kıvrılıp yatmaya bayılır.",
                    ImageUrl = "/uploads/british_shorthair.jpg",
                    CategoryId = 1
                },
                new Pet
                {
                    Id = 3,
                    Name = "Milo",
                    Species = "Köpek",
                    Breed = "Golden Retriever",
                    Age = "2 Yaşında",
                    Gender = "Erkek",
                    Price = 0,
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Enerji dolu, çocuklarla ve diğer hayvanlarla mükemmel anlaşan akıllı bir Golden. Top getirme oyununa bayılır.",
                    ImageUrl = "/uploads/golden.jpg",
                    CategoryId = 2
                },
                new Pet
                {
                    Id = 4,
                    Name = "Fıstık",
                    Species = "Kuş",
                    Breed = "Muhabbet Kuşu",
                    Age = "3 Aylık",
                    Gender = "Dişi",
                    Price = 150,
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Yeşil renkli, cıvıl cıvıl öten ve elinize alışkın tatlı bir yavru. 'Cici kuş' demeyi yeni yeni öğreniyor.",
                    ImageUrl = "/uploads/muhabbet_kusu.jpg",
                    CategoryId = 3
                },
                new Pet
                {
                    Id = 5,
                    Name = "Şila",
                    Species = "Köpek",
                    Breed = "Siberian Husky (Sibirya Kurdu)",
                    Age = "1.5 Yaşında",
                    Gender = "Dişi",
                    Price = 0,
                    Status = "Sahiplendirildi", // Bu sahiplenilmiş olarak görünecek
                    Description = "Buz mavisi gözleri ve asil duruşuyla kendine hayran bırakan Şila, soğuk havaları çok sever. Aktif bir aile arıyor.",
                    ImageUrl = "/uploads/husky.jpg",
                    CategoryId = 2
                },
                new Pet
                {
                    Id = 6,
                    Name = "Karamel",
                    Species = "Tavşan",
                    Breed = "Hollanda Lop Tavşanı",
                    Age = "4 Aylık",
                    Gender = "Erkek",
                    Price = 250,
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Uzun kulakları ve kahverengi tüyleriyle çok sevimli bir cüce tavşan. Havuç ve marul yemeye bayılır, evde serbest dolaşmayı sever.",
                    ImageUrl = "/uploads/tavsan.jpg",
                    CategoryId = 4
                },
                new Pet
                {
                    Id = 7,
                    Name = "Limon",
                    Species = "Kuş",
                    Breed = "Kanarya",
                    Age = "1 Yaşında",
                    Gender = "Erkek",
                    Price = 300,
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Sarı tüyleriyle adeta bir güneş gibi parlayan, sabahları harika melodilerle öten çok sağlıklı bir erkek kanarya.",
                    ImageUrl = "/uploads/kanarya.jpg",
                    CategoryId = 3
                },
                new Pet
                {
                    Id = 8,
                    Name = "Çakıl",
                    Species = "Köpek",
                    Breed = "Pug",
                    Age = "1 Yaşında",
                    Gender = "Dişi",
                    Price = 0,
                    Status = "Sahiplendirilmeyi Bekliyor",
                    Description = "Sevimli kırışık yüzü ve tombik vücuduyla tam bir ev köpeği. Apartman hayatına son derece uygundur, çok uysaldır.",
                    ImageUrl = "/uploads/pug.jpg",
                    CategoryId = 2
                },
                new Pet
{
    Id = 9,
    Name = "Yosun",
    Species = "Kuş",
    Breed = "Muhabbet Kuşu",
    Age = "3 Yaşında",
    Gender = "Erkek",
    Price = 0,
    Status = "Sahiplendirilmeyi Bekliyor",
    Description = "Yosun, 3 yaşındaki enerjik ve sosyal bir erkek muhabbet kuşudur. İnsanlarla iletişimi güçlüdür ve canlı bir ortamı sever.",
    ImageUrl = "/uploads/yosun.jpg",
    CategoryId = 3 // Kuş Kategorisi
}
            };
            modelBuilder.Entity<Pet>().HasData(pets);
        }
    }
}
