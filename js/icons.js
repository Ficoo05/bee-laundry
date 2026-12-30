/* ==========================================================================
   Bee Laundry — Discord-Inspired Bold Solid Rounded Icons & Sticker Badges
   Mudah dipahami sekali lihat oleh Gen Z & Milenial (Solid silhouettes,
   plump rounded geometry, crisp negative-space cutouts, springy squircle hover)
   ========================================================================== */

const Icons = {
  /* Redesigned Circular Bee Laundry Wave & Bubbles Emblem (from User Reference) */
  brandLogo() {
    return `
      <span class="brand-emblem" aria-hidden="true">
        <img src="assets/bee-logo.svg?v=4" alt="Logo Bee Laundry">
      </span>
    `;
  },

  /* Matching Floating Circular Wave-Bubble-Bee Emblem on Hero Photo */
  flyingBee() {
    return `
      <div class="flying-bee-mascot" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="fbWave1" x1="18" y1="88" x2="66" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#D97706"/>
              <stop offset="100%" stop-color="#FFB703"/>
            </linearGradient>
            <linearGradient id="fbWave2" x1="22" y1="86" x2="66" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#FFD666"/>
            </linearGradient>
            <linearGradient id="fbWater" x1="26" y1="90" x2="98" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#0B2545"/>
              <stop offset="60%" stop-color="#14808A"/>
              <stop offset="100%" stop-color="#38B2BF"/>
            </linearGradient>
          </defs>

          <!-- Clean Crisp White Circular Badge Backing -->
          <circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#F4E3BD" stroke-width="2.5"/>

          <!-- 3-Layer Sweeping Honey-Gold Wave -->
          <path d="M31 86 C15 70, 17 38, 37 24 C48 16, 62 16, 67 23 C71 28, 67 37, 60 39 C45 42, 35 58, 31 86 Z" fill="url(#fbWave1)"/>
          <path d="M31 86 C23 68, 28 46, 44 39 C52 35, 61 37, 64 43 C66 48, 62 54, 55 55 C44 57, 36 68, 31 86 Z" fill="url(#fbWave2)"/>
          <path d="M31 86 C29 72, 35 58, 48 54 C55 52, 62 54, 63 59 C65 64, 60 68, 54 68 C45 68, 37 74, 31 86 Z" fill="#FFE699"/>

          <!-- Sleek Bottom Water Wave Ribbons & Circular Arc -->
          <path d="M31 86 C46 72, 64 71, 80 75 C88 77, 94 77, 99 76 C96 80, 89 81.5, 79 79.5 C64 76, 47 75.5, 31 86 Z" fill="#46BFC9"/>
          <path d="M31 86 C47 76, 63 77, 79 81 C86 83, 92 83, 96 82 C93 85.5, 86 86.5, 77 84 C62 80, 47 79, 31 86 Z" fill="url(#fbWater)"/>
          <path d="M31 86 C47 98, 75 97, 91 85 L85 85 C71 94, 48 95, 34 85.5 Z" fill="url(#fbWater)"/>

          <!-- Floating Clean Soap Bubbles -->
          <circle cx="76" cy="26" r="3" fill="#58C9D4"/>
          <circle cx="90" cy="31" r="4.2" fill="#14808A"/>
          <circle cx="96" cy="43" r="2.3" fill="#FFB703"/>
          <circle cx="91" cy="65" r="3.6" fill="#7DD8E0"/>
          <circle cx="80" cy="62" r="2.3" fill="#FFB703"/>

          <!-- Animated Sleek Bee Gliding Out of the Wave -->
          <g transform="translate(76, 46) rotate(-24)">
            <g class="bee-wing-l">
              <ellipse cx="-2" cy="-9" rx="5.8" ry="8.5" transform="rotate(-18 -2 -9)" fill="#E6FAFA" stroke="#14808A" stroke-width="1.5"/>
            </g>
            <g class="bee-wing-r">
              <ellipse cx="5" cy="-8" rx="4.8" ry="7.2" transform="rotate(20 5 -8)" fill="#FFFFFF" stroke="#14808A" stroke-width="1.5"/>
            </g>
            <ellipse cx="1" cy="2" rx="10.5" ry="7.4" fill="#FFB703" stroke="#0B2545" stroke-width="1.6"/>
            <path d="M-2.5 -4.8 C-3.8 0, -3.8 3.5, -2.5 8.4" stroke="#0B2545" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M3 -5.2 C1.8 0, 1.8 3.5, 3 8.8" stroke="#0B2545" stroke-width="2.6" stroke-linecap="round"/>
            <circle cx="8" cy="0.5" r="1.3" fill="#0B2545"/>
            <path d="M8.8 -3.5 Q12.2 -7.8 14.8 -7" stroke="#0B2545" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="15" cy="-7" r="1.3" fill="#E58E09"/>
          </g>
        </svg>
      </div>
    `;
  },

  /* Live Spinning Mini Washer Badge (Glossy Modern Front-Load Drum) */
  beeMascot() {
    return `
      <div class="live-washer-badge" aria-hidden="true">
        <span class="mini-drum-icon">
          <svg viewBox="0 0 40 40" fill="none">
            <rect x="4" y="3" width="32" height="34" rx="9" fill="#0B2545"/>
            <rect x="9" y="7.5" width="9" height="2.6" rx="1.3" fill="#FFB703"/>
            <circle cx="25" cy="8.8" r="1.5" fill="#5EEAD4"/>
            <circle cx="30" cy="8.8" r="1.5" fill="#FFFFFF"/>
            <circle cx="20" cy="22.5" r="9.5" fill="#14808A" stroke="#FFFFFF" stroke-width="2.4"/>
            <g class="mini-drum-spin">
              <path d="M13.5 22.5 C16 19, 18.5 19, 20 22.5 C21.5 26, 24 26, 26.5 22.5" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
              <circle cx="16.5" cy="18" r="1.7" fill="#FFE082"/>
              <circle cx="23.5" cy="26.5" r="1.5" fill="#FFFFFF"/>
            </g>
          </svg>
        </span>
        <div class="seal-text">
          <strong>Bee Laundry Solo</strong>
          <span>Mesin Aktif · Wangi &amp; Rapi</span>
        </div>
      </div>
    `;
  },

  /* Upgraded 3D Glossy Clay/Glass Icons for Services (#layanan) */
  richIcon(type) {
    const map = {
      reguler: `<img src="assets/icon-reguler-3d.jpg" alt="Ikon 3D Paket Reguler Bee Laundry">`,
      ekspres: `<img src="assets/icon-ekspres-3d.jpg" alt="Ikon 3D Paket Ekspres Bee Laundry">`,
      kloter: `<img src="assets/icon-kloter-3d.jpg" alt="Ikon 3D Antar-Jemput Kloter Bee Laundry">`
    };
    return map[type] || map.reguler;
  },

  /* Discord-Style Bold Solid Filled UI Icons (Instant Readability for Gen Z & Millennials) */
  svg(name) {
    const map = {
      arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13m-5.5-5.5L18 12l-5.5 5.5"/></svg>`,

      check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.8 9.6 17.4 19 8"/></svg>`,

      checkCircle: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm4.53 7.78a1.1 1.1 0 0 0-1.56-1.56l-4.22 4.22-1.72-1.72a1.1 1.1 0 1 0-1.56 1.56l2.5 2.5a1.1 1.1 0 0 0 1.56 0l5-5Z"/></svg>`,

      menu: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="5.5" width="18" height="2.8" rx="1.4"/><rect x="3" y="10.6" width="18" height="2.8" rx="1.4"/><rect x="3" y="15.7" width="13" height="2.8" rx="1.4"/></svg>`,

      chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,

      chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>`,

      washer: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.5 2.5A3 3 0 0 0 3.5 5.5v13a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-13a3 3 0 0 0-3-3h-11ZM8 5.25a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm3.5 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm4 0a1 1 0 1 0 0 2h1.5a1 1 0 1 0 0-2h-1.5ZM12 9.5a4.75 4.75 0 1 0 0 9.5 4.75 4.75 0 0 0 0-9.5Zm0 2.4a2.35 2.35 0 1 0 0 4.7 2.35 2.35 0 0 0 0-4.7Z"/></svg>`,

      bolt: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.6 2.3a1 1 0 0 1 1.7.9l-1.5 6.3h5.4a1.1 1.1 0 0 1 .9 1.8l-9.2 10.6a1 1 0 0 1-1.7-.9l1.6-6.5H5.4a1.1 1.1 0 0 1-.9-1.8l9.1-10.4Z"/></svg>`,

      truck: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 5.5A2.5 2.5 0 0 0 1 8v7.5A2.5 2.5 0 0 0 3.5 18h.8a3 3 0 0 0 5.4 0h4.6a3 3 0 0 0 5.4 0h.8a2.5 2.5 0 0 0 2.5-2.5v-3.2c0-.7-.3-1.4-.8-1.9l-2.5-2.6a2.5 2.5 0 0 0-1.8-.8H15V7a1.5 1.5 0 0 0-1.5-1.5h-10ZM7 18a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm10 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"/></svg>`,

      scale: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.5 3.5a1.25 1.25 0 1 0 0 2.5h2.25v2H8.4a3 3 0 0 0-2.95 2.48l-1.4 7.7A2.25 2.25 0 0 0 6.26 21h11.48a2.25 2.25 0 0 0 2.21-2.82l-1.4-7.7A3 3 0 0 0 15.6 8h-2.35V6h2.25a1.25 1.25 0 1 0 0-2.5h-7ZM12 11a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm1.6 2.6a.9.9 0 0 0-1.27-1.27L11.2 13.5a.9.9 0 1 0 1.27 1.27l1.13-1.17Z"/></svg>`,

      qris: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="13.5" width="3.5" height="3.5" rx="1"/><rect x="17.8" y="13.5" width="3.2" height="3.5" rx="1"/><rect x="13.5" y="17.8" width="7.5" height="3.2" rx="1"/></svg>`,

      whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.9-1.2A9.5 9.5 0 1 0 12 2.5Zm-3.1 6c.3-.5.7-.6 1.1-.4l1.3.9c.3.2.5.6.3 1l-.5 1c.7 1.1 1.6 2 2.7 2.7l1-.5c.4-.2.8 0 1 .3l.9 1.3c.2.4.1.8-.4 1.1-1 .7-2.6.8-4.4-.2-2-.9-3.6-2.5-4.5-4.5-1-1.8-.9-3.4-.2-4.4Z"/></svg>`,

      sparkles: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 2.5c.3-.8 1.4-.8 1.7 0l1.9 5.2 5.2 1.9c.8.3.8 1.4 0 1.7l-5.2 1.9-1.9 5.2c-.3.8-1.4.8-1.7 0l-1.9-5.2-5.2-1.9c-.8-.3-.8-1.4 0-1.7l5.2-1.9 1.9-5.2ZM18.5 14.5c.2-.5.9-.5 1.1 0l.8 2 2 .8c.5.2.5.9 0 1.1l-2 .8-.8 2c-.2.5-.9.5-1.1 0l-.8-2-2-.8c-.5-.2-.5-.9 0-1.1l2-.8.8-2Z"/></svg>`,

      users: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9.2" cy="8.2" r="3.8"/><path d="M2.5 18.8c.4-3.2 3.1-5.3 6.7-5.3s6.3 2.1 6.7 5.3c.1.7-.4 1.2-1.1 1.2H3.6c-.7 0-1.2-.5-1.1-1.2Z"/><circle cx="17.2" cy="9.2" r="2.8"/><path d="M17.2 13.8c2.3 0 4.1 1.4 4.5 3.8.1.7-.4 1.4-1.1 1.4h-3.1c-.2-1.9-1-3.6-2.3-4.8.6-.3 1.3-.4 2-.4Z"/></svg>`,

      award: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="9.2" r="6"/><path d="M7.8 15.2 6.6 21a1 1 0 0 0 1.4 1.1l4-2 4 2a1 1 0 0 0 1.4-1.1l-1.2-5.8a7.4 7.4 0 0 1-8.4 0Z"/></svg>`,

      clock: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm1.1 4.75a1.1 1.1 0 1 0-2.2 0v5.25c0 .35.17.68.45.89l3.4 2.4a1.1 1.1 0 1 0 1.27-1.8l-2.92-2.06V7Z"/></svg>`,

      download: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a1.3 1.3 0 0 1 1.3 1.3v8.1l2.4-2.4a1.3 1.3 0 1 1 1.8 1.8l-4.6 4.6a1.3 1.3 0 0 1-1.8 0l-4.6-4.6a1.3 1.3 0 0 1 1.8-1.8l2.4 2.4V4.3A1.3 1.3 0 0 1 12 3Z"/><path d="M4.5 16.5A1.3 1.3 0 0 1 5.8 17.8v.9c0 .4.3.7.7.7h11c.4 0 .7-.3.7-.7v-.9a1.3 1.3 0 1 1 2.6 0v.9a3.3 3.3 0 0 1-3.3 3.3h-11a3.3 3.3 0 0 1-3.3-3.3v-.9a1.3 1.3 0 0 1 1.3-1.3Z"/></svg>`,

      printer: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V7h-11V4.5Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 8.5A2.5 2.5 0 0 0 3 11v4.5A2.5 2.5 0 0 0 5.5 18H7v2a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20v-2h1.5a2.5 2.5 0 0 0 2.5-2.5V11a2.5 2.5 0 0 0-2.5-2.5h-13ZM8.5 14v5.5h7V14h-7Z"/></svg>`,

      search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m19.8 19.8-4.1-4.1"/></svg>`,

      plus: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4a1.5 1.5 0 0 1 1.5 1.5v5h5a1.5 1.5 0 0 1 0 3h-5v5a1.5 1.5 0 0 1-3 0v-5h-5a1.5 1.5 0 0 1 0-3h5v-5A1.5 1.5 0 0 1 12 4Z"/></svg>`,

      wallet: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 5A3.5 3.5 0 0 0 2 8.5v7A3.5 3.5 0 0 0 5.5 19h13a3.5 3.5 0 0 0 3.5-3.5v-7A3.5 3.5 0 0 0 18.5 5h-13ZM16 11a1.5 1.5 0 1 0 0 3h3v-3h-3Z"/></svg>`,

      logout: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3.5A2.5 2.5 0 0 0 3.5 6v12A2.5 2.5 0 0 0 6 20.5h4.5a1.25 1.25 0 1 0 0-2.5H6V6h4.5a1.25 1.25 0 1 0 0-2.5H6Z"/><path d="M15.1 7.6a1.25 1.25 0 0 1 1.77 0l3.7 3.7a1.25 1.25 0 0 1 0 1.77l-3.7 3.7a1.25 1.25 0 0 1-1.77-1.77l1.56-1.56H10.5a1.25 1.25 0 1 1 0-2.5h6.16L15.1 9.37a1.25 1.25 0 0 1 0-1.77Z"/></svg>`,

      lock: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.5A4.75 4.75 0 0 0 7.25 7.25V10H6.5A2.5 2.5 0 0 0 4 12.5v6.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5v-6.5a2.5 2.5 0 0 0-2.5-2.5h-.75V7.25A4.75 4.75 0 0 0 12 2.5Zm2.5 7.5V7.25a2.5 2.5 0 0 0-5 0V10h5ZM12 13.75a1.5 1.5 0 0 1 .75 2.8v1.2a.75.75 0 0 1-1.5 0v-1.2a1.5 1.5 0 0 1 .75-2.8Z"/></svg>`,

      settings: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.4 2.4a1.8 1.8 0 0 1 3.2 0l.44 1.38a1.5 1.5 0 0 0 2.08.88l1.3-.62a1.8 1.8 0 0 1 2.26 2.26l-.62 1.3a1.5 1.5 0 0 0 .88 2.08l1.38.44a1.8 1.8 0 0 1 0 3.2l-1.38.44a1.5 1.5 0 0 0-.88 2.08l.62 1.3a1.8 1.8 0 0 1-2.26 2.26l-1.3-.62a1.5 1.5 0 0 0-2.08.88l-.44 1.38a1.8 1.8 0 0 1-3.2 0l-.44-1.38a1.5 1.5 0 0 0-2.08-.88l-1.3.62a1.8 1.8 0 0 1-2.26-2.26l.62-1.3a1.5 1.5 0 0 0-.88-2.08l-1.38-.44a1.8 1.8 0 0 1 0-3.2l1.38-.44a1.5 1.5 0 0 0 .88-2.08l-.62-1.3a1.8 1.8 0 0 1 2.26-2.26l1.3.62a1.5 1.5 0 0 0 2.08-.88l.44-1.38ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z"/></svg>`,

      chart: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="11" width="4.8" height="10" rx="2.2"/><rect x="9.6" y="4" width="4.8" height="17" rx="2.2"/><rect x="16.2" y="8" width="4.8" height="13" rx="2.2"/></svg>`,

      calendar: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 2.5a1.25 1.25 0 0 1 1.25 1.25V5h6.5V3.75a1.25 1.25 0 1 1 2.5 0V5h.75A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5h.75V3.75A1.25 1.25 0 0 1 7.5 2.5ZM5.5 10.5v8h13v-8h-13Z"/></svg>`,

      edit: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.8 3.2a2.4 2.4 0 0 1 3.4 3.4l-9.9 9.9-4.5 1.1 1.1-4.5 9.9-9.9ZM4 20a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Z"/></svg>`,

      mapPin: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.5a7.25 7.25 0 0 0-7.25 7.25c0 5.1 6.1 10.9 6.65 11.4a.9.9 0 0 0 1.2 0c.55-.5 6.65-6.3 6.65-11.4A7.25 7.25 0 0 0 12 2.5Zm0 4.5a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5Z"/></svg>`,

      star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.1 2.7c.35-.73 1.45-.73 1.8 0l2.45 5.05 5.55.8c.8.12 1.12 1.1.54 1.66l-4.02 3.9.95 5.52c.14.8-.7 1.4-1.42 1.03L12 18.04l-4.95 2.62c-.72.37-1.56-.23-1.42-1.03l.95-5.52-4.02-3.9c-.58-.56-.26-1.54.54-1.66l5.55-.8L11.1 2.7Z"/></svg>`,

      message: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M4.5 4A2.5 2.5 0 0 0 2 6.5v9A2.5 2.5 0 0 0 4.5 18H7v3a.75.75 0 0 0 1.25.56L12.1 18h7.4a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 19.5 4h-15Zm3 5.5a1 1 0 0 1 1-1h7a1 1 0 1 1 0 2h-7a1 1 0 0 1-1-1Zm1 3a1 1 0 1 0 0 2h4.5a1 1 0 1 0 0-2H8.5Z"/></svg>`
    };
    return map[name] || map.washer;
  },

  stars(rating = 5, size = 16) {
    const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return `<span class="star-row" aria-label="${r} dari 5 bintang">${Array.from({ length: 5 }, (_, i) => `<span class="star-ic ${i < r ? 'on' : ''}" style="width:${size}px; height:${size}px">${this.svg('star')}</span>`).join('')}</span>`;
  },

  /* Default Person Silhouette Avatar (WhatsApp / Instagram style) */
  personAvatar() {
    return `
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="20" fill="#CFD8E3"/>
        <circle cx="20" cy="15.2" r="6.8" fill="#FFFFFF"/>
        <path d="M6.8 39.2C8.3 31.3 13.4 26.2 20 26.2C26.6 26.2 31.7 31.3 33.2 39.2" fill="#FFFFFF"/>
      </svg>
    `;
  }
};
