// Shared helpers: HTTP client, session, layout, reusable UI elements
const Auth = {
  get token() { return localStorage.getItem('sk_token'); },
  get user() { try { return JSON.parse(localStorage.getItem('sk_user')); } catch { return null; } },
  save(token, user) { localStorage.setItem('sk_token', token); localStorage.setItem('sk_user', JSON.stringify(user)); },
  clear() { localStorage.removeItem('sk_token'); localStorage.removeItem('sk_user'); },
};

// Semua komunikasi front-end -> back-end memakai HTTP (fetch) ke REST API
async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (Auth.token) headers.Authorization = `Bearer ${Auth.token}`;
  let res;
  try {
    res = await fetch(`${window.API_BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Tidak dapat terhubung ke server API');
  }
  if (res.status === 401 && !path.startsWith('/auth/')) { Auth.clear(); location.href = 'login.html'; }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const rupiahShort = (n) => n >= 1e6 ? `Rp ${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : rupiah(n);
const tanggal = (s) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const badge = (status) => `<span class="badge badge-${esc(status)}">${esc(status)}</span>`;
const initials = (n) => (n || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20V6M2 16h20v4M22 16v-5a3 3 0 0 0-3-3h-8v8M6 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5.5 5.5 0 0 1 3.5 6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9H4z"/><circle cx="12" cy="14" r="2"/></svg>',
};
const LOGO = `<div class="logo"><div class="logo-mark">${ICON.logo}</div>SewaKos</div>`;

// Reusable: sidebar navigation sesuai role (pemilik / penyewa)
function renderLayout(active) {
  const u = Auth.user;
  if (!u || !Auth.token) { location.href = 'login.html'; return null; }
  const menu = u.role === 'pemilik'
    ? [['dashboard.html', 'home', 'Dashboard'], ['kamar.html', 'bed', 'Kelola Kamar'], ['pemesanan.html', 'list', 'Pemesanan'], ['penyewa.html', 'users', 'Penyewa']]
    : [['kamar.html', 'bed', 'Cari Kamar'], ['pemesanan.html', 'list', 'Pemesanan Saya'], ['profil.html', 'user', 'Profil']];
  const nav = menu.map(([href, ic, label]) => `<a href="${href}" class="${active === href ? 'active' : ''}">${ICON[ic]}${label}</a>`).join('');
  const side = document.createElement('aside');
  side.className = 'sidebar';
  side.innerHTML = `${LOGO}<nav class="nav">${nav}</nav>
    <div class="me"><div class="avatar">${initials(u.nama)}</div><div class="who"><b>${esc(u.nama)}</b><span>${u.role === 'pemilik' ? 'Pemilik Kos' : 'Penyewa'}</span></div>
    <button class="btn btn-secondary btn-sm" id="logout" title="Logout" style="padding:6px">${ICON.logout.replace('<svg', '<svg width="16" height="16"')}</button></div>`;
  document.querySelector('.app').prepend(side);
  document.getElementById('logout').onclick = () => { Auth.clear(); location.href = 'login.html'; };
  return u;
}

// Reusable: toast notifikasi
function toast(msg, isErr = false) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.toggle('err', isErr); t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

// Reusable: modal dialog
const Modal = {
  open(id) { document.getElementById(id).classList.add('open'); },
  close(id) { document.getElementById(id).classList.remove('open'); },
};
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-bg') || e.target.dataset.close !== undefined) e.target.closest('.modal-bg').classList.remove('open');
});

// Warna placeholder foto kamar berdasarkan tipe
const roomColor = (tipe) => ({ AC: 'linear-gradient(135deg,#9A3A22,#6F1A07)', Standar: 'linear-gradient(135deg,#B3B6B7,#6E6259)', VIP: 'linear-gradient(135deg,#CDB38A,#AF9164)' }[tipe] || 'linear-gradient(135deg,#B3B6B7,#2B2118)');
