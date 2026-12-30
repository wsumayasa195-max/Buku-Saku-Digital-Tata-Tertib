# Pembaruan: menu Form Disiplin Siswa (GADIS)

Untuk aplikasi yang **sudah terpasang dan berjalan**. Waktu: ±10 menit. Data yang ada **tidak berubah atau hilang**.

## Yang baru
- Menu **Form Disiplin Siswa** — *GADIS (Gerakan Disiplin Siswa Simpatik)* (guru/BK dan admin; sebelumnya bernama "Rekam Siswa Bermasalah"): formulir digital A–H seperti formulir kertas — Identitas Siswa, Data Permasalahan, Faktor Penyebab, Tindakan yang Telah Dilakukan, Hasil Tindak Lanjut, Rencana Layanan Berikutnya, Evaluasi Perkembangan, Tanda Tangan.
- Pilih siswa lalu **kelas, wali, dan nomor HP terisi otomatis**. Tempat/tanggal lahir, jenis kelamin, dan alamat yang Anda isi **tersimpan** untuk formulir berikutnya.
- Dapat langsung dihubungkan ke **tata tertib**: pilih pasal yang dilanggar dan centang *Catat juga sebagai pelanggaran* — catatan pelanggaran (dengan persetujuan siswa) dibuat sekaligus.
- **Cetak A4** meniru formulir kertas. Tersedia juga tombol **Isi Form Disiplin Siswa** dari detail catatan pelanggaran dan dari detail pasal.
- Status penanganan: *Dalam Penanganan* / *Selesai*. Form yang dihapus masuk **Data Terhapus** dan dapat dipulihkan admin.

## Aturan kerahasiaan (sudah diterapkan)
- Siswa **tidak** dapat melihat form.
- Isi form **tidak** dikirim lewat WhatsApp/email dan **tidak** dicatat di log aktivitas.
- Guru BK dan admin melihat seluruh form di kelas yang ditangani. Guru/wali kelas lain hanya melihat form **buatan sendiri**. Hanya Guru BK dan admin yang dapat menghapus.
- Saat membuat catatan pelanggaran dari form, **uraian rahasia tidak disalin**. Catatan memakai kolom *Uraian singkat untuk siswa* yang Anda tulis terpisah (terlihat oleh siswa dan wali).
- Agar seseorang berstatus Guru BK, atur **Peran = Guru BK** pada Data Guru.

## Bagian 1 — Perbarui backend (Apps Script)
1. Buka proyek **Buku Saku Digital** di https://script.google.com.
2. Klik berkas **Kode** → hapus isinya → tempel isi **Kode.gs** terbaru → Ctrl+S.
3. Klik berkas **Konten** → hapus isinya → tempel isi **Konten.gs** terbaru → Ctrl+S.
4. Klik **+** di samping "Files" → **Script** → beri nama **Rekam** → tempel isi **Rekam.gs** → Ctrl+S.
5. Pilih fungsi **`setupAppEnvironment`** → **Jalankan**. Ini menambahkan tabel dan kolom baru. **Aman dijalankan ulang**: data, kata sandi, dan token tidak ditimpa, dan tidak ada sandi darurat baru.
6. **Terapkan** → **Kelola penerapan** → ikon pensil → **Versi: Versi baru** → **Terapkan**. Alamat `/exec` **tetap sama**.

✅ Berhasil jika `setupAppEnvironment` selesai tanpa error dan spreadsheet database memiliki tab baru **Rekam_Siswa**.

## Bagian 2 — Perbarui frontend (GitHub)
1. Ekstrak `buku-saku-smpn3-kediri.zip` yang baru.
2. **Salin semua isinya ke folder repository Anda, KECUALI `js/config.js`** (berkas itu berisi alamat backend Anda dan tidak boleh tertimpa). Pilih *Replace* untuk berkas lain.
3. Buka PowerShell di folder repository (folder yang langsung berisi `index.html`) dan jalankan satu baris setiap kali:
```
git add .
git commit -m "Tambah menu Form Disiplin Siswa"
git push
```
4. Tunggu 1–2 menit, buka situs, tekan **Ctrl+Shift+R**.

✅ Berhasil jika menu **Form Disiplin Siswa** muncul di sidebar saat masuk sebagai guru.

## Bila ada masalah
| Gejala | Solusi |
|---|---|
| Menu muncul tetapi menampilkan "Aksi tidak dikenal" | Backend belum diperbarui atau belum dibuat **Versi baru** (Bagian 1, langkah 6). |
| "Sheet "Rekam_Siswa" tidak ditemukan" | `setupAppEnvironment` belum dijalankan setelah menempel berkas baru (langkah 5). |
| Menu tidak muncul | Muat ulang dengan **Ctrl+Shift+R**; pastikan berkas `js/pages-form.js` ikut terunggah. |
| Alamat backend hilang / layar "belum dihubungkan" | `js/config.js` tertimpa. Isi kembali `GAS_URL` dengan alamat `/exec` lalu push. |
| Guru tidak melihat form siswa lain di kelasnya | Itu disengaja: hanya Guru BK/admin yang melihat seluruh form. Ubah **Peran** guru menjadi *Guru BK* di Data Guru bila perlu. |
