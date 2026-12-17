Roadmap Pengembangan Fitur - Dapur Nusantara

Tahap 1: Filter Riwayat & Export Data (Selesai)

[x] 1. Filter Riwayat Pesanan (Bulan Ini, Bulan Lalu, Tahun Ini, Custom Tanggal, Status)

[x] 2. Export Riwayat ke CSV (Kolom Tanggal & Waktu terpisah)

Tahap 2: Keamanan & Cadangan Data (Selesai)

[x] 3. Download Backup Data Toko (.xlsx) (Multi-sheet + dukungan link & potongan foto upload di sheet Gambar_Data)

[x] 4. Restore / Import Data Toko (.xlsx)

Tahap 3: Operasional Dapur & Kasir (Selesai)

[x] 5. Cetak Struk / Nota Pesanan (Thermal 58mm / 80mm / PDF)

[x] 6. Notifikasi Suara Pesanan Masuk (Web Audio API + tombol Bel Aktif/Mati)

Tahap 4: Sinkronisasi Multi-Perangkat / Database Cloud (Selesai)

[x] 7. Integrasi Google Sheets via Google Apps Script (google_apps_script.js)

Sinkronisasi dua arah antara index.html, admin.html, dan Google Sheets

Termasuk kolom Alasan Pembatalan & tab Dibatalkan

Tahap 5: Pengembangan Bisnis & Otomatisasi (Rencana Baru)

Prioritas 1 — Kupon Promo / Kode Voucher

[ ] 8. Kelola Kupon di Admin (admin.html)

Tambah, edit, hapus, dan aktif/nonaktifkan kode promo (contoh: HEMAT10, DISKON5RB).

Pilihan tipe diskon: Persentase (%) atau Nominal (Rp), serta pengaturan Minimal Belanja.

[ ] 9. Input Kupon di Keranjang (index.html)

Kolom "Punya Kode Promo?" + tombol Pakai sebelum checkout.

Potongan harga langsung terhitung otomatis dan tertulis di pesan WhatsApp serta Google Sheets.

Prioritas 2 — Import Masal Produk (Excel .xlsx)

[ ] 10. Download Template Excel Produk

Template siap isi dengan kolom: Nama Menu, Kategori, Harga, Waktu Masak, Deskripsi, URL Foto, Judul Varian, Opsi Varian.

[ ] 11. Import Masal Menu (.xlsx)

Upload satu file Excel untuk menambahkan puluhan menu sekaligus ke katalog toko.

Prioritas 3 — Laporan Penjualan & Grafik

[ ] 12. Tab Laporan di Admin (admin.html)

Kartu ringkasan: Omzet Hari Ini, Omzet Bulan Ini, Rata-rata Nilai Order, dan Jumlah Pesanan Selesai.

Grafik tren omzet 7 hari terakhir (Chart.js).

Tabel Top 5 Menu Terlaris berdasarkan jumlah porsi terjual.

Prioritas 4 — Cek Ongkir Otomatis

[ ] 13. Pilihan Skema Ongkir (pilih salah satu sesuai kebutuhan bisnis):

Opsi A — Tarif Flat per Wilayah/Kecamatan (Gratis, cocok untuk kurir toko lokal). Admin mendaftarkan zona & tarif; pelanggan memilih zona saat checkout Delivery.

Opsi B — Integrasi API Kurir Ekspedisi (RajaOngkir / Biteship) (Cocok untuk pengiriman luar kota/frozen food via bridge Google Apps Script).

Prioritas 5 — Pengalaman Pelanggan & Konversi

[ ] 14. Riwayat Pesanan di HP Pelanggan ("Pesan Lagi")

Menyimpan riwayat pesanan di localStorage perangkat pelanggan.

Tombol "Pesan Lagi" untuk memasukkan kembali menu pesanan lama ke keranjang dalam 1 klik (repeat order).

[ ] 15. Label / Badge Menu (Best Seller, Baru, Promo)

Admin dapat memberi tanda khusus seperti 🔥 Best Seller, 🆕 Baru, atau 💸 Promo pada kartu menu di admin.html agar tampil menonjol di index.html.

[ ] 16. Lacak Status Pesanan untuk Pelanggan

Pelanggan dapat memasukkan ID Pesanan atau No. HP di index.html untuk melihat status terbaru dari Google Sheets (Menunggu, Selesai, atau Dibatalkan + alasan).

[ ] 17. Metode Pembayaran QRIS Dinamis & Salin No. Rekening

Admin dapat meng-upload gambar QRIS toko dan info rekening bank di admin.html.

Otomatis tampil di drawer checkout index.html saat pelanggan memilih QRIS / Transfer Bank, lengkap dengan tombol Salin No. Rekening.

[ ] 18. Mode Pre-Order (PO) / Batas Kuota Harian

Pengaturan kuota terbatas per menu (misal: 20 porsi/hari). Saat kuota habis, menu otomatis berubah menjadi Stok Habis.