import type { DesignEdition } from '../src/types/studio.js';

function wrapPreviewDocument(title: string, styles: string, body: string, script: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    max-width: 100%;
    overflow-x: hidden;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  img { max-width: 100%; height: auto; }
  button, a { font: inherit; cursor: pointer; background: none; border: none; color: inherit; text-decoration: none; }
  ${styles}
</style>
</head>
<body>
${body}
<script>
${script}
</script>
</body>
</html>`;
}

export const INITIAL_DESIGNS: DesignEdition[] = [
  {
    id: 'ed-01',
    slug: 'monolith-personal-bio',
    editionNumber: '01',
    name: 'Monolith Personal Bio',
    category: 'Personal Link-in-Bio',
    price: 950,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Minimalist monochrome Link-in-Bio edition designed for personal identity, curated links, and direct contact.',
    fullDescription:
      'Monolith Personal Bio replaces generic link trees with an architectural, high-contrast personal page. Structured around balanced editorial whitespace, a refined identity header, categorized link rows, and an instant bio/contact switch.',
    deliverables: [
      'Complete production codebase tailored for mobile & desktop link traffic',
      'Custom bio header, curated link rows, and social icon bar',
      'One-tap handle copy & direct contact drawer',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Single-column centered editorial profile architecture tuned for sub-second mobile load from Instagram, TikTok, and X bio referrals.',
    previewImage: '/src/assets/images/edition_atelier_arch_1795877623894.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'Julian Vance — Personal Link-in-Bio',
      `
      body { background: #ffffff; color: #111115; }
      .page { max-width: 460px; margin: 0 auto; padding: 40px 20px 52px; }
      .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; font-size: 12px; color: #71717d; }
      .copy-btn { border: 1px solid #e4e4e7; padding: 5px 10px; border-radius: 8px; font-size: 11px; color: #111115; }
      .copy-btn:hover { background: #f4f4f6; }
      .avatar { width: 68px; height: 68px; border-radius: 999px; background: #111115; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 20px; letter-spacing: -0.02em; margin-bottom: 16px; }
      h1 { font-size: 26px; font-weight: 600; letter-spacing: -0.03em; margin-bottom: 6px; }
      .role { font-size: 13px; color: #52525e; margin-bottom: 14px; }
      .bio { font-size: 14px; color: #3f3f46; margin-bottom: 26px; }
      .tabs { display: flex; gap: 8px; margin-bottom: 18px; border-bottom: 1px solid #e4e4e7; padding-bottom: 10px; }
      .tab { font-size: 13px; color: #71717d; padding: 4px 10px; border-radius: 8px; }
      .tab.active { background: #111115; color: #fff; }
      .links { display: flex; flex-direction: column; gap: 10px; }
      .link-row { display: flex; justify-content: space-between; align-items: center; padding: 15px 16px; border: 1px solid #e4e4e7; border-radius: 12px; background: #fafafa; transition: border-color 150ms ease, background 150ms ease; text-align: left; }
      .link-row:hover { border-color: #111115; background: #fff; }
      .link-title { font-size: 14px; font-weight: 600; color: #111115; }
      .link-sub { font-size: 12px; color: #71717d; margin-top: 2px; }
      .arrow { font-size: 14px; color: #52525e; }
      .note { margin-top: 14px; font-size: 12px; color: #52525e; min-height: 18px; }
      `,
      `
      <main class="page">
        <div class="top">
          <span>@julianvance</span>
          <button type="button" class="copy-btn" id="copy-handle">Copy Profile Link</button>
        </div>
        <div class="avatar">JV</div>
        <h1>Julian Vance</h1>
        <p class="role">Creative Director · Zurich &amp; Paris</p>
        <p class="bio">Visual direction, private editorial essays, and direct booking links in one quiet place.</p>
        <div class="tabs">
          <button type="button" class="tab active" data-panel="links">Curated Links</button>
          <button type="button" class="tab" data-panel="about">Profile Note</button>
        </div>
        <section id="panel-links" class="links">
          <button type="button" class="link-row" data-msg="Opened: 2026 Visual Archive">
            <div><div class="link-title">Selected Archive</div><div class="link-sub">Curated editorial work</div></div>
            <span class="arrow">↗</span>
          </button>
          <button type="button" class="link-row" data-msg="Opened: Private Newsletter">
            <div><div class="link-title">Weekly Studio Notes</div><div class="link-sub">Read the latest issue</div></div>
            <span class="arrow">↗</span>
          </button>
          <button type="button" class="link-row" data-msg="Opened: Direct Booking Calendar">
            <div><div class="link-title">Book a 1:1 Consultation</div><div class="link-sub">Available next month</div></div>
            <span class="arrow">↗</span>
          </button>
        </section>
        <section id="panel-about" style="display:none; padding: 16px; border: 1px solid #e4e4e7; border-radius: 12px; font-size: 13px; color: #3f3f46;">
          Working independently across art direction and print curation since 2019. Use the links tab to reach active projects or private booking.
        </section>
        <p class="note" id="status-note"></p>
      </main>
      `,
      `
      const status = document.getElementById('status-note');
      document.getElementById('copy-handle').addEventListener('click', () => {
        status.textContent = 'Profile URL copied: uniqo.bio/julianvance';
      });
      document.querySelectorAll('[data-msg]').forEach(el => {
        el.addEventListener('click', () => { status.textContent = el.getAttribute('data-msg'); });
      });
      const panels = { links: document.getElementById('panel-links'), about: document.getElementById('panel-about') };
      document.querySelectorAll('[data-panel]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-panel]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.getAttribute('data-panel');
          Object.entries(panels).forEach(([k, el]) => { el.style.display = k === key ? (k === 'links' ? 'flex' : 'block') : 'none'; });
        });
      });
      `
    ),
  },
  {
    id: 'ed-02',
    slug: 'atelier-creator-hub',
    editionNumber: '02',
    name: 'Atelier Creator Hub',
    category: 'Creator & Influencer Profile',
    price: 1250,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Editorial Link-in-Bio hub built for creators, public figures, and talent to unify channels and brand inquiries.',
    fullDescription:
      'Atelier Creator Hub elevates a creator bio link into a calm editorial identity page. Includes a featured spotlight card, categorized social & media links, and a dedicated brand collaboration drawer without bloated templates.',
    deliverables: [
      'Responsive Creator Link-in-Bio layout with featured spotlight block',
      'Dedicated Brand Collaborations & Press Kit link drawer',
      'Interactive category switcher for Media, Socials, and Bookings',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Designed around mobile-first thumb reachability with clean monochrome borders and instant tab switching.',
    previewImage: '/src/assets/images/edition_flora_commerce_1795877624501.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'Sora Lin — Creator Link Hub',
      `
      body { background: #f8f8fa; color: #111115; }
      .wrap { max-width: 500px; margin: 0 auto; padding: 36px 18px 48px; }
      .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 18px; padding: 24px; }
      .kicker { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #71717d; margin-bottom: 10px; }
      h1 { font-size: 28px; font-weight: 600; letter-spacing: -0.03em; margin-bottom: 6px; }
      .bio { font-size: 14px; color: #52525e; margin-bottom: 20px; }
      .spotlight { background: #111115; color: #fff; border-radius: 14px; padding: 18px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
      .spotlight small { display: block; font-size: 11px; color: #a1a1aa; margin-bottom: 3px; }
      .spotlight strong { font-size: 15px; font-weight: 600; }
      .btn-light { background: #fff; color: #111115; padding: 7px 12px; border-radius: 9px; font-size: 12px; font-weight: 600; white-space: nowrap; }
      .list { display: flex; flex-direction: column; gap: 9px; }
      .item { display: flex; justify-content: space-between; align-items: center; padding: 13px 15px; border: 1px solid #e4e4e7; border-radius: 12px; background: #fff; font-size: 14px; font-weight: 500; text-align: left; }
      .item:hover { border-color: #111115; }
      .item span { font-size: 12px; color: #71717d; font-weight: 400; }
      .feedback { margin-top: 14px; font-size: 12px; color: #3f3f46; min-height: 18px; }
      `,
      `
      <main class="wrap">
        <div class="card">
          <p class="kicker">Creator Profile · @soralin</p>
          <h1>Sora Lin</h1>
          <p class="bio">Documentary filmmaker &amp; visual storyteller. Watch recent films, listen to talks, or request brand collaborations.</p>
          <div class="spotlight">
            <div>
              <small>Featured Release</small>
              <strong>Kyoto Light — Short Film</strong>
            </div>
            <button type="button" class="btn-light" data-action="Playing featured preview: Kyoto Light">Watch</button>
          </div>
          <div class="list">
            <button type="button" class="item" data-action="Opening YouTube Channel (@soralin)">YouTube Channel <span>420K</span></button>
            <button type="button" class="item" data-action="Opening Instagram (@soralin.studio)">Instagram <span>@soralin.studio</span></button>
            <button type="button" class="item" data-action="Opening Podcast &amp; Talks">Podcast Appearances <span>2026</span></button>
            <button type="button" class="item" data-action="Opening Brand &amp; Press Inquiries">Brand &amp; Press Kit <span>PDF</span></button>
          </div>
          <p class="feedback" id="creator-feedback"></p>
        </div>
      </main>
      `,
      `
      const fb = document.getElementById('creator-feedback');
      document.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', () => { fb.textContent = btn.getAttribute('data-action'); });
      });
      `
    ),
  },
  {
    id: 'ed-03',
    slug: 'meridian-executive-card',
    editionNumber: '03',
    name: 'Meridian Digital Card',
    category: 'Professional Digital Profile',
    price: 1100,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Precision digital profile page crafted for consultants, founders, and executives replacing paper cards.',
    fullDescription:
      'Meridian Digital Card presents executive credentials, direct contact channels, and key external links in an understated Swiss-grid profile layout. Built to convert link clicks into meetings with zero visual noise.',
    deliverables: [
      'Executive profile layout with Bio, Credentials, and Direct Links views',
      'One-tap direct messaging & calendar link actions',
      'Crisp neutral gray & obsidian typographic system',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Balanced two-tab digital profile structure prioritizing fast contact discovery and high-legibility credentials.',
    previewImage: '/src/assets/images/edition_forma_audio_1795877624492.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'Nadia K. — Professional Digital Profile',
      `
      body { background: #ffffff; color: #111115; }
      .wrap { max-width: 540px; margin: 0 auto; padding: 36px 20px; }
      .head { border-bottom: 1px solid #e4e4e7; padding-bottom: 20px; margin-bottom: 20px; }
      .meta { font-size: 12px; font-family: ui-monospace, monospace; color: #71717d; margin-bottom: 8px; }
      h1 { font-size: 26px; font-weight: 600; letter-spacing: -0.025em; margin-bottom: 6px; }
      .title { font-size: 14px; color: #52525e; }
      .switch { display: flex; gap: 8px; margin-bottom: 18px; }
      .pill { padding: 7px 14px; border: 1px solid #d4d4d8; border-radius: 10px; font-size: 12px; font-weight: 500; color: #52525e; }
      .pill.active { background: #111115; color: #fff; border-color: #111115; }
      .row { display: flex; justify-content: space-between; align-items: center; padding: 14px 0; border-bottom: 1px solid #f4f4f5; font-size: 14px; width: 100%; text-align: left; }
      .row:hover strong { text-decoration: underline; }
      .val { font-size: 12px; color: #71717d; }
      `,
      `
      <main class="wrap">
        <header class="head">
          <div class="meta">DIGITAL PROFILE · GENEVA</div>
          <h1>Nadia Karimi</h1>
          <p class="title">Principal Advisor — Design Strategy &amp; Brand Systems</p>
        </header>
        <div class="switch">
          <button type="button" class="pill active" data-view="links">Direct Links</button>
          <button type="button" class="pill" data-view="bio">Credentials</button>
        </div>
        <section id="v-links">
          <button type="button" class="row" data-ping="Opening LinkedIn Profile"><strong>LinkedIn Profile</strong><span class="val">Connect ↗</span></button>
          <button type="button" class="row" data-ping="Opening WhatsApp Direct"><strong>WhatsApp Direct</strong><span class="val">Message ↗</span></button>
          <button type="button" class="row" data-ping="Opening Advisory Calendar"><strong>Schedule Intro Call</strong><span class="val">20 min ↗</span></button>
          <button type="button" class="row" data-ping="Opening Selected Case Notes"><strong>Advisory Dossier</strong><span class="val">Read ↗</span></button>
        </section>
        <section id="v-bio" style="display:none; font-size:14px; color:#3f3f46; line-height:1.65;">
          11 years advising independent studios and consumer founders across Europe and MENA on positioning, naming, and digital presence.
        </section>
        <p id="ping-out" style="margin-top:16px; font-size:12px; color:#52525e;"></p>
      </main>
      `,
      `
      const out = document.getElementById('ping-out');
      document.querySelectorAll('[data-ping]').forEach(r => r.addEventListener('click', () => { out.textContent = r.getAttribute('data-ping'); }));
      const views = { links: document.getElementById('v-links'), bio: document.getElementById('v-bio') };
      document.querySelectorAll('[data-view]').forEach(b => {
        b.addEventListener('click', () => {
          document.querySelectorAll('[data-view]').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          const k = b.getAttribute('data-view');
          Object.entries(views).forEach(([key, el]) => { el.style.display = key === k ? 'block' : 'none'; });
        });
      });
      `
    ),
  },
  {
    id: 'ed-04',
    slug: 'maison-studio-links',
    editionNumber: '04',
    name: 'Maison Business Links',
    category: 'Business Link Page',
    price: 1350,
    currency: 'USD',
    status: 'Sold',
    featured: false,
    shortDescription:
      'Refined Business Link Page unifying bookings, locations, social channels, and flagship destinations.',
    fullDescription:
      'Maison Business Links gives hospitality venues, design practices, and independent businesses a unified link destination for social traffic. This One-of-One edition has already been acquired by a private client and remains archived as a visual study.',
    deliverables: [
      'Business Link Page with booking CTA, hours/locations, and social directory',
      'Clean neutral gray & alabaster typography',
      'One-of-One license — permanently retired',
    ],
    architectureNotes:
      'Structured around clear priority routing for bookings, studio address, and social channels.',
    previewImage: '/src/assets/images/edition_musee_archive_1795877624287.jpg',
    demoVideoUrl: null,
    soldAt: '2026-10-14T11:20:00.000Z',
    previewHtml: wrapPreviewDocument(
      'Maison Sol — Business Link Page',
      `
      body { background: #f6f6f7; color: #18181b; }
      .wrap { max-width: 480px; margin: 0 auto; padding: 36px 18px; }
      .box { background: #fff; border: 1px solid #e4e4e7; border-radius: 16px; padding: 24px; }
      .kicker { font-size: 11px; color: #71717d; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
      h1 { font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 6px; }
      .sub { font-size: 13px; color: #52525e; margin-bottom: 20px; }
      .btn { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 13px 15px; border: 1px solid #e4e4e7; border-radius: 11px; margin-bottom: 9px; font-size: 13px; font-weight: 500; text-align: left; }
      .btn.primary { background: #111115; color: #fff; border-color: #111115; }
      `,
      `
      <main class="wrap">
        <div class="box">
          <p class="kicker">Business Link Directory</p>
          <h1>Maison Sol</h1>
          <p class="sub">Appointments, studio directions, and official channels.</p>
          <button type="button" class="btn primary" data-info="Opening Appointment Booking"><span>Book a Private Visit</span><span>↗</span></button>
          <button type="button" class="btn" data-info="Opening Flagship Location Map"><span>Casablanca Flagship Location</span><span>↗</span></button>
          <button type="button" class="btn" data-info="Opening Official Instagram"><span>Instagram (@maisonsol)</span><span>↗</span></button>
          <button type="button" class="btn" data-info="Opening WhatsApp Concierge"><span>WhatsApp Concierge</span><span>↗</span></button>
          <p id="biz-info" style="margin-top:12px; font-size:12px; color:#52525e;"></p>
        </div>
      </main>
      `,
      `
      const el = document.getElementById('biz-info');
      document.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => { el.textContent = b.getAttribute('data-info'); }));
      `
    ),
  },
];
