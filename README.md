# Website Grow Edu

Situs statis untuk GitHub Pages: https://groweduid.github.io. Tidak perlu proses build.

- `index.html`, `tentang.html`, `program.html`, `metode.html`: halaman situs
- `situs.js`: data dan perilaku situs (nomor WhatsApp, alamat, pengajar, program, tahap belajar)
- `gaya.css`: tampilan
- `daftar.html`: formulir pendaftaran online
- `pengajar.html`, `pengajar.js`: login dan daftar pendaftar untuk pengajar
- `firebase.js`: penghubung ke project Firebase `growedu-id`
- `logo.png`, `favicon.png`: logo dan ikon tab

## Mengubah nomor WhatsApp atau alamat

Buka `situs.js`, ubah `WA` dan `ALAMAT` di bagian paling atas. Berlaku untuk semua halaman.

## Memperbarui situs

Unggah file dengan nama yang sama ke halaman utama repo (bukan di dalam folder), lalu Commit changes.

## Mengatur siapa yang boleh masuk

Semua diatur di Firebase console, bukan di kode:

1. Authentication, tab Users: buat akun pengajar (email dan kata sandi), lalu salin User UID.
2. Firestore Database, koleksi `pengajar`: buat dokumen dengan Document ID berisi UID itu dan field `nama` (string).

Untuk mencabut akses, hapus dokumennya di koleksi `pengajar`.
