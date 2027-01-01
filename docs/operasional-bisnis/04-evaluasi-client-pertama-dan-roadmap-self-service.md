# 04 — Evaluasi Klien Pertama & Roadmap Penyempurnaan Self-Service

> **Konteks Dokumen:** Evaluasi pasca-acara klien pertama Sekarsiti (**Resma & Angga — `ORD-RESMA-ANGGA-001`**, acara 27 Desember 2026 di `resma-angga.ssiti.tech`) sebagai acuan merapikan Admin Dashboard, menyelaraskan fitur web *self-service*, dan merancang strategi transisi bisnis yang realistis untuk *solo founder*.
>
> **Tanggal Evaluasi:** 31 Desember 2026

---

## 1. Fakta & Pelajaran Utama dari Klien Pertama

### Data Aktual Penggunaan (`ORD-RESMA-ANGGA-001`)
- **Daftar Tamu Dibuat di Portal (`guest_links`)**: **94 nama tamu**
- **Konfirmasi Kehadiran (`rsvp_list`)**: **7 entri** (total **14 orang**: 5 Hadir, 1 Ragu, 1 Tidak Hadir)
- **Ucapan & Doa (`guestbook_entries`)**: **5 ucapan**
- **Pola Pemesanan**: Dilayani langsung (*concierge* via WhatsApp), data dikirim bertahap (nama & orang tua dulu → foto & maps menyusul → nomor rekening menyusul), lalu akun portal dibuatkan dengan email buatan (`resma@ssiti.tech`) agar klien tidak repot.

### 5 Pelajaran Penting dari Lapangan
1. **Klien jarang punya semua data sekaligus di hari pertama.** Nama, foto, link Google Maps, dan rekening dikirim mencicil. Alur *self-service* yang memaksa semuanya diisi lengkap sebelum bayar akan membuat banyak calon pembeli batal di tengah jalan.
2. **Tampilan *Preview Link* di WhatsApp sangat krusial.** Klien langsung sadar ketika link undangan menampilkan logo Sekarsiti, bukan foto dan nama mereka. Di pasar Indonesia yang trauma dengan penipuan `.apk`, *preview* foto mempelai + domain rapi (`nama.ssiti.tech`) adalah penentu utama kepercayaan tamu untuk berani mengklik link.
3. **Portal Mempelai butuh panduan instan di dalam halaman.** Klien baru bingung langkah pertama saat membuka portal sebelum diberi panduan PDF.
4. **Rasio tamu yang mengisi RSVP/ucapan masih rendah (7 dari 94 tamu).** Banyak tamu hanya membaca info acara lalu menutup halaman, sehingga pesan pengantar WA dan ajakan RSVP perlu dibuat lebih jelas.
5. **Keamanan & isolasi data wajib selesai sebelum skala membesar.** Bug *overwrite* `client_email` saat tamu mengisi ucapan sempat mengunci portal klien, dan audit lanjutan menemukan celah RLS serta `handle_new_user()` yang otomatis memberi `role = 'admin'`. Seluruh celah database ini kini sudah ditutup (migrasi `20261231000000`).

---

## 2. Pengingat: Bagaimana Alur Self-Service Web Bekerja Saat Ini

Agar tidak lupa bagaimana calon klien memesan mandiri di `ssiti.tech/?view=order` ([OrderDataFormPage.tsx](../../src/components/OrderDataFormPage.tsx)):

```
[Katalog Web] → Klik "Pesan Mandiri" (/?view=order)
       ↓
[1. Wajib Login / Daftar Akun Mempelai]  ← Titik gesekan (friction) pertama!
       ↓
[2. Mengisi 1 Halaman Panjang (6 Blok Form Sekaligus)]:
    1) Pilihan Desain Tema Seri Standar
    2) Data Kontak Pemesan
    3) Profil Kedua Mempelai
    4) Waktu & Lokasi Rangkaian Acara
    5) Unggah Foto & Media Dokumentasi (foto umum saja)
    6) Rekening Amplop Digital & Musik Pengiring
       ↓
[3. Klik "Lihat Pratinjau Nyata"] → Live Preview penuh
       ↓
[4. Klik "Lanjut Bayar"] → Buat draf `pending` → Midtrans Snap (QRIS / VA)
       ↓
[5. Webhook / Cek Status Terverifikasi] → Undangan `published` → Akses Portal Mempelai (/?view=portal)
```

---

## 3. Audit Celah: Klien Pertama vs Self-Service Web & Admin Dashboard

### A. Perbedaan Hasil Revisi Klien #1 vs Otomatisasi Self-Service
*(Catatan: **Preset warna tidak perlu ditambahkan** agar produk dan kode tetap sederhana serta tidak membingungkan klien.)*

