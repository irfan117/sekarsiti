import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ValueProposition } from './components/ValueProposition';
import { TemplateCollection } from './components/TemplateCollection';
import { HowItWorks } from './components/HowItWorks';
import { SignatureFeatures } from './components/SignatureFeatures';
import { EditorialFAQ } from './components/EditorialFAQ';
import { BrandStory } from './components/BrandStory';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { MobilePreviewModal } from './components/MobilePreviewModal';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { OrderDataFormPage } from './components/OrderDataFormPage';
import { PrintPlateHerbariumTemplate } from './templates/PrintPlateHerbariumTemplate';
import { MalamZamrudTemplate } from './templates/MalamZamrudTemplate';
import { DamarAlyaTemplate } from './templates/DamarAlyaTemplate';
import { JurnalDuaHatiTemplate } from './templates/JurnalDuaHatiTemplate';
import { ReelSinematikTemplate } from './templates/ReelSinematikTemplate';
import { CetakBiruTemplate } from './templates/CetakBiruTemplate';
import { AtlasCintaTemplate } from './templates/AtlasCintaTemplate';
import { NoirEditorialTemplate } from './templates/NoirEditorialTemplate';
import { LanteraTemplate } from './templates/LanteraTemplate';
import { PasangTemplate } from './templates/PasangTemplate';
import { PopKuningTemplate } from './templates/PopKuningTemplate';
import { PorselenBiruTemplate } from './templates/PorselenBiruTemplate';
import { SenjaKinantiTemplate } from './templates/SenjaKinantiTemplate';
import { KratonHeritageTemplate } from './templates/KratonHeritageTemplate';
import { RoyalClassicTemplate } from './templates/standard/RoyalClassicTemplate';
import { JurnalPesisirTemplate } from './templates/standard/JurnalPesisirTemplate';
import { LangitPorselenTemplate } from './templates/standard/LangitPorselenTemplate';
import { LEclipseDamourTemplate } from './templates/standard/LEclipseDamourTemplate';
import { SimpulSutraTemplate } from './templates/standard/SimpulSutraTemplate';
import { SerenadeCameliaTemplate } from './templates/standard/SerenadeCameliaTemplate';
import { GrandPelaminanTemplate } from './templates/standard/GrandPelaminanTemplate';
import { TimelessBotanicalTemplate } from './templates/standard/TimelessBotanicalTemplate';
import { VoilierDeSoieTemplate } from './templates/standard/VoilierDeSoieTemplate';
import { SakinahMonogramTemplate } from './templates/standard/SakinahMonogramTemplate';
import { ModernIvovaTemplate } from './templates/standard/ModernIvovaTemplate';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { ClientPortal } from './components/portal/ClientPortal';
import { AdminStore } from './admin/adminStore';
import { useAuth } from './context/AuthContext';
import { getSubdomain } from './utils/subdomainUtils';
import { ClientInvitationData } from './types/clientInvitation';
import { InvitationItem } from './types';
import { TEMPLATES } from './data/catalog';
import { STANDARD_TEMPLATES } from './data/standardCatalog';

type DemoView =
  | 'demo-editorial'
  | 'demo-malam-zamrud'
  | 'demo-damar-alya'
  | 'demo-jurnal-dua-hati'
  | 'demo-reel-sinematik'
  | 'demo-cetak-biru'
  | 'demo-atlas-cinta'
  | 'demo-noir-editorial'
  | 'demo-lantera'
  | 'demo-pasang'
  | 'demo-pop-kuning'
  | 'demo-porselen-biru'
  | 'demo-senja-kinanti'
  | 'demo-kraton-heritage'
  | 'demo-standar-royal-classic'
  | 'demo-standar-jurnal-pesisir'
  | 'demo-standar-langit-porselen'
  | 'demo-standar-eclipse-amour'
  | 'demo-standar-simpul-sutra'
  | 'demo-standar-serenade-camelia'
  | 'demo-standar-grand-pelaminan'
  | 'demo-standar-timeless-botanical'
  | 'demo-standar-voilier-de-soie'
  | 'demo-standar-sakinah-monogram'
  | 'demo-standar-modern-ivova';

