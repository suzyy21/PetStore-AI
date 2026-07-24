using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/users")]
    public class UserController : ControllerBase
    {
        private readonly PetStoreDbContext _context;

        public UserController(PetStoreDbContext context)
        {
            _context = context;
        }

        // GET: api/users (Tüm kullanıcıları getirir)
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users.ToListAsync();
            return Ok(users);
        }

        // GET: api/users/5 (Id'ye göre kullanıcı getirir)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }
            return Ok(user);
        }

        // POST: api/users (Kullanıcı oluşturur)
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] User user)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = user.Id }, user);
        }

        // PUT: api/users/5 (Kullanıcı bilgilerini günceller)
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] User userUpdate)
        {
            if (id != userUpdate.Id)
            {
                return BadRequest(new { message = "ID eşleşmiyor." });
            }

            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }

            user.Username = userUpdate.Username;
            user.Email = userUpdate.Email;
            user.Role = userUpdate.Role;

            await _context.SaveChangesAsync();

            return Ok(user);
        }

        // DELETE: api/users/5 (Kullanıcı siler)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Kullanıcı başarıyla silindi." });
        }
    }
}