| Aspek | Di Undangan Resma & Angga (Manual/Revisi) | Di Self-Service Web Saat Ini |
| :--- | :--- | :--- |
| **Thumbnail Preview Chat WA (`shareImage`)** | Ada foto khusus 1:1 (`chat-preview.jpg`) sehingga kartu WA tampil profesional. | **Belum ada input `shareImage`** di form order maupun editor. Rawan terpotong atau jatuh ke gambar default Sekarsiti. |
| **Kisah Cinta (`storyChapters`)** | Punya 3 babak kisah cinta. | **Belum ada form `storyChapters`** di `OrderDataFormPage.tsx` (padahal 7 template standar sudah mendukungnya). |
| **Foto Penutup (`closingImage`)** | Ada foto khusus di kotak penutup Sakinah Monogram. | **Belum ada slot `closingImage`** untuk template Seri Standar di `templateRegistry.ts`. |
| **Slot Foto `Sakinah Monogram`** | Punya foto mempelai wanita, pria, hero, penutup, dan share. | `standar-sakinah-monogram` belum didaftarkan di daftar `mediaSlots` lengkap di `templateRegistry.ts`. |
| **Panduan Portal Mempelai** | PDF dikirim manual lewat WhatsApp. | **Belum ada tombol panduan / checklist 3 langkah** langsung di dalam halaman Portal Mempelai. |

### B. Bagian Admin Dashboard yang Masih Berantakan
1. **Data awal (*seed/dummy*) & tampilan daftar pesanan**: Masih bercampur konsep *localStorage* fallback dengan data Supabase, serta belum memisahkan status aktif vs arsip kedaluwarsa (`expires_at`).
2. **Fitur & modal terlalu banyak untuk kebutuhan tahap awal**: Di `src/components/admin/` terdapat banyak modal terpisah (`ClientOrderEditor`, `GuestLinkModal`, `MediaSlotUploader`, `PortfolioItemEditorModal`, `ReferralPartnerModal`, `ShareOrderFormModal`) padahal alur inti sehari-hari hanya butuh: **Lihat daftar pesanan nyata → Edit data/foto (termasuk `shareImage`) → Salin link subdomain & kredensial portal**.
3. **Upload aset klien khusus masih manual ke `public/images/clients/`**: Untuk foto `chat-preview.jpg` kemarin harus dipotong lokal dan deploy ulang; seharusnya cukup unggah langsung ke Cloudinary dari Admin/Editor.
4. **2 template standar masih memakai `iframe` HTML lama**: `Timeless Botanical` dan `Voilier de Soie` belum dikonversi ke React native seperti 5 template lainnya.

---

## 4. Riset Metode Bisnis yang Cocok untuk Situasi Sekarsiti Saat Ini

Berdasarkan praktik terbaik transisi bisnis digital (*Concierge MVP → Productized Service → Self-Service SaaS*) dan karakteristik pasar undangan digital Indonesia:

### Metode 1: Model Hybrid ("Concierge-to-Self-Service" / White-Glove Fallback)
- **Prinsip**: Untuk *solo founder* di 1–20 klien pertama, **jangan memaksakan 100% self-service kaku**. Tetap tawarkan **2 jalur**:
  - **Jalur Mandiri (Self-Service)** untuk pembeli yang melek digital dan ingin langsung aktif malam itu juga (Rp69.000).
  - **Jalur Dibantu Admin / Mitra (*Concierge / White-Glove*)** tetap dipertahankan (misal lewat mitra WO/vendor atau bantuan WA), lalu setiap pertanyaan berulang dari klien manual dicatat untuk memperbaiki UX *self-service* (pola **Minimum Viable Automation / MVA**).
- **Manfaat**: Konversi penjualan tidak turun saat web masih disempurnakan, sekaligus setiap klien baru menjadi riset gratis untuk menemukan titik bingung di web.

### Metode 2: Pangkas *Onboarding Friction* & Percepat *Aha! Moment*
Dalam model jasa manual, empati manusia menutupi kerumitan; dalam *self-service*, formulir panjang langsung membuat pengunjung menutup tab.
1. **Jangan paksa semua data di depan (*Progressive Disclosure*)**:
   - Riset *productized-to-self-service* menunjukkan formulir panjang terasa seperti "PR sekolah".
   - Solusi: Bagi menjadi **Data Inti Wajib** (Template, Nama Mempelai, Tanggal, Lokasi — cukup untuk melihat *Aha! Moment* di Live Preview dan bayar), sementara **Foto, Kisah Cinta, Rekening, dan Thumbnail WA** bisa dilengkapi belakangan di Portal Mempelai!
2. **Smart Defaults (Hilangkan Halaman Kosong)**:
   - Pre-fill contoh teks ayat, kisah cinta, dan label acara yang realistis sehingga klien tinggal mengedit seperlunya, bukan menatap kolom kosong.
3. **Checklist 3 Langkah di Dalam Portal Mempelai (Bukan Tur Panjang)**:
   - Ganti penjelasan panjang dengan *widget* checklist ringkas di atas Portal Mempelai:
     1. *Lengkapi Foto & Preview Chat WA*
     2. *Tambah Daftar Nama Tamu*
     3. *Salin & Bagikan Link ke WhatsApp* (dilengkapi tombol buka panduan singkat / video 60 detik).

