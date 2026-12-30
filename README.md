# IRPoint Store

Company profile IRPoint Store, Sikuota, dan IRPoint Works. Frontend: React, TypeScript, Vite, Tailwind CSS, Sass. API: NestJS.

## Menjalankan

1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu ganti `IRPOINT_ADMIN_PASSWORD`.
3. `npm run dev` untuk menjalankan web dan API bersama.
4. Buka `http://localhost:5173`.

Dashboard admin ada di `/admin` dan tidak ditampilkan pada navigasi publik. Kontak serta pesan disimpan lokal di folder `data/`. Nomor, email, dan Telegram sengaja kosong sampai diatur lewat admin.

`npm run typecheck` dan `npm run build` untuk verifikasi.

`npm run dev` akan memakai ulang web atau API IRPoint yang sudah aktif. Jika keduanya sudah berjalan, perintah menampilkan alamat web lalu selesai tanpa membuka proses kedua. Jika muncul `EADDRINUSE 127.0.0.1:3001`, periksa prosesnya di PowerShell dengan `netstat -ano -p tcp | findstr :3001`, lalu lihat identitas PID melalui `Get-CimInstance Win32_Process -Filter 'ProcessId = PID'`. Hentikan hanya proses IRPoint lama dengan `Stop-Process -Id PID -Force`.
