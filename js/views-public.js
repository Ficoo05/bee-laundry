/* ==========================================================================
   Bee Laundry — Public Landing & Customer Flows (Kago UI + UC03, UC04, UC15)
   ========================================================================== */

const PublicViews = {
  render() {
    const s = Store.state;
    const reg = s.layanan[0];
    const exp = s.layanan[1];
    const p = s.pengaturan;
    const todayKey = Store.toDateKey(new Date());
    const openKloters = s.kloter.filter(k => k.status !== 'selesai');
    const f = App.pubForm;

    // Order selected in UC03 / UC15 Tracking & QRIS box (mix active + returned clean unreviewed + returned clean reviewed)
    const activeOrders = s.pesanan.filter(o => !['selesai', 'dibatalkan'].includes(o.statusPengerjaan)).slice(-4).reverse();
    const doneUnreviewed = s.pesanan.filter(o => Utils.isReturnedClean(o) && !Utils.findReviewByOrder(o)).slice(-3).reverse();
    const doneReviewed = s.pesanan.filter(o => Utils.isReturnedClean(o) && !!Utils.findReviewByOrder(o)).slice(0, 2);
    const trackList = [...doneUnreviewed, ...activeOrders, ...doneReviewed];
    const tracked = App.trackedOrderId ? s.pesanan.find(o => o.id === App.trackedOrderId) : (activeOrders[0] || trackList[0]);
    const revStats = Utils.reviewStats();

    const marqueeItems = [
      'Tanpa Login & Tanpa Instal Aplikasi',
      `Paket Reguler ${Utils.rupiah(reg.tarif)}/kg (72 Jam)`,
      `Paket Ekspres ${Utils.rupiah(exp.tarif)}/kg (24 Jam)`,
      `Gratis Ongkir 0–${p.batasGratisKm} km`,
      'Tanpa Batas Minimum Berat',
      'Label Unik Setiap Kantong Cucian',
      'Pantau Status & Bayar QRIS Lewat WhatsApp',
      `Kloter Pagi 07.00–08.30 & Sore 16.30–18.00`
    ];

    return `
      <!-- Fixed Kago-Style Navbar -->
      <header class="k-header">
        <div class="k-header-inner">
          <a href="#beranda" class="k-brand" onclick="App.closeMobileMenu()">
            ${Icons.brandLogo()}
            <span>
              <span class="k-brand-name">BEE LAUNDRY</span>
              <span class="k-brand-sub">Bersih · Rapi · Praktis</span>
            </span>
          </a>

          <nav class="k-nav-links" aria-label="Navigasi Utama">
            <a class="k-nav-link" href="#beranda">Beranda</a>
            <a class="k-nav-link" href="#layanan">Layanan</a>
            <a class="k-nav-link" href="#harga">Harga &amp; Kloter</a>
            <a class="k-nav-link" href="#pesan">Pesan Online</a>
            <a class="k-nav-link" href="#cek-pesanan">Cek Status</a>
            <a class="k-nav-link" href="#ulasan">Ulasan</a>
          </nav>

          <div class="k-nav-right">
            <button type="button" class="k-aa-toggle" onclick="App.toggleFontSize()" title="Ubah ukuran huruf">
              <span class="k-aa-opt ${!p.largeText ? 'active' : ''}">Aa</span>
              <span class="k-aa-opt ${p.largeText ? 'active' : ''}">Besar</span>
            </button>

            <button type="button" class="k-btn k-btn-outline k-btn-sm hide-sm" onclick="App.openLoginModal()">
              ${Icons.svg('lock')}
              <span>Masuk Pegawai</span>
            </button>

            <a href="#pesan" class="k-btn k-btn-primary k-btn-sm hide-sm">
              <span>Pesan Sekarang</span>
            </a>

            <button type="button" class="k-mobile-menu-btn" onclick="App.toggleMobileMenu()" aria-label="Buka menu">
              ${Icons.svg('menu')}
            </button>
          </div>
        </div>
      </header>

      <!-- Mobile Floating Menu Overlay (Like Kago Mobile) -->
      <div class="k-mobile-drawer" id="mobileDrawer" hidden>
        <a href="#beranda" onclick="App.closeMobileMenu()">Beranda</a>
        <a href="#layanan" onclick="App.closeMobileMenu()">Layanan Kiloan</a>
        <a href="#harga" onclick="App.closeMobileMenu()">Harga &amp; Jadwal Kloter</a>
        <a href="#pesan" onclick="App.closeMobileMenu()">Pesan Antar-Jemput Online (UC04)</a>
        <a href="#cek-pesanan" onclick="App.closeMobileMenu()">Cek Status &amp; Bayar QRIS (UC03/15)</a>
        <a href="#ulasan" onclick="App.closeMobileMenu()">⭐ Ulasan &amp; Rating Pelanggan</a>
        <button type="button" class="drawer-link" onclick="App.closeMobileMenu(); App.openLoginModal()">🔐 Masuk Portal Pegawai / Pemilik (UC01)</button>
        <a href="#pesan" class="k-btn k-btn-primary k-btn-block mt-8" onclick="App.closeMobileMenu()">Pesan Antar-Jemput Sekarang</a>
      </div>

      <!-- 1. HERO SECTION (Unmistakably Bee Laundry + Live 60fps Animations!) -->
      <section id="beranda" class="hero-section seigaiha-light">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              <!-- Snappy Rotating Pill Reel Animation -->
              <div class="hero-reel-pill hero-anim d1">
                <span class="reel-dot"></span>
                <div class="reel-window">
                  <div class="reel-track">
                    <div class="reel-item">Bee Laundry Kiloan · Tanpa Login</div>
                    <div class="reel-item">Reguler ${Utils.rupiah(reg.tarif)}/kg · 72 Jam</div>
                    <div class="reel-item">Ekspres ${Utils.rupiah(exp.tarif)}/kg · 24 Jam</div>
                    <div class="reel-item">Gratis Ongkir 0–${p.batasGratisKm} km</div>
                    <div class="reel-item" aria-hidden="true">Bee Laundry Kiloan · Tanpa Login</div>
                  </div>
                </div>
              </div>

              <h1 class="hero-h1 hero-anim d2">
                <span class="accent">Bee Laundry</span><br>Bersih, Wangi &amp; Praktis
              </h1>

              <p class="hero-lead hero-anim d3">
                Layanan laundry kiloan khas Surakarta tanpa buat akun dan tanpa tebak berat. Jemput kloter tepat waktu, timbang aktual di toko, pantau &amp; bayar QRIS lewat WhatsApp.
              </p>

              <div class="hero-cta-row hero-anim d4">
                <a href="#pesan" class="k-btn k-btn-primary">
                  <span>Pesan Antar-Jemput</span>
                  <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
                </a>
                <a href="#cek-pesanan" class="k-btn k-btn-outline">
                  <span>Cek Status &amp; QRIS</span>
                </a>
              </div>

              <ul class="hero-checks hero-anim d5">
                <li>
                  <span class="check-circle">${Icons.svg('check')}</span>
                  <span>Antar-jemput Kloter Pagi (07.00–08.30) &amp; Sore (16.30–18.00).</span>
                </li>
                <li>
                  <span class="check-circle">${Icons.svg('check')}</span>
                  <span>Tanpa batas minimum berat — dihitung dari timbangan aktual.</span>
                </li>
                <li>
                  <span class="check-circle">${Icons.svg('check')}</span>
                  <span>Label unik per kantong agar cucian tidak pernah tertukar.</span>
                </li>
              </ul>
            </div>

            <!-- Right Living Bee Laundry Storefront + Flying Bee + Bubbles + Spinning Mini Washer -->
            <div class="hero-visual-wrap hero-anim d6 ${App.videoPaused ? 'paused' : ''}" id="heroVisualWrap">
              ${Icons.flyingBee()}
              <div class="hero-photo-frame ${App.videoPaused ? 'paused' : ''}" id="heroVideoStage">
                <img src="assets/hero-store.jpg" alt="Interior butik Bee Laundry Surakarta dengan meja kayu ukir kawung dan mesin cuci modern">
                <span class="hero-bubble-pop bp1" aria-hidden="true"></span>
                <span class="hero-bubble-pop bp2" aria-hidden="true"></span>
                <span class="hero-bubble-pop bp3" aria-hidden="true"></span>
                <span class="hero-bubble-pop bp4" aria-hidden="true"></span>

                <div class="hero-price-pill">
                  <span>Paket Reguler</span>
                  <strong>${Utils.rupiah(reg.tarif)} <small>/kg</small></strong>
                </div>

                ${Icons.beeMascot()}

                <button type="button" class="live-video-toggle" onclick="App.toggleHeroVideo()" aria-label="Jeda atau putar animasi suasana toko" title="Jeda / Putar animasi">
                  <span>${App.videoPaused ? '▶' : '⏸'}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Animated Scroll Cue Mouse -->
          <div class="hero-scroll-cue" aria-hidden="true">
            <div class="scroll-mouse"><span class="scroll-wheel"></span></div>
          </div>
        </div>
      </section>

      <!-- Mobile Quick-Action Warm Cream Sheet (Inspired by Kago Mobile Linktree!) -->
      <section class="mobile-quick-sheet" aria-label="Menu Cepat HP">
        <a href="#pesan" class="m-quick-card">
          <div class="row">
            <span class="m-quick-icon">${Icons.svg('truck')}</span>
            <div><strong style="display:block; font-size:0.94rem">Pesan Antar-Jemput Online</strong><span class="muted" style="font-size:0.78rem">Tanpa login · Jemput di rumah</span></div>
          </div>
          ${Icons.svg('chevronRight')}
        </a>
        <a href="#cek-pesanan" class="m-quick-card">
          <div class="row">
            <span class="m-quick-icon green">${Icons.svg('qris')}</span>
            <div><strong style="display:block; font-size:0.94rem">Cek Status &amp; Bayar QRIS</strong><span class="muted" style="font-size:0.78rem">Lihat nota &amp; unggah bukti bayar</span></div>
          </div>
          ${Icons.svg('chevronRight')}
        </a>
        <a href="#harga" class="m-quick-card">
          <div class="row">
            <span class="m-quick-icon">${Icons.svg('scale')}</span>
            <div><strong style="display:block; font-size:0.94rem">Daftar Harga &amp; Jadwal Kloter</strong><span class="muted" style="font-size:0.78rem">Reguler ${Utils.rupiah(reg.tarif)}/kg · Ekspres ${Utils.rupiah(exp.tarif)}/kg</span></div>
          </div>
          ${Icons.svg('chevronRight')}
        </a>
        <a href="#ulasan" class="m-quick-card">
          <div class="row">
            <span class="m-quick-icon">${Icons.svg('star')}</span>
            <div><strong style="display:block; font-size:0.94rem">Ulasan Pelanggan Terverifikasi</strong><span class="muted" style="font-size:0.78rem">Rating ${revStats.avg}/5 · Khusus pesanan selesai</span></div>
          </div>
          ${Icons.svg('chevronRight')}
        </a>
        <button type="button" class="m-quick-card" onclick="App.openLoginModal()">
          <div class="row">
            <span class="m-quick-icon navy">${Icons.svg('lock')}</span>
            <div><strong style="display:block; font-size:0.94rem">Masuk Portal Pegawai / Ibu Pemilik</strong><span class="muted" style="font-size:0.78rem">Kasir · Operasional · Pemilik (UC01)</span></div>
          </div>
          ${Icons.svg('chevronRight')}
        </button>
      </section>

      <!-- 2. INFINITE MARQUEE TRUST BAND -->
      <div class="batik-strip" aria-hidden="true"></div>
      <section class="marquee-band" aria-label="Keunggulan Bee Laundry">
        <p class="marquee-caption">Standar Pelayanan Bee Laundry · Senin–Sabtu</p>
        <div class="marquee-viewport">
          <div class="marquee-track">
            ${[...marqueeItems, ...marqueeItems].map(txt => `
              <span class="marquee-pill">${Icons.svg('sparkles')}<span>${txt}</span></span>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 2B. CARA KERJA 4 LANGKAH (Bersih, Ringkas, Langsung Terpahami) -->
      <section class="k-section cream-soft">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow">Alur Pemesanan</span>
            <h2 class="section-h2">Empat langkah mudah tanpa ribet.</h2>
            <div class="accent-bar"></div>
            <p class="muted" style="margin:0">Pelanggan tidak perlu membuat akun dan tidak perlu menebak berat cucian di awal.</p>
          </div>
          <div class="steps-editorial">
            <div class="step-ed-card reveal" style="transition-delay:0ms">
              <span class="step-num-pill">1</span>
              <h4>Ajukan Jemput</h4>
              <p>Isi nama, WhatsApp, alamat, lalu pilih paket Reguler atau Ekspres &amp; slot kloter.</p>
            </div>
            <div class="step-ed-card reveal" style="transition-delay:90ms">
              <span class="step-num-pill">2</span>
              <h4>Cek Ongkir &amp; Kloter</h4>
              <p>Kasir mengecek jarak jalan (0–2 km gratis) lalu mengirim tautan nota via WhatsApp.</p>
            </div>
            <div class="step-ed-card reveal" style="transition-delay:180ms">
              <span class="step-num-pill">3</span>
              <h4>Timbang &amp; Proses</h4>
              <p>Cucian ditimbang aktual di toko, diberi label unik per kantong, lalu dicuci &amp; disetrika rapi.</p>
            </div>
            <div class="step-ed-card reveal" style="transition-delay:270ms">
              <span class="step-num-pill">4</span>
              <h4>Lunas &amp; Serah Terima</h4>
              <p>Bayar penuh via QRIS atau tunai di toko. Setelah lunas, cucian siap diambil atau diantar.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. SERVICES SECTION (#layanan — Kago 3-Col Staggered Reveal Cards) -->
      <section id="layanan" class="k-section ice">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow">Layanan Kami</span>
            <h2 class="section-h2">Laundry dibuat lebih mudah.</h2>
            <div class="accent-bar"></div>
            <p class="muted" style="margin:0">Tarif dikunci saat pesanan dibuat. Semua cucian dicuci, dikeringkan, disetrika rapi, dan diberi label unik per kantong.</p>
          </div>

          <div class="services-grid">
            <article class="service-card reveal" style="transition-delay:0ms">
              <div class="service-icon-circle">${Icons.richIcon('reguler')}</div>
              <h3>Paket Reguler</h3>
              <div class="service-price-tag">${Utils.rupiah(reg.tarif)} <small style="font-size:0.85rem; color:var(--slate)">/kg</small></div>
              <p>Cocok untuk cucian harian keluarga. Selesai dalam <strong>${reg.slaJam} jam</strong> (melewati hari Minggu &amp; tanggal merah).</p>
              <a href="#pesan" class="k-btn k-btn-peach" style="align-self:flex-start" onclick="App.setPubField('layananId', 1, true)">
                <span>Pilih Reguler</span><span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </a>
            </article>

            <article class="service-card reveal" style="transition-delay:100ms">
              <div class="service-icon-circle">${Icons.richIcon('ekspres')}</div>
              <h3>Paket Ekspres</h3>
              <div class="service-price-tag">${Utils.rupiah(exp.tarif)} <small style="font-size:0.85rem; color:var(--slate)">/kg</small></div>
              <p>Butuh cepat? Selesai dalam <strong>${exp.slaJam} jam</strong> dan otomatis masuk prioritas antrean setelah pesanan jatuh tempo hari ini.</p>
              <a href="#pesan" class="k-btn k-btn-peach" style="align-self:flex-start" onclick="App.setPubField('layananId', 2, true)">
                <span>Pilih Ekspres</span><span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </a>
            </article>

            <article class="service-card reveal" style="transition-delay:200ms">
              <div class="service-icon-circle">${Icons.richIcon('kloter')}</div>
              <h3>Antar-Jemput Kloter</h3>
              <div class="service-price-tag">0–${p.batasGratisKm} km Gratis</div>
              <p>Jarak &gt;${p.batasGratisKm}–${p.maksJarakKm} km hanya <strong>${Utils.rupiah(p.ongkirJauh)}</strong>. Kloter Pagi (07.00–08.30) &amp; Sore (16.30–18.00), maks ${p.kapasitasKloter} tujuan.</p>
              <a href="#pesan" class="k-btn k-btn-peach" style="align-self:flex-start">
                <span>Pesan Jemput</span><span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </a>
            </article>
          </div>
        </div>
      </section>

      <!-- 4. TRANSPARENT PRICING & KLOTER SECTION (#harga — Kago Tilted Card!) -->
      <section id="harga" class="k-section white">
        <div class="container">
          <div class="split-2">
            <div class="reveal">
              <div class="section-head left" style="margin-bottom:20px">
                <span class="eyebrow">Harga &amp; Ongkir Transparan</span>
                <h2 class="section-h2">Cucian Anda, di tangan yang tepat.</h2>
                <div class="accent-bar"></div>
              </div>
              <p class="muted" style="margin:0 0 20px">
                Tidak ada biaya tersembunyi. Kasir memeriksa jarak jalan untuk ongkir sebelum menjadwalkan penjemputan, dan berat akhir selalu dari timbangan aktual di toko.
              </p>

              <div class="summary-panel" style="margin-bottom:22px">
                <div class="sum-row"><span>Jarak 0 – ${p.batasGratisKm} km</span><strong style="color:var(--wa-green)">Gratis (Rp 0)</strong></div>
                <div class="sum-row"><span>Jarak &gt;${p.batasGratisKm} – ${p.maksJarakKm} km</span><strong>${Utils.rupiah(p.ongkirJauh)}</strong></div>
                <div class="sum-row"><span>Jarak &gt;${p.maksJarakKm} km</span><strong style="color:var(--red)">Tidak dilayani</strong></div>
                <div class="sum-row" style="margin-top:8px; padding-top:8px; border-top:1px dashed #d6c8bc"><span>Cut-off Kloter Pagi (07.00–08.30)</span><strong>${p.cutoffPagi} WIB</strong></div>
                <div class="sum-row" style="margin-bottom:0"><span>Cut-off Kloter Sore (16.30–18.00)</span><strong>${p.cutoffSore} WIB</strong></div>
              </div>

              <div class="row">
                <a href="#pesan" class="k-btn k-btn-primary">
                  <span>Pesan Penjemputan</span>
                  <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
                </a>
                <button type="button" class="k-btn k-btn-navy" onclick="App.openLoginModal()">
                  ${Icons.svg('lock')}
                  <span>Portal Pegawai (UC01)</span>
                </button>
              </div>
            </div>

            <!-- Kago Signature Tilted Pricing Card -->
            <div class="tilted-stack reveal" style="transition-delay:140ms">
              <div class="tilted-backplate"></div>
              <div class="tilted-card">
                <div class="tilted-photo">
                  <img src="assets/folded-laundry.jpg" alt="Tumpukan cucian bersih terlipat rapi Bee Laundry">
                </div>
                <h3 style="margin:0 0 8px; font-family:var(--font-heading); font-size:1.35rem; font-weight:800; color:var(--navy)">Kiloan Reguler</h3>
                <div class="accent-bar" style="width:40px; height:4px; margin-bottom:10px"></div>
                <div style="font-family:var(--font-heading); font-size:2rem; font-weight:800; color:var(--primary)">
                  ${Utils.rupiah(reg.tarif)} <small style="font-size:0.95rem; color:var(--slate)">/kg</small>
                </div>
                <p class="muted" style="font-size:0.84rem; margin:6px 0 18px">Cuci · Kering · Setrika Rapi · Label Kantong</p>
                <a href="#pesan" class="k-btn k-btn-outline k-btn-block" style="border-color:var(--primary); color:var(--primary)">
                  Pesan Sekarang
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. BEE LAUNDRY IN NUMBERS (Kago Dark Navy Glassmorphic Band) -->
      <section class="k-section seigaiha-dark">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow light">Sistem Terpadu UC01–UC21</span>
            <h2 class="section-h2 light">Rapi untuk pelanggan, mudah untuk pemilik.</h2>
            <div class="accent-bar"></div>
          </div>

          <div class="numbers-grid">
            <div class="glass-stat-card reveal" style="transition-delay:0ms">
              <div class="glass-icon-tile">${Icons.svg('sparkles')}</div>
              <div class="glass-num count-up" data-target="4" data-suffix="">4</div>
              <div class="glass-lbl">Langkah Pesan Tanpa Login</div>
            </div>
            <div class="glass-stat-card reveal" style="transition-delay:120ms">
              <div class="glass-icon-tile">${Icons.svg('clock')}</div>
              <div class="glass-num count-up" data-target="24" data-suffix=" Jam">24 Jam</div>
              <div class="glass-lbl">Layanan Ekspres Prioritas</div>
            </div>
            <div class="glass-stat-card reveal" style="transition-delay:240ms">
              <div class="glass-icon-tile">${Icons.svg('award')}</div>
              <div class="glass-num count-up" data-target="100" data-suffix="%">100%</div>
              <div class="glass-lbl">Transparan Berat &amp; QRIS</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. FORM PESAN ONLINE (UC04) & CEK STATUS + QRIS (UC03 & UC15) -->
      <section id="pesan" class="k-section ice">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow">Layanan Mandiri Pelanggan</span>
            <h2 class="section-h2">Pesan jemput atau cek cucian Anda.</h2>
            <div class="accent-bar"></div>
          </div>

          <div class="grid-2" style="align-items:start">
            <!-- LEFT: UC04 Form Pemesanan Antar-Jemput Online -->
            <form class="k-card reveal" onsubmit="App.submitPublicOrder(event)">
              <div class="between mb-12">
                <div>
                  <span class="badge badge-orange mb-8">UC04 · Tanpa Login</span>
                  <h3 style="margin:4px 0 0; font-family:var(--font-heading); font-size:1.3rem; color:var(--navy)">Form Pesan Antar-Jemput</h3>
                </div>
              </div>

              <div class="f-group">
                <label class="f-label" for="pNama">Nama Lengkap *</label>
                <input class="f-input" id="pNama" value="${Utils.esc(f.nama)}" placeholder="Contoh: Rina Kusuma" required oninput="App.setPubField('nama', this.value)">
              </div>

              <div class="f-group">
                <label class="f-label" for="pWa">Nomor WhatsApp Aktif *</label>
                <input class="f-input" id="pWa" type="tel" value="${Utils.esc(f.wa)}" placeholder="0812xxxxxxxx" required oninput="App.setPubField('wa', this.value)">
                <span class="f-hint">Tautan detail pesanan &amp; tagihan dikirim ke WhatsApp ini.</span>
              </div>

              <div class="f-group">
                <label class="f-label" for="pAlamat">Alamat Lengkap *</label>
                <textarea class="f-textarea" id="pAlamat" placeholder="Contoh: Jl. Merpati No. 14, Pabelan" required oninput="App.setPubField('alamat', this.value)">${Utils.esc(f.alamat)}</textarea>
              </div>

              <div class="f-group">
                <label class="f-label" for="pCatatan">Catatan Lokasi (Opsional)</label>
                <input class="f-input" id="pCatatan" value="${Utils.esc(f.catatan)}" placeholder="Misal: Depan pintu kos atau pos satpam" oninput="App.setPubField('catatan', this.value)">
              </div>

              <div class="f-group">
                <label class="f-label">Pilih Paket Layanan</label>
                <div class="radio-grid cols-2">
                  <button type="button" class="radio-chip ${f.layananId === 1 ? 'selected' : ''}" onclick="App.setPubField('layananId', 1, true)">
                    <span class="r-dot"></span>
                    <span><span class="r-title">Reguler</span><span class="r-sub">${Utils.rupiah(reg.tarif)}/kg · ${reg.slaJam} jam</span></span>
                  </button>
                  <button type="button" class="radio-chip ${f.layananId === 2 ? 'selected' : ''}" onclick="App.setPubField('layananId', 2, true)">
                    <span class="r-dot"></span>
                    <span><span class="r-title">Ekspres</span><span class="r-sub">${Utils.rupiah(exp.tarif)}/kg · ${exp.slaJam} jam</span></span>
                  </button>
                </div>
              </div>

              <div class="f-group">
                <label class="f-label">Opsi Antar-Jemput</label>
                <div class="radio-grid cols-2">
                  <button type="button" class="radio-chip ${f.opsiAntar === 'jemput_antar' ? 'selected' : ''}" onclick="App.setPubField('opsiAntar', 'jemput_antar', true)">
                    <span class="r-dot"></span>
                    <span><span class="r-title">Jemput &amp; Antar</span><span class="r-sub">Diantar lagi setelah lunas</span></span>
                  </button>
                  <button type="button" class="radio-chip ${f.opsiAntar === 'jemput_saja' ? 'selected' : ''}" onclick="App.setPubField('opsiAntar', 'jemput_saja', true)">
                    <span class="r-dot"></span>
                    <span><span class="r-title">Jemput Saja</span><span class="r-sub">Ambil sendiri di toko</span></span>
                  </button>
                </div>
              </div>

              <div class="f-group">
                <label class="f-label">Pilih Slot Kloter Penjemputan</label>
                <div class="radio-grid cols-2">
                  ${openKloters.slice(0, 2).map(k => {
                    const used = Utils.countKloter(k.id);
                    const full = used >= k.kapasitas;
                    return `
                      <button type="button" class="radio-chip ${f.kloterId === k.id ? 'selected' : ''}" ${full ? 'disabled' : ''} onclick="App.setPubField('kloterId', ${k.id}, true)">
                        <span class="r-dot"></span>
                        <span>
                          <span class="r-title">${k.tanggal === todayKey ? 'Hari Ini' : 'Besok'} · ${k.sesi === 'pagi' ? 'Pagi' : 'Sore'}</span>
                          <span class="r-sub">${k.jam} · Sisa ${Math.max(0, k.kapasitas - used)}/${k.kapasitas} ${full ? '(Penuh)' : ''}</span>
                        </span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <button type="submit" class="k-btn k-btn-primary k-btn-block">
                <span>Kirim Pesanan Penjemputan</span>
                <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </button>
            </form>

            <!-- RIGHT: UC03 Detail Pesanan Bertoken & UC15 Pembayaran QRIS -->
            <div id="cek-pesanan" class="k-card reveal" style="transition-delay:120ms">
              <div class="between mb-12">
                <div>
                  <span class="badge badge-navy mb-8">UC03 &amp; UC15 · Tautan Bertoken</span>
                  <h3 style="margin:4px 0 0; font-family:var(--font-heading); font-size:1.3rem; color:var(--navy)">Detail Pesanan &amp; Bayar QRIS</h3>
                </div>
              </div>

              <div class="f-group">
                <label class="f-label" for="trackSelect">Pilih Contoh Tautan Pesanan Pelanggan</label>
                <select class="f-select" id="trackSelect" onchange="App.selectTrackedOrder(Number(this.value))">
                  ${trackList.map(o => {
                    const returned = Utils.isReturnedClean(o);
                    const rev = returned ? Utils.findReviewByOrder(o) : null;
                    const tag = returned
                      ? (rev ? 'Dikembalikan Bersih · Sudah Dinilai ✓' : 'Dikembalikan Bersih · Siap Dinilai ⭐')
                      : (o.statusPengerjaan === 'siap_ambil' ? 'Selesai Dicuci · Belum Dikembalikan' : Utils.statusInfo(o.statusPengerjaan).label);
                    return `<option value="${o.id}" ${tracked && tracked.id === o.id ? 'selected' : ''}>${o.kode} — ${Utils.esc(o.namaPelanggan)} (${tag})</option>`;
                  }).join('')}
                </select>
              </div>

              ${tracked ? this.renderTrackedDetail(tracked) : `<p class="muted">Belum ada pesanan aktif.</p>`}
            </div>
          </div>
        </div>
      </section>

      <!-- 6B. ULASAN & RATING PELANGGAN (#ulasan — Tanpa Login!) -->
      ${this.renderReviewsSection(revStats)}

      <!-- 7. AKSES CEPAT PORTAL INTERNAL (UC01–UC21 — 1 Klik Langsung Masuk Sesuai Peran!) -->
      <section id="portal-internal" class="k-section white">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow">Portal Internal Bee Laundry</span>
            <h2 class="section-h2">Akses mudah untuk pemilik &amp; pegawai.</h2>
            <div class="accent-bar"></div>
            <p class="muted" style="margin:0">Pilih peran Anda di bawah untuk langsung masuk (atau gunakan halaman Login Manual UC01 di kanan atas).</p>
          </div>

          <div class="services-grid">
            <article class="role-access-card reveal" style="transition-delay:0ms">
              <div class="between">
                <span class="d-squircle lg sq-orange">${Icons.svg('wallet')}</span>
                <span class="badge badge-orange">UC05–UC13 · UC16–17</span>
              </div>
              <h3>Kasir Manajerial</h3>
              <p>Terima pesanan online &amp; ongkir, catat walk-in toko, cetak label kantong, verifikasi QRIS/tunai, atur kloter, dan serah terima.</p>
              <button type="button" class="k-btn k-btn-primary k-btn-sm" style="align-self:flex-start" onclick="App.quickLogin('kasir')">
                <span>Masuk Portal Kasir</span>
                <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </button>
            </article>

            <article class="role-access-card reveal" style="transition-delay:100ms">
              <div class="between">
                <span class="d-squircle lg sq-navy">${Icons.svg('truck')}</span>
                <span class="badge badge-navy">UC07–UC10 · UC14</span>
              </div>
              <h3>Pegawai Operasional</h3>
              <p>Jalankan tugas antar-jemput kloter di HP, timbang cucian tiba di toko, lihat urutan antrean prioritas, dan perbarui status cuci.</p>
              <button type="button" class="k-btn k-btn-navy k-btn-sm" style="align-self:flex-start" onclick="App.quickLogin('operasional')">
                <span>Masuk Portal Operasional</span>
                <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </button>
            </article>

            <article class="role-access-card reveal" style="transition-delay:200ms">
              <div class="between">
                <span class="d-squircle lg sq-green">${Icons.svg('chart')}</span>
                <span class="badge badge-green">UC17–UC21</span>
              </div>
              <h3>Pemilik / Admin (Ibu)</h3>
              <p>Pantau omzet &amp; grafik hari teramai Senin–Sabtu, unduh laporan Excel/CSV, atur harga &amp; tanggal merah, serta kelola pegawai.</p>
              <button type="button" class="k-btn k-btn-wa k-btn-sm" style="align-self:flex-start" onclick="App.quickLogin('pemilik')">
                <span>Masuk Portal Pemilik</span>
                <span class="arrow-slide">${Icons.svg('arrowRight')}</span>
              </button>
            </article>
          </div>
        </div>
      </section>

      <!-- FOOTER (Kago Minimalist Footer) -->
      <footer class="k-footer">
        <div class="container">
          <div class="k-footer-top">
            <a href="#beranda" class="k-brand">
              ${Icons.brandLogo()}
              <span>
                <span class="k-brand-name">BEE LAUNDRY</span>
                <span class="k-brand-sub">Kelompok MWC · UMS</span>
              </span>
            </a>

            <div class="row">
              <button type="button" class="k-btn k-btn-outline k-btn-sm" onclick="App.openLoginModal()">
                ${Icons.svg('lock')}
                <span>Portal Pegawai &amp; Pemilik</span>
              </button>
            </div>
          </div>
          <div class="k-footer-bottom">
            © 2026 Bee Laundry — Layanan Kiloan Praktis · Senin–Sabtu (Minggu &amp; Tanggal Merah Tutup).
          </div>
        </div>
      </footer>
    `;
  },

  renderTrackedDetail(o) {
    const st = Utils.statusInfo(o.statusPengerjaan);
    const pay = Utils.payInfo(o.statusPembayaran);
    const returned = Utils.isReturnedClean(o);
    const steps = ['Diterima', 'Antrean', 'Dicuci', 'Siap Ambil', 'Dikembalikan Bersih'];

    return `
      <div class="summary-panel" style="margin-top:0">
        <div class="between mb-8">
          <strong style="font-family:var(--font-heading); font-size:1.05rem; color:var(--navy)">${o.kode} · ${Utils.esc(o.namaPelanggan)}</strong>
          <span class="badge ${st.cls}">${st.label}</span>
        </div>
        <div class="muted" style="font-size:0.82rem; margin-bottom:10px">
          WhatsApp tersamarkan: <strong>${Utils.maskWa(o.noWa)}</strong> · Token privat aktif
        </div>

        <div class="steps-5">
          ${steps.map((lbl, i) => {
            const isDone = returned ? true : st.step > i;
            const isCurr = !returned && st.step === i;
            return `
              <div class="st-item ${isDone ? 'done' : (isCurr ? 'curr' : '')}">
                <div class="st-dot">${isDone ? '✓' : i + 1}</div>
                <div class="st-lbl">${lbl}</div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="sum-row"><span>Paket</span><strong>${o.namaPaket} (${Utils.rupiah(o.tarifPerKg)}/kg)</strong></div>
        <div class="sum-row"><span>Berat Aktual</span><strong>${Utils.kg(o.beratAktual)}</strong></div>
        <div class="sum-row"><span>Status Antar-Jemput</span><strong>${Utils.deliveryInfo(o.statusAntarJemput)}</strong></div>
        <div class="sum-row"><span>Ongkir</span><strong>${Utils.rupiah(o.biayaOngkir || 0)}</strong></div>
        <div class="sum-row"><span>Status Bayar</span><span class="badge ${pay.cls}">${pay.label}</span></div>
        <div class="sum-row total"><span>Total Tagihan</span><span>${Utils.rupiah(o.totalTagihan)}</span></div>

        ${o.kantong?.length ? `
          <div class="mt-12">
            <div style="font-size:0.78rem; font-weight:700; color:var(--slate); margin-bottom:6px">Label Kantong Cucian:</div>
            <div class="row">${o.kantong.map(k => `<span class="bag-tag">${k}</span>`).join('')}</div>
          </div>
        ` : ''}
      </div>

      ${o.alasanTolakBayar ? `
        <div class="k-card peach mb-12" style="padding:12px 14px; font-size:0.83rem; color:var(--red)">
          <strong>Bukti pembayaran sebelumnya ditolak:</strong> ${Utils.esc(o.alasanTolakBayar)}. Silakan unggah ulang bukti yang benar.
        </div>
      ` : ''}

      ${o.totalTagihan !== null && o.statusPembayaran !== 'lunas' ? `
        <div class="k-card cream" style="padding:18px; text-align:center">
          <strong style="display:block; font-family:var(--font-heading); color:var(--navy); margin-bottom:6px">Bayar QRIS Resmi Bee Laundry (UC15)</strong>
          <div style="width:136px; height:136px; margin:8px auto 12px; background:#fff; border:2px solid var(--border); border-radius:14px; padding:10px; display:grid; grid-template-columns:repeat(5,1fr); gap:4px">
            ${Array.from({ length: 25 }, (_, i) => `<span style="border-radius:2px; background:${[0,1,2,4,5,7,10,12,13,14,16,18,20,21,22,24].includes(i) ? '#082b4d' : '#e5e0dc'}"></span>`).join('')}
          </div>
          <div class="f-group" style="text-align:left">
            <label class="f-label" for="qrisFileUpload">Pilih Foto Bukti Transfer QRIS</label>
            <input class="f-input" id="qrisFileUpload" type="file" accept="image/*" style="min-height:42px; padding:8px 12px">
          </div>
          <button type="button" class="k-btn k-btn-primary k-btn-block" onclick="App.submitCustomerQris(${o.id})">
            <span>Kirim Bukti Pembayaran (${Utils.rupiah(o.totalTagihan)})</span>
          </button>
        </div>
      ` : `
        <div class="k-card" style="padding:14px; background:var(--green-soft); border-color:#bbf7d0; text-align:center; color:var(--wa-green); font-weight:700; font-size:0.88rem">
          ${o.statusPembayaran === 'lunas' ? '✓ Pembayaran sudah Lunas. Terima kasih sudah mencuci di Bee Laundry!' : 'Tagihan final akan muncul otomatis setelah cucian ditimbang di toko.'}
        </div>
      `}
      ${this.renderOrderReviewGate(o)}
    `;
  },

  renderOrderReviewGate(o) {
    const existing = Utils.findReviewByOrder(o);
    if (!Utils.isReturnedClean(o)) {
      const isWashedWaitingReturn = o.statusPengerjaan === 'siap_ambil';
      return `
        <div class="review-locked-box" id="nilai-pesanan">
          <span class="review-lock-ic">${Icons.svg('lock')}</span>
          <div>
            <strong style="display:block; font-family:var(--font-heading); font-size:0.88rem; color:var(--navy)">
              ${isWashedWaitingReturn ? 'Cucian Selesai Dicuci — Menunggu Dikembalikan ke Pelanggan' : 'Penilaian Terbuka Setelah Cucian Dikembalikan Bersih'}
            </strong>
            <span class="muted" style="font-size:0.79rem">
              ${isWashedWaitingReturn
                ? 'Form rating masih terkunci. Penilaian baru terbuka otomatis setelah cucian bersih <strong>diserahkan di toko atau selesai diantar kurir</strong> ke tangan Anda.'
                : 'Untuk mencegah ulasan palsu (seperti Shopee), bintang &amp; ulasan baru bisa diisi setelah cucian <strong>selesai dicuci dan dikembalikan secara bersih</strong> ke pelanggan.'}
            </span>
          </div>
        </div>
      `;
    }

    if (existing) {
      return `
        <div class="order-review-done" id="nilai-pesanan">
          <div class="between mb-8">
            <span class="verified-badge">${Icons.svg('checkCircle')}<span>Sudah Dinilai · 1 Pesanan = 1 Ulasan</span></span>
            <div>${Icons.stars(existing.rating, 16)}</div>
          </div>
          <p style="margin:0 0 8px; font-size:0.88rem; color:var(--ink)">"${Utils.esc(existing.komentar)}"</p>
          ${existing.balasan ? `
            <div class="review-reply-box" style="margin-bottom:10px">
              <strong style="display:block; font-size:0.76rem; color:var(--peach-dark)">Balasan Bee Laundry (${Utils.esc(existing.balasanOleh || 'Pemilik')})</strong>
              <span>${Utils.esc(existing.balasan)}</span>
            </div>
          ` : ''}
          <a href="#ulasan" class="k-btn k-btn-outline k-btn-xs">Lihat di Daftar Ulasan</a>
        </div>
      `;
    }

    const rf = App.reviewForm;
    const moods = { 1: 'Kurang Puas', 2: 'Cukup', 3: 'Lumayan', 4: 'Puas', 5: 'Sangat Puas & Wangi!' };
    const quickTags = ['Wangi & Rapi', 'Jemput Tepat Waktu', 'Admin Ramah', 'Harga Transparan', 'Cepat Selesai', 'Tidak Tertukar'];
    return `
      <form class="order-review-card" id="nilai-pesanan" onsubmit="App.submitOrderReview(event, ${o.id})">
        <div class="between mb-8">
          <span class="verified-badge">${Icons.svg('checkCircle')}<span>Sudah Dicuci &amp; Dikembalikan Bersih</span></span>
          <span class="muted" style="font-size:0.76rem; font-weight:700">${o.kode}</span>
        </div>
        <h4 style="margin:0 0 2px; font-family:var(--font-heading); font-size:1.05rem; color:var(--navy)">Cucian Sudah Diterima Bersih? Beri Penilaian</h4>
        <p class="muted" style="margin:0 0 12px; font-size:0.8rem">Terverifikasi atas nama <strong>${Utils.esc(o.namaPelanggan)}</strong> · Paket ${o.namaPaket} (${Utils.kg(o.beratAktual)}) · ${Utils.deliveryInfo(o.statusAntarJemput)}.</p>

        <div class="f-group">
          <label class="f-label">Beri Bintang *</label>
          <div class="star-picker" role="radiogroup" aria-label="Pilih rating bintang pesanan">
            ${[1, 2, 3, 4, 5].map(n => `
              <button type="button" class="star-btn ${rf.rating >= n ? 'active' : ''}" onclick="App.setReviewRating(${n})" aria-label="${n} bintang">
                ${Icons.svg('star')}
              </button>
            `).join('')}
            <span class="star-mood-lbl">${moods[rf.rating] || moods[5]}</span>
          </div>
        </div>

        <div class="f-group">
          <label class="f-label">Yang Paling Disukai (Klik untuk pilih)</label>
          <div class="tag-chip-list">
            ${quickTags.map(tag => `
              <button type="button" class="tag-chip ${rf.tags.includes(tag) ? 'selected' : ''}" onclick="App.toggleReviewTag('${tag}')">
                ${rf.tags.includes(tag) ? '✓ ' : '+ '}${tag}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="f-group">
          <label class="f-label" for="rKomentar">Ulasan Singkat Anda *</label>
          <textarea class="f-textarea" id="rKomentar" placeholder="Misal: Cuciannya wangi banget, lipatannya rapi, dan kurirnya ramah..." required oninput="App.setReviewField('komentar', this.value)">${Utils.esc(rf.komentar)}</textarea>
        </div>

        <button type="submit" class="k-btn k-btn-primary k-btn-block">
          ${Icons.svg('star')}
          <span>Kirim Penilaian Terverifikasi</span>
        </button>
      </form>
    `;
  },

  renderReviewsSection(stats) {
    const filter = App.reviewFilter;
    const allVisible = (Store.state.ulasan || []).filter(r => !r.disembunyikan);
    const filtered = allVisible.filter(r => {
      if (filter === '5') return r.rating === 5;
      if (filter === '4') return r.rating === 4;
      if (filter === 'dibalas') return !!r.balasan;
      return true;
    });
    const pendingCount = Store.state.pesanan.filter(o => Utils.isReturnedClean(o) && !Utils.findReviewByOrder(o)).length;

    return `
      <section id="ulasan" class="k-section cream-soft">
        <div class="container">
          <div class="section-head reveal">
            <span class="eyebrow">Ulasan Terverifikasi</span>
            <h2 class="section-h2">Rating jujur dari pelanggan asli.</h2>
            <div class="accent-bar"></div>
            <p class="muted" style="margin:0">Seperti di Shopee, penilaian baru terbuka setelah cucian <strong>selesai dicuci dan dikembalikan secara bersih</strong> ke tangan pelanggan melalui tautan nota WhatsApp — bebas spam &amp; bom bintang 1.</p>
          </div>

          <div class="grid-2" style="align-items:start">
            <!-- LEFT: Rating Summary + Verified Anti-Spam Policy -->
            <div class="k-card reveal">
              <div class="review-summary-box">
                <div style="text-align:center">
                  <div class="review-avg-score">${stats.avg}</div>
                  <div style="margin:6px 0 4px">${Icons.stars(Math.round(Number(stats.avg)), 18)}</div>
                  <div class="muted" style="font-size:0.78rem; font-weight:700">${stats.count} ulasan terverifikasi</div>
                </div>
                <div class="rating-bars">
                  ${[5, 4, 3, 2, 1].map(star => {
                    const c = stats.dist[star] || 0;
                    const pct = stats.count ? Math.round((c / stats.count) * 100) : 0;
                    return `
                      <div class="rating-bar-row">
                        <span>★ ${star}</span>
                        <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
                        <span style="text-align:right">${c}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="verified-policy-card">
                <span class="verified-badge mb-8">${Icons.svg('checkCircle')}<span>100% Anti-Review Palsu (Sistem Shopee)</span></span>
                <h3 style="margin:6px 0 8px; font-family:var(--font-heading); font-size:1.15rem; color:var(--navy)">Kapan Pelanggan Bisa Memberi Ulasan?</h3>
                <p class="muted" style="margin:0 0 14px; font-size:0.86rem">
                  Orang yang belum memesan — atau cuciannya belum diterima kembali — tidak dapat memberi rating. Form terbuka otomatis setelah:
                </p>
                <ol class="verified-steps">
                  <li><strong>Selesai Dicuci &amp; Lunas:</strong> Cucian beres dicuci, wangi, rapi, dan pembayaran terverifikasi lunas.</li>
                  <li><strong>Dikembalikan Secara Bersih:</strong> Cucian bersih sudah resmi diserahkan di toko atau selesai diantar kurir ke tangan pelanggan.</li>
                  <li><strong>1 Pesanan = 1 Ulasan:</strong> Form bintang muncul di tautan nota WA (<code>?token=...</code>) dan otomatis terkunci setelah dikirim.</li>
                </ol>
                <button type="button" class="k-btn k-btn-primary k-btn-block mt-12" onclick="App.openCompletedOrderToReview()">
                  ${Icons.svg('star')}
                  <span>${pendingCount ? 'Coba Nilai Cucian yg Sudah Dikembalikan' : 'Lihat Contoh Nota Cucian Dikembalikan'}</span>
                </button>
              </div>
            </div>

            <!-- RIGHT: Daftar Ulasan Pelanggan Terbaru -->
            <div class="reveal" style="transition-delay:120ms">
              <div class="between mb-12">
                <strong style="font-family:var(--font-heading); font-size:1.1rem; color:var(--navy)">Kata Pelanggan Bee Laundry (${filtered.length})</strong>
                <div class="row" style="gap:6px">
                  ${[['semua', 'Semua'], ['5', '★ 5'], ['4', '★ 4'], ['dibalas', 'Dibalas']].map(([id, lbl]) => `
                    <button type="button" class="k-btn k-btn-xs ${filter === id ? 'k-btn-navy' : 'k-btn-outline'}" onclick="App.setReviewFilter('${id}')">${lbl}</button>
                  `).join('')}
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:14px">
                ${filtered.length ? filtered.slice(0, 8).map(r => `
                    <article class="review-card">
                      <div class="between">
                        <div class="row">
                          <span class="review-avatar" aria-hidden="true">${Icons.personAvatar()}</span>
                          <div>
                            <div class="row" style="gap:6px">
                              <strong style="font-family:var(--font-heading); color:var(--navy); line-height:1.2">${Utils.esc(r.nama)}</strong>
                              <span class="verified-badge sm">${Icons.svg('checkCircle')}<span>Terverifikasi</span></span>
                            </div>
                            <span class="muted" style="font-size:0.76rem">${Utils.esc(r.paket)}${r.kodePesanan ? ` · ${Utils.esc(r.kodePesanan)}` : ''} · ${Utils.shortDate(r.dibuatPada)}</span>
                          </div>
                        </div>
                        <div>${Icons.stars(r.rating, 16)}</div>
                      </div>

                      ${r.tags?.length ? `
                        <div class="row" style="gap:6px">
                          ${r.tags.map(t => `<span class="review-tag-pill">${Utils.esc(t)}</span>`).join('')}
                        </div>
                      ` : ''}

                      <p style="margin:0; font-size:0.9rem; color:var(--ink); line-height:1.6">"${Utils.esc(r.komentar)}"</p>

                      ${r.balasan ? `
                        <div class="review-reply-box">
                          <strong style="display:block; font-size:0.78rem; color:var(--peach-dark); margin-bottom:2px">Balasan Bee Laundry (${Utils.esc(r.balasanOleh || 'Pemilik')})</strong>
                          <span>${Utils.esc(r.balasan)}</span>
                        </div>
                      ` : ''}
                    </article>
                  `).join('') : `
                  <div class="k-card" style="text-align:center; padding:32px">
                    <p class="muted" style="margin:0">Belum ada ulasan di filter ini.</p>
                  </div>
                `}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
