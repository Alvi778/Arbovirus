/* =========================================================
   ARBOVIRUS ADMIN — in-memory data store.
   No backend is wired up: everything here resets on reload.
   Swap the store functions for real API calls to persist data.
   ========================================================= */

let uid = 1000;
const nextId = () => uid++;

const store = {
  shows: [
    { id: nextId(), date: '2026-09-26', city: 'Dhaka, Bangladesh', venue: 'Venue Name', time: '8:00 PM', status: 'upcoming' },
    { id: nextId(), date: '2026-11-14', city: 'Chattogram, Bangladesh', venue: 'DC Hill Ground', time: '7:30 PM', status: 'upcoming' },
    { id: nextId(), date: '2026-03-02', city: 'Dhaka, Bangladesh', venue: 'Army Stadium', time: '6:00 PM', status: 'done' },
  ],
  albums: [
    { id: nextId(), title: '64m 53s', year: 2006, type: 'Album' },
    { id: nextId(), title: 'Montobbo Nishproyojon', year: 2013, type: 'Album' },
    { id: nextId(), title: 'Bishesh Droshtobyo', year: 2017, type: 'Album' },
    { id: nextId(), title: 'Otopor', year: 2019, type: 'EP' },
  ],
  products: [
    { id: nextId(), name: 'Classic Logo Tee', category: 'Apparel', price: 850, inStock: true },
    { id: nextId(), name: 'Blackout Hoodie', category: 'Apparel', price: 1650, inStock: true },
    { id: nextId(), name: 'Live Poster', category: 'Print', price: 450, inStock: false },
  ],
  media: [
    { id: nextId(), label: 'LIVE ARCHIVE', size: 'tall' },
    { id: nextId(), label: 'BACKSTAGE', size: 'normal' },
    { id: nextId(), label: 'ON STAGE', size: 'normal' },
    { id: nextId(), label: 'WATCH / LISTEN / REPEAT', size: 'wide' },
  ],
  bookings: [
    { id: nextId(), name: 'Rafiq Hossain', org: 'North South University', email: 'events@nsu.example', phone: '+8801XXXXXXXXX', date: '2026-10-18', type: 'University Event', details: 'Annual cultural fest, main stage closing slot, expecting 3000+ attendees.', status: 'standby', submitted: '2026-08-14' },
    { id: nextId(), name: 'Ayesha Karim', org: 'Chillout Festival', email: 'booking@chillout.example', phone: '+8801XXXXXXXXX', date: '2026-12-05', type: 'Festival', details: 'Looking for a 45-minute headline set, backline provided.', status: 'contacted', submitted: '2026-08-09' },
    { id: nextId(), name: 'Tanvir Ahmed', org: 'Personal', email: 'tanvir@example.com', phone: '', date: '2026-09-01', type: 'Corporate / Brand', details: 'Product launch afterparty, small venue, 200 guests.', status: 'confirmed', submitted: '2026-07-30' },
  ],
  subscribers: [
    { id: nextId(), email: 'listener01@example.com', date: '2026-08-01' },
    { id: nextId(), email: 'fanclub@example.com', date: '2026-08-05' },
    { id: nextId(), email: 'noisemaker@example.com', date: '2026-08-12' },
    { id: nextId(), email: 'underground.ears@example.com', date: '2026-08-18' },
  ],
  content: {
    eyebrow: 'DHAKA / BANGLADESH / EST. 2001',
    headline: 'THE EPIDEMIC CONTINUES.',
    heroCopy: 'Alternative rock from the underground. Music, movement, noise and everything in between.',
    about: "Formed in Dhaka in 2001, Arbovirus became one of Bangladesh's defining alternative rock acts. The band's catalogue crosses alternative rock, metal and experimental textures while keeping Bangla songwriting at its core.",
    timeline: [
      { year: '2001', label: 'Formation' },
      { year: '2006', label: '64m 53s' },
      { year: '2013', label: 'Montobbo Nishproyojon' },
      { year: '2017', label: 'Bishesh Droshtobyo' },
      { year: '2019', label: 'Otopor' },
      { year: '2025+', label: 'The next chapter' },
    ],
  },
};

