# Website Grow Edu

Situs statis satu berkas (`index.html`). Tidak perlu proses build.

## Mengisi data

Buka `index.html`, cari `ISI DATA GROW EDU DI SINI`, lalu isi:

- `WA`: nomor WhatsApp, format `62812xxxxxxx`
- `ALAMAT`: alamat lengkap
- `RANCANGAN`: ganti `true` jadi `false` setelah semua isi disetujui

Selama `RANCANGAN` bernilai `true`, situs menampilkan pita rancangan, catatan contoh, dan panduan brand, serta meminta mesin pencari tidak mengindeksnya.

## Memasang logo

Unggah `logo.svg` atau `logo.png` ke folder yang sama. Di `index.html`, ganti teks `Grow Edu` di dalam `<a class="word" href="#beranda">` pada bagian header dengan:

```html
<img src="logo.svg" alt="Grow Edu" height="44">
```

## Menayangkan di GitHub Pages

1. Unggah `index.html` dan `README.md` ke branch `main`.
2. Buka Settings, lalu Pages.
3. Pada Source pilih "Deploy from a branch", lalu branch `main` dan folder `/ (root)`. Klik Save.
