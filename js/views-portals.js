/* ==========================================================================
   Bee Laundry — Upgraded Boutique Elder-Friendly Internal Portals (UC01–UC21)
   Laptop: Fixed Left Sidebar with Discord Squircle Icons + Spacious Cards
   HP: Sticky Clean Topbar + Fixed Bottom Navigation Bar + Large Tap Buttons
   ========================================================================== */

const PortalViews = {
  render() {
    const user = Store.state.sessionUser;
    if (!user) return PublicViews.render();
    const s = Store.state;
    const tab = App.portalTab;

    const onlineCnt = s.pesanan.filter(o => o.statusPengerjaan === 'menunggu_konfirmasi').length;
    const qrisCnt = s.pesanan.filter(o => o.statusPembayaran === 'menunggu_verifikasi' && o.statusPengerjaan !== 'dibatalkan').length;
    const weighCnt = s.pesanan.filter(o => o.statusPengerjaan === 'menunggu_timbang' && o.statusAntarJemput === 'tiba_di_toko').length;
    const activeWorkCnt = s.pesanan.filter(o => ['dalam_antrean', 'dalam_proses', 'siap_ambil'].includes(o.statusPengerjaan)).length;
    const kurirCnt = s.pesanan.filter(o => ['terjadwal_jemput', 'sudah_dijemput', 'terjadwal_antar'].includes(o.statusAntarJemput) && o.statusPengerjaan !== 'dibatalkan').length;
    const unrepliedRevCnt = (s.ulasan || []).filter(r => !r.disembunyikan && !r.balasan).length;

    // Color-coded menus per role (Easy for Ibu-Ibu & older staff to recognize by color + icon!)
    const roleMenus = {
      kasir_manajerial: [
        { id: 'online', label: 'Pesanan Online', short: 'Online', sub: 'Terima & atur ongkir (UC05)', icon: 'truck', color: 'sq-orange', count: onlineCnt },
        { id: 'walkin', label: 'Catat Cucian Toko', short: 'Catat', sub: 'Pelanggan walk-in (UC06)', icon: 'plus', color: 'sq-navy', count: 0 },
        { id: 'antrean', label: 'Antrean & Cari', short: 'Cucian', sub: 'Timbang, cuci & serah terima', icon: 'washer', color: 'sq-indigo', count: activeWorkCnt },
        { id: 'pembayaran', label: 'Cek Pembayaran', short: 'Bayar', sub: 'Verifikasi QRIS & tunai (UC16)', icon: 'qris', color: 'sq-green', count: qrisCnt },
        { id: 'kloter', label: 'Jadwal Kloter', short: 'Kloter', sub: 'Atur Kloter Pagi/Sore (UC13)', icon: 'calendar', color: 'sq-amber', count: 0 },
        { id: 'pelanggan', label: 'Buku Pelanggan', short: 'Kontak', sub: 'Cari WA & riwayat (UC17)', icon: 'users', color: 'sq-navy', count: 0 },
        { id: 'ulasan', label: 'Ulasan Pelanggan', short: 'Ulasan', sub: 'Baca & balas bintang pelanggan', icon: 'star', color: 'sq-amber', count: unrepliedRevCnt }
      ],
      operasional: [
        { id: 'tugas_kloter', label: 'Tugas Antar-Jemput', short: 'Kurir', sub: 'Jalankan kloter lapangan (UC14)', icon: 'truck', color: 'sq-orange', count: kurirCnt },
        { id: 'timbang', label: 'Timbang Cucian', short: 'Timbang', sub: 'Input berat tiba di toko (UC07)', icon: 'scale', color: 'sq-navy', count: weighCnt },
        { id: 'antrean', label: 'Antrean Cucian', short: 'Antrean', sub: 'Urutan cuci prioritas (UC08–10)', icon: 'washer', color: 'sq-green', count: activeWorkCnt }
      ],
      pemilik: [
        { id: 'dashboard', label: 'Ringkasan Usaha', short: 'Beranda', sub: 'Omzet & analitik kg (UC18)', icon: 'chart', color: 'sq-orange', count: 0 },
        { id: 'ulasan', label: 'Ulasan Pelanggan', short: 'Ulasan', sub: 'Baca & balas bintang 1-klik', icon: 'star', color: 'sq-amber', count: unrepliedRevCnt },
        { id: 'laporan', label: 'Laporan & Excel', short: 'Laporan', sub: 'Rekap & unduh CSV (UC19)', icon: 'download', color: 'sq-green', count: 0 },
        { id: 'pelanggan', label: 'Buku Pelanggan', short: 'Pelanggan', sub: 'Data & riwayat WA (UC17)', icon: 'users', color: 'sq-navy', count: 0 },
        { id: 'pengaturan', label: 'Tarif & Kloter', short: 'Tarif', sub: 'Harga, ongkir & libur (UC20)', icon: 'settings', color: 'sq-amber', count: 0 },
        { id: 'pegawai', label: 'Akun Pegawai', short: 'Pegawai', sub: 'Kelola kasir & kurir (UC21)', icon: 'lock', color: 'sq-indigo', count: 0 }
      ]
    };

    const items = roleMenus[user.role] || roleMenus.pemilik;
    const activeTab = items.some(t => t.id === tab) ? tab : items[0].id;
    App.portalTab = activeTab;
    const activeMeta = items.find(t => t.id === activeTab) || items[0];
    const initials = user.nama.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

    return `
      <div class="portal-shell">
        <!-- LAPTOP FIXED LEFT SIDEBAR (Warm Boutique + Discord Squircle Menu) -->
        <aside class="portal-sidebar" aria-label="Menu Portal Pegawai">
          <button type="button" class="k-brand" onclick="App.setPortalTab('${items[0].id}')">
            ${Icons.brandLogo()}
            <span>
              <span class="k-brand-name">BEE LAUNDRY</span>
              <span class="k-brand-sub">${Utils.esc(user.roleLabel)}</span>
            </span>
          </button>

          <div class="side-user-card">
            <div class="side-avatar">${initials}</div>
            <div style="min-width:0">
              <strong style="display:block; font-family:var(--font-heading); font-size:0.94rem; color:var(--navy)">${Utils.esc(user.nama)}</strong>
              <span style="display:block; font-size:0.74rem; color:var(--wa-green); font-weight:700">● Aktif · ${Utils.esc(user.roleLabel)}</span>
            </div>
          </div>

          <nav class="side-nav-list">
            ${items.map(it => `
              <button type="button" class="side-nav-item ${activeTab === it.id ? 'active' : ''}" onclick="App.setPortalTab('${it.id}')">
                <span class="side-nav-left">
                  <span class="d-squircle ${it.color}">${Icons.svg(it.icon)}</span>
                  <span style="min-width:0">
                    <span style="display:block; line-height:1.2">${it.label}</span>
                    <span class="side-nav-sub">${it.sub}</span>
                  </span>
                </span>
                ${it.count > 0 ? `<span class="side-badge">${it.count}</span>` : ''}
              </button>
            `).join('')}
          </nav>

          <div class="side-footer">
            <button type="button" class="k-btn k-btn-outline k-btn-sm k-btn-block" onclick="App.openLoginModal()">Ganti Akun / Peran</button>
            <button type="button" class="k-btn k-btn-outline k-btn-sm k-btn-block" onclick="App.goPublic()">Lihat Web Pelanggan</button>
            <button type="button" class="k-btn k-btn-danger k-btn-sm k-btn-block" onclick="App.confirmLogout()">
              ${Icons.svg('logout')}<span>Keluar (Logout)</span>
            </button>
          </div>
        </aside>

        <!-- MAIN WORKSPACE COLUMN -->
        <div class="portal-main-col">
          <header class="portal-topbar">
            <div class="row" style="min-width:0">
              <div class="portal-brand-mobile">
                <button type="button" class="k-brand" onclick="App.setPortalTab('${items[0].id}')">
                  ${Icons.brandLogo()}
                  <span>
                    <span class="k-brand-name" style="font-size:0.96rem">BEE LAUNDRY</span>
                    <span class="k-brand-sub">${activeMeta.label}</span>
                  </span>
                </button>
              </div>
              <div class="hide-sm" style="flex-direction:column; align-items:flex-start">
                <strong style="font-family:var(--font-heading); font-size:1.14rem; color:var(--navy); line-height:1.15">${activeMeta.label}</strong>
                <span class="muted" style="font-size:0.78rem">${activeMeta.sub}</span>
              </div>
            </div>

            <div class="portal-topbar-actions">
              <button type="button" class="k-aa-toggle" onclick="App.toggleFontSize()" title="Perbesar huruf agar nyaman dibaca orang tua">
                <span class="k-aa-opt ${!s.pengaturan.largeText ? 'active' : ''}">Aa</span>
                <span class="k-aa-opt ${s.pengaturan.largeText ? 'active' : ''}">Besar</span>
              </button>
              <button type="button" class="k-btn k-btn-outline k-btn-xs hide-sm" onclick="App.openPortalGuide()">Panduan</button>
              <button type="button" class="k-btn k-btn-danger k-btn-xs" onclick="App.confirmLogout()" aria-label="Keluar">
                ${Icons.svg('logout')}
                <span class="hide-sm">Keluar</span>
              </button>
            </div>
          </header>

          <main class="portal-body">
            <!-- Calm Batik Surakarta Welcome Banner -->
            <section class="portal-hero-card seigaiha-dark">
              <div>
                <span class="eyebrow light" style="margin-bottom:4px">${Utils.dateFull()}</span>
                <h1 style="margin:0 0 4px; font-family:var(--font-heading); font-size:1.45rem; font-weight:800">Halo, ${Utils.esc(user.nama)}!</h1>
                <p style="margin:0; font-size:0.88rem; color:rgba(255,255,255,0.85)">
                  ${user.role === 'pemilik'
                    ? 'Semua ringkasan uang masuk, grafik hari paling ramai, dan pengaturan toko siap dipantau dengan mudah.'
                    : user.role === 'kasir_manajerial'
                      ? 'Tombol besar dan berwarna memudahkan pencatatan cucian, cek ongkir online, dan verifikasi QRIS.'
                      : 'Lihat urutan pengantaran, penjemputan, timbang cucian, dan antrean cuci dengan 1 sentuhan.'}
                </p>
              </div>
              <div class="row">
                ${user.role === 'kasir_manajerial' ? `
                  <button type="button" class="k-btn k-btn-primary k-btn-sm" onclick="App.setPortalTab('walkin')">
                    ${Icons.svg('plus')}<span>Catat Cucian Baru</span>
                  </button>
                ` : ''}
                <button type="button" class="k-btn k-btn-sm" style="background:rgba(255,255,255,0.16); color:#fff; border-color:rgba(255,255,255,0.28)" onclick="App.openLoginModal()">
                  Ganti Peran
                </button>
              </div>
            </section>

            <!-- Active Role View -->
            ${activeTab === 'online' ? this.tabOnlineUC05() : ''}
            ${activeTab === 'walkin' ? this.tabWalkinUC06() : ''}
            ${activeTab === 'antrean' ? this.tabAntreanUC07_12(user.role) : ''}
            ${activeTab === 'pembayaran' ? this.tabPembayaranUC16() : ''}
            ${activeTab === 'kloter' ? this.tabKloterUC13() : ''}
            ${activeTab === 'tugas_kloter' ? this.tabTugasKloterUC14() : ''}
            ${activeTab === 'timbang' ? this.tabTimbangUC07() : ''}
            ${activeTab === 'dashboard' ? this.tabDashboardUC18() : ''}
            ${activeTab === 'laporan' ? this.tabLaporanUC19() : ''}
            ${activeTab === 'pelanggan' ? this.tabPelangganUC17() : ''}
            ${activeTab === 'ulasan' ? this.tabUlasan() : ''}
            ${activeTab === 'pengaturan' ? this.tabPengaturanUC20() : ''}
            ${activeTab === 'pegawai' ? this.tabPegawaiUC21() : ''}
          </main>
        </div>

        <!-- MOBILE FIXED BOTTOM NAV (Thumb-Friendly for Ibu-Ibu on HP) -->
        <nav class="portal-mobile-nav" aria-label="Navigasi HP Pegawai">
          ${items.slice(0, 5).map(it => `
            <button type="button" class="pm-nav-btn ${activeTab === it.id ? 'active' : ''}" onclick="App.setPortalTab('${it.id}')">
              ${Icons.svg(it.icon)}
              <span>${it.short}</span>
              ${it.count > 0 ? `<span class="pm-badge">${it.count}</span>` : ''}
            </button>
          `).join('')}
        </nav>
      </div>
    `;
  },

  /* ========================================================================
     UC05: Konfirmasi Pesanan Online (Kasir Manajerial)
     ======================================================================== */
  tabOnlineUC05() {
    const list = Store.state.pesanan.filter(o => o.statusPengerjaan === 'menunggu_konfirmasi');
    if (!list.length) {
      return `<div class="k-card" style="text-align:center; padding:42px 24px">
        <div class="d-squircle lg sq-green" style="margin:0 auto 14px">${Icons.svg('checkCircle')}</div>
        <h3 style="margin:0 0 6px; font-family:var(--font-heading); color:var(--navy)">Semua Pesanan Online Sudah Beres!</h3>
        <p class="muted" style="margin:0 0 18px">Belum ada permintaan jemput baru dari pelanggan saat ini.</p>
        <button type="button" class="k-btn k-btn-primary k-btn-sm" onclick="App.goPublic('#pesan')">Coba Buat Pesanan Online (UC04)</button>
      </div>`;
    }
    return `
      <div class="k-card cream mb-16" style="padding:14px 18px; font-size:0.88rem; color:var(--navy)">
        <strong>Langkah Mudah:</strong> Periksa alamat pelanggan, lalu klik tombol oranye <strong>Terima &amp; Atur Ongkir</strong>.
      </div>
      <div class="grid-2">
        ${list.map(o => `
          <div class="portal-order-card accent-orange">
            <div class="between">
              <strong style="font-family:var(--font-heading); color:var(--navy)">${o.kode}</strong>
              <span class="badge badge-orange">Pesanan Online Baru</span>
            </div>
            <div>
              <h3 style="margin:0 0 6px; font-family:var(--font-heading); font-size:1.15rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</h3>
              <p class="muted" style="font-size:0.88rem; margin:0">
                📞 ${o.noWa}<br>
                📍 ${Utils.esc(o.alamat)} ${o.catatanLokasi ? `(${Utils.esc(o.catatanLokasi)})` : ''}<br>
                🧺 Paket <strong>${o.namaPaket}</strong> · ${o.jenisAntarJemput === 'jemput_antar' ? 'Jemput & Antar' : 'Jemput Saja'}
              </p>
            </div>
            <div class="row">
              <button type="button" class="k-btn k-btn-primary k-btn-sm flex-1" onclick="App.openConfirmOnline(${o.id})">${Icons.svg('checkCircle')} Terima &amp; Ongkir</button>
              <button type="button" class="k-btn k-btn-danger k-btn-sm" onclick="App.promptCancel(${o.id})">Tolak</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  /* ========================================================================
     UC06: Buat Pesanan Walk-In di Toko (Kasir Manajerial)
     ======================================================================== */
  tabWalkinUC06() {
    const reg = Store.state.layanan[0];
    const exp = Store.state.layanan[1];
    const p = Store.state.pengaturan;
    const w = App.walkin;
    const lay = Store.state.layanan.find(l => l.id === w.layananId) || reg;
    const cuci = Math.round((w.berat || 0) * lay.tarif);
    const total = cuci + (w.antar ? p.ongkirJauh : 0);
    const est = Store.calcDeadline(new Date().toISOString(), lay.slaJam, p.hariLibur);

    return `
      <form class="grid-2" style="align-items:start" onsubmit="App.submitWalkin(event)">
        <div class="k-card">
          <h3 style="margin:0 0 14px; font-family:var(--font-heading); color:var(--navy)">1. Isi Data Cucian Masuk</h3>

          <div class="f-group">
            <label class="f-label" for="wNama">Nama Pelanggan *</label>
            <input class="f-input" id="wNama" list="pelList" value="${Utils.esc(w.nama)}" placeholder="Ketik nama pelanggan..." required oninput="App.onWalkinName(this.value)">
            <datalist id="pelList">${Store.state.pelanggan.map(x => `<option value="${Utils.esc(x.nama)}"></option>`).join('')}</datalist>
          </div>
          <div class="f-group">
            <label class="f-label" for="wWa">Nomor WhatsApp *</label>
            <input class="f-input" id="wWa" type="tel" value="${Utils.esc(w.wa)}" placeholder="0812xxxxxxxx" required oninput="App.setWalkin('wa', this.value)">
          </div>

          <div class="f-group">
            <label class="f-label">Pilih Paket Laundry</label>
            <div class="radio-grid cols-2">
              <button type="button" class="radio-chip ${w.layananId === 1 ? 'selected' : ''}" onclick="App.setWalkin('layananId', 1, true)">
                <span class="r-dot"></span><span><span class="r-title">Reguler</span><span class="r-sub">${Utils.rupiah(reg.tarif)}/kg · ${reg.slaJam} jam</span></span>
              </button>
              <button type="button" class="radio-chip ${w.layananId === 2 ? 'selected' : ''}" onclick="App.setWalkin('layananId', 2, true)">
                <span class="r-dot"></span><span><span class="r-title">Ekspres</span><span class="r-sub">${Utils.rupiah(exp.tarif)}/kg · ${exp.slaJam} jam</span></span>
              </button>
            </div>
          </div>

          <div class="grid-2">
            <div class="f-group">
              <label class="f-label">Berat Timbangan (kg)</label>
              <div class="stepper">
                <button type="button" class="step-btn" onclick="App.stepWalkin('berat', -0.5, 0.5)">−</button>
                <input class="f-input step-val" type="number" step="0.1" min="0.1" value="${w.berat}" oninput="App.setWalkin('berat', parseFloat(this.value)||0, true)">
                <button type="button" class="step-btn" onclick="App.stepWalkin('berat', 0.5, 0.5)">+</button>
              </div>
            </div>
            <div class="f-group">
              <label class="f-label">Jumlah Kantong</label>
              <div class="stepper">
                <button type="button" class="step-btn" onclick="App.stepWalkin('kantong', -1, 1)">−</button>
                <input class="f-input step-val" type="number" min="1" max="10" value="${w.kantong}" oninput="App.setWalkin('kantong', parseInt(this.value,10)||1, true)">
                <button type="button" class="step-btn" onclick="App.stepWalkin('kantong', 1, 1)">+</button>
              </div>
            </div>
          </div>

          <div class="f-group" style="margin-bottom:0">
            <label class="f-label">Cara Pengambilan</label>
            <div class="radio-grid cols-2">
              <button type="button" class="radio-chip ${!w.antar ? 'selected' : ''}" onclick="App.setWalkin('antar', false, true)">
                <span class="r-dot"></span><span><span class="r-title">Ambil Sendiri</span><span class="r-sub">Tanpa ongkir</span></span>
              </button>
              <button type="button" class="radio-chip ${w.antar ? 'selected' : ''}" onclick="App.setWalkin('antar', true, true)">
                <span class="r-dot"></span><span><span class="r-title">Minta Diantar</span><span class="r-sub">+ ${Utils.rupiah(p.ongkirJauh)}</span></span>
              </button>
            </div>
          </div>
        </div>

        <div class="k-card">
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">2. Total Harga &amp; Simpan</h3>
          <div class="summary-panel">
            <div class="sum-row"><span>Paket</span><strong>${lay.nama} (${Utils.rupiah(lay.tarif)}/kg)</strong></div>
            <div class="sum-row"><span>Biaya Cucian (${w.berat} kg)</span><strong>${Utils.rupiah(cuci)}</strong></div>
            <div class="sum-row"><span>Ongkir Antar</span><strong>${Utils.rupiah(w.antar ? p.ongkirJauh : 0)}</strong></div>
            <div class="sum-row"><span>Estimasi Selesai</span><strong>${Utils.shortDate(est)}</strong></div>
            <div class="sum-row total"><span>Total Tagihan</span><span>${Utils.rupiah(total)}</span></div>
          </div>

          <div class="f-group">
            <label class="f-label">Apakah Sudah Dibayar Sekarang?</label>
            <div class="radio-grid cols-2">
              <button type="button" class="radio-chip ${!w.lunas ? 'selected' : ''}" onclick="App.setWalkin('lunas', false, true)">
                <span class="r-dot"></span><span><span class="r-title">Bayar Nanti</span><span class="r-sub">Saat ambil / QRIS</span></span>
              </button>
              <button type="button" class="radio-chip ${w.lunas ? 'selected' : ''}" onclick="App.setWalkin('lunas', true, true)">
                <span class="r-dot"></span><span><span class="r-title">Lunas Tunai</span><span class="r-sub">Sudah terima uang</span></span>
              </button>
            </div>
          </div>

          <button type="submit" class="k-btn k-btn-primary k-btn-block">
            ${Icons.svg('checkCircle')}
            <span>Simpan &amp; Buat Label Kantong</span>
          </button>
        </div>
      </form>
    `;
  },

  /* ========================================================================
     UC07–UC12: Antrean Prioritas, Pencarian, Update Status & Serah Terima
     ======================================================================== */
  tabAntreanUC07_12(role) {
    const q = App.searchQuery.trim().toLowerCase();
    const normWa = Utils.normalizeWa(App.searchQuery);
    const filter = App.orderFilter;

    let list = Store.state.pesanan.filter(o => {
      if (filter === 'antrean' && !['dalam_antrean', 'dalam_proses'].includes(o.statusPengerjaan)) return false;
      if (filter === 'timbang' && o.statusPengerjaan !== 'menunggu_timbang') return false;
      if (filter === 'siap' && o.statusPengerjaan !== 'siap_ambil') return false;
      if (q) return o.kode.toLowerCase().includes(q) || o.namaPelanggan.toLowerCase().includes(q) || o.noWa.includes(normWa || q);
      return true;
    });

    list = filter === 'antrean' ? Utils.sortQueueUC08(list) : [...list].sort((a, b) => new Date(b.dibuatPada) - new Date(a.dibuatPada));

    return `
      <div class="k-card mb-16" style="padding:16px">
        <div class="row mb-12">
          <input class="f-input flex-1" id="portalSearch" type="search" value="${Utils.esc(App.searchQuery)}" placeholder="Ketik nama pelanggan, nomor WA, atau kode BEE..." oninput="App.onPortalSearch(this.value)">
        </div>
        <div class="row">
          ${[['antrean', 'Urutan Cuci Duluan'], ['timbang', 'Belum Ditimbang'], ['siap', 'Siap Diambil'], ['semua', 'Semua Pesanan']].map(([id, lbl]) => `
            <button type="button" class="k-btn k-btn-xs ${filter === id ? 'k-btn-navy' : 'k-btn-outline'}" onclick="App.setOrderFilter('${id}')">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="grid-2">
        ${list.slice(0, 24).map(o => {
          const st = Utils.statusInfo(o.statusPengerjaan);
          const pay = Utils.payInfo(o.statusPembayaran);
          let btn = '';
          let accent = 'accent-navy';
          if (o.statusPengerjaan === 'menunggu_timbang' && o.statusAntarJemput === 'tiba_di_toko') {
            btn = `<button type="button" class="k-btn k-btn-primary k-btn-sm flex-1" onclick="App.openWeigh(${o.id})">${Icons.svg('scale')} Input Berat</button>`;
            accent = 'accent-orange';
          } else if (o.statusPengerjaan === 'dalam_antrean') {
            btn = `<button type="button" class="k-btn k-btn-navy k-btn-sm flex-1" onclick="App.updateWorkStatus(${o.id}, 'dalam_proses')">${Icons.svg('washer')} Mulai Cuci</button>`;
          } else if (o.statusPengerjaan === 'dalam_proses') {
            btn = `<button type="button" class="k-btn k-btn-wa k-btn-sm flex-1" onclick="App.updateWorkStatus(${o.id}, 'siap_ambil')">${Icons.svg('checkCircle')} Tandai Siap Ambil</button>`;
            accent = 'accent-orange';
          } else if (o.statusPengerjaan === 'siap_ambil' && role === 'kasir_manajerial') {
            accent = 'accent-green';
            btn = o.statusPembayaran === 'lunas'
              ? `<button type="button" class="k-btn k-btn-primary k-btn-sm flex-1" onclick="App.completeHandover(${o.id})">${Icons.svg('checkCircle')} Serahkan Bersih &amp; Selesai</button>`
              : `<button type="button" class="k-btn k-btn-outline k-btn-sm flex-1" disabled>Harus Lunas Dulu</button>`;
          }
          return `
            <div class="portal-order-card ${accent}">
              <div class="between">
                <div class="row">
                  <strong style="font-family:var(--font-heading); color:var(--navy)">${o.kode}</strong>
                  <span class="badge ${o.namaPaket === 'Ekspres' ? 'badge-orange' : 'badge-gray'}">${o.namaPaket}</span>
                  <span class="badge ${st.cls}">${st.label}</span>
                </div>
                <span class="badge ${pay.cls}">${pay.label}</span>
              </div>
              <div>
                <h4 style="margin:0 0 4px; font-family:var(--font-heading); font-size:1.12rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</h4>
                <p class="muted" style="margin:0; font-size:0.86rem">
                  Berat: <strong>${Utils.kg(o.beratAktual)}</strong> (${o.jumlahKantong} kantong) · Tagihan: <strong style="color:var(--navy)">${Utils.rupiah(o.totalTagihan)}</strong><br>
                  Estimasi selesai: ${Utils.shortDate(o.tenggatSelesai)}
                </p>
              </div>
              <div class="row">
                ${btn}
                <button type="button" class="k-btn k-btn-wa k-btn-sm" onclick="App.openWa(${o.id})" title="Kirim WhatsApp">${Icons.svg('whatsapp')}</button>
                <button type="button" class="k-btn k-btn-outline k-btn-sm" onclick="App.openOrderDetail(${o.id})">Detail</button>
              </div>
            </div>
          `;
        }).join('') || `<div class="k-card"><p class="muted" style="margin:0">Tidak ada cucian pada kategori ini.</p></div>`}
      </div>
    `;
  },

  /* ========================================================================
     UC16: Verifikasi QRIS & Catat Tunai (Kasir Manajerial)
     ======================================================================== */
  tabPembayaranUC16() {
    const qris = Store.state.pesanan.filter(o => o.statusPembayaran === 'menunggu_verifikasi' && o.statusPengerjaan !== 'dibatalkan');
    const unpaid = Store.state.pesanan.filter(o => !['selesai', 'dibatalkan'].includes(o.statusPengerjaan) && ['belum_bayar', 'pembayaran_ditolak'].includes(o.statusPembayaran) && o.totalTagihan !== null);

    return `
      <div class="grid-2" style="align-items:start">
        <div>
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">1. Bukti QRIS Perlu Dicek (${qris.length})</h3>
          ${qris.length ? qris.map(o => `
            <div class="portal-order-card accent-orange mb-12">
              <div class="between">
                <strong style="font-size:1.05rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</strong>
                <span class="badge badge-red">Cek Mutasi HP</span>
              </div>
              <div class="summary-panel" style="margin:0">
                <div class="sum-row"><span>Kode Pesanan</span><strong>${o.kode}</strong></div>
                <div class="sum-row"><span>Tagihan</span><strong>${Utils.rupiah(o.totalTagihan)}</strong></div>
                <div class="sum-row total"><span>Nominal Bukti QRIS</span><span style="color:var(--wa-green)">${Utils.rupiah(o.buktiQrisNominal || o.totalTagihan)}</span></div>
              </div>
              <div class="row">
                <button type="button" class="k-btn k-btn-wa k-btn-sm flex-1" onclick="App.verifyQris(${o.id}, true)">${Icons.svg('checkCircle')} Sah / Lunas</button>
                <button type="button" class="k-btn k-btn-danger k-btn-sm" onclick="App.promptRejectQris(${o.id})">Tolak</button>
              </div>
            </div>
          `).join('') : `<div class="k-card"><p class="muted" style="margin:0">Semua bukti QRIS sudah dicek.</p></div>`}
        </div>

        <div>
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">2. Terima Uang Tunai di Toko (${unpaid.length})</h3>
          ${unpaid.length ? unpaid.map(o => `
            <div class="portal-order-card accent-green mb-12">
              <div class="between">
                <div>
                  <strong style="font-size:1.04rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</strong>
                  <div class="muted" style="font-size:0.82rem">${o.kode} · ${Utils.statusInfo(o.statusPengerjaan).label}</div>
                </div>
                <strong style="font-family:var(--font-heading); font-size:1.2rem; color:var(--navy)">${Utils.rupiah(o.totalTagihan)}</strong>
              </div>
              <div class="row">
                <button type="button" class="k-btn k-btn-primary k-btn-sm flex-1" onclick="App.payCash(${o.id})">${Icons.svg('wallet')} Terima Lunas Tunai</button>
                <button type="button" class="k-btn k-btn-wa k-btn-sm" onclick="App.openWa(${o.id})">${Icons.svg('whatsapp')} WA</button>
              </div>
            </div>
          `).join('') : `<div class="k-card"><p class="muted" style="margin:0">Semua cucian aktif sudah lunas.</p></div>`}
        </div>
      </div>
    `;
  },

  /* ========================================================================
     UC13: Jadwal Kloter Antar-Jemput (Kasir Manajerial)
     ======================================================================== */
  tabKloterUC13() {
    const todayKey = Store.toDateKey(new Date());
    const ready = Store.state.pesanan.filter(o =>
      o.statusPengerjaan === 'siap_ambil' && o.statusPembayaran === 'lunas' &&
      ['jemput_antar', 'antar_saja'].includes(o.jenisAntarJemput) && !o.kloterAntarId
    );
    const kloters = Store.state.kloter.filter(k => k.tanggal >= todayKey);

    return `
      ${ready.length ? `
        <div class="k-card peach mb-16">
          <strong style="display:block; margin-bottom:8px; color:var(--navy)">Cucian Lunas Siap Dijadwalkan Antar (${ready.length})</strong>
          ${ready.map(o => `
            <div class="between" style="padding:8px 0; border-top:1px solid #f0c9ad">
              <span><strong>${o.kode}</strong> · ${Utils.esc(o.namaPelanggan)}</span>
              <button type="button" class="k-btn k-btn-primary k-btn-xs" onclick="App.assignToKloter(${o.id})">+ Masuk Kloter</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="grid-2">
        ${kloters.map(k => {
          const tasks = Store.state.pesanan
            .filter(o => o.statusPengerjaan !== 'dibatalkan' && (o.kloterJemputId === k.id || o.kloterAntarId === k.id))
            .sort((a, b) => (a.kloterAntarId === k.id ? 0 : 1) - (b.kloterAntarId === k.id ? 0 : 1));
          return `
            <div class="k-card">
              <div class="between mb-12">
                <div>
                  <strong style="font-family:var(--font-heading); font-size:1.05rem; color:var(--navy)">${k.tanggal === todayKey ? 'Hari Ini' : 'Besok'} · Kloter ${k.sesi === 'pagi' ? 'Pagi' : 'Sore'}</strong>
                  <div class="muted" style="font-size:0.8rem">${k.jam} WIB · Pengantaran didahulukan</div>
                </div>
                <span class="badge ${tasks.length >= k.kapasitas ? 'badge-red' : 'badge-navy'}">${tasks.length}/${k.kapasitas} tujuan</span>
              </div>
              ${tasks.length ? tasks.map(o => `
                <div style="padding:10px 0; border-top:1px solid var(--border-cool)">
                  <div class="between">
                    <strong>${o.kloterAntarId === k.id ? '🚚 Antar' : '📦 Jemput'} · ${Utils.esc(o.namaPelanggan)}</strong>
                    <span class="badge badge-orange">${Utils.deliveryInfo(o.statusAntarJemput)}</span>
                  </div>
                  <div class="muted" style="font-size:0.82rem">📍 ${Utils.esc(o.alamat)}</div>
                </div>
              `).join('') : `<p class="muted" style="margin:0; font-size:0.85rem">Belum ada tujuan pada kloter ini.</p>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  /* ========================================================================
     UC14 & UC07: Tugas Kurir Lapangan & Timbang (Pegawai Operasional)
     ======================================================================== */
  tabTugasKloterUC14() {
    const tasks = Store.state.pesanan
      .filter(o => o.statusPengerjaan !== 'dibatalkan' && ['terjadwal_antar', 'terjadwal_jemput', 'sudah_dijemput'].includes(o.statusAntarJemput))
      .sort((a, b) => (a.statusAntarJemput === 'terjadwal_antar' ? 0 : 1) - (b.statusAntarJemput === 'terjadwal_antar' ? 0 : 1));

    if (!tasks.length) {
      return `<div class="k-card" style="text-align:center; padding:40px">
        <div class="d-squircle lg sq-green" style="margin:0 auto 12px">${Icons.svg('checkCircle')}</div>
        <h3 style="margin:0 0 6px; color:var(--navy)">Semua Tugas Lapangan Selesai!</h3>
        <p class="muted" style="margin:0">Tidak ada tugas antar atau jemput yang aktif saat ini.</p>
      </div>`;
    }
    return `
      <div class="grid-2">
        ${tasks.map(o => `
          <div class="portal-order-card ${o.statusAntarJemput === 'terjadwal_antar' ? 'accent-green' : 'accent-orange'}">
            <div class="between">
              <span class="badge ${o.statusAntarJemput === 'terjadwal_antar' ? 'badge-green' : 'badge-orange'}">${o.statusAntarJemput === 'terjadwal_antar' ? '🚚 ANTAR (SUDAH LUNAS)' : '📦 JEMPUT CUCIAN'}</span>
              <strong>${o.kode}</strong>
            </div>
            <div>
              <h4 style="margin:0 0 4px; font-family:var(--font-heading); font-size:1.12rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</h4>
              <p class="muted" style="font-size:0.86rem; margin:0">📍 ${Utils.esc(o.alamat)}<br>${o.catatanLokasi ? `📝 ${Utils.esc(o.catatanLokasi)}` : ''}</p>
            </div>
            ${o.statusAntarJemput === 'terjadwal_antar' ? `
              <div class="row">
                <button type="button" class="k-btn k-btn-wa k-btn-sm flex-1" onclick="App.advanceDelivery(${o.id}, 'sudah_diantar')">${Icons.svg('checkCircle')} Sudah Diantar Bersih</button>
                <button type="button" class="k-btn k-btn-danger k-btn-sm" onclick="App.promptFailDeliver(${o.id})">Gagal Antar</button>
              </div>
            ` : o.statusAntarJemput === 'terjadwal_jemput' ? `
              <button type="button" class="k-btn k-btn-primary k-btn-sm k-btn-block" onclick="App.advanceDelivery(${o.id}, 'sudah_dijemput')">Tandai Sudah Dijemput</button>
            ` : `
              <button type="button" class="k-btn k-btn-navy k-btn-sm k-btn-block" onclick="App.advanceDelivery(${o.id}, 'tiba_di_toko')">Tiba di Toko (Siap Timbang)</button>
            `}
          </div>
        `).join('')}
      </div>
    `;
  },

  tabTimbangUC07() {
    const list = Store.state.pesanan.filter(o => o.statusPengerjaan === 'menunggu_timbang' && o.statusAntarJemput === 'tiba_di_toko');
    if (!list.length) {
      return `<div class="k-card" style="text-align:center; padding:40px">
        <div class="d-squircle lg sq-green" style="margin:0 auto 12px">${Icons.svg('scale')}</div>
        <h3 style="margin:0 0 6px; color:var(--navy)">Semua Cucian Jemputan Sudah Ditimbang</h3>
        <p class="muted" style="margin:0">Cucian baru yang ditandai Tiba di Toko akan langsung muncul di sini.</p>
      </div>`;
    }
    return `
      <div class="grid-2">
        ${list.map(o => `
          <div class="portal-order-card accent-orange">
            <div class="between"><strong>${o.kode}</strong><span class="badge badge-navy">Siap Timbang</span></div>
            <div>
              <h4 style="margin:0 0 4px; font-family:var(--font-heading); font-size:1.12rem; color:var(--navy)">${Utils.esc(o.namaPelanggan)}</h4>
              <p class="muted" style="font-size:0.86rem; margin:0">Paket ${o.namaPaket} (${Utils.rupiah(o.tarifPerKg)}/kg) · Ongkir: ${Utils.rupiah(o.biayaOngkir)}</p>
            </div>
            <button type="button" class="k-btn k-btn-primary k-btn-sm k-btn-block" onclick="App.openWeigh(${o.id})">${Icons.svg('scale')} Input Berat Timbangan</button>
          </div>
        `).join('')}
      </div>
    `;
  },

  /* ========================================================================
     UC18: Ringkasan Usaha & Analitik Kilogram Senin–Sabtu (Pemilik / Admin)
     ======================================================================== */
  tabDashboardUC18() {
    const s = Store.state;
    const active = s.pesanan.filter(o => !['selesai', 'dibatalkan'].includes(o.statusPengerjaan));
    const valid = s.pesanan.filter(o => o.statusPengerjaan !== 'dibatalkan' && o.totalTagihan !== null);
    const totalTagihan = valid.reduce((a, o) => a + Number(o.totalTagihan), 0);
    const realisasi = valid.filter(o => o.statusPembayaran === 'lunas').reduce((a, o) => a + Number(o.totalTagihan), 0);
    const belumBayar = totalTagihan - realisasi;
    const an = Utils.weekdayAnalytics();

    return `
      <div class="grid-4 mb-16">
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Cucian Aktif</span><span class="d-squircle sq-navy">${Icons.svg('washer')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.75rem; font-weight:800; color:var(--navy)">${active.length} <small style="font-size:0.85rem; color:var(--slate)">pesanan</small></div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Uang Masuk Lunas</span><span class="d-squircle sq-green">${Icons.svg('wallet')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.42rem; font-weight:800; color:var(--wa-green)">${Utils.rupiah(realisasi)}</div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Total Tagihan</span><span class="d-squircle sq-orange">${Icons.svg('chart')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.42rem; font-weight:800; color:var(--navy)">${Utils.rupiah(totalTagihan)}</div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Belum Dibayar</span><span class="d-squircle sq-red">${Icons.svg('qris')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.42rem; font-weight:800; color:var(--red)">${Utils.rupiah(belumBayar)}</div>
        </div>
      </div>

      <div class="grid-2" style="align-items:start">
        <div class="k-card">
          <div class="between mb-8">
            <div>
              <h3 style="margin:0; font-family:var(--font-heading); color:var(--navy)">Hari Paling Ramai (Senin–Sabtu)</h3>
              <span class="muted" style="font-size:0.82rem">Rata-rata kg cucian 4 minggu terakhir (Minggu &amp; libur dikecualikan)</span>
            </div>
            <span class="badge badge-orange">Puncak: ${an.peak.full}</span>
          </div>

          <div class="kg-chart">
            ${an.days.map(d => {
              const pct = Math.max(10, Math.round((d.avgKg / an.maxAvg) * 100));
              const peak = d.dow === an.peak.dow && d.avgKg > 0;
              return `
                <div class="kg-col ${peak ? 'peak' : ''}">
                  <span class="kg-val">${d.avgKg} kg</span>
                  <div class="kg-track"><div class="kg-fill" style="height:${pct}%"></div></div>
                  <span class="kg-day">${d.short}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="k-card">
          <h3 style="margin:0 0 10px; font-family:var(--font-heading); color:var(--navy)">Saran Jadwal Pegawai</h3>
          <div class="k-card peach mb-12" style="padding:14px 16px; font-size:0.88rem; color:var(--navy)">
            <strong>💡 Rekomendasi untuk Ibu:</strong> Hari <strong>${an.peak.full}</strong> paling ramai (rata-rata <strong>${an.peak.avgKg} kg/hari</strong>). Sebaiknya jadwalkan pegawai lebih lengkap di hari ${an.peak.full}.
          </div>
          <div class="tbl-wrap">
            <table class="k-table">
              <thead><tr><th>Hari</th><th>Total 4 Minggu</th><th>Rata-Rata / Hari</th></tr></thead>
              <tbody>
                ${an.days.map(d => `
                  <tr style="${d.dow === an.peak.dow ? 'background:var(--peach); font-weight:700' : ''}">
                    <td>${d.full} ${d.dow === an.peak.dow ? '★' : ''}</td>
                    <td>${d.totalKg} kg</td>
                    <td>${d.avgKg} kg</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  /* ========================================================================
     UC19, UC17, UC20, UC21 (Clean Elder-Friendly Styling)
     ======================================================================== */
  tabLaporanUC19() {
    const period = App.reportPeriod;
    const todayKey = Store.toDateKey(new Date());
    const start = new Date();
    if (period === 'hari') start.setHours(0, 0, 0, 0);
    else if (period === 'minggu') { start.setDate(start.getDate() - 6); start.setHours(0, 0, 0, 0); }
    else if (period === 'bulan') { start.setDate(start.getDate() - 29); start.setHours(0, 0, 0, 0); }
    else start.setFullYear(2020);

    const inRange = (iso) => iso && (period === 'hari' ? Store.toDateKey(iso) === todayKey : new Date(iso) >= start);
    const ordersIn = Store.state.pesanan.filter(o => o.statusPengerjaan !== 'dibatalkan' && inRange(o.waktuDiterima || o.dibuatPada));
    const ordersPaid = Store.state.pesanan.filter(o => o.statusPembayaran === 'lunas' && inRange(o.waktuLunas));
    const totalKg = Math.round(ordersIn.reduce((a, o) => a + (Number(o.beratAktual) || 0), 0) * 10) / 10;
    const uangSah = ordersPaid.reduce((a, o) => a + (Number(o.totalTagihan) || 0), 0);

    return `
      <div class="between mb-16">
        <div class="row">
          ${[['hari', 'Hari Ini'], ['minggu', 'Minggu Ini'], ['bulan', 'Bulan Ini'], ['semua', 'Semua']].map(([id, lbl]) => `
            <button type="button" class="k-btn k-btn-xs ${period === id ? 'k-btn-navy' : 'k-btn-outline'}" onclick="App.setReportPeriod('${id}')">${lbl}</button>
          `).join('')}
        </div>
        <button type="button" class="k-btn k-btn-primary k-btn-sm" onclick="App.exportCSV('${period}')">
          ${Icons.svg('download')}<span>Unduh Excel (.csv)</span>
        </button>
      </div>

      <div class="grid-2 mb-16">
        <div class="k-card cream">
          <span class="badge badge-navy mb-8">Cucian Diterima Periode Ini</span>
          <div style="font-family:var(--font-heading); font-size:1.5rem; font-weight:800; color:var(--navy)">${ordersIn.length} Pesanan · ${totalKg} kg</div>
        </div>
        <div class="k-card" style="background:var(--green-soft); border-color:#bbf7d0">
          <span class="badge badge-green mb-8">Uang Masuk Lunas Diverifikasi</span>
          <div style="font-family:var(--font-heading); font-size:1.5rem; font-weight:800; color:var(--wa-green)">${Utils.rupiah(uangSah)} (${ordersPaid.length} transaksi)</div>
        </div>
      </div>

      <div class="tbl-wrap">
        <table class="k-table">
          <thead><tr><th>Kode</th><th>Tanggal</th><th>Pelanggan</th><th>Paket</th><th>Berat</th><th>Tagihan</th><th>Status</th><th>Bayar</th></tr></thead>
          <tbody>
            ${ordersIn.slice(0, 30).map(o => `
              <tr>
                <td><strong>${o.kode}</strong></td>
                <td>${Utils.shortDate(o.dibuatPada)}</td>
                <td>${Utils.esc(o.namaPelanggan)}</td>
                <td>${o.namaPaket}</td>
                <td>${Utils.kg(o.beratAktual)}</td>
                <td><strong>${Utils.rupiah(o.totalTagihan)}</strong></td>
                <td><span class="badge ${Utils.statusInfo(o.statusPengerjaan).cls}">${Utils.statusInfo(o.statusPengerjaan).label}</span></td>
                <td><span class="badge ${Utils.payInfo(o.statusPembayaran).cls}">${Utils.payInfo(o.statusPembayaran).label}</span></td>
              </tr>
            `).join('') || `<tr><td colspan="8" style="text-align:center; padding:24px" class="muted">Belum ada transaksi pada periode ini.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  },

  tabPelangganUC17() {
    const q = App.custQuery.trim().toLowerCase();
    const norm = Utils.normalizeWa(App.custQuery);
    const list = Store.state.pelanggan.map(p => {
      const orders = Store.state.pesanan.filter(o => o.pelangganId === p.id && o.statusPengerjaan !== 'dibatalkan');
      return { ...p, count: orders.length };
    }).filter(p => !q || p.nama.toLowerCase().includes(q) || p.wa.includes(norm || q));

    return `
      <div class="k-card mb-16" style="padding:16px">
        <input class="f-input" id="custSearch" type="search" value="${Utils.esc(App.custQuery)}" placeholder="Ketik nama pelanggan atau nomor WhatsApp (08... / 628...)..." oninput="App.onCustSearch(this.value)">
      </div>
      <div class="grid-2">
        ${list.map(p => `
          <div class="portal-order-card accent-navy">
            <div class="between">
              <div class="row">
                <span class="d-squircle sq-navy">${Icons.svg('users')}</span>
                <div>
                  <strong style="font-family:var(--font-heading); font-size:1.05rem; color:var(--navy); display:block">${Utils.esc(p.nama)}</strong>
                  <span class="muted" style="font-size:0.82rem">${p.wa}</span>
                </div>
              </div>
              <span class="badge badge-orange">${p.count}× cuci</span>
            </div>
            <p class="muted" style="font-size:0.84rem; margin:0">📍 ${Utils.esc(p.alamat || '-')}</p>
            <div class="row">
              <button type="button" class="k-btn k-btn-outline k-btn-xs flex-1" onclick="App.openCustomerHistory(${p.id})">Lihat Riwayat</button>
              <a class="k-btn k-btn-wa k-btn-xs" href="https://wa.me/${p.wa}" target="_blank" rel="noopener">${Icons.svg('whatsapp')} Chat WA</a>
            </div>
          </div>
        `).join('') || `<div class="k-card"><p class="muted" style="margin:0">Data pelanggan tidak ditemukan.</p></div>`}
      </div>
    `;
  },

  tabPengaturanUC20() {
    const p = Store.state.pengaturan;
    const reg = Store.state.layanan[0];
    const exp = Store.state.layanan[1];

    return `
      <div class="grid-2" style="align-items:start">
        <div class="k-card">
          <h3 style="margin:0 0 14px; font-family:var(--font-heading); color:var(--navy)">Atur Harga Paket &amp; Ongkir</h3>
          <div class="grid-2">
            <div class="f-group"><label class="f-label">Tarif Reguler (Rp/kg)</label><input class="f-input" id="sReg" type="number" value="${reg.tarif}"></div>
            <div class="f-group"><label class="f-label">Tarif Ekspres (Rp/kg)</label><input class="f-input" id="sExp" type="number" value="${exp.tarif}"></div>
          </div>
          <div class="grid-2">
            <div class="f-group"><label class="f-label">Gratis Ongkir s/d (km)</label><input class="f-input" id="sGratis" type="number" step="0.5" value="${p.batasGratisKm}"></div>
            <div class="f-group"><label class="f-label">Ongkir Jauh (Rp)</label><input class="f-input" id="sOngkir" type="number" value="${p.ongkirJauh}"></div>
          </div>
          <div class="grid-2">
            <div class="f-group"><label class="f-label">Batas Maks Jarak (km)</label><input class="f-input" id="sMaks" type="number" step="0.5" value="${p.maksJarakKm}"></div>
            <div class="f-group"><label class="f-label">Maks Tujuan / Kloter</label><input class="f-input" id="sKap" type="number" value="${p.kapasitasKloter}"></div>
          </div>
          <div class="grid-2">
            <div class="f-group"><label class="f-label">Batas Pesan Pagi</label><input class="f-input" id="sCutP" value="${p.cutoffPagi}"></div>
            <div class="f-group"><label class="f-label">Batas Pesan Sore</label><input class="f-input" id="sCutS" value="${p.cutoffSore}"></div>
          </div>
          <button type="button" class="k-btn k-btn-primary k-btn-block" onclick="App.saveUC20()">Simpan Pengaturan</button>
        </div>

        <div class="k-card">
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">Kalender Hari Libur / Tanggal Merah</h3>
          <div class="row mb-12">
            <input class="f-input" id="holDate" type="date" style="flex:1; min-width:140px">
            <input class="f-input" id="holDesc" placeholder="Nama hari libur" style="flex:1.5; min-width:160px">
            <button type="button" class="k-btn k-btn-navy k-btn-sm" onclick="App.addHoliday()">+ Tambah</button>
          </div>
          ${p.hariLibur.map(h => `
            <div class="between" style="padding:10px 0; border-top:1px solid var(--border-cool)">
              <div><strong>${h.tanggal}</strong> — ${Utils.esc(h.keterangan)}</div>
              <button type="button" class="k-btn k-btn-danger k-btn-xs" onclick="App.removeHoliday(${h.id})">Hapus</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  tabPegawaiUC21() {
    return `
      <div class="grid-2" style="align-items:start">
        <div class="k-card">
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">Daftar Akun Pegawai</h3>
          ${Store.state.users.map(u => `
            <div class="between" style="padding:12px 0; border-top:1px solid var(--border-cool)">
              <div class="row">
                <span class="d-squircle ${u.aktif ? 'sq-navy' : 'sq-red'}">${Icons.svg('users')}</span>
                <div>
                  <strong style="color:var(--navy); display:block">${Utils.esc(u.nama)}</strong>
                  <span class="muted" style="font-size:0.8rem">${Utils.esc(u.roleLabel)} · @${Utils.esc(u.username)}</span>
                </div>
              </div>
              <div class="row">
                <span class="badge ${u.aktif ? 'badge-green' : 'badge-gray'}">${u.aktif ? 'Aktif' : 'Nonaktif'}</span>
                ${u.role !== 'pemilik' ? `<button type="button" class="k-btn k-btn-outline k-btn-xs" onclick="App.toggleUser(${u.id})">${u.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <form class="k-card" onsubmit="App.addUserUC21(event)">
          <h3 style="margin:0 0 12px; font-family:var(--font-heading); color:var(--navy)">Tambah Pegawai Baru</h3>
          <div class="f-group"><label class="f-label">Nama Lengkap *</label><input class="f-input" id="uNama" required placeholder="Contoh: Mas Bagas"></div>
          <div class="f-group"><label class="f-label">Username Unik *</label><input class="f-input" id="uUser" required placeholder="Contoh: bagas_op"></div>
          <div class="f-group"><label class="f-label">Password (min 6 karakter) *</label><input class="f-input" id="uPass" type="password" minlength="6" required placeholder="Minimal 6 karakter"></div>
          <div class="f-group">
            <label class="f-label">Peran Pegawai</label>
            <select class="f-select" id="uRole">
              <option value="kasir_manajerial">Kasir Manajerial</option>
              <option value="operasional">Pegawai Operasional</option>
            </select>
          </div>
          <button type="submit" class="k-btn k-btn-primary k-btn-block">Simpan Akun Pegawai</button>
        </form>
      </div>
    `;
  },

  tabUlasan() {
    const stats = Utils.reviewStats();
    const list = Store.state.ulasan || [];
    const unreplied = list.filter(r => !r.disembunyikan && !r.balasan).length;
    const quickReplies = [
      'Terima kasih banyak! Ditunggu cucian berikutnya ya 😊',
      'Alhamdulillah senang cuciannya wangi & rapi. Sehat selalu!',
      'Terima kasih masukannya, segera kami tingkatkan lagi pelayanannya ya.'
    ];

    return `
      <div class="grid-4 mb-16">
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Rata-Rata Bintang</span><span class="d-squircle sq-amber">${Icons.svg('star')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.7rem; font-weight:800; color:var(--navy)">${stats.avg} <small style="font-size:0.85rem; color:var(--slate)">/ 5.0</small></div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Total Ulasan</span><span class="d-squircle sq-navy">${Icons.svg('message')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.7rem; font-weight:800; color:var(--navy)">${stats.count} <small style="font-size:0.85rem; color:var(--slate)">ulasan</small></div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Perlu Dibalas</span><span class="d-squircle ${unreplied ? 'sq-orange' : 'sq-green'}">${Icons.svg('checkCircle')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.7rem; font-weight:800; color:${unreplied ? 'var(--primary)' : 'var(--wa-green)'}">${unreplied}</div>
        </div>
        <div class="kpi-box-v2">
          <div class="between"><span class="muted" style="font-size:0.8rem; font-weight:700">Bintang 5</span><span class="d-squircle sq-green">${Icons.svg('award')}</span></div>
          <div style="font-family:var(--font-heading); font-size:1.7rem; font-weight:800; color:var(--wa-green)">${stats.dist[5] || 0}</div>
        </div>
      </div>

      <div class="k-card cream mb-16" style="padding:14px 18px; font-size:0.88rem; color:var(--navy)">
        <strong>Mudah untuk Ibu:</strong> Tidak perlu repot mengetik — cukup tekan salah satu <strong>Tombol Balasan Cepat</strong> di bawah ulasan pelanggan, maka balasan langsung tampil di halaman utama Bee Laundry.
      </div>

      <div class="grid-2">
        ${list.map(r => `
          <div class="portal-order-card ${r.disembunyikan ? 'accent-navy' : (r.balasan ? 'accent-green' : 'accent-orange')}" style="${r.disembunyikan ? 'opacity:0.65' : ''}">
            <div class="between">
              <div class="row">
                <span class="review-avatar sm" aria-hidden="true">${Icons.personAvatar()}</span>
                <strong style="font-family:var(--font-heading); color:var(--navy)">${Utils.esc(r.nama)}</strong>
                <span class="badge badge-gray">${Utils.esc(r.paket)}</span>
                ${r.disembunyikan ? `<span class="badge badge-red">Disembunyikan</span>` : ''}
              </div>
              <div>${Icons.stars(r.rating, 16)}</div>
            </div>

            <p style="margin:0; font-size:0.9rem; color:var(--ink)">"${Utils.esc(r.komentar)}"</p>

            ${r.tags?.length ? `<div class="row" style="gap:6px">${r.tags.map(t => `<span class="review-tag-pill">${Utils.esc(t)}</span>`).join('')}</div>` : ''}

            ${r.balasan ? `
              <div class="review-reply-box">
                <strong style="display:block; font-size:0.78rem; color:var(--peach-dark)">✓ Sudah dibalas (${Utils.esc(r.balasanOleh || 'Pemilik')})</strong>
                <span>${Utils.esc(r.balasan)}</span>
              </div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:8px">
                <span class="muted" style="font-size:0.78rem; font-weight:700">Pilih Balasan Cepat 1-Klik:</span>
                <div class="tag-chip-list">
                  ${quickReplies.map((txt, idx) => `
                    <button type="button" class="tag-chip" onclick="App.quickReplyReview(${r.id}, ${idx})">💬 ${idx === 0 ? 'Terima kasih!' : idx === 1 ? 'Senang wangi & rapi' : 'Siap kami tingkatkan'}</button>
                  `).join('')}
                </div>
                <div class="row">
                  <input class="f-input flex-1" id="replyInput_${r.id}" style="min-height:42px" placeholder="Atau tulis balasan sendiri...">
                  <button type="button" class="k-btn k-btn-primary k-btn-sm" onclick="App.submitCustomReplyReview(${r.id})">Balas</button>
                </div>
              </div>
            `}

            <div class="between" style="padding-top:8px; border-top:1px solid var(--border-cool)">
              <span class="muted" style="font-size:0.78rem">${r.kodePesanan ? `Pesanan ${Utils.esc(r.kodePesanan)} · ` : ''}${Utils.shortDate(r.dibuatPada)}</span>
              <button type="button" class="k-btn k-btn-outline k-btn-xs" onclick="App.toggleHideReview(${r.id})">${r.disembunyikan ? 'Tampilkan Lagi' : 'Sembunyikan'}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
};
