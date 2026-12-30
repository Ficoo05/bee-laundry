const crypto = require('crypto');
const { sbSelect, sbInsert, sbUpdate, sbDelete, sbUploadStorage } = require('./_lib/supabase');
const { hashPassword } = require('./_lib/auth');
const { calcDeadline, normalizeWa, getSessionUser, loadState, sendJson, readJsonBody } = require('./_lib/state');

function requireRole(user, allowed) {
  if (!user) {
    const err = new Error('Silakan login terlebih dahulu');
    err.status = 401;
    throw err;
  }
  if (allowed && !allowed.includes(user.role)) {
    const err = new Error('Akun Anda tidak memiliki hak akses untuk tindakan ini');
    err.status = 403;
    throw err;
  }
}

async function getOrderById(id) {
  const numId = parseInt(id, 10);
  if (!Number.isFinite(numId) || numId <= 0) {
    const err = new Error('ID pesanan tidak valid');
    err.status = 400;
    throw err;
  }
  const rows = await sbSelect('pesanan', `select=*&id=eq.${numId}&limit=1`);
  if (!rows || !rows[0]) {
    const err = new Error('Pesanan tidak ditemukan');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

async function getSettingsAndHolidays() {
  const [pengRows, liburRows] = await Promise.all([
    sbSelect('pengaturan_sistem', 'select=*&order=id.asc&limit=1'),
    sbSelect('hari_libur', 'select=id,tanggal,keterangan')
  ]);
  return {
    peng: (pengRows && pengRows[0]) || { batas_gratis_km: 2, ongkir_jauh: 3000, maks_jarak_km: 5, kapasitas_kloter: 3 },
    holidays: liburRows || []
  };
}

async function countKloterUsage(kloterId) {
  const rows = await sbSelect(
    'pesanan',
    `select=id&status_pengerjaan=neq.dibatalkan&or=(kloter_jemput_id.eq.${kloterId},kloter_antar_id.eq.${kloterId})`
  );
  return (rows || []).length;
}

async function upsertCustomer(nama, wa, alamat = '') {
  const cleanWa = normalizeWa(wa);
  const existing = await sbSelect('pelanggan', `select=*&no_wa=eq.${encodeURIComponent(cleanWa)}&limit=1`);
  if (existing && existing[0]) {
    const patch = { nama: nama.trim(), updated_at: new Date().toISOString() };
    if (alamat.trim()) patch.alamat = alamat.trim();
    const updated = await sbUpdate('pelanggan', `id=eq.${existing[0].id}`, patch);
    return updated[0];
  }
  const created = await sbInsert('pelanggan', {
    nama: nama.trim(),
    no_wa: cleanWa,
    alamat: alamat.trim()
  });
  return created[0];
}

async function nextOrderCodeAndId() {
  const rows = await sbSelect('pesanan', 'select=id&order=id.desc&limit=1');
  const nextId = rows && rows[0] ? Number(rows[0].id) + 1 : 101;
  const kode = `BEE-${String(nextId).padStart(6, '0')}`;
  const token = `tok-${nextId}-${crypto.randomBytes(4).toString('hex')}`;
  return { nextId, kode, token };
}

function addLog(pesananId, user, pelakuFallback, keterangan) {
  return sbInsert('log_status_pesanan', {
    pesanan_id: pesananId,
    user_id: user ? user.id : null,
    pelaku: user ? user.nama : pelakuFallback,
    keterangan,
    waktu: new Date().toISOString()
  });
}

function rupiah(n) {
  return 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const { action, payload = {} } = body;
    const user = await getSessionUser(req);
    const now = new Date().toISOString();
    let result = {};

    switch (action) {
      case 'create_public_order': {
        const nama = String(payload.nama || '').trim();
        const wa = normalizeWa(payload.wa);
        const alamat = String(payload.alamat || '').trim();
        const catatan = String(payload.catatan || '').trim();
        const layananId = parseInt(payload.layananId, 10) || 1;
        const opsiAntar = ['jemput_saja', 'jemput_antar'].includes(payload.opsiAntar) ? payload.opsiAntar : 'jemput_antar';
        const kloterId = payload.kloterId ? parseInt(payload.kloterId, 10) : null;

        if (!nama || wa.length < 9 || !alamat) {
          return sendJson(res, 400, { ok: false, error: 'Mohon isi nama, WA aktif, dan alamat lengkap' });
        }

        if (kloterId) {
          const klRows = await sbSelect('kloter_jadwal', `select=*&id=eq.${kloterId}&limit=1`);
          const kl = klRows && klRows[0];
          if (!kl || kl.status === 'selesai') {
            return sendJson(res, 400, { ok: false, error: 'Slot kloter yang dipilih tidak tersedia' });
          }
          const used = await countKloterUsage(kloterId);
          if (used >= Number(kl.kapasitas)) {
            return sendJson(res, 400, { ok: false, error: 'Kuota kloter sudah penuh, pilih kloter lain' });
          }
        }

        const layRows = await sbSelect('layanan', `select=*&id=eq.${layananId}&limit=1`);
        const lay = (layRows && layRows[0]) || (await sbSelect('layanan', 'select=*&order=id.asc&limit=1'))[0];
        const cust = await upsertCustomer(nama, wa, alamat);
        const { nextId, kode, token } = await nextOrderCodeAndId();

        const created = await sbInsert('pesanan', {
          id: nextId,
          kode,
          token,
          pelanggan_id: cust.id,
          layanan_id: lay.id,
          nama_pelanggan: cust.nama,
          no_wa: cust.no_wa,
          alamat,
          catatan_lokasi: catatan,
          nama_paket: lay.nama,
          tarif_per_kg: lay.tarif_per_kg,
          sla_jam: lay.sla_jam,
          jalur_order: 'online',
          jenis_antar_jemput: opsiAntar,
          kloter_jemput_id: kloterId,
          status_antar_jemput: 'menunggu_konfirmasi',
          jumlah_kantong: 0,
          biaya_ongkir: 0,
          status_pengerjaan: 'menunggu_konfirmasi',
          status_pembayaran: 'belum_bayar',
          dibuat_pada: now
        });

        await addLog(created[0].id, null, 'Pelanggan', 'Mengajukan penjemputan online');
        result = { orderId: Number(created[0].id), kode };
        break;
      }

      case 'submit_qris': {
        const o = await getOrderById(payload.orderId);
        if (o.total_tagihan === null) {
          return sendJson(res, 400, { ok: false, error: 'Cucian belum ditimbang sehingga tagihan belum tersedia' });
        }
        if (o.status_pembayaran === 'lunas') {
          return sendJson(res, 400, { ok: false, error: 'Pesanan ini sudah lunas' });
        }

        let buktiUrl = null;
        if (payload.imageBase64 && typeof payload.imageBase64 === 'string') {
          const match = payload.imageBase64.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
          if (!match) {
            return sendJson(res, 400, { ok: false, error: 'Format gambar bukti QRIS harus JPG, PNG, atau WEBP' });
          }
          const mime = match[1];
          const buf = Buffer.from(match[2], 'base64');
          if (buf.length > 5 * 1024 * 1024) {
            return sendJson(res, 400, { ok: false, error: 'Ukuran gambar maksimal 5 MB' });
          }
          const ext = mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');
          buktiUrl = await sbUploadStorage('bukti-qris', `${o.kode}-${Date.now()}.${ext}`, buf, mime);
        }

        await sbInsert('pembayaran', {
          pesanan_id: o.id,
          metode: 'qris',
          nominal: o.total_tagihan,
          status: 'menunggu_verifikasi',
          bukti_url: buktiUrl,
          waktu_upload: now,
          alasan_tolak: ''
        });
        await sbUpdate('pesanan', `id=eq.${o.id}`, { status_pembayaran: 'menunggu_verifikasi' });
        await addLog(o.id, null, 'Pelanggan', `Mengunggah bukti QRIS (${rupiah(o.total_tagihan)})`);
        result = { orderId: Number(o.id), kode: o.kode };
        break;
      }

      case 'submit_review': {
        const o = await getOrderById(payload.orderId);
        const isReturned = o.status_pengerjaan === 'selesai'
          && o.status_pembayaran === 'lunas'
          && ['sudah_diantar', 'sudah_diambil'].includes(o.status_antar_jemput);
        if (!isReturned) {
          return sendJson(res, 400, { ok: false, error: 'Penilaian baru terbuka setelah cucian selesai dicuci, lunas, dan dikembalikan bersih' });
        }
        const existingRev = await sbSelect('ulasan', `select=id&pesanan_id=eq.${o.id}&limit=1`);
        if (existingRev && existingRev[0]) {
          return sendJson(res, 409, { ok: false, error: 'Pesanan ini sudah pernah dinilai (1 pesanan = 1 ulasan)' });
        }
        const komentar = String(payload.komentar || '').trim();
        if (!komentar) {
          return sendJson(res, 400, { ok: false, error: 'Mohon tulis ulasan singkat pengalaman Anda' });
        }
        const rating = Math.max(1, Math.min(5, parseInt(payload.rating, 10) || 5));
        const tags = Array.isArray(payload.tags) ? payload.tags.slice(0, 6).map(String) : [];

        await sbInsert('ulasan', {
          pesanan_id: o.id,
          kode_pesanan: o.kode,
          nama: o.nama_pelanggan,
          paket: `Paket ${o.nama_paket}`,
          rating,
          tags,
          komentar,
          dibuat_pada: now,
          terverifikasi: true,
          disembunyikan: false
        });
        result = { kode: o.kode, nama: o.nama_pelanggan };
        break;
      }

      case 'confirm_online': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const { peng } = await getSettingsAndHolidays();
        const km = parseFloat(payload.jarakKm);
        const ongkir = Math.max(0, parseInt(payload.biayaOngkir, 10) || 0);
        const kloterId = parseInt(payload.kloterId, 10);
        if (!Number.isFinite(km) || km <= 0 || km > Number(peng.maks_jarak_km)) {
          return sendJson(res, 400, { ok: false, error: `Jarak harus antara 0,1 sampai ${peng.maks_jarak_km} km` });
        }
        const klRows = await sbSelect('kloter_jadwal', `select=*&id=eq.${kloterId}&limit=1`);
        const kl = klRows && klRows[0];
        if (!kl || kl.status === 'selesai') {
          return sendJson(res, 400, { ok: false, error: 'Kloter tidak valid' });
        }
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          jarak_km: km,
          biaya_ongkir: ongkir,
          kloter_jemput_id: kloterId,
          status_pengerjaan: 'menunggu_timbang',
          status_antar_jemput: 'terjadwal_jemput'
        });
        await addLog(o.id, user, 'Kasir', `Dikonfirmasi (${km} km, ongkir ${rupiah(ongkir)})`);
        result = { kode: o.kode };
        break;
      }

      case 'create_walkin': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const nama = String(payload.nama || '').trim();
        const wa = normalizeWa(payload.wa);
        const berat = parseFloat(payload.berat);
        const kantong = Math.max(1, parseInt(payload.kantong, 10) || 1);
        const layananId = parseInt(payload.layananId, 10) || 1;
        const antar = Boolean(payload.antar);
        const lunas = Boolean(payload.lunas);
        if (!nama || wa.length < 9 || !Number.isFinite(berat) || berat <= 0) {
          return sendJson(res, 400, { ok: false, error: 'Isi nama, WA valid, dan berat > 0 kg' });
        }

        const { peng, holidays } = await getSettingsAndHolidays();
        const layRows = await sbSelect('layanan', `select=*&id=eq.${layananId}&limit=1`);
        const lay = (layRows && layRows[0]) || (await sbSelect('layanan', 'select=*&order=id.asc&limit=1'))[0];
        const cust = await upsertCustomer(nama, wa);
        const { nextId, kode, token } = await nextOrderCodeAndId();
        const cuci = Math.round(berat * Number(lay.tarif_per_kg));
        const ongkir = antar ? Number(peng.ongkir_jauh) : 0;
        const total = cuci + ongkir;
        const tenggat = calcDeadline(now, lay.sla_jam, holidays);

        const created = await sbInsert('pesanan', {
          id: nextId,
          kode,
          token,
          pelanggan_id: cust.id,
          layanan_id: lay.id,
          nama_pelanggan: cust.nama,
          no_wa: cust.no_wa,
          alamat: cust.alamat || '',
          catatan_lokasi: '',
          nama_paket: lay.nama,
          tarif_per_kg: lay.tarif_per_kg,
          sla_jam: lay.sla_jam,
          jalur_order: 'walk_in',
          jenis_antar_jemput: antar ? 'antar_saja' : 'ambil_sendiri',
          jarak_km: 0,
          status_antar_jemput: 'tidak_ada',
          berat_aktual: berat,
          jumlah_kantong: kantong,
          biaya_laundry: cuci,
          biaya_ongkir: ongkir,
          total_tagihan: total,
          status_pengerjaan: 'dalam_antrean',
          status_pembayaran: lunas ? 'lunas' : 'belum_bayar',
          dibuat_pada: now,
          waktu_diterima: now,
          tenggat_selesai: tenggat,
          waktu_lunas: lunas ? now : null,
          created_by: user.id
        });

        const bagRows = Array.from({ length: kantong }, (_, i) => ({
          pesanan_id: created[0].id,
          kode_label: `${kode}-${i + 1}`,
          urutan: i + 1
        }));
        await sbInsert('kantong_cucian', bagRows);

        if (lunas) {
          await sbInsert('pembayaran', {
            pesanan_id: created[0].id,
            metode: 'tunai',
            nominal: total,
            status: 'lunas',
            diverifikasi_oleh: user.id,
            waktu_verifikasi: now
          });
        }
        await addLog(created[0].id, user, 'Kasir', `Pesanan toko dicatat (${berat} kg, ${kantong} kantong)${lunas ? ' · Lunas Tunai' : ''}`);
        result = { orderId: Number(created[0].id), kode };
        break;
      }

      case 'weigh_order': {
        requireRole(user, ['operasional', 'kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const kg = parseFloat(payload.berat);
        const bag = Math.max(1, parseInt(payload.kantong, 10) || 1);
        if (!Number.isFinite(kg) || kg <= 0) {
          return sendJson(res, 400, { ok: false, error: 'Berat harus lebih dari 0 kg' });
        }
        const { holidays } = await getSettingsAndHolidays();
        const biayaLaundry = Math.round(kg * Number(o.tarif_per_kg));
        const totalTagihan = biayaLaundry + Number(o.biaya_ongkir || 0);
        const waktuDiterima = o.waktu_diterima || now;
        const tenggat = calcDeadline(waktuDiterima, o.sla_jam, holidays);

        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          berat_aktual: kg,
          jumlah_kantong: bag,
          biaya_laundry: biayaLaundry,
          total_tagihan: totalTagihan,
          waktu_diterima: waktuDiterima,
          tenggat_selesai: tenggat,
          status_pengerjaan: 'dalam_antrean',
          status_antar_jemput: 'tiba_di_toko'
        });
        await sbDelete('kantong_cucian', `pesanan_id=eq.${o.id}`);
        await sbInsert('kantong_cucian', Array.from({ length: bag }, (_, i) => ({
          pesanan_id: o.id,
          kode_label: `${o.kode}-${i + 1}`,
          urutan: i + 1
        })));
        await addLog(o.id, user, 'Operasional', `Ditimbang ${kg} kg (${bag} kantong). Total ${rupiah(totalTagihan)}`);
        result = { kode: o.kode, totalTagihan };
        break;
      }

      case 'update_work_status': {
        requireRole(user, ['operasional', 'kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const next = String(payload.nextStatus || '');
        if (!['dalam_proses', 'siap_ambil'].includes(next)) {
          return sendJson(res, 400, { ok: false, error: 'Status pengerjaan tidak valid' });
        }
        const label = next === 'dalam_proses' ? 'Dalam Proses' : 'Siap Ambil';
        await sbUpdate('pesanan', `id=eq.${o.id}`, { status_pengerjaan: next });
        await addLog(o.id, user, 'Operasional', `Status diubah ke ${label}`);
        result = { kode: o.kode, label };
        break;
      }

      case 'complete_handover': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        if (o.status_pembayaran !== 'lunas') {
          return sendJson(res, 400, { ok: false, error: 'Terkunci! Pembayaran harus Lunas terlebih dahulu' });
        }
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          status_pengerjaan: 'selesai',
          status_antar_jemput: 'sudah_diambil',
          waktu_selesai: now
        });
        await addLog(o.id, user, 'Kasir', 'Cucian bersih diserahkan ke pelanggan di toko — ulasan terbuka');
        result = { kode: o.kode };
        break;
      }

      case 'verify_qris': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const ok = Boolean(payload.ok);
        const reason = String(payload.reason || '').trim() || 'Dana belum masuk / nominal tidak sesuai';
        const latestPay = await sbSelect('pembayaran', `select=id&pesanan_id=eq.${o.id}&order=id.desc&limit=1`);

        if (ok) {
          if (latestPay && latestPay[0]) {
            await sbUpdate('pembayaran', `id=eq.${latestPay[0].id}`, {
              status: 'lunas',
              alasan_tolak: '',
              diverifikasi_oleh: user.id,
              waktu_verifikasi: now
            });
          } else {
            await sbInsert('pembayaran', {
              pesanan_id: o.id,
              metode: 'qris',
              nominal: o.total_tagihan || 0,
              status: 'lunas',
              diverifikasi_oleh: user.id,
              waktu_verifikasi: now
            });
          }
          await sbUpdate('pesanan', `id=eq.${o.id}`, { status_pembayaran: 'lunas', waktu_lunas: now });
          await addLog(o.id, user, 'Kasir', `QRIS diverifikasi Lunas (${rupiah(o.total_tagihan)})`);
        } else {
          if (latestPay && latestPay[0]) {
            await sbUpdate('pembayaran', `id=eq.${latestPay[0].id}`, {
              status: 'pembayaran_ditolak',
              alasan_tolak: reason,
              diverifikasi_oleh: user.id,
              waktu_verifikasi: now
            });
          } else {
            await sbInsert('pembayaran', {
              pesanan_id: o.id,
              metode: 'qris',
              nominal: o.total_tagihan || 0,
              status: 'pembayaran_ditolak',
              alasan_tolak: reason,
              diverifikasi_oleh: user.id,
              waktu_verifikasi: now
            });
          }
          await sbUpdate('pesanan', `id=eq.${o.id}`, { status_pembayaran: 'pembayaran_ditolak' });
          await addLog(o.id, user, 'Kasir', `QRIS ditolak: ${reason}`);
        }
        result = { kode: o.kode, ok };
        break;
      }

      case 'pay_cash': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        await sbInsert('pembayaran', {
          pesanan_id: o.id,
          metode: 'tunai',
          nominal: o.total_tagihan || 0,
          status: 'lunas',
          diverifikasi_oleh: user.id,
          waktu_verifikasi: now
        });
        await sbUpdate('pesanan', `id=eq.${o.id}`, { status_pembayaran: 'lunas', waktu_lunas: now });
        await addLog(o.id, user, 'Kasir', `Lunas Tunai dicatat (${rupiah(o.total_tagihan)})`);
        result = { kode: o.kode };
        break;
      }

      case 'assign_kloter': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        if (o.status_pembayaran !== 'lunas') {
          return sendJson(res, 400, { ok: false, error: 'Pesanan harus Lunas sebelum dijadwalkan antar' });
        }
        const kloters = await sbSelect('kloter_jadwal', 'select=*&status=neq.selesai&order=tanggal.asc,sesi.asc');
        let target = null;
        for (const k of kloters || []) {
          const used = await countKloterUsage(k.id);
          if (used < Number(k.kapasitas)) { target = k; break; }
        }
        if (!target) {
          return sendJson(res, 400, { ok: false, error: 'Kuota kloter sudah penuh (maks 3 tujuan)' });
        }
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          kloter_antar_id: target.id,
          status_antar_jemput: 'terjadwal_antar'
        });
        await addLog(o.id, user, 'Kasir', `Dijadwalkan antar (${target.tanggal} ${target.sesi})`);
        result = { kode: o.kode };
        break;
      }

      case 'advance_delivery': {
        requireRole(user, ['operasional', 'kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const next = String(payload.nextStatus || '');
        if (!['sudah_dijemput', 'tiba_di_toko', 'sudah_diantar'].includes(next)) {
          return sendJson(res, 400, { ok: false, error: 'Status antar-jemput tidak valid' });
        }
        if (next === 'sudah_diantar' && o.status_pembayaran !== 'lunas') {
          return sendJson(res, 400, { ok: false, error: 'Terkunci! Pembayaran harus Lunas dulu sebelum selesai diantar' });
        }
        const patch = { status_antar_jemput: next };
        if (next === 'tiba_di_toko') patch.waktu_diterima = now;
        if (next === 'sudah_diantar') {
          patch.status_pengerjaan = 'selesai';
          patch.waktu_selesai = now;
        }
        await sbUpdate('pesanan', `id=eq.${o.id}`, patch);
        const labels = {
          sudah_dijemput: 'Status kurir: Sudah Dijemput',
          tiba_di_toko: 'Status kurir: Tiba di Toko',
          sudah_diantar: 'Cucian bersih sudah diantar & dikembalikan ke pelanggan — ulasan terbuka'
        };
        await addLog(o.id, user, 'Operasional', labels[next]);
        result = { kode: o.kode, next };
        break;
      }

      case 'fail_delivery': {
        requireRole(user, ['operasional', 'kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const reason = String(payload.reason || '').trim();
        if (!reason) return sendJson(res, 400, { ok: false, error: 'Keterangan kendala wajib diisi' });
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          status_antar_jemput: 'gagal_diantar',
          kloter_antar_id: null
        });
        await addLog(o.id, user, 'Operasional', `Gagal Diantar: ${reason}`);
        result = { kode: o.kode };
        break;
      }

      case 'correct_weight': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const kg = parseFloat(payload.berat);
        const why = String(payload.reason || '').trim();
        if (!Number.isFinite(kg) || kg <= 0 || !why) {
          return sendJson(res, 400, { ok: false, error: 'Isi berat baru & alasan koreksi' });
        }
        const biayaLaundry = Math.round(kg * Number(o.tarif_per_kg));
        const totalTagihan = biayaLaundry + Number(o.biaya_ongkir || 0);
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          berat_aktual: kg,
          biaya_laundry: biayaLaundry,
          total_tagihan: totalTagihan
        });
        await addLog(o.id, user, 'Kasir', `Koreksi berat ${o.berat_aktual} → ${kg} kg (${why})`);
        result = { kode: o.kode };
        break;
      }

      case 'cancel_order': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const o = await getOrderById(payload.orderId);
        const why = String(payload.reason || '').trim();
        if (!why) return sendJson(res, 400, { ok: false, error: 'Alasan pembatalan wajib diisi' });
        if (!['menunggu_konfirmasi', 'menunggu_timbang', 'dalam_antrean'].includes(o.status_pengerjaan)) {
          return sendJson(res, 400, { ok: false, error: 'Pesanan pada tahap ini tidak dapat dibatalkan' });
        }
        await sbUpdate('pesanan', `id=eq.${o.id}`, {
          status_pengerjaan: 'dibatalkan',
          alasan_batal: why
        });
        await addLog(o.id, user, 'Kasir', `Dibatalkan: ${why}`);
        result = { kode: o.kode };
        break;
      }

      case 'save_settings': {
        requireRole(user, ['pemilik']);
        const reg = parseInt(payload.tarifReguler, 10);
        const exp = parseInt(payload.tarifEkspres, 10);
        const gratis = parseFloat(payload.batasGratisKm);
        const ongkir = parseInt(payload.ongkirJauh, 10);
        const maks = parseFloat(payload.maksJarakKm);
        const kap = parseInt(payload.kapasitasKloter, 10);
        if (reg <= 0 || exp <= 0 || gratis < 0 || ongkir < 0 || maks <= 0 || kap <= 0) {
          return sendJson(res, 400, { ok: false, error: 'Input tidak boleh negatif atau nol' });
        }
        await Promise.all([
          sbUpdate('layanan', 'id=eq.1', { tarif_per_kg: reg, updated_at: now }),
          sbUpdate('layanan', 'id=eq.2', { tarif_per_kg: exp, updated_at: now }),
          sbUpdate('pengaturan_sistem', 'id=eq.1', {
            batas_gratis_km: gratis,
            ongkir_jauh: ongkir,
            maks_jarak_km: maks,
            kapasitas_kloter: kap,
            cutoff_pagi: String(payload.cutoffPagi || '06:30'),
            cutoff_sore: String(payload.cutoffSore || '16:00'),
            updated_by: user.id,
            updated_at: now
          }),
          sbUpdate('kloter_jadwal', 'status=neq.selesai', { kapasitas: kap })
        ]);
        break;
      }

      case 'add_holiday': {
        requireRole(user, ['pemilik']);
        const tanggal = String(payload.tanggal || '').slice(0, 10);
        const keterangan = String(payload.keterangan || '').trim();
        if (!tanggal || !keterangan) {
          return sendJson(res, 400, { ok: false, error: 'Pilih tanggal & isi keterangan libur' });
        }
        await sbInsert('hari_libur', { tanggal, keterangan, created_by: user.id }, { upsert: true, onConflict: 'tanggal' });
        break;
      }

      case 'remove_holiday': {
        requireRole(user, ['pemilik']);
        const id = parseInt(payload.holidayId, 10);
        if (!id) return sendJson(res, 400, { ok: false, error: 'ID hari libur tidak valid' });
        await sbDelete('hari_libur', `id=eq.${id}`);
        break;
      }

      case 'add_user': {
        requireRole(user, ['pemilik']);
        const nama = String(payload.nama || '').trim();
        const username = String(payload.username || '').trim().toLowerCase();
        const password = String(payload.password || '');
        const role = ['kasir_manajerial', 'operasional'].includes(payload.role) ? payload.role : 'operasional';
        if (!nama || !username || password.length < 6) {
          return sendJson(res, 400, { ok: false, error: 'Nama, username wajib diisi dan password minimal 6 karakter' });
        }
        const exists = await sbSelect('users', `select=id&username=eq.${encodeURIComponent(username)}&limit=1`);
        if (exists && exists[0]) {
          return sendJson(res, 409, { ok: false, error: 'Username sudah digunakan akun lain' });
        }
        await sbInsert('users', {
          nama,
          username,
          password_hash: hashPassword(password),
          role,
          role_label: role === 'kasir_manajerial' ? 'Kasir Manajerial' : 'Pegawai Operasional',
          aktif: true
        });
        result = { nama };
        break;
      }

      case 'toggle_user': {
        requireRole(user, ['pemilik']);
        const id = parseInt(payload.userId, 10);
        const rows = await sbSelect('users', `select=id,nama,role,aktif&id=eq.${id}&limit=1`);
        const target = rows && rows[0];
        if (!target || target.role === 'pemilik') {
          return sendJson(res, 400, { ok: false, error: 'Akun pemilik tidak dapat dinonaktifkan' });
        }
        const nextAktif = !target.aktif;
        await sbUpdate('users', `id=eq.${id}`, { aktif: nextAktif });
        result = { nama: target.nama, aktif: nextAktif };
        break;
      }

      case 'reply_review': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const id = parseInt(payload.reviewId, 10);
        const balasan = String(payload.balasan || '').trim();
        if (!id || !balasan) {
          return sendJson(res, 400, { ok: false, error: 'Tulis balasan terlebih dahulu' });
        }
        const updated = await sbUpdate('ulasan', `id=eq.${id}`, {
          balasan,
          balasan_oleh: user.nama,
          balasan_pada: now
        });
        result = { nama: updated && updated[0] ? updated[0].nama : '' };
        break;
      }

      case 'toggle_hide_review': {
        requireRole(user, ['kasir_manajerial', 'pemilik']);
        const id = parseInt(payload.reviewId, 10);
        const rows = await sbSelect('ulasan', `select=id,disembunyikan&id=eq.${id}&limit=1`);
        const target = rows && rows[0];
        if (!target) return sendJson(res, 404, { ok: false, error: 'Ulasan tidak ditemukan' });
        const nextHidden = !target.disembunyikan;
        await sbUpdate('ulasan', `id=eq.${id}`, { disembunyikan: nextHidden });
        result = { disembunyikan: nextHidden };
        break;
      }

      default:
        return sendJson(res, 400, { ok: false, error: `Aksi tidak dikenal: ${action}` });
    }

    const state = await loadState(req);
    return sendJson(res, 200, { ok: true, result, state });
  } catch (err) {
    console.error('[api/action]', err);
    return sendJson(res, err.status || 500, {
      ok: false,
      error: err.message || 'Gagal menyimpan perubahan ke database'
    });
  }
};
