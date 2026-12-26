# Website Grow Edu

Situs statis untuk GitHub Pages: https://groweduid.github.io. Tidak perlu proses build.

- `index.html`, `tentang.html`, `program.html`, `metode.html`: halaman situs
- `situs.js`: data dan perilaku situs (nomor WhatsApp, alamat, pengajar, program, tahap belajar)
- `gaya.css`: tampilan
- `daftar.html`: formulir pendaftaran online
- `masuk.html`, `masuk.js`: halaman masuk dan pembagian ruang menurut peran
- `admin.js`: menu Akun dan Situs
- `alat.js`: alat bersama (formulir, daftar, cetak, unggah file)
- `kelas.js`: ruang pengajar (siswa, PR, materi, bank soal)
- `siswa.js`: panel data tiap siswa, dipakai pengajar dan orang tua
- `berkas.js`: memasukkan PDF dan gambar soal ke lembar cetak (`pdfjs.js` dan `pdfjs-worker.js` alat pembacanya, tidak perlu diubah)
- `mengajar.js`: jam mengajar tiap guru dan pencarian guru luang untuk privat
- `jadwal.js`: jadwal materi mingguan untuk pengajar
- `presensi.js`: presensi harian dan unduhan Excel (`exceljs.js` alat pembuatnya, tidak perlu diubah)
- `masukan.js`: masukan orang tua dan tanggapannya
- `psikologi.js`: pemantauan psikologis dan rangkumannya
- `laporan.js`: template laporan PDF (warna, susunan, tulisan)
- `laporan-aset.js`, `jspdf.js`: huruf, gambar, dan alat pembuat PDF, tidak perlu diubah
- `wali.js`: ruang orang tua/wali
- `pengajar.js`: daftar pendaftar
- `pengajar.html`: mengalihkan alamat lama ke `/masuk`
- `firebase.js`: penghubung ke project Firebase `growedu-id`
- `logo.png`, `favicon.png`: logo dan ikon tab

## Mengubah nomor WhatsApp, alamat, atau pengajar

Masuk sebagai Super Admin, buka menu Situs, ubah, lalu simpan. Data bawaan di `situs.js` hanya dipakai kalau menu itu belum pernah disimpan.

## Memperbarui situs

Unggah file dengan nama yang sama ke halaman utama repo (bukan di dalam folder), lalu Commit changes.

## Mengatur akun

Masuk sebagai Super Admin di `/masuk`, lalu buka menu Akun.

Super Admin pertama dibuat sekali di Firebase console: Firestore Database, koleksi `akses`, Document ID berisi alamat email (huruf kecil), field `nama` (string) dan `role` (string) berisi `superadmin`.
