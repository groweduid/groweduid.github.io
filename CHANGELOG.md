# Riwayat perubahan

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
