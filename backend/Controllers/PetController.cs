using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/pets")]
    public class PetController : ControllerBase
    {
        private readonly PetStoreDbContext _context;
        private readonly IWebHostEnvironment _env;

        public PetController(PetStoreDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // GET: api/pets (Tüm petleri filtreleme, arama, sıralama ve sayfalama ile listeleme)
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? species = null,
            [FromQuery] string? status = null,
            [FromQuery] string? breed = null,
            [FromQuery] string? search = null,
            [FromQuery] string? sortBy = null,
            [FromQuery] bool isAscending = true,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 6)
        {
            var query = _context.Pets.AsQueryable();

            // 1. Filtrelemeler
            if (!string.IsNullOrEmpty(species))
            {
                query = query.Where(p => p.Species.ToLower() == species.ToLower());
            }

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(p => p.Status.ToLower() == status.ToLower());
            }

            if (!string.IsNullOrEmpty(breed))
            {
                query = query.Where(p => p.Breed.ToLower() == breed.ToLower());
            }

            // 2. Arama (İsim, Cins veya Açıklamada geçen kelimeler)
            if (!string.IsNullOrEmpty(search))
            {
                var searchLower = search.ToLower();
                query = query.Where(p => p.Name.ToLower().Contains(searchLower) ||
                                         p.Breed.ToLower().Contains(searchLower) ||
                                         p.Description.ToLower().Contains(searchLower));
            }

            // 3. Sıralama
            if (!string.IsNullOrEmpty(sortBy))
            {
                if (sortBy.ToLower() == "price")
                {
                    query = isAscending ? query.OrderBy(p => p.Price) : query.OrderByDescending(p => p.Price);
                }
                else if (sortBy.ToLower() == "name")
                {
                    query = isAscending ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name);
                }
            }
            else
            {
                // Varsayılan olarak en son eklenen petler en üstte görünsün
                query = query.OrderByDescending(p => p.Id);
            }

            // 4. Sayfalama (Pagination)
            var totalCount = await query.CountAsync();
            var pets = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            // Sonuçları sayfalama meta bilgileriyle birlikte dönelim
            return Ok(new
            {
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize),
                Items = pets
            });
        }

        // GET: api/pets/all-raw (Sayfalama ve filtreleme olmadan tüm petleri listeler - AI servisinin RAG için verileri çekmesinde kullanılacak)
        [HttpGet("all-raw")]
        public async Task<IActionResult> GetAllRaw()
        {
            var pets = await _context.Pets.ToListAsync();
            return Ok(pets);
        }

        // GET: api/pets/5 (Id'ye göre tek bir pet detayı getirir)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var pet = await _context.Pets.FindAsync(id);
            if (pet == null)
            {
                return NotFound(new { message = $"{id} numaralı evcil hayvan bulunamadı." });
            }
            return Ok(pet);
        }

        // POST: api/pets (Yeni evcil hayvan ekler)
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Pet pet)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Kategori kontrolü
            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == pet.CategoryId);
            if (!categoryExists)
            {
                return BadRequest(new { message = "Geçersiz Kategori ID." });
            }

            _context.Pets.Add(pet);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = pet.Id }, pet);
        }

        // PUT: api/pets/5 (Evcil hayvan bilgilerini günceller)
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Pet petUpdate)
        {
            if (id != petUpdate.Id)
            {
                return BadRequest(new { message = "ID eşleşmiyor." });
            }

            var pet = await _context.Pets.FindAsync(id);
            if (pet == null)
            {
                return NotFound(new { message = "Evcil hayvan bulunamadı." });
            }

            // Kategori kontrolü
            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == petUpdate.CategoryId);
            if (!categoryExists)
            {
                return BadRequest(new { message = "Geçersiz Kategori ID." });
            }

            pet.Name = petUpdate.Name;
            pet.Species = petUpdate.Species;
            pet.Breed = petUpdate.Breed;
            pet.Age = petUpdate.Age;
            pet.Gender = petUpdate.Gender;
            pet.Price = petUpdate.Price;
            pet.Status = petUpdate.Status;
            pet.Description = petUpdate.Description;
            pet.CategoryId = petUpdate.CategoryId;
            
            // Eğer yeni bir ImageUrl geldiyse ve boş değilse güncelle
            if (!string.IsNullOrEmpty(petUpdate.ImageUrl))
            {
                pet.ImageUrl = petUpdate.ImageUrl;
            }

            await _context.SaveChangesAsync();
            return Ok(pet);
        }

        // DELETE: api/pets/5 (Evcil hayvanı siler)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var pet = await _context.Pets.FindAsync(id);
            if (pet == null)
            {
                return NotFound(new { message = "Evcil hayvan bulunamadı." });
            }

            _context.Pets.Remove(pet);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Evcil hayvan silindi." });
        }

        // POST: api/pets/5/upload-image (Evcil hayvana resim yükler)
        [HttpPost("{id}/upload-image")]
        public async Task<IActionResult> UploadImage(int id, IFormFile file)
        {
            var pet = await _context.Pets.FindAsync(id);
            if (pet == null)
            {
                return NotFound(new { message = "Evcil hayvan bulunamadı." });
            }

            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "Geçersiz dosya." });
            }

            // Dosya uzantısını kontrol edelim (sadece resim formatları)
            var extension = Path.GetExtension(file.FileName).ToLower();
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            if (!allowedExtensions.Contains(extension))
            {
                return BadRequest(new { message = "Yalnızca JPG, JPEG, PNG ve WEBP formatları desteklenir." });
            }

            // wwwroot/uploads klasörünün varlığını kontrol edelim, yoksa oluşturalım
            var uploadsFolder = Path.Combine(_env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            // Benzersiz bir dosya adı üretelim
            var fileName = $"pet_{id}_{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            // Dosyayı kaydedelim
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Veritabanındaki resim adresini güncelleyelim
            pet.ImageUrl = $"/uploads/{fileName}";
            await _context.SaveChangesAsync();

            return Ok(new { imageUrl = pet.ImageUrl });
        }
    }
}
