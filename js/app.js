/* ==========================================================================
   Bee Laundry — Unified Controller + Kago Scroll Reveal & Parallax Engine
   ========================================================================== */

const App = {
  portalTab: 'online',
  orderFilter: 'antrean',
  searchQuery: '',
  custQuery: '',
  reportPeriod: 'minggu',
  trackedOrderId: null,
  toastTimer: null,
  confirmOngkir: 0,
  videoPaused: false,

  pubForm: { nama: '', wa: '', alamat: '', catatan: '', layananId: 1, opsiAntar: 'jemput_antar', kloterId: null },
  walkin: { nama: '', wa: '', layananId: 1, berat: 3, kantong: 1, antar: false, lunas: false },
  reviewForm: { rating: 5, tags: ['Wangi & Rapi'], komentar: '' },
  reviewFilter: 'semua',

  init() {
    Store.init();
    const avail = Store.state.kloter.find(k => k.status !== 'selesai' && Utils.countKloter(k.id) < k.kapasitas)
      || Store.state.kloter.find(k => k.status !== 'selesai');
    if (avail) this.pubForm.kloterId = avail.id;

    // Jika URL punya ?token=... buka bagian Cek Status langsung (UC03)
    const tok = new URLSearchParams(location.search).get('token');
    if (tok) {
      const found = Store.state.pesanan.find(o => o.token === tok);
      if (found) this.trackedOrderId = found.id;
    }

    this.applyFontPref();
    this.render();
    this.setupScrollEffects();
  },

  applyFontPref() {
    document.body.classList.toggle('large-text', !!Store.state.pengaturan.largeText);
  },

  toggleFontSize() {
    Store.state.pengaturan.largeText = !Store.state.pengaturan.largeText;
    Store.save();
    this.applyFontPref();
    this.render();
    this.toast(Store.state.pengaturan.largeText ? 'Huruf diperbesar agar nyaman dibaca' : 'Ukuran huruf kembali normal');
  },

  render() {
    const root = document.getElementById('appRoot');
    if (!root) return;
    root.innerHTML = Store.state.sessionUser ? PortalViews.render() : PublicViews.render();
    this.initReveals();
  },

  /* Scroll Reveal + Animated Count-Up Numbers */
  initReveals() {
    const items = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.count-up');
    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    items.forEach(el => io.observe(el));

    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target) || 0;
        const suffix = el.dataset.suffix || '';
        const dur = 1150;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.35 });
    counters.forEach(el => cio.observe(el));
  },

  setupScrollEffects() {
    let currentY = 0;
    let targetY = 0;
    let rafId = null;

    const animate = () => {
      currentY += (targetY - currentY) * 0.14;
      const hero = document.querySelector('.hero-section');
      if (hero) {
        hero.style.setProperty('--hero-y', `${currentY.toFixed(2)}px`);
      }
      if (Math.abs(targetY - currentY) > 0.15) {
        rafId = requestAnimationFrame(animate);
      } else {
        currentY = targetY;
        if (hero) hero.style.setProperty('--hero-y', `${currentY.toFixed(2)}px`);
        rafId = null;
      }
    };

    window.addEventListener('scroll', () => {
      targetY = Math.min(window.scrollY, 400);
      if (!rafId) rafId = requestAnimationFrame(animate);
    }, { passive: true });
  },

  /* Mobile Drawer */
  toggleMobileMenu() {
    const d = document.getElementById('mobileDrawer');
    if (d) d.hidden = !d.hidden;
  },
  closeMobileMenu() {
    const d = document.getElementById('mobileDrawer');
    if (d) d.hidden = true;
  },

  toggleHeroVideo() {
    this.videoPaused = !this.videoPaused;
    const el = document.getElementById('heroVideoStage');
    if (el) el.classList.toggle('paused', this.videoPaused);
    const wrap = document.getElementById('heroVisualWrap');
    if (wrap) wrap.classList.toggle('paused', this.videoPaused);
    const btn = document.querySelector('.live-video-toggle span');
    if (btn) btn.textContent = this.videoPaused ? '▶' : '⏸';
  },

  openPortalGuide() {
    this.openSheet('Panduan Singkat untuk Ibu & Pegawai', `
      <p class="muted" style="margin:0 0 14px; font-size:0.9rem">
        Semua menu sudah diberi <strong>warna &amp; ikon berbeda</strong> agar mudah dihafal:
      </p>
      <div style="display:flex; flex-direction:column; gap:10px">
        <div class="summary-panel" style="margin:0">
          <strong>1. Huruf terasa kurang besar?</strong><br>
          <span class="muted" style="font-size:0.84rem">Tekan tombol <strong>Aa | Besar</strong> di kanan atas agar semua tulisan membesar otomatis.</span>
        </div>
        <div class="summary-panel" style="margin:0">
          <strong>2. Pelanggan datang ke toko / pesan online?</strong><br>
          <span class="muted" style="font-size:0.84rem">Di Portal Kasir, cukup klik <strong>Catat Cucian Toko</strong> atau <strong>Pesanan Online</strong>, lalu tekan 1 tombol aksi besar di tiap kartu.</span>
        </div>
        <div class="summary-panel" style="margin:0">
          <strong>3. Ingin lihat uang masuk &amp; hari teramai?</strong><br>
          <span class="muted" style="font-size:0.84rem">Di Portal Pemilik, buka <strong>Ringkasan Usaha</strong> untuk grafik Senin–Sabtu, atau <strong>Laporan &amp; Excel</strong> untuk mengunduh rekap bulanan.</span>
        </div>
      </div>
      <button type="button" class="k-btn k-btn-primary k-btn-block mt-16" onclick="App.closeSheet()">Saya Mengerti</button>
    `);
  },

  /* Sheet, Dialog, Toast */
  openSheet(title, html) {
    document.getElementById('sheetTitle').textContent = title;
    document.getElementById('sheetBody').innerHTML = html;
    document.getElementById('sheetBackdrop').hidden = false;
    document.getElementById('kSheet').hidden = false;
  },
  closeSheet() {
    document.getElementById('sheetBackdrop').hidden = true;
    document.getElementById('kSheet').hidden = true;
  },
  openDialog(html) {
    document.getElementById('dialogContent').innerHTML = html;
    document.getElementById('modalBackdrop').hidden = false;
    document.getElementById('kDialog').hidden = false;
  },
  closeModal() {
    document.getElementById('modalBackdrop').hidden = true;
    document.getElementById('kDialog').hidden = true;
  },
  toast(msg) {
    document.getElementById('toastMsg').textContent = msg;
    const t = document.getElementById('kToast');
    t.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
  },

  /* ========================================================================
     UC01 & UC02: LOGIN OTOMATIS DETEKSI ROLE & KONFIRMASI LOGOUT
     ======================================================================== */
  openLoginModal() {
    this.openSheet('Masuk Portal Internal (UC01)', `
      <p class="muted" style="margin:0 0 14px; font-size:0.86rem">
        Sistem otomatis mengenali peran akun (<strong>Kasir Manajerial</strong>, <strong>Pegawai Operasional</strong>, atau <strong>Pemilik / Admin</strong>) tanpa perlu memilih role manual.
      </p>

      <form onsubmit="App.submitLogin(event)" class="mb-16">
        <div class="f-group">
          <label class="f-label" for="lUser">Username</label>
          <input class="f-input" id="lUser" placeholder="pemilik / kasir / operasional" required>
        </div>
        <div class="f-group">
          <label class="f-label" for="lPass">Password</label>
          <input class="f-input" id="lPass" type="password" placeholder="password123" required>
        </div>
        <button type="submit" class="k-btn k-btn-primary k-btn-block">Login ke Portal</button>
      </form>

      <div class="summary-panel" style="margin-bottom:0">
        <div style="font-size:0.78rem; font-weight:800; color:var(--navy); margin-bottom:8px; text-transform:uppercase; letter-spacing:0.08em">
          Atau Masuk Cepat 1-Klik (Untuk Ibu &amp; Demo):
        </div>
        <div style="display:flex; flex-direction:column; gap:8px">
          ${Store.state.users.filter(u => u.aktif).map(u => `
            <button type="button" class="radio-chip" onclick="App.quickLogin('${u.username}')">
              <span class="r-dot"></span>
              <span>
                <span class="r-title">${Utils.esc(u.nama)} — ${Utils.esc(u.roleLabel)}</span>
                <span class="r-sub">Username: ${u.username} · Klik untuk langsung buka portalnya</span>
              </span>
            </button>
          `).join('')}
        </div>
      </div>
    `);
  },

  submitLogin(e) {
    e.preventDefault();
    const u = document.getElementById('lUser').value.trim().toLowerCase();
    const p = document.getElementById('lPass').value;
    const found = Store.state.users.find(x => x.username.toLowerCase() === u && x.password === p);
    if (!found) return this.toast('Username atau password tidak cocok');
    if (!found.aktif) return this.toast('Akun ini sudah dinonaktifkan oleh Pemilik');
    this.completeLogin(found);
  },

  quickLogin(username) {
    const found = Store.state.users.find(x => x.username === username && x.aktif);
    if (found) this.completeLogin(found);
  },

  completeLogin(user) {
    Store.state.sessionUser = user;
    Store.save();
    this.portalTab = user.role === 'kasir_manajerial' ? 'online' : (user.role === 'operasional' ? 'tugas_kloter' : 'dashboard');
    this.closeSheet();
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.toast(`Selamat datang, ${user.nama} (${user.roleLabel})!`);
  },

  confirmLogout() {
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Keluar dari Website? (UC02)</h3>
      <p class="muted" style="margin:0 0 18px; font-size:0.88rem">Sesi login Anda akan diakhiri dan halaman operasional dikunci kembali.</p>
      <div class="row">
        <button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button>
        <button type="button" class="k-btn k-btn-danger flex-1" onclick="App.doLogout()">Ya, Logout</button>
      </div>
    `);
  },

  doLogout() {
    Store.state.sessionUser = null;
    Store.save();
    this.closeModal();
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.toast('Anda berhasil keluar (Logout)');
  },

  goPublic(hash = '') {
    Store.state.sessionUser = null;
    Store.save();
    this.render();
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60);
    else window.scrollTo({ top: 0, behavior: 'instant' });
  },

  setPortalTab(t) {
    this.portalTab = t;
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  setOrderFilter(f) { this.orderFilter = f; this.render(); },
  setReportPeriod(p) { this.reportPeriod = p; this.render(); },
  onPortalSearch(v) {
    this.searchQuery = v; this.render();
    const el = document.getElementById('portalSearch');
    if (el) { el.focus(); el.setSelectionRange(v.length, v.length); }
  },
  onCustSearch(v) {
    this.custQuery = v; this.render();
    const el = document.getElementById('custSearch');
    if (el) { el.focus(); el.setSelectionRange(v.length, v.length); }
  },

  /* ========================================================================
     PUBLIC CUSTOMER ACTIONS (UC03, UC04, UC15)
     ======================================================================== */
  setPubField(k, v, rerender = false) {
    this.pubForm[k] = v;
    if (rerender) this.render();
  },

  selectTrackedOrder(id) {
    this.trackedOrderId = id;
    this.render();
  },

  upsertCustomer(nama, wa, alamat = '') {
    const clean = Utils.normalizeWa(wa);
    let c = Store.state.pelanggan.find(p => p.wa === clean);
    if (!c) {
      c = { id: Store.state.nextCustomerId++, nama: nama.trim(), wa: clean, alamat: alamat.trim() };
      Store.state.pelanggan.push(c);
    } else {
      c.nama = nama.trim();
      if (alamat.trim()) c.alamat = alamat.trim();
    }
    return c;
  },

  submitPublicOrder(e) {
    e.preventDefault();
    const f = this.pubForm;
    const wa = Utils.normalizeWa(f.wa);
    if (!f.nama.trim() || wa.length < 9 || !f.alamat.trim()) return this.toast('Mohon isi nama, WA aktif, dan alamat lengkap');
    const cust = this.upsertCustomer(f.nama, wa, f.alamat);
    const lay = Store.state.layanan.find(l => l.id === f.layananId) || Store.state.layanan[0];
    const now = new Date().toISOString();
    const id = Store.state.nextOrderId++;
    const kode = `BEE-${String(id).padStart(6, '0')}`;

    Store.state.pesanan.unshift({
      id, kode, token: `tok-${id}-${Math.random().toString(36).slice(2, 7)}`,
      pelangganId: cust.id, namaPelanggan: cust.nama, noWa: cust.wa,
      alamat: f.alamat.trim(), catatanLokasi: f.catatan.trim(),
      layananId: lay.id, namaPaket: lay.nama, tarifPerKg: lay.tarif, slaJam: lay.slaJam,
      jalurOrder: 'online', jenisAntarJemput: f.opsiAntar, jarakKm: null,
      kloterJemputId: f.kloterId, kloterAntarId: null, statusAntarJemput: 'menunggu_konfirmasi',
      beratAktual: null, jumlahKantong: 0, kantong: [],
      biayaLaundry: null, biayaOngkir: 0, totalTagihan: null,
      statusPengerjaan: 'menunggu_konfirmasi', statusPembayaran: 'belum_bayar',
      metodeBayar: null, buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: now, waktuDiterima: null, tenggatSelesai: null, waktuLunas: null, waktuSelesai: null,
      logs: [{ waktu: now, pelaku: 'Pelanggan', ket: 'Mengajukan penjemputan online (UC04)' }]
    });
    Store.save();
    this.pubForm.nama = ''; this.pubForm.wa = ''; this.pubForm.alamat = ''; this.pubForm.catatan = '';
    this.trackedOrderId = id;
    this.render();
    this.toast(`Pesanan ${kode} tercatat! Menunggu konfirmasi Kasir.`);
    document.getElementById('cek-pesanan')?.scrollIntoView({ behavior: 'smooth' });
  },

  submitCustomerQris(id) {
    const o = this.findOrder(id); if (!o) return;
    const now = new Date().toISOString();
    o.statusPembayaran = 'menunggu_verifikasi';
    o.metodeBayar = 'qris';
    o.buktiQrisNominal = o.totalTagihan;
    o.buktiQrisWaktu = now;
    o.alasanTolakBayar = '';
    o.logs.push({ waktu: now, pelaku: 'Pelanggan', ket: `Mengunggah bukti QRIS (${Utils.rupiah(o.totalTagihan)})` });
    Store.save();
    this.render();
    this.toast(`Bukti QRIS ${o.kode} terkirim! Menunggu verifikasi Kasir.`);
  },

  /* ========================================================================
     PORTAL ACTIONS (UC05–UC21)
     ======================================================================== */
  findOrder(id) { return Store.state.pesanan.find(o => o.id === id); },
  actor() { return Store.state.sessionUser?.nama || 'Admin'; },

  /* UC05 */
  openConfirmOnline(id) {
    const o = this.findOrder(id); if (!o) return;
    this.confirmOngkir = 0;
    const p = Store.state.pengaturan;
    const kloters = Store.state.kloter.filter(k => k.status !== 'selesai');
    this.openSheet(`Konfirmasi Online ${o.kode} (UC05)`, `
      <div class="summary-panel" style="margin-top:0">
        <strong>${Utils.esc(o.namaPelanggan)}</strong> (${o.noWa})<br>
        <span class="muted" style="font-size:0.84rem">📍 ${Utils.esc(o.alamat)}</span>
      </div>
      <div class="f-group">
        <label class="f-label">Jarak Alamat via Jalan (km)</label>
        <input class="f-input" id="cKm" type="number" step="0.1" min="0.1" max="${p.maksJarakKm}" value="1.5" oninput="App.autoOngkir(this.value)">
      </div>
      <div class="f-group">
        <label class="f-label">Kategori Ongkir</label>
        <div class="radio-grid cols-2">
          <button type="button" class="radio-chip selected" id="ong0" onclick="App.pickOngkir(0)"><span class="r-dot"></span><span><span class="r-title">Gratis (Rp 0)</span><span class="r-sub">0–${p.batasGratisKm} km</span></span></button>
          <button type="button" class="radio-chip" id="ong1" onclick="App.pickOngkir(${p.ongkirJauh})"><span class="r-dot"></span><span><span class="r-title">${Utils.rupiah(p.ongkirJauh)}</span><span class="r-sub">&gt;${p.batasGratisKm}–${p.maksJarakKm} km</span></span></button>
        </div>
      </div>
      <div class="f-group">
        <label class="f-label">Slot Kloter Penjemputan</label>
        <select class="f-select" id="cKloter">
          ${kloters.map(k => {
            const used = Utils.countKloter(k.id);
            return `<option value="${k.id}" ${o.kloterJemputId === k.id ? 'selected' : ''} ${used >= k.kapasitas ? 'disabled' : ''}>${k.tanggal} · Kloter ${k.sesi === 'pagi' ? 'Pagi' : 'Sore'} (${used}/${k.kapasitas})</option>`;
          }).join('')}
        </select>
      </div>
      <button type="button" class="k-btn k-btn-primary k-btn-block" onclick="App.submitConfirmOnline(${o.id})">Terima Pesanan &amp; Jadwalkan Jemput</button>
    `);
  },
  autoOngkir(km) { this.pickOngkir((parseFloat(km) || 0) > Store.state.pengaturan.batasGratisKm ? Store.state.pengaturan.ongkirJauh : 0); },
  pickOngkir(v) {
    this.confirmOngkir = v;
    document.getElementById('ong0')?.classList.toggle('selected', v === 0);
    document.getElementById('ong1')?.classList.toggle('selected', v > 0);
  },
  submitConfirmOnline(id) {
    const o = this.findOrder(id);
    const km = parseFloat(document.getElementById('cKm').value) || 0;
    const kid = parseInt(document.getElementById('cKloter').value, 10);
    if (km > Store.state.pengaturan.maksJarakKm) return this.toast(`Jarak melebihi ${Store.state.pengaturan.maksJarakKm} km!`);
    o.jarakKm = km; o.biayaOngkir = this.confirmOngkir; o.kloterJemputId = kid;
    o.statusPengerjaan = 'menunggu_timbang'; o.statusAntarJemput = 'terjadwal_jemput';
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Dikonfirmasi (${km} km, ongkir ${Utils.rupiah(o.biayaOngkir)})` });
    Store.save(); this.closeSheet(); this.render(); this.toast(`${o.kode} diterima & dijadwalkan jemput!`);
  },

  /* UC06 Walk-In */
  onWalkinName(val) {
    this.walkin.nama = val;
    const c = Store.state.pelanggan.find(p => p.nama.toLowerCase() === val.trim().toLowerCase());
    if (c) { this.walkin.wa = c.wa; const el = document.getElementById('wWa'); if (el) el.value = c.wa; }
  },
  setWalkin(k, v, rerender = false) { this.walkin[k] = v; if (rerender) this.render(); },
  stepWalkin(k, delta, minVal) {
    this.walkin[k] = Math.max(minVal, Math.round(((Number(this.walkin[k]) || 0) + delta) * 10) / 10);
    this.render();
  },
  submitWalkin(e) {
    e.preventDefault();
    const w = this.walkin;
    const wa = Utils.normalizeWa(w.wa);
    if (!w.nama.trim() || wa.length < 9 || !w.berat || w.berat <= 0) return this.toast('Isi nama, WA valid, dan berat > 0 kg');
    const cust = this.upsertCustomer(w.nama, wa);
    const lay = Store.state.layanan.find(l => l.id === w.layananId) || Store.state.layanan[0];
    const now = new Date().toISOString();
    const id = Store.state.nextOrderId++;
    const kode = `BEE-${String(id).padStart(6, '0')}`;
    const cuci = Math.round(w.berat * lay.tarif);
    const ongkir = w.antar ? Store.state.pengaturan.ongkirJauh : 0;
    const total = cuci + ongkir;
    const bag = Math.max(1, parseInt(w.kantong, 10) || 1);

    Store.state.pesanan.unshift({
      id, kode, token: `tok-${id}-${Math.random().toString(36).slice(2, 7)}`,
      pelangganId: cust.id, namaPelanggan: cust.nama, noWa: cust.wa, alamat: cust.alamat || '', catatanLokasi: '',
      layananId: lay.id, namaPaket: lay.nama, tarifPerKg: lay.tarif, slaJam: lay.slaJam,
      jalurOrder: 'walk_in', jenisAntarJemput: w.antar ? 'antar_saja' : 'ambil_sendiri', jarakKm: 0,
      kloterJemputId: null, kloterAntarId: null, statusAntarJemput: 'tidak_ada',
      beratAktual: w.berat, jumlahKantong: bag, kantong: Array.from({ length: bag }, (_, i) => `${kode}-${i + 1}`),
      biayaLaundry: cuci, biayaOngkir: ongkir, totalTagihan: total,
      statusPengerjaan: 'dalam_antrean', statusPembayaran: w.lunas ? 'lunas' : 'belum_bayar',
      metodeBayar: w.lunas ? 'tunai' : null, buktiQrisNominal: null, alasanTolakBayar: '', alasanBatal: '',
      dibuatPada: now, waktuDiterima: now,
      tenggatSelesai: Store.calcDeadline(now, lay.slaJam, Store.state.pengaturan.hariLibur),
      waktuLunas: w.lunas ? now : null, waktuSelesai: null,
      logs: [{ waktu: now, pelaku: this.actor(), ket: `Pesanan toko dicatat (${w.berat} kg, ${bag} kantong)` }]
    });
    Store.save();
    this.walkin = { nama: '', wa: '', layananId: 1, berat: 3, kantong: 1, antar: false, lunas: false };
    this.portalTab = 'antrean';
    this.render();
    this.openOrderDetail(id);
    this.toast(`Pesanan ${kode} berhasil dibuat!`);
  },

  /* UC07 Timbang */
  openWeigh(id) {
    const o = this.findOrder(id); if (!o) return;
    this.openSheet(`Timbang Cucian ${o.kode} (UC07)`, `
      <div class="summary-panel" style="margin-top:0"><strong>${Utils.esc(o.namaPelanggan)}</strong> · Paket ${o.namaPaket} (${Utils.rupiah(o.tarifPerKg)}/kg)</div>
      <div class="grid-2">
        <div class="f-group"><label class="f-label">Berat Aktual (kg)</label><input class="f-input" id="tKg" type="number" step="0.1" min="0.1" value="3.5"></div>
        <div class="f-group"><label class="f-label">Jumlah Kantong</label><input class="f-input" id="tBag" type="number" min="1" max="10" value="1"></div>
      </div>
      <button type="button" class="k-btn k-btn-primary k-btn-block" onclick="App.submitWeigh(${o.id})">Simpan Berat &amp; Masukkan Antrean</button>
    `);
  },
  submitWeigh(id) {
    const o = this.findOrder(id);
    const kg = parseFloat(document.getElementById('tKg').value);
    const bag = Math.max(1, parseInt(document.getElementById('tBag').value, 10) || 1);
    if (!kg || kg <= 0) return this.toast('Berat harus lebih dari 0 kg');
    const now = new Date().toISOString();
    o.beratAktual = kg; o.jumlahKantong = bag;
    o.kantong = Array.from({ length: bag }, (_, i) => `${o.kode}-${i + 1}`);
    o.biayaLaundry = Math.round(kg * o.tarifPerKg);
    o.totalTagihan = o.biayaLaundry + (o.biayaOngkir || 0);
    o.waktuDiterima = o.waktuDiterima || now;
    o.tenggatSelesai = Store.calcDeadline(o.waktuDiterima, o.slaJam, Store.state.pengaturan.hariLibur);
    o.statusPengerjaan = 'dalam_antrean'; o.statusAntarJemput = 'tiba_di_toko';
    o.logs.push({ waktu: now, pelaku: this.actor(), ket: `Ditimbang ${kg} kg (${bag} kantong). Total ${Utils.rupiah(o.totalTagihan)}` });
    Store.save(); this.closeSheet(); this.render(); this.toast(`Tagihan ${o.kode}: ${Utils.rupiah(o.totalTagihan)}`);
  },

  /* UC09 & UC12 */
  updateWorkStatus(id, next) {
    const o = this.findOrder(id); if (!o) return;
    o.statusPengerjaan = next;
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Status diubah ke ${Utils.statusInfo(next).label}` });
    Store.save(); this.render(); this.toast(`${o.kode} → ${Utils.statusInfo(next).label}`);
  },
  completeHandover(id) {
    const o = this.findOrder(id); if (!o) return;
    if (o.statusPembayaran !== 'lunas') return this.toast('Terkunci! Pembayaran harus Lunas dulu (UC12)');
    const now = new Date().toISOString();
    o.statusPengerjaan = 'selesai';
    o.statusAntarJemput = 'sudah_diambil';
    o.waktuSelesai = now;
    o.logs.push({ waktu: now, pelaku: this.actor(), ket: 'Cucian bersih diserahkan ke pelanggan di toko (UC12) — ulasan terbuka' });
    Store.save(); this.closeSheet(); this.render(); this.toast(`Cucian bersih ${o.kode} diserahkan! Ulasan pelanggan kini terbuka ⭐`);
  },

  /* UC16 */
  verifyQris(id, ok, reason = '') {
    const o = this.findOrder(id); if (!o) return;
    const now = new Date().toISOString();
    if (ok) {
      o.statusPembayaran = 'lunas'; o.metodeBayar = 'qris'; o.waktuLunas = now; o.alasanTolakBayar = '';
      o.logs.push({ waktu: now, pelaku: this.actor(), ket: `QRIS diverifikasi Lunas (${Utils.rupiah(o.totalTagihan)})` });
      this.toast(`QRIS ${o.kode} resmi Lunas!`);
    } else {
      o.statusPembayaran = 'pembayaran_ditolak'; o.alasanTolakBayar = reason || 'Dana belum masuk / nominal tidak sesuai';
      o.logs.push({ waktu: now, pelaku: this.actor(), ket: `QRIS ditolak: ${o.alasanTolakBayar}` });
      this.toast(`Bukti QRIS ${o.kode} ditolak`);
    }
    Store.save(); this.closeModal(); this.closeSheet(); this.render();
  },
  promptRejectQris(id) {
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Tolak Bukti QRIS?</h3>
      <input class="f-input mb-12" id="rqWhy" value="Dana belum masuk ke mutasi merchant QRIS">
      <div class="row">
        <button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button>
        <button type="button" class="k-btn k-btn-danger flex-1" onclick="App.verifyQris(${id}, false, document.getElementById('rqWhy').value)">Tolak</button>
      </div>
    `);
  },
  payCash(id) {
    const o = this.findOrder(id); if (!o) return;
    const now = new Date().toISOString();
    o.statusPembayaran = 'lunas'; o.metodeBayar = 'tunai'; o.waktuLunas = now;
    o.logs.push({ waktu: now, pelaku: this.actor(), ket: `Lunas Tunai dicatat (${Utils.rupiah(o.totalTagihan)})` });
    Store.save(); this.render(); this.toast(`Lunas Tunai tercatat untuk ${o.kode}`);
  },

  /* UC13 & UC14 */
  assignToKloter(id) {
    const o = this.findOrder(id);
    const k = Store.state.kloter.find(x => x.status !== 'selesai' && Utils.countKloter(x.id) < x.kapasitas);
    if (!o || !k) return this.toast('Kuota kloter sudah penuh (maks 3 tujuan)');
    o.kloterAntarId = k.id; o.statusAntarJemput = 'terjadwal_antar';
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Dijadwalkan antar (${k.tanggal} ${k.sesi})` });
    Store.save(); this.render(); this.toast(`${o.kode} dijadwalkan antar!`);
  },
  advanceDelivery(id, next) {
    const o = this.findOrder(id); if (!o) return;
    if (next === 'sudah_diantar' && o.statusPembayaran !== 'lunas') {
      return this.toast('Terkunci! Pembayaran harus Lunas dulu sebelum selesai diantar');
    }
    const now = new Date().toISOString();
    o.statusAntarJemput = next;
    if (next === 'tiba_di_toko') o.waktuDiterima = now;
    if (next === 'sudah_diantar') { o.statusPengerjaan = 'selesai'; o.waktuSelesai = now; }
    o.logs.push({ waktu: now, pelaku: this.actor(), ket: next === 'sudah_diantar' ? 'Cucian bersih sudah diantar & dikembalikan ke pelanggan (UC14) — ulasan terbuka' : `Lapangan (UC14): ${Utils.deliveryInfo(next)}` });
    Store.save(); this.render();
    this.toast(next === 'sudah_diantar' ? `Cucian bersih ${o.kode} sudah diantar! Ulasan pelanggan kini terbuka ⭐` : `Status ${o.kode}: ${Utils.deliveryInfo(next)}`);
  },
  promptFailDeliver(id) {
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Tandai Gagal Diantar?</h3>
      <input class="f-input mb-12" id="fWhy" value="Lokasi tidak aman dititip, dibawa kembali ke toko">
      <div class="row">
        <button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button>
        <button type="button" class="k-btn k-btn-danger flex-1" onclick="App.submitFail(${id})">Simpan Kendala</button>
      </div>
    `);
  },
  submitFail(id) {
    const o = this.findOrder(id); const r = document.getElementById('fWhy').value.trim();
    if (!o || !r) return;
    o.statusAntarJemput = 'gagal_diantar'; o.kloterAntarId = null;
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Gagal Diantar: ${r}` });
    Store.save(); this.closeModal(); this.render(); this.toast('Kendala gagal antar dicatat');
  },

  /* UC10, UC11 Detail, Koreksi, Batal, Print, WA */
  openOrderDetail(id) {
    const o = this.findOrder(id); if (!o) return;
    const isKasir = Store.state.sessionUser?.role === 'kasir_manajerial';
    const canCancel = isKasir && ['menunggu_konfirmasi', 'menunggu_timbang', 'dalam_antrean'].includes(o.statusPengerjaan);

    this.openSheet(`Detail Pesanan ${o.kode}`, `
      <div class="summary-panel" style="margin-top:0">
        <div class="between mb-8"><strong>${Utils.esc(o.namaPelanggan)}</strong><span class="badge ${Utils.statusInfo(o.statusPengerjaan).cls}">${Utils.statusInfo(o.statusPengerjaan).label}</span></div>
        <div class="sum-row"><span>WhatsApp</span><strong>${o.noWa}</strong></div>
        <div class="sum-row"><span>Paket &amp; Berat</span><strong>${o.namaPaket} · ${Utils.kg(o.beratAktual)}</strong></div>
        <div class="sum-row"><span>Pembayaran</span><span class="badge ${Utils.payInfo(o.statusPembayaran).cls}">${Utils.payInfo(o.statusPembayaran).label}</span></div>
        <div class="sum-row total"><span>Total Tagihan</span><span>${Utils.rupiah(o.totalTagihan)}</span></div>
        ${o.kantong?.length ? `<div class="row mt-12">${o.kantong.map(k => `<span class="bag-tag">${k}</span>`).join('')}</div>` : ''}
      </div>

      <div class="row mb-16">
        <button type="button" class="k-btn k-btn-wa k-btn-sm flex-1" onclick="App.openWa(${o.id})">Kirim WhatsApp</button>
        <button type="button" class="k-btn k-btn-outline k-btn-sm flex-1" onclick="App.printLabel(${o.id})">Cetak Label Kantong</button>
      </div>

      ${isKasir && o.statusPengerjaan !== 'selesai' && o.statusPengerjaan !== 'dibatalkan' ? `
        <div class="row mb-16">
          ${o.beratAktual !== null ? `<button type="button" class="k-btn k-btn-outline k-btn-xs flex-1" onclick="App.promptCorrect(${o.id})">Koreksi Berat (UC11)</button>` : ''}
          ${canCancel ? `<button type="button" class="k-btn k-btn-danger k-btn-xs flex-1" onclick="App.promptCancel(${o.id})">Batalkan Pesanan (UC11)</button>` : ''}
        </div>
      ` : ''}

      <strong style="display:block; margin-bottom:8px; color:var(--navy)">Riwayat Audit Status</strong>
      ${[...o.logs].reverse().map(l => `
        <div style="padding:7px 0; border-top:1px solid var(--border-cool); font-size:0.83rem">
          <strong>${Utils.esc(l.ket)}</strong><br><span class="muted">${Utils.esc(l.pelaku)} · ${Utils.shortDate(l.waktu)}</span>
        </div>
      `).join('')}
    `);
  },
  promptCorrect(id) {
    const o = this.findOrder(id);
    this.openDialog(`
      <h3 style="margin:0 0 10px; font-family:var(--font-heading); color:var(--navy)">Koreksi Data ${o.kode} (UC11)</h3>
      <div class="f-group"><label class="f-label">Berat Baru (kg)</label><input class="f-input" id="kKg" type="number" step="0.1" value="${o.beratAktual}"></div>
      <div class="f-group"><label class="f-label">Alasan Koreksi (Wajib Audit)</label><input class="f-input" id="kWhy" placeholder="Misal: Salah ketik angka timbangan"></div>
      <div class="row"><button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button><button type="button" class="k-btn k-btn-primary flex-1" onclick="App.submitCorrect(${id})">Simpan</button></div>
    `);
  },
  submitCorrect(id) {
    const o = this.findOrder(id);
    const kg = parseFloat(document.getElementById('kKg').value);
    const why = document.getElementById('kWhy').value.trim();
    if (!kg || kg <= 0 || !why) return this.toast('Isi berat baru & alasan koreksi');
    const old = o.beratAktual;
    o.beratAktual = kg; o.biayaLaundry = Math.round(kg * o.tarifPerKg); o.totalTagihan = o.biayaLaundry + (o.biayaOngkir || 0);
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Koreksi berat ${old} → ${kg} kg (${why})` });
    Store.save(); this.closeModal(); this.render(); this.openOrderDetail(id); this.toast('Koreksi dicatat di log audit');
  },
  promptCancel(id) {
    const o = this.findOrder(id);
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Batalkan ${o.kode}? (UC11)</h3>
      <input class="f-input mb-12" id="bWhy" placeholder="Alasan pembatalan (wajib)">
      <div class="row"><button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Tidak</button><button type="button" class="k-btn k-btn-danger flex-1" onclick="App.submitCancel(${id})">Ya, Batalkan</button></div>
    `);
  },
  submitCancel(id) {
    const o = this.findOrder(id); const why = document.getElementById('bWhy').value.trim();
    if (!why) return this.toast('Alasan pembatalan wajib diisi');
    o.statusPengerjaan = 'dibatalkan'; o.alasanBatal = why;
    o.logs.push({ waktu: new Date().toISOString(), pelaku: this.actor(), ket: `Dibatalkan: ${why}` });
    Store.save(); this.closeModal(); this.closeSheet(); this.render(); this.toast(`${o.kode} dibatalkan`);
  },

  openWa(id) {
    const o = this.findOrder(id); if (!o) return;
    const msg = Utils.waMessage(o);
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Kirim WhatsApp</h3>
      <textarea class="f-textarea mb-12" id="waBox" rows="6">${Utils.esc(msg)}</textarea>
      <div class="row">
        <button type="button" class="k-btn k-btn-outline flex-1" onclick="navigator.clipboard?.writeText(document.getElementById('waBox').value); App.closeModal(); App.toast('Pesan disalin!')">Salin</button>
        <a class="k-btn k-btn-wa flex-1" href="https://wa.me/${o.noWa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" onclick="App.closeModal()">Buka WA</a>
      </div>
    `);
  },

  printLabel(id) {
    const o = this.findOrder(id); if (!o) return;
    const bags = o.kantong?.length ? o.kantong : [o.kode];
    document.getElementById('printArea').innerHTML = bags.map((b, i) => `
      <div class="print-lbl">
        <div style="font-size:18px; font-weight:bold">BEE LAUNDRY</div>
        <div>===========================</div>
        <div style="font-size:20px; font-weight:bold; margin:6px 0">${b}</div>
        <div>Pelanggan: ${Utils.esc(o.namaPelanggan)}</div>
        <div>Paket: ${o.namaPaket} | Berat: ${Utils.kg(o.beratAktual)}</div>
        <div>Kantong ${i + 1} dari ${bags.length}</div>
        <div>Total: ${Utils.rupiah(o.totalTagihan)} (${Utils.payInfo(o.statusPembayaran).label})</div>
      </div>
    `).join('');
    window.print();
  },

  openCustomerHistory(cid) {
    const c = Store.state.pelanggan.find(p => p.id === cid); if (!c) return;
    const list = Store.state.pesanan.filter(o => o.pelangganId === cid);
    this.openSheet(`Riwayat ${c.nama}`, list.slice(0, 15).map(o => `
      <div class="summary-panel" style="cursor:pointer" onclick="App.openOrderDetail(${o.id})">
        <div class="between"><strong>${o.kode} · ${o.namaPaket}</strong><strong>${Utils.rupiah(o.totalTagihan)}</strong></div>
        <div class="between mt-8" style="font-size:0.8rem"><span>${Utils.kg(o.beratAktual)} · ${Utils.shortDate(o.dibuatPada)}</span><span class="badge ${Utils.statusInfo(o.statusPengerjaan).cls}">${Utils.statusInfo(o.statusPengerjaan).label}</span></div>
      </div>
    `).join(''));
  },

  /* UC19 CSV */
  exportCSV(period) {
    const h = ['Kode', 'Tanggal Terima', 'Pelanggan', 'WA', 'Paket', 'Berat (kg)', 'Total Tagihan', 'Status', 'Pembayaran'];
    const rows = Store.state.pesanan.map(o => [o.kode, Utils.shortDate(o.dibuatPada), `"${o.namaPelanggan}"`, `"'${o.noWa}"`, o.namaPaket, o.beratAktual ?? '', o.totalTagihan ?? '', Utils.statusInfo(o.statusPengerjaan).label, Utils.payInfo(o.statusPembayaran).label]);
    const csv = '\uFEFF' + [h.join(','), ...rows.map(r => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Laporan_Bee_Laundry_${period}_${Store.toDateKey(new Date())}.csv`;
    a.click();
    this.toast('Laporan Excel (.csv) berhasil diunduh!');
  },

  /* UC20 */
  saveUC20() {
    const r = parseInt(document.getElementById('sReg').value, 10);
    const e = parseInt(document.getElementById('sExp').value, 10);
    const g = parseFloat(document.getElementById('sGratis').value);
    const o = parseInt(document.getElementById('sOngkir').value, 10);
    const m = parseFloat(document.getElementById('sMaks').value);
    const k = parseInt(document.getElementById('sKap').value, 10);
    if (r <= 0 || e <= 0 || g < 0 || o < 0 || m <= 0 || k <= 0) return this.toast('Input tidak boleh negatif atau nol');
    Store.state.layanan[0].tarif = r; Store.state.layanan[1].tarif = e;
    const p = Store.state.pengaturan;
    p.batasGratisKm = g; p.ongkirJauh = o; p.maksJarakKm = m; p.kapasitasKloter = k;
    p.cutoffPagi = document.getElementById('sCutP').value || '06:30';
    p.cutoffSore = document.getElementById('sCutS').value || '16:00';
    Store.state.kloter.forEach(kl => { if (kl.status !== 'selesai') kl.kapasitas = k; });
    Store.save(); this.render(); this.toast('Pengaturan layanan & kloter disimpan!');
  },
  addHoliday() {
    const tanggal = document.getElementById('holDate').value;
    const ket = document.getElementById('holDesc').value.trim();
    if (!tanggal || !ket) return this.toast('Pilih tanggal & isi keterangan libur');
    Store.state.pengaturan.hariLibur.push({ id: Store.state.nextHolidayId++, tanggal, keterangan: ket });
    Store.save(); this.render(); this.toast('Tanggal merah ditambahkan');
  },
  removeHoliday(id) {
    Store.state.pengaturan.hariLibur = Store.state.pengaturan.hariLibur.filter(h => h.id !== id);
    Store.save(); this.render(); this.toast('Tanggal merah dihapus');
  },

  /* UC21 */
  addUserUC21(e) {
    e.preventDefault();
    const nama = document.getElementById('uNama').value.trim();
    const username = document.getElementById('uUser').value.trim().toLowerCase();
    const password = document.getElementById('uPass').value;
    const role = document.getElementById('uRole').value;
    if (password.length < 6) return this.toast('Password minimal 6 karakter');
    if (Store.state.users.some(u => u.username.toLowerCase() === username)) return this.toast('Username sudah digunakan akun lain');
    Store.state.users.push({
      id: Store.state.nextUserId++, nama, username, password, role,
      roleLabel: role === 'kasir_manajerial' ? 'Kasir Manajerial' : 'Pegawai Operasional', aktif: true
    });
    Store.save(); this.render(); this.toast(`Akun ${nama} berhasil ditambahkan!`);
  },
  toggleUser(id) {
    const u = Store.state.users.find(x => x.id === id);
    if (!u || u.role === 'pemilik') return;
    u.aktif = !u.aktif;
    Store.save(); this.render(); this.toast(`${u.nama} ${u.aktif ? 'diaktifkan' : 'dinonaktifkan'}`);
  },

  /* ULASAN & RATING TERVERIFIKASI (Khusus Pesanan Selesai — Seperti Shopee) */
  setReviewField(k, v, rerender = false) {
    this.reviewForm[k] = v;
    if (rerender) this.render();
  },
  setReviewRating(n) {
    this.reviewForm.rating = Math.max(1, Math.min(5, Number(n) || 5));
    this.render();
    document.getElementById('nilai-pesanan')?.scrollIntoView({ behavior: 'instant', block: 'nearest' });
  },
  toggleReviewTag(tag) {
    const idx = this.reviewForm.tags.indexOf(tag);
    if (idx >= 0) this.reviewForm.tags.splice(idx, 1);
    else this.reviewForm.tags.push(tag);
    this.render();
  },
  setReviewFilter(f) {
    this.reviewFilter = f;
    this.render();
  },
  openCompletedOrderToReview() {
    const doneUnreviewed = Store.state.pesanan.filter(o => Utils.isReturnedClean(o) && !Utils.findReviewByOrder(o));
    const target = doneUnreviewed[doneUnreviewed.length - 1] || Store.state.pesanan.find(o => Utils.isReturnedClean(o));
    if (target) this.trackedOrderId = target.id;
    this.render();
    setTimeout(() => {
      document.getElementById('nilai-pesanan')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('rKomentar')?.focus();
    }, 60);
  },
  submitOrderReview(e, orderId) {
    e.preventDefault();
    const o = this.findOrder(orderId);
    if (!o) return this.toast('Pesanan tidak ditemukan');
    if (!Utils.isReturnedClean(o)) {
      return this.toast('Penilaian baru terbuka setelah cucian selesai dicuci, lunas, dan dikembalikan bersih ke pelanggan');
    }
    if (Utils.findReviewByOrder(o)) {
      return this.toast('Pesanan ini sudah pernah dinilai (1 pesanan = 1 ulasan)');
    }
    const rf = this.reviewForm;
    if (!rf.komentar.trim()) return this.toast('Mohon tulis ulasan singkat pengalaman Anda');
    if (!Array.isArray(Store.state.ulasan)) Store.state.ulasan = [];
    const id = Store.state.nextReviewId || (Store.state.ulasan.length + 1);
    Store.state.nextReviewId = id + 1;
    Store.state.ulasan.unshift({
      id,
      pesananId: o.id,
      nama: o.namaPelanggan,
      paket: `Paket ${o.namaPaket}`,
      kodePesanan: o.kode,
      rating: rf.rating || 5,
      tags: [...rf.tags],
      komentar: rf.komentar.trim(),
      dibuatPada: new Date().toISOString(),
      balasan: '',
      balasanOleh: '',
      balasanPada: null,
      terverifikasi: true,
      disembunyikan: false
    });
    Store.save();
    this.reviewForm = { rating: 5, tags: ['Wangi & Rapi'], komentar: '' };
    this.reviewFilter = 'semua';
    this.render();
    this.toast(`Terima kasih ${o.namaPelanggan}! Penilaian ${o.kode} sudah tampil ⭐`);
    document.getElementById('ulasan')?.scrollIntoView({ behavior: 'smooth' });
  },
  quickReplyReview(id, presetIdx) {
    const presets = [
      'Terima kasih banyak! Ditunggu cucian berikutnya ya 😊',
      'Alhamdulillah senang cuciannya wangi & rapi. Sehat selalu!',
      'Terima kasih masukannya, segera kami tingkatkan lagi pelayanannya ya.'
    ];
    this.saveReviewReply(id, presets[presetIdx] || presets[0]);
  },
  submitCustomReplyReview(id) {
    const el = document.getElementById(`replyInput_${id}`);
    const txt = el ? el.value.trim() : '';
    if (!txt) return this.toast('Tulis balasan dulu atau klik tombol balasan cepat');
    this.saveReviewReply(id, txt);
  },
  saveReviewReply(id, txt) {
    const r = (Store.state.ulasan || []).find(x => x.id === id);
    if (!r) return;
    r.balasan = txt;
    r.balasanOleh = this.actor();
    r.balasanPada = new Date().toISOString();
    Store.save();
    this.render();
    this.toast(`Balasan untuk ${r.nama} sudah diterbitkan!`);
  },
  toggleHideReview(id) {
    const r = (Store.state.ulasan || []).find(x => x.id === id);
    if (!r) return;
    r.disembunyikan = !r.disembunyikan;
    Store.save();
    this.render();
    this.toast(r.disembunyikan ? 'Ulasan disembunyikan dari publik' : 'Ulasan ditampilkan kembali');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
