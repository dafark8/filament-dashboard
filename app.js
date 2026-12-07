// Filament Dashboard — Phase 1 views + Phase 3 Register Print.
// Data is seeded from data/spools.js + data/prints.js on first load, then persisted in localStorage.

const AMS_SLOT_COUNT = 4;

// --- Storage ---
const KEYS = { spools: 'fd_spools', prints: 'fd_prints', seeded: 'fd_seeded' };

function seedIfNeeded() {
  if (!localStorage.getItem(KEYS.seeded)) {
    localStorage.setItem(KEYS.spools, JSON.stringify(window.SPOOLS));
    localStorage.setItem(KEYS.prints, JSON.stringify(window.PRINTS));
    localStorage.setItem(KEYS.seeded, '1');
  }
}

function loadSpools() { return assignSlots(JSON.parse(localStorage.getItem(KEYS.spools)) || []); }

// Every Loaded spool gets a unique physical AMS slot (1..AMS_SLOT_COUNT); other spools get none.
// Spools with a valid slot keep it. Spools without one (older data, newly loaded) take the first free
// slot, oldest dateLoaded first, which reproduces the old load-date layout on first run.
function assignSlots(spools) {
  const loaded = spools.filter(s => s.status === 'Loaded')
    .sort((a, b) => (a.dateLoaded || '').localeCompare(b.dateLoaded || '') || a.id - b.id);
  spools.forEach(s => { if (s.status !== 'Loaded') s.amsSlot = null; });
  const taken = new Set();
  loaded.forEach(s => {
    const ok = Number.isInteger(s.amsSlot) && s.amsSlot >= 1 && s.amsSlot <= AMS_SLOT_COUNT && !taken.has(s.amsSlot);
    if (ok) taken.add(s.amsSlot); else s.amsSlot = null;
  });
  loaded.forEach(s => {
    if (s.amsSlot != null) return;
    for (let n = 1; n <= AMS_SLOT_COUNT; n++) {
      if (!taken.has(n)) { s.amsSlot = n; taken.add(n); break; }
    }
  });
  return spools;
}
function loadPrints() { return JSON.parse(localStorage.getItem(KEYS.prints)) || []; }
function saveSpools(s) { localStorage.setItem(KEYS.spools, JSON.stringify(s)); }
function savePrints(p) { localStorage.setItem(KEYS.prints, JSON.stringify(p)); }

// Maps spool color names to display colors for the AMS slot header bar.
const COLOR_MAP = {
  'Black':  '#374151',
  'Blue':   '#3b82f6',
  'Green':  '#22c55e',
  'Grey':   '#9ca3af',
  'Orange': '#f97316',
  'Red':    '#ef4444',
  'White':  '#e5e7eb',
};

// --- Helpers ---
function byId(spools) { return Object.fromEntries(spools.map(s => [s.id, s])); }
function escHtml(v) { return String(v ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function label(s) { return `${s.brand} ${s.color} ${s.type}`; }
function fmtG(g) { return g == null ? '—' : `${(+g).toFixed(1)}g`; }

// A spool under this many grams is flagged Low (AMS Slots + Register Print).
const LOW_STOCK_G = 100;
function isLow(s) { return s.remainingG < LOW_STOCK_G; }
function lowBadge(s) {
  return isLow(s) ? `<span class="badge-low" title="Under ${LOW_STOCK_G}g remaining">Low</span>` : '';
}
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
function pill(status) {
  return `<span class="pill pill--${status.toLowerCase().replace(/[^a-z]/g, '-')}">${status}</span>`;
}
function pct(rem, start) { return start ? Math.max(0, Math.min(100, (rem / start) * 100)) : 0; }
function todayISO() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // local date, not UTC
}

// Inline error message in place of alert(). Pass '' to hide.
function setFormError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('hidden', !msg);
}

// --- Tabs ---
function switchTab(id) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + id));
}

// --- AMS view ---
function renderAMS() {
  const spools = loadSpools();
  const bySlot = {};
  spools.forEach(s => { if (s.status === 'Loaded' && s.amsSlot) bySlot[s.amsSlot] = s; });

  document.getElementById('amsSummary').textContent = `(${Object.keys(bySlot).length} of ${AMS_SLOT_COUNT} filled)`;
  const grid = document.getElementById('amsGrid');
  grid.innerHTML = '';

  for (let n = 1; n <= AMS_SLOT_COUNT; n++) {
    const div = document.createElement('div');
    const s = bySlot[n];
    div.dataset.slot = n;
    if (!s) {
      div.className = 'slot slot--empty';
      div.innerHTML = `<div class="slot__num">Slot ${n}</div><div class="slot__empty">empty</div><button class="btn-load" data-slot="${n}">Load Filament</button>`;
    } else {
      const p = pct(s.remainingG, s.startingVolumeG);
      const barColor = COLOR_MAP[s.color] || '#d1d5db';
      div.className = 'slot slot--filled' + (isLow(s) ? ' slot--low' : '');
      div.draggable = true;
      div.innerHTML = `
        <div class="slot__color-bar" style="background:${barColor}"></div>
        <div class="slot__content">
          <div class="slot__num">Slot ${n} <span class="slot__grip" aria-hidden="true">⋮⋮</span></div>
          <div class="slot__title">${label(s)} ${lowBadge(s)}</div>
          <div class="slot__bar"><div class="slot__bar-fill" style="width:${p}%"></div></div>
          <div class="slot__meta">
            <span>${fmtG(s.remainingG)} left</span>
            <span class="muted">of ${s.startingVolumeG}g</span>
          </div>
          <div class="slot__sub muted">Loaded ${fmtDate(s.dateLoaded)} · ${s.numberOfPrints} prints</div>
          <button class="btn-swap" data-spool-id="${s.id}">Swap Filament</button>
        </div>
      `;
    }
    grid.appendChild(div);
  }
}

// --- Load Filament into an empty slot ---
let _loadSlot = null;

