@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo =====================================================================
echo              🐾 PetStore 2026 Projesi Kurulum Scripti 🐾
echo =====================================================================
echo.

:: 1. Backend Kurulumu (.NET 8.0)
echo [1/3] Backend (.NET) kuruluyor ve derleniyor...
cd backend
dotnet build
if %errorlevel% neq 0 (
    echo.
    echo ❌ HATA: .NET Backend derlenirken bir sorun oluştu!
    echo Lütfen .NET 8.0 SDK yüklü olduğundan emin olun.
    pause
    exit /b %errorlevel%
)
cd ..
echo.
echo ✅ Backend kurulumu tamamlandı.
echo.

:: 2. Frontend Kurulumu (React + Vite)
echo [2/3] Frontend (React) kütüphaneleri yükleniyor...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo.
    echo ❌ HATA: npm install başarısız oldu!
    echo Lütfen Node.js yüklü olduğundan emin olun.
    pause
    exit /b %errorlevel%
)
cd ..
echo.
echo ✅ Frontend kurulumu tamamlandı.
echo.

:: 3. AI Service Kurulumu (Python + FastAPI)
echo [3/3] AI Servisi (Python) sanal ortamı kuruluyor...

cd ai-service

:: uv.exe kontrolü
if exist "%USERPROFILE%\.local\bin\uv.exe" (
    echo.
    echo ⚡ Bilgisayarınızda Astral UV bulundu! Kurulum UV ile otomatik yapılacak.
    echo.
    "%USERPROFILE%\.local\bin\uv.exe" python install 3.11
    if not exist .venv (
        echo Python sanal ortamı [.venv] oluşturuluyor...
        "%USERPROFILE%\.local\bin\uv.exe" venv
    )
    echo Python kütüphaneleri yükleniyor [requirements.txt]...
    "%USERPROFILE%\.local\bin\uv.exe" pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo.
        echo ❌ HATA: Python kütüphaneleri yüklenemedi!
        cd ..
        pause
        exit /b %errorlevel%
    )
) else (
    :: Klasik Python kontrolü
    where python >nul 2>nul
    if %errorlevel% neq 0 (
        echo.
        echo ⚠️ UYARI: Bilgisayarınızda 'python' veya 'uv' bulunamadı!
        echo AI Servisi [FastAPI] için Python 3.10 veya daha güncel bir sürüm gereklidir.
        echo Lütfen https://www.python.org sitesinden indirip kurun.
        echo Kurulum ekranında "Add Python to PATH" seçeneğini işaretlemeyi unutmayın!
        echo.
        echo Python'ı kurduktan sonra bu setup.bat dosyasını tekrar çalıştırabilirsiniz.
        echo Diğer servisler [Backend ve Frontend] hazırlandı.
        cd ..
        pause
        exit /b 0
    )
    if not exist venv (
        echo Python sanal ortamı [venv] oluşturuluyor...
        python -m venv venv
    )
    echo Python kütüphaneleri yükleniyor [requirements.txt]...
    call venv\Scripts\activate
    pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo.
        echo ❌ HATA: Python kütüphaneleri yüklenemedi!
        cd ..
        pause
        exit /b %errorlevel%
    )
)

cd ..
echo.
echo ✅ AI Servisi kurulumu tamamlandı.
echo.
echo =====================================================================
echo 🎉 KURULUM TAMAMLANDI!
echo =====================================================================
echo.
echo Projeyi başlatmak için 'run.bat' dosyasını çalıştırabilirsiniz.
echo [Not: AI Servisinin çalışması için .env dosyasına Gemini API anahtarınızı girmelisiniz]
echo.
pause
