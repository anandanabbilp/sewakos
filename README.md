# SewaKos

Aplikasi web untuk mengelola penyewaan kamar kos. Tugas besar mata kuliah **CAK3EAB3 Komputasi Awan dan Terdistribusi**, Kelompok 03, IF-48-02, S1 PJJ Informatika Telkom University.

- **Front-end**: HTML, CSS, JavaScript (statis), memanggil back-end lewat **HTTP (fetch → REST API)**
- **Back-end**: Node.js + Express, REST API JSON
- **Data**: di-hardcode dalam struktur JSON/dictionary (tanpa database), sesuai ketentuan tugas. Data kembali ke kondisi awal saat server restart.

## Entitas

| Entitas | Atribut |
|---|---|
| Kamar | id, nomor, tipe, harga_per_bulan, fasilitas, status (tersedia/terisi) |
| Penyewa | id, nama, email, no_hp, pekerjaan |
| Pemesanan | id, kamar_id, penyewa_id, tanggal_mulai, durasi_bulan, total_harga, status (menunggu/dikonfirmasi/dibatalkan) |

## Menjalankan secara lokal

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

## Status fitur (dicicil s.d. minggu 13)

- [x] Login, register, logout
- [x] Cari & filter kamar
- [x] CRUD kamar, penyewa, pemesanan
- [x] Buat pemesanan (cek ketersediaan, hitung total, cegah pemesanan ganda)
- [x] Konfirmasi/batal pemesanan → status kamar otomatis
- [x] Riwayat pemesanan penyewa
- [x] Dashboard pemilik
- [ ] Hash password & token kedaluwarsa
- [ ] Upload foto kamar
- [ ] Deploy multi-instance di balik Application Load Balancer

## Deploy ke EC2

`scripts/deploy_ec2.sh` menginstal Node.js, meng-clone repo ini, dan menjalankan back-end (port 3000) serta front-end (port 8080) sebagai service systemd. `scripts/server_info.sh` menampilkan info sistem dan mengecek kedua layanan.
