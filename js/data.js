/* ==========================================================================
   Bee Laundry — Penyimpanan Data & Aturan Bisnis
   ========================================================================== */

const FONT_PREF_KEY = 'bee_laundry_large_text_v1';

const Store = {
  state: null,
  offline: false,

  getFontPref() {
    try { return localStorage.getItem(FONT_PREF_KEY) === '1'; } catch (e) { return false; }
  },

  saveFontPref(val) {
    try { localStorage.setItem(FONT_PREF_KEY, val ? '1' : '0'); } catch (e) {}
  },

  applyState(nextState) {
    if (!nextState) return;
    this.state = nextState;
    if (this.state.pengaturan) {
      this.state.pengaturan.largeText = this.getFontPref();
    }
  },

  async init(token = '') {
    const qs = token ? `?token=${encodeURIComponent(token)}` : '';
    try {
      const res = await fetch(`/api/bootstrap${qs}`, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store'
      });
      const json = await res.json();
      if (!res.ok || !json.ok || !json.state) {
        throw new Error((json && json.error) || `HTTP ${res.status}`);
      }
      this.offline = false;
      this.applyState(json.state);
      return { ok: true };
    } catch (err) {
      console.warn('[Store.init] Gagal memuat dari /api/bootstrap, memakai data fallback lokal:', err);
      this.offline = true;
      this.applyState(this.createSeed());
      return { ok: false, error: err.message || 'Gagal terhubung ke server database' };
    }
  },

  async auth(action, payload = {}) {
    const res = await fetch('/api/auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    });
    const json = await res.json().catch(() => ({ ok: false, error: 'Respons server tidak valid' }));
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || `HTTP ${res.status}` };
    }
    this.offline = false;
    this.applyState(json.state);
    return { ok: true, user: json.user };
  },

  async action(action, payload = {}) {
    const res = await fetch('/api/action', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload })
    });
    const json = await res.json().catch(() => ({ ok: false, error: 'Respons server tidak valid' }));
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || `HTTP ${res.status}` };
    }
    this.offline = false;
    this.applyState(json.state);
    return { ok: true, result: json.result || {} };
  },

  save() {
    // Disimpan ke Supabase melalui Store.action(); hanya preferensi ukuran huruf yang disimpan lokal.
    if (this.state && this.state.pengaturan) {
      this.saveFontPref(!!this.state.pengaturan.largeText);
    }
  },

  async resetDemo() {
    await this.init();
  },

  toDateKey(d) {
    const dt = d instanceof Date ? d : new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  },

  daysAgo(n, h = 9, m = 0) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  },

  calcDeadline(startIso, slaJam, holidays = []) {
    const holSet = new Set((holidays || []).map(x => x.tanggal));
    const dt = new Date(startIso);
    let rem = Number(slaJam) || 72;
    while (rem > 0) {
      dt.setHours(dt.getHours() + 1);
      if (dt.getDay() !== 0 && !holSet.has(this.toDateKey(dt))) rem--;
    }
    return dt.toISOString();
  },

  createSeed() {
    const todayKey = this.toDateKey(new Date());
    const tom = new Date(); tom.setDate(tom.getDate() + 1);
    const tomorrowKey = this.toDateKey(tom);

    const pengaturan = {
      namaToko: 'Bee Laundry',
      batasGratisKm: 2,
      ongkirJauh: 3000,
      maksJarakKm: 5,
      kapasitasKloter: 3,
      cutoffPagi: '06:30',
      cutoffSore: '16:00',
      largeText: false,
      hariLibur: [
        { id: 1, tanggal: '2026-12-25', keterangan: 'Hari Raya Natal' },
        { id: 2, tanggal: '2027-01-01', keterangan: 'Tahun Baru Masehi' }
      ]
    };

    const layanan = [
      { id: 1, nama: 'Reguler', tarif: 6000, slaJam: 72, aktif: true },
      { id: 2, nama: 'Ekspres', tarif: 10000, slaJam: 24, aktif: true }
    ];

    // Akun Internal (role: 'kasir_manajerial' | 'operasional' | 'pemilik')
    const users = [
      { id: 1, nama: 'Ibu Hendrawati', username: 'pemilik', password: 'password123', role: 'pemilik', roleLabel: 'Pemilik / Admin', aktif: true },
      { id: 2, nama: 'Mbak Siti', username: 'kasir', password: 'password123', role: 'kasir_manajerial', roleLabel: 'Kasir Manajerial', aktif: true },
      { id: 3, nama: 'Mas Riko', username: 'operasional', password: 'password123', role: 'operasional', roleLabel: 'Pegawai Operasional', aktif: true }
    ];

    const pelanggan = [
      { id: 1, nama: 'Rina Kusuma', wa: '6281234500001', alamat: 'Jl. Merpati No. 14, Pabelan' },
      { id: 2, nama: 'Pak Budi Santoso', wa: '6281234500002', alamat: 'Perum Griya Indah Blok B2' },
      { id: 3, nama: 'Ibu Wulandari', wa: '6281234500003', alamat: 'Jl. A. Yani Gg. Melati No. 7' },
      { id: 4, nama: 'Mas Dimas Pratama', wa: '6281234500004', alamat: 'Kos Putra Cendana Kamar 12' },
      { id: 5, nama: 'Kak Nabila Putri', wa: '6281234500005', alamat: 'Kos Putri Anggrek No. 5' },
      { id: 6, nama: 'Ibu Ratna Dewi', wa: '6281234500006', alamat: 'Jl. Slamet Riyadi No. 88' }
    ];

    const kloter = [
      { id: 1, tanggal: todayKey, sesi: 'pagi', jam: '07.00–08.30', kapasitas: 3, status: 'selesai' },
      { id: 2, tanggal: todayKey, sesi: 'sore', jam: '16.30–18.00', kapasitas: 3, status: 'terbuka' },
      { id: 3, tanggal: tomorrowKey, sesi: 'pagi', jam: '07.00–08.30', kapasitas: 3, status: 'terbuka' },
      { id: 4, tanggal: tomorrowKey, sesi: 'sore', jam: '16.30–18.00', kapasitas: 3, status: 'terbuka' }
    ];

    const pesanan = [];
    let seq = 101;
    const weights = { 1: 11, 2: 9, 3: 13, 4: 10.5, 5: 17, 6: 21 };

    // Data transaksi 4 minggu terakhir (Senin-Sabtu)
    for (let d = 26; d >= 1; d--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - d);
      const dow = dt.getDay();
      if (dow === 0) continue;
      const base = weights[dow] || 10;
      const v = ((d * 5) % 4) - 1.5;
      const kg1 = Math.max(3, Math.round((base * 0.55 + v * 0.4) * 2) / 2);
      const kg2 = Math.max(2.5, Math.round((base * 0.45 - v * 0.2) * 2) / 2);
      [kg1, kg2].forEach((kg, idx) => {
        const cust = pelanggan[(seq + idx) % pelanggan.length];
        const lay = (seq % 3 === 0) ? layanan[1] : layanan[0];
        const biaya = Math.round(kg * lay.tarif);
        const dibuat = this.daysAgo(d, 8 + idx * 3, 15);
        const selesai = this.daysAgo(Math.max(1, d - 1), 15, 20);
        const kode = `BEE-${String(seq).padStart(6, '0')}`;
        pesanan.push({
          id: seq, kode, token: `tok-${seq}-bee`,
          pelangganId: cust.id, namaPelanggan: cust.nama, noWa: cust.wa, alamat: cust.alamat, catatanLokasi: '',
          layananId: lay.id, namaPaket: lay.nama, tarifPerKg: lay.tarif, slaJam: lay.slaJam,
          jalurOrder: idx === 1 ? 'online' : 'walk_in',
          jenisAntarJemput: idx === 1 ? 'jemput_antar' : 'ambil_sendiri',
          jarakKm: idx === 1 ? 1.5 : 0,
          kloterJemputId: null, kloterAntarId: null,
          statusAntarJemput: idx === 1 ? 'sudah_diantar' : 'sudah_diambil',
          beratAktual: kg, jumlahKantong: kg >= 6 ? 2 : 1,
          kantong: kg >= 6 ? [`${kode}-1`, `${kode}-2`] : [`${kode}-1`],
          biayaLaundry: biaya, biayaOngkir: 0, totalTagihan: biaya,
          statusPengerjaan: 'selesai', statusPembayaran: 'lunas',
          metodeBayar: idx === 1 ? 'qris' : 'tunai',
          buktiQrisNominal: idx === 1 ? biaya : null, buktiQrisWaktu: idx === 1 ? selesai : null,
          alasanTolakBayar: '', alasanBatal: '',
          dibuatPada: dibuat, waktuDiterima: dibuat,
          tenggatSelesai: this.calcDeadline(dibuat, lay.slaJam, pengaturan.hariLibur),
          waktuLunas: selesai, waktuSelesai: selesai,
          logs: [
            { waktu: dibuat, pelaku: 'Mbak Siti', ket: 'Pesanan diterima & masuk antrean' },
            { waktu: selesai, pelaku: idx === 1 ? 'Mas Riko' : 'Mbak Siti', ket: idx === 1 ? 'Lunas & cucian bersih sudah diantar ke pelanggan' : 'Lunas & cucian bersih sudah diserahkan di toko' }
          ]
        });
        seq++;
      });
    }

    const t0800 = this.daysAgo(0, 8, 5);
    const t0830 = this.daysAgo(0, 8, 30);
    const t0915 = this.daysAgo(0, 9, 15);
    const t1000 = this.daysAgo(0, 10, 0);
    const t1040 = this.daysAgo(0, 10, 40);
    const t1110 = this.daysAgo(0, 11, 10);

    // 1. Rina Kusuma — Siap Ambil + Bukti QRIS Menunggu Verifikasi
    const id1 = seq++; const k1 = `BEE-${String(id1).padStart(6, '0')}`;
    pesanan.push({
      id: id1, kode: k1, token: `tok-${id1}-rina`,
      pelangganId: 1, namaPelanggan: 'Rina Kusuma', noWa: '6281234500001',
      alamat: 'Jl. Merpati No. 14, Pabelan', catatanLokasi: 'Depan pagar hijau',
      layananId: 1, namaPaket: 'Reguler', tarifPerKg: 6000, slaJam: 72,
      jalurOrder: 'online', jenisAntarJemput: 'jemput_antar', jarakKm: 3.0,
      kloterJemputId: 1, kloterAntarId: null, statusAntarJemput: 'tiba_di_toko',
      beratAktual: 4, jumlahKantong: 2, kantong: [`${k1}-1`, `${k1}-2`],
      biayaLaundry: 24000, biayaOngkir: 3000, totalTagihan: 27000,
      statusPengerjaan: 'siap_ambil', statusPembayaran: 'menunggu_verifikasi',
      metodeBayar: 'qris', buktiQrisNominal: 27000, buktiQrisWaktu: t1040,
      alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t0800, waktuDiterima: t0830,
      tenggatSelesai: this.calcDeadline(t0830, 72, pengaturan.hariLibur),
      waktuLunas: null, waktuSelesai: null,
      logs: [
        { waktu: t0800, pelaku: 'Pelanggan', ket: 'Pesan jemput online (Kloter Pagi)' },
        { waktu: t0830, pelaku: 'Mas Riko', ket: 'Tiba di toko & ditimbang 4 kg (2 kantong)' },
        { waktu: t1000, pelaku: 'Mas Riko', ket: 'Cucian selesai & Siap Ambil' },
        { waktu: t1040, pelaku: 'Pelanggan', ket: 'Mengunggah bukti QRIS Rp 27.000' }
      ]
    });

    // 2. Kak Nabila — Pesanan Online Menunggu Konfirmasi
    const id2 = seq++; const k2 = `BEE-${String(id2).padStart(6, '0')}`;
    pesanan.push({
      id: id2, kode: k2, token: `tok-${id2}-nabila`,
      pelangganId: 5, namaPelanggan: 'Kak Nabila Putri', noWa: '6281234500005',
      alamat: 'Kos Putri Anggrek No. 5, Belakang Kampus', catatanLokasi: 'Keranjang depan kamar 5',
      layananId: 1, namaPaket: 'Reguler', tarifPerKg: 6000, slaJam: 72,
      jalurOrder: 'online', jenisAntarJemput: 'jemput_antar', jarakKm: null,
      kloterJemputId: 2, kloterAntarId: null, statusAntarJemput: 'menunggu_konfirmasi',
      beratAktual: null, jumlahKantong: 0, kantong: [],
      biayaLaundry: null, biayaOngkir: 0, totalTagihan: null,
      statusPengerjaan: 'menunggu_konfirmasi', statusPembayaran: 'belum_bayar',
      metodeBayar: null, buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t1110, waktuDiterima: null, tenggatSelesai: null, waktuLunas: null, waktuSelesai: null,
      logs: [{ waktu: t1110, pelaku: 'Pelanggan', ket: 'Mengajukan jemput online (Kloter Sore)' }]
    });

    // 3. Mas Dimas — Tiba di Toko, Menunggu Timbang
    const id3 = seq++; const k3 = `BEE-${String(id3).padStart(6, '0')}`;
    pesanan.push({
      id: id3, kode: k3, token: `tok-${id3}-dimas`,
      pelangganId: 4, namaPelanggan: 'Mas Dimas Pratama', noWa: '6281234500004',
      alamat: 'Kos Putra Cendana Kamar 12', catatanLokasi: 'Titip pos satpam',
      layananId: 1, namaPaket: 'Reguler', tarifPerKg: 6000, slaJam: 72,
      jalurOrder: 'online', jenisAntarJemput: 'jemput_saja', jarakKm: 1.4,
      kloterJemputId: 1, kloterAntarId: null, statusAntarJemput: 'tiba_di_toko',
      beratAktual: null, jumlahKantong: 0, kantong: [],
      biayaLaundry: null, biayaOngkir: 0, totalTagihan: null,
      statusPengerjaan: 'menunggu_timbang', statusPembayaran: 'belum_bayar',
      metodeBayar: null, buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t0800, waktuDiterima: t0830, tenggatSelesai: null, waktuLunas: null, waktuSelesai: null,
      logs: [
        { waktu: t0800, pelaku: 'Mbak Siti', ket: 'Pesanan online diterima (Gratis ongkir 1,4 km)' },
        { waktu: t0830, pelaku: 'Mas Riko', ket: 'Cucian tiba di toko, menunggu ditimbang' }
      ]
    });

    // 4. Pak Budi — Dalam Antrean Ekspres
    const id4 = seq++; const k4 = `BEE-${String(id4).padStart(6, '0')}`;
    pesanan.push({
      id: id4, kode: k4, token: `tok-${id4}-budi`,
      pelangganId: 2, namaPelanggan: 'Pak Budi Santoso', noWa: '6281234500002',
      alamat: 'Perum Griya Indah Blok B2', catatanLokasi: '',
      layananId: 2, namaPaket: 'Ekspres', tarifPerKg: 10000, slaJam: 24,
      jalurOrder: 'walk_in', jenisAntarJemput: 'ambil_sendiri', jarakKm: 0,
      kloterJemputId: null, kloterAntarId: null, statusAntarJemput: 'tidak_ada',
      beratAktual: 3.5, jumlahKantong: 1, kantong: [`${k4}-1`],
      biayaLaundry: 35000, biayaOngkir: 0, totalTagihan: 35000,
      statusPengerjaan: 'dalam_antrean', statusPembayaran: 'belum_bayar',
      metodeBayar: null, buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t0915, waktuDiterima: t0915,
      tenggatSelesai: this.calcDeadline(t0915, 24, pengaturan.hariLibur),
      waktuLunas: null, waktuSelesai: null,
      logs: [{ waktu: t0915, pelaku: 'Mbak Siti', ket: 'Pesanan walk-in dicatat (3,5 kg Ekspres)' }]
    });

    // 5. Ibu Wulandari — Dalam Proses
    const id5 = seq++; const k5 = `BEE-${String(id5).padStart(6, '0')}`;
    pesanan.push({
      id: id5, kode: k5, token: `tok-${id5}-wulan`,
      pelangganId: 3, namaPelanggan: 'Ibu Wulandari', noWa: '6281234500003',
      alamat: 'Jl. A. Yani Gg. Melati No. 7', catatanLokasi: '',
      layananId: 1, namaPaket: 'Reguler', tarifPerKg: 6000, slaJam: 72,
      jalurOrder: 'walk_in', jenisAntarJemput: 'ambil_sendiri', jarakKm: 0,
      kloterJemputId: null, kloterAntarId: null, statusAntarJemput: 'tidak_ada',
      beratAktual: 5, jumlahKantong: 2, kantong: [`${k5}-1`, `${k5}-2`],
      biayaLaundry: 30000, biayaOngkir: 0, totalTagihan: 30000,
      statusPengerjaan: 'dalam_proses', statusPembayaran: 'lunas',
      metodeBayar: 'tunai', buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t0830, waktuDiterima: t0830,
      tenggatSelesai: this.calcDeadline(t0830, 72, pengaturan.hariLibur),
      waktuLunas: t0830, waktuSelesai: null,
      logs: [
        { waktu: t0830, pelaku: 'Mbak Siti', ket: 'Pesanan walk-in (5 kg Reguler) · Lunas Tunai' },
        { waktu: t1000, pelaku: 'Mas Riko', ket: 'Mulai dicuci & dikeringkan' }
      ]
    });

    // 6. Ibu Ratna — Siap Ambil + Lunas + Terjadwal Antar Kloter Sore
    const id6 = seq++; const k6 = `BEE-${String(id6).padStart(6, '0')}`;
    pesanan.push({
      id: id6, kode: k6, token: `tok-${id6}-ratna`,
      pelangganId: 6, namaPelanggan: 'Ibu Ratna Dewi', noWa: '6281234500006',
      alamat: 'Jl. Slamet Riyadi No. 88', catatanLokasi: 'Rumah cat krem pagar hitam',
      layananId: 2, namaPaket: 'Ekspres', tarifPerKg: 10000, slaJam: 24,
      jalurOrder: 'walk_in', jenisAntarJemput: 'antar_saja', jarakKm: 1.7,
      kloterJemputId: null, kloterAntarId: 2, statusAntarJemput: 'terjadwal_antar',
      beratAktual: 2.5, jumlahKantong: 1, kantong: [`${k6}-1`],
      biayaLaundry: 25000, biayaOngkir: 0, totalTagihan: 25000,
      statusPengerjaan: 'siap_ambil', statusPembayaran: 'lunas',
      metodeBayar: 'tunai', buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: t0800, waktuDiterima: t0800,
      tenggatSelesai: this.calcDeadline(t0800, 24, pengaturan.hariLibur),
      waktuLunas: t0800, waktuSelesai: null,
      logs: [
        { waktu: t0800, pelaku: 'Mbak Siti', ket: 'Pesanan walk-in (2,5 kg Ekspres) · Lunas Tunai' },
        { waktu: t1040, pelaku: 'Mbak Siti', ket: 'Siap Ambil & dijadwalkan antar Kloter Sore' }
      ]
    });

    const doneOrders = pesanan.filter(o => o.statusPengerjaan === 'selesai');
    const d0 = doneOrders[0] || { id: 101, kode: 'BEE-000101', namaPelanggan: 'Rina Kusuma', namaPaket: 'Reguler' };
    const d1 = doneOrders[1] || { id: 102, kode: 'BEE-000102', namaPelanggan: 'Pak Budi Santoso', namaPaket: 'Ekspres' };
    const d2 = doneOrders[2] || { id: 103, kode: 'BEE-000103', namaPelanggan: 'Kak Nabila Putri', namaPaket: 'Reguler' };
    const d3 = doneOrders[3] || { id: 104, kode: 'BEE-000104', namaPelanggan: 'Ibu Ratna Dewi', namaPaket: 'Reguler' };

    const ulasan = [
      {
        id: 1,
        pesananId: d0.id,
        nama: d0.namaPelanggan,
        paket: `Paket ${d0.namaPaket}`,
        kodePesanan: d0.kode,
        rating: 5,
        tags: ['Wangi & Rapi', 'Jemput Tepat Waktu', 'Harga Transparan'],
        komentar: 'Bajunya wangi tahan lama dan setrikaannya rapi banget! Suka sekali karena kurir kloter pagi selalu tepat waktu dan bisa bayar QRIS lewat link WA tanpa instal aplikasi.',
        dibuatPada: this.daysAgo(1, 16, 20),
        balasan: 'Terima kasih banyak! Senang sekali cuciannya cocok. Ditunggu pesanan berikutnya ya 😊',
        balasanOleh: 'Ibu Hendrawati',
        balasanPada: this.daysAgo(1, 17, 5),
        terverifikasi: true,
        disembunyikan: false
      },
      {
        id: 2,
        pesananId: d1.id,
        nama: d1.namaPelanggan,
        paket: `Paket ${d1.namaPaket}`,
        kodePesanan: d1.kode,
        rating: 5,
        tags: ['Cepat Selesai', 'Tidak Tertukar', 'Admin Ramah'],
        komentar: 'Kemarin butuh seragam kerja cepat, pakai layanan Bee Laundry beneran beres tepat waktu. Setiap kantong ada label kodenya jadi aman tidak tertukar.',
        dibuatPada: this.daysAgo(2, 11, 15),
        balasan: 'Alhamdulillah terima kasih sudah percaya Bee Laundry. Sehat selalu!',
        balasanOleh: 'Ibu Hendrawati',
        balasanPada: this.daysAgo(2, 13, 10),
        terverifikasi: true,
        disembunyikan: false
      },
      {
        id: 3,
        pesananId: d2.id,
        nama: d2.namaPelanggan,
        paket: `Paket ${d2.namaPaket}`,
        kodePesanan: d2.kode,
        rating: 5,
        tags: ['Gratis Ongkir', 'Admin Ramah', 'Wangi & Rapi'],
        komentar: 'Anak kos terbantu banget sama gratis ongkir 0–2 km! Tidak perlu tebak berat di awal, langsung ditimbang jujur di toko dan rinciannya jelas.',
        dibuatPada: this.daysAgo(3, 18, 40),
        balasan: '',
        balasanOleh: '',
        balasanPada: null,
        terverifikasi: true,
        disembunyikan: false
      },
      {
        id: 4,
        pesananId: d3.id,
        nama: d3.namaPelanggan,
        paket: `Paket ${d3.namaPaket}`,
        kodePesanan: d3.kode,
        rating: 4,
        tags: ['Wangi & Rapi', 'Harga Transparan'],
        komentar: 'Cucian keluarga selalu bersih, lembut, dan lipatannya rapi tinggal masuk lemari. Semoga kloter sore nanti kuotanya bisa ditambah lagi ya Bu.',
        dibuatPada: this.daysAgo(5, 14, 10),
        balasan: '',
        balasanOleh: '',
        balasanPada: null,
        terverifikasi: true,
        disembunyikan: false
      }
    ];

    return {
      nextOrderId: seq,
      nextCustomerId: 7,
      nextUserId: 4,
      nextHolidayId: 3,
      nextReviewId: 5,
      sessionUser: null, // Null = halaman publik tampil pertama
      pengaturan,
      layanan,
      users,
      pelanggan,
      kloter,
      pesanan,
      ulasan
    };
  }
};

