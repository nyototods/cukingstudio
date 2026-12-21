# Desain: Portfolio Dan Neo Adiyatma

Tanggal: 21 Desember 2026
Status: disetujui dan dibuat

Tanda **[usulan]** berarti keputusan itu dari Claude dan masih bisa diganti.

## 1. Tujuan

Web portfolio pribadi yang nunjukin karya UI Dan sekarang, sekaligus arah berikutnya: game dev lewat Cuking Studio. Web-nya harus terasa kayak dibuat orang yang suka game, walaupun isinya masih karya UI.

**Pengunjung [usulan]:** orang yang mau ngajak kerja bareng, baik klien desain maupun teman bikin game. Mereka harus bisa lihat karya, paham orangnya, lalu kirim email.

**Berhasil kalau:**
- Pengunjung ingat "web yang ada konsol kucingnya".
- Karya pertama kelihatan setelah satu gerakan scroll dari hero.
- Email dan sosmed gampang ditemukan dari halaman mana pun.

**Yang dihindari:**
- Meniru arcade Odama.
- Animasi yang bikin karya susah dilihat.
- Mengaku sudah punya game atau klien yang belum ada.
- Karya bareng teman ditampilkan seolah buatan sendiri.

## 2. Objek utama: CUKING-01 [usulan]

Konsol game genggam yang bentuknya kepala kucing dari logo Cuking. Setiap bagian kucing punya fungsi:

| Bagian kucing | Jadi apa di konsol |
|---|---|
| Muka | Layar. Mata judesnya tampil di layar dan ngikutin kursor |
| Telinga | Tombol bahu L dan R, buat pindah project |
| Ekor di kanan | Engkol yang bisa diputar buat ganti project |
| Bantalan kaki | Tombol. Bantalan besar buat buka project |
| Kumis | Antena yang goyang pas konsol digerakkan |

Project disimpan sebagai kaset. Waktu project diganti, kasetnya masuk dari atas di antara dua telinga.

**Sifatnya:**
- Diam 20 detik: matanya merem dan ketiduran. Kursor gerak: bangun.
- Diklik berkali-kali: makin sebal, lalu buang muka sebentar.
- Email berhasil disalin: matanya senang sebentar, lalu balik judes.

## 3. Halaman

### Beranda

```
+--------------------------------------------------+
| [logo] Dan Neo              Work  About  Contact |
|                                                  |
|   DAN NEO          /\___/\                       |
|                   |  -   - |@   <- ekor/engkol   |
|                   |________|                     |
|                     o o  O        ADIYATMA       |
|                                                  |
|   I design interfaces.                           |
|   Games are next.                     scroll     |
+--------------------------------------------------+
```

1. **Hero:** nama besar dengan CUKING-01 menyela di antara hurufnya.
2. **Transisi:** saat scroll, kamera masuk ke layar konsol sampai layarnya memenuhi browser dan menjadi project pertama.
3. **Karya:** satu project per layar, dengan judul, peran, tahun, dan gambar besar. Klik untuk membuka ceritanya.
4. **About:** bio dan beberapa kartu miring yang bisa di-drag. Isinya: UI design, games, cats, dan Cuking Studio.
5. **Cuking Studio:** bagian pendek berisi logo dan kalimat "Future game studio. Currently one person and a grumpy cat logo."
6. **Kontak:** penutup gelap dengan email besar yang bisa disalin, tombol Fastwork, Instagram, Behance, dan Medium. CUKING-01 muncul lagi dalam keadaan tidur.

### Halaman project

Urutannya: judul, peran dan kredit, ringkasan, gambar, lalu project berikutnya. Kalau dibuat bareng teman, nama dan pembagian perannya ditulis di dekat judul.

## 4. Isi

**Bahasa:** Inggris.

**Bio [usulan]:**

> I'm Dan Neo Adiyatma. I design interfaces, and I'm slowly turning into a game developer.
>
> I like games so much that I've decided to make my own, built entirely to my own taste. If only three people ever play them, hi to all three.
>
> One day this becomes Cuking Studio. For now, it's me and a cat who looks disappointed in everyone.

**Kontak:**
- Email: adiyatmaneo@gmail.com
- Instagram: @nyuudesigns. Behance: nyoktod. Medium dan Fastwork: nyototod. Threads kosong, jadi tidak ditampilkan.

**Project sementara [urutan usulan]:**

| Urutan | Project | Jenis | Gambar yang ada |
|---|---|---|---|
| 1 | Tonera | Website aplikasi fitness | 3 |
| 2 | MØDA | Toko furnitur | 3 |
| 3 | lapakinstan | Pembuat website UMKM dengan AI | 3 |
| 4 | Startive | Jasa peluncuran brand lokal | 3 |
| 5 | Financer | Website layanan keuangan | 3 |
| 6 | Mamma Mia Ristorante | Website restoran | 13 screenshot |

