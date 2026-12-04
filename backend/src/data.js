// Data persisten di-hardcode dalam struktur JSON/dictionary (tanpa database),
// sesuai ketentuan tugas. Data akan kembali ke kondisi awal saat server restart.

const users = [
  { id: 1, nama: 'Pemilik Kos', email: 'admin@sewakos.id', password: 'admin123', role: 'pemilik', penyewa_id: null },
  { id: 2, nama: 'Budi Santoso', email: 'budi@mail.com', password: 'budi123', role: 'penyewa', penyewa_id: 1 },
];

const kamar = [
  { id: 1, nomor: 'A01', tipe: 'AC', harga_per_bulan: 1800000, fasilitas: 'Kasur, AC, KM dalam', status: 'terisi' },
  { id: 2, nomor: 'A02', tipe: 'AC', harga_per_bulan: 1800000, fasilitas: 'Kasur, AC, KM dalam', status: 'tersedia' },
  { id: 3, nomor: 'A03', tipe: 'AC', harga_per_bulan: 1900000, fasilitas: 'Kasur, AC, KM dalam, Meja', status: 'terisi' },
  { id: 4, nomor: 'A04', tipe: 'Standar', harga_per_bulan: 1200000, fasilitas: 'Kasur, Lemari, WiFi', status: 'tersedia' },
  { id: 5, nomor: 'B01', tipe: 'AC', harga_per_bulan: 1800000, fasilitas: 'Kasur, AC, KM dalam', status: 'terisi' },
  { id: 6, nomor: 'B02', tipe: 'Standar', harga_per_bulan: 1100000, fasilitas: 'Kasur, Lemari', status: 'tersedia' },
  { id: 7, nomor: 'B03', tipe: 'Standar', harga_per_bulan: 1150000, fasilitas: 'Kasur, Lemari, WiFi', status: 'tersedia' },
  { id: 8, nomor: 'C01', tipe: 'VIP', harga_per_bulan: 2500000, fasilitas: 'Kasur Queen, AC, KM dalam, TV, WiFi', status: 'tersedia' },
];

const penyewa = [
  { id: 1, nama: 'Budi Santoso', email: 'budi@mail.com', no_hp: '081234567890', pekerjaan: 'Mahasiswa' },
  { id: 2, nama: 'Sari Wulandari', email: 'sari@mail.com', no_hp: '081298765432', pekerjaan: 'Karyawan' },
  { id: 3, nama: 'Andi Pratama', email: 'andi@mail.com', no_hp: '085712341234', pekerjaan: 'Mahasiswa' },
];

const pemesanan = [
  { id: 1, kamar_id: 1, penyewa_id: 1, tanggal_mulai: '2026-11-01', durasi_bulan: 6, total_harga: 10800000, status: 'dikonfirmasi' },
  { id: 2, kamar_id: 3, penyewa_id: 2, tanggal_mulai: '2026-10-01', durasi_bulan: 12, total_harga: 22800000, status: 'dikonfirmasi' },
  { id: 3, kamar_id: 5, penyewa_id: 3, tanggal_mulai: '2026-12-01', durasi_bulan: 3, total_harga: 5400000, status: 'dikonfirmasi' },
  { id: 4, kamar_id: 2, penyewa_id: 1, tanggal_mulai: '2027-01-01', durasi_bulan: 6, total_harga: 10800000, status: 'menunggu' },
  { id: 5, kamar_id: 6, penyewa_id: 3, tanggal_mulai: '2026-09-01', durasi_bulan: 2, total_harga: 2200000, status: 'dibatalkan' },
];

const nextId = (list) => (list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1);

module.exports = { users, kamar, penyewa, pemesanan, nextId };