/* ---------- helpers ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function confirmDelete(label) {
  return window.confirm(`Remove ${label}? This can't be undone.`);
}

/* ---------- navigation ---------- */
const sectionMeta = {
  dashboard: { title: 'Dashboard', eyebrow: 'Overview' },
  shows: { title: 'Shows', eyebrow: 'Operations', add: 'Show' },
  bookings: { title: 'Booking requests', eyebrow: 'Operations' },
  music: { title: 'Music', eyebrow: 'Catalogue', add: 'Release' },
  merch: { title: 'Merch', eyebrow: 'Catalogue', add: 'Product' },
  media: { title: 'Media', eyebrow: 'Catalogue', add: 'Media card' },
  newsletter: { title: 'Newsletter', eyebrow: 'Audience' },
  content: { title: 'Site content', eyebrow: 'Site' },
};

let currentSection = 'dashboard';

function goToSection(name) {
  currentSection = name;
  $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.section === name));
  $$('.panel').forEach(p => p.classList.toggle('active', p.id === `section-${name}`));

  const meta = sectionMeta[name];
  $('#topbarTitle').textContent = meta.title;
  $('#topbarEyebrow').textContent = meta.eyebrow.toUpperCase();

  const addBtn = $('#addBtn');
  if (meta.add) {
    addBtn.style.display = '';
    addBtn.textContent = `+ Add ${meta.add}`;
  } else {
    addBtn.style.display = 'none';
  }

  $('#globalSearch').value = '';
  renderAll();
}

$('#sideNav').addEventListener('click', (e) => {
  const link = e.target.closest('.nav-link');
  if (!link) return;
  e.preventDefault();
  goToSection(link.dataset.section);
});

$('#globalSearch').addEventListener('input', renderAll);

/* ---------- render dispatch ---------- */
function renderAll() {
  renderNavCounts();
  if (currentSection === 'dashboard') renderDashboard();
  if (currentSection === 'shows') renderShows();
  if (currentSection === 'bookings') renderBookings();
  if (currentSection === 'music') renderMusic();
  if (currentSection === 'merch') renderMerch();
  if (currentSection === 'media') renderMedia();
  if (currentSection === 'newsletter') renderNewsletter();
}

function renderNavCounts() {
  $('#countShows').textContent = store.shows.filter(s => s.status === 'upcoming').length;
  $('#countBookings').textContent = store.bookings.filter(b => b.status === 'standby').length;
  $('#countSubs').textContent = store.subscribers.length;
}

function searchTerm() {
  return $('#globalSearch').value.trim().toLowerCase();
}

/* ---------- DASHBOARD ---------- */
function renderDashboard() {
  $('#statShows').textContent = store.shows.filter(s => s.status === 'upcoming').length;
  $('#statBookings').textContent = store.bookings.filter(b => b.status === 'standby').length;
  $('#statSubs').textContent = store.subscribers.length;
  $('#statProducts').textContent = store.products.length;

  const upcoming = store.shows.filter(s => s.status === 'upcoming').sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  $('#dashNextShow').innerHTML = next ? `
    <p class="nsb-date">${formatDate(next.date)}</p>
    <p class="nsb-venue">${next.venue} · ${next.city}</p>
    <p class="nsb-meta">${next.time}</p>
  ` : `<p class="nsb-meta">No upcoming shows scheduled.</p>`;

  const recent = [...store.bookings].sort((a, b) => b.submitted.localeCompare(a.submitted)).slice(0, 5);
  $('#dashRecentBookings').innerHTML = recent.length ? recent.map(b => `
    <div class="mini-list-item">
      <div>
        <p class="mli-name">${escapeHtml(b.name)}</p>
        <p class="mli-sub">${escapeHtml(b.type)} · ${formatDate(b.submitted)}</p>
      </div>
      ${statusPill(b.status)}
    </div>
  `).join('') : `<p class="mli-sub">No booking requests yet.</p>`;
}