type AppView = 'landing' | 'admin' | 'portal' | 'order-form' | DemoView;

function resolveDemoViewFromId(key?: string | null): DemoView {
  if (!key) return 'demo-editorial';
  const normalized = key.toLowerCase();
  if (normalized === 'standar-royal-classic') return 'demo-standar-royal-classic';
  if (normalized === 'standar-jurnal-pesisir') return 'demo-standar-jurnal-pesisir';
  if (normalized === 'standar-langit-porselen') return 'demo-standar-langit-porselen';
  if (normalized === 'standar-eclipse-amour') return 'demo-standar-eclipse-amour';
  if (normalized === 'standar-simpul-sutra') return 'demo-standar-simpul-sutra';
  if (normalized === 'standar-serenade-camelia') return 'demo-standar-serenade-camelia';
  if (normalized === 'standar-grand-pelaminan') return 'demo-standar-grand-pelaminan';
  if (normalized === 'standar-timeless-botanical') return 'demo-standar-timeless-botanical';
  if (normalized === 'standar-voilier-de-soie') return 'demo-standar-voilier-de-soie';
  if (normalized === 'standar-sakinah-monogram') return 'demo-standar-sakinah-monogram';
  if (normalized === 'standar-modern-ivova') return 'demo-standar-modern-ivova';
  if (normalized === 'malam-zamrud') return 'demo-malam-zamrud';
  if (normalized === 'setangkai' || normalized === 'damar-alya' || normalized === 'sage') {
    return 'demo-damar-alya';
  }
  if (normalized === 'suasana' || normalized === 'jurnal-dua-hati' || normalized === 'jurnal') {
    return 'demo-jurnal-dua-hati';
  }
  if (
    normalized === 'lembayung' ||
    normalized === 'reel-sinematik' ||
    normalized === 'reel' ||
    normalized === 'larasati-fajar'
  ) {
    return 'demo-reel-sinematik';
  }
  if (
    normalized === 'cetak-biru' ||
    normalized === 'blueprint' ||
    normalized === 'arsitektur' ||
    normalized === 'raka-ayunda'
  ) {
    return 'demo-cetak-biru';
  }
  if (
    normalized === 'atlas-cinta' ||
    normalized === 'atlas' ||
    normalized === 'wulan-dimas' ||
    normalized === 'perjalanan'
  ) {
    return 'demo-atlas-cinta';
  }
  if (
    normalized === 'noir-editorial' ||
    normalized === 'noir' ||
    normalized === 'azalia-dias' ||
    normalized === 'monochrome'
  ) {
    return 'demo-noir-editorial';
  }
  if (normalized === 'lantera' || normalized === 'lantern') {
    return 'demo-lantera';
  }
  if (normalized === 'pasang' || normalized === 'pesisir' || normalized === 'coastal') {
    return 'demo-pasang';
  }
  if (normalized === 'pop-kuning' || normalized === 'pop' || normalized === 'kuning') {
    return 'demo-pop-kuning';
  }
  if (normalized === 'porselen-biru' || normalized === 'porselen' || normalized === 'azulejo') {
    return 'demo-porselen-biru';
  }
  if (
    normalized === 'senja-kinanti' ||
    normalized === 'senja' ||
    normalized === 'kinanti' ||
    normalized === 'terracotta'
  ) {
    return 'demo-senja-kinanti';
  }
  if (
    normalized === 'kraton-heritage' ||
    normalized === 'kraton' ||
    normalized === 'heritage' ||
    normalized === 'jawa' ||
    normalized === 'pradana'
  ) {
    return 'demo-kraton-heritage';
  }
  if (
    normalized.startsWith('standar')
  ) {
    return 'demo-standar-royal-classic';
  }
  return 'demo-editorial';
}

const DEMO_VIEW_CONFIG: Record<
  DemoView,
  {
    catalogId: string;
    fallbackIdx: number;
    querySlug: string;
    Component: React.ComponentType<{
      onBackToLanding: () => void;
      customData?: ClientInvitationData;
      onOrderViaWhatsApp: () => void;
    }>;
  }
