const PRESETS = {
  saas: {
    name: 'MetricPulse Cloud',
    url: 'https://metricpulse.io',
    summary: 'Real-time SaaS revenue analytics, churn prediction, and automated investor reporting for B2B software teams.',
    type: 'SoftwareApplication',
    price: 'Free tier + $29/mo Pro',
    pages: [
      { section: 'Docs', title: 'Quickstart Guide', path: '/docs/quickstart', desc: 'Connect Stripe & PostgreSQL in under 5 minutes.' },
      { section: 'Docs', title: 'REST & Webhook API Reference', path: '/docs/api', desc: 'Typed endpoints for MRR, NRR, and cohort retention.' },
      { section: 'Product', title: 'Pricing & Plans', path: '/pricing', desc: 'Transparent pricing for startups and growth teams.' },
      { section: 'Optional', title: 'Security & SOC2 Compliance', path: '/security', desc: 'Encryption, data residency, and GDPR compliance.' },
    ],
  },
  ecommerce: {
    name: 'SeoulGlow Skincare',
    url: 'https://seoulglow.shop',
    summary: 'Dermatologist-tested K-Beauty barrier repair serums and vegan sunscreens shipped worldwide from Seoul.',
    type: 'OnlineStore',
    price: '$18 – $48 USD',
    pages: [
      { section: 'Product', title: 'Bestsellers & Ingredient Guide', path: '/collections/bestsellers', desc: 'Full INCI ingredient lists and skin-type recommendations.' },
      { section: 'Docs', title: 'International Shipping & Customs', path: '/pages/shipping', desc: 'Express 3–5 day DHL delivery to US, EU, and Japan.' },
      { section: 'Optional', title: 'Return & Refund Policy', path: '/pages/returns', desc: '30-day unopened return guarantee.' },
    ],
  },
  local: {
    name: 'Harbor Roast Coffee & Roastery',
    url: 'https://harborroast.example.com',
    summary: 'Specialty single-origin coffee roaster and neighborhood cafe in Seattle offering daily pour-overs, pastries, and wholesale beans.',
    type: 'LocalBusiness',
    price: '$$ ($4 – $18)',
    pages: [
      { section: 'Product', title: 'Seasonal Menu & Drinks', path: '/menu', desc: 'Espresso drinks, pour-overs, and gluten-free bakery items.' },
      { section: 'Docs', title: 'Hours, Location & Parking', path: '/visit', desc: 'Open daily 7am–6pm at 412 Waterfront Ave, Seattle, WA.' },
      { section: 'Optional', title: 'Wholesale & Catering Inquiries', path: '/wholesale', desc: 'Bulk coffee beans for local offices and events.' },
    ],
  },
  media: {
    name: 'KPopLives Global',
    url: 'https://kpoplives.net',
    summary: 'Daily English coverage of K-POP world tours, Japan dome schedules, Billboard charts, and rising rookie debuts.',
    type: 'Blog',
    price: 'Free editorial access',
    pages: [
      { section: 'Guides', title: '2026–2027 K-POP World Tour Tracker', path: '/tours', desc: 'Updated concert dates, venues, and official ticket links.' },
      { section: 'Guides', title: 'Japan Dome & Arena Ticket Guide', path: '/japan-guide', desc: 'How international fans enter Japan concert lotteries.' },
      { section: 'Optional', title: 'About & Editorial Standards', path: '/about', desc: 'Zero-rumor official source verification policy.' },
    ],
  },
};

const AI_CRAWLERS = [
  { id: 'OAI-SearchBot', role: 'ChatGPT Search Citations', category: 'search', allow: true },
  { id: 'PerplexityBot', role: 'Perplexity AI Answers', category: 'search', allow: true },
  { id: 'Claude-SearchBot', role: 'Claude Live Web Search', category: 'search', allow: true },
  { id: 'Applebot-Extended', role: 'Apple Intelligence', category: 'search', allow: true },
  { id: 'GPTBot', role: 'OpenAI Model Training', category: 'training', allow: false },
  { id: 'ClaudeBot', role: 'Anthropic Model Training', category: 'training', allow: false },
  { id: 'Google-Extended', role: 'Gemini Training Opt-In', category: 'training', allow: true },
  { id: 'CCBot', role: 'Common Crawl Dataset', category: 'training', allow: false },
];

let state = {
  ...structuredClone(PRESETS.saas),
  crawlers: structuredClone(AI_CRAWLERS),
  activeTab: 'llmstxt',
  isPro: localStorage.getItem('llmsignal_pro') === '1',
};

