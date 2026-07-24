using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/categories")]
    public class CategoryController : ControllerBase
    {
        private readonly PetStoreDbContext _context;

        public CategoryController(PetStoreDbContext context)
        {
            _context = context;
        }

        // GET: api/categories (Tüm kategorileri getirir)
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var categories = await _context.Categories.ToListAsync();
            return Ok(categories);
        }

        // GET: api/categories/5 (Id'ye göre kategori getirir)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound(new { message = "Kategori bulunamadı." });
            }
            return Ok(category);
        }

        // POST: api/categories (Kategori oluşturur)
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Category category)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
        }

        // PUT: api/categories/5 (Kategori günceller)
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Category categoryUpdate)
        {
            if (id != categoryUpdate.Id)
            {
                return BadRequest(new { message = "ID eşleşmiyor." });
            }

            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound(new { message = "Kategori bulunamadı." });
            }

            category.Name = categoryUpdate.Name;
            await _context.SaveChangesAsync();

            return Ok(category);
        }

        // DELETE: api/categories/5 (Kategori siler)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound(new { message = "Kategori bulunamadı." });
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Kategori başarıyla silindi." });
        }
    }
}