> = {
  'demo-noir-editorial': {
    catalogId: 'noir-editorial',
    fallbackIdx: 0,
    querySlug: 'noir-editorial',
    Component: NoirEditorialTemplate,
  },
  'demo-editorial': {
    catalogId: 'ruang-rasa',
    fallbackIdx: 1,
    querySlug: 'editorial',
    Component: PrintPlateHerbariumTemplate,
  },
  'demo-malam-zamrud': {
    catalogId: 'malam-zamrud',
    fallbackIdx: 2,
    querySlug: 'malam-zamrud',
    Component: MalamZamrudTemplate,
  },
  'demo-damar-alya': {
    catalogId: 'setangkai',
    fallbackIdx: 3,
    querySlug: 'damar-alya',
    Component: DamarAlyaTemplate,
  },
  'demo-jurnal-dua-hati': {
    catalogId: 'suasana',
    fallbackIdx: 4,
    querySlug: 'jurnal-dua-hati',
    Component: JurnalDuaHatiTemplate,
  },
  'demo-reel-sinematik': {
    catalogId: 'lembayung',
    fallbackIdx: 5,
    querySlug: 'reel-sinematik',
    Component: ReelSinematikTemplate,
  },
  'demo-cetak-biru': {
    catalogId: 'cetak-biru',
    fallbackIdx: 6,
    querySlug: 'cetak-biru',
    Component: CetakBiruTemplate,
  },
  'demo-atlas-cinta': {
    catalogId: 'atlas-cinta',
    fallbackIdx: 7,
    querySlug: 'atlas-cinta',
    Component: AtlasCintaTemplate,
  },
  'demo-lantera': {
    catalogId: 'lantera',
    fallbackIdx: 8,
    querySlug: 'lantera',
    Component: LanteraTemplate,
  },
  'demo-pasang': {
    catalogId: 'pasang',
    fallbackIdx: 9,
    querySlug: 'pasang',
    Component: PasangTemplate,
  },
  'demo-pop-kuning': {
    catalogId: 'pop-kuning',
    fallbackIdx: 10,
    querySlug: 'pop-kuning',
    Component: PopKuningTemplate,
  },
  'demo-porselen-biru': {
    catalogId: 'porselen-biru',
    fallbackIdx: 11,
    querySlug: 'porselen-biru',
    Component: PorselenBiruTemplate,
  },
  'demo-senja-kinanti': {
    catalogId: 'senja-kinanti',
    fallbackIdx: 12,
    querySlug: 'senja-kinanti',
    Component: SenjaKinantiTemplate,
  },
  'demo-kraton-heritage': {
    catalogId: 'kraton-heritage',
    fallbackIdx: 13,
    querySlug: 'kraton-heritage',
    Component: KratonHeritageTemplate,
  },
  'demo-standar-royal-classic': {
    catalogId: 'standar-royal-classic',
    fallbackIdx: 0,
    querySlug: 'standar-royal-classic',
    Component: RoyalClassicTemplate,
  },
  'demo-standar-jurnal-pesisir': {
    catalogId: 'standar-jurnal-pesisir',
    fallbackIdx: 0,
    querySlug: 'standar-jurnal-pesisir',
    Component: JurnalPesisirTemplate,
  },
  'demo-standar-langit-porselen': {
    catalogId: 'standar-langit-porselen',
    fallbackIdx: 0,
    querySlug: 'standar-langit-porselen',
    Component: LangitPorselenTemplate,
  },
  'demo-standar-eclipse-amour': {
    catalogId: 'standar-eclipse-amour',
    fallbackIdx: 0,
    querySlug: 'standar-eclipse-amour',
    Component: LEclipseDamourTemplate,
  },
  'demo-standar-simpul-sutra': {
    catalogId: 'standar-simpul-sutra',
    fallbackIdx: 0,
    querySlug: 'standar-simpul-sutra',
    Component: SimpulSutraTemplate,
  },
  'demo-standar-serenade-camelia': {
    catalogId: 'standar-serenade-camelia',
    fallbackIdx: 0,
    querySlug: 'standar-serenade-camelia',
    Component: SerenadeCameliaTemplate,
  },
  'demo-standar-grand-pelaminan': {
    catalogId: 'standar-grand-pelaminan',
    fallbackIdx: 0,
    querySlug: 'standar-grand-pelaminan',
    Component: GrandPelaminanTemplate,
  },
  'demo-standar-timeless-botanical': {
    catalogId: 'standar-timeless-botanical',
    fallbackIdx: 0,
    querySlug: 'standar-timeless-botanical',
    Component: TimelessBotanicalTemplate,
  },
  'demo-standar-voilier-de-soie': {
    catalogId: 'standar-voilier-de-soie',
    fallbackIdx: 0,
    querySlug: 'standar-voilier-de-soie',
    Component: VoilierDeSoieTemplate,
  },
  'demo-standar-sakinah-monogram': {
    catalogId: 'standar-sakinah-monogram',
    fallbackIdx: 0,
    querySlug: 'standar-sakinah-monogram',
    Component: SakinahMonogramTemplate,
  },
  'demo-standar-modern-ivova': {
    catalogId: 'standar-modern-ivova',
    fallbackIdx: 0,
    querySlug: 'standar-modern-ivova',
    Component: ModernIvovaTemplate,
  },
};

