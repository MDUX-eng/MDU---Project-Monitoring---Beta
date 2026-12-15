# Project Monitoring

Papan kerja pribadi: Area → Divisi → Proyek → Pekerjaan, kurva S, catatan, force majeure.
Website statis (tanpa build) di Vercel, data di Google Sheets lewat Apps Script.

## Peta file

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman + urutan pemanggilan file JS |
| `css/style.css` | Semua tampilan (warna, huruf, tata letak, HP) |
| `js/util.js` | Fungsi bantu: tanggal, format angka, escape teks |
| `js/state.js` | Data yang sedang dipakai aplikasi |
| `js/calc.js` | Rumus: bobot waktu/nilai/akhir, progres, rencana, realisasi, deviasi |
| `js/quickadd.js` | Pembaca quick add (besok, p1, #proyek, !fm) |
| `js/api.js` | Koneksi ke Apps Script, antrean simpan, cache, mode demo |
| `js/ui/` | Toast, tombol "!", potongan tampilan bersama, render halaman |
| `js/pages/` | Satu file per halaman: Hari ini, Proyek, Detail proyek, Kurva S, Catatan, Atur |
| `js/dialogs/` | Satu file per dialog: wizard, update progres, revisi, force majeure, catatan, dll. |
| `js/actions.js` | Semua tombol & klik |
| `js/demo.js` | Data contoh untuk Mode demo |
| `js/main.js` | Titik mulai aplikasi |

Urutan `<script>` di `index.html` penting: file di atas dipakai oleh file di bawahnya. Kalau menambah file baru, taruh sebelum `js/main.js`.

Backend (`Code.gs`) disimpan terpisah, jangan di-upload ke repo karena berisi kode rahasia.