function openLoadModal(slot) {
  _loadSlot = slot;
  const statusOrder = { 'Open': 0, 'Closed/New': 1 };
  const available = loadSpools()
    .filter(s => s.status !== 'Loaded' && s.status !== 'Finished')
    .sort((a, b) => (statusOrder[a.status] ?? 2) - (statusOrder[b.status] ?? 2));

  if (!available.length) {
    openModal(`Load Filament — Slot ${slot}`, `
      <p>No spools available in inventory. Add a spool first.</p>
      <div class="modal-actions"><button class="btn-ghost" onclick="closeModal()">Close</button></div>
    `);
    return;
  }

  const options = available.map(s =>
    `<option value="${s.id}">${label(s)} — ${s.status} (${fmtG(s.remainingG)} left)${isLow(s) ? ' · Low' : ''}</option>`
  ).join('');

  openModal(`Load Filament — Slot ${slot}`, `
    <p>Loading into <strong>Slot ${slot}</strong>.</p>
    <div class="field" style="margin-top:1rem">
      <label for="loadSelect">Load from inventory:</label>
      <select id="loadSelect" class="select-input">
        <option value="">— choose a spool —</option>
        ${options}
      </select>
    </div>
    <div id="loadError" class="form-error hidden" role="alert"></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="confirmLoad()">Load</button>
    </div>
  `);
}

function confirmLoad() {
  const selectedId = parseInt(document.getElementById('loadSelect').value, 10);
  if (!selectedId) { setFormError('loadError', 'Choose a spool to load.'); return; }

  const spools = loadSpools();
  const incoming = spools.find(s => s.id === selectedId);
  const taken = spools.some(s => s.status === 'Loaded' && s.amsSlot === _loadSlot);
  if (!incoming || taken) { closeModal(); renderAMS(); return; }

  incoming.status = 'Loaded';
  incoming.dateLoaded = todayISO();
  incoming.amsSlot = _loadSlot;

  saveSpools(spools);
  closeModal();
  renderAMS();
  renderInventory();
  renderRegisterForm();
}

// Move the spool in slot `from` to slot `to`. If `to` is occupied the two spools trade places.
function moveSlot(from, to) {
  if (from === to) return;
  const spools = loadSpools();
  const mover = spools.find(s => s.status === 'Loaded' && s.amsSlot === from);
  if (!mover) return;
  const other = spools.find(s => s.status === 'Loaded' && s.amsSlot === to);
  mover.amsSlot = to;
  if (other) other.amsSlot = from;
  saveSpools(spools);
  renderAMS();
  renderRegisterForm();
}

// --- Inventory view ---
// Sort state for the Inventory table. Default mirrors the prior implicit ordering:
// Loaded → Open → Closed/New → Finished, with newer loaded dates first inside each group.
let _invSortKey = 'status';
let _invSortDir = 'asc';

const INV_STATUS_ORDER = { 'Loaded': 0, 'Open': 1, 'Closed/New': 2, 'Finished': 3 };

const INV_SORTERS = {
  id:        (a, b) => a.id - b.id,
  brand:     (a, b) => (a.brand || '').toLowerCase().localeCompare((b.brand || '').toLowerCase()),
  color:     (a, b) => (a.color || '').toLowerCase().localeCompare((b.color || '').toLowerCase()),
  type:      (a, b) => (a.type  || '').toLowerCase().localeCompare((b.type  || '').toLowerCase()),
  status:    (a, b) => {
    const order = (INV_STATUS_ORDER[a.status] ?? 9) - (INV_STATUS_ORDER[b.status] ?? 9);
    // Tie-break inside a status group by Loaded date, newest first
    return order || (b.dateLoaded || '').localeCompare(a.dateLoaded || '');
  },
  loaded:    (a, b) => (a.dateLoaded || '').localeCompare(b.dateLoaded || ''),
  completed: (a, b) => (a.dateCompleted || '').localeCompare(b.dateCompleted || ''),
  start:     (a, b) => (a.startingVolumeG || 0) - (b.startingVolumeG || 0),
  remaining: (a, b) => (a.remainingG || 0) - (b.remainingG || 0),
  prints:    (a, b) => (a.numberOfPrints || 0) - (b.numberOfPrints || 0),
};

