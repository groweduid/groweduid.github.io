# Riwayat perubahan

## v25
- Pendaftar Privat memilih hari dan jam, lalu diarahkan ke WhatsApp contact person untuk membuat janji
- Peran baru: Admin, di antara Super Admin dan Pengajar
- Menu Jadwal mengajar: pengajar mengisi jamnya, Super Admin dan Admin memilih guru yang luang untuk privat tanpa bentrok
- Nama dan WhatsApp contact person diatur di menu Situs
- File baru: mengajar.js. Perlu aturan-firestore-v12 dan apps-script-v6

## v24
- Program baru: Privat dan Calistung
- Jenjang baru: TK
- Menu Jadwal materi untuk Pengajar dan Super Admin: rencana mengajar per minggu
- File baru: jadwal.js. Perlu aturan-firestore-v11 dan apps-script-v5

## v23
- Cetak latihan dan cetak kunci memuat isi file PDF, JPG, dan PNG, semua halaman
- File baru: berkas.js, pdfjs.js, pdfjs-worker.js. Perlu apps-script-v4
- Aturan Firestore tetap v10

## v22
- Cetak latihan dan kunci jawaban: tanggal, judul halaman, alamat situs, dan nomor halaman dari browser tidak ikut tercetak, hanya logo Grow Edu
- Aturan Firestore tetap v10

## v21
- Nomor siswa melanjutkan nomor terbesar yang masih terdaftar, kembali ke 001 kalau daftar siswa kosong
- Menu Presensi: hadir, izin, sakit, alpa per tanggal, tersimpan di sistem
- Unduh Excel: lembar presensi kosong untuk dicetak, dan rekap presensi sebagai cadangan
- File baru: presensi.js, exceljs.js. Perlu aturan-firestore-v10

## v20
- Pengajar bisa membuka menu Masukan, Akun, dan Situs, serta menghapus siswa
- Pengajar hanya bisa menambah dan mengubah akun orang tua, bukan akun Pengajar atau Super Admin
- Catatan psikologis tetap khusus pemantau yang ditunjuk Super Admin
- Perlu aturan-firestore-v9

## v19
- Bank soal: unggah file soal dan file kunci jawaban secara terpisah, PDF atau gambar, bisa beberapa file
- File soal dan kunci bisa disusulkan ke soal yang sudah tersimpan
- Orang tua bisa mengirim masukan untuk Grow Edu, Super Admin membaca dan menanggapinya
- File baru: masukan.js. Perlu aturan-firestore-v8. Apps Script tetap v3

## v18
- Pengajar yang ditunjuk Super Admin bisa mencatat pemantauan psikologis siswa
- Pemantauan dimulai setelah persetujuan orang tua dicatat
- Laporan semester dan PDF memuat rangkuman sisi psikologis yang sudah diterbitkan
- Catatan mentah tidak bisa dibuka orang tua atau pengajar lain
- File baru: psikologi.js. Perlu aturan-firestore-v7

## v17
- Laporan ditutup dengan kutipan tokoh pendidikan, dipilih otomatis menurut nomor siswa dan semester
- 20 kutipan bersumber jelas, bisa diubah di bagian atas laporan.js
- Aturan Firestore tetap v6, Apps Script tetap v3

## v16
- Orang tua bisa mengunduh laporan semester sebagai file PDF bertema Grow Edu
- Pengajar bisa mengunduh PDF yang sama untuk diperiksa sebelum diterbitkan
- File baru: laporan.js, laporan-aset.js, jspdf.js
- Aturan Firestore tetap v6. Skrip email memakai apps-script-v3

## v15
- Menambah akun orang tua bisa sekaligus menambah anaknya, nomor siswa dibuat otomatis
- Pendaftar baru dari situs dikirim ke email Grow Edu
- Alamat Apps Script sudah terpasang bawaan
- Perlu apps-script-v2. Aturan Firestore tetap v6

## v14
- Penanda versi pada setiap file, supaya browser tidak mencampur file lama dan baru setelah pembaruan
- Aturan Firestore tetap v6, Apps Script tetap v1

## v13
- Nomor siswa otomatis untuk setiap anak
- Orang tua hanya terhubung kalau nomor siswa dan nama anak cocok
- Pengajar: catatan pertemuan, PR, materi, bank soal, hasil latihan, jadwal, dan laporan semester
- Orang tua: jadwal dan tanda belajar di rumah, PR, hasil latihan, laporan, dan tombol WhatsApp
- File materi dan soal tersimpan di Google Drive lewat Apps Script
- Halaman login tidak berubah
- Perlu aturan-firestore-v6

## v12
- Super Admin bisa mengubah isi situs: nomor WhatsApp, alamat, dan daftar pengajar
- Super Admin bisa mengubah nama akun dan mengosongkan semua akun lain sekaligus
- Data siswa bisa diubah
- Perlu aturan-firestore-v5

## v11
- Verifikasi email dihapus
- Super Admin membuat kata sandi awal langsung dari menu Akun
- Perlu aturan-firestore-v4

## v10
- Tombol Masuk di samping tombol Daftar, satu halaman `/masuk` untuk semua peran
- Tiga peran: Super Admin, Pengajar, Orang tua/Wali
- Masuk dengan Google atau email dan kata sandi
- Super Admin menambah, mengubah, dan mencabut akun dari situs
- Data siswa dan catatan perkembangan yang bisa dibaca orang tua
- Perlu aturan-firestore-v3

## v9
- Login pengajar memakai email dan kata sandi dari Firebase Authentication
- Daftar pengajar disimpan di Firestore, tidak lagi ditulis di aturan
- Fitur lupa kata sandi
- Perlu aturan-firestore-v2

## v8
- Pendaftaran online dan ruang pengajar

## v7
- Pola interaksi Arc UI pada formulir, pemilih program, dan menu

## v6
- Alamat halaman tanpa tanda #

## v5
- Pita rancangan dan panduan brand dihapus

## v4
- Logo resmi Grow Edu

## v3
- Karakter pengajar berjilbab

## v2
- Data pengajar dan nomor WhatsApp

## v1
- Situs pertama: Beranda, Tentang, Program, Metode, dan animasi scroll
