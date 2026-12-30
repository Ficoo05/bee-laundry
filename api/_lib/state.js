const { sbSelect, sbInsert } = require('./supabase');
const { readSessionToken } = require('./auth');

function wibDateKey(offsetDays = 0) {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  now.setUTCDate(now.getUTCDate() + offsetDays);
  return now.toISOString().slice(0, 10);
}

function maskWa(v) {
  const s = String(v || '');
  return s.length < 7 ? s : `${s.slice(0, 5)}••••${s.slice(-3)}`;
}

function calcDeadline(startIso, slaJam, holidays = []) {
  const holSet = new Set((holidays || []).map((h) => String(h.tanggal).slice(0, 10)));
  // Shift to WIB (+7h) to evaluate Sunday and holiday dates accurately
  const dt = new Date(new Date(startIso).getTime() + 7 * 3600 * 1000);
  let rem = Number(slaJam) || 72;
  while (rem > 0) {
    dt.setUTCHours(dt.getUTCHours() + 1);
    const key = dt.toISOString().slice(0, 10);
    if (dt.getUTCDay() !== 0 && !holSet.has(key)) rem--;
  }
  return new Date(dt.getTime() - 7 * 3600 * 1000).toISOString();
}

function normalizeWa(v) {
  let d = String(v || '').replace(/[^0-9]/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  else if (d.startsWith('8')) d = `62${d}`;
  return d;
}

async function getSessionUser(req) {
  const sess = readSessionToken(req);
  if (!sess) return null;
  const rows = await sbSelect(
    'users',
    `select=id,nama,username,role,role_label,aktif&id=eq.${sess.uid}&limit=1`
  );
  const u = rows && rows[0];
  if (!u || !u.aktif) return null;
  return {
    id: Number(u.id),
    nama: u.nama,
    username: u.username,
    role: u.role,
    roleLabel: u.role_label,
    aktif: Boolean(u.aktif)
  };
}

async function ensureUpcomingKloters(kapasitas = 3) {
  const today = wibDateKey(0);
  const tomorrow = wibDateKey(1);
  const existing = await sbSelect('kloter_jadwal', `select=tanggal,sesi&tanggal=in.(${today},${tomorrow})`);
  const have = new Set((existing || []).map((k) => `${k.tanggal}:${k.sesi}`));
  const toInsert = [];
  for (const tanggal of [today, tomorrow]) {
    if (!have.has(`${tanggal}:pagi`)) {
      toInsert.push({ tanggal, sesi: 'pagi', jam_label: '07.00–08.30', kapasitas, status: 'terbuka' });
    }
    if (!have.has(`${tanggal}:sore`)) {
      toInsert.push({ tanggal, sesi: 'sore', jam_label: '16.30–18.00', kapasitas, status: 'terbuka' });
    }
  }
  if (toInsert.length) {
    await sbInsert('kloter_jadwal', toInsert, { upsert: true, onConflict: 'tanggal,sesi' });
  }
}

async function loadState(req, { includePrivate = false } = {}) {
  const sessionUser = await getSessionUser(req);
  const isStaff = Boolean(sessionUser) || includePrivate;

  const [pengRows, liburRows, layRows, userRows] = await Promise.all([
    sbSelect('pengaturan_sistem', 'select=*&order=id.asc&limit=1'),
    sbSelect('hari_libur', 'select=id,tanggal,keterangan&order=tanggal.asc'),
    sbSelect('layanan', 'select=id,nama,tarif_per_kg,sla_jam,aktif&order=id.asc'),
    sbSelect('users', 'select=id,nama,username,role,role_label,aktif&order=id.asc')
  ]);

  const peng = (pengRows && pengRows[0]) || {
    nama_toko: 'Bee Laundry',
    batas_gratis_km: 2,
    ongkir_jauh: 3000,
    maks_jarak_km: 5,
    kapasitas_kloter: 3,
    cutoff_pagi: '06:30',
    cutoff_sore: '16:00'
  };

  await ensureUpcomingKloters(Number(peng.kapasitas_kloter) || 3);

  const [kloterRows, pelangganRows, pesananRows, kantongRows, bayarRows, logRows, ulasanRows] = await Promise.all([
    sbSelect('kloter_jadwal', 'select=*&order=tanggal.asc,sesi.asc'),
    isStaff ? sbSelect('pelanggan', 'select=id,nama,no_wa,alamat&order=id.asc') : Promise.resolve([]),
    sbSelect('pesanan', 'select=*&order=id.desc'),
    sbSelect('kantong_cucian', 'select=pesanan_id,kode_label,urutan&order=urutan.asc'),
    sbSelect('pembayaran', 'select=id,pesanan_id,metode,nominal,status,bukti_url,waktu_upload,alasan_tolak&order=id.desc'),
    isStaff ? sbSelect('log_status_pesanan', 'select=pesanan_id,pelaku,keterangan,waktu&order=waktu.asc,id.asc') : Promise.resolve([]),
    sbSelect('ulasan', isStaff ? 'select=*&order=id.desc' : 'select=*&disembunyikan=eq.false&order=id.desc')
  ]);

  const kantongByOrder = new Map();
  (kantongRows || []).forEach((k) => {
    const pid = Number(k.pesanan_id);
    if (!kantongByOrder.has(pid)) kantongByOrder.set(pid, []);
    kantongByOrder.get(pid).push(k.kode_label);
  });

  const latestPayByOrder = new Map();
  (bayarRows || []).forEach((pb) => {
    const pid = Number(pb.pesanan_id);
    if (!latestPayByOrder.has(pid)) latestPayByOrder.set(pid, pb);
  });

  const logsByOrder = new Map();
  (logRows || []).forEach((l) => {
    const pid = Number(l.pesanan_id);
    if (!logsByOrder.has(pid)) logsByOrder.set(pid, []);
    logsByOrder.get(pid).push({ waktu: l.waktu, pelaku: l.pelaku, ket: l.keterangan });
  });

  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const queryToken = reqUrl.searchParams.get('token') || '';

  const pesanan = (pesananRows || []).map((o) => {
    const id = Number(o.id);
    const pay = latestPayByOrder.get(id);
    const tokenMatched = Boolean(queryToken && o.token === queryToken);
    return {
      id,
      kode: o.kode,
      token: isStaff || tokenMatched ? o.token : '',
      pelangganId: Number(o.pelanggan_id),
      namaPelanggan: o.nama_pelanggan,
      noWa: isStaff ? o.no_wa : maskWa(o.no_wa),
      alamat: isStaff ? o.alamat : '',
      catatanLokasi: isStaff ? o.catatan_lokasi : '',
      layananId: Number(o.layanan_id),
      namaPaket: o.nama_paket,
      tarifPerKg: Number(o.tarif_per_kg),
      slaJam: Number(o.sla_jam),
      jalurOrder: o.jalur_order,
      jenisAntarJemput: o.jenis_antar_jemput,
      jarakKm: o.jarak_km === null ? null : Number(o.jarak_km),
      kloterJemputId: o.kloter_jemput_id === null ? null : Number(o.kloter_jemput_id),
      kloterAntarId: o.kloter_antar_id === null ? null : Number(o.kloter_antar_id),
      statusAntarJemput: o.status_antar_jemput,
      beratAktual: o.berat_aktual === null ? null : Number(o.berat_aktual),
      jumlahKantong: Number(o.jumlah_kantong || 0),
      kantong: kantongByOrder.get(id) || [],
      biayaLaundry: o.biaya_laundry === null ? null : Number(o.biaya_laundry),
      biayaOngkir: Number(o.biaya_ongkir || 0),
      totalTagihan: o.total_tagihan === null ? null : Number(o.total_tagihan),
      statusPengerjaan: o.status_pengerjaan,
      statusPembayaran: o.status_pembayaran,
      metodeBayar: pay ? pay.metode : null,
      buktiQrisNominal: pay && pay.metode === 'qris' ? Number(pay.nominal) : null,
      buktiQrisWaktu: pay ? pay.waktu_upload : null,
      buktiQrisUrl: isStaff && pay ? pay.bukti_url : null,
      alasanTolakBayar: pay && o.status_pembayaran === 'pembayaran_ditolak' ? (pay.alasan_tolak || '') : '',
      alasanBatal: o.alasan_batal || '',
      dibuatPada: o.dibuat_pada,
      waktuDiterima: o.waktu_diterima,
      tenggatSelesai: o.tenggat_selesai,
      waktuLunas: o.waktu_lunas,
      waktuSelesai: o.waktu_selesai,
      logs: logsByOrder.get(id) || []
    };
  });

  return {
    dbMode: 'supabase',
    sessionUser,
    pengaturan: {
      namaToko: peng.nama_toko,
      batasGratisKm: Number(peng.batas_gratis_km),
      ongkirJauh: Number(peng.ongkir_jauh),
      maksJarakKm: Number(peng.maks_jarak_km),
      kapasitasKloter: Number(peng.kapasitas_kloter),
      cutoffPagi: peng.cutoff_pagi,
      cutoffSore: peng.cutoff_sore,
      largeText: false,
      hariLibur: (liburRows || []).map((h) => ({
        id: Number(h.id),
        tanggal: String(h.tanggal).slice(0, 10),
        keterangan: h.keterangan
      }))
    },
    layanan: (layRows || []).map((l) => ({
      id: Number(l.id),
      nama: l.nama,
      tarif: Number(l.tarif_per_kg),
      slaJam: Number(l.sla_jam),
      aktif: Boolean(l.aktif)
    })),
    users: (userRows || []).map((u) => ({
      id: Number(u.id),
      nama: u.nama,
      username: u.username,
      role: u.role,
      roleLabel: u.role_label,
      aktif: Boolean(u.aktif)
    })),
    pelanggan: (pelangganRows || []).map((p) => ({
      id: Number(p.id),
      nama: p.nama,
      wa: p.no_wa,
      alamat: p.alamat || ''
    })),
    kloter: (kloterRows || []).map((k) => ({
      id: Number(k.id),
      tanggal: String(k.tanggal).slice(0, 10),
      sesi: k.sesi,
      jam: k.jam_label,
      kapasitas: Number(k.kapasitas),
      status: k.status
    })),
    pesanan,
    ulasan: (ulasanRows || []).map((r) => ({
      id: Number(r.id),
      pesananId: Number(r.pesanan_id),
      kodePesanan: r.kode_pesanan,
      nama: r.nama,
      paket: r.paket,
      rating: Number(r.rating),
      tags: Array.isArray(r.tags) ? r.tags : [],
      komentar: r.komentar,
      dibuatPada: r.dibuat_pada,
      balasan: r.balasan || '',
      balasanOleh: r.balasan_oleh || '',
      balasanPada: r.balasan_pada,
      terverifikasi: Boolean(r.terverifikasi),
      disembunyikan: Boolean(r.disembunyikan)
    }))
  };
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

module.exports = {
  wibDateKey,
  calcDeadline,
  normalizeWa,
  getSessionUser,
  loadState,
  sendJson,
  readJsonBody
};
