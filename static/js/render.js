// ── render.js — Build result cards from parsed medicine data ──

// Main render function — called after Gemini returns data
function renderResults(data) {
  // Set title and subtitle
  document.getElementById('medTitle').textContent =
    data.medicine_name || data.brand_name || 'Unknown Medicine';
  document.getElementById('medSubtitle').textContent =
    [data.generic_name, data.dosage_form, data.strength].filter(Boolean).join(' · ');

  const grid = document.getElementById('infoGrid');
  grid.innerHTML = '';

  // 1. Authenticity banner
  grid.appendChild(buildAuthBanner(data));

  // 2. Summary box
  if (data.overall_summary) {
    grid.appendChild(buildSummaryBox(data.overall_summary));
  }

  // 3. Red flags
  if (data.red_flags && data.red_flags.length > 0) {
    grid.appendChild(buildRedFlagsBox(data.red_flags));
  }

  // 4. Info sections
  const sections = buildSections(data);
  sections.forEach(sec => {
    const el = buildInfoSection(sec);
    if (el) grid.appendChild(el);
  });

  // Show results
  document.getElementById('results').style.display = 'block';
  setTimeout(() => {
    document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 150);
}

// Build authenticity banner
function buildAuthBanner(data) {
  let cls = 'genuine', icon = '✅';
  if (data.authenticity_assessment) {
    const a = data.authenticity_assessment.toLowerCase();
    if (a.includes('counterfeit') || a.includes('fake')) { cls = 'counterfeit'; icon = '🚨'; }
    else if (a.includes('suspicious')) { cls = 'suspicious'; icon = '⚠️'; }
  }
  const div = document.createElement('div');
  div.className = 'auth-banner ' + cls;
  div.innerHTML = `
    <div class="auth-icon">${icon}</div>
    <div>
      <div class="auth-verdict">${data.authenticity_assessment || 'Unknown'}</div>
      <div class="auth-reason">${data.authenticity_reason || 'Based on visible packaging details'}</div>
    </div>`;
  return div;
}

// Build summary box
function buildSummaryBox(summary) {
  const div = document.createElement('div');
  div.className = 'summary-box';
  div.innerHTML = `<div class="summary-label">Summary</div>${summary}`;
  return div;
}

// Build red flags box
function buildRedFlagsBox(flags) {
  const div = document.createElement('div');
  div.className = 'redflag-box';
  div.innerHTML = '<strong>⚠ Red Flags Detected:</strong><br>' +
    flags.map(f => '• ' + f).join('<br>');
  return div;
}

// Define all info sections
function buildSections(d) {
  return [
    {
      icon: '💊', title: 'Basic Information', open: true,
      rows: [
        { k: 'Medicine Name', v: d.medicine_name },
        { k: 'Generic Name', v: d.generic_name },
        { k: 'Brand Name', v: d.brand_name },
        { k: 'Strength', v: d.strength },
        { k: 'Dosage Form', v: d.dosage_form },
        { k: 'Pack Size', v: d.pack_size },
        { k: 'Drug Class', v: d.drug_class },
        { k: 'Therapeutic Category', v: d.therapeutic_category },
        { k: 'Prescription Type', v: d.prescription_type, color: d.prescription_type && d.prescription_type.toLowerCase().includes('prescription') ? 'amber' : 'green' },
      ]
    },
    {
      icon: '🏭', title: 'Manufacturer & Batch', open: true,
      rows: [
        { k: 'Manufacturer', v: d.manufacturer },
        { k: 'Country', v: d.country_of_origin },
        { k: 'Batch Number', v: d.batch_number },
        { k: 'Manufacturing Date', v: d.manufacturing_date },
        { k: 'Expiry Date', v: d.expiry_date, color: getExpiryColor(d.expiry_date) },
        { k: 'Drug License No.', v: d.drug_license },
        { k: 'Barcode / GTIN', v: d.barcode },
        { k: 'MRP', v: d.mrp },
      ]
    },
    {
      icon: '⚗', title: 'Composition', open: false,
      rows: [
        { k: 'Active Ingredients', v: d.active_ingredients, isList: true },
        { k: 'Inactive Ingredients', v: d.inactive_ingredients, isList: true },
        { k: 'Mechanism of Action', v: d.mechanism_of_action },
      ]
    },
    {
      icon: '✅', title: 'Uses & Dosage', open: false,
      rows: [
        { k: 'Indications', v: d.indications, isList: true },
        { k: 'Adult Dosage', v: d.dosage_adults },
        { k: 'Children Dosage', v: d.dosage_children },
        { k: 'Elderly', v: d.dosage_elderly },
      ]
    },
    {
      icon: '⚠️', title: 'Warnings & Side Effects', open: false,
      rows: [
        { k: 'Common Side Effects', v: d.side_effects_common, isList: true },
        { k: 'Serious Side Effects', v: d.side_effects_serious, isList: true, color: 'red' },
        { k: 'Contraindications', v: d.contraindications, isList: true, color: 'red' },
        { k: 'Drug Interactions', v: d.drug_interactions, isList: true, color: 'amber' },
        { k: 'Special Warnings', v: d.special_warnings, isList: true, color: 'amber' },
      ]
    },
    {
      icon: '🤰', title: 'Special Populations', open: false,
      rows: [
        { k: 'Pregnancy', v: d.pregnancy_category, color: 'amber' },
        { k: 'Breastfeeding', v: d.breastfeeding, color: 'amber' },
        { k: 'Affects Driving', v: d.driving_alert === true ? '⚠ Yes — use caution' : d.driving_alert === false ? '✓ No known effect' : null, color: d.driving_alert === true ? 'amber' : 'green' },
        { k: 'Alcohol', v: d.alcohol_interaction, color: d.alcohol_interaction && d.alcohol_interaction.toLowerCase().includes('avoid') ? 'red' : 'amber' },
      ]
    },
    {
      icon: '📦', title: 'Storage', open: false,
      rows: [
        { k: 'Storage Conditions', v: d.storage_conditions },
        { k: 'Disclaimer', v: d.disclaimer, color: 'muted' },
      ]
    },
  ];
}

// Build a single collapsible section
function buildInfoSection(sec) {
  // Skip section if no data
  const hasData = sec.rows.some(r => r.v && (Array.isArray(r.v) ? r.v.length > 0 : true));
  if (!hasData) return null;

  const el = document.createElement('div');
  el.className = 'info-section' + (sec.open ? ' open' : '');

  // Header
  const header = document.createElement('div');
  header.className = 'info-section-header';
  header.onclick = () => el.classList.toggle('open');
  header.innerHTML = `<span class="sec-icon">${sec.icon}</span><span class="sec-title">${sec.title}</span><span class="sec-chevron">▼</span>`;
  el.appendChild(header);

  // Body
  const body = document.createElement('div');
  body.className = 'info-section-body';

  sec.rows.forEach(row => {
    if (!row.v || (Array.isArray(row.v) && row.v.length === 0)) return;

    const infoRow = document.createElement('div');
    infoRow.className = 'info-row';

    const key = document.createElement('div');
    key.className = 'info-key';
    key.textContent = row.k;

    const val = document.createElement('div');
    val.className = 'info-val';

    if (Array.isArray(row.v)) {
      // Render as tags
      val.innerHTML = row.v.map(item => {
        const cls = row.color || 'purple';
        return `<span class="tag ${cls}">${item}</span>`;
      }).join('');
    } else {
      // Render as text with optional color
      if (row.color === 'muted') {
        val.style.cssText = 'color:var(--muted);font-size:11px;font-style:italic;';
      } else if (row.color) {
        val.classList.add(row.color);
      }
      val.textContent = row.v;
    }

    infoRow.appendChild(key);
    infoRow.appendChild(val);
    body.appendChild(infoRow);
  });

  el.appendChild(body);
  return el;
}

// Get color based on expiry date
function getExpiryColor(expiryDate) {
  if (!expiryDate) return '';
  const exp = new Date(expiryDate);
  const today = new Date();
  const daysLeft = Math.floor((exp - today) / 86400000);
  if (exp < today) return 'red';
  if (daysLeft < 90) return 'amber';
  return 'green';
}