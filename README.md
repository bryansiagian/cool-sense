# CoolSense | Simulator AC ruang kelas

Next.js App Router, React dan TypeScript. Gunakan Node.js 24 LTS dan npm. Ekstrak semua isi ZIP di root repo sehingga package.json sejajar dengan .git. Di PowerShell jalankan:

```powershell
npm ci
npm run dev
```

Buka http://localhost:3000. Untuk demo produksi hentikan dev (Ctrl+C), lalu jalankan:

```powershell
npm test
npm run build
npm start
```

Tidak perlu .env, database, H200, atau perangkat IoT. Font dibundel lokal. Koneksi diperlukan saat instalasi. Untuk Vercel impor repo dengan preset Next.js dan direktori root ./.

## Demo singkat

1. Pilih GD 525 dan skenario Sebelum kelas. Pukul 07.50 AC mulai mendinginkan untuk jadwal 08.00. Tekan +10 mnt untuk kedatangan 24 penghuni.
2. Pilih Kelas selesai. Tekan +10 mnt sekali, AC masih aktif. Tekan lagi untuk melewati batas tunggu 15 menit. Periksa Riwayat lalu ekspor CSV.
3. Pilih Kelas dibatalkan, lalu coba mode Manual dan sakelar daya. Skenario cepat memulihkan parameter contoh. Reset menghapus log ruang terpilih setelah konfirmasi.
4. Di Energi & ROI, ubah durasi CoolSense dari 7 ke 10 atau 11 jam dan lihat kapan investasi tidak kembali. Biaya tambahan dapat diisi nol.

## Batas simulasi

- Empat ruang virtual independen. Hanya ruang aktif yang berjalan. Berpindah tab atau ruang menjeda waktu. Kecepatan 60× berarti satu menit virtual per detik. Tombol +10 mnt menjalankan sepuluh langkah. Mengedit jam langsung tidak memutar ulang kejadian yang dilewati.
- Jadwal harian satu kelas tanpa lintas tengah malam. Kedatangan dan kepulangan disimulasikan saat waktu melewati awal dan akhir jadwal. Mengubah penghuni memperbarui PIR yang selanjutnya bisa diubah sendiri. Otomatisasi memakai penghuni, PIR, jeda kosong dan jadwal. Target menentukan pendinginan atau siaga.
- Model suhu ilustratif (-0,3°C/menit selama pendinginan, +0,1°C menuju 30°C saat tidak mendinginkan dan suhu di bawah 30°C). CO₂ sintetis dan kelembapan hanya untuk tampilan. Tidak ada inferensi GRU, pembacaan sensor atau kendali fisik.
- Kalkulator mandiri memakai asumsi input, satu perangkat per AC, daya rata-rata yang sama dan biaya perawatan dibagi 12. Hasil adalah estimasi pembeli, bukan keuntungan penjual atau penghematan terukur. Semua harga dapat diubah.
- LocalStorage cool-v1 menyimpan setelan, kalkulator dan 200 aktivitas terakhir setiap ruangan di browser. Tidak ada akun atau pengiriman data ke server aplikasi.
- Kode keputusan dan rumus di app/engine.ts. Antarmuka di app/page.tsx, ilustrasi SVG di app/Room.tsx. Tes di tests/engine.mjs.

## Dokumentasi bantuan AI

Alat yang digunakan untuk membuat MVP ini adalah ChatGPT / Codex. Permintaan pengguna untuk implementasi:

> bisakah anda buatkan web dashboard dengan NextJS untuk simulatornya, berikan file ZIPnya, supaya bisa langsung saya masukkan ke repo local lalu push ke repo

Konteks diskusi mencakup kontrol AC otomatis, sensor virtual, jadwal pendinginan, perbandingan konsumsi, ROI, dan riwayat. Catat perubahan lanjutan, prompt tambahan, dan hasil uji tim secara terpisah.

## Revisi tampilan simulator

Acuan kondisi awal adalah kode MVP pada CoolSense.zip. Tiga gambar dipakai sebagai target desain. Status berikut membandingkan fitur, tanpa memverifikasi klaim kuesioner.

| Poin | Kesesuaian dengan before | Perubahan dan cara cek |
|---|---|---|
| 1. Sensor dan prediksi | Sebagian. CO₂ dan jumlah orang sudah terpisah, tetapi belum ada angka prediksi untuk dibandingkan. | Pilih Sebelum kelas. Bandingkan penghuni kini dan proyeksi +15 menit. Buka Data sensor untuk melihat CO₂ dalam ppm dan penjelasan GRU. |
| 2. Grafik | Berbeda. Versi awal belum memiliki grafik aktual dan prediksi okupansi. | Tekan +10 mnt dua kali. Garis utuh berisi pengamatan simulasi, garis putus-putus berisi proyeksi berbasis jadwal. Riwayat maksimal 30 menit direset saat pindah skenario atau melompat lewat input jam. |
| 3. Pendinginan awal | Sebagian. Sudah ada hitung mundur dan jam mulai, tetapi konteks keputusan tersebar. | Lihat Alasan kontrol AC. Ubah jeda awal, suhu, kelembapan, dan status jadwal. Waktu ditentukan jadwal dan jeda, suhu menentukan pendinginan atau siaga saat AC aktif. Kelembapan hanya informasi. |

Bantuan revisi menggunakan ChatGPT / Codex dengan tiga gambar acuan dan permintaan pengguna “atau kalau misalnya memang saat ini kondisinya sesuai dengan kondisi "before" di gambar, maka tetap juga anda ubah dengan memberikan list/keterangan bahwa ini juga sesuai dengan kondisi gambar”.
