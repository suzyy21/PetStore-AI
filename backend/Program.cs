using Microsoft.EntityFrameworkCore;
using backend.Data;

var builder = WebApplication.CreateBuilder(args);

// DbContext ve SQLite bağlantısını ayarlayalım
builder.Services.AddDbContext<PetStoreDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=petstore.db"));

// CORS politikasını ekleyelim (React frontend ve Python AI servisinin API'ye erişebilmesi için)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Minimal API yerine Controller desteğini ekleyelim
builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Veritabanının otomatik oluşturulmasını ve seed verilerinin yüklenmesini sağlayalım (EnsureCreated)
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<PetStoreDbContext>();
        // Eğer veritabanı yoksa oluşturur ve OnModelCreating'deki HasData seed verilerini yükler
        context.Database.EnsureCreated();
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Veritabanı oluşturulurken bir hata oluştu.");
    }
}

// Swagger ve Swagger UI'ı aktifleştirelim (Her ortamda açık olsun ki test kolaylaşsın)
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Pet Store API v1");
    c.RoutePrefix = "swagger"; // http://localhost:PORT/swagger adresinden erişilebilir
});

// CORS politikasını aktifleştirelim
app.UseCors("AllowAll");

// Yüklenen resimleri web üzerinden sunabilmek için statik dosya desteği
app.UseStaticFiles();

// HTTPS yönlendirmesini yerel testlerde sorun yaşamamak için kapalı veya açık tutabiliriz. Geliştirme için yönlendirmeyi opsiyonel yapalım.
// app.UseHttpsRedirection();

// Controller yönlendirmelerini aktif edelim
app.MapControllers();

app.Run();

