# Lari Hebat

Versi 1.4.0 — toko skin pakai koin terkumpul (7 kostum), mode Tanpa Akhir setelah finish, nama + kode kelas di lobby, hasil terkirim ke server dan tampil di halaman guru `/guru` (server.js tanpa dependensi, `npm start`). Versi 1.3.0 — karakter lebih detail dengan aura warna, musik lobby + musik berubah per zona, suara benar/salah/sorakan, Level 1–3 yang terbuka bertahap dengan bintang, tantangan harian, dan Gerbang Soal TIK di 250/500/750 m (bank soal contoh di `src/game/questions.ts`, mudah diganti dengan soal resmi guru; jawab benar +300 dan perisai). Versi 1.2.0 — penyempurnaan besar: lobby hero dengan panggung, 4 zona dunia (Kota Pagi, Hutan Kabel, Gua Gadget, Senja Hebat), bus/kereta bergerak, rintangan penyapu bergerak, hitung mundur 3-2-1 GO, bonus nyaris kena, mode FEVER skor ×2, 3 misi dengan bonus, kemampuan tiap karakter (Riko magnet awal, Dimas ngebut cepat, Sinta lompat ganda, Robo perisai awal), podium + confetti finish, getaran HP, tombol suara di lobby, dan kualitas grafis otomatis. Empat karakter bisa dipilih di lobby dan pilihan tersimpan di perangkat.

Game lari 3D tiga lajur untuk anak SD. Pemain berlari sampai gerbang **FINISH**
sejauh 1.076 meter sebelum waktu 2 menit habis, mengumpulkan koin dan bintang,
melompati balok/kerucut, meluncur di bawah palang ungu, dan menjaga 3 nyawa.

Versi ini adalah perbaikan menyeluruh dari `larihebat.zip` awal:

- Karakter GLB tampil, berskala benar, menghadap arah lari, dan animasi jalannya
  dimainkan dengan `SkeletonUtils.clone` + `AnimationMixer`.
- Gerbang finish benar-benar mengakhiri permainan dengan bonus waktu dan nyawa.
- Skor jarak terakumulasi pecahan, tidak lagi selalu nol.
- Palang ungu hanya mengenai pemain yang berdiri; meluncur bisa melewatinya.
- Kompas lama diganti progres finish dan sisa meter.
- Kontrol dibuat khusus runner: pindah lajur, lompat, meluncur, dan ngebut.
  Menahan arah tidak membuat pemain melewati dua lajur.
- Lintasan selalu menyisakan lajur aman dan berisi koin, bintang, perisai,
  magnet, serta hati.
- Musik runner 132 BPM dan efek suara dibuat dengan WebAudio, tanpa file audio.
- Rapier, kode starter, model tak terpakai, font CJK, dan bahasa sisa template
  dibuang. Bundle produksi sekitar 1,3 MB mentah.

## Cara main

| Aksi | Keyboard | Gamepad | HP |
| --- | --- | --- | --- |
| Pindah lajur | A/D atau panah kiri/kanan | D-pad atau stik kiri | Geser kiri/kanan |
| Lompat | Spasi, W, atau panah atas | A atau D-pad atas | Geser ke atas atau LOMPAT |
| Meluncur | S atau panah bawah | B atau D-pad bawah | Geser ke bawah atau TUNDUK |
| Ngebut | F atau J | X, LB, RB, atau RT | NGEBUT |
| Jeda | Esc atau P | Start | Tombol jeda |

Power-up:

- **Perisai** melindungi dari satu tabrakan.
- **Magnet** menarik koin dan bintang selama 8 detik.
- **Hati** menambah satu nyawa, maksimal 3.

Skor tertinggi dan pengaturan disimpan lokal di browser perangkat yang sama
dengan kunci `lari-hebat.save.v1`. Save lama `game3d.save` dibaca sekali untuk
migrasi. Tidak ada data yang dikirim ke server.

## Menjalankan source

Butuh Node.js dan npm.

```bash
npm install
npm run dev
```

Perintah lain:

```bash
npm run typecheck
npm test
npm run build
npm run build:single
npm run smoke
npm run preview
```

`npm run build` membuat folder `dist/` dan memeriksa anggaran ukuran bundle.
`npm run smoke` membutuhkan `dist/` yang sudah dibangun; ia membuka semua layar,
bermain di desktop dan ukuran HP, mencapai finish, memeriksa binding UI, dan
gagal bila ada error console. Screenshot smoke ditulis ke `shots/`.

`npm run build:single` membuat `dist/Lari-Hebat.html`, satu file playable
berisi JS/CSS/font/model yang bisa dibuka langsung. Untuk hosting, unggah isi
`dist/` ke hosting statis apa pun.

## Struktur penting

- `src/game/config.ts` — angka gameplay: waktu, finish, skor, kecepatan.
- `src/game/rules.ts` — aturan murni skor, jarak, finish, nyawa, bintang.
- `src/game/player.ts` — gerakan lajur/lompat/meluncur/ngebut dan animasi model.
- `src/game/world.ts` — lintasan, rintangan, pickup, power-up, dekorasi.
- `src/game/game.ts` — orkestrasi permainan, tutorial, efek, finish/kalah.
- `src/engine/input.ts` — keyboard, gamepad, dan aksi sentuh diskret.
- `src/ui/touch.ts` — swipe HP dan tombol LOMPAT/TUNDUK/NGEBUT.
- `src/ui/ui.ts` — lobby, bantuan, HUD, jeda, pengaturan, skor, hasil.
- `src/i18n/id.json` — seluruh teks Bahasa Indonesia.
- `assets/models/larihebat-runner-animated.glb` — karakter beranimasi yang dipakai.

## Catatan aset

Font ManusCC0 di `public/fonts/` berlisensi CC0 1.0; lihat
`public/fonts/ManusCC0-LICENSE.txt`. Tekstur karakter diperkecil dari
2048×2048 menjadi 1024×1024 agar game ringan di HP, tanpa mengubah rig atau
animasi.
