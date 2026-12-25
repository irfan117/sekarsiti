import { StandardTemplateId, TemplateId, ClientInvitationData } from '../types/clientInvitation';
import { STANDARD_TEMPLATES } from '../data/standardCatalog';

export interface MediaSlotDefinition {
  key: string;
  label: string;
  description: string;
  aspectRatio: string;
  recommendedCount?: string;
  isMultiple?: boolean;
  acceptsVideo?: boolean;
  videoOnly?: boolean;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  styleLabel: string;
  demoComponentKey: string;
  coverThumbnail: string;
  description: string;
  mediaSlots: MediaSlotDefinition[];
  hasDresscode: boolean;
  hasFilmstrip: boolean;
  hasStoryChapters: boolean;
  hasWaxSeal: boolean;
  defaultData: Partial<ClientInvitationData>;
}

const standardTemplateRegistry = Object.fromEntries(
  STANDARD_TEMPLATES.map((template) => {
    const id = template.id as StandardTemplateId;
    const imageSlot = (key: string, label: string, description: string, aspectRatio: string, isMultiple = false) => ({
      key,
      label,
      description,
      aspectRatio,
      ...(isMultiple ? { isMultiple: true } : {}),
    });

    return [id, {
      id,
      name: template.title,
      styleLabel: template.styleLabel,
      demoComponentKey: id,
      coverThumbnail: template.image,
      description: template.description,
      hasDresscode: false,
      hasFilmstrip: false,
      hasStoryChapters: id === 'standar-royal-classic' || id === 'standar-sakinah-monogram' || id === 'standar-langit-porselen' || id === 'standar-eclipse-amour' || id === 'standar-simpul-sutra' || id === 'standar-serenade-camelia' || id === 'standar-grand-pelaminan',
      hasWaxSeal: false,
      mediaSlots: [
        ...(id === 'standar-royal-classic' || id === 'standar-langit-porselen' || id === 'standar-eclipse-amour' || id === 'standar-simpul-sutra' || id === 'standar-grand-pelaminan' || id === 'standar-serenade-camelia' || id === 'standar-timeless-botanical' || id === 'standar-voilier-de-soie' || id === 'standar-modern-ivova' ? [
        imageSlot('heroImage', 'Foto sampul dan pembuka', 'Foto utama untuk sampul atau bagian pembuka template.', '16:9 atau 4:5'),
        imageSlot('bridePortrait', id === 'standar-modern-ivova' || id === 'standar-royal-classic' || id === 'standar-langit-porselen' || id === 'standar-eclipse-amour' || id === 'standar-simpul-sutra' || id === 'standar-serenade-camelia' || id === 'standar-grand-pelaminan' ? 'Potret mempelai wanita' : 'Potret utama pasangan', id === 'standar-modern-ivova' || id === 'standar-royal-classic' || id === 'standar-langit-porselen' || id === 'standar-eclipse-amour' || id === 'standar-simpul-sutra' || id === 'standar-serenade-camelia' || id === 'standar-grand-pelaminan' ? 'Foto potret untuk profil mempelai wanita.' : 'Foto potret pasangan yang ditampilkan pada bagian profil kedua mempelai.', '3:4'),
        ...(id === 'standar-modern-ivova' || id === 'standar-royal-classic' || id === 'standar-langit-porselen' || id === 'standar-eclipse-amour' || id === 'standar-simpul-sutra' || id === 'standar-serenade-camelia' || id === 'standar-grand-pelaminan' ? [imageSlot('groomPortrait', 'Potret mempelai pria', 'Foto potret untuk profil mempelai pria.', '3:4')] : []),
        imageSlot('galleryImages', 'Galeri momen', 'Koleksi foto untuk bagian galeri template.', 'Bebas', true),
        ] : []),
      ],
      defaultData: {
        brideName: template.demoData.brideName,
        brideFullName: template.demoData.brideName,
        brideParents: '',
        groomName: template.demoData.groomName,
        groomFullName: template.demoData.groomName,
        groomParents: '',
        eventDateFormatted: template.demoData.eventDate,
        countdownIsoDate: template.demoData.countdownDate,
        akadTime: '08.00 – 10.00 WIB',
        akadVenue: template.demoData.location,
        resepsiTime: '11.00 – 14.00 WIB',
        resepsiVenue: template.demoData.location,
        city: template.demoData.city,
        mapsUrl: 'https://maps.google.com',
        quoteText: template.demoData.loveQuote,
        quoteSource: '',
        bankName: template.demoData.bankName,
        accountNumber: template.demoData.accountNumber,
        accountHolder: template.demoData.accountHolder,
        songTitle: template.demoData.songTitle,
        audioUrl: template.demoData.audioUrl || '',
        mediaSlots: { galleryImages: [] },
      },
    } satisfies TemplateDefinition];
  })
) as unknown as Record<StandardTemplateId, TemplateDefinition>;

