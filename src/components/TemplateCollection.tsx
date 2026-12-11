import React, { useState, useEffect, useMemo } from 'react';
import { ArrowUpRight, Eye, MessageCircle, Sparkles, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { InvitationItem } from '../types';
import { TEMPLATES } from '../data/catalog';
import { STANDARD_TEMPLATES } from '../data/standardCatalog';
import { PortfolioStore } from '../admin/portfolioStore';
import { PortfolioItemData } from '../types/portfolio';

// Per-template editorial labels & short descriptions for Editorial collection
const EDITORIAL_META: Record<
  string,
  { seriesLabel: string; shortDesc: string }
> = {
  'noir-editorial': {
    seriesLabel: 'NOIR EDITORIAL',
    shortDesc: 'Estetika monokrom high-fashion, split-screen desktop interaktif, dan monogram berkarakter kuat.',
  },
  'ruang-rasa': {
    seriesLabel: 'EDITORIAL MONOCHROME',
    shortDesc: 'Eksplorasi tipografi murni, ruang kosong yang bernapas, dan ketenangan kontemporer.',
  },
  'malam-zamrud': {
    seriesLabel: 'ART DECO & ONYX',
    shortDesc: 'Kemegahan malam beraksen logam kuningan untuk perayaan yang intim nan berwibawa.',
  },
  'setangkai': {
    seriesLabel: 'SAGE & FOLIAGE',
    shortDesc: 'Keanggunan botanical sage yang lembut, hadir dalam tata letak dual-pane yang sinematik.',
  },
  'suasana': {
    seriesLabel: 'BOTANICAL ARCHIVE',
    shortDesc: 'Sentuhan tekstur kertas gading dan lipatan interaktif bergaya buku kenangan.',
  },
  'lembayung': {
    seriesLabel: 'CINEMATIC 35MM',
    shortDesc: 'Nostalgia rol film sinematik dengan gerbang sampul dua pintu dan polaroid berserak.',
  },
  'cetak-biru': {
    seriesLabel: 'BLUEPRINT ARCHIVIST',
    shortDesc: 'Presisi cetak biru arsitektur dengan tipografi tabular dan komposisi garis geometris.',
  },
  'atlas-cinta': {
    seriesLabel: "TRAVELLER'S ATLAS",
    shortDesc: 'Perpaduan peta perjalanan dan kisah yang mengalir dalam format atlas editorial.',
  },
  'lantera': {
    seriesLabel: 'GOLD & ONYX LANTERN',
    shortDesc: 'Malam onyx megah beraksen kilau emas, partikel kunang-kunang, dan 3 kolom desktop layout.',
  },
  'pasang': {
    seriesLabel: 'COASTAL TIDE & SAND',
    shortDesc: 'Nuansa pesisir tenang dengan rising tide water level interaktif dan bingkai kerikil halus.',
  },
  'pop-kuning': {
    seriesLabel: 'NEO-BRUTALIST CHEERFUL',
    shortDesc: 'Gaya pop ceria berani dengan polaroid bertape washi, running marquee, dan panel bab reaktif.',
  },
  'porselen-biru': {
    seriesLabel: 'AZULEJO PORCELAIN',
    shortDesc: 'Keanggunan ubin keramik Azulejo biru Delft dengan bingkai lengkung kubah dan tiket bertekstur.',
  },
  'senja-kinanti': {
    seriesLabel: 'TERRACOTTA SUNSET',
    shortDesc: 'Pesona golden hour sinematik dengan video latar senja, sundial berputar, dan background photo parallax ikrar janji suci.',
  },
  'kraton-heritage': {
    seriesLabel: 'ROYAL KRATON HERITAGE',
    shortDesc: 'Adiluhung tradisi kebesaran Keraton Jawa dengan gerbang Kori Agung berstempel segel emas, background photo sakral, dan kidung laras madya.',
  },
};

const STYLE_LABELS: Record<string, string> = {
  all: 'Semua Gaya',
  minimalist: 'Minimalis',
  luxury: 'Klasik & Mewah',
  rustic: 'Alam & Pesisir',
  pastel: 'Floral & Pastel',
  vintage: 'Sinematik',
  traditional: 'Adat & Tradisi',
};

function getEditorialMeta(id: string) {
  return EDITORIAL_META[id] ?? {
    seriesLabel: 'SERI EKSKLUSIF',
    shortDesc: 'Desain terkurasi dengan ketelitian estetika atelier.',
  };
}

interface TemplateCollectionProps {
  onPreviewTemplate: (item: InvitationItem) => void;
  onOrderViaWhatsApp: (item: InvitationItem) => void;
  onOrderStandard?: (item: InvitationItem) => void;
  onOpenDedicatedDemo: (templateId: string) => void;
  onPreviewPortfolio?: (item: PortfolioItemData) => void;
}

export const TemplateCollection: React.FC<TemplateCollectionProps> = ({
  onPreviewTemplate,
  onOrderViaWhatsApp,
  onOrderStandard,
  onOpenDedicatedDemo,
  onPreviewPortfolio,
}) => {
  const [activeCatalog, setActiveCatalog] = useState<'standar' | 'editorial'>('standar');
  const [activeStyle, setActiveStyle] = useState<string>('all');
  const [publicPortfolios, setPublicPortfolios] = useState<PortfolioItemData[]>([]);

  useEffect(() => {
    PortfolioStore.initFromSupabase().then(() => {
      setPublicPortfolios(PortfolioStore.getPublicItems());
    });
    const unsubscribe = PortfolioStore.subscribe(() => {
      setPublicPortfolios(PortfolioStore.getPublicItems());
    });
    return unsubscribe;
  }, []);

  // Reset filter gaya ketika berpindah antar katalog
  const handleSwitchCatalog = (catalog: 'standar' | 'editorial', scrollToTop = false) => {
    setActiveCatalog(catalog);
    setActiveStyle('all');
    if (scrollToTop) {
      const section = document.getElementById('koleksi');
      section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const portfolioByTemplateId = useMemo(() => {
    const map = new Map<string, PortfolioItemData>();
    publicPortfolios.forEach((p) => {
      if (p.templateId && !map.has(p.templateId)) map.set(p.templateId, p);
    });
    return map;
  }, [publicPortfolios]);

  const currentItems = activeCatalog === 'standar' ? STANDARD_TEMPLATES : TEMPLATES;

  // Daftar gaya unik yang tersedia pada katalog aktif
  const availableStyles = useMemo(() => {
    const styleSet = new Set<string>();
    currentItems.forEach((item) => {
      if (item.style) styleSet.add(String(item.style));
    });
    return ['all', ...Array.from(styleSet)];
  }, [currentItems]);

  const filteredItems = useMemo(() => {
    if (activeStyle === 'all') return currentItems;
    return currentItems.filter((item) => String(item.style) === activeStyle);
  }, [currentItems, activeStyle]);

  const minStandardPrice = useMemo(
    () => Math.min(...STANDARD_TEMPLATES.map((t) => t.price)),
    []
  );
  const minEditorialPrice = useMemo(
    () => Math.min(...TEMPLATES.map((t) => t.price)),
    []
  );

  return (
    <section id="koleksi" className="py-14 sm:py-24 bg-[#FAF9F6]">
      {/* Anchor kompatibilitas navigasi lama */}
      <div id="katalog-standar" className="scroll-mt-20" />
      <div id="katalog-editorial" className="scroll-mt-20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6 sm:space-y-10">

        {/* ——— Unified Section Header ——— */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl text-left">
            <div className="inline-flex items-center gap-2">
              <span className="block w-5 h-[1px] bg-[#C6A679]" />
              <p className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.18em] text-[#C6A679] uppercase">
                Koleksi Desain Sekarsiti
              </p>
            </div>
            <h2 className="font-serif font-normal text-[#181816] text-2xl sm:text-4xl lg:text-[2.6rem] leading-[1.18] tracking-[-0.015em]">
              Pilih Katalog Sesuai Kebutuhan Anda.
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#716E68] font-light leading-relaxed max-w-xl">
              Tersedia dua lini koleksi: <strong>Seri Standar</strong> untuk pemesanan mandiri serba instan, serta <strong>Seri Editorial</strong> dengan kurasi penuh bersama desainer studio.
            </p>
          </div>
        </div>

        {/* ——— Sticky Segmented Catalog Switcher + Style Filter ——— */}
        <div className="sticky top-[56px] sm:top-[64px] z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E8E5DF]/80 space-y-3">
          {/* 2-Catalog Segmented Control */}
          <div
            role="tablist"
            aria-label="Pilih katalog undangan"
            className="grid grid-cols-2 p-1 bg-[#EDEAE2] rounded-2xl border border-[#E2DDD3] max-w-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCatalog === 'standar'}
              onClick={() => handleSwitchCatalog('standar')}
              className={`relative flex flex-col sm:flex-row sm:items-center justify-center gap-0.5 sm:gap-2 py-2.5 px-3 rounded-xl text-left sm:text-center transition-all duration-200 cursor-pointer ${
                activeCatalog === 'standar'
                  ? 'bg-[#181816] text-[#FAF9F6] shadow-sm'
                  : 'text-[#5A5751] hover:text-[#181816]'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <Zap className={`w-3.5 h-3.5 shrink-0 ${activeCatalog === 'standar' ? 'text-[#C6A679]' : 'text-[#8C734B]'}`} />
                <span className="text-xs sm:text-sm font-sans font-semibold tracking-tight">
                  Seri Standar
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  activeCatalog === 'standar'
                    ? 'bg-white/15 text-[#FAF9F6]'
                    : 'bg-[#DFDBD1] text-[#5A5751]'
                }`}>
                  {STANDARD_TEMPLATES.length}
                </span>
              </div>
              <span className={`text-[10px] text-center sm:hidden ${
                activeCatalog === 'standar' ? 'text-[#C6A679]' : 'text-[#716E68]'
              }`}>
                Mandiri · Mulai Rp{(minStandardPrice / 1000).toFixed(0)}rb
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeCatalog === 'editorial'}
              onClick={() => handleSwitchCatalog('editorial')}
              className={`relative flex flex-col sm:flex-row sm:items-center justify-center gap-0.5 sm:gap-2 py-2.5 px-3 rounded-xl text-left sm:text-center transition-all duration-200 cursor-pointer ${
                activeCatalog === 'editorial'
                  ? 'bg-[#181816] text-[#FAF9F6] shadow-sm'
                  : 'text-[#5A5751] hover:text-[#181816]'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeCatalog === 'editorial' ? 'text-[#C6A679]' : 'text-[#8C734B]'}`} />
                <span className="text-xs sm:text-sm font-sans font-semibold tracking-tight">
                  Seri Editorial
                </span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  activeCatalog === 'editorial'
                    ? 'bg-white/15 text-[#FAF9F6]'
                    : 'bg-[#DFDBD1] text-[#5A5751]'
                }`}>
                  {TEMPLATES.length}
                </span>
              </div>
              <span className={`text-[10px] text-center sm:hidden ${
                activeCatalog === 'editorial' ? 'text-[#C6A679]' : 'text-[#716E68]'
              }`}>
                Desainer · Mulai Rp{(minEditorialPrice / 1000).toFixed(0)}rb
              </span>
            </button>
          </div>

          {/* Style Filter Pills (Horizontal Scroll on Mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {availableStyles.map((styleKey) => {
              const isSelected = activeStyle === styleKey;
              return (
                <button
                  key={styleKey}
                  type="button"
                  onClick={() => setActiveStyle(styleKey)}
                  className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                    isSelected
                      ? 'bg-[#414A35] text-[#FAF9F6] border-[#414A35] shadow-2xs'
                      : 'bg-white text-[#5A5751] border-[#E5E0D6] hover:border-[#C6A679] hover:text-[#181816]'
                  }`}
                >
                  {STYLE_LABELS[styleKey] || styleKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* ——— Compact Info Strip for Active Catalog ——— */}
        {activeCatalog === 'standar' ? (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E8E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-start sm:items-center gap-2.5 text-left">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#181816]">
                  Seri Standar — Pemesanan Mandiri &amp; Aktif Seketika
                </p>
                <p className="text-[11px] sm:text-xs text-[#716E68] leading-snug mt-0.5">
                  Isi data sendiri, lihat pratinjau nyata, bayar otomatis (QRIS / VA), langsung aktif lengkap dengan Portal Mempelai.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[10px] sm:text-[11px] font-medium border border-emerald-200/70">
                <CheckCircle2 className="w-3 h-3" />
                Siap Hari Ini
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-[10px] sm:text-[11px] font-medium border border-stone-200/70">
                <ShieldCheck className="w-3 h-3 text-[#8C734B]" />
                RSVP, Musik &amp; Amplop
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E8E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-start sm:items-center gap-2.5 text-left">
              <div className="p-2 rounded-xl bg-[#FAF5EB] text-[#8C734B] border border-[#E8D8BC] shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#181816]">
                  Seri Editorial Atelier — Kurasi Penuh Bersama Desainer
                </p>
                <p className="text-[11px] sm:text-xs text-[#716E68] leading-snug mt-0.5">
                  Tata letak editorial eksklusif, pendampingan foto &amp; revisi penuh via WhatsApp Studio, termasuk Portal Mempelai.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF5EB] text-[#8C734B] text-[10px] sm:text-[11px] font-medium border border-[#E8D8BC]">
                <MessageCircle className="w-3 h-3" />
                Konsultasi Desainer WA
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-[10px] sm:text-[11px] font-medium border border-stone-200/70">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                1 Hari Pengerjaan
              </span>
            </div>
          </div>
        )}

        {/* ——— Compact 2-Column Mobile / 3-Column Desktop Grid ——— */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 xl:gap-7">
          {filteredItems.map((item) => {
            const isStandar = activeCatalog === 'standar';
            const matching = !isStandar ? portfolioByTemplateId.get(item.id) : undefined;
            const isRealPortfolio = Boolean(matching && !matching.id.startsWith('PF-DEFAULT-'));
            const cardImage =
              isRealPortfolio && (matching!.coverImage || matching!.heroImage)
                ? (matching!.coverImage || matching!.heroImage)!
                : item.image;

            const editorialMeta = !isStandar ? getEditorialMeta(item.id) : null;
            const subtitleLabel = isStandar ? item.styleLabel : editorialMeta!.seriesLabel;
            const cardDescription = isStandar ? item.description : editorialMeta!.shortDesc;

            const handleOpenDemo = () => {
              if (isRealPortfolio && onPreviewPortfolio) {
                onPreviewPortfolio(matching!);
              } else if (item.hasDedicatedDemo) {
                onOpenDedicatedDemo(item.id);
              } else {
                onPreviewTemplate(item);
              }
            };

            const handleOrder = () => {
              if (isStandar && onOrderStandard) {
                onOrderStandard(item);
              } else {
                onOrderViaWhatsApp(item);
              }
            };

            return (
              <article
                key={item.id}
                className="group flex flex-col bg-white border border-[#E8E5DF] hover:border-[#C6A679] rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_35px_rgba(198,166,121,0.16)] transition-all duration-300"
              >
                {/* Cover Image — Compact 3:4 on mobile, 4:5 on desktop */}
                <div
                  onClick={handleOpenDemo}
                  className="relative overflow-hidden bg-[#EDE9E0] cursor-pointer aspect-[3/4] sm:aspect-[4/5]"
                >
                  <img
                    src={cardImage}
                    alt={`Template undangan digital ${item.title} — sekarsiti`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />

                  {/* Desktop Hover Overlay */}
                  <div className="hidden sm:flex absolute inset-0 bg-[#181816]/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF9F6]/95 text-[#181816] text-xs font-sans font-semibold shadow-sm translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                      <Eye className="w-3.5 h-3.5" />
                      Buka Demo Interaktif
                    </span>
                  </div>

                  {/* Top-Left Badge (Single clean badge on mobile) */}
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1">
                    {item.isBestSeller ? (
                      <span className="text-[9px] sm:text-[10px] font-sans font-bold tracking-[0.1em] uppercase bg-[#181816]/90 text-[#C6A679] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full backdrop-blur-xs">
                        Terlaris
                      </span>
                    ) : item.isNew ? (
                      <span className="text-[9px] sm:text-[10px] font-sans font-bold tracking-[0.1em] uppercase bg-[#C6A679]/95 text-[#181816] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full backdrop-blur-xs">
                        Baru
                      </span>
                    ) : null}
                  </div>

                  {/* Subtle Demo Tap Indicator on Mobile */}
                  <div className="sm:hidden absolute bottom-2 right-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#181816]/75 backdrop-blur-xs text-[#FAF9F6] text-[9px] font-medium">
                      <Eye className="w-2.5 h-2.5 text-[#C6A679]" />
                      Demo
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-2.5 sm:p-5 flex flex-col gap-2.5 sm:gap-4 flex-1 justify-between">
                  <div className="space-y-1 sm:space-y-1.5 text-left">
                    <p className="text-[9px] sm:text-[10px] font-sans font-semibold tracking-[0.1em] sm:tracking-[0.14em] text-[#C6A679] uppercase line-clamp-1">
                      {subtitleLabel}
                    </p>
                    <h3
                      onClick={handleOpenDemo}
                      className="font-serif text-[15px] sm:text-xl font-normal text-[#181816] leading-snug hover:text-[#C6A679] transition-colors cursor-pointer line-clamp-1"
                    >
                      {item.title}
                    </h3>
                    {/* Description shown on tablet/desktop to keep mobile cards crisp */}
                    <p className="hidden sm:block font-sans text-[13px] text-[#716E68] font-light leading-relaxed line-clamp-2">
                      {cardDescription}
                    </p>
                  </div>

                  {/* Price + Action Footer */}
                  <div className="space-y-2 sm:space-y-3 pt-1.5 sm:pt-3 border-t border-[#F0EDE8]">
                    {/* Pricing Row */}
                    <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
                      <span className="font-sans text-[13px] sm:text-base font-bold text-[#181816]">
                        Rp{item.price.toLocaleString('id-ID')}
                      </span>
                      {item.originalPrice && (
                        <span className="font-sans text-[10px] sm:text-xs text-[#B0AB9E] line-through font-light">
                          Rp{item.originalPrice.toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>

                    {/* Action Buttons — Compact touch-friendly on mobile, full on desktop */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={handleOpenDemo}
                        className="inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-sans font-medium text-[#5A5751] hover:text-[#181816] py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-full border border-[#E5E0D6] hover:border-[#181816] transition-colors cursor-pointer shrink-0"
                      >
                        <span>Demo</span>
                        <ArrowUpRight className="w-3 h-3 hidden sm:inline" />
                      </button>

                      <button
                        type="button"
                        onClick={handleOrder}
                        className={`flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-sans font-semibold text-[#FAF9F6] py-1.5 sm:py-2 px-2.5 sm:px-4 rounded-full transition-all cursor-pointer shadow-2xs active:scale-[0.98] whitespace-nowrap ${
                          isStandar
                            ? 'bg-[#414A35] hover:bg-[#2C2E28]'
                            : 'bg-[#181816] hover:bg-[#C6A679]'
                        }`}
                      >
                        {isStandar ? (
                          <>
                            <Zap className="w-3 h-3 text-[#C6A679] shrink-0" />
                            <span className="sm:hidden">Pesan</span>
                            <span className="hidden sm:inline">Pesan Instan</span>
                          </>
                        ) : (
                          <>
                            <MessageCircle className="w-3 h-3 shrink-0" />
                            <span className="sm:hidden">Konsultasi</span>
                            <span className="hidden sm:inline">Konsultasi WA</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Desktop Footer Meta */}
                    <div className="hidden sm:flex items-center justify-between text-[11px] font-sans text-[#9C9891] pt-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${isStandar ? 'bg-emerald-500 animate-pulse' : 'bg-[#C6A679]'}`} />
                        <span>{item.completionTime}</span>
                      </div>
                      <span className="text-[10px] tracking-wide text-[#8C734B] font-medium">
                        Termasuk Portal Mempelai
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* ——— Bottom Cross-Catalog Switcher Banner ——— */}
        <div className="pt-4 sm:pt-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F3EFE6] border border-[#E5DFD3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-left space-y-0.5">
              <p className="text-xs sm:text-sm font-serif font-semibold text-[#181816]">
                {activeCatalog === 'standar'
                  ? 'Ingin desain yang lebih artistik dengan pendampingan desainer?'
                  : 'Ingin undangan yang langsung jadi hari ini dengan pemesanan mandiri?'}
              </p>
              <p className="text-[11px] sm:text-xs text-[#716E68]">
                {activeCatalog === 'standar'
                  ? `Lihat ${TEMPLATES.length} pilihan Seri Editorial Atelier dengan kebebasan revisi penuh.`
                  : `Lihat ${STANDARD_TEMPLATES.length} pilihan Seri Standar yang otomatis aktif setelah pembayaran.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSwitchCatalog(activeCatalog === 'standar' ? 'editorial' : 'standar', true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181816] hover:bg-[#414A35] text-[#FAF9F6] text-xs font-sans font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {activeCatalog === 'standar' ? 'Lihat Seri Editorial' : 'Lihat Seri Standar'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C6A679]" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
