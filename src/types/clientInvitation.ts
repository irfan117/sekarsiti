export type TemplateId =
  | 'noir-editorial'
  | 'ruang-rasa'
  | 'malam-zamrud'
  | 'setangkai'
  | 'suasana'
  | 'lembayung'
  | 'cetak-biru'
  | 'atlas-cinta'
  | 'lantera'
  | 'pasang'
  | 'pop-kuning'
  | 'porselen-biru'
  | 'senja-kinanti'
  | 'kraton-heritage'
  | 'standar-royal-classic'
  | 'standar-jurnal-pesisir'
  | 'standar-langit-porselen'
  | 'standar-eclipse-amour'
  | 'standar-simpul-sutra'
  | 'standar-serenade-camelia'
  | 'standar-grand-pelaminan'
  | 'standar-timeless-botanical'
  | 'standar-voilier-de-soie'
  | 'standar-modern-ivova'
  | 'standar-sakinah-monogram';

export type StandardTemplateId = Extract<TemplateId, `standar-${string}`>;

export type OrderStatus = 'pending' | 'in_progress' | 'review' | 'published';

export interface DresscodeSwatch {
  name: string;
  hex: string;
  note: string;
}

export interface StoryChapterData {
  chapter: string;
  title: string;
  date: string;
  location?: string;
  quote?: string;
  story: string;
  image: string;
}

export interface ClientCustomMusicTrack {
  id?: string;
  title: string;
  artist: string;
  audioUrl: string;
  createdAt?: string;
}

export interface ClientInvitationData {
  id: string; // e.g. "INV-2027-001"
  clientName: string; // e.g. "Kirana & Adhitya"
  clientPhone: string; // e.g. "08123456789"
  clientEmail?: string;
  templateId: TemplateId;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  slug: string; // URL friendly slug e.g. "kirana-adhitya"

  // Mempelai Wanita
  brideName: string;
  brideFullName: string;
  brideParents: string;
  brideInstagram?: string;

  // Mempelai Pria
  groomName: string;
  groomFullName: string;
  groomParents: string;
  groomInstagram?: string;

  // Tanggal & Countdown
  eventDateFormatted: string; // e.g. "Minggu, 14 Februari 2027"
  countdownIsoDate: string; // e.g. "2027-02-14T08:00:00"

  // Rangkaian Acara
  akadTime: string; // e.g. "08.00 – 09.30 WIB"
  akadVenue: string; // e.g. "Ruang Bimasena, Aryaduta Hotel"
  resepsiTime: string; // e.g. "11.00 – 14.00 WIB"
  resepsiVenue: string; // e.g. "Grand Ballroom, Aryaduta Hotel"
  city: string; // e.g. "Jakarta Selatan"
  mapsUrl: string;

  // Kutipan & Doa
  quoteText: string;
  quoteSource: string;

  // Tanda Kasih / Rekening
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  secondaryBankName?: string;
  secondaryAccountNumber?: string;
  secondaryAccountHolder?: string;
  qrisImageUrl?: string;

  // Musik
  songTitle: string;
  audioUrl?: string;

  // Template-Specific Media Slots (Bebas tanpa batasan kaku umum)
  mediaSlots: {
    shareImage?: string; // Foto khusus thumbnail preview link WhatsApp / Telegram (rasio 1:1)
    heroImage?: string;
    heroVideo?: string;
    bridePortrait?: string;
    groomPortrait?: string;
    spotlightImage?: string;
    closingImage?: string;
    leftPanelImages?: string[]; // Koleksi foto khusus Panel Kiri / Arsip Monograf (bebas jumlah)
    galleryImages: string[]; // Bebas jumlah foto galeri
    filmstripImages?: string[]; // Khusus Reel Sinematik 35mm
    storyChapters?: StoryChapterData[]; // Khusus Editorial & Sage
    dresscodeSwatches?: DresscodeSwatch[]; // Khusus Malam Zamrud & Jurnal
    waxSealEmblem?: string; // Khusus Jurnal Dua Hati & Editorial
    qrisImageUrl?: string; // Khusus Malam Zamrud & Editorial
    customMusicTrack?: ClientCustomMusicTrack; // Lagu kustom privat mempelai (maksimal 1 lagu)
  };

  // Lagu kustom privat mempelai (shortcut)
  customMusicTrack?: ClientCustomMusicTrack;

  // Akses Portal Mempelai (Kode & Sandi)
  accessCode?: string; // e.g. "INV-2027-001" atau "kirana-adhitya"
  pinCode?: string; // 4-6 digit sandi PIN, e.g. "8294"

  // Riwayat Link Tamu WhatsApp yang Dibuat Mempelai di Portal
  guestLinks?: {
    id: string;
    guestName: string;
    category?: string; // "Keluarga" | "Sahabat" | "Rekan Kerja" | "VIP"
    phone?: string;
    createdAt: string;
    isSent?: boolean;
  }[];

  // Tamu & RSVP
  guestbookEntries?: { name: string; message: string; time: string }[];
  rsvpList?: { name: string; attendance: string; count: number; date: string }[];

  // Partner / Reseller Referral Tracking
  referralCode?: string; // Kode referral partner e.g. "DINA20"
  referralCommission?: number; // Nilai komisi referral (IDR)
  referralPaidAt?: string; // Tanggal komisi dibayarkan (ISO string)

  // Paket & Mode Tampilan
  packageTier?: 'standar' | 'essential' | 'editorial' | 'custom';
  designMode?: 'with_photos' | 'typography_pure';
  paymentStatus?: 'unpaid' | 'pending' | 'settlement' | 'expired' | 'failed';
}
