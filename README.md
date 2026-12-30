# Bee Laundry

Website layanan laundry kiloan berbasis web yang dirancang untuk mempermudah pemesanan pelanggan serta menata operasional harian, antrean, pembayaran, antar-jemput kloter, dan pelaporan usaha secara terpusat.

- **Website:** https://bee-laundry.vercel.app

## Tentang Proyek

Proyek ini dikembangkan untuk mata kuliah **Transformasi Digital Kelas A (2026/2027)**, Program Studi Sistem Informasi, Fakultas Komunikasi dan Informatika, Universitas Muhammadiyah Surakarta.

**Kelompok MWC:**
- Fico Ardiansyah (`L300240002`)
- Muhammad Faris Naufal (`L300240003`)
- Ihsan Rizky Sugiyo (`L300240005`)
- Arseta Oktavio Kurniama (`L300240010`)

## Permasalahan yang Diselesaikan

1. **Pengelolaan antrean dan prioritas pengerjaan** — menggantikan urutan kerja berbasis ingatan atau catatan manual dengan daftar antrean terurut berdasarkan tenggat jatuh tempo, jenis paket, dan waktu masuk.
2. **Pencatatan pembayaran dan tunggakan** — mengintegrasikan tagihan akhir dari berat aktual, status pelunasan tunai maupun QRIS, jejak verifikasi, dan rekap tagihan belum dibayar.
3. **Pelacakan identitas dan status cucian** — menghubungkan setiap pesanan dengan ID unik, label fisik per kantong, pencarian cepat, serta tautan pemantauan status mandiri bagi pelanggan.
4. **Kemudahan akses dan koordinasi antar-jemput** — menyediakan pemesanan online tanpa akun dengan penjadwalan kloter Pagi dan Sore yang terkelola terpusat.

## Layanan & Ketentuan Operasional

- **Paket Reguler:** Rp6.000/kg dengan estimasi selesai 72 jam.
- **Paket Ekspres:** Rp10.000/kg dengan estimasi selesai 24 jam dan prioritas pengerjaan.
- **Penimbangan Aktual:** tanpa batas minimum berat; tagihan dihitung dari hasil timbangan di toko.
- **Antar-Jemput Kloter:** Kloter Pagi (`07.00–08.30`) dan Kloter Sore (`16.30–18.00`), maksimal 3 tujuan per kloter. Ongkir gratis untuk jarak 0–2 km, Rp3.000 untuk jarak >2–5 km, dan di atas 5 km belum dilayani.
- **Hari Operasional:** Senin–Sabtu (Minggu dan tanggal merah tutup).

## Peran Pengguna & Fitur Utama

### Pelanggan (Tanpa Login)
- Mengajukan penjemputan laundry secara online tanpa membuat akun dan tanpa menaksir berat awal.
- Memantau rincian pesanan, label kantong, berat aktual, tagihan, dan progres pengerjaan melalui tautan unik bertoken dari WhatsApp.
- Melakukan pembayaran penuh melalui QRIS dan mengunggah bukti transfer.
- Memberikan ulasan terverifikasi setelah cucian selesai dicuci, lunas, dan dikembalikan bersih.

### Kasir Manajerial
- Memeriksa jarak alamat, menetapkan ongkir, dan mengonfirmasi permintaan penjemputan online.
- Mencatat pesanan langsung di toko (*walk-in*) beserta kode label fisik per kantong.
- Memverifikasi bukti pembayaran QRIS, mencatat pelunasan tunai, serta memproses koreksi atau pembatalan sesuai ketentuan.
- Mengatur jadwal kloter pengantaran dan menyelesaikan serah terima cucian yang telah lunas.
- Mencari riwayat pelanggan dan membalas ulasan pelanggan.

### Pegawai Operasional
- Menjalankan daftar tugas antar-jemput per kloter (pengantaran didahulukan sebelum penjemputan) dan memperbarui status perjalanan lapangan.
- Menimbang cucian jemputan yang tiba di toko dan menginput berat aktual beserta jumlah kantong.
- Mengelola urutan antrean prioritas dan memperbarui status pengerjaan cucian.

### Pemilik / Admin
- Memantau ringkasan usaha harian: pesanan aktif, total tagihan, uang masuk lunas, dan tagihan belum dibayar.
- Menganalisis rata-rata kilogram cucian per hari (Senin–Sabtu) selama empat minggu terakhir untuk mendukung perencanaan jadwal pegawai.
- Melihat rekap transaksi dan mengekspor laporan dalam format Excel (`.csv`).
- Mengelola tarif layanan, ketentuan ongkir, kapasitas dan cut-off kloter, kalender hari libur, serta akun pegawai.