function renderInventory() {
  const spools = loadSpools();
  const active = spools.filter(s => s.status !== 'Finished').length;
  document.getElementById('inventorySummary').textContent = `(${spools.length} total, ${active} active)`;

  // Sort, with id as a stable tiebreaker
  const sorter = INV_SORTERS[_invSortKey] || INV_SORTERS.status;
  const sorted = spools.slice().sort((a, b) => sorter(a, b) || a.id - b.id);
  if (_invSortDir === 'desc') sorted.reverse();

  // Update sort-arrow indicators on the headers
  document.querySelectorAll('#inventoryTable .th-sort').forEach(th => {
    const active = th.dataset.sortKey === _invSortKey;
    th.classList.toggle('sort-active', active);
    th.querySelector('.sort-arrow').textContent = active ? (_invSortDir === 'asc' ? '▲' : '▼') : '';
  });

  const tbody = document.querySelector('#inventoryTable tbody');
  tbody.innerHTML = '';
  sorted.forEach(s => {
    const tr = document.createElement('tr');
    if (s.status === 'Finished') tr.classList.add('row--finished');
    tr.innerHTML = `
      <td>${s.id}</td><td>${s.brand}</td><td>${s.color}</td><td>${s.type}</td>
      <td>${pill(s.status)}</td>
      <td>${fmtDate(s.dateLoaded)}</td><td>${fmtDate(s.dateCompleted)}</td>
      <td class="num">${s.startingVolumeG}</td>
      <td class="num">${(+s.remainingG).toFixed(1)}</td>
      <td class="num">${s.numberOfPrints}</td>
      <td class="action-col"><button class="btn-edit" data-spool-id="${s.id}" title="Edit spool">Edit</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Print Log view ---
// Sort + search state for the Print Log table
let _printSortKey = 'date';
let _printSortDir = 'desc';
let _printSearch  = '';

const PRINT_SORTERS = {
  date:    (a, b) => (a.date || '').localeCompare(b.date || ''),
  item:    (a, b) => a.item.toLowerCase().localeCompare(b.item.toLowerCase()),
  savings: (a, b) => (a.savingsUSD || 0) - (b.savingsUSD || 0),
  usage:   (a, b) => totalGrams(a) - totalGrams(b),
};

function totalGrams(p) { return p.usage.reduce((sum, u) => sum + u.grams, 0); }

function renderPrints() {
  const prints = loadPrints();
  const spools = loadSpools();
  const map = byId(spools);
  const totalSavings = prints.reduce((sum, p) => sum + (p.savingsUSD || 0), 0);

  // Filter by search query (matches item name or any used spool's label)
  const q = _printSearch.trim().toLowerCase();
  const filtered = q ? prints.filter(p => {
    if (p.item.toLowerCase().includes(q)) return true;
    return p.usage.some(u => {
      const s = map[u.spoolId];
      return s && label(s).toLowerCase().includes(q);
    });
  }) : prints.slice();

  // Sort, with id as a stable tiebreaker
  const sorter = PRINT_SORTERS[_printSortKey] || PRINT_SORTERS.date;
  filtered.sort((a, b) => sorter(a, b) || a.id - b.id);
  if (_printSortDir === 'desc') filtered.reverse();

  // Summary line — show filter context when search is active
  const summary = q
    ? `(${filtered.length} of ${prints.length} prints matching "${escHtml(_printSearch.trim())}" · $${totalSavings.toFixed(2)} retail value saved)`
    : `(${prints.length} prints · $${totalSavings.toFixed(2)} retail value saved)`;
  document.getElementById('printsSummary').innerHTML = summary;

  // Update sort-arrow indicators on the headers
  document.querySelectorAll('#printsTable .th-sort').forEach(th => {
    const active = th.dataset.sortKey === _printSortKey;
    th.classList.toggle('sort-active', active);
    th.querySelector('.sort-arrow').textContent = active ? (_printSortDir === 'asc' ? '▲' : '▼') : '';
  });

  const tbody = document.querySelector('#printsTable tbody');
  tbody.innerHTML = '';

  if (!filtered.length) {
    const tr = document.createElement('tr');
    tr.className = 'empty-row';
    tr.innerHTML = `<td colspan="5">${q ? 'No prints match your search.' : 'No prints logged yet.'}</td>`;
    tbody.appendChild(tr);
    return;
  }

  filtered.forEach(p => {
    const usage = p.usage.length
      ? p.usage.map(u => {
          const s = map[u.spoolId];
          return `<span class="usage-chip">${s ? label(s) : 'spool ' + u.spoolId} · ${u.grams}g</span>`;
        }).join(' ')
      : '<span class="muted">no usage logged</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${fmtDate(p.date)}</td>
      <td>${escHtml(p.item)}</td>
      <td class="num">${p.savingsUSD != null ? '$' + (+p.savingsUSD).toFixed(2) : '—'}</td>
      <td>${usage}</td>
      <td class="action-col action-col--wide">
        <div class="row-actions">
          <button class="btn-edit" data-print-id="${p.id}" title="Edit print">Edit</button>
          <button class="btn-del" data-print-id="${p.id}" title="Delete print and return filament">✕</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Export / Import ---
function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    spools: loadSpools(),
    prints: loadPrints(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `filament-dashboard-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    let data;
    try {
      data = JSON.parse(e.target.result);
    } catch {
      openModal('Import Failed', `
        <p>Could not read that file. Make sure it's a JSON export from this dashboard.</p>
        <div class="modal-actions"><button class="btn-ghost" onclick="closeModal()">Close</button></div>
      `);
      return;
    }

    if (!Array.isArray(data.spools) || !Array.isArray(data.prints)) {
      openModal('Import Failed', `
        <p>File doesn't look like a filament dashboard export — expected <code>spools</code> and <code>prints</code> arrays.</p>
        <div class="modal-actions"><button class="btn-ghost" onclick="closeModal()">Close</button></div>
      `);
      return;
    }

    const exportedAt = data.exportedAt ? `<p class="modal-note">Exported: ${new Date(data.exportedAt).toLocaleString()}</p>` : '';
    openModal('Confirm Import', `
      <p>Replace all current data with:</p>
      <ul class="return-list">
        <li><strong>${data.spools.length}</strong> spools</li>
        <li><strong>${data.prints.length}</strong> prints</li>
      </ul>
      ${exportedAt}
      <p class="modal-note">Your current data will be overwritten and cannot be recovered.</p>
      <div class="modal-actions">
        <button class="btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn-primary" onclick="confirmImport()">Import</button>
      </div>
    `);

    // Stash parsed data for confirmImport to use
    window._pendingImport = data;
  };
  reader.readAsText(file);
}

function confirmImport() {
  const data = window._pendingImport;
  if (!data) { closeModal(); return; }
  saveSpools(data.spools);
  savePrints(data.prints);
  localStorage.setItem(KEYS.seeded, '1');
  window._pendingImport = null;
  closeModal();
  renderAMS();
  renderInventory();
  renderPrints();
  renderRegisterForm();
}

// --- Modal ---
function openModal(title, bodyHtml) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}

// --- Swap Filament ---
let _swapCurrentSpoolId = null;

function openSwapModal(currentSpoolId) {
  _swapCurrentSpoolId = currentSpoolId;
  const spools = loadSpools();
  const current = spools.find(s => s.id === currentSpoolId);
  const available = spools.filter(s => s.status !== 'Loaded' && s.status !== 'Finished');

  if (!available.length) {
    openModal('Swap Filament', `
      <p>No spools available in inventory to swap with. Add a spool first.</p>
      <div class="modal-actions"><button class="btn-ghost" onclick="closeModal()">Close</button></div>
    `);
    return;
  }

  const options = available.map(s =>
    `<option value="${s.id}">${label(s)} — ${s.status} (${fmtG(s.remainingG)} left)</option>`
  ).join('');

  openModal('Swap Filament', `
    <p>Removing from AMS: <strong>${label(current)}</strong></p>
    <p class="modal-note">It will be set to <em>Open</em> in your inventory.</p>
    <div class="field" style="margin-top:1rem">
      <label for="swapSelect">Load from inventory:</label>
      <select id="swapSelect" class="select-input">
        <option value="">— choose a spool —</option>
        ${options}
      </select>
    </div>
    <div id="swapError" class="form-error hidden" role="alert"></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="confirmSwap()">Confirm Swap</button>
    </div>
  `);
}

function confirmSwap() {
  const selectedId = parseInt(document.getElementById('swapSelect').value, 10);
  if (!selectedId) { setFormError('swapError', 'Choose a spool to load.'); return; }

  const spools = loadSpools();
  const outgoing = spools.find(s => s.id === _swapCurrentSpoolId);
  const incoming = spools.find(s => s.id === selectedId);

  const slot = outgoing ? outgoing.amsSlot : null;
  if (outgoing) { outgoing.status = 'Open'; outgoing.amsSlot = null; }
  if (incoming) { incoming.status = 'Loaded'; incoming.dateLoaded = todayISO(); incoming.amsSlot = slot; }

  saveSpools(spools);
  closeModal();
  renderAMS();
  renderInventory();
  renderRegisterForm();
}

