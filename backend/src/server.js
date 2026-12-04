// SewaKos REST API (HTTP) — Express.js
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const os = require('os');
const db = require('./data');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Log sederhana: berguna untuk melihat round-robin load balancer bekerja
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ---------- Helper ----------
const sessions = {}; // token -> user id (in-memory)
const toInt = (v) => Number.parseInt(v, 10);
const findById = (list, id) => list.find((x) => x.id === toInt(id));
const notFound = (res, what) => res.status(404).json({ message: `${what} tidak ditemukan` });
const publicUser = ({ password, ...u }) => u;

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const user = db.users.find((u) => u.id === sessions[token]);
  if (!user) return res.status(401).json({ message: 'Silakan login terlebih dahulu' });
  req.user = user;
  next();
}
const onlyOwner = (req, res, next) =>
  req.user.role === 'pemilik' ? next() : res.status(403).json({ message: 'Khusus pemilik kos' });

function pemesananDetail(p) {
  return {
    ...p,
    kamar: findById(db.kamar, p.kamar_id) || null,
    penyewa: findById(db.penyewa, p.penyewa_id) || null,
  };
}

// ---------- Health check (dipakai load balancer) ----------
app.get('/api/health', (_req, res) => res.json({ status: 'ok', server: os.hostname(), time: new Date().toISOString() }));

