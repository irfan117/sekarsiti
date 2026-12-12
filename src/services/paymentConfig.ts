/**
 * Official Pricing & Package Catalog (Single Source of Truth)
 * Digunakan oleh backend dan frontend untuk validasi harga transaksi.
 */

export interface PackagePricingItem {
  id: string;
  title: string;
  tier: 'standar' | 'essential' | 'premium';
  officialPrice: number;
}

export const OFFICIAL_PACKAGES: Record<string, PackagePricingItem> = {
  // Seri Standar (Edisi Sahaja - Rp 69.000)
  'standar-sakinah-monogram': {
    id: 'standar-sakinah-monogram',
    title: 'Seri Standar - Sakinah Monogram',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-royal-classic': {
    id: 'standar-royal-classic',
    title: 'Seri Standar - Royal Classic Ivory',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-jurnal-pesisir': {
    id: 'standar-jurnal-pesisir',
    title: 'Seri Standar - Jurnal Pesisir',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-langit-porselen': {
    id: 'standar-langit-porselen',
    title: 'Seri Standar - Langit Porselen',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-leclipse-damour': {
    id: 'standar-leclipse-damour',
    title: 'Seri Standar - L’Éclipse d’Amour',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-simpul-sutra': {
    id: 'standar-simpul-sutra',
    title: 'Seri Standar - Simpul Sutra',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-serenade-camelia': {
    id: 'standar-serenade-camelia',
    title: 'Seri Standar - Serenade Camelia',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-grand-pelaminan': {
    id: 'standar-grand-pelaminan',
    title: 'Seri Standar - Grand Pelaminan',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-timeless-botanical': {
    id: 'standar-timeless-botanical',
    title: 'Seri Standar - Timeless Botanical',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-modern-ivova': {
    id: 'standar-modern-ivova',
    title: 'Seri Standar - Modern Ivova',
    tier: 'standar',
    officialPrice: 69000,
  },
  'standar-kraton-heritage': {
    id: 'standar-kraton-heritage',
    title: 'Seri Standar - Kraton Heritage',
    tier: 'standar',
    officialPrice: 69000,
  },

  // Seri Editorial Atelier — Essential (Rp 119.000)
  'ruang-rasa': {
    id: 'ruang-rasa',
    title: 'Seri Editorial - Ruang Rasa',
    tier: 'essential',
    officialPrice: 119000,
  },
  'setangkai': {
    id: 'setangkai',
    title: 'Seri Editorial - Kertas Sage',
    tier: 'essential',
    officialPrice: 119000,
  },
  'pasang': {
    id: 'pasang',
    title: 'Seri Editorial - Pasang',
    tier: 'essential',
    officialPrice: 119000,
  },
  'pop-kuning': {
    id: 'pop-kuning',
    title: 'Seri Editorial - Pop Kuning',
    tier: 'essential',
    officialPrice: 119000,
  },

  // Seri Editorial Atelier — Signature (Rp 139.000)
  'noir-editorial': {
    id: 'noir-editorial',
    title: 'Seri Editorial - Noir Editorial',
    tier: 'premium',
    officialPrice: 139000,
  },
  'malam-zamrud': {
    id: 'malam-zamrud',
    title: 'Seri Editorial - Malam Zamrud',
    tier: 'premium',
    officialPrice: 139000,
  },
  'suasana': {
    id: 'suasana',
    title: 'Seri Editorial - Jurnal Dua Hati',
    tier: 'premium',
    officialPrice: 139000,
  },
  'lantera': {
    id: 'lantera',
    title: 'Seri Editorial - Lantera',
    tier: 'premium',
    officialPrice: 139000,
  },
  'porselen-biru': {
    id: 'porselen-biru',
    title: 'Seri Editorial - Porselen Biru',
    tier: 'premium',
    officialPrice: 139000,
  },
  'senja-kinanti': {
    id: 'senja-kinanti',
    title: 'Seri Editorial - Senja Kinanti',
    tier: 'premium',
    officialPrice: 139000,
  },
  'kraton-heritage': {
    id: 'kraton-heritage',
    title: 'Seri Editorial - Kraton Heritage',
    tier: 'premium',
    officialPrice: 139000,
  },

  // Seri Editorial Atelier — Sinematik & Bespoke (Rp 159.000)
  'lembayung': {
    id: 'lembayung',
    title: 'Seri Editorial - Reel Sinematik',
    tier: 'premium',
    officialPrice: 159000,
  },
  'cetak-biru': {
    id: 'cetak-biru',
    title: 'Seri Editorial - Cetak Biru Kami',
    tier: 'premium',
    officialPrice: 159000,
  },
  'atlas-cinta': {
    id: 'atlas-cinta',
    title: 'Seri Editorial - Atlas Cinta',
    tier: 'premium',
    officialPrice: 159000,
  },
};

/**
 * Validasi dan ambil harga paket resmi dari backend
 */
export function resolvePackagePrice(packageId: string): PackagePricingItem | null {
  if (!packageId) return null;
  const cleanId = String(packageId).trim().toLowerCase();

  if (OFFICIAL_PACKAGES[cleanId]) {
    return OFFICIAL_PACKAGES[cleanId];
  }

  // Jika paket diawali standar- tapi belum terdaftar spesifik, gunakan standar default Rp69.000
  if (cleanId.startsWith('standar-')) {
    return {
      id: cleanId,
      title: `Seri Standar (${cleanId})`,
      tier: 'standar',
      officialPrice: 69000,
    };
  }

  return null;
}