// --- Add Spool ---
function openAddSpoolModal() {
  openModal('Add Spool', `
    <form id="addSpoolForm" class="modal-form">
      <div class="field-row">
        <div class="field">
          <label for="as-brand">Brand <span class="required">*</span></label>
          <input type="text" id="as-brand" required placeholder="e.g. Bambu" />
        </div>
        <div class="field">
          <label for="as-color">Color <span class="required">*</span></label>
          <input type="text" id="as-color" required placeholder="e.g. Blue" />
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="as-type">Type <span class="required">*</span></label>
          <input type="text" id="as-type" required placeholder="e.g. PLA Basic" />
        </div>
        <div class="field">
          <label for="as-status">Status</label>
          <select id="as-status" class="select-input">
            <option value="Closed/New">Closed/New</option>
            <option value="Open">Open</option>
            <option value="Loaded">Loaded</option>
            <option value="Finished">Finished</option>
          </select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="as-starting">Starting volume (g) <span class="required">*</span></label>
          <input type="number" id="as-starting" required min="1" step="1" placeholder="1000" />
        </div>
        <div class="field">
          <label for="as-remaining">Remaining (g) <span class="muted">defaults to starting</span></label>
          <input type="number" id="as-remaining" min="0" step="0.01" placeholder="same as starting" />
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="as-date-loaded">Date loaded</label>
          <input type="date" id="as-date-loaded" />
        </div>
        <div class="field">
          <label for="as-date-completed">Date completed</label>
          <input type="date" id="as-date-completed" />
        </div>
      </div>
      <div id="addSpoolError" class="form-error hidden" role="alert"></div>
      <div class="modal-actions">
        <button type="button" class="btn-ghost" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn-primary">Add Spool</button>
      </div>
    </form>
  `);

  document.getElementById('as-starting').addEventListener('blur', () => {
    const rem = document.getElementById('as-remaining');
    if (!rem.value) rem.value = document.getElementById('as-starting').value;
  });

  document.getElementById('addSpoolForm').addEventListener('submit', handleAddSpool);
}

// Number of spools currently Loaded (optionally ignoring one spool).
function loadedCount(spools, exceptId) {
  return spools.filter(s => s.status === 'Loaded' && s.id !== exceptId).length;
}
const AMS_FULL_MSG = `All ${AMS_SLOT_COUNT} AMS slots are full. Swap a spool from the AMS Slots tab instead.`;

function handleAddSpool(e) {
  e.preventDefault();
  const spools = loadSpools();
  if (document.getElementById('as-status').value === 'Loaded' && loadedCount(spools) >= AMS_SLOT_COUNT) {
    setFormError('addSpoolError', AMS_FULL_MSG);
    return;
  }
  const newId = spools.length ? Math.max(...spools.map(s => s.id)) + 1 : 1;
  const starting = parseFloat(document.getElementById('as-starting').value);
  const remainingRaw = document.getElementById('as-remaining').value;

  spools.push({
    id: newId,
    brand: document.getElementById('as-brand').value.trim(),
    color: document.getElementById('as-color').value.trim(),
    type: document.getElementById('as-type').value.trim(),
    status: document.getElementById('as-status').value,
    dateLoaded: document.getElementById('as-date-loaded').value || null,
    dateCompleted: document.getElementById('as-date-completed').value || null,
    startingVolumeG: starting,
    remainingG: remainingRaw !== '' ? parseFloat(remainingRaw) : starting,
    numberOfPrints: 0,
    extrasOnShelf: 0,
  });

  saveSpools(spools);
  closeModal();
  renderInventory();
  renderAMS();
  renderRegisterForm();
}

// --- Edit Spool ---
function openEditSpoolModal(spoolId) {
  const spools = loadSpools();
  const s = spools.find(sp => sp.id === spoolId);
  if (!s) return;

  const statusOpts = ['Closed/New', 'Open', 'Loaded', 'Finished']
    .map(st => `<option value="${st}"${s.status === st ? ' selected' : ''}>${st}</option>`)
    .join('');

  openModal('Edit Spool', `
    <form id="editSpoolForm" class="modal-form">
      <div class="field-row">
        <div class="field">
          <label for="es-brand">Brand <span class="required">*</span></label>
          <input type="text" id="es-brand" required value="${escHtml(s.brand)}" />
        </div>
        <div class="field">
          <label for="es-color">Color <span class="required">*</span></label>
          <input type="text" id="es-color" required value="${escHtml(s.color)}" />
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="es-type">Type <span class="required">*</span></label>
          <input type="text" id="es-type" required value="${escHtml(s.type)}" />
        </div>
        <div class="field">
          <label for="es-status">Status</label>
          <select id="es-status" class="select-input">${statusOpts}</select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="es-starting">Starting volume (g) <span class="required">*</span></label>
          <input type="number" id="es-starting" required min="1" step="1" value="${s.startingVolumeG}" />
        </div>
        <div class="field">
          <label for="es-remaining">Remaining (g)</label>
          <input type="number" id="es-remaining" step="0.01" value="${s.remainingG}" />
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="es-prints">Number of prints</label>
          <input type="number" id="es-prints" min="0" step="1" value="${s.numberOfPrints}" />
        </div>
        <div class="field"></div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="es-date-loaded">Date loaded</label>
          <input type="date" id="es-date-loaded" value="${s.dateLoaded || ''}" />
        </div>
        <div class="field">
          <label for="es-date-completed">Date completed</label>
          <input type="date" id="es-date-completed" value="${s.dateCompleted || ''}" />
        </div>
      </div>
      <div id="editSpoolError" class="form-error hidden" role="alert"></div>
      <div class="modal-actions modal-actions--split">
        <button type="button" class="btn-danger-ghost" onclick="openDeleteSpoolConfirm(${spoolId})">Delete Spool</button>
        <div class="modal-actions__right">
          <button type="button" class="btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn-primary">Save Changes</button>
        </div>
      </div>
    </form>
  `);

  // Auto-fill dates when status changes, but never overwrite existing values
  document.getElementById('es-status').addEventListener('change', e => {
    const st = e.target.value;
    const loaded = document.getElementById('es-date-loaded');
    const completed = document.getElementById('es-date-completed');
    if ((st === 'Loaded' || st === 'Open') && !loaded.value) loaded.value = todayISO();
    if (st === 'Finished' && !completed.value) completed.value = todayISO();
  });

  document.getElementById('editSpoolForm').addEventListener('submit', e => handleEditSpool(e, spoolId));
}