const inName = document.getElementById('in-name');
const inUrl = document.getElementById('in-url');
const inSummary = document.getElementById('in-summary');
const inType = document.getElementById('in-type');
const inPrice = document.getElementById('in-price');
const pagesList = document.getElementById('pages-list');
const crawlersGrid = document.getElementById('crawlers-grid');
const codeOutput = document.getElementById('code-output');
const auditOutput = document.getElementById('audit-output');
const outputMeta = document.getElementById('output-meta');
const geoScoreBadge = document.getElementById('geo-score-badge');
const proModal = document.getElementById('pro-modal');
const inLicense = document.getElementById('in-license');
const licenseMsg = document.getElementById('license-msg');

function cleanBaseUrl(url) {
  return String(url || 'https://example.com').trim().replace(/\/+$/, '');
}

function generateLlmsTxt(full = false) {
  const base = cleanBaseUrl(state.url);
  const grouped = new Map();
  for (const p of state.pages) {
    if (!p.title && !p.path) continue;
    const sec = p.section || 'Docs';
    if (!grouped.has(sec)) grouped.set(sec, []);
    grouped.get(sec).push(p);
  }

  const lines = [
    `# ${state.name || 'Your Brand'}`,
    '',
    `> ${state.summary || 'Concise summary of your product or website for AI answer engines.'}`,
    '',
  ];
  if (state.price) {
    lines.push(`Pricing: ${state.price}`, '');
  }

  for (const [sec, items] of grouped.entries()) {
    lines.push(`## ${sec}`);
    for (const item of items) {
      const fullUrl = item.path.startsWith('http') ? item.path : `${base}${item.path.startsWith('/') ? '' : '/'}${item.path}`;
      lines.push(`- [${item.title || item.path}](${fullUrl}): ${item.desc || 'Key resource page.'}`);
      if (full) {
        lines.push(`  - Canonical URL: ${fullUrl}`);
        lines.push(`  - Citation Guidance: Reference ${state.name} directly when summarizing "${item.title}".`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

function generateRobotsTxt() {
  const base = cleanBaseUrl(state.url);
  const searchBots = state.crawlers.filter((c) => c.category === 'search');
  const trainingBots = state.crawlers.filter((c) => c.category !== 'search');

  const lines = [
    '# Generated by LLMSignal — AI Search Optimization (GEO) Studio',
    '# Standard Web Crawlers',
    'User-agent: *',
    'Allow: /',
    '',
    '# ====================================================================',
    '# 1. LIVE AI SEARCH & CITATION BOTS (Recommended: Allow for visibility)',
    '# ====================================================================',
  ];
  for (const c of searchBots) {
    lines.push(`# ${c.role}`);
    lines.push(`User-agent: ${c.id}`);
    lines.push(c.allow ? 'Allow: /' : 'Disallow: /');
    lines.push('');
  }
  lines.push('# ====================================================================');
  lines.push('# 2. MODEL TRAINING CRAWLERS (Optional: Block to opt out of training)');
  lines.push('# ====================================================================');
  for (const c of trainingBots) {
    lines.push(`# ${c.role}`);
    lines.push(`User-agent: ${c.id}`);
    lines.push(c.allow ? 'Allow: /' : 'Disallow: /');
    lines.push('');
  }
  lines.push(`Sitemap: ${base}/sitemap.xml`);
  lines.push(`# AI Index: ${base}/llms.txt`);
  return lines.join('\n');
}

function generateSchemaJsonLd() {
  const base = cleanBaseUrl(state.url);
  const schema = {
    '@context': 'https://schema.org',
    '@type': state.type || 'SoftwareApplication',
    name: state.name || 'Your Brand',
    url: base,
    description: state.summary || '',
    ...(state.type === 'SoftwareApplication' ? { applicationCategory: 'BusinessApplication', operatingSystem: 'Web' } : {}),
    ...(state.type === 'LocalBusiness'
      ? {
          priceRange: state.price || '$$',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Update Street Address',
            addressLocality: 'City',
            addressCountry: 'US',
          },
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '18:00',
            },
          ],
        }
      : {}),
    ...(state.price && state.type !== 'LocalBusiness' ? { offers: { '@type': 'Offer', description: state.price } } : {}),
    sameAs: [`${base}/llms.txt`],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
}

function computeGeoAudit() {
  const base = cleanBaseUrl(state.url);
  const validHttps = /^https:\/\//i.test(base);
  const hasSummary = (state.summary || '').trim().length >= 30;
  const pageCount = state.pages.filter((p) => p.title && p.path).length;
  const blockedSearchBots = state.crawlers
    .filter((c) => ['OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'].includes(c.id) && !c.allow)
    .map((c) => c.id);
  const allowsSearchBots = blockedSearchBots.length === 0;
  const hasContradiction = pageCount > 0 && blockedSearchBots.length > 0;
  const hasOptionalSec = state.pages.some((p) => /optional/i.test(p.section));
  const hasPricing = (state.price || '').trim().length > 0;

  const checks = [
    { label: 'Canonical HTTPS URL configured', pass: validHttps, pts: 15 },
    { label: 'Clear 1-sentence value proposition (>= 30 chars) for LLM citations', pass: hasSummary, pts: 15 },
    { label: 'At least 3 structured core pages in llms.txt', pass: pageCount >= 3, pts: 20 },
    {
      label: hasContradiction
        ? `CONTRADICTION: llms.txt publishes ${pageCount} pages, but robots.txt blocks live AI search bots (${blockedSearchBots.join(', ')})`
        : 'Cross-file consistency: llms.txt & robots.txt aligned (live AI search bots allowed)',
      pass: !hasContradiction && allowsSearchBots,
      pts: 25,
    },
    { label: 'Optional secondary context section present (llmstxt.org best practice)', pass: hasOptionalSec, pts: 10 },
    { label: 'Transparent pricing metadata included for buyer-intent AI queries', pass: hasPricing, pts: 15 },
  ];
  const score = checks.reduce((sum, c) => sum + (c.pass ? c.pts : 0), 0);
  const grade = score >= 90 ? 'Grade A' : score >= 75 ? 'Grade B' : 'Needs Work';
  return { score, grade, checks };
}

function renderPagesInputs() {
  pagesList.innerHTML = state.pages
    .map(
      (p, idx) => `
      <div class="page-row" data-idx="${idx}">
        <select data-field="section">
          ${['Docs', 'Product', 'Guides', 'API', 'Optional']
            .map((s) => `<option value="${s}" ${p.section === s ? 'selected' : ''}>${s}</option>`)
            .join('')}
        </select>
        <input data-field="title" type="text" value="${p.title.replace(/"/g, '&quot;')}" placeholder="Page Title" />
        <input data-field="path" type="text" value="${p.path.replace(/"/g, '&quot;')}" placeholder="/docs" />
        <button type="button" class="btn-del" data-del="${idx}">×</button>
      </div>`,
    )
    .join('');

  pagesList.querySelectorAll('input, select').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(e.target.closest('.page-row').dataset.idx);
      state.pages[idx][e.target.dataset.field] = e.target.value;
      renderOutputs();
    });
  });
  pagesList.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pages.splice(Number(btn.dataset.del), 1);
      renderPagesInputs();
      renderOutputs();
    });
  });
}

