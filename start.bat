@echo off
TITLE Dashboard Performance H23 - Start Server
color 0B
echo ============================================================
echo  MENJALANKAN DASHBOARD PERFORMANCE H23 (24 JAM / PM2)
echo ============================================================
cd /d "%~dp0"

echo [1/3] Memeriksa instalasi Node.js...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js belum terinstall! Silakan install Node.js terlebih dahulu.
    pause
    exit /b 1
)

echo [2/3] Memastikan dependensi npm terinstall...
if not exist "node_modules" (
    call npm install
)

echo [3/3] Menjalankan server via PM2...
call npx pm2 start ecosystem.config.js
call npx pm2 save

echo.
echo ============================================================
echo  SUKSES! Dashboard Performance H23 Berjalan di Background.
echo  Akses di browser: http://localhost:3000/
echo  Folder upload rapi di: ./uploads/
echo ============================================================
echo.
echo Tekan tombol apa saja untuk menutup jendela ini (Server tetap berjalan 24 jam).
pause >nul