function handleEditSpool(e, spoolId) {
  e.preventDefault();
  const spools = loadSpools();
  const s = spools.find(sp => sp.id === spoolId);
  if (!s) { closeModal(); return; }

  if (document.getElementById('es-status').value === 'Loaded' && s.status !== 'Loaded' && loadedCount(spools, s.id) >= AMS_SLOT_COUNT) {
    setFormError('editSpoolError', AMS_FULL_MSG);
    return;
  }

  s.brand    = document.getElementById('es-brand').value.trim();
  s.color    = document.getElementById('es-color').value.trim();
  s.type     = document.getElementById('es-type').value.trim();
  s.status   = document.getElementById('es-status').value;
  s.startingVolumeG = parseFloat(document.getElementById('es-starting').value);
  s.remainingG      = parseFloat(document.getElementById('es-remaining').value);
  s.numberOfPrints  = parseInt(document.getElementById('es-prints').value, 10) || 0;
  s.dateLoaded      = document.getElementById('es-date-loaded').value || null;
  s.dateCompleted   = document.getElementById('es-date-completed').value || null;

  saveSpools(spools);
  closeModal();
  renderAMS();
  renderInventory();
  renderRegisterForm();
}

function openDeleteSpoolConfirm(spoolId) {
  const s = loadSpools().find(sp => sp.id === spoolId);
  if (!s) { closeModal(); return; }

  openModal('Delete Spool', `
    <p>Permanently delete <strong>${escHtml(label(s))}</strong>?</p>
    <p class="modal-note">Prints that used this spool will remain in the log but won't show its name.</p>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn-danger" onclick="executeDeleteSpool(${spoolId})">Delete</button>
    </div>
  `);
}

function executeDeleteSpool(spoolId) {
  saveSpools(loadSpools().filter(s => s.id !== spoolId));
  closeModal();
  renderAMS();
  renderInventory();
  renderRegisterForm();
}

// --- Edit Print ---
function openEditPrintModal(printId) {
  const prints = loadPrints();
  const spools = loadSpools();
  const p = prints.find(pr => pr.id === printId);
  if (!p) return;

  const map = byId(spools);

  // Existing usage as a quick lookup: spoolId -> grams
  const usageById = {};
  p.usage.forEach(u => { usageById[u.spoolId] = u.grams; });

  // Spools to show in the checklist: active spools + any spool currently in this
  // print's usage (so Finished spools used historically still appear).
  const statusOrder = { 'Loaded': 0, 'Open': 1, 'Closed/New': 2, 'Finished': 3 };
  const includeIds = new Set(p.usage.map(u => u.spoolId));
  const choices = spools
    .filter(s => s.status !== 'Finished' || includeIds.has(s.id))
    .sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9));

  // Build the checklist grouped by AMS / Shelf / Finished
  let checklistHtml = '';
  let lastGroup = null;
  choices.forEach(s => {
    let group;
    if (s.status === 'Loaded') group = 'In AMS';
    else if (s.status === 'Finished') group = 'Finished (historical)';
    else group = 'Shelf';
    if (group !== lastGroup) {
      checklistHtml += `<div class="checklist-group">${group}</div>`;
      lastGroup = group;
    }
    const checked = includeIds.has(s.id);
    const grams = checked ? usageById[s.id] : '';
    checklistHtml += `
      <label class="spool-check-row">
        <input type="checkbox" class="spool-cb ep-spool-cb" data-spool-id="${s.id}"${checked ? ' checked' : ''}>
        <span class="spool-label">${escHtml(label(s))} <span class="muted">(${fmtG(s.remainingG)} left)</span></span>
        <input type="number" class="grams-input" step="0.1" min="0.1" value="${grams}"${checked ? '' : ' disabled'} placeholder="g">
      </label>
    `;
  });

  if (!checklistHtml) {
    checklistHtml = '<p class="muted" style="padding:0.75rem">No spools available.</p>';
  }

  openModal('Edit Print', `
    <form id="editPrintForm" class="modal-form">
      <div class="field-row">
        <div class="field">
          <label for="ep-date">Date <span class="required">*</span></label>
          <input type="date" id="ep-date" required value="${p.date || ''}" />
        </div>
        <div class="field">
          <label for="ep-savings">Retail value saved <span class="muted">($)</span></label>
          <input type="number" id="ep-savings" step="0.01" min="0" value="${p.savingsUSD != null ? p.savingsUSD : ''}" />
        </div>
      </div>
      <div class="field">
        <label for="ep-item">Item name <span class="required">*</span></label>
        <input type="text" id="ep-item" required value="${escHtml(p.item)}" />
      </div>
      <div class="field">
        <label>Filaments used</label>
        <div class="spool-checklist" id="ep-checklist">${checklistHtml}</div>
      </div>
      <div id="editPrintError" class="form-error hidden" role="alert"></div>
      <div class="modal-actions modal-actions--split">
        <button type="button" class="btn-danger-ghost" onclick="openDeletePrintModal(${printId})">Delete Print</button>
        <div class="modal-actions__right">
          <button type="button" class="btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn-primary">Save Changes</button>
        </div>
      </div>
    </form>
  `);

  // Toggle grams input enabled state with the checkbox
  document.getElementById('ep-checklist').querySelectorAll('.ep-spool-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      const gi = cb.closest('.spool-check-row').querySelector('.grams-input');
      gi.disabled = !cb.checked;
      if (!cb.checked) { gi.value = ''; gi.classList.remove('input-error'); }
      else gi.focus();
    });
  });

  document.getElementById('editPrintForm').addEventListener('submit', e => handleEditPrint(e, printId));
}