// ---------- Auth ----------
app.post('/api/auth/register', (req, res) => {
  const { nama, email, password, no_hp = '', pekerjaan = '' } = req.body;
  if (!nama || !email || !password) return res.status(400).json({ message: 'Nama, email, dan password wajib diisi' });
  if (db.users.some((u) => u.email === email)) return res.status(409).json({ message: 'Email sudah terdaftar' });
  const p = { id: db.nextId(db.penyewa), nama, email, no_hp, pekerjaan };
  db.penyewa.push(p);
  const user = { id: db.nextId(db.users), nama, email, password, role: 'penyewa', penyewa_id: p.id };
  db.users.push(user);
  res.status(201).json({ message: 'Registrasi berhasil', user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Email atau password salah' });
  const token = crypto.randomBytes(16).toString('hex');
  sessions[token] = user.id;
  res.json({ token, user: publicUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => res.json(publicUser(req.user)));

// ---------- Kamar (CRUD + filter) ----------
app.get('/api/kamar', (req, res) => {
  const { status, tipe, harga_max } = req.query;
  let list = db.kamar;
  if (status) list = list.filter((k) => k.status === status);
  if (tipe) list = list.filter((k) => k.tipe.toLowerCase() === tipe.toLowerCase());
  if (harga_max) list = list.filter((k) => k.harga_per_bulan <= Number(harga_max));
  res.json(list);
});
app.get('/api/kamar/:id', (req, res) => findById(db.kamar, req.params.id) ? res.json(findById(db.kamar, req.params.id)) : notFound(res, 'Kamar'));
app.post('/api/kamar', auth, onlyOwner, (req, res) => {
  const { nomor, tipe, harga_per_bulan, fasilitas = '', status = 'tersedia' } = req.body;
  if (!nomor || !tipe || !harga_per_bulan) return res.status(400).json({ message: 'Nomor, tipe, dan harga wajib diisi' });
  if (db.kamar.some((k) => k.nomor === nomor)) return res.status(409).json({ message: 'Nomor kamar sudah ada' });
  const k = { id: db.nextId(db.kamar), nomor, tipe, harga_per_bulan: Number(harga_per_bulan), fasilitas, status };
  db.kamar.push(k);
  res.status(201).json(k);
});
app.put('/api/kamar/:id', auth, onlyOwner, (req, res) => {
  const k = findById(db.kamar, req.params.id);
  if (!k) return notFound(res, 'Kamar');
  ['nomor', 'tipe', 'fasilitas', 'status'].forEach((f) => req.body[f] !== undefined && (k[f] = req.body[f]));
  if (req.body.harga_per_bulan !== undefined) k.harga_per_bulan = Number(req.body.harga_per_bulan);
  res.json(k);
});
app.delete('/api/kamar/:id', auth, onlyOwner, (req, res) => {
  const i = db.kamar.findIndex((k) => k.id === toInt(req.params.id));
  if (i < 0) return notFound(res, 'Kamar');
  if (db.pemesanan.some((p) => p.kamar_id === db.kamar[i].id && p.status !== 'dibatalkan'))
    return res.status(409).json({ message: 'Kamar masih memiliki pemesanan aktif' });
  db.kamar.splice(i, 1);
  res.status(204).end();
});

// ---------- Penyewa (CRUD) ----------
app.get('/api/penyewa', auth, onlyOwner, (_req, res) => res.json(db.penyewa));
app.get('/api/penyewa/:id', auth, (req, res) => {
  const p = findById(db.penyewa, req.params.id);
  if (!p) return notFound(res, 'Penyewa');
  if (req.user.role !== 'pemilik' && req.user.penyewa_id !== p.id) return res.status(403).json({ message: 'Akses ditolak' });
  res.json(p);
});
app.post('/api/penyewa', auth, onlyOwner, (req, res) => {
  const { nama, email, no_hp = '', pekerjaan = '' } = req.body;
  if (!nama || !email) return res.status(400).json({ message: 'Nama dan email wajib diisi' });
  const p = { id: db.nextId(db.penyewa), nama, email, no_hp, pekerjaan };
  db.penyewa.push(p);
  res.status(201).json(p);
});
app.put('/api/penyewa/:id', auth, (req, res) => {
  const p = findById(db.penyewa, req.params.id);
  if (!p) return notFound(res, 'Penyewa');
  if (req.user.role !== 'pemilik' && req.user.penyewa_id !== p.id) return res.status(403).json({ message: 'Akses ditolak' });
  ['nama', 'email', 'no_hp', 'pekerjaan'].forEach((f) => req.body[f] !== undefined && (p[f] = req.body[f]));
  res.json(p);
});
app.delete('/api/penyewa/:id', auth, onlyOwner, (req, res) => {
  const i = db.penyewa.findIndex((p) => p.id === toInt(req.params.id));
  if (i < 0) return notFound(res, 'Penyewa');
  const id = db.penyewa[i].id;
  if (db.pemesanan.some((p) => p.penyewa_id === id && p.status !== 'dibatalkan'))
    return res.status(409).json({ message: 'Penyewa masih memiliki pemesanan aktif' });
  db.penyewa.splice(i, 1);
  res.status(204).end();
});
// Fitur *: riwayat pemesanan satu penyewa beserta detail kamar
app.get('/api/penyewa/:id/pemesanan', auth, (req, res) => {
  const id = toInt(req.params.id);
  if (req.user.role !== 'pemilik' && req.user.penyewa_id !== id) return res.status(403).json({ message: 'Akses ditolak' });
  res.json(db.pemesanan.filter((p) => p.penyewa_id === id).map(pemesananDetail));
});

// ---------- Pemesanan (CRUD + konfirmasi/batal) ----------
app.get('/api/pemesanan', auth, (req, res) => {
  let list = db.pemesanan;
  if (req.user.role !== 'pemilik') list = list.filter((p) => p.penyewa_id === req.user.penyewa_id);
  if (req.query.status) list = list.filter((p) => p.status === req.query.status);
  res.json(list.map(pemesananDetail).sort((a, b) => b.id - a.id));
});
app.get('/api/pemesanan/:id', auth, (req, res) => {
  const p = findById(db.pemesanan, req.params.id);
  return p ? res.json(pemesananDetail(p)) : notFound(res, 'Pemesanan');
});
// Fitur *: buat pemesanan — cek kamar tersedia & hitung total harga
app.post('/api/pemesanan', auth, (req, res) => {
  const kamarId = toInt(req.body.kamar_id);
  const durasi = toInt(req.body.durasi_bulan);
  const penyewaId = req.user.role === 'pemilik' ? toInt(req.body.penyewa_id) : req.user.penyewa_id;
  const k = findById(db.kamar, kamarId);
  if (!k) return notFound(res, 'Kamar');
  if (!findById(db.penyewa, penyewaId)) return notFound(res, 'Penyewa');
  if (!req.body.tanggal_mulai || !(durasi > 0)) return res.status(400).json({ message: 'Tanggal mulai dan durasi wajib diisi' });
  if (k.status !== 'tersedia') return res.status(409).json({ message: `Kamar ${k.nomor} sudah terisi` });
  if (db.pemesanan.some((p) => p.kamar_id === k.id && p.status === 'menunggu'))
    return res.status(409).json({ message: `Kamar ${k.nomor} sedang dipesan orang lain` });
  const p = {
    id: db.nextId(db.pemesanan), kamar_id: k.id, penyewa_id: penyewaId,
    tanggal_mulai: req.body.tanggal_mulai, durasi_bulan: durasi,
    total_harga: k.harga_per_bulan * durasi, status: 'menunggu',
  };
  db.pemesanan.push(p);
  res.status(201).json(pemesananDetail(p));
});
// Fitur *: ubah pemesanan / konfirmasi / batal — status kamar ikut diperbarui
app.put('/api/pemesanan/:id', auth, (req, res) => {
  const p = findById(db.pemesanan, req.params.id);
  if (!p) return notFound(res, 'Pemesanan');
  const isOwner = req.user.role === 'pemilik';
  if (!isOwner && p.penyewa_id !== req.user.penyewa_id) return res.status(403).json({ message: 'Akses ditolak' });
  const { status, tanggal_mulai, durasi_bulan } = req.body;
  if (status && !isOwner && status !== 'dibatalkan') return res.status(403).json({ message: 'Penyewa hanya dapat membatalkan' });
  if (!isOwner && p.status !== 'menunggu') return res.status(409).json({ message: 'Hanya pemesanan berstatus menunggu yang bisa diubah' });

  const k = findById(db.kamar, p.kamar_id);
  if (tanggal_mulai) p.tanggal_mulai = tanggal_mulai;
  if (durasi_bulan) {
    p.durasi_bulan = toInt(durasi_bulan);
    p.total_harga = (k ? k.harga_per_bulan : 0) * p.durasi_bulan;
  }
  if (status && status !== p.status) {
    if (!['menunggu', 'dikonfirmasi', 'dibatalkan'].includes(status)) return res.status(400).json({ message: 'Status tidak valid' });
    if (status === 'dikonfirmasi' && k) {
      if (k.status === 'terisi') return res.status(409).json({ message: `Kamar ${k.nomor} sudah terisi` });
      k.status = 'terisi';
    }
    if (status === 'dibatalkan' && p.status === 'dikonfirmasi' && k) k.status = 'tersedia';
    p.status = status;
  }
  res.json(pemesananDetail(p));
});
app.delete('/api/pemesanan/:id', auth, onlyOwner, (req, res) => {
  const i = db.pemesanan.findIndex((p) => p.id === toInt(req.params.id));
  if (i < 0) return notFound(res, 'Pemesanan');
  const p = db.pemesanan[i];
  const k = findById(db.kamar, p.kamar_id);
  if (p.status === 'dikonfirmasi' && k) k.status = 'tersedia';
  db.pemesanan.splice(i, 1);
  res.status(204).end();
});

// ---------- Dashboard (Kamar + Penyewa + Pemesanan) ----------
app.get('/api/dashboard', auth, onlyOwner, (_req, res) => {
  const confirmed = db.pemesanan.filter((p) => p.status === 'dikonfirmasi');
  res.json({
    kamar_tersedia: db.kamar.filter((k) => k.status === 'tersedia').length,
    kamar_terisi: db.kamar.filter((k) => k.status === 'terisi').length,
    total_kamar: db.kamar.length,
    penyewa_aktif: new Set(confirmed.map((p) => p.penyewa_id)).size,
    total_pendapatan: confirmed.reduce((s, p) => s + p.total_harga, 0),
    menunggu: db.pemesanan.filter((p) => p.status === 'menunggu').length,
    pemesanan_terbaru: [...db.pemesanan].sort((a, b) => b.id - a.id).slice(0, 5).map(pemesananDetail),
  });
});

app.use((_req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

app.listen(PORT, '0.0.0.0', () => console.log(`SewaKos API berjalan di http://0.0.0.0:${PORT}`));
