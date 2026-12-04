#!/usr/bin/env bash
# ============================================================
# Script One-Click untuk Menjalankan Dashboard Performance H23 (24 Jam)
# ============================================================

# Berhenti jika ada error
set -e

# Pindah ke direktori tempat skrip ini berada
cd "$(dirname "$0")"

echo "============================================================"
echo " MENJALANKAN DASHBOARD PERFORMANCE H23 (24 JAM / PM2)"
echo "============================================================"

# Cek apakah Node.js terinstall
if ! command -v node &> /dev/null
then
    echo "[ERROR] Node.js belum terinstall! Silakan install Node.js terlebih dahulu."
    exit 1
fi

# Pastikan dependensi npm terinstall
if [ ! -d "node_modules" ]; then
    echo "[INFO] Menginstal dependensi npm..."
    npm install
fi

# Jalankan server menggunakan PM2
echo "[INFO] Menjalankan server via PM2..."
npx pm2 start ecosystem.config.js
npx pm2 save

echo ""
echo "============================================================"
echo " SUKSES! Dashboard Performance H23 Berjalan di Background."
echo " Akses di browser: http://localhost:3000/"
echo " Folder upload rapi di: ./uploads/"
echo "============================================================"
