# Riwayat perubahan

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