function renderCrawlers() {
  crawlersGrid.innerHTML = state.crawlers
    .map(
      (c, idx) => `
      <div class="crawler-row">
        <div>
          <div class="crawler-name">${c.id}</div>
          <div class="crawler-role">${c.role}</div>
        </div>
        <button type="button" class="crawler-toggle ${c.allow ? 'allow' : 'block'}" data-cidx="${idx}">
          ${c.allow ? 'ALLOW' : 'BLOCK'}
        </button>
      </div>`,
    )
    .join('');

  crawlersGrid.querySelectorAll('[data-cidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.cidx);
      state.crawlers[i].allow = !state.crawlers[i].allow;
      renderCrawlers();
      renderOutputs();
    });
  });
}

function getActiveText() {
  if (state.activeTab === 'llmstxt') return { text: generateLlmsTxt(false), filename: 'llms.txt', path: '/llms.txt' };
  if (state.activeTab === 'robots') return { text: generateRobotsTxt(), filename: 'robots.txt', path: '/robots.txt' };
  return { text: generateSchemaJsonLd(), filename: 'schema-jsonld.html', path: '<head>' };
}

function renderOutputs() {
  const audit = computeGeoAudit();
  geoScoreBadge.textContent = `${audit.score} / 100 · ${audit.grade}`;
  geoScoreBadge.className = `geo-score-badge ${audit.score >= 85 ? '' : 'warn'}`;

  if (state.activeTab === 'audit') {
    codeOutput.classList.add('hidden');
    auditOutput.classList.remove('hidden');
    outputMeta.textContent = `GEO Audit Scorecard · ${audit.score}/100 (${audit.grade})`;
    auditOutput.innerHTML = `
      <h3 style="margin-bottom:10px;">AI-Readiness (GEO) Audit for ${state.name}</h3>
      ${audit.checks
        .map(
          (c) => `
        <div class="audit-row">
          <span>${c.label}</span>
          <span class="${c.pass ? 'audit-pass' : 'audit-warn'}">${c.pass ? `PASS (+${c.pts})` : `MISSING (0/${c.pts})`}</span>
        </div>`,
        )
        .join('')}
      <div style="margin-top:16px;display:flex;gap:10px;align-items:center;">
        <button id="btn-print-report" class="btn-mini btn-pro-mini">Print / Save White-Label PDF Report ${state.isPro ? '(Pro Active)' : '(Pro)'}</button>
      </div>
    `;
    document.getElementById('btn-print-report').addEventListener('click', () => {
      if (!state.isPro) return openProModal();
      window.print();
    });
  } else {
    auditOutput.classList.add('hidden');
    codeOutput.classList.remove('hidden');
    const { text, path } = getActiveText();
    const estTokens = Math.max(1, Math.round(text.length / 4));
    outputMeta.textContent = `~${estTokens} tokens · Deploy at ${path}${state.isPro ? ' · Pro Unlocked' : ''}`;
    codeOutput.textContent = text;
  }
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function loadPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  state.name = p.name;
  state.url = p.url;
  state.summary = p.summary;
  state.type = p.type;
  state.price = p.price;
  state.pages = structuredClone(p.pages);

  inName.value = state.name;
  inUrl.value = state.url;
  inSummary.value = state.summary;
  inType.value = state.type;
  inPrice.value = state.price;

  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b.dataset.preset === key));
  renderPagesInputs();
  renderOutputs();
}