Data project disimpan terpisah dari tampilan, jadi mengganti gambar atau menambah karya tidak perlu mengubah halaman. Sebagian screenshot Mamma Mia memuat bingkai browser dan harus di-crop sebelum dipakai.

## 5. Tampilan dan gerak

**Warna:** diambil dari logo, dengan nuansa hampir monokrom.
- Latar: putih gading
- Teks dan bagian gelap: cokelat tua logo, sebagai pengganti hitam
- Aksen: oranye telinga, cuma buat hal yang bisa diklik atau sedang aktif
- Warna lain hanya datang dari gambar project

**Huruf:** sans tebal untuk nama dan judul, serif tipis miring untuk satu-dua kata penekanan, seperti referensi The Ordinary.

**Bentuk:** ruang kosong lega, sudut membulat, dan sedikit coretan tangan. Kartu miring hanya dipakai di About.

**Gerak:** transisi hero adalah momen terbesar. Setelah itu animasinya kalem: teks muncul per baris, gambar terbuka saat masuk layar, dan perpindahan halaman memakai gerakan kaset masuk.

**HP dan akses:**
- Di HP, konsol lebih ringan dan digerakkan dengan geser atau tap.
- Kalau pengunjung mengaktifkan "reduce motion", zoom kamera diganti perpindahan sederhana.
- Kalau 3D gagal dimuat, gambar diam CUKING-01 tampil dan semua isi tetap bisa dibuka.
- Semua fungsi konsol juga tersedia lewat tombol dan link biasa, termasuk dengan keyboard.

## 6. Cara membuat objek 3D

| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **A. Dibentuk lewat kode dari garis logo** | Mirip logo, ringan, dan tiap bagian bisa bergerak | Detail permukaan lebih sederhana |
| B. Model dari Blender atau AI 3D | Detail lebih kaya | Bagian bergerak perlu dirapikan, file lebih berat |
| C. Video atau gambar hasil render | Hasil gambar paling terkontrol | Tidak bisa bereaksi bebas ke pengunjung |

**Pilihan [usulan]:** A, karena daya tarik utamanya ada di interaksi. Kalau nanti butuh detail lebih, modelnya bisa diganti tanpa mengubah halaman.

**Teknologi [usulan]:** Next.js untuk web, Three.js lewat React Three Fiber untuk objek 3D, dan GSAP untuk animasi scroll.

## 7. Batas versi pertama

**Masuk:** beranda, enam halaman project, CUKING-01 interaktif, versi HP, dan kontak.

**Belum masuk:** blog, CMS, form kontak, toko, dua bahasa, dan game yang bisa dimainkan. Mini game di layar CUKING-01 adalah kandidat pertama untuk versi kedua.

**Pemeriksaan sebelum selesai:**
- Semua link, tombol konsol, dan salin email berfungsi.
- Tampilan dicek di ukuran HP, tablet, dan desktop.
- Mode reduce motion dan kondisi 3D gagal dimuat dicek.
- Kelancaran animasi dicek di browser desktop dan simulasi HP.

## 8. Yang masih dibutuhkan dari Dan

| Data | Dipakai untuk | Sementara belum ada |
|---|---|---|
| Kredit tiap project: solo atau bareng siapa, dan peran Dan | Halaman project | Ditandai "credits coming soon" dan web belum dipublikasikan |
| Logo Cuking dalam SVG | Bentuk CUKING-01 | Digambar ulang dari PNG yang dikirim di chat |
| Tahun dan cerita singkat tiap project | Halaman project | Hanya memakai keterangan yang terlihat di gambar |
| Export baru dari Figma | Gambar project | Memakai file di `projectDesign` |

## 9. Perubahan setelah data lengkap masuk

- **Project utama:** Blockhub, lapakinstan, Tonera, MØDA, SebySwap, Financer. Blockhub di depan karena paling dekat dengan arah game dev.
- **Dilewati:** Mamma Mia (tata letaknya kembar dengan Financer), Startive (hanya ada potongan halaman), PT Fokus Solusi Infotama (masih berisi lorem ipsum), dan tiga poster WHO.
- **Tambahan:** lima poster yang digantung di jemuran, dan buku foto *Sisi Tenang Pesisir* yang bisa dibalik.
- **Zoom hero** memakai CSS sticky, bukan pin GSAP, supaya posisi scroll tetap benar saat menekan Back. GSAP dipakai untuk kartu yang bisa di-drag.
- **Teks serif** tidak jadi dipakai. Satu keluarga huruf sans ditambah huruf pixel di layar konsol sudah cukup.