### Metode 3: Strategi Khusus Pasar Undangan Digital Indonesia (WhatsApp-First)
1. **Anti-Trauma Modus Penipuan `.apk`**:
   - Tamu di Indonesia sering ragu membuka tautan WA karena maraknya penipuan file `.apk`.
   - Solusi yang sudah dan perlu diperkuat di Sekarsiti:
     - Subdomain bersih HTTPS (`nama-pasangan.ssiti.tech`) + **wajib** ada `shareImage` agar kartu preview WA langsung menampilkan foto dan nama kedua mempelai.
     - Template teks pengantar WA bawaan di Portal Mempelai harus sopan, menyebut nama tamu secara personal, dan menyertakan kalimat ajakan ringan untuk mengisi konfirmasi kehadiran & doa (untuk mendongkrak rasio RSVP dari 7/94).
2. **Hindari Fitur *Auto-Blast* WA Tidak Resmi**:
   - Jangan tergoda membuat fitur *blast* massal otomatis karena rawan pemblokiran nomor oleh Meta dan biaya WhatsApp Cloud API. Alur *copy-paste* / tombol buka WA satu per satu per tamu di Portal Mempelai saat ini justru **paling aman, gratis, dan sesuai kebiasaan pasangan Indonesia**.

---

## 5. Roadmap Penyempurnaan Bertahap (Fokus & Tidak Over-Engineering)

### Fase 1 — Rapikan Fondasi Produk & Portal (Prioritas Utama)
- [x] **Samakan Kontrak Fitur Self-Service, Portal Client & Admin** (tanpa preset warna):
  - Daftarkan `mediaSlots` lengkap (`shareImage`, `heroImage`, `bridePortrait`, `groomPortrait`, `closingImage`, `galleryImages`) untuk seluruh template Seri Standar termasuk `standar-sakinah-monogram` di `templateRegistry.ts`.
  - Tambahkan slot **`shareImage` (Thumbnail Preview WA)** di Editor Admin & Portal Mempelai (unggah langsung ke Cloudinary) dan isi otomatis dari foto pertama pada form *self-service* (`OrderDataFormPage.tsx`).
  - Tambahkan editor opsional **`storyChapters` (Kisah Cinta)** di Portal Mempelai (`PortalDataFormTab.tsx`).
  - Pastikan `buildSlug()` menghasilkan slug aman DNS (maks. 60 karakter) agar subdomain otomatis (`https://<slug>.ssiti.tech`) langsung aktif lewat Worker wildcard saat pembayaran terverifikasi.
- [x] **Tanamkan Panduan & Checklist 3 Langkah di Portal Mempelai (`ClientPortal.tsx`)** serta perbarui ajakan RSVP/doa pada template pesan WA (`PortalShareTab.tsx`).
- [x] **Rapikan Admin Dashboard**: Hapus ketergantungan *dummy seed* yang membingungkan (`adminStore.ts`), perbarui tombol menjadi *Segarkan dari Database*, perbarui pesan akses klien ke subdomain & login email modern, serta tambahkan ajakan RSVP/doa di pesan WA.
- [x] **Selesaikan 2 Template Standar Terakhir**: Konversi `Timeless Botanical` & `Voilier de Soie` ke React native (keduanya lulus evaluasi visual putaran ke-2 dengan status **PASS**) dan hapus seluruh sisa file HTML di `templstandar/`.

### Fase 2 — Kurangi Gesekan Alur Self-Service & Tingkatkan Konversi
- [ ] **Sederhanakan Form Order (`OrderDataFormPage.tsx`)**: Pisahkan antara *Data Inti* (wajib untuk preview & bayar) dan *Data Tambahan* (opsional, bisa diisi nanti di Portal Mempelai), serta pertimbangkan agar calon pembeli bisa mencoba *Live Preview* sebelum dipaksa membuat akun.
- [ ] **Perbaiki Template Pesan WA di Portal**: Tambahkan kalimat ajakan hangat untuk mengisi RSVP & doa agar keterlibatan tamu meningkat.

### Fase 3 — Keandalan & Skala (Saat Klien Rutin > 5–10/Bulan)
- [ ] **Anti-Spam / Debounce RSVP & Ucapan**: Batasi pengiriman berulang cepat pada RPC `submit_guest_rsvp` & `submit_guest_wish`.
- [ ] **Analitik Kunjungan Sederhana**: Tambahkan pencatat kunjungan ringan per undangan (atau pasang Cloudflare Web Analytics) agar klien & admin bisa melihat jumlah pengunjung langsung di dashboard.
- [ ] **Masa Aktif Otomatis (`expires_at`)**: Set otomatis +3 bulan dari tanggal acara dengan status `archived` agar kuota Cloudflare tetap lega dan data rapi.