/* ---------- SHOWS ---------- */
function renderShows() {
  const term = searchTerm();
  const rows = store.shows
    .filter(s => !term || `${s.city} ${s.venue}`.toLowerCase().includes(term))
    .sort((a, b) => a.date.localeCompare(b.date));

  $('#showsBody').innerHTML = rows.map(s => `
    <tr>
      <td class="cell-mono">${formatDate(s.date)}</td>
      <td class="cell-strong">${escapeHtml(s.city)}</td>
      <td>${escapeHtml(s.venue)}</td>
      <td class="cell-mono">${escapeHtml(s.time || '—')}</td>
      <td>${showStatusPill(s.status)}</td>
      <td class="actions">
        <button class="icon-btn" data-edit-show="${s.id}" aria-label="Edit">✎</button>
        <button class="icon-btn danger" data-del-show="${s.id}" aria-label="Delete">🗑</button>
      </td>
    </tr>
  `).join('');

  $('#showsEmpty').hidden = rows.length !== 0;
}

function showStatusPill(status) {
  const map = { upcoming: ['pill-upcoming', 'Upcoming'], 'sold-out': ['pill-sold-out', 'Sold out'], done: ['pill-done', 'Done'] };
  const [cls, label] = map[status] || map.upcoming;
  return `<span class="pill ${cls}">${label}</span>`;
}

$('#showsBody').addEventListener('click', (e) => {
  const editId = e.target.closest('[data-edit-show]')?.dataset.editShow;
  const delId = e.target.closest('[data-del-show]')?.dataset.delShow;
  if (editId) openShowModal(store.shows.find(s => s.id == editId));
  if (delId) {
    const show = store.shows.find(s => s.id == delId);
    if (confirmDelete(`${show.city} — ${formatDate(show.date)}`)) {
      store.shows = store.shows.filter(s => s.id != delId);
      renderAll();
      toast('Show removed');
    }
  }
});

function openShowModal(show) {
  openModal({
    title: show ? 'Edit show' : 'Add show',
    fields: [
      { name: 'date', label: 'Date', type: 'date', value: show?.date, required: true },
      { name: 'city', label: 'City', type: 'text', value: show?.city, required: true, placeholder: 'Dhaka, Bangladesh' },
      { name: 'venue', label: 'Venue', type: 'text', value: show?.venue, placeholder: 'Venue name' },
      { name: 'time', label: 'Time', type: 'text', value: show?.time, placeholder: '8:00 PM' },
      { name: 'status', label: 'Status', type: 'select', value: show?.status || 'upcoming', options: [['upcoming', 'Upcoming'], ['sold-out', 'Sold out'], ['done', 'Done']] },
    ],
    onSubmit: (data) => {
      if (show) {
        Object.assign(show, data);
        toast('Show updated');
      } else {
        store.shows.push({ id: nextId(), ...data });
        toast('Show added');
      }
      renderAll();
    },
  });
}