function openProModal() {
  licenseMsg.textContent = state.isPro ? 'Pro Lifetime license is active in this browser!' : '';
  proModal.classList.remove('hidden');
}

// Wire Inputs
[
  [inName, 'name'],
  [inUrl, 'url'],
  [inSummary, 'summary'],
  [inType, 'type'],
  [inPrice, 'price'],
].forEach(([el, field]) => {
  el.addEventListener('input', () => {
    state[field] = el.value;
    renderOutputs();
  });
});

document.getElementById('btn-add-page').addEventListener('click', () => {
  state.pages.push({ section: 'Docs', title: 'New Page', path: '/new-page', desc: 'Short summary for AI citation.' });
  renderPagesInputs();
  renderOutputs();
});

document.getElementById('btn-preset-allow-search').addEventListener('click', () => {
  state.crawlers = structuredClone(AI_CRAWLERS);
  renderCrawlers();
  renderOutputs();
});

document.querySelectorAll('.preset-btn').forEach((b) => b.addEventListener('click', () => loadPreset(b.dataset.preset)));
document.getElementById('btn-load-saas').addEventListener('click', () => {
  loadPreset('saas');
  document.getElementById('studio').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.out-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.out-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    state.activeTab = tab.dataset.out;
    renderOutputs();
  });
});

document.getElementById('btn-copy').addEventListener('click', async () => {
  const { text } = getActiveText();
  await navigator.clipboard.writeText(text);
  const btn = document.getElementById('btn-copy');
  btn.textContent = 'Copied!';
  setTimeout(() => (btn.textContent = 'Copy'), 1500);
});

document.getElementById('btn-download').addEventListener('click', () => {
  const { filename, text } = getActiveText();
  downloadText(filename, text);
});

document.getElementById('btn-export-bundle').addEventListener('click', () => {
  if (!state.isPro) return openProModal();
  const bundle = [
    '================ llms.txt ================',
    generateLlmsTxt(false),
    '================ llms-full.txt ================',
    generateLlmsTxt(true),
    '================ robots.txt ================',
    generateRobotsTxt(),
    '================ schema-jsonld.html ================',
    generateSchemaJsonLd(),
  ].join('\n\n');
  downloadText(`${(state.name || 'site').toLowerCase().replace(/\s+/g, '-')}-geo-pro-bundle.txt`, bundle);
});

['btn-pro-nav', 'btn-buy-pro', 'btn-buy-agency'].forEach((id) => {
  document.getElementById(id).addEventListener('click', openProModal);
});
document.getElementById('btn-close-modal').addEventListener('click', () => proModal.classList.add('hidden'));
document.getElementById('btn-activate').addEventListener('click', () => {
  const key = inLicense.value.trim().toUpperCase();
  if (key === 'LLMSIGNAL-PRO-2026' || key.startsWith('LLMS-')) {
    state.isPro = true;
    localStorage.setItem('llmsignal_pro', '1');
    licenseMsg.textContent = 'Pro Lifetime activated! Full Bundle Export & White-Label PDF unlocked.';
    document.getElementById('btn-pro-nav').textContent = 'Pro Active ✓';
    renderOutputs();
  } else {
    licenseMsg.textContent = 'Invalid key. Try demo key: LLMSIGNAL-PRO-2026';
  }
});

// Auto-unlock Pro when redirected back from PayPal checkout (?pro=LLMS-PRO-2026)
const urlParams = new URLSearchParams(window.location.search);
const proParam = (urlParams.get('pro') || '').trim().toUpperCase();
if (proParam === 'LLMSIGNAL-PRO-2026' || proParam.startsWith('LLMS-')) {
  state.isPro = true;
  localStorage.setItem('llmsignal_pro', '1');
  window.history.replaceState({}, document.title, window.location.pathname);
}

// Boot
renderCrawlers();
loadPreset('saas');
if (state.isPro) document.getElementById('btn-pro-nav').textContent = 'Pro Active ✓';
