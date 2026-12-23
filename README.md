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

Daftar email pengajar ada di Firebase, menu Firestore Database, tab Rules. Jangan simpan email pengajar di repo ini karena repo bersifat publik.