function handleEditPrint(e, printId) {
  e.preventDefault();
  const prints = loadPrints();
  const spools = loadSpools();
  const p = prints.find(pr => pr.id === printId);
  if (!p) { closeModal(); return; }

  // Validate every checked spool has grams > 0
  let invalid = false;
  const newUsage = [];
  document.querySelectorAll('#ep-checklist .ep-spool-cb:checked').forEach(cb => {
    const gi = cb.closest('.spool-check-row').querySelector('.grams-input');
    const g = parseFloat(gi.value);
    if (!gi.value || isNaN(g) || g <= 0) {
      gi.classList.add('input-error');
      invalid = true;
    } else {
      gi.classList.remove('input-error');
      newUsage.push({ spoolId: parseInt(cb.dataset.spoolId, 10), grams: g });
    }
  });
  if (invalid) { setFormError('editPrintError', 'Enter grams for every checked filament.'); return; }
  setFormError('editPrintError', '');

  // 1. Revert old usage on spools (add grams back, decrement print count)
  p.usage.forEach(u => {
    const s = spools.find(sp => sp.id === u.spoolId);
    if (s) {
      s.remainingG = parseFloat((s.remainingG + u.grams).toFixed(2));
      s.numberOfPrints = Math.max(0, s.numberOfPrints - 1);
    }
  });

  // 2. Apply new usage (subtract grams, increment print count)
  newUsage.forEach(u => {
    const s = spools.find(sp => sp.id === u.spoolId);
    if (s) {
      s.remainingG = parseFloat((s.remainingG - u.grams).toFixed(2));
      s.numberOfPrints++;
    }
  });

  // 3. Update print record
  p.date = document.getElementById('ep-date').value || p.date;
  p.item = document.getElementById('ep-item').value.trim();
  const savingsRaw = document.getElementById('ep-savings').value;
  p.savingsUSD = savingsRaw !== '' ? parseFloat(savingsRaw) : null;
  p.usage = newUsage;

  saveSpools(spools);
  savePrints(prints);
  closeModal();
  renderAMS();
  renderInventory();
  renderPrints();
  renderRegisterForm();
}

// --- Delete Print ---
let _deletePrintId = null;

function openDeletePrintModal(printId) {
  _deletePrintId = printId;
  const prints = loadPrints();
  const spools = loadSpools();
  const p = prints.find(pr => pr.id === printId);
  if (!p) return;

  const map = byId(spools);
  const returnLines = p.usage.map(u => {
    const s = map[u.spoolId];
    return `<li>+${u.grams}g → ${s ? label(s) : 'spool ' + u.spoolId}</li>`;
  }).join('');

  openModal('Delete Print', `
    <p>Delete <strong>${p.item}</strong> (${fmtDate(p.date)})?</p>
    ${p.usage.length
      ? `<p style="margin-bottom:0.25rem">Filament will be returned to:</p><ul class="return-list">${returnLines}</ul>`
      : '<p class="modal-note">No filament usage was logged for this print.</p>'}
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn-danger" onclick="confirmDeletePrint()">Delete &amp; Return Filament</button>
    </div>
  `);
}

function confirmDeletePrint() {
  const prints = loadPrints();
  const spools = loadSpools();
  const p = prints.find(pr => pr.id === _deletePrintId);
  if (!p) { closeModal(); return; }

  p.usage.forEach(u => {
    const s = spools.find(sp => sp.id === u.spoolId);
    if (s) {
      s.remainingG = parseFloat((s.remainingG + u.grams).toFixed(2));
      s.numberOfPrints = Math.max(0, s.numberOfPrints - 1);
    }
  });

  saveSpools(spools);
  savePrints(prints.filter(pr => pr.id !== _deletePrintId));
  closeModal();
  renderAMS();
  renderInventory();
  renderPrints();
  renderRegisterForm();
}

// --- Stats ---
function getMondayKey(dateStr) {
  const d = new Date(dateStr + 'T00:00');
  const dow = d.getDay();
  d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow));
  return d.toISOString().slice(0, 10);
}

function statCard(lbl, value) {
  return `<div class="card stat-card"><div class="stat-value">${value}</div><div class="stat-label">${lbl}</div></div>`;
}

function horizontalBars(dataObj) {
  const entries = Object.entries(dataObj).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return '<p class="muted" style="font-size:0.85rem;margin:0">No data yet.</p>';
  const max = entries[0][1] || 1;
  return entries.map(([name, grams]) => `
    <div class="hbar-row">
      <span class="hbar-label">${escHtml(name)}</span>
      <div class="hbar-track"><div class="hbar-fill" style="width:${(grams / max * 100).toFixed(1)}%"></div></div>
      <span class="hbar-value">${grams.toFixed(1)}g</span>
    </div>
  `).join('');
}

function weeklyBars(weeklyData) {
  const weeks = Object.keys(weeklyData).sort();
  if (!weeks.length) return '<p class="muted" style="font-size:0.85rem;margin:0">No prints yet.</p>';
  const maxG = Math.max(...weeks.map(w => weeklyData[w].grams)) || 1;
  return `<div class="vbar-chart">${weeks.map(w => {
    const { grams, count } = weeklyData[w];
    const h = (grams / maxG * 100).toFixed(1);
    const wkLabel = new Date(w + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return `
      <div class="vbar-col">
        <div class="vbar-meta">${count} print${count !== 1 ? 's' : ''}</div>
        <div class="vbar-track-wrap"><div class="vbar-fill" style="height:${h}%"></div></div>
        <div class="vbar-grams">${grams.toFixed(0)}g</div>
        <div class="vbar-label">${wkLabel}</div>
      </div>
    `;
  }).join('')}</div>`;
}

function renderStats() {
  const prints = loadPrints();
  const spools = loadSpools();
  const map = byId(spools);

  // Aggregate usage across all prints
  let totalGrams = 0;
  let totalSavings = 0;
  const gramsBySpoolId = {};
  prints.forEach(p => {
    totalSavings += p.savingsUSD || 0;
    p.usage.forEach(u => {
      totalGrams += u.grams;
      gramsBySpoolId[u.spoolId] = (gramsBySpoolId[u.spoolId] || 0) + u.grams;
    });
  });

  // Roll up by brand and material type
  const gramsByBrand = {};
  const gramsByType  = {};
  Object.entries(gramsBySpoolId).forEach(([id, g]) => {
    const s = map[id];
    const brand = s ? s.brand : 'Unknown';
    const type  = s ? s.type  : 'Unknown';
    gramsByBrand[brand] = (gramsByBrand[brand] || 0) + g;
    gramsByType[type]   = (gramsByType[type]   || 0) + g;
  });

  // Remaining filament across active spools (floor at 0 — ignore negative)
  const totalRemaining = spools
    .filter(s => s.status !== 'Finished')
    .reduce((sum, s) => sum + Math.max(0, s.remainingG), 0);

  // Weekly print activity
  const weekly = {};
  prints.forEach(p => {
    const k = getMondayKey(p.date);
    if (!weekly[k]) weekly[k] = { grams: 0, count: 0 };
    p.usage.forEach(u => { weekly[k].grams += u.grams; });
    weekly[k].count++;
  });

  document.getElementById('statsContent').innerHTML = `
    <div class="stats-grid">
      ${statCard('Prints Logged', prints.length)}
      ${statCard('Filament Used', totalGrams.toFixed(1) + 'g')}
      ${statCard('Retail Value Saved', '$' + totalSavings.toFixed(2))}
      ${statCard('Remaining (active spools)', totalRemaining.toFixed(1) + 'g')}
    </div>
    <div class="stats-row">
      <div class="card">
        <h3 class="stats-section-title">Grams Used by Brand</h3>
        ${horizontalBars(gramsByBrand)}
      </div>
      <div class="card">
        <h3 class="stats-section-title">Grams Used by Material</h3>
        ${horizontalBars(gramsByType)}
      </div>
    </div>
    <div class="card">
      <h3 class="stats-section-title">Weekly Activity</h3>
      ${weeklyBars(weekly)}
    </div>
  `;
}