/* ---------- BOOKINGS ---------- */
function renderBookings() {
  const term = searchTerm();
  const rows = store.bookings
    .filter(b => !term || `${b.name} ${b.org} ${b.type}`.toLowerCase().includes(term))
    .sort((a, b) => b.submitted.localeCompare(a.submitted));

  $('#bookingsList').innerHTML = rows.map(b => `
    <article class="booking-card">
      <div class="booking-top">
        <div>
          <p class="booking-name">${escapeHtml(b.name)}</p>
          <p class="booking-org">${escapeHtml(b.org || 'No organization given')} · ${escapeHtml(b.type)}</p>
        </div>
        ${statusPill(b.status)}
      </div>
      <div class="booking-meta">
        <span>Event date <b>${formatDate(b.date)}</b></span>
        <span>Email <b>${escapeHtml(b.email)}</b></span>
        ${b.phone ? `<span>Phone <b>${escapeHtml(b.phone)}</b></span>` : ''}
        <span>Submitted <b>${formatDate(b.submitted)}</b></span>
      </div>
      ${b.details ? `<div class="booking-details">${escapeHtml(b.details)}</div>` : ''}
      <div class="booking-actions">
        <select class="status-select" data-status-for="${b.id}">
          ${['standby', 'contacted', 'confirmed', 'declined'].map(s => `<option value="${s}" ${s === b.status ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
        </select>
        <button class="icon-btn danger" data-del-booking="${b.id}" aria-label="Delete">🗑</button>
      </div>
    </article>
  `).join('');

  $('#bookingsEmpty').hidden = rows.length !== 0;
}

function statusPill(status) {
  const map = { standby: ['pill-standby', 'Standby'], contacted: ['pill-contacted', 'Contacted'], confirmed: ['pill-confirmed', 'Confirmed'], declined: ['pill-declined', 'Declined'] };
  const [cls, label] = map[status] || map.standby;
  return `<span class="pill ${cls}">${label}</span>`;
}

$('#bookingsList').addEventListener('change', (e) => {
  const id = e.target.dataset.statusFor;
  if (!id) return;
  const b = store.bookings.find(x => x.id == id);
  b.status = e.target.value;
  toast(`Marked as ${b.status}`);
  renderAll();
});

$('#bookingsList').addEventListener('click', (e) => {
  const delId = e.target.closest('[data-del-booking]')?.dataset.delBooking;
  if (delId) {
    const b = store.bookings.find(x => x.id == delId);
    if (confirmDelete(`the request from ${b.name}`)) {
      store.bookings = store.bookings.filter(x => x.id != delId);
      renderAll();
      toast('Booking request removed');
    }
  }
});

/* ---------- MUSIC ---------- */
function renderMusic() {
  const term = searchTerm();
  const rows = store.albums.filter(a => !term || a.title.toLowerCase().includes(term));
  $('#musicBody').innerHTML = rows.map(a => `
    <tr>
      <td class="cell-strong">${escapeHtml(a.title)}</td>
      <td class="cell-mono">${a.year}</td>
      <td>${escapeHtml(a.type)}</td>
      <td class="actions">
        <button class="icon-btn" data-edit-album="${a.id}" aria-label="Edit">✎</button>
        <button class="icon-btn danger" data-del-album="${a.id}" aria-label="Delete">🗑</button>
      </td>
    </tr>
  `).join('');
}

$('#musicBody').addEventListener('click', (e) => {
  const editId = e.target.closest('[data-edit-album]')?.dataset.editAlbum;
  const delId = e.target.closest('[data-del-album]')?.dataset.delAlbum;
  if (editId) openAlbumModal(store.albums.find(a => a.id == editId));
  if (delId) {
    const a = store.albums.find(x => x.id == delId);
    if (confirmDelete(a.title)) {
      store.albums = store.albums.filter(x => x.id != delId);
      renderAll();
      toast('Release removed');
    }
  }
});

function openAlbumModal(album) {
  openModal({
    title: album ? 'Edit release' : 'Add release',
    fields: [
      { name: 'title', label: 'Title', type: 'text', value: album?.title, required: true },
      { name: 'year', label: 'Year', type: 'number', value: album?.year, required: true },
      { name: 'type', label: 'Type', type: 'select', value: album?.type || 'Album', options: [['Album', 'Album'], ['EP', 'EP'], ['Single', 'Single']] },
    ],
    onSubmit: (data) => {
      data.year = Number(data.year);
      if (album) { Object.assign(album, data); toast('Release updated'); }
      else { store.albums.push({ id: nextId(), ...data }); toast('Release added'); }
      renderAll();
    },
  });
}

/* ---------- MERCH ---------- */
function renderMerch() {
  const term = searchTerm();
  const rows = store.products.filter(p => !term || p.name.toLowerCase().includes(term));
  $('#merchBody').innerHTML = rows.map(p => `
    <tr>
      <td class="cell-strong">${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.category)}</td>
      <td class="cell-mono">৳${p.price.toLocaleString()}</td>
      <td><button class="pill ${p.inStock ? 'pill-instock' : 'pill-outstock'}" data-toggle-stock="${p.id}" style="border:0;cursor:pointer">${p.inStock ? 'In stock' : 'Out of stock'}</button></td>
      <td class="actions">
        <button class="icon-btn" data-edit-product="${p.id}" aria-label="Edit">✎</button>
        <button class="icon-btn danger" data-del-product="${p.id}" aria-label="Delete">🗑</button>
      </td>
    </tr>
  `).join('');
}

$('#merchBody').addEventListener('click', (e) => {
  const editId = e.target.closest('[data-edit-product]')?.dataset.editProduct;
  const delId = e.target.closest('[data-del-product]')?.dataset.delProduct;
  const toggleId = e.target.closest('[data-toggle-stock]')?.dataset.toggleStock;
  if (editId) openProductModal(store.products.find(p => p.id == editId));
  if (delId) {
    const p = store.products.find(x => x.id == delId);
    if (confirmDelete(p.name)) {
      store.products = store.products.filter(x => x.id != delId);
      renderAll();
      toast('Product removed');
    }
  }
  if (toggleId) {
    const p = store.products.find(x => x.id == toggleId);
    p.inStock = !p.inStock;
    renderAll();
    toast(`${p.name} marked ${p.inStock ? 'in stock' : 'out of stock'}`);
  }
});

function openProductModal(product) {
  openModal({
    title: product ? 'Edit product' : 'Add product',
    fields: [
      { name: 'name', label: 'Product name', type: 'text', value: product?.name, required: true },
      { name: 'category', label: 'Category', type: 'select', value: product?.category || 'Apparel', options: [['Apparel', 'Apparel'], ['Print', 'Print'], ['Accessory', 'Accessory']] },
      { name: 'price', label: 'Price (৳)', type: 'number', value: product?.price, required: true },
    ],
    onSubmit: (data) => {
      data.price = Number(data.price);
      if (product) { Object.assign(product, data); toast('Product updated'); }
      else { store.products.push({ id: nextId(), inStock: true, ...data }); toast('Product added'); }
      renderAll();
    },
  });
}

/* ---------- MEDIA ---------- */
function renderMedia() {
  $('#mediaGrid').innerHTML = store.media.map(m => `
    <div class="media-manage-card">
      <div class="mmc-preview">${escapeHtml(m.label || 'UNTITLED')}</div>
      <input type="text" value="${escapeHtml(m.label)}" data-media-label="${m.id}" placeholder="Card label">
      <div class="mmc-row">
        <select data-media-size="${m.id}" style="flex:1">
          <option value="normal" ${m.size === 'normal' ? 'selected' : ''}>Normal</option>
          <option value="tall" ${m.size === 'tall' ? 'selected' : ''}>Tall</option>
          <option value="wide" ${m.size === 'wide' ? 'selected' : ''}>Wide</option>
        </select>
        <button class="icon-btn danger" data-del-media="${m.id}" aria-label="Delete">🗑</button>
      </div>
    </div>
  `).join('') + `<div class="media-manage-card" style="align-items:center;justify-content:center;min-height:160px"><button class="btn-ghost" id="addMediaInline">+ Add media card</button></div>`;
}

$('#mediaGrid').addEventListener('input', (e) => {
  const id = e.target.dataset.mediaLabel;
  if (id) {
    const m = store.media.find(x => x.id == id);
    m.label = e.target.value;
    $(`.mmc-preview`, e.target.closest('.media-manage-card')).textContent = e.target.value || 'UNTITLED';
  }
});
$('#mediaGrid').addEventListener('change', (e) => {
  const id = e.target.dataset.mediaSize;
  if (id) {
    store.media.find(x => x.id == id).size = e.target.value;
    toast('Layout updated');
  }
});
$('#mediaGrid').addEventListener('click', (e) => {
  const delId = e.target.closest('[data-del-media]')?.dataset.delMedia;
  if (delId) {
    const m = store.media.find(x => x.id == delId);
    if (confirmDelete(m.label || 'this card')) {
      store.media = store.media.filter(x => x.id != delId);
      renderAll();
      toast('Media card removed');
    }
  }
  if (e.target.id === 'addMediaInline') {
    store.media.push({ id: nextId(), label: 'NEW CARD', size: 'normal' });
    renderAll();
  }
});

/* ---------- NEWSLETTER ---------- */
function renderNewsletter() {
  const term = searchTerm();
  const rows = store.subscribers
    .filter(s => !term || s.email.toLowerCase().includes(term))
    .sort((a, b) => b.date.localeCompare(a.date));

  $('#subsBody').innerHTML = rows.map(s => `
    <tr>
      <td class="cell-strong">${escapeHtml(s.email)}</td>
      <td class="cell-mono">${formatDate(s.date)}</td>
      <td class="actions"><button class="icon-btn danger" data-del-sub="${s.id}" aria-label="Delete">🗑</button></td>
    </tr>
  `).join('');
}

$('#subsBody').addEventListener('click', (e) => {
  const delId = e.target.closest('[data-del-sub]')?.dataset.delSub;
  if (delId) {
    store.subscribers = store.subscribers.filter(x => x.id != delId);
    renderAll();
    toast('Subscriber removed');
  }
});

$('#exportCsvBtn').addEventListener('click', () => {
  const rows = [['email', 'subscribed'], ...store.subscribers.map(s => [s.email, s.date])];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'arbovirus-subscribers.csv';
  a.click();
  URL.revokeObjectURL(url);
  toast('CSV exported');
});

/* ---------- SITE CONTENT ---------- */
function renderContentForm() {
  $('#cf-eyebrow').value = store.content.eyebrow;
  $('#cf-headline').value = store.content.headline;
  $('#cf-herocopy').value = store.content.heroCopy;
  $('#cf-about').value = store.content.about;
  renderTimelineRows();
}

function renderTimelineRows() {
  $('#timelineRows').innerHTML = store.content.timeline.map((t, i) => `
    <div class="timeline-row">
      <input type="text" value="${escapeHtml(t.year)}" data-tl-year="${i}" placeholder="Year">
      <input type="text" value="${escapeHtml(t.label)}" data-tl-label="${i}" placeholder="Milestone">
      <button type="button" class="icon-btn danger" data-tl-del="${i}" aria-label="Remove">🗑</button>
    </div>
  `).join('');
}

$('#timelineRows').addEventListener('input', (e) => {
  const yi = e.target.dataset.tlYear, li = e.target.dataset.tlLabel;
  if (yi !== undefined) store.content.timeline[yi].year = e.target.value;
  if (li !== undefined) store.content.timeline[li].label = e.target.value;
});
$('#timelineRows').addEventListener('click', (e) => {
  const di = e.target.closest('[data-tl-del]')?.dataset.tlDel;
  if (di !== undefined) {
    store.content.timeline.splice(di, 1);
    renderTimelineRows();
  }
});
$('#addTimelineRow').addEventListener('click', () => {
  store.content.timeline.push({ year: '', label: '' });
  renderTimelineRows();
});

$('#contentForm').addEventListener('submit', (e) => {
  e.preventDefault();
  store.content.eyebrow = $('#cf-eyebrow').value;
  store.content.headline = $('#cf-headline').value;
  store.content.heroCopy = $('#cf-herocopy').value;
  store.content.about = $('#cf-about').value;
  toast('Site content saved');
});

/* ---------- MODAL (generic form builder) ---------- */
const overlay = $('#modalOverlay');
const modalForm = $('#modalForm');

function openModal({ title, fields, onSubmit }) {
  $('#modalTitle').textContent = title;
  modalForm.innerHTML = fields.map(f => {
    if (f.type === 'select') {
      return `<label>${f.label}<select name="${f.name}">${f.options.map(([v, l]) => `<option value="${v}" ${v === f.value ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    }
    return `<label>${f.label}<input type="${f.type}" name="${f.name}" value="${f.value ?? ''}" placeholder="${f.placeholder ?? ''}" ${f.required ? 'required' : ''}></label>`;
  }).join('') + `<button type="submit" class="btn">Save</button>`;

  modalForm.onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(modalForm).entries());
    onSubmit(data);
    closeModal();
  };

  overlay.classList.add('open');
  modalForm.querySelector('input,select')?.focus();
}

function closeModal() {
  overlay.classList.remove('open');
}

$('#modalClose').addEventListener('click', closeModal);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ---------- global "+ Add" button routes to the right modal ---------- */
$('#addBtn').addEventListener('click', () => {
  if (currentSection === 'shows') openShowModal(null);
  if (currentSection === 'music') openAlbumModal(null);
  if (currentSection === 'merch') openProductModal(null);
  if (currentSection === 'media') { store.media.push({ id: nextId(), label: 'NEW CARD', size: 'normal' }); renderAll(); }
});

/* ---------- util ---------- */
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- boot ---------- */
renderContentForm();
goToSection('dashboard');
