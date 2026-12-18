================================================================================

DAPUR NUSANTARA - APLIKASI PESAN MAKANAN ONLINE & ADMIN PANEL

================================================================================



Aplikasi web pemesanan makanan online berbasis HTML, Tailwind CSS, dan

JavaScript yang terintegrasi langsung dengan WhatsApp dan Google Sheets

sebagai database cloud (tanpa perlu server/hosting berbayar).



--------------------------------------------------------------------------------

1. STRUKTUR FILE

--------------------------------------------------------------------------------

- index.html             : Halaman katalog & checkout untuk pelanggan.

- admin.html             : Panel pengelolaan toko, menu, pesanan, kupon & tema.

- laporan.html           : Dashboard laporan penjualan, grafik omzet & top menu.

- google_apps_script.js  : Script jembatan (bridge) ke Google Sheets (Cloud).

- roadmap_fitur.md       : Daftar progres & rencana pengembangan fitur.

- readme.txt             : File panduan ini.



--------------------------------------------------------------------------------

2. FITUR UTAMA

--------------------------------------------------------------------------------

A. HALAMAN PELANGGAN (index.html)

   - Hero Banner Carousel (Slider): Mendukung banner teks default (On/Off),

     slide gambar promo penuh (rekomendasi 1200 x 400 px, rasio 3:1),

     auto-slide, tombol navigasi, & swipe di HP.

   - Katalog Menu Interaktif: Filter kategori, pencarian real-time,

     label/badge menu (Best Seller, Baru, Promo), & estimasi waktu masak.

   - Varian & Catatan: Mendukung pilihan varian (level pedas/ukuran) dengan

     tambahan harga (+nominal) dan catatan khusus per item.

   - Keranjang & Checkout WhatsApp:

     * Pilihan Delivery (Antar) dengan zona & tarif ongkir otomatis.

     * Pilihan Pickup (Ambil Sendiri) dengan multi-cabang.

     * Validasi jadwal pesan minimal sesuai waktu penyiapan makanan.

     * Input kode kupon promo (% / Rp / Gratis Produk).

     * Otomatis menyusun pesan rapi dan mengarahkannya ke WhatsApp toko.



B. PANEL ADMIN (admin.html)

   - Login berbasis PIN (PIN default: 1234, dapat diubah di Pengaturan Toko).

   - Notifikasi suara (Bel) & toast real-time saat pesanan baru masuk

     (instan lintas-tab + auto-polling Google Sheets setiap 10 detik).

   - Kelola Menu: Tambah/edit/hapus menu, ubah status Tersedia/Habis,

     label/badge menu, varian berbayar, & Import Masal dari Excel (.xlsx).

   - Kompres Gambar Otomatis: Setiap upload Logo, Foto Menu, & Slide Banner

     otomatis dikompres agar ringan & hemat memori browser.

   - Manajemen Pesanan: Tab Pesanan Masuk, Selesai, Dibatalkan (dengan alasan

     pembatalan), Riwayat Pesanan (filter periode & status), Export CSV,

     dan Cetak Struk / Nota (thermal / PDF).

   - Kelola Kupon Promo: Tipe persen, nominal, atau gratis produk; lengkap

     dengan minimal belanja, batas kuota, tanggal kedaluwarsa, & hari berlaku.

   - Pengaturan Toko: Nama toko, nomor WA, PIN Admin, cabang pickup, zona

     ongkir, jadwal operasional harian, logo, warna tema, & slide banner.

   - Backup & Restore Excel (.xlsx): Simpan & pulihkan seluruh data toko

     dalam satu file Excel (aman dari batas karakter sel Excel).



C. DASHBOARD LAPORAN (laporan.html)

   - Ringkasan Omzet Hari Ini, Omzet Bulan Ini, Rata-rata Nilai Order, dan

     Total Pesanan Selesai.

   - Grafik tren omzet 7 hari terakhir (Chart.js).

   - Tabel Top 5 Menu Terlaris berdasarkan jumlah porsi terjual.

   - Mengambil data dari sheet "Laporan" (arsip permanen tetap aman meski

     pesanan dihapus dari sheet operasional Admin).



D. SINKRONISASI CLOUD (google_apps_script.js)

   - Sheet "Pesanan"    : Data pesanan aktif di panel Admin.

   - Sheet "Laporan"    : Arsip permanen seluruh pesanan untuk laporan.

   - Sheet "Pengaturan" : Menyimpan menu, kategori, kupon, logo, banner,

                          tema, & pengaturan toko agar tampil sama di semua

                          perangkat/HP pelanggan.



--------------------------------------------------------------------------------

3. CARA PASANG GOOGLE SHEETS (CLOUD SYNC)

--------------------------------------------------------------------------------

1. Buat Google Spreadsheet baru di Google Drive.

2. Klik menu Extensions -> Apps Script.

3. Hapus kode bawaan, lalu salin seluruh isi file google_apps_script.js.

4. Simpan (Ctrl + S).

5. Klik Deploy -> New deployment -> pilih jenis "Web app":

   - Execute as      : Me

   - Who has access  : Anyone

6. Klik Deploy, salin URL Web App yang berakhir dengan /exec.

7. Buka admin.html -> Login -> tab Pengaturan Toko -> kotak

   "Sinkronisasi Cloud (Google Sheets)" -> tempel URL -> klik

   "Simpan URL Cloud".

8. Klik tombol "Kirim Data Toko (Menu, Banner, Kupon) ke Cloud" satu kali

   agar seluruh data lokal Anda langsung tersinkron ke Google Sheets.



Catatan: Setiap kali mengubah kode google_apps_script.js, lakukan

Deploy -> Manage deployments -> Edit -> New version -> Deploy.



--------------------------------------------------------------------------------

4. INFORMASI DEFAULT

--------------------------------------------------------------------------------

- PIN Login Admin Default : 1234

- Rekomendasi Banner      : 1200 x 400 px (rasio 3:1, JPG/PNG/WebP)

- Hosting Gratis          : GitHub Pages (cukup upload file HTML ke repo)



================================================================================