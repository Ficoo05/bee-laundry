# Bee Laundry — Website & Portal Operasional (UC01–UC21)

Website laundry kiloan berbasis web statis (HTML, CSS, JavaScript murni — tanpa perlu build/instalasi server) yang dirancang ramah pengguna untuk pelanggan maupun pemilik/pegawai laundry.

- **Live Preview (Vercel):** https://bee-laundry.vercel.app

## Fitur Utama

### Halaman Pelanggan (Tanpa Login)
- **Pesan Antar-Jemput Online (UC04)** — pilih paket Reguler/Ekspres, opsi antar-jemput, dan slot kloter Pagi/Sore.
- **Cek Status & Bayar QRIS (UC03 & UC15)** — pantau progres 5 tahap (*Diterima → Antrean → Dicuci → Siap Ambil → Dikembalikan Bersih*) lewat tautan bertoken WhatsApp.
- **Ulasan Terverifikasi ala Shopee** — publik hanya bisa membaca (`#ulasan`). Form rating 1 pesanan = 1 ulasan baru terbuka di dalam nota **setelah cucian selesai dicuci, lunas, dan resmi dikembalikan bersih** ke tangan pelanggan.

### Portal Internal (UC01–UC21)
- **Kasir Manajerial** — terima pesanan online & ongkir, catat walk-in, antrean & serah terima bersih, verifikasi QRIS/tunai, jadwal kloter, buku pelanggan, & balas ulasan.
- **Pegawai Operasional** — tugas kurir antar-jemput kloter, timbang cucian tiba di toko, dan antrean prioritas.
- **Pemilik / Admin** — ringkasan usaha & grafik hari paling ramai Senin–Sabtu, unduh laporan Excel (`.csv`), kelola tarif/ongkir/tanggal merah, akun pegawai, dan balas ulasan 1-klik.
- **Mode Huruf Besar (`Aa / Besar`)** — memudahkan pembacaan di HP maupun laptop.

## Akun Demo Portal Internal
| Peran | Username | Password |
| :--- | :--- | :--- |
| Pemilik / Admin | `pemilik` | `password123` |
| Kasir Manajerial | `kasir` | `password123` |
| Pegawai Operasional | `operasional` | `password123` |

## Struktur Proyek
```text
├── index.html
├── manifest.json
├── vercel.json
├── css/
│   └── styles.css
├── js/
│   ├── icons.js          # Logo, ikon, avatar default, animasi SVG
│   ├── data.js           # Store, localStorage, aturan bisnis & helper
│   ├── views-public.js   # Tampilan publik, tracking 5 tahap & ulasan terverifikasi
│   ├── views-portals.js  # Portal Kasir, Operasional, dan Pemilik
│   └── app.js            # Event handler & logika interaksi
└── assets/               # Foto & ikon 3D aktif
```

## Cara Edit & Jalankan Lokal
1. *Clone* repository ini atau unduh ZIP.
2. Edit file HTML/CSS/JS menggunakan VS Code atau editor favorit.
3. Buka langsung `index.html` di browser (tidak perlu `npm install`).
4. Setelah selesai mengedit, *commit* dan *push* ke branch `main`.
