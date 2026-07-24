@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo =====================================================================
echo              🐾 PetStore 2026 Projesi Başlatıcı 🐾
echo =====================================================================
echo.
echo Bu script tüm servisleri (Backend, AI, Frontend) başlatacaktır.
echo Servisler ayrı pencerelerde açılacaktır, kapatmak için pencereleri kapatabilirsiniz.
echo.

:: 1. Backend API Başlatılıyor
echo [1/3] Backend API başlatılıyor (Port: 5141)...
start "🐾 PetStore - .NET Backend API" cmd /k "cd backend && dotnet run --launch-profile http"
timeout /t 3 >nul

:: 2. AI Service Başlatılıyor
echo [2/3] AI Servisi (FastAPI) başlatılıyor (Port: 8000)...
if exist ai-service\.venv\Scripts\python.exe (
    start "🤖 PetStore - Python AI Service" cmd /k "cd ai-service && call .venv\Scripts\activate && python main.py"
) else if exist ai-service\venv\Scripts\python.exe (
    start "🤖 PetStore - Python AI Service" cmd /k "cd ai-service && call venv\Scripts\activate && python main.py"
) else (
    echo.
    echo ⚠️ UYARI: Python sanal ortamı [.venv veya venv] bulunamadı. AI Servisi başlatılamadı.
    echo Lütfen önce 'setup.bat' dosyasını çalıştırın.
    echo.
)
timeout /t 2 >nul

:: 3. Frontend Başlatılıyor ve Tarayıcıda Açılıyor
echo [3/3] Frontend (React Web) başlatılıyor (Port: 5173)...
start "💻 PetStore - React Frontend" cmd /k "cd frontend && npm run dev -- --open"

echo.
echo =====================================================================
echo 🎉 Tüm servisler başlatıldı! Tarayıcınız otomatik olarak açılacaktır.
echo Tarayıcı açılmazsa şu adrese gidin: http://localhost:5173
echo =====================================================================
echo.
pause
