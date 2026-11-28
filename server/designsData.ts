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
  button { font: inherit; cursor: pointer; background: none; border: none; }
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
    slug: 'aeterna-architecture',
    editionNumber: '01',
    name: 'Aeterna Architecture',
    category: 'Architecture & Spatial',
    price: 3800,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Monograph-inspired digital flagship built for architectural practices and spatial studios.',
    fullDescription:
      'Aeterna Architecture is an editorial One-of-One web edition structured around disciplined Swiss grid proportions, generous alabaster whitespace, and crisp lavender-slate typographic rules. Designed to let built structures and spatial drawings hold complete authority without visual clutter.',
    deliverables: [
      'Complete production codebase (TypeScript + responsive layout)',
      'Interactive Practice, Selected Works, and Monograph Index views',
      'Custom typographic scale and spatial grid tokens',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Built around a 12-column editorial baseline with high-contrast monochrome framing and focused interactive project index.',
    previewImage: '/src/assets/images/edition_atelier_arch_1795877623894.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'Studio Aeterna — Architecture & Spatial',
      `
      body { background: #fafafa; color: #121215; }
      .bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 18px; padding: 16px 28px; border-bottom: 1px solid #e4e4e7; background: #fff; position: sticky; top: 0; z-index: 10; }
      .brand { font-weight: 700; letter-spacing: -0.03em; font-size: 16px; white-space: nowrap; }
      .nav { display: flex; flex-wrap: wrap; gap: 16px; font-size: 13px; color: #52525b; }
      .nav button { padding: 4px 0; white-space: nowrap; }
      .nav button.active { color: #5b21b6; font-weight: 600; text-decoration: underline; text-underline-offset: 6px; }
      .wrap { max-width: 960px; margin: 0 auto; padding: 44px 28px; }
      .kicker { font-size: 12px; color: #6d28d9; letter-spacing: 0.04em; margin-bottom: 12px; }
      h1 { font-size: clamp(28px, 5vw, 56px); font-weight: 600; letter-spacing: -0.04em; line-height: 1.06; margin-bottom: 18px; overflow-wrap: break-word; }
      .lead { font-size: 15px; color: #52525b; max-width: 56ch; margin-bottom: 32px; }
      .hero-slab { background: linear-gradient(135deg, #f3f0ff 0%, #e4e4e7 100%); min-height: 200px; border: 1px solid #d4d4d8; display: flex; align-items: flex-end; padding: 20px; margin-bottom: 32px; }
      .hero-slab span { font-size: 13px; color: #27272a; background: rgba(255,255,255,0.88); padding: 6px 12px; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 16px; }
      .card { background: #fff; border: 1px solid #e4e4e7; padding: 20px; transition: border-color 180ms ease; text-align: left; }
      .card:hover { border-color: #7c3aed; }
      .card-num { font-size: 12px; color: #71717a; margin-bottom: 8px; }
      .card-title { font-size: 18px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 8px; }
      .card-meta { font-size: 13px; color: #52525b; }
      .detail-box { margin-top: 24px; background: #fff; border: 1px solid #ddd6fe; padding: 20px; display: none; font-size: 14px; }
      .detail-box.open { display: block; }
      @media (max-width: 560px) {
        .bar { padding: 14px 16px; }
        .wrap { padding: 26px 16px; }
        .hero-slab { min-height: 150px; padding: 14px; margin-bottom: 24px; }
      }
      `,
      `
      <header class="bar">
        <div class="brand">STUDIO AETERNA</div>
        <nav class="nav">
          <button type="button" class="active" data-tab="practice">Practice</button>
          <button type="button" data-tab="works">Works</button>
          <button type="button" data-tab="approach">Approach</button>
        </nav>
      </header>
      <main class="wrap">
        <div id="view-practice" class="view">
          <p class="kicker">Architecture & Spatial Monograph</p>
          <h1>Civic restraint carved in concrete, timber, and daylight.</h1>
          <p class="lead">Independent architectural practice designing libraries, coastal pavilions, and cultural halls with enduring material clarity.</p>
          <div class="hero-slab"><span>Featured Pavilion — Nordic Timber &amp; Limestone Study</span></div>
          <div class="grid">
            <button type="button" class="card" data-project="Nordic Library — 4,200 sqm public reading hall framed in pale ash and cast concrete.">
              <div class="card-num">01 · Cultural</div>
              <div class="card-title">Nordic Library</div>
              <div class="card-meta">Oslo · Completed</div>
            </button>
            <button type="button" class="card" data-project="City Hall Annex — Translucent glass courtyard connecting civic archive wings.">
              <div class="card-num">02 · Civic</div>
              <div class="card-title">City Hall Annex</div>
              <div class="card-meta">Zurich · In Construction</div>
            </button>
            <button type="button" class="card" data-project="Seaside Villa — Cantilevered stone residence tuned to coastal wind and horizon light.">
              <div class="card-num">03 · Residential</div>
              <div class="card-title">Seaside Villa</div>
              <div class="card-meta">Gotland · Completed</div>
            </button>
          </div>
          <div id="project-detail" class="detail-box"></div>
        </div>
        <div id="view-works" class="view" style="display:none">
          <p class="kicker">Selected Index</p>
          <h1>Built &amp; Unbuilt Works</h1>
          <p class="lead">Select any project dossier from the Practice overview to inspect spatial program notes and site context.</p>
        </div>
        <div id="view-approach" class="view" style="display:none">
          <p class="kicker">Methodology</p>
          <h1>Proportion Before Ornament</h1>
          <p class="lead">Every structure begins with section studies on daylight depth, structural span honesty, and acoustic calm.</p>
        </div>
      </main>
      `,
      `
      const buttons = document.querySelectorAll('[data-tab]');
      const views = {
        practice: document.getElementById('view-practice'),
        works: document.getElementById('view-works'),
        approach: document.getElementById('view-approach'),
      };
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          buttons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.getAttribute('data-tab');
          Object.entries(views).forEach(([k, el]) => { el.style.display = k === key ? 'block' : 'none'; });
        });
      });
      const detail = document.getElementById('project-detail');
      document.querySelectorAll('[data-project]').forEach(card => {
        card.addEventListener('click', () => {
          detail.textContent = card.getAttribute('data-project');
          detail.classList.add('open');
        });
      });
      `
    ),
  },
  {
    id: 'ed-02',
    slug: 'botanica-atelier',
    editionNumber: '02',
    name: 'Botanica Atelier',
    category: 'Editorial Commerce',
    price: 4200,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Alabaster and deep plum digital storefront crafted for tactile goods, ceramics, and botanical objects.',
    fullDescription:
      'Botanica Atelier pairs tranquil editorial product presentation with an unobtrusive interactive shopping bag. Built for independent makers and luxury object houses that demand quiet sophistication instead of noisy promotional banners.',
    deliverables: [
      'Complete storefront interface with interactive bag drawer',
      'Collection filtering and object detail layout',
      'Refined alabaster and plum palette system',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Structured around calm 3-column object galleries, subtle hairline dividers, and instant client-side bag state.',
    previewImage: '/src/assets/images/edition_flora_commerce_1795877624501.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'Aetherial Botanica — Alabaster Collection',
      `
      body { background: #fdfcfe; color: #1c1921; }
      .header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 14px; padding: 16px 28px; border-bottom: 1px solid #ede9fe; background: #fff; position: sticky; top: 0; z-index: 10; }
      .logo { font-size: 14px; letter-spacing: 0.1em; font-weight: 600; color: #3b0764; }
      .bag-btn { font-size: 13px; color: #5b21b6; border: 1px solid #ddd6fe; padding: 6px 12px; white-space: nowrap; }
      .container { max-width: 920px; margin: 0 auto; padding: 36px 28px; }
      .banner { background: linear-gradient(120deg, #f5f3ff 0%, #faf5ff 55%, #f4f4f5 100%); padding: 30px; border: 1px solid #e9d5ff; margin-bottom: 30px; }
      .banner h1 { font-size: clamp(24px, 4vw, 42px); font-weight: 500; letter-spacing: -0.02em; color: #2e1065; margin-bottom: 8px; }
      .banner p { font-size: 14px; color: #52525b; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 16px; }
      .item { background: #fff; border: 1px solid #ece9f2; padding: 18px; display: flex; flex-direction: column; justify-content: space-between; }
      .swatch { height: 110px; background: linear-gradient(160deg, #f3f0ff, #e4e4e7); margin-bottom: 14px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #5b21b6; }
      .item h2 { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
      .price { font-size: 13px; color: #6b7280; margin-bottom: 14px; }
      .add { width: 100%; background: #4c1d95; color: #fff; padding: 10px 14px; font-size: 13px; }
      .add:hover { background: #5b21b6; }
      .bag-panel { margin-top: 24px; padding: 18px; background: #f9f7ff; border: 1px solid #ddd6fe; display: none; }
      .bag-panel.open { display: block; }
      @media (max-width: 560px) {
        .header { padding: 14px 16px; }
        .container { padding: 24px 16px; }
        .banner { padding: 20px; margin-bottom: 22px; }
      }
      `,
      `
      <header class="header">
        <div class="logo">AETHERIAL BOTANICA</div>
        <button type="button" class="bag-btn" id="bag-toggle">Bag (<span id="bag-count">0</span>)</button>
      </header>
      <main class="container">
        <section class="banner">
          <h1>The Alabaster Collection</h1>
          <p>Hand-finished porcelain vessels and botanical wax editions for quiet interiors.</p>
        </section>
        <section class="grid">
          <article class="item">
            <div>
              <div class="swatch">Porcelain Vessel</div>
              <h2>Aura Porcelain Vase</h2>
              <p class="price">$340</p>
            </div>
            <button type="button" class="add" data-item="Aura Porcelain Vase ($340)">Add to Bag</button>
          </article>
          <article class="item">
            <div>
              <div class="swatch">Botanical Wax</div>
              <h2>Alabaster Gilded Candle</h2>
              <p class="price">$110</p>
            </div>
            <button type="button" class="add" data-item="Alabaster Gilded Candle ($110)">Add to Bag</button>
          </article>
          <article class="item">
            <div>
              <div class="swatch">Carved Stone</div>
              <h2>Sylvan Flora Sculpture</h2>
              <p class="price">$260</p>
            </div>
            <button type="button" class="add" data-item="Sylvan Flora Sculpture ($260)">Add to Bag</button>
          </article>
        </section>
        <section class="bag-panel" id="bag-panel">
          <strong>Selected Objects</strong>
          <ul id="bag-list" style="margin-top:8px; padding-left:18px; font-size:13px; color:#3f3f46;"></ul>
        </section>
      </main>
      `,
      `
      const items = [];
      const countEl = document.getElementById('bag-count');
      const listEl = document.getElementById('bag-list');
      const panelEl = document.getElementById('bag-panel');
      document.getElementById('bag-toggle').addEventListener('click', () => {
        panelEl.classList.toggle('open');
      });
      document.querySelectorAll('.add').forEach(btn => {
        btn.addEventListener('click', () => {
          items.push(btn.getAttribute('data-item'));
          countEl.textContent = String(items.length);
          listEl.innerHTML = items.map(i => '<li>' + i + '</li>').join('');
          panelEl.classList.add('open');
        });
      });
      `
    ),
  },
  {
    id: 'ed-03',
    slug: 'audioprecision-m60',
    editionNumber: '03',
    name: 'AudioPrecision M60',
    category: 'Hardware & Product',
    price: 4600,
    currency: 'USD',
    status: 'Available',
    featured: true,
    shortDescription:
      'Swiss-grid hardware showcase engineered for acoustic instruments and precision studio devices.',
    fullDescription:
      'AudioPrecision M60 translates industrial engineering rigor into a crisp digital product launch system. Features interactive specification tabs, acoustic mode selectors, and high-legibility technical typography without visual bloat.',
    deliverables: [
      'Product launch hero + interactive specification switcher',
      'Hardware comparison grid with tabular numerals',
      'Modular technical datasheet components',
      'Exclusive One-of-One ownership transfer — permanently retired upon sale',
    ],
    architectureNotes:
      'Engineered for rapid product comprehension with zero decorative clutter and clean tabular specification toggles.',
    previewImage: '/src/assets/images/edition_forma_audio_1795877624492.jpg',
    demoVideoUrl: null,
    soldAt: null,
    previewHtml: wrapPreviewDocument(
      'AudioPrecision M60 — Acoustic Hardware',
      `
      body { background: #ffffff; color: #0f172a; }
      .nav { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 14px; padding: 16px 28px; border-bottom: 1px solid #e2e8f0; background: #fff; position: sticky; top: 0; z-index: 10; }
      .mark { font-weight: 700; font-size: 14px; letter-spacing: 0.06em; }
      .tabs { display: flex; flex-wrap: wrap; gap: 8px; }
      .tab { padding: 6px 12px; font-size: 12px; border: 1px solid #cbd5e1; color: #475569; white-space: nowrap; }
      .tab.active { background: #5b21b6; color: #fff; border-color: #5b21b6; }
      .wrap { max-width: 920px; margin: 0 auto; padding: 36px 28px; }
      h1 { font-size: clamp(26px, 4vw, 46px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 12px; }
      .sub { font-size: 15px; color: #475569; max-width: 56ch; margin-bottom: 26px; }
      .spec-panel { border: 1px solid #e2e8f0; background: #f8fafc; padding: 20px; }
      .spec-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding: 12px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
      .spec-row:last-child { border-bottom: none; }
      .val { font-family: ui-monospace, monospace; font-weight: 600; color: #4c1d95; }
      @media (max-width: 560px) {
        .nav { padding: 14px 16px; }
        .wrap { padding: 24px 16px; }
        .spec-panel { padding: 16px; }
      }
      `,
      `
      <header class="nav">
        <div class="mark">AUDIOPRECISION</div>
        <div class="tabs">
          <button type="button" class="tab active" data-model="m60">M60 Analyzer</button>
          <button type="button" class="tab" data-model="c12">C12 Preamp</button>
        </div>
      </header>
      <main class="wrap">
        <h1 id="hw-title">Acuity M60 Reference Analyzer</h1>
        <p class="sub" id="hw-sub">Dual-channel acoustic measurement instrument calibrated for mastering rooms and transducer laboratories.</p>
        <section class="spec-panel" id="spec-panel">
          <div class="spec-row"><span>Dynamic Range</span><span class="val">132 dB (A-weighted)</span></div>
          <div class="spec-row"><span>Sample Rate</span><span class="val">384 kHz / 32-bit</span></div>
          <div class="spec-row"><span>Chassis Material</span><span class="val">Anodized 6061 Aluminum</span></div>
        </section>
      </main>
      `,
      `
      const data = {
        m60: {
          title: 'Acuity M60 Reference Analyzer',
          sub: 'Dual-channel acoustic measurement instrument calibrated for mastering rooms and transducer laboratories.',
          rows: [['Dynamic Range','132 dB (A-weighted)'],['Sample Rate','384 kHz / 32-bit'],['Chassis Material','Anodized 6061 Aluminum']]
        },
        c12: {
          title: 'C12 Transparent Mic Preamp',
          sub: 'Ultra-low-noise discrete solid-state preamplifier with stepped 1 dB precision gain control.',
          rows: [['Equivalent Input Noise','-129.5 dBu'],['Gain Range','+6 dB to +72 dB'],['Harmonic Distortion','< 0.0004% THD+N']]
        }
      };
      document.querySelectorAll('[data-model]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-model]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const d = data[btn.getAttribute('data-model')];
          document.getElementById('hw-title').textContent = d.title;
          document.getElementById('hw-sub').textContent = d.sub;
          document.getElementById('spec-panel').innerHTML = d.rows.map(([k,v]) =>
            '<div class="spec-row"><span>' + k + '</span><span class="val">' + v + '</span></div>'
          ).join('');
        });
      });
      `
    ),
  },
  {
    id: 'ed-04',
    slug: 'thorne-exhibition',
    editionNumber: '04',
    name: 'Thorne Exhibition',
    category: 'Gallery & Archive',
    price: 3500,
    currency: 'USD',
    status: 'Sold',
    featured: false,
    shortDescription:
      'Museum-grade exhibition archive and viewing room designed for contemporary galleries.',
    fullDescription:
      'Thorne Exhibition presents sculptural and fine-art collections inside a tranquil digital viewing room. This edition has already been acquired by a private client under our One-of-One exclusivity policy and remains archived here as a reference study.',
    deliverables: [
      'Exhibition viewing room & catalog archive structure',
      'Plate inspection drawer and curatorial essay layout',
      'Balanced limestone white and deep ink palette',
      'One-of-One license — permanently retired',
    ],
    architectureNotes:
      'Built around museum catalog proportions with uninterrupted plate framing and serene typographic cadence.',
    previewImage: '/src/assets/images/edition_musee_archive_1795877624287.jpg',
    demoVideoUrl: null,
    soldAt: '2026-10-14T11:20:00.000Z',
    previewHtml: wrapPreviewDocument(
      'Elias Thorne — Sculpting Form Archive',
      `
      body { background: #f8f7f5; color: #18181b; }
      .top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 14px; padding: 16px 28px; border-bottom: 1px solid #e5e5e5; background: #fff; font-size: 13px; position: sticky; top: 0; z-index: 10; }
      .wrap { max-width: 900px; margin: 0 auto; padding: 40px 28px; }
      h1 { font-size: clamp(26px, 4vw, 44px); font-weight: 500; letter-spacing: -0.02em; line-height: 1.1; margin-bottom: 10px; }
      .sub { font-size: 14px; color: #52525b; margin-bottom: 28px; }
      .plates { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 16px; }
      .plate { background: #fff; border: 1px solid #e4e4e7; padding: 16px; text-align: left; }
      .frame { height: 130px; background: #e4e4e7; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #52525b; }
      .note { margin-top: 22px; padding: 18px; background: #fff; border: 1px solid #d4d4d8; font-size: 14px; color: #3f3f46; }
      @media (max-width: 560px) {
        .top { padding: 14px 16px; }
        .wrap { padding: 24px 16px; }
      }
      `,
      `
      <header class="top">
        <strong>THORNE ARCHIVE</strong>
        <span>Sculpting Form · Retrospective</span>
      </header>
      <main class="wrap">
        <h1>Studies in Basalt &amp; Void</h1>
        <p class="sub">Select a catalog plate below to inspect curatorial exhibition notes.</p>
        <section class="plates">
          <button type="button" class="plate" data-note="Plate I: Carved Norwegian basalt monolith studying shadow transitions across midday light.">
            <div class="frame">Plate I · Monolith</div>
            <strong>Form No. I</strong>
          </button>
          <button type="button" class="plate" data-note="Plate II: Intersecting limestone planes balancing cantilevered mass over a narrow plinth.">
            <div class="frame">Plate II · Plane</div>
            <strong>Form No. II</strong>
          </button>
          <button type="button" class="plate" data-note="Plate III: Hollowed granite vessel exploring acoustic resonance inside gallery rooms.">
            <div class="frame">Plate III · Resonance</div>
            <strong>Form No. III</strong>
          </button>
        </section>
        <div class="note" id="curatorial-note">Curatorial Note: Select any plate above to view exhibition provenance.</div>
      </main>
      `,
      `
      const noteEl = document.getElementById('curatorial-note');
      document.querySelectorAll('[data-note]').forEach(btn => {
        btn.addEventListener('click', () => {
          noteEl.textContent = btn.getAttribute('data-note');
        });
      });
      `
    ),
  },
];
