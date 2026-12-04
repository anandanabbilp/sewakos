# SewaKos

Aplikasi web untuk mengelola penyewaan kamar kos. Tugas besar mata kuliah **CAK3EAB3 Komputasi Awan dan Terdistribusi**, Kelompok 03, IF-48-02, S1 PJJ Informatika Telkom University.

- **Front-end**: HTML, CSS, JavaScript (static), memanggil back-end lewat **HTTP (fetch → REST API)**
- **Back-end**: Node.js + Express, REST API JSON
- **Data**: di-hardcode dalam struktur JSON/dictionary. Data kembali ke kondisi awal saat server restart.

## Tampilan

| Login | Cari Kamar (penyewa) | Dashboard (pemilik) |
|---|---|---|
| ![Login](docs/01-login.jpg) | ![Cari Kamar](docs/03-cari-kamar.jpg) | ![Dashboard](docs/06-dashboard.jpg) |

## Entitas

| Entitas | Atribut |
|---|---|
| Kamar | id, nomor, tipe, harga_per_bulan, fasilitas, status (tersedia/terisi) |
| Penyewa | id, nama, email, no_hp, pekerjaan |
| Pemesanan | id, kamar_id, penyewa_id, tanggal_mulai, durasi_bulan, total_harga, status (menunggu/dikonfirmasi/dibatalkan) |

## Panduan Anggota Kelompok Untuk Menjalankan secara lokal

```bash
# Back-end (port 3000)
cd backend
npm install
npm start

# Front-end (port 8080), di terminal lain
cd frontend
python3 -m http.server 8080      # atau: npx serve -l 8080
```

Buka http://localhost:8080. Alamat API diatur di `frontend/js/config.js` (default `http://<host>:3000/api`).

Akun demo:
- Pemilik kos: `admin@sewakos.id` / `admin123`
- Penyewa: `budi@mail.com` / `budi123`

## REST API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/health` | Health check (untuk load balancer) |
| POST | `/api/auth/register` | Daftar penyewa baru |
| POST | `/api/auth/login` | Login, mengembalikan token |
| GET | `/api/kamar?status=&tipe=&harga_max=` | Daftar + filter kamar |
| GET/POST/PUT/DELETE | `/api/kamar[/:id]` | CRUD kamar (tulis: pemilik) |
| GET/POST/PUT/DELETE | `/api/penyewa[/:id]` | CRUD penyewa |
| GET | `/api/penyewa/:id/pemesanan` | Riwayat pemesanan penyewa + detail kamar |
| GET/POST/PUT/DELETE | `/api/pemesanan[/:id]` | CRUD pemesanan; `PUT {status}` untuk konfirmasi/batal (status kamar ikut diperbarui) |
| GET | `/api/dashboard` | Ringkasan hunian & pendapatan (pemilik) |