export const TEMPLATE_REGISTRY: Record<TemplateId, TemplateDefinition> = {
  'ruang-rasa': {
    id: 'ruang-rasa',
    name: 'Seri Editorial Modern (Ruang Rasa)',
    styleLabel: 'Modern Minimalis & Archival Broadsheet',
    demoComponentKey: 'editorial',
    coverThumbnail: '/images/editorial_couple_portrait_1790838636662.jpg',
    description: 'Estetika editorial majalah fine-art dengan tipografi Fraunces klasik, tata letak terbuka bebas kotak, dan esai foto babak perjalanan.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: true,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Poster Video Hero (Sampul & Pembuka)',
        description: 'Tampil sebagai latar utama di sampul pembuka dan Section 01 Pembuka (bisa unggah Foto maupun Video MP4/WebM)',
        aspectRatio: '16:9 atau 4:5',
        acceptsVideo: true
      },
      {
        key: 'heroVideo',
        label: 'Video Latar Sinematik Hero (Opsional)',
        description: 'Unggah video prewedding (.mp4 / .webm) jika ingin latar bergerak di Section 01 Pembuka (jika dikosongkan, otomatis menampilkan Foto Hero di atas)',
        aspectRatio: '16:9',
        acceptsVideo: true,
        videoOnly: true
      },
      {
        key: 'bridePortrait',
        label: 'Foto Mempelai Wanita (The Bride)',
        description: 'Potret mempelai wanita pada Section 02 Mempelai & Keluarga',
        aspectRatio: '3:4'
      },
      {
        key: 'groomPortrait',
        label: 'Foto Mempelai Pria (The Groom)',
        description: 'Potret mempelai pria pada Section 02 Mempelai & Keluarga',
        aspectRatio: '3:4'
      },
      {
        key: 'galleryImages',
        label: 'Galeri Momen Editorial (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh foto prewedding/momen perayaan sebanyak apa pun. Otomatis tampil di Galeri Momen (Section 07) sekaligus menjadi sumber foto Panel Kiri Desktop, Spotlight, & Penutup.',
        aspectRatio: 'Bebas (3:4 / 4:3 / 16:9)',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Panel Kiri Desktop / Monograf 35mm (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk Panel Kiri (Kuratorial, Klise Proof, Reel Sinema, & Spotlight). Jika dikosongkan, Panel Kiri otomatis menampilkan seluruh foto asli yang diupload admin di atas.',
        aspectRatio: '4:3 atau 16:9',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Pembatas Momen / Spotlight (Section 04 · Opsional)',
        description: 'Foto latar penuh pada jeda puitis Section 04 Momen (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '3:4 atau 16:9'
      },
      {
        key: 'closingImage',
        label: 'Foto Latar Penutup / Closing (Section 11 · Opsional)',
        description: 'Foto latar penuh pada bagian akhir ucapan terima kasih Section 11 (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '3:4 atau 16:9'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Section 08 · Opsional)',
        description: 'Gambar kode QRIS untuk modal Tampilkan QRIS pada bagian Tanda Kasih',
        aspectRatio: '1:1'
      },
      {
        key: 'waxSealEmblem',
        label: 'Emblem Segel Lilin Pembuka & Monograf (Opsional)',
        description: 'Gambar segel/monogram bulat pada tombol Buka Undangan dan kolofon Panel Kiri',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Kirana',
      brideFullName: 'Kirana Ayu Lestari, S.Ds.',
      brideParents: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Sinta Maharani',
      brideInstagram: '@kiranaayuu',
      groomName: 'Adhitya',
      groomFullName: 'Adhitya Nugraha, B.Eng.',
      groomParents: 'Putra kedua dari Bapak Suryanto Nugraha & Ibu Ratna Dewi',
      groomInstagram: '@adhityanugraha',
      eventDateFormatted: 'Minggu, 14 Februari 2027',
      countdownIsoDate: '2027-02-14T08:00:00',
      akadTime: '08.00 – 09.30 WIB',
      akadVenue: 'Ruang Bimasena, Aryaduta Hotel',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Grand Ballroom, Aryaduta Hotel',
      city: 'Jakarta Selatan',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya, serta menjadikan di antara kamu rasa kasih dan sayang.',
      quoteSource: 'QS. Ar-Rum : 21',
      bankName: 'BCA',
      accountNumber: '8271029384',
      accountHolder: 'Kirana Ayu Lestari',
      songTitle: 'Until I Found You - Stephen Sanchez (Violin Solo)',
      audioUrl: ''
    }
  },

  'malam-zamrud': {
    id: 'malam-zamrud',
    name: 'Malam Zamrud (Art Deco & Emerald)',
    styleLabel: 'Art Deco Megah & Zamrud Malam',
    demoComponentKey: 'malam-zamrud',
    coverThumbnail: '/images/art_deco_emerald_couple_1790840336340.jpg',
    description: 'Kemewahan palet onyx malam dan emas kuningan Art Deco dengan fitur panduan dresscode dan amplop multi-rekening.',
    hasDresscode: true,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Poster Video Hero Onyx Art Deco',
        description: 'Latar pembuka suasana malam megah ballroom (bisa unggah Foto maupun Video MP4/WebM)',
        aspectRatio: '16:9',
        acceptsVideo: true
      },
      {
        key: 'heroVideo',
        label: 'Video Latar Hero Malam Zamrud (Opsional)',
        description: 'Unggah video prewedding (.mp4 / .webm) untuk diputar otomatis di Section Video Hero',
        aspectRatio: '16:9',
        acceptsVideo: true,
        videoOnly: true
      },
      {
        key: 'bridePortrait',
        label: 'Potret Mempelai Wanita Art Deco',
        description: 'Foto potret mempelai wanita berbingkai kubah lengkung',
        aspectRatio: '3:4'
      },
      {
        key: 'groomPortrait',
        label: 'Potret Mempelai Pria Art Deco',
        description: 'Foto potret mempelai pria berbingkai kubah lengkung',
        aspectRatio: '3:4'
      },
      {
        key: 'galleryImages',
        label: 'Galeri Kemewahan Resepsi (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh foto venue, cincin, dan kemewahan resepsi sebanyak apa pun. Otomatis menjadi sumber foto Filmstrip Samping, Spotlight, & Penutup.',
        aspectRatio: '3:4 atau 1:1',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Filmstrip Panel Kiri & Kanan Desktop (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk deretan filmstrip vertikal di kiri & kanan layar desktop. Jika dikosongkan, otomatis menampilkan seluruh foto asli yang diupload admin di atas.',
        aspectRatio: '3:4',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Pembatas Momen / Spotlight & Venue (Opsional)',
        description: 'Foto latar untuk bagian Spotlight dan ilustrasi Venue (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '16:9 atau 3:4'
      },
      {
        key: 'closingImage',
        label: 'Foto Latar Penutup / Closing (Opsional)',
        description: 'Foto latar penuh pada bagian akhir ucapan terima kasih (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '16:9 atau 3:4'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar QRIS untuk penerimaan tanda kasih tamu instan',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Kirana',
      brideFullName: 'Kirana Ayu Lestari',
      brideParents: 'Putri tercinta Bapak Hendra Wijaya & Ibu Sinta Maharani',
      groomName: 'Adhitya',
      groomFullName: 'Adhitya Nugraha',
      groomParents: 'Putra tercinta Bapak Suryanto Nugraha & Ibu Ratna Dewi',
      eventDateFormatted: 'Sabtu, 14 Februari 2027',
      countdownIsoDate: '2027-02-14T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Grand Ballroom Aryaduta Hotel',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Grand Ballroom Aryaduta Hotel',
      city: 'Jakarta Selatan',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Bunga melati tumbuh berseri, mekar indah di taman hati. Dua insan berjanji sehidup semati, menyatu dalam ikatan suci.',
      quoteSource: 'Syair Kasih Klasik',
      bankName: 'BCA',
      accountNumber: '1234567890',
      accountHolder: 'Kirana Ayu Lestari',
      secondaryBankName: 'Bank Mandiri',
      secondaryAccountNumber: '140001928374',
      secondaryAccountHolder: 'Adhitya Nugraha',
      songTitle: 'Midnight Waltz - Gatsby Evening Strings',
      audioUrl: ''
    }
  },

  'setangkai': {
    id: 'setangkai',
    name: 'Kertas Sage',
    styleLabel: 'Botanikal Sage & Kertas Gading',
    demoComponentKey: 'damar-alya',
    coverThumbnail: '/images/sage_outdoor_couple_portrait_1790919006777.jpg',
    description: 'Nuansa kertas gading dan dedaunan sage outdoor yang menenangkan dengan panggung desktop interaktif dan wipe-reveal.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Video Hero Sage Outdoor',
        description: 'Potret atau video pasangan di alam terbuka bertema sage green',
        aspectRatio: '16:9',
        acceptsVideo: true
      },
      {
        key: 'bridePortrait',
        label: 'Foto Mempelai Wanita',
        description: 'Potret pengantin wanita bergaya gading natural',
        aspectRatio: '4:5'
      },
      {
        key: 'groomPortrait',
        label: 'Foto Mempelai Pria',
        description: 'Potret pengantin pria berlatar alam teduh',
        aspectRatio: '4:5'
      },
      {
        key: 'galleryImages',
        label: 'Galeri Wipe-Reveal (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh koleksi foto horizontal dan vertikal sebanyak apa pun. Otomatis mengisi Galeri, Panggung Kiri Desktop, Spotlight, & Penutup.',
        aspectRatio: '4:5',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Panggung Kiri Desktop (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk Panggung Kiri interaktif yang berganti mengikuti scroll bab. Jika dikosongkan, otomatis memakai foto asli dari Galeri/Hero di atas.',
        aspectRatio: '4:5',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Pembatas Momen / Spotlight (Opsional)',
        description: 'Foto jeda puitis di antara rangkaian acara & galeri (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '16:9 atau 4:5'
      },
      {
        key: 'closingImage',
        label: 'Foto Latar Penutup / Closing (Opsional)',
        description: 'Foto potret penutup pada bagian akhir ucapan terima kasih (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '4:5'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar kode QRIS untuk bagian Tanda Kasih',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Alya',
      brideFullName: 'Alya Puspita Ningrum',
      brideParents: 'Putri dari Bapak Bambang Tri Atmojo & Ibu Sri Wahyuni',
      groomName: 'Damar',
      groomFullName: 'Damar Aji Wibisono',
      groomParents: 'Putra dari Bapak Suhartono Wibisono & Ibu Endang Lestari',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T07:30:00',
      akadTime: '07.30 – 09.00 WIB',
      akadVenue: 'Griya Kunang Estate, Jl. Kaliurang Km. 12',
      resepsiTime: '10.30 – 13.30 WIB',
      resepsiVenue: 'Griya Kunang Lawn & Pavilion',
      city: 'Sleman, Yogyakarta',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Dan di antara tanda-tanda kebesaran-Nya ialah diciptakan-Nya untukmu pasangan hidup, agar engkau merasa tenteram di sisinya.',
      quoteSource: 'QS. Ar-Rum : 21',
      bankName: 'BCA',
      accountNumber: '8801234567',
      accountHolder: 'Damar Aji Wibisono',
      audioUrl: '',
      songTitle: 'Until I Found You - Acoustic Strings'
    }
  },

  'suasana': {
    id: 'suasana',
    name: 'Jurnal Dua Hati (Buku Catatan Vintage)',
    styleLabel: 'Jurnal Antik & Buku Bersegel Lilin',
    demoComponentKey: 'jurnal-dua-hati',
    coverThumbnail: '/images/film_vintage_couple_1791034007642.jpg',
    description: 'Sensasi membuka buku jurnal antik bersampul kulit navy, segel lilin emas, dan foto-foto polaroid miring organik.',
    hasDresscode: true,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: true,
    mediaSlots: [
      {
        key: 'waxSealEmblem',
        label: 'Emblem Segel Lilin Emas (Opsional)',
        description: 'Segel lilin monogram pada sampul buku jurnal',
        aspectRatio: '1:1'
      },
      {
        key: 'heroImage',
        label: 'Foto / Video Pembuka Lembar Jurnal',
        description: 'Potret atau video pembuka pada sampul dan halaman pertama buku jurnal',
        aspectRatio: '16:9',
        acceptsVideo: true
      },
      {
        key: 'bridePortrait',
        label: 'Foto Polaroid Mempelai Wanita',
        description: 'Potret polaroid dengan sudut miring hangat',
        aspectRatio: '1:1'
      },
      {
        key: 'groomPortrait',
        label: 'Foto Polaroid Mempelai Pria',
        description: 'Potret polaroid dengan sudut miring hangat',
        aspectRatio: '1:1'
      },
      {
        key: 'galleryImages',
        label: 'Koleksi Lembar Foto Polaroid (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh koleksi foto polaroid sebanyak apa pun. Otomatis mengisi Galeri Polaroid, Panel Meja Kiri & Kanan Desktop, Momen, & Penutup.',
        aspectRatio: '1:1',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Panel Meja Kiri & Kanan Desktop (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk lembar polaroid di sisi kiri & kanan meja desktop. Jika dikosongkan, otomatis menampilkan foto asli yang diupload admin di atas.',
        aspectRatio: '1:1 atau 4:5',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Momen & Sketsa Lokasi (Opsional)',
        description: 'Foto jeda Momen & ilustrasi Venue (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '4:3 atau 1:1'
      },
      {
        key: 'closingImage',
        label: 'Foto Polaroid Penutup Jurnal (Opsional)',
        description: 'Foto polaroid terakhir pada lembar penutup buku jurnal (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '1:1'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar kode QRIS untuk bagian Tanda Kasih',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Kirana',
      brideFullName: 'Kirana Ayu Lestari',
      brideParents: 'Putri Bapak Hendra Wijaya & Ibu Sinta Maharani',
      groomName: 'Adhitya',
      groomFullName: 'Adhitya Nugraha',
      groomParents: 'Putra Bapak Suryanto Nugraha & Ibu Ratna Dewi',
      eventDateFormatted: 'Minggu, 14 Februari 2027',
      countdownIsoDate: '2027-02-14T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Paviliun Joglo Heritage Aryaduta',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Taman Asri Ballroom Aryaduta',
      city: 'Jakarta Selatan',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Di lembar hari yang tenang, kisah kita ditulis dengan doa dan harapan suci.',
      quoteSource: 'Catatan Kasih Dua Hati',
      bankName: 'BCA',
      accountNumber: '8271029384',
      accountHolder: 'Kirana Ayu Lestari',
      songTitle: 'Nostalgic Vinyl Strings - Acoustic Serenade'
    }
  },

  'lembayung': {
    id: 'lembayung',
    name: 'Larasati & Fajar (Reel Sinematik 35mm)',
    styleLabel: 'Reel Film Analog 35mm & Tiket Bioskop',
    demoComponentKey: 'reel-sinematik',
    coverThumbnail: '/images/film_vintage_couple_1791034007642.jpg',
    description: 'Sensasi rol film analog 35mm lengkap dengan perforasi film, reservasi tiket bioskop klasik, dan layar akhir TAMAT.',
    hasDresscode: false,
    hasFilmstrip: true,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Frame Rol Film / Video Pembuka (35mm)',
        description: 'Frame foto atau video utama dengan grain dan efek analog hangat',
        aspectRatio: '3:2',
        acceptsVideo: true
      },
      {
        key: 'heroVideo',
        label: 'Video Klise Sinematik Pembuka (Opsional)',
        description: 'Unggah video prewedding (.mp4 / .webm) untuk diputar sebagai latar layar sinema pembuka',
        aspectRatio: '16:9',
        acceptsVideo: true,
        videoOnly: true
      },
      {
        key: 'bridePortrait',
        label: 'Frame Rol Mempelai Wanita',
        description: 'Potret pengantin wanita bergaya analog retro',
        aspectRatio: '4:5'
      },
      {
        key: 'groomPortrait',
        label: 'Frame Rol Mempelai Pria',
        description: 'Potret pengantin pria bergaya vintage blazer',
        aspectRatio: '4:5'
      },
      {
        key: 'filmstripImages',
        label: 'Deretan Frame Filmstrip Klise 35mm (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Rangkaian foto klise film 35mm berlubang perforasi tanpa batas kuota',
        aspectRatio: '3:2',
        isMultiple: true
      },
      {
        key: 'galleryImages',
        label: 'Papan Foto Polaroid Gabus / Corkboard (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh foto momen tersemat jarum pentul merah di papan gabus sebanyak apa pun',
        aspectRatio: '1:1',
        isMultiple: true
      },
      {
        key: 'closingImage',
        label: 'Frame Foto Penutup Layar Akhir / TAMAT (Opsional)',
        description: 'Foto penutup sebelum kredit akhir TAMAT (jika dikosongkan, otomatis mengambil dari foto Galeri/Filmstrip yang diupload admin)',
        aspectRatio: '3:2 atau 16:9'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar kode QRIS untuk bagian Tanda Kasih',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Larasati',
      brideFullName: 'Larasati Sekar Kinanti, S.Sn.',
      brideParents: 'Putri tercinta Bapak Danang Triputra & Ibu Ratna Susilowati',
      groomName: 'Fajar',
      groomFullName: 'Fajar Nugraha Pratama, S.T.',
      groomParents: 'Putra tercinta Bapak Hendrawan Pratama & Ibu Nuraini Dewi',
      eventDateFormatted: 'Sabtu, 24 Oktober 2026',
      countdownIsoDate: '2026-10-24T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Paviliun Rinjani, Sanur Heritage Estate',
      resepsiTime: '11.00 – 15.00 WIB',
      resepsiVenue: 'Amphitheater Garden, Sanur Estate',
      city: 'Denpasar, Bali',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Seperti rol film 35mm yang merekam tiap detik berharga, cinta kita adalah sinema abadi yang tak lekang waktu.',
      quoteSource: 'Sinema Kasih Kita',
      bankName: 'Bank BRI',
      accountNumber: '034101002938501',
      accountHolder: 'Fajar Nugraha Pratama',
      secondaryBankName: 'Bank BCA',
      secondaryAccountNumber: '8271029384',
      secondaryAccountHolder: 'Larasati Sekar Kinanti',
      songTitle: 'Lagu Senja Analog - 35mm Acoustic Tape'
    }
  },
  'cetak-biru': {
    id: 'cetak-biru',
    name: 'Cetak Biru Kami (Architectural Blueprint)',
    styleLabel: 'Cyanotype & Cetak Biru Arsitektur',
    demoComponentKey: 'cetak-biru',
    coverThumbnail: '/images/blueprint_couple_hero_1791171076790.jpg',
    description: 'Desain bergaya cetak biru (cyanotype) arsitektur dengan tata letak desktop 3 zona asimetris, garis ukur interaktif, potret tampak mempelai, denah lokasi SVG, dan pita ukur hitung mundur.',
    hasDresscode: true,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Video Sampul Hero Cetak Biru',
        description: 'Foto atau video sampul utama pasangan dengan efek gerak pelan (Ken Burns).',
        aspectRatio: '3:4',
        acceptsVideo: true
      },
      {
        key: 'groomPortrait',
        label: 'Foto Potret Mempelai Pria (Tampak 01)',
        description: 'Potret tunggal mempelai pria pada lembar Tampak & Profil Mempelai.',
        aspectRatio: '3:4'
      },
      {
        key: 'bridePortrait',
        label: 'Foto Potret Mempelai Wanita (Tampak 02)',
        description: 'Potret tunggal mempelai wanita pada lembar Tampak & Profil Mempelai.',
        aspectRatio: '3:4'
      },
      {
        key: 'galleryImages',
        label: 'Lembar Dokumentasi Galeri & Tampak (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh foto prewedding sebanyak apa pun untuk Galeri Masonry, Tampak A/B, Panel Samping Cetak Biru, & Penutup.',
        aspectRatio: '3:4',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Panel Samping Cetak Biru Desktop (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk bingkai arsitektur di sisi kiri & kanan layar desktop. Jika dikosongkan, otomatis memakai foto asli dari Galeri/Hero di atas.',
        aspectRatio: '3:4 atau 4:3',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Fullbleed & Tampak A/B (Opsional)',
        description: 'Foto pembatas bentang penuh (Fullbleed / Elevation) di sela lembar cetak biru (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '16:9 atau 3:4'
      },
      {
        key: 'closingImage',
        label: 'Foto Latar Penutup / Closing Cetak Biru (Opsional)',
        description: 'Foto latar pada lembar penutup akhir (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '3:4 atau 16:9'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar kode QRIS untuk bagian Tanda Kasih',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Ayunda Kirana',
      brideFullName: 'Ayunda Kirana Putri',
      brideParents: 'Bapak Yoga Prasetyo & Ibu Ratna Dewi',
      brideInstagram: '@ayundakirana',
      groomName: 'Raka Pradipta',
      groomFullName: 'Raka Pradipta Wijaya',
      groomParents: 'Bapak Hendra Wijaya & Ibu Sulastri',
      groomInstagram: '@rakapradipta',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 – 09.30 WIB',
      akadVenue: 'Gedung Serba Guna Wastu Kencana',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Serba Guna Wastu Kencana',
      city: 'Bandung',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gedung+Wastu+Kencana+Bandung',
      quoteText: '"Setiap bangunan yang kokoh dimulai dari satu garis sederhana. Punya kami dimulai dari satu percakapan panjang yang tak pernah selesai."',
      quoteSource: 'Catatan Arsitek, 2026',
      bankName: 'BCA',
      accountNumber: '1280 5566 990',
      accountHolder: 'Ayunda Kirana Putri',
      songTitle: 'Blueprint Acoustic Strings - Instrumental'
    }
  },
  'atlas-cinta': {
    id: 'atlas-cinta',
    name: 'Atlas Cinta (Jurnal Perjalanan & Kartu Pos)',
    styleLabel: 'Jurnal Perjalanan & Peta Topografi',
    demoComponentKey: 'atlas-cinta',
    coverThumbnail: '/images/atlas_cinta_hero_cover_1791177934302.jpg',
    description: 'Konsep jurnal perjalanan & atlas ekspedisi cinta dengan dua panel mengambang di desktop (konten di kiri, kartu pos foto dinamis di kanan), rute pesawat terbang, boarding pass hitung mundur, dan peta kontur topografi.',
    hasDresscode: true,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Video Sampul Hero Atlas (Titik 01)',
        description: 'Latar foto atau video pembuka perjalanan dengan animasi rute pesawat terbang.',
        aspectRatio: '3:4',
        acceptsVideo: true
      },
      {
        key: 'bridePortrait',
        label: 'Potret Mempelai Wanita (Penjelajah 01)',
        description: 'Foto mempelai wanita untuk cermin panel kartu pos kanan & potret perjalanan.',
        aspectRatio: '3:4'
      },
      {
        key: 'groomPortrait',
        label: 'Potret Mempelai Pria (Penjelajah 02)',
        description: 'Foto mempelai pria untuk cermin panel kartu pos kanan.',
        aspectRatio: '3:4'
      },
      {
        key: 'galleryImages',
        label: 'Koleksi Kartu Pos & Snapshot Perjalanan (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Unggah seluruh foto perjalanan sebanyak apa pun untuk Grid Kartu Pos, Carousel, Panel Kartu Pos Kanan Desktop, Interlude, dan Penutup.',
        aspectRatio: '3:4 atau 4:3',
        isMultiple: true
      },
      {
        key: 'leftPanelImages',
        label: 'Koleksi Foto Panel Kartu Pos Kanan Desktop (Bebas Jumlah · Opsional)',
        description: 'Unggah foto khusus untuk Panel Kartu Pos mengambang di sebelah kanan layar desktop. Jika dikosongkan, otomatis memakai foto asli dari Galeri/Hero di atas.',
        aspectRatio: '3:4',
        isMultiple: true
      },
      {
        key: 'spotlightImage',
        label: 'Foto Interlude & Pemandangan Parallax (Opsional)',
        description: 'Foto lanskap pembatas perjalanan (Interlude & Full Plate) (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '16:9 atau 4:3'
      },
      {
        key: 'closingImage',
        label: 'Foto Latar Penutup Ekspedisi / Closing (Opsional)',
        description: 'Foto latar penuh pada penutup akhir Atlas Cinta (jika dikosongkan, otomatis mengambil dari foto Galeri/Hero yang diupload admin)',
        aspectRatio: '3:4 atau 16:9'
      },
      {
        key: 'qrisImageUrl',
        label: 'Barcode QRIS Tanda Kasih (Opsional)',
        description: 'Gambar kode QRIS untuk bagian Tanda Kasih',
        aspectRatio: '1:1'
      }
    ],
    defaultData: {
      brideName: 'Wulan',
      brideFullName: 'Wulan Citra Maheswari',
      brideParents: 'Bapak Slamet Riyadi & Ibu Anita Kurniawati',
      brideInstagram: '@wulancitra',
      groomName: 'Dimas',
      groomFullName: 'Dimas Prakoso Wibowo',
      groomParents: 'Bapak Joko Susanto & Ibu Lilis Nuraini',
      groomInstagram: '@dimasprakoso',
      eventDateFormatted: 'Sabtu, 5 Desember 2026',
      countdownIsoDate: '2026-12-05T08:00:00',
      akadTime: 'Pukul 08.00 WIB',
      akadVenue: 'Rumah Kayu Cikole, Jl. Raya Tangkuban Perahu KM 12',
      resepsiTime: 'Pukul 11.00 – 14.00 WIB',
      resepsiVenue: 'Rumah Kayu Cikole, Jl. Raya Tangkuban Perahu KM 12',
      city: 'Lembang, Jawa Barat',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rumah+Kayu+Cikole+Lembang',
      quoteText: 'Setiap perjalanan panjang dimulai dari satu langkah kecil — dan langkah kami dimulai dari sebuah nama yang kini menjadi tujuan.',
      quoteSource: 'Prolog, Atlas Cinta',
      bankName: 'BRI',
      accountNumber: '0091234567890',
      accountHolder: 'Wulan Citra Maheswari',
      songTitle: 'Atlas Perjalanan Senja - Acoustic Folk Guitar'
    }
  },
  'noir-editorial': {
    id: 'noir-editorial',
    name: 'Noir Editorial (Azalia & Dias)',
    styleLabel: 'Monochrome Editorial & Split Screen',
    demoComponentKey: 'noir-editorial',
    coverThumbnail: '/images/editorial_couple_portrait_1790838636662.jpg',
    description: 'Estetika monokrom hitam-putih fine art dengan split screen desktop imersif, monogram besar, tipografi Cormorant Garamond, laci tanda kasih, dan lightbox galeri momen.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto Sampul & Panel Kiri Desktop (Hero)',
        description: 'Tampil pada sampul pembuka dan panel kiri desktop dengan watermark monogram besar.',
        aspectRatio: '3:4',
        acceptsVideo: false
      },
      {
        key: 'groomPortrait',
        label: 'Potret Mempelai Pria (The Groom)',
        description: 'Foto mempelai pria di section Mempelai.',
        aspectRatio: '3:4'
      },
      {
        key: 'bridePortrait',
        label: 'Potret Mempelai Wanita (The Bride)',
        description: 'Foto mempelai wanita di section Mempelai.',
        aspectRatio: '3:4'
      },
      {
        key: 'galleryImages',
        label: 'Galeri Momen (Bebas Jumlah · Tanpa Batas Minimal/Maksimal)',
        description: 'Koleksi foto prewedding/momen untuk kolase grid dan lightbox.',
        aspectRatio: 'Bebas (3:4 / 1:1 / 16:9)',
        isMultiple: true
      },
      {
        key: 'closingImage',
        label: 'Foto Penutup (Closing)',
        description: 'Foto lanskap di bagian footer sebelum kredit.',
        aspectRatio: '16:9'
      }
    ],
    defaultData: {
      brideName: 'Azalia',
      brideFullName: 'Azalia Fasya',
      brideParents: 'Putri pertama dari Bapak Fasya Rahman & Ibu Dewi Lestari',
      brideInstagram: '@azaliafasya',
      groomName: 'Dias',
      groomFullName: 'Dias Taufik',
      groomParents: 'Putra kedua dari Bapak Taufik Hidayat & Ibu Ratna Sari',
      groomInstagram: '@diastaufik',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Masjid Agung Al-Furqon',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Sasana Budaya',
      city: 'Bandung',
      mapsUrl: 'https://maps.google.com',
      quoteText: '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.”',
      quoteSource: 'QS. Ar-Rum : 21',
      bankName: 'BCA',
      accountNumber: '1234 5678 9012',
      accountHolder: 'Azalia Fasya',
      songTitle: 'Until I Found You - Acoustic Strings'
    }
  },
  'lantera': {
    id: 'lantera',
    name: 'Lantera (Nadia & Raka)',
    styleLabel: 'Onyx Black & Gold Luxury',
    demoComponentKey: 'lantera',
    coverThumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    description: 'Estetika malam onyx mewah beraksen emas bercahaya, partikel kunang-kunang melayang, shimmer text, dan 3 kolom desktop layout dengan panel foto reaktif.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: false,
    hasWaxSeal: false,
    mediaSlots: [
      { key: 'heroImage', label: 'Foto Sampul & Hero', description: 'Foto cover utama mempelai.', aspectRatio: '3:4' },
      { key: 'bridePortrait', label: 'Potret Mempelai Wanita', description: 'Foto pengantin wanita.', aspectRatio: '3:4' },
      { key: 'groomPortrait', label: 'Potret Mempelai Pria', description: 'Foto pengantin pria.', aspectRatio: '3:4' },
      { key: 'galleryImages', label: 'Galeri Momen', description: 'Koleksi foto galeri.', aspectRatio: 'Bebas', isMultiple: true },
      { key: 'closingImage', label: 'Foto Penutup', description: 'Foto penutup sebelum ucapan terima kasih.', aspectRatio: '3:4' }
    ],
    defaultData: {
      brideName: 'Nadia',
      brideFullName: 'Nadia Safitri Rahmawati',
      brideParents: 'Putri dari Bapak Hendra Wijaya & Ibu Sri Lestari',
      groomName: 'Raka',
      groomFullName: 'Raka Aditya Pratama',
      groomParents: 'Putra dari Bapak Dedi Kurniawan & Ibu Ratna Dewi',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Masjid Al-Hikmah, Jl. Dago No. 12',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Serbaguna Parahyangan',
      city: 'Bandung',
      mapsUrl: 'https://maps.google.com',
      quoteText: '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan untukmu agar kamu merasa tenteram kepadanya.”',
      quoteSource: 'QS. Ar-Rum: 21',
      bankName: 'Bank Central Asia',
      accountNumber: '1234 5678 90',
      accountHolder: 'Nadia Safitri Rahmawati',
      songTitle: 'Golden Hour Instrumental'
    }
  },
  'pasang': {
    id: 'pasang',
    name: 'Pasang (Surat Dari Pesisir)',
    styleLabel: 'Coastal Tide & Sand Elegance',
    demoComponentKey: 'pasang',
    coverThumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    description: 'Nuansa pesisir pantai nan teduh dengan deburan ombak, rising tide water level pada split panel desktop, bingkai batu kerikil halus, dan gelombang interaktif.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: false,
    hasWaxSeal: false,
    mediaSlots: [
      { key: 'heroImage', label: 'Foto Sampul & Parallax Pesisir', description: 'Foto utama yang berinteraksi dengan pasang air.', aspectRatio: '3:4' },
      { key: 'bridePortrait', label: 'Potret Mempelai Wanita', description: 'Foto pengantin wanita berbingkai kerikil.', aspectRatio: '3:4' },
      { key: 'groomPortrait', label: 'Potret Mempelai Pria', description: 'Foto pengantin pria berbingkai kerikil.', aspectRatio: '3:4' },
      { key: 'galleryImages', label: 'Galeri Momen', description: 'Koleksi foto galeri pantai & prewedding.', aspectRatio: 'Bebas', isMultiple: true },
      { key: 'closingImage', label: 'Foto Penutup', description: 'Foto penutup dengan animasi lingkaran riak air.', aspectRatio: '3:4' }
    ],
    defaultData: {
      brideName: 'Nadia',
      brideFullName: 'Nadia Safitri Rahmawati',
      brideParents: 'Putri dari Bapak Hendra Wijaya & Ibu Sri Lestari',
      groomName: 'Raka',
      groomFullName: 'Raka Aditya Pratama',
      groomParents: 'Putra dari Bapak Dedi Kurniawan & Ibu Ratna Dewi',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Masjid Al-Hikmah, Jl. Dago No. 12',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Serbaguna Parahyangan',
      city: 'Bandung',
      mapsUrl: 'https://maps.google.com',
      quoteText: '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan untukmu agar kamu merasa tenteram kepadanya.”',
      quoteSource: 'QS. Ar-Rum: 21',
      bankName: 'Bank Central Asia',
      accountNumber: '1234 5678 90',
      accountHolder: 'Nadia Safitri Rahmawati',
      songTitle: 'Ocean Waves & Acoustic Strings'
    }
  },
  'pop-kuning': {
    id: 'pop-kuning',
    name: 'Pop Kuning (Neo-Brutalist Cheerful)',
    styleLabel: 'Sun Yellow & Tomato Neo-Brutalist',
    demoComponentKey: 'pop-kuning',
    coverThumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    description: 'Konsep neo-brutalist pop modern yang berani dan ceria, dilengkapi aksen pita washi tape, running marquee, dan panel kiri reaktif bergaya editorial kontemporer.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: false,
    hasWaxSeal: false,
    mediaSlots: [
      { key: 'heroImage', label: 'Foto Sampul (Polaroid Tape)', description: 'Foto polaroid sampul bertape merah.', aspectRatio: '4:5' },
      { key: 'bridePortrait', label: 'Potret Mempelai Wanita', description: 'Foto polaroid wanita.', aspectRatio: '3:4' },
      { key: 'groomPortrait', label: 'Potret Mempelai Pria', description: 'Foto polaroid pria.', aspectRatio: '3:4' },
      { key: 'galleryImages', label: 'Galeri Momen', description: 'Koleksi album polaroid bertape miring.', aspectRatio: 'Bebas', isMultiple: true },
      { key: 'closingImage', label: 'Foto Penutup', description: 'Foto penutup.', aspectRatio: '4:5' }
    ],
    defaultData: {
      brideName: 'Nadia',
      brideFullName: 'Nadia Safitri Putri',
      brideParents: 'Putri dari Bapak Hendra & Ibu Sari',
      groomName: 'Raka',
      groomFullName: 'Raka Mahendra',
      groomParents: 'Putra dari Bapak Dimas & Ibu Wulan',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 WIB',
      akadVenue: 'Masjid Agung Bandung, Jl. Dalem Kaum No. 14',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Sasana Budaya, Jl. Naripan No. 9',
      city: 'Bandung',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan untukmu agar kamu merasa tenteram kepadanya.',
      quoteSource: 'QS. Ar-Rum: 21',
      bankName: 'Bank BCA',
      accountNumber: '1234 5678 90',
      accountHolder: 'Nadia Safitri Putri',
      songTitle: 'Upbeat Indie Acoustic Joy'
    }
  },
  'porselen-biru': {
    id: 'porselen-biru',
    name: 'Porselen Biru (Azulejo Delft)',
    styleLabel: 'Cobalt Porcelain & Tile Arch',
    demoComponentKey: 'porselen-biru',
    coverThumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    description: 'Keindahan keramik porselen biru azulejo dengan motif ubin geometris klasik, bingkai lengkung arsitektur, tiket bertekstur notch, dan dock navigasi elegan.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: false,
    hasWaxSeal: false,
    mediaSlots: [
      { key: 'heroImage', label: 'Foto Sampul Lengkung', description: 'Foto sampul dengan bingkai arsitektural porselen.', aspectRatio: '3:4' },
      { key: 'bridePortrait', label: 'Potret Mempelai Wanita', description: 'Foto pengantin wanita berbingkai kubah.', aspectRatio: '3:5' },
      { key: 'groomPortrait', label: 'Potret Mempelai Pria', description: 'Foto pengantin pria berbingkai kubah.', aspectRatio: '3:5' },
      { key: 'galleryImages', label: 'Potret Kami (Galeri)', description: 'Koleksi potret grid porselen.', aspectRatio: 'Bebas', isMultiple: true },
      { key: 'closingImage', label: 'Foto Penutup', description: 'Foto penutup kubah porselen.', aspectRatio: '3:4' }
    ],
    defaultData: {
      brideName: 'Nadia',
      brideFullName: 'Nadia Safitri Putri',
      brideParents: 'Putri dari Bapak Hendra & Ibu Sari',
      groomName: 'Raka',
      groomFullName: 'Raka Mahendra',
      groomParents: 'Putra dari Bapak Dimas & Ibu Wulan',
      eventDateFormatted: 'Sabtu, 14 November 2026',
      countdownIsoDate: '2026-11-14T08:00:00',
      akadTime: '08.00 WIB',
      akadVenue: 'Masjid Agung Bandung, Jl. Dalem Kaum No. 14',
      resepsiTime: '11.00 – 14.00 WIB',
      resepsiVenue: 'Gedung Sasana Budaya, Jl. Naripan No. 9',
      city: 'Bandung',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan untukmu agar kamu merasa tenteram kepadanya.',
      quoteSource: 'QS. Ar-Rum: 21',
      bankName: 'Bank BCA',
      accountNumber: '1234 5678 90',
      accountHolder: 'Nadia Safitri Putri',
      songTitle: 'Classical Violin & Cello Serenade'
    }
  },
  'senja-kinanti': {
    id: 'senja-kinanti',
    name: 'Senja Kinanti (Terracotta Golden Hour)',
    styleLabel: 'Terracotta Rust & Golden Hour Cinematic',
    demoComponentKey: 'senja-kinanti',
    coverThumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
    description: 'Kehangatan tembaga terakota dan pesona golden hour sinematik dengan latar video atmosferik, sundial countdown melingkar, dan background photo parallax pada ikrar janji suci.',
    hasDresscode: false,
    hasFilmstrip: false,
    hasStoryChapters: false,
    hasWaxSeal: false,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto / Poster Video Hero',
        description: 'Foto sampul pembuka berlatar senja keemasan.',
        aspectRatio: '16:9 atau 4:5',
        acceptsVideo: true
      },
      {
        key: 'heroVideo',
        label: 'Video Latar Sinematik Senja (Opsional)',
        description: 'Video latar bergerak sinematik pada sampul pembuka (contoh: /videos/wedding-evening.mp4).',
        aspectRatio: '16:9',
        acceptsVideo: true,
        videoOnly: true
      },
      {
        key: 'bridePortrait',
        label: 'Potret Mempelai Wanita',
        description: 'Foto pengantin wanita dengan lengkung terakota hangat.',
        aspectRatio: '3:4'
      },
      {
        key: 'groomPortrait',
        label: 'Potret Mempelai Pria',
        description: 'Foto pengantin pria dengan lengkung terakota hangat.',
        aspectRatio: '3:4'
      },
      {
        key: 'spotlightImage',
        label: 'Background Photo Section Janji Suci (Akad & Resepsi)',
        description: 'Foto lanskap bertekstur hangat sebagai latar belakang parallax section jadwal acara.',
        aspectRatio: '16:9'
      },
      {
        key: 'galleryImages',
        label: 'Galeri Momen Senja',
        description: 'Koleksi album foto kenangan berbingkai tembaga hangat.',
        aspectRatio: 'Bebas',
        isMultiple: true
      },
      {
        key: 'closingImage',
        label: 'Foto Penutup Siluet',
        description: 'Foto penutup penuh kehangatan bersama doa restu.',
        aspectRatio: '4:5'
      }
    ],
    defaultData: {
      brideName: 'Kinanti',
      brideFullName: 'Kinanti Sekar Arum, S.Ars.',
      brideParents: 'Putri pertama dari Bapak Ir. Bambang Soediro & Ibu Ratih Kumala',
      groomName: 'Bagas',
      groomFullName: 'Bagas Dananjaya, M.Sc.',
      groomParents: 'Putra kedua dari Bapak Dr. H. Gunawan Wibisono & Ibu Siti Rahayu',
      eventDateFormatted: 'Minggu, 20 Desember 2026',
      countdownIsoDate: '2026-12-20T08:00:00+07:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Plataran Dharmawangsa, Jl. Dharmawangsa Raya No. 6',
      resepsiTime: '11.30 – 14.30 WIB',
      resepsiVenue: 'Kinanti Sunset Garden Ballroom, Plataran Dharmawangsa',
      city: 'Jakarta Selatan',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Maka luruhlah senja pada ketenangan pelukanmu. Cinta yang datang bukan sekadar singgah, melainkan takdir yang pulang ke rumah yang semestinya.',
      quoteSource: 'Kidung Kinanti · 2026',
      bankName: 'Bank Mandiri',
      accountNumber: '1370 0192 8472 1',
      accountHolder: 'Kinanti Sekar Arum',
      songTitle: 'Golden Sunset Acoustic Romance',
      audioUrl: '',
      mediaSlots: {
        heroVideo: '/videos/wedding-evening.mp4',
        spotlightImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=75',
        galleryImages: [
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
          'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=700&q=70',
          'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=600&q=70',
          'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=700&q=70'
        ]
      }
    }
  },
  'kraton-heritage': {
    id: 'kraton-heritage',
    name: 'Kraton Heritage (Royal Pradana Klasik)',
    styleLabel: 'Royal Javanese Keraton & Prada Emas',
    demoComponentKey: 'kraton-heritage',
    coverThumbnail: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80',
    description: 'Kemegahan warisan adiluhung Keraton Jawa berpadu sentuhan modern. Dihiasi ornamen gunungan prada emas, gerbang Kori Agung interaktif, latar video megah, dan alunan laras madya royal symphony.',
    hasDresscode: true,
    hasFilmstrip: false,
    hasStoryChapters: true,
    hasWaxSeal: true,
    mediaSlots: [
      {
        key: 'heroImage',
        label: 'Foto Cover Gerbang Kraton',
        description: 'Foto potret berbusana adat atau formal anggun berlatar megah.',
        aspectRatio: '9:16 atau 3:4'
      },
      {
        key: 'heroVideo',
        label: 'Video Sinematik Kraton (Opsional)',
        description: 'Video latar belakang pembuka atau klip adat tradisi.',
        aspectRatio: '9:16 atau 16:9'
      },
      {
        key: 'bridePortrait',
        label: 'Potret Mempelai Wanita (Putri)',
        description: 'Foto mempelai wanita dalam busana kebesaran adat / kebaya ageng.',
        aspectRatio: '3:4'
      },
      {
        key: 'groomPortrait',
        label: 'Potret Mempelai Pria (Kakung)',
        description: 'Foto mempelai pria dalam busana beskap / jas formal ageng.',
        aspectRatio: '3:4'
      },
      {
        key: 'spotlightImage',
        label: 'Background Photo Section Akad & Panggih',
        description: 'Foto ornamen pendopo ageng atau suasana sakral sebagai latar parallax.',
        aspectRatio: '16:9'
      },
      {
        key: 'galleryImages',
        label: 'Koleksi Dokumentasi Titian Kasih',
        description: 'Galeri foto prosesi adat, siraman, dan momen berharga berbingkai prada emas.',
        aspectRatio: 'Bebas',
        isMultiple: true
      },
      {
        key: 'closingImage',
        label: 'Foto Penutup Sesanti Restu',
        description: 'Foto penutup penuh welas asih dan wibawa.',
        aspectRatio: '4:5'
      }
    ],
    defaultData: {
      brideName: 'Sekar',
      brideFullName: 'Raden Ajeng Sekar Ayu Wardhani, S.Hum.',
      brideParents: 'Putri tercinta K.P.H. Haryo Danusubroto & R.Ay. Kusuma Ningrum',
      groomName: 'Danang',
      groomFullName: 'Raden Mas Danang Pradipta Kusumo, M.B.A.',
      groomParents: 'Putra tercinta K.R.T. Suryo Hadikusumo & R.Ay. Sri Handayani',
      eventDateFormatted: 'Sabtu Kliwon, 28 November 2026',
      countdownIsoDate: '2026-11-28T08:00:00+07:00',
      akadTime: '08.00 – 10.00 WIB',
      akadVenue: 'Gedhong Dalem Ageng Pringgitan, Sasana Adiguna',
      resepsiTime: '11.00 – 14.30 WIB',
      resepsiVenue: 'Pendopo Sasana Kencana, Jl. Danurejan No. 8',
      city: 'Yogyakarta',
      mapsUrl: 'https://maps.google.com',
      quoteText: 'Mulat sarira angrasa wani, memayu hayuning bawana. Katresnan kang tulus sejati liring lintang panjer rina, nyawiji lahir batin salaminya.',
      quoteSource: 'Serat Pustaka Kencana · 2026',
      bankName: 'Bank BCA',
      accountNumber: '8910 2831 09',
      accountHolder: 'R.A. Sekar Ayu Wardhani',
      secondaryBankName: 'Bank Mandiri',
      secondaryAccountNumber: '1370 0928 1729 0',
      secondaryAccountHolder: 'R.M. Danang Pradipta Kusumo',
      songTitle: 'Kidung Wilujeng - Laras Madya Royal Symphony',
      audioUrl: '',
      mediaSlots: {
        heroVideo: '/videos/wedding-cinematic.mp4',
        spotlightImage: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1400&q=75',
        galleryImages: [
          'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=75',
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=75',
          'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=700&q=70',
          'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=700&q=70'
        ]
      }
    }
  },
  ...standardTemplateRegistry,
};
