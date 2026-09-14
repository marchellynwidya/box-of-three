# Kotak Kenangan

Album foto + pemutar lagu pribadi buat kamu dan temen-temen, dikunci pakai kode.

## Cara jalanin di komputer sendiri (opsional, buat coba-coba dulu)

```bash
npm install
cp .env.example .env.local
# edit .env.local, isi SITE_PASSCODE terserah kamu
npm run dev
```

Upload foto/lagu ga akan jalan di lokal kecuali kamu isi `BLOB_READ_WRITE_TOKEN`
juga (ambil dari dashboard Vercel setelah langkah di bawah). Tapi buat lihat
tampilan & halaman kunci, ga perlu itu.

## Cara deploy ke Vercel (yang beneran dipakai temen-temen)

1. **Push project ini ke GitHub**
   - Buat repo baru di GitHub, misal `kotak-kenangan`.
   - Di folder project ini:
     ```bash
     git init
     git add .
     git commit -m "init"
     git branch -M main
     git remote add origin https://github.com/USERNAME/kotak-kenangan.git
     git push -u origin main
     ```

2. **Import ke Vercel**
   - Buka [vercel.com/new](https://vercel.com/new), pilih repo yang barusan dipush.
   - Framework Preset otomatis kedetect "Next.js" — biarin default.
   - Sebelum klik Deploy, buka bagian **Environment Variables**, tambahin:
     - `SITE_PASSCODE` → isi kode rahasia yang kamu mau (misal `piknik2026`)
   - Klik **Deploy**.

3. **Aktifin Vercel Blob (buat nyimpen foto & lagu)**
   - Setelah project ke-deploy, buka project-nya di dashboard Vercel.
   - Masuk tab **Storage** → **Create Database** → pilih **Blob**.
   - Connect ke project ini. Vercel otomatis nambahin `BLOB_READ_WRITE_TOKEN`
     ke environment variables project kamu — kamu ga perlu ngetik apa-apa.
   - Redeploy sekali (Deployments → titik tiga di deployment terakhir → Redeploy)
     supaya env variable barunya kepakai.

4. Selesai. Buka link Vercel-nya, bakal ketemu halaman kunci duluan.
   Masukkan `SITE_PASSCODE` yang tadi kamu set, dan kirim link + kodenya ke
   temen-temen.

## Hal-hal yang bisa gampang kamu ganti

- **Kode kunci** → ubah env variable `SITE_PASSCODE` di dashboard Vercel
  (Settings → Environment Variables), lalu redeploy. Ga perlu ubah kode sama sekali.
- **Judul & teks-teks kecil** → `app/page.tsx` dan `app/lock/page.tsx`
  (cari teks "Kotak Kenangan", gampang ditemuin).
- **Warna & tampilan** → semua warna didefinisikan sebagai nama di
  `tailwind.config.ts` (`ink`, `pine`, `pinelight`, `gold`, `cream`, `clay`).
  Ganti hex-nya di situ, otomatis kepakai di semua komponen.
- **Font** → diatur di `app/layout.tsx`, pakai Google Fonts (`Newsreader` buat
  judul, `Manrope` buat teks biasa). Bisa diganti ke font Google Fonts lain.
- **Tampilan galeri foto** → `components/Gallery.tsx`.
- **Tampilan pemutar lagu** → `components/MusicPlayer.tsx`.
- **Form upload** → `components/UploadPanel.tsx`.
- **Berapa lama sesi "sudah login" bertahan** (sekarang 30 hari) → cari
  `maxAge` di `app/api/auth/route.ts`.

## Struktur project singkat

```
app/
  page.tsx           halaman utama (galeri + player + upload)
  lock/page.tsx       halaman input kode
  api/auth            cek kode & set cookie
  api/logout          hapus cookie (tombol "Kunci lagi")
  api/upload          terima file, simpan ke Vercel Blob
  api/media           list semua foto & lagu yang sudah diupload
components/
  Gallery.tsx         grid foto + lightbox
  MusicPlayer.tsx     pemutar lagu
  UploadPanel.tsx     tombol & form upload
middleware.ts          yang benar-benar mengunci semua halaman selain /lock
```

## Batasan yang perlu kamu tahu

- Kuncinya cuma satu kode buat semua orang (bukan akun per-orang) — cukup buat
  "biar ga sembarang orang bisa lihat", bukan keamanan tingkat bank.
- Ukuran file upload dibatasi wajar oleh Vercel (biasanya cukup buat foto HP
  dan lagu mp3 normal). Kalau ada file gede yang gagal, kabarin aku, ada cara
  naikkinnya.