// --- Register Print ---
function renderRegisterForm() {
  const spools = loadSpools();
  const statusOrder = { 'Loaded': 0, 'Open': 1, 'Closed/New': 2 };
  const active = spools
    .filter(s => s.status !== 'Finished')
    .sort((a, b) => (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3) || (a.amsSlot ?? 0) - (b.amsSlot ?? 0));

  const container = document.getElementById('spoolChecklist');
  container.innerHTML = '';

  let lastGroup = null;
  active.forEach(s => {
    const group = s.status === 'Loaded' ? 'In AMS' : 'Shelf';
    if (group !== lastGroup) {
      const sep = document.createElement('div');
      sep.className = 'checklist-group';
      sep.textContent = group;
      container.appendChild(sep);
      lastGroup = group;
    }

    const row = document.createElement('label');
    row.className = 'spool-check-row';
    row.innerHTML = `
      <input type="checkbox" class="spool-cb" data-spool-id="${s.id}" autocomplete="off">
      <span class="spool-label">${s.status === 'Loaded' && s.amsSlot ? `<span class="muted">Slot ${s.amsSlot}</span> ` : ''}${label(s)} <span class="muted">(${fmtG(s.remainingG)} left)</span> ${lowBadge(s)}</span>
      <input type="number" class="grams-input" disabled placeholder="g" step="0.1" min="0.1" autocomplete="off">
    `;
    container.appendChild(row);
  });

  // Enable grams input when spool is checked; disable + clear when unchecked
  container.querySelectorAll('.spool-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      const gi = cb.closest('.spool-check-row').querySelector('.grams-input');
      gi.disabled = !cb.checked;
      if (!cb.checked) gi.value = '';
      else gi.focus();
      updateRegisterSummary();
    });
  });
  container.querySelectorAll('.grams-input').forEach(gi => gi.addEventListener('input', updateRegisterSummary));
  updateRegisterSummary();
}

// Shows exactly what will be saved, so a stray checked spool is visible before Log Print.
function updateRegisterSummary() {
  setFormError('registerError', '');
  const map = byId(loadSpools());
  const parts = [...document.querySelectorAll('.spool-cb:checked')].map(cb => {
    const s = map[parseInt(cb.dataset.spoolId, 10)];
    const g = cb.closest('.spool-check-row').querySelector('.grams-input').value;
    return `${s ? label(s) : 'spool ' + cb.dataset.spoolId} ${g ? g + 'g' : '(enter grams)'}`;
  });
  const over = [...document.querySelectorAll('.spool-cb:checked')].map(cb => {
    const s = map[parseInt(cb.dataset.spoolId, 10)];
    const g = parseFloat(cb.closest('.spool-check-row').querySelector('.grams-input').value);
    return s && g > s.remainingG ? `${label(s)} has only ${fmtG(s.remainingG)} left` : null;
  }).filter(Boolean);
  const warn = over.length ? ` ⚠ ${over.join('; ')} — it will go negative.` : '';
  document.getElementById('registerSummary').textContent = (parts.length ? `Will save: ${parts.join(' · ')}` : 'No filament selected.') + warn;
}

// Explicitly clears every field; does not rely on form.reset() or browser form-state restore.
function clearRegisterForm() {
  document.getElementById('itemName').value = '';
  document.getElementById('savingsInput').value = '';
  document.getElementById('printDate').value = todayISO();
  setFormError('registerError', '');
  document.querySelectorAll('.spool-cb').forEach(cb => { cb.checked = false; });
  document.querySelectorAll('.grams-input').forEach(gi => { gi.value = ''; gi.disabled = true; gi.classList.remove('input-error'); });
  updateRegisterSummary();
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  const itemName = document.getElementById('itemName').value.trim();
  const savingsRaw = document.getElementById('savingsInput').value;
  const savings = savingsRaw !== '' ? parseFloat(savingsRaw) : null;

  // Validate: any checked spool must have grams > 0
  let invalid = false;
  document.querySelectorAll('.spool-cb:checked').forEach(cb => {
    const gi = cb.closest('.spool-check-row').querySelector('.grams-input');
    if (!gi.value || parseFloat(gi.value) <= 0) {
      gi.classList.add('input-error');
      invalid = true;
    } else {
      gi.classList.remove('input-error');
    }
  });
  if (invalid) { setFormError('registerError', 'Enter grams for every checked filament.'); return; }
  setFormError('registerError', '');

  // Build usage array
  const usage = [];
  document.querySelectorAll('.spool-cb:checked').forEach(cb => {
    usage.push({ spoolId: parseInt(cb.dataset.spoolId, 10), grams: parseFloat(cb.closest('.spool-check-row').querySelector('.grams-input').value) });
  });

  // Save new print
  const prints = loadPrints();
  const newId = prints.length ? Math.max(...prints.map(p => p.id)) + 1 : 1;
  prints.push({ id: newId, date: document.getElementById('printDate').value || todayISO(), item: itemName, savingsUSD: savings, usage });
  savePrints(prints);

  // Update spool remaining + print count
  const spools = loadSpools();
  usage.forEach(u => {
    const s = spools.find(sp => sp.id === u.spoolId);
    if (s) {
      s.remainingG = parseFloat((s.remainingG - u.grams).toFixed(2));
      s.numberOfPrints++;
    }
  });
  saveSpools(spools);

  // Clear the form first so a rendering error below can never leave old entries checked
  const savedSummary = usage.map(u => { const s = spools.find(sp => sp.id === u.spoolId); return `${s ? label(s) : 'spool ' + u.spoolId} ${u.grams}g`; }).join(', ');
  clearRegisterForm();

  // Re-render all views so they reflect the new data
  renderAMS();
  renderInventory();
  renderPrints();
  renderRegisterForm();
  clearRegisterForm();

  // Show confirmation (with warning if any spool ran out)
  const spoolsAfter = loadSpools();
  const exhausted = usage
    .map(u => spoolsAfter.find(sp => sp.id === u.spoolId))
    .filter(s => s && s.status !== 'Finished' && s.remainingG <= 0);

  const msg = document.getElementById('successMsg');
  if (exhausted.length) {
    const names = exhausted.map(label).join(', ');
    msg.textContent = `Print logged: ${itemName} — ${savedSummary}. ⚠ ${names} ${exhausted.length > 1 ? 'are' : 'is'} at 0g or below — open Inventory to mark ${exhausted.length > 1 ? 'them' : 'it'} Finished.`;
    msg.classList.add('success-msg--warn');
  } else {
    msg.textContent = `Print logged: ${itemName} — ${savedSummary || 'no filament'}.`;
    msg.classList.remove('success-msg--warn');
  }
  msg.classList.remove('hidden');
  setTimeout(() => msg.classList.add('hidden'), 6000);
}