/* Helpers */
const Utils = {
  esc(v) { return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); },
  rupiah(n) { return (n === null || n === undefined || isNaN(n)) ? 'Belum ditimbang' : 'Rp ' + Math.round(Number(n)).toLocaleString('id-ID'); },
  kg(n) { return (n === null || n === undefined) ? 'Belum ditimbang' : `${Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg`; },
  normalizeWa(v) {
    let d = String(v || '').replace(/[^0-9]/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    else if (d.startsWith('8')) d = '62' + d;
    return d;
  },
  maskWa(v) { const s = String(v || ''); return s.length < 7 ? s : s.slice(0, 5) + '••••' + s.slice(-3); },
  shortDate(iso) { return iso ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '—'; },
  dateFull(d = new Date()) { return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); },
  statusInfo(st) {
    const m = {
      menunggu_konfirmasi: { label: 'Menunggu Konfirmasi', cls: 'badge-orange', step: 0 },
      menunggu_timbang: { label: 'Menunggu Timbang', cls: 'badge-navy', step: 0 },
      dalam_antrean: { label: 'Dalam Antrean', cls: 'badge-navy', step: 1 },
      dalam_proses: { label: 'Dalam Proses', cls: 'badge-orange', step: 2 },
      siap_ambil: { label: 'Siap Ambil', cls: 'badge-green', step: 3 },
      selesai: { label: 'Dikembalikan Bersih', cls: 'badge-green', step: 4 },
      dibatalkan: { label: 'Dibatalkan', cls: 'badge-red', step: -1 }
    };
    return m[st] || { label: st, cls: 'badge-gray', step: 0 };
  },
  payInfo(st) {
    const m = {
      belum_bayar: { label: 'Belum Bayar', cls: 'badge-orange' },
      menunggu_verifikasi: { label: 'Menunggu Verifikasi QRIS', cls: 'badge-red' },
      pembayaran_ditolak: { label: 'Pembayaran Ditolak', cls: 'badge-red' },
      lunas: { label: 'Lunas', cls: 'badge-green' }
    };
    return m[st] || { label: st, cls: 'badge-gray' };
  },
  deliveryInfo(st) {
    const m = {
      tidak_ada: 'Ambil Sendiri di Toko',
      menunggu_konfirmasi: 'Menunggu Konfirmasi',
      terjadwal_jemput: 'Terjadwal Jemput',
      dalam_penjemputan: 'Dalam Penjemputan',
      sudah_dijemput: 'Sudah Dijemput',
      tiba_di_toko: 'Tiba di Toko',
      terjadwal_antar: 'Terjadwal Antar',
      sudah_diantar: 'Sudah Diantar & Dikembalikan Bersih',
      sudah_diambil: 'Sudah Diambil & Dikembalikan Bersih',
      gagal_diantar: 'Gagal Diantar'
    };
    return m[st] || st;
  },
  countKloter(kid) {
    return Store.state.pesanan.filter(o => o.statusPengerjaan !== 'dibatalkan' && (o.kloterJemputId === kid || o.kloterAntarId === kid)).length;
  },
  sortQueueUC08(orders) {
    const today = Store.toDateKey(new Date());
    return [...orders].sort((a, b) => {
      const aDue = a.tenggatSelesai && Store.toDateKey(a.tenggatSelesai) <= today ? 0 : 1;
      const bDue = b.tenggatSelesai && Store.toDateKey(b.tenggatSelesai) <= today ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      const aExp = a.namaPaket === 'Ekspres' ? 0 : 1;
      const bExp = b.namaPaket === 'Ekspres' ? 0 : 1;
      if (aExp !== bExp) return aExp - bExp;
      return new Date(a.waktuDiterima || a.dibuatPada) - new Date(b.waktuDiterima || b.dibuatPada);
    });
  },
  waMessage(o) {
    const base = location.origin && location.origin !== 'null' ? location.origin + location.pathname : 'https://bee-laundry.vercel.app/';
    const link = `${base}?token=${o.token}`;
    const tagihan = o.totalTagihan !== null ? this.rupiah(o.totalTagihan) : 'Menunggu timbang di toko';
    const berat = o.beratAktual !== null ? `${o.beratAktual} kg (${o.jumlahKantong} kantong)` : 'Belum ditimbang';
    const reviewInvite = this.isReturnedClean(o)
      ? `\n\nCucian sudah selesai dicuci & dikembalikan bersih ke tangan Anda! Beri penilaian terverifikasi langsung di tautan nota:\n${link}#nilai-pesanan`
      : '';
    return `Halo Kak ${o.namaPelanggan},\nInfo pesanan *Bee Laundry* (${o.kode}):\n• Paket: ${o.namaPaket}\n• Berat: ${berat}\n• Tagihan: *${tagihan}*\n• Status: ${this.statusInfo(o.statusPengerjaan).label} (${this.payInfo(o.statusPembayaran).label})\n\nPantau status & bayar QRIS tanpa login:\n${link}${reviewInvite}`;
  },
  isReturnedClean(o) {
    return !!(
      o &&
      o.statusPengerjaan === 'selesai' &&
      o.statusPembayaran === 'lunas' &&
      ['sudah_diantar', 'sudah_diambil'].includes(o.statusAntarJemput)
    );
  },
  findReviewByOrder(o) {
    if (!o) return null;
    return (Store.state.ulasan || []).find(r => r.pesananId === o.id || (r.kodePesanan && r.kodePesanan === o.kode)) || null;
  },
  reviewStats() {
    const list = (Store.state.ulasan || []).filter(r => !r.disembunyikan);
    const count = list.length;
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    list.forEach(r => {
      const k = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
      dist[k]++;
      sum += k;
    });
    const avg = count ? (sum / count).toFixed(1) : '5.0';
    return { avg, count, dist };
  },
  weekdayAnalytics() {
    const days = [
      { dow: 1, short: 'Sen', full: 'Senin', totalKg: 0, dayCount: 0 },
      { dow: 2, short: 'Sel', full: 'Selasa', totalKg: 0, dayCount: 0 },
      { dow: 3, short: 'Rab', full: 'Rabu', totalKg: 0, dayCount: 0 },
      { dow: 4, short: 'Kam', full: 'Kamis', totalKg: 0, dayCount: 0 },
      { dow: 5, short: 'Jum', full: 'Jumat', totalKg: 0, dayCount: 0 },
      { dow: 6, short: 'Sab', full: 'Sabtu', totalKg: 0, dayCount: 0 }
    ];
    const hols = new Set((Store.state.pengaturan.hariLibur || []).map(h => h.tanggal));
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 28); cutoff.setHours(0, 0, 0, 0);
    for (let i = 0; i < 28; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dow = d.getDay();
      if (dow >= 1 && dow <= 6 && !hols.has(Store.toDateKey(d))) days[dow - 1].dayCount++;
    }
    Store.state.pesanan.forEach(o => {
      if (o.statusPengerjaan === 'dibatalkan' || o.beratAktual === null) return;
      const dt = new Date(o.waktuDiterima || o.dibuatPada);
      if (dt < cutoff) return;
      const dow = dt.getDay();
      if (dow >= 1 && dow <= 6 && !hols.has(Store.toDateKey(dt))) days[dow - 1].totalKg += Number(o.beratAktual);
    });
    let maxAvg = 0;
    days.forEach(d => {
      d.avgKg = d.dayCount ? Math.round((d.totalKg / d.dayCount) * 10) / 10 : 0;
      d.totalKg = Math.round(d.totalKg * 10) / 10;
      if (d.avgKg > maxAvg) maxAvg = d.avgKg;
    });
    const peak = days.reduce((a, b) => (b.avgKg > a.avgKg ? b : a), days[0]);
    return { days, maxAvg: maxAvg || 1, peak };
  }
};