export default function App() {
  const { user, isAdmin, roleLoading } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [clientPreviewData, setClientPreviewData] = useState<ClientInvitationData | null>(null);
  const [isAdminPreviewMode, setIsAdminPreviewMode] = useState(false);

  const [previewTemplate, setPreviewTemplate] = useState<InvitationItem | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedTemplateForOrder, setSelectedTemplateForOrder] = useState<InvitationItem | null>(null);
  const [isResolvingClient, setIsResolvingClient] = useState<boolean>(() => {
    const detected = getSubdomain();
    if (!detected) return false;
    return !AdminStore.getById(detected);
  });

  const syncViewFromUrl = useCallback(() => {
    const detectedSubdomain = getSubdomain();
    if (detectedSubdomain) {
      const foundClient = AdminStore.getById(detectedSubdomain);
      if (foundClient) {
        setClientPreviewData(foundClient);
        setCurrentView(resolveDemoViewFromId(foundClient.templateId));
        return;
      }
    }

    const params = new URLSearchParams(window.location.search);
    const adminParam = params.get('admin');
    const viewParam = params.get('view');
    const clientParam = params.get('client');
    const portalParam = params.get('portal');
    const pinParam = params.get('pin');
    const demoParam = params.get('demo');
    const orderParam = params.get('order');

    if (portalParam || viewParam === 'portal') {
      setClientPreviewData(null);
      setIsAdminPreviewMode(false);
      setCurrentView('portal');
      return;
    }

    if (orderParam || viewParam === 'order') {
      const isStandardParam = STANDARD_TEMPLATES.some((item) => item.id === orderParam);
      if (orderParam && !isStandardParam && TEMPLATES.some((t) => t.id === orderParam)) {
        // Jika parameter adalah template editorial, arahkan ke modal konsultasi WhatsApp desainer
        const targetEditorial = TEMPLATES.find((t) => t.id === orderParam);
        setSelectedTemplateForOrder(targetEditorial || null);
        setIsOrderModalOpen(true);
        setCurrentView('landing');
        return;
      }
      const selectedOrderTemplate =
        STANDARD_TEMPLATES.find((item) => item.id === orderParam) || STANDARD_TEMPLATES[0];
      setSelectedTemplateForOrder(selectedOrderTemplate);
      setClientPreviewData(null);
      setIsAdminPreviewMode(false);
      setCurrentView('order-form');
      return;
    }

    if (adminParam === 'true' || viewParam === 'admin') {
      setClientPreviewData(null);
      setIsAdminPreviewMode(false);
      setCurrentView('admin');
      return;
    }

    if (clientParam) {
      const foundClient = AdminStore.getById(clientParam);
      if (foundClient) {
        setClientPreviewData(foundClient);
        setCurrentView(resolveDemoViewFromId(foundClient.templateId));
        return;
      }
    }

    if (demoParam) {
      setClientPreviewData(null);
      setIsAdminPreviewMode(false);
      setCurrentView(resolveDemoViewFromId(demoParam));
      return;
    }

    // Default: Landing Page
    setClientPreviewData(null);
    setIsAdminPreviewMode(false);
    setCurrentView('landing');
  }, []);

  useEffect(() => {
    const initialLookup = getSubdomain();

    // Ambil order nyata dari database Supabase
    AdminStore.initFromSupabase(Boolean(initialLookup)).then(() => {
      syncViewFromUrl();
      setIsResolvingClient(false);
    }).catch(() => {
      syncViewFromUrl();
      setIsResolvingClient(false);
    });

    syncViewFromUrl();

    // Listener navigasi browser (tombol back/forward & swipe back mobile)
    window.addEventListener('popstate', syncViewFromUrl);
    return () => {
      window.removeEventListener('popstate', syncViewFromUrl);
    };
  }, [syncViewFromUrl]);

  const handleOpenOrderModal = (item?: InvitationItem) => {
    if (item && (item.id.startsWith('standar-') || STANDARD_TEMPLATES.some((t) => t.id === item.id))) {
      handleOpenOrderForm(item);
      return;
    }
    setSelectedTemplateForOrder(item || null);
    setIsOrderModalOpen(true);
  };

  const handleOrderFromCatalog = (item: InvitationItem) => {
    const isStandard =
      item.id.startsWith('standar-') ||
      STANDARD_TEMPLATES.some((t) => t.id === item.id);
    if (isStandard) {
      handleOpenOrderForm(item);
      return;
    }
    setSelectedTemplateForOrder(item);
    setIsOrderModalOpen(true);
    setPreviewTemplate(null);
  };

  const handleOpenOrderForm = (item: InvitationItem) => {
    setSelectedTemplateForOrder(item);
    setIsOrderModalOpen(false);
    setPreviewTemplate(null);
    setCurrentView('order-form');
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.history.pushState({}, '', `?order=${encodeURIComponent(item.id)}`);
  };

  const handleScrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenDedicatedDemo = (templateId: string) => {
    setClientPreviewData(null);
    setIsAdminPreviewMode(false);
    const targetView = resolveDemoViewFromId(templateId);
    const { querySlug } = DEMO_VIEW_CONFIG[targetView];
    setCurrentView(targetView);
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.history.pushState({}, '', `/?demo=${querySlug}`);
  };

  const handleBackToLanding = () => {
    setClientPreviewData(null);
    setIsAdminPreviewMode(false);
    const hasSearch = Boolean(window.location.search);
    if (hasSearch && window.history.length > 1) {
      window.history.back();
    } else {
      setCurrentView('landing');
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.history.replaceState({}, '', '/');
    }
  };

  const handleOpenAdmin = () => {
    setCurrentView('admin');
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.history.pushState({}, '', '/?admin=true');
  };

  const handleOpenClientPortal = (_invitation?: ClientInvitationData) => {
    window.history.pushState({}, '', '/?view=portal');
    setCurrentView('portal');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const [previewSource, setPreviewSource] = useState<'admin' | 'portal' | null>(null);

  const handlePreviewClientInvitation = (invitation: ClientInvitationData, source: 'admin' | 'portal' = 'admin') => {
    setClientPreviewData(invitation);
    setPreviewSource(source);
    setIsAdminPreviewMode(true);
    setCurrentView(resolveDemoViewFromId(invitation.templateId));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackFromDemo = () => {
    if (isAdminPreviewMode) {
      setIsAdminPreviewMode(false);
      setClientPreviewData(null);
      if (previewSource === 'portal') {
        setPreviewSource(null);
        setCurrentView('portal');
        window.scrollTo({ top: 0, behavior: 'instant' });
        window.history.pushState({}, '', '/?view=portal');
        return;
      }
      setPreviewSource(null);
      setCurrentView('admin');
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.history.pushState({}, '', '/?admin=true');
      return;
    }
    handleBackToLanding();
  };

  if (isResolvingClient) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-[#181816]">
        <div className="w-10 h-10 rounded-full border-2 border-[#C6A679]/30 border-t-[#C6A679] animate-spin mb-4" />
        <p className="font-serif text-lg text-[#181816]">Memuat Undangan...</p>
      </div>
    );
  }

  if (currentView === 'portal') {
    return (
      <ClientPortal
        onBackToHome={handleBackToLanding}
        onOpenInvitation={(inv) => handlePreviewClientInvitation(inv, 'portal')}
      />
    );
  }

  if (currentView === 'admin') {
    // Cek otentikasi admin: login Supabase Auth + peran admin terverifikasi (mempelai juga login via Supabase)
    const isMockAdmin = import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCK_ADMIN === 'true' &&
      typeof window !== 'undefined' && localStorage.getItem('sekarsiti_mock_admin_session') === 'true';

    if (!user && !isMockAdmin) {
      return (
        <AdminLoginView
          onBackToLanding={handleBackToLanding}
        />
      );
    }

    if (!isMockAdmin && roleLoading) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-[#181816]">
          <div className="w-10 h-10 rounded-full border-2 border-[#C6A679]/30 border-t-[#C6A679] animate-spin mb-4" />
          <p className="font-serif text-lg">Memverifikasi akses studio...</p>
        </div>
      );
    }

    if (!isMockAdmin && !isAdmin) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center text-[#181816] gap-3">
          <p className="font-serif text-2xl">Akses Studio Ditolak</p>
          <p className="text-sm text-stone-600 max-w-sm">
            Akun <strong>{user?.email}</strong> adalah akun mempelai, bukan admin studio.
            Kelola undangan Anda melalui Portal Mempelai.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => handleOpenClientPortal()}
              className="px-4 py-2 rounded-lg bg-[#414A35] text-white text-xs font-semibold cursor-pointer"
            >
              Buka Portal Mempelai
            </button>
            <button
              onClick={handleBackToLanding}
              className="px-4 py-2 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer"
            >
              Beranda
            </button>
          </div>
        </div>
      );
    }

    return (
      <AdminDashboard
        onBackToLanding={handleBackToLanding}
        onPreviewClientInvitation={handlePreviewClientInvitation}
        onOpenClientPortal={handleOpenClientPortal}
      />
    );
  }

  if (currentView === 'order-form') {
    return (
      <OrderDataFormPage
        initialTemplate={selectedTemplateForOrder}
        onBackToLanding={handleBackToLanding}
        onOpenClientPortal={handleOpenClientPortal}
      />
    );
  }

  if (currentView !== 'landing') {
    const config = DEMO_VIEW_CONFIG[currentView];
    const activeCatalogItem =
      TEMPLATES.find((t) => t.id === config.catalogId) ||
      STANDARD_TEMPLATES.find((t) => t.id === config.catalogId) ||
      TEMPLATES[config.fallbackIdx];
    const ActiveDemoComponent = config.Component;

    return (
      <>
        {isAdminPreviewMode && (
          <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-[#C5A880] text-[#141413] px-4 py-1.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2">
            <span>
              {previewSource === 'portal'
                ? `Pratinjau Undangan Anda: ${clientPreviewData?.brideName} & ${clientPreviewData?.groomName}`
                : `Pratinjau Klien: ${clientPreviewData?.clientName}`}
            </span>
            <button
              onClick={handleBackFromDemo}
              className="bg-black/20 hover:bg-black/40 text-black px-2 py-0.5 rounded text-[10px] cursor-pointer"
            >
              {previewSource === 'portal' ? 'Kembali ke Portal' : 'Kembali ke Admin'}
            </button>
          </div>
        )}

        <ActiveDemoComponent
          onBackToLanding={(!clientPreviewData || isAdminPreviewMode ? handleBackFromDemo : undefined) as () => void}
          customData={clientPreviewData || undefined}
          onOrderViaWhatsApp={() => {
            const isStandard =
              activeCatalogItem.id.startsWith('standar-') ||
              STANDARD_TEMPLATES.some((t) => t.id === activeCatalogItem.id);
            if (isStandard) {
              handleOpenOrderForm(activeCatalogItem);
            } else {
              handleOpenOrderModal(activeCatalogItem);
            }
          }}
        />

        <WhatsAppOrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          preselectedItem={selectedTemplateForOrder || activeCatalogItem}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#181816] font-sans selection:bg-[#E8E5DF] selection:text-[#181816]">
      <Navbar
        onSelectTemplateCTA={() => {
          const el = document.getElementById('katalog-standar') || document.getElementById('koleksi');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            handleOpenOrderForm(STANDARD_TEMPLATES[0]);
          }
        }}
      />

      <main className="flex-1">
        <Hero
          onExploreCollection={() => handleScrollToSection('koleksi')}
          onExploreHowItWorks={() => handleScrollToSection('cara-kerja')}
          onExploreFeatures={() => handleScrollToSection('fitur')}
        />
        <ValueProposition />
        <TemplateCollection
          onPreviewTemplate={setPreviewTemplate}
          onOrderViaWhatsApp={handleOrderFromCatalog}
          onOrderStandard={handleOpenOrderForm}
          onOpenDedicatedDemo={handleOpenDedicatedDemo}
          onPreviewPortfolio={(portfolioItem) => {
            const targetDemo = resolveDemoViewFromId(portfolioItem.templateId);

            const realInvitation = portfolioItem.sourceInvitationId
              ? AdminStore.getById(portfolioItem.sourceInvitationId)
              : null;

            if (realInvitation) {
              setClientPreviewData(realInvitation);
            } else {
              const dummyInv: ClientInvitationData = {
                id: portfolioItem.sourceInvitationId || portfolioItem.id,
                clientName: portfolioItem.title,
                clientPhone: '',
                templateId: portfolioItem.templateId,
                status: 'published',
                createdAt: portfolioItem.createdAt,
                updatedAt: portfolioItem.updatedAt,
                slug: portfolioItem.slug,
                brideName: portfolioItem.brideName,
                brideFullName: portfolioItem.brideName,
                brideParents: 'Orang Tua Mempelai Wanita',
                groomName: portfolioItem.groomName,
                groomFullName: portfolioItem.groomName,
                groomParents: 'Orang Tua Mempelai Pria',
                eventDateFormatted: portfolioItem.eventDate,
                countdownIsoDate: '2026-12-31T08:00:00',
                akadTime: '08:00 - 10:00 WIB',
                akadVenue: 'Gedung / Masjid Utama',
                resepsiTime: '11:00 - 14:00 WIB',
                resepsiVenue: 'Grand Ballroom',
                city: portfolioItem.city,
                mapsUrl: 'https://maps.google.com',
                quoteText: portfolioItem.quoteText,
                quoteSource: portfolioItem.quoteSource,
                bankName: 'BCA',
                accountNumber: '1234567890',
                accountHolder: `${portfolioItem.brideName} / ${portfolioItem.groomName}`,
                songTitle: portfolioItem.songTitle,
                audioUrl: portfolioItem.audioUrl,
                mediaSlots: {
                  heroImage: portfolioItem.heroImage || portfolioItem.coverImage,
                  bridePortrait: portfolioItem.coverImage,
                  groomPortrait: portfolioItem.coverImage,
                  galleryImages: portfolioItem.galleryImages
                }
              };
              setClientPreviewData(dummyInv);
            }

            setCurrentView(targetDemo);
            const { querySlug } = DEMO_VIEW_CONFIG[targetDemo];
            window.history.pushState({}, '', `/?demo=${querySlug}`);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
        <SignatureFeatures />
        <HowItWorks />
        <BrandStory />
        <EditorialFAQ />
        <FinalCTA
          onExploreCollection={() => handleScrollToSection('koleksi')}
          onContactWhatsApp={() => handleOpenOrderModal()}
        />
      </main>

      <Footer
        onContactWhatsApp={() => handleOpenOrderModal()}
      />

      <FloatingWhatsAppButton onOpenOrderModal={() => handleOpenOrderModal()} />

      {previewTemplate && (
        <MobilePreviewModal
          item={previewTemplate}
          allItems={[...STANDARD_TEMPLATES, ...TEMPLATES]}
          onClose={() => setPreviewTemplate(null)}
          onOrderViaWhatsApp={handleOrderFromCatalog}
          onSelectAnotherItem={setPreviewTemplate}
        />
      )}

      <WhatsAppOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        preselectedItem={selectedTemplateForOrder}
      />
    </div>
  );
}
