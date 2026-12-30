/* ==========================================================================
   Bee Laundry — Controller Aplikasi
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
  busy: false,

  pubForm: { nama: '', wa: '', alamat: '', catatan: '', layananId: 1, opsiAntar: 'jemput_antar', kloterId: null },
  walkin: { nama: '', wa: '', layananId: 1, berat: 3, kantong: 1, antar: false, lunas: false },
  reviewForm: { rating: 5, tags: ['Wangi & Rapi'], komentar: '' },
  reviewFilter: 'semua',

  renderLoader() {
    return `
      <div class="bee-loader-screen" role="status" aria-live="polite" aria-label="Memuat Bee Laundry">
        <div class="bee-loader-ring">
          <img src="assets/bee-logo.svg" alt="Bee Laundry">
        </div>
        <div class="bee-loader-title">BEE LAUNDRY</div>
        <div class="bee-loader-sub">Menyiapkan layanan...</div>
        <div class="bee-loader-bar" aria-hidden="true"></div>
      </div>
    `;
  },

  async init() {
    const root = document.getElementById('appRoot');
    if (root && !root.querySelector('.bee-loader-screen')) {
      root.innerHTML = this.renderLoader();
    }
    const tok = new URLSearchParams(location.search).get('token') || '';
    const res = await Store.init(tok);

    const avail = Store.state.kloter.find(k => k.status !== 'selesai' && Utils.countKloter(k.id) < k.kapasitas)
      || Store.state.kloter.find(k => k.status !== 'selesai');
    if (avail) this.pubForm.kloterId = avail.id;

    // Jika URL memiliki ?token=..., buka pesanan terkait pada bagian Cek Status
    if (tok) {
      const found = Store.state.pesanan.find(o => o.token === tok);
      if (found) this.trackedOrderId = found.id;
    }

    this.applyFontPref();
    this.render();
    this.setupScrollEffects();
    if (!res.ok) {
      this.toast('Koneksi server terganggu, menampilkan data sementara');
    }
  },

  async runAction(action, payload = {}) {
    if (this.busy) return null;
    this.busy = true;
    try {
      const res = await Store.action(action, payload);
      if (!res.ok) {
        this.toast(res.error || 'Gagal menyimpan perubahan');
        return null;
      }
      return res;
    } catch (err) {
      this.toast(err.message || 'Gagal terhubung ke server');
      return null;
    } finally {
      this.busy = false;
    }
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
    this.openSheet('Panduan Singkat Portal', `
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
     Login & Logout Portal Internal
     ======================================================================== */
  openLoginModal() {
    this.openSheet('Masuk Portal Internal', `
      <p class="muted" style="margin:0 0 14px; font-size:0.86rem">
        Sistem otomatis mengenali peran akun (<strong>Kasir Manajerial</strong>, <strong>Pegawai Operasional</strong>, atau <strong>Pemilik / Admin</strong>) tanpa perlu memilih role manual.
      </p>

      <form onsubmit="App.submitLogin(event)" class="mb-16">
        <div class="f-group">
          <label class="f-label" for="lUser">Username</label>
          <input class="f-input" id="lUser" placeholder="Masukkan username" required>
        </div>
        <div class="f-group">
          <label class="f-label" for="lPass">Password</label>
          <input class="f-input" id="lPass" type="password" placeholder="Masukkan password" required>
        </div>
        <button type="submit" class="k-btn k-btn-primary k-btn-block">Login ke Portal</button>
      </form>

      <div class="summary-panel" style="margin-bottom:0">
        <div style="font-size:0.78rem; font-weight:800; color:var(--navy); margin-bottom:8px; text-transform:uppercase; letter-spacing:0.08em">
          Atau Masuk Cepat 1-Klik:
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

  async submitLogin(e) {
    e.preventDefault();
    const u = document.getElementById('lUser').value.trim().toLowerCase();
    const p = document.getElementById('lPass').value;
    try {
      const res = await Store.auth('login', { username: u, password: p });
      if (!res.ok) return this.toast(res.error || 'Username atau password tidak cocok');
      this.completeLogin(res.user);
    } catch (err) {
      this.toast(err.message || 'Gagal terhubung ke server');
    }
  },

  async quickLogin(username) {
    try {
      const res = await Store.auth('quick_login', { username });
      if (!res.ok) return this.toast(res.error || 'Gagal masuk cepat');
      this.completeLogin(res.user);
    } catch (err) {
      this.toast(err.message || 'Gagal terhubung ke server');
    }
  },

  completeLogin(user) {
    this.portalTab = user.role === 'kasir_manajerial' ? 'online' : (user.role === 'operasional' ? 'tugas_kloter' : 'dashboard');
    this.closeSheet();
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.toast(`Selamat datang, ${user.nama} (${user.roleLabel})!`);
  },

  confirmLogout() {
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Keluar dari Portal?</h3>
      <p class="muted" style="margin:0 0 18px; font-size:0.88rem">Sesi login Anda akan diakhiri dan halaman operasional dikunci kembali.</p>
      <div class="row">
        <button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button>
        <button type="button" class="k-btn k-btn-danger flex-1" onclick="App.doLogout()">Ya, Logout</button>
      </div>
    `);
  },

  async doLogout() {
    await Store.auth('logout');
    this.closeModal();
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.toast('Anda berhasil keluar (Logout)');
  },

  async goPublic(hash = '') {
    await Store.auth('logout');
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
     Aksi Pelanggan Publik
     ======================================================================== */
  setPubField(k, v, rerender = false) {
    this.pubForm[k] = v;
    if (rerender) this.render();
  },

  selectTrackedOrder(id) {
    this.trackedOrderId = id;
    this.render();
  },

  async submitPublicOrder(e) {
    e.preventDefault();
    const f = this.pubForm;
    const wa = Utils.normalizeWa(f.wa);
    if (!f.nama.trim() || wa.length < 9 || !f.alamat.trim()) return this.toast('Mohon isi nama, WA aktif, dan alamat lengkap');
    const res = await this.runAction('create_public_order', {
      nama: f.nama.trim(),
      wa,
      alamat: f.alamat.trim(),
      catatan: f.catatan.trim(),
      layananId: f.layananId,
      opsiAntar: f.opsiAntar,
      kloterId: f.kloterId
    });
    if (!res) return;
    this.pubForm.nama = ''; this.pubForm.wa = ''; this.pubForm.alamat = ''; this.pubForm.catatan = '';
    this.trackedOrderId = res.result.orderId;
    this.render();
    this.toast(`Pesanan ${res.result.kode} tercatat! Menunggu konfirmasi Kasir.`);
    document.getElementById('cek-pesanan')?.scrollIntoView({ behavior: 'smooth' });
  },

  readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
      reader.readAsDataURL(file);
    });
  },

  async submitCustomerQris(id) {
    const o = this.findOrder(id); if (!o) return;
    const fileInput = document.getElementById('qrisFileUpload');
    let imageBase64 = null;
    if (fileInput && fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      if (file.size > 5 * 1024 * 1024) return this.toast('Ukuran gambar maksimal 5 MB');
      try {
        imageBase64 = await this.readFileAsDataUrl(file);
      } catch (err) {
        return this.toast(err.message);
      }
    }
    const res = await this.runAction('submit_qris', { orderId: id, imageBase64 });
    if (!res) return;
    this.render();
    this.toast(`Bukti QRIS ${o.kode} terkirim! Menunggu verifikasi Kasir.`);
  },

  /* ========================================================================
     Aksi Portal Internal
     ======================================================================== */
  findOrder(id) { return Store.state.pesanan.find(o => o.id === id); },
  actor() { return Store.state.sessionUser?.nama || 'Admin'; },

  /* Konfirmasi Pesanan Online */
  openConfirmOnline(id) {
    const o = this.findOrder(id); if (!o) return;
    this.confirmOngkir = 0;
    const p = Store.state.pengaturan;
    const kloters = Store.state.kloter.filter(k => k.status !== 'selesai');
    this.openSheet(`Konfirmasi Pesanan ${o.kode}`, `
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
  async submitConfirmOnline(id) {
    const o = this.findOrder(id);
    const km = parseFloat(document.getElementById('cKm').value) || 0;
    const kid = parseInt(document.getElementById('cKloter').value, 10);
    if (km > Store.state.pengaturan.maksJarakKm) return this.toast(`Jarak melebihi ${Store.state.pengaturan.maksJarakKm} km!`);
    const res = await this.runAction('confirm_online', {
      orderId: id,
      jarakKm: km,
      biayaOngkir: this.confirmOngkir,
      kloterId: kid
    });
    if (!res) return;
    this.closeSheet(); this.render(); this.toast(`${o.kode} diterima & dijadwalkan jemput!`);
  },

  /* Pesanan Walk-In */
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
  async submitWalkin(e) {
    e.preventDefault();
    const w = this.walkin;
    const wa = Utils.normalizeWa(w.wa);
    if (!w.nama.trim() || wa.length < 9 || !w.berat || w.berat <= 0) return this.toast('Isi nama, WA valid, dan berat > 0 kg');
    const res = await this.runAction('create_walkin', {
      nama: w.nama.trim(),
      wa,
      layananId: w.layananId,
      berat: w.berat,
      kantong: w.kantong,
      antar: w.antar,
      lunas: w.lunas
    });
    if (!res) return;
    this.walkin = { nama: '', wa: '', layananId: 1, berat: 3, kantong: 1, antar: false, lunas: false };
    this.portalTab = 'antrean';
    this.render();
    this.openOrderDetail(res.result.orderId);
    this.toast(`Pesanan ${res.result.kode} berhasil dibuat!`);
  },

  /* Timbang Cucian */
  openWeigh(id) {
    const o = this.findOrder(id); if (!o) return;
    this.openSheet(`Timbang Cucian ${o.kode}`, `
      <div class="summary-panel" style="margin-top:0"><strong>${Utils.esc(o.namaPelanggan)}</strong> · Paket ${o.namaPaket} (${Utils.rupiah(o.tarifPerKg)}/kg)</div>
      <div class="grid-2">
        <div class="f-group"><label class="f-label">Berat Aktual (kg)</label><input class="f-input" id="tKg" type="number" step="0.1" min="0.1" value="3.5"></div>
        <div class="f-group"><label class="f-label">Jumlah Kantong</label><input class="f-input" id="tBag" type="number" min="1" max="10" value="1"></div>
      </div>
      <button type="button" class="k-btn k-btn-primary k-btn-block" onclick="App.submitWeigh(${o.id})">Simpan Berat &amp; Masukkan Antrean</button>
    `);
  },
  async submitWeigh(id) {
    const o = this.findOrder(id);
    const kg = parseFloat(document.getElementById('tKg').value);
    const bag = Math.max(1, parseInt(document.getElementById('tBag').value, 10) || 1);
    if (!kg || kg <= 0) return this.toast('Berat harus lebih dari 0 kg');
    const res = await this.runAction('weigh_order', { orderId: id, berat: kg, kantong: bag });
    if (!res) return;
    this.closeSheet(); this.render(); this.toast(`Tagihan ${o.kode}: ${Utils.rupiah(res.result.totalTagihan)}`);
  },

  /* Update Status & Serah Terima */
  async updateWorkStatus(id, next) {
    const o = this.findOrder(id); if (!o) return;
    const res = await this.runAction('update_work_status', { orderId: id, nextStatus: next });
    if (!res) return;
    this.render(); this.toast(`${o.kode} → ${Utils.statusInfo(next).label}`);
  },
  async completeHandover(id) {
    const o = this.findOrder(id); if (!o) return;
    if (o.statusPembayaran !== 'lunas') return this.toast('Terkunci! Pembayaran harus Lunas terlebih dahulu');
    const res = await this.runAction('complete_handover', { orderId: id });
    if (!res) return;
    this.closeSheet(); this.render(); this.toast(`Cucian bersih ${o.kode} diserahkan! Ulasan pelanggan kini terbuka ⭐`);
  },

  /* Verifikasi Pembayaran */
  async verifyQris(id, ok, reason = '') {
    const o = this.findOrder(id); if (!o) return;
    const res = await this.runAction('verify_qris', { orderId: id, ok, reason });
    if (!res) return;
    this.closeModal(); this.closeSheet(); this.render();
    this.toast(ok ? `QRIS ${o.kode} resmi Lunas!` : `Bukti QRIS ${o.kode} ditolak`);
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
  async payCash(id) {
    const o = this.findOrder(id); if (!o) return;
    const res = await this.runAction('pay_cash', { orderId: id });
    if (!res) return;
    this.render(); this.toast(`Lunas Tunai tercatat untuk ${o.kode}`);
  },

  /* Jadwal Kloter & Pengantaran */
  async assignToKloter(id) {
    const o = this.findOrder(id);
    if (!o) return;
    const res = await this.runAction('assign_kloter', { orderId: id });
    if (!res) return;
    this.render(); this.toast(`${o.kode} dijadwalkan antar!`);
  },
  async advanceDelivery(id, next) {
    const o = this.findOrder(id); if (!o) return;
    if (next === 'sudah_diantar' && o.statusPembayaran !== 'lunas') {
      return this.toast('Terkunci! Pembayaran harus Lunas dulu sebelum selesai diantar');
    }
    const res = await this.runAction('advance_delivery', { orderId: id, nextStatus: next });
    if (!res) return;
    this.render();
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
  async submitFail(id) {
    const o = this.findOrder(id); const r = document.getElementById('fWhy').value.trim();
    if (!o || !r) return;
    const res = await this.runAction('fail_delivery', { orderId: id, reason: r });
    if (!res) return;
    this.closeModal(); this.render(); this.toast('Kendala gagal antar dicatat');
  },

  /* Detail Pesanan, Koreksi, Pembatalan, Cetak & WhatsApp */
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
          ${o.beratAktual !== null ? `<button type="button" class="k-btn k-btn-outline k-btn-xs flex-1" onclick="App.promptCorrect(${o.id})">Koreksi Berat</button>` : ''}
          ${canCancel ? `<button type="button" class="k-btn k-btn-danger k-btn-xs flex-1" onclick="App.promptCancel(${o.id})">Batalkan Pesanan</button>` : ''}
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
      <h3 style="margin:0 0 10px; font-family:var(--font-heading); color:var(--navy)">Koreksi Data ${o.kode}</h3>
      <div class="f-group"><label class="f-label">Berat Baru (kg)</label><input class="f-input" id="kKg" type="number" step="0.1" value="${o.beratAktual}"></div>
      <div class="f-group"><label class="f-label">Alasan Koreksi (Wajib Audit)</label><input class="f-input" id="kWhy" placeholder="Misal: Salah ketik angka timbangan"></div>
      <div class="row"><button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Batal</button><button type="button" class="k-btn k-btn-primary flex-1" onclick="App.submitCorrect(${id})">Simpan</button></div>
    `);
  },
  async submitCorrect(id) {
    const kg = parseFloat(document.getElementById('kKg').value);
    const why = document.getElementById('kWhy').value.trim();
    if (!kg || kg <= 0 || !why) return this.toast('Isi berat baru & alasan koreksi');
    const res = await this.runAction('correct_weight', { orderId: id, berat: kg, reason: why });
    if (!res) return;
    this.closeModal(); this.render(); this.openOrderDetail(id); this.toast('Koreksi dicatat di log audit');
  },
  promptCancel(id) {
    const o = this.findOrder(id);
    this.openDialog(`
      <h3 style="margin:0 0 8px; font-family:var(--font-heading); color:var(--navy)">Batalkan ${o.kode}?</h3>
      <input class="f-input mb-12" id="bWhy" placeholder="Alasan pembatalan (wajib)">
      <div class="row"><button type="button" class="k-btn k-btn-outline flex-1" onclick="App.closeModal()">Tidak</button><button type="button" class="k-btn k-btn-danger flex-1" onclick="App.submitCancel(${id})">Ya, Batalkan</button></div>
    `);
  },
  async submitCancel(id) {
    const o = this.findOrder(id); const why = document.getElementById('bWhy').value.trim();
    if (!why) return this.toast('Alasan pembatalan wajib diisi');
    const res = await this.runAction('cancel_order', { orderId: id, reason: why });
    if (!res) return;
    this.closeModal(); this.closeSheet(); this.render(); this.toast(`${o.kode} dibatalkan`);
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

  /* Ekspor Laporan CSV */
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

  /* Pengaturan Layanan & Libur */
  async saveUC20() {
    const r = parseInt(document.getElementById('sReg').value, 10);
    const e = parseInt(document.getElementById('sExp').value, 10);
    const g = parseFloat(document.getElementById('sGratis').value);
    const o = parseInt(document.getElementById('sOngkir').value, 10);
    const m = parseFloat(document.getElementById('sMaks').value);
    const k = parseInt(document.getElementById('sKap').value, 10);
    if (r <= 0 || e <= 0 || g < 0 || o < 0 || m <= 0 || k <= 0) return this.toast('Input tidak boleh negatif atau nol');
    const res = await this.runAction('save_settings', {
      tarifReguler: r,
      tarifEkspres: e,
      batasGratisKm: g,
      ongkirJauh: o,
      maksJarakKm: m,
      kapasitasKloter: k,
      cutoffPagi: document.getElementById('sCutP').value || '06:30',
      cutoffSore: document.getElementById('sCutS').value || '16:00'
    });
    if (!res) return;
    this.render(); this.toast('Pengaturan layanan & kloter disimpan!');
  },
  async addHoliday() {
    const tanggal = document.getElementById('holDate').value;
    const ket = document.getElementById('holDesc').value.trim();
    if (!tanggal || !ket) return this.toast('Pilih tanggal & isi keterangan libur');
    const res = await this.runAction('add_holiday', { tanggal, keterangan: ket });
    if (!res) return;
    this.render(); this.toast('Tanggal merah ditambahkan');
  },
  async removeHoliday(id) {
    const res = await this.runAction('remove_holiday', { holidayId: id });
    if (!res) return;
    this.render(); this.toast('Tanggal merah dihapus');
  },

  /* Kelola Akun Pegawai */
  async addUserUC21(e) {
    e.preventDefault();
    const nama = document.getElementById('uNama').value.trim();
    const username = document.getElementById('uUser').value.trim().toLowerCase();
    const password = document.getElementById('uPass').value;
    const role = document.getElementById('uRole').value;
    if (password.length < 6) return this.toast('Password minimal 6 karakter');
    const res = await this.runAction('add_user', { nama, username, password, role });
    if (!res) return;
    this.render(); this.toast(`Akun ${nama} berhasil ditambahkan!`);
  },
  async toggleUser(id) {
    const u = Store.state.users.find(x => x.id === id);
    if (!u || u.role === 'pemilik') return;
    const res = await this.runAction('toggle_user', { userId: id });
    if (!res) return;
    this.render(); this.toast(`${res.result.nama} ${res.result.aktif ? 'diaktifkan' : 'dinonaktifkan'}`);
  },

  /* Ulasan & Rating Terverifikasi */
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
  async submitOrderReview(e, orderId) {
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
    const res = await this.runAction('submit_review', {
      orderId,
      rating: rf.rating || 5,
      tags: [...rf.tags],
      komentar: rf.komentar.trim()
    });
    if (!res) return;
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
  async saveReviewReply(id, txt) {
    const res = await this.runAction('reply_review', { reviewId: id, balasan: txt });
    if (!res) return;
    this.render();
    this.toast(`Balasan untuk ${res.result.nama || 'pelanggan'} sudah diterbitkan!`);
  },
  async toggleHideReview(id) {
    const res = await this.runAction('toggle_hide_review', { reviewId: id });
    if (!res) return;
    this.render();
    this.toast(res.result.disembunyikan ? 'Ulasan disembunyikan dari publik' : 'Ulasan ditampilkan kembali');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
