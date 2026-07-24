using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/orders")]
    public class OrderController : ControllerBase
    {
        private readonly PetStoreDbContext _context;

        public OrderController(PetStoreDbContext context)
        {
            _context = context;
        }

        // GET: api/orders (Tüm siparişleri listeler)
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var orders = await _context.Orders
                .Include(o => o.Pet)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
            return Ok(orders);
        }

        // GET: api/orders/5 (Id'ye göre sipariş detayı getirir)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Pet)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Sipariş bulunamadı." });
            }
            return Ok(order);
        }

        // POST: api/orders (Yeni sipariş oluşturur ve ilgili hayvanın durumunu İncelemede yapar)
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Order order)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Sipariş edilmek istenen evcil hayvanı bulalım
            var pet = await _context.Pets.FindAsync(order.PetId);
            if (pet == null)
            {
                return NotFound(new { message = "Sipariş edilmek istenen evcil hayvan bulunamadı." });
            }

            // Müsaitlik kontrolü (Sadece sahiplendirilmeyi bekleyenler için talep alınabilir)
            if (pet.Status != "Sahiplendirilmeyi Bekliyor")
            {
                return BadRequest(new { message = "Bu evcil hayvan şu anda sahiplenilmeye uygun değil." });
            }

            // Siparişi kaydet (İlk aşamada durum "Beklemede" olacak)
            order.OrderDate = DateTime.Now;
            order.Status = "Beklemede";
            _context.Orders.Add(order);

            // Hayvanın durumunu "İncelemede" olarak güncelleyelim (Başkası talep atamasın)
            pet.Status = "İncelemede";

            await _context.SaveChangesAsync();

            // İlişkili pet verisini içerecek şekilde nesneyi çekip geri dönelim
            var createdOrder = await _context.Orders
                .Include(o => o.Pet)
                .FirstOrDefaultAsync(o => o.Id == order.Id);

            return CreatedAtAction(nameof(GetById), new { id = order.Id }, createdOrder);
        }

        // POST: api/orders/5/approve (Siparişi onaylar ve hayvanı sahiplendirildi yapar)
        [HttpPost("{id}/approve")]
        public async Task<IActionResult> ApproveOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Pet)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Sipariş bulunamadı." });
            }

            if (order.Status != "Beklemede")
            {
                return BadRequest(new { message = "Yalnızca Beklemede olan siparişler onaylanabilir." });
            }

            order.Status = "Onaylandı";
            if (order.Pet != null)
            {
                order.Pet.Status = "Sahiplendirildi";
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Sipariş onaylandı ve sahiplendirme tamamlandı." });
        }

        // POST: api/orders/5/reject (Siparişi reddeder ve hayvanı tekrar sahiplenmeye açar)
        [HttpPost("{id}/reject")]
        public async Task<IActionResult> RejectOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Pet)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Sipariş bulunamadı." });
            }

            if (order.Status != "Beklemede")
            {
                return BadRequest(new { message = "Yalnızca Beklemede olan siparişler reddedilebilir." });
            }

            order.Status = "Reddedildi";
            if (order.Pet != null)
            {
                order.Pet.Status = "Sahiplendirilmeyi Bekliyor";
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Sipariş reddedildi ve hayvan tekrar sahiplenmeye açıldı." });
        }

        // DELETE: api/orders/5 (Siparişi siler/iptal eder ve hayvanın durumunu tekrar boşa çıkarır)
        [HttpDelete("{id}")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound(new { message = "Sipariş bulunamadı." });
            }

            // Siparişe ait evcil hayvanı bulup durumunu tekrar sahiplendirilmeyi bekliyor yapalım
            var pet = await _context.Pets.FindAsync(order.PetId);
            if (pet != null)
            {
                pet.Status = "Sahiplendirilmeyi Bekliyor";
            }

            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Sipariş silindi." });
        }
    }
}