// --- Init ---
document.getElementById('todayDate').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
});

seedIfNeeded();
renderAMS();
renderInventory();
renderPrints();
renderStats();
renderRegisterForm();
document.getElementById('printDate').value = todayISO();

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    switchTab(btn.dataset.tab);
    if (btn.dataset.tab === 'stats') renderStats();
  });
});

document.getElementById('registerForm').addEventListener('submit', handleRegisterSubmit);
document.getElementById('addSpoolBtn').addEventListener('click', openAddSpoolModal);
document.getElementById('exportBtn').addEventListener('click', exportData);
document.getElementById('importFile').addEventListener('change', e => {
  handleImportFile(e.target.files[0]);
  e.target.value = ''; // reset so the same file can be re-imported if needed
});

// AMS grid: Swap button + drag-to-reorder (delegated; the grid is rebuilt on every render)
const amsGridEl = document.getElementById('amsGrid');
let _dragFromSlot = null;
amsGridEl.addEventListener('click', e => {
  const btn = e.target.closest('.btn-swap');
  if (btn) { openSwapModal(parseInt(btn.dataset.spoolId, 10)); return; }
  const loadBtn = e.target.closest('.btn-load');
  if (loadBtn) openLoadModal(parseInt(loadBtn.dataset.slot, 10));
});
amsGridEl.addEventListener('dragstart', e => {
  const card = e.target.closest('.slot--filled');
  if (!card) return;
  _dragFromSlot = parseInt(card.dataset.slot, 10);
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(_dragFromSlot));
  card.classList.add('slot--dragging');
});
amsGridEl.addEventListener('dragover', e => {
  if (_dragFromSlot == null) return;
  const slot = e.target.closest('.slot');
  if (!slot) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  amsGridEl.querySelectorAll('.slot--drop-target').forEach(el => { if (el !== slot) el.classList.remove('slot--drop-target'); });
  if (parseInt(slot.dataset.slot, 10) !== _dragFromSlot) slot.classList.add('slot--drop-target');
});
amsGridEl.addEventListener('drop', e => {
  const slot = e.target.closest('.slot');
  if (!slot || _dragFromSlot == null) return;
  e.preventDefault();
  const from = _dragFromSlot;
  _dragFromSlot = null;
  moveSlot(from, parseInt(slot.dataset.slot, 10));
});
amsGridEl.addEventListener('dragend', () => {
  _dragFromSlot = null;
  amsGridEl.querySelectorAll('.slot--dragging, .slot--drop-target').forEach(el => el.classList.remove('slot--dragging', 'slot--drop-target'));
});

// Inventory edit buttons (delegated)
document.querySelector('#inventoryTable tbody').addEventListener('click', e => {
  const btn = e.target.closest('.btn-edit');
  if (btn) openEditSpoolModal(parseInt(btn.dataset.spoolId, 10));
});

// Print log row buttons — Edit + Delete (delegated, rows re-render on change)
document.querySelector('#printsTable tbody').addEventListener('click', e => {
  const editBtn = e.target.closest('.btn-edit');
  if (editBtn) { openEditPrintModal(parseInt(editBtn.dataset.printId, 10)); return; }
  const delBtn = e.target.closest('.btn-del');
  if (delBtn) openDeletePrintModal(parseInt(delBtn.dataset.printId, 10));
});

// Print log search box (live filter)
const printsSearchEl = document.getElementById('printsSearch');
const printsSearchClearEl = document.getElementById('printsSearchClear');
printsSearchEl.addEventListener('input', e => {
  _printSearch = e.target.value;
  printsSearchClearEl.classList.toggle('hidden', !_printSearch);
  renderPrints();
});
printsSearchClearEl.addEventListener('click', () => {
  _printSearch = '';
  printsSearchEl.value = '';
  printsSearchClearEl.classList.add('hidden');
  renderPrints();
  printsSearchEl.focus();
});

// Print log sortable headers — click to sort, click active column again to flip direction
document.querySelectorAll('#printsTable .th-sort').forEach(th => {
  th.addEventListener('click', () => {
    const key = th.dataset.sortKey;
    if (_printSortKey === key) {
      _printSortDir = _printSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      _printSortKey = key;
      // Sensible defaults: text columns ascend, numeric/date columns descend first
      _printSortDir = (key === 'item') ? 'asc' : 'desc';
    }
    renderPrints();
  });
});

// Inventory sortable headers — click to sort, click active column again to flip direction
const INV_TEXT_KEYS = new Set(['brand', 'color', 'type', 'status']);
document.querySelectorAll('#inventoryTable .th-sort').forEach(th => {
  th.addEventListener('click', () => {
    const key = th.dataset.sortKey;
    if (_invSortKey === key) {
      _invSortDir = _invSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      _invSortKey = key;
      // Text/status columns ascend first; numeric and date columns descend first (most recent / largest on top)
      _invSortDir = INV_TEXT_KEYS.has(key) ? 'asc' : 'desc';
    }
    renderInventory();
  });
});

// Modal: close on ✕ button, click outside the box, or Escape key
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

console.log('Filament Dashboard loaded.', { spools: loadSpools().length, prints: loadPrints().length });
