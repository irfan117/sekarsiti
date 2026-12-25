import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  Gift,
  Heart,
  Home,
  Images,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData, StoryChapterData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const ASSET_BASE = '/images/simpul-sutra';
const DAWN_VIDEO = '/videos/simpul-sutra-dawn.mp4';

const DEMO_DATA = {
  brideName: 'Clarissa',
  brideFullName: 'Clarissa Kinanti, M.Ars.',
  brideParents:
    'Putri Pertama dari Bpk. Ir. H. Bagus Prakoso & Ibu Hj. Larasati Kusuma',
  brideInstagram: '',
  groomName: 'Narendra',
  groomFullName: 'Narendra Maheswara, S.T.',
  groomParents:
    'Putra Kedua dari Bpk. Drs. Hendro Wibowo & Ibu Sri Rahayu Ningsih',
  groomInstagram: '',
  eventDateFormatted: 'Minggu, 14 Februari 2027',
  countdownIsoDate: '2027-02-14T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Glasshouse Paviliun — Hutan Kota by Plataran',
  resepsiTime: '11.30 – 14.30 WIB',
  resepsiVenue: 'Glasshouse Paviliun — Hutan Kota by Plataran',
  city: 'Jakarta',
  mapsUrl: 'https://maps.google.com/?q=Hutan+Kota+by+Plataran+Jakarta',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA (BCA)',
  accountNumber: '8420 5193 77',
  accountHolder: 'Clarissa Kinanti',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1240 0983 6152 4',
  secondaryAccountHolder: 'Narendra Maheswara',
  songTitle: 'Cahaya Fajar — Silk Strings Ensemble',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'Simpul 01',
    date: 'Maret 2022 · Jakarta',
    title: 'Helai Pertama di Ruang Pameran',
    story:
      'Sebuah diskusi tentang pencahayaan fajar dan ruang teduh di pameran arsitektur menjadi awal percakapan panjang kami. Dari ketertarikan yang sama pada detail dan kesederhanaan, benang pertemuan mulai terajut.',
  },
  {
    chapter: 'Simpul 02',
    date: 'Agustus 2025 · Bandung',
    title: 'Menenun Sabar & Arah Pulang',
    story:
      'Di antara rutinitas proyek dan jarak yang sesekali menguji, kami belajar merawat satu ritme yang tenang—saling mendengar tanpa tergesa, dan meyakini bahwa rumah adalah tempat dua hati berteduh.',
  },
  {
    chapter: 'Simpul 03',
    date: 'Februari 2027 · Jakarta',
    title: 'Simpul Sutra Tak Berujung',
    story:
      'Dengan memohon rahmat Tuhan Yang Maha Esa serta restu kedua orang tua, kami melangkah mengikat janji suci pernikahan—menyambut fajar babak baru bersama doa dan kehadiran Anda.',
  },
];

// Strictly actual couple prewedding/wedding photos — NEVER template decorative assets
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_WISHES = [
  {
    name: 'Alya & Dimas',
    message:
      'Selamat menempuh hidup baru, Clarissa & Narendra. Semoga ikatan kalian selalu teduh seperti cahaya pagi, penuh berkah, dan saling menguatkan dalam setiap musim.',
    time: 'Baru saja',
  },
  {
    name: 'Studio Arsitektur Pratama',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga rumah tangga yang dibangun bersama menjadi ruang paling hangat dan penuh syukur selamanya.',
    time: '1 jam lalu',
  },
  {
    name: 'Keluarga Besar Wibowo',
    message:
      'Doa tulus kami menyertai langkah suci kalian berdua. Semoga menjadi keluarga sakinah, mawaddah, warahmah hingga akhir hayat.',
    time: 'Kemarin',
  },
];

const MONTH_ABBR_ID = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGU',
  'SEP',
  'OKT',
  'NOV',
  'DES',
];

const sanitizeGuestParam = (raw: string | null): string => {
  if (!raw) return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, 64);
};

const buildMapsHref = (url: string | undefined, venue: string, city: string): string => {
  if (url && url.trim()) return url;
  const query = [venue, city].filter(Boolean).join(', ');
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Jakarta')}`;
};

const formatRibbonDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const monthIdx = Number.parseInt(parts[1], 10) - 1;
    const monthLabel = MONTH_ABBR_ID[monthIdx] || parts[1];
    return `${parts[2]} · ${monthLabel} · ${parts[0]}`;
  }
  return fallback.toLocaleUpperCase('id-ID');
};

const EndlessSilkKnotSvg: React.FC<{ className?: string; stroke?: string }> = ({
  className = 'h-10 w-10',
  stroke = '#C86D2D',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M22 14C17.58 14 14 17.58 14 22C14 26.42 17.58 30 22 30H42C46.42 30 50 33.58 50 38C50 42.42 46.42 46 42 46C37.58 46 34 42.42 34 38V26C34 21.58 37.58 18 42 18C46.42 18 50 21.58 50 26C50 30.42 46.42 34 42 34H22C17.58 34 14 37.58 14 42C14 46.42 17.58 50 22 50C26.42 50 30 46.42 30 42V22C30 17.58 26.42 14 22 14Z"
      stroke={stroke}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="32" r="2.4" fill={stroke} />
  </svg>
);

const SilkThreadDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => {
  const lineColor = light ? 'rgba(229, 164, 107, 0.42)' : 'rgba(200, 109, 45, 0.36)';
  const strokeColor = light ? '#E5A46B' : '#C86D2D';

  return (
    <div className={`flex items-center justify-center gap-3.5 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
      <EndlessSilkKnotSvg className="h-6 w-6 shrink-0" stroke={strokeColor} />
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
    </div>
  );
};

const SilkKnotMonogramCrest: React.FC<{ initial: string; subtitle: string }> = ({
  initial,
  subtitle,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#FCFAF6_0%,#EFEAE0_65%,#E4DDD0_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 border border-[#C86D2D]/30"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-6 border border-[#192335]/12"
    />
    <EndlessSilkKnotSvg className="mb-3 h-12 w-12 opacity-75" stroke="#C86D2D" />
    <span className="simpul-display text-6xl italic leading-none text-[#192335] sm:text-7xl">
      {initial}
    </span>
    <span className="mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C86D2D]">
      {subtitle}
    </span>
  </div>
);

export const SimpulSutraTemplate: React.FC<Props> = ({
  onBackToLanding,
  onOrderViaWhatsApp,
  customData,
}) => {
  const isDemo = !customData;
  const isPublished = customData?.status === 'published' && Boolean(customData.id);
  const isTypographyPure = customData?.designMode === 'typography_pure';

  const d = useMemo(
    () => ({
      ...DEMO_DATA,
      ...customData,
      brideName: customData?.brideName || DEMO_DATA.brideName,
      brideFullName: customData?.brideFullName || DEMO_DATA.brideFullName,
      brideParents: customData?.brideParents || DEMO_DATA.brideParents,
      groomName: customData?.groomName || DEMO_DATA.groomName,
      groomFullName: customData?.groomFullName || DEMO_DATA.groomFullName,
      groomParents: customData?.groomParents || DEMO_DATA.groomParents,
      eventDateFormatted: customData?.eventDateFormatted || DEMO_DATA.eventDateFormatted,
      countdownIsoDate: customData?.countdownIsoDate || DEMO_DATA.countdownIsoDate,
      akadTime: customData?.akadTime || DEMO_DATA.akadTime,
      akadVenue: customData?.akadVenue || DEMO_DATA.akadVenue,
      resepsiTime: customData?.resepsiTime || DEMO_DATA.resepsiTime,
      resepsiVenue: customData?.resepsiVenue || DEMO_DATA.resepsiVenue,
      city: customData?.city || DEMO_DATA.city,
      mapsUrl: customData?.mapsUrl || DEMO_DATA.mapsUrl,
      quoteText: customData?.quoteText || DEMO_DATA.quoteText,
      quoteSource: customData?.quoteSource || DEMO_DATA.quoteSource,
      bankName: customData?.bankName || DEMO_DATA.bankName,
      accountNumber: customData?.accountNumber || DEMO_DATA.accountNumber,
      accountHolder: customData?.accountHolder || DEMO_DATA.accountHolder,
      secondaryBankName:
        customData !== undefined
          ? customData.secondaryBankName || ''
          : DEMO_DATA.secondaryBankName,
      secondaryAccountNumber:
        customData !== undefined
          ? customData.secondaryAccountNumber || ''
          : DEMO_DATA.secondaryAccountNumber,
      secondaryAccountHolder:
        customData !== undefined
          ? customData.secondaryAccountHolder || ''
          : DEMO_DATA.secondaryAccountHolder,
      songTitle: customData?.songTitle || DEMO_DATA.songTitle,
    }),
    [customData]
  );

  const brideInitial = (d.brideName.trim().charAt(0) || 'C').toUpperCase();
  const groomInitial = (d.groomName.trim().charAt(0) || 'N').toUpperCase();
  const ribbonDate = useMemo(
    () => formatRibbonDate(d.countdownIsoDate, d.eventDateFormatted),
    [d.countdownIsoDate, d.eventDateFormatted]
  );

  const guestParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { guestName: '', hideGuest: false };
    }
    const params = new URLSearchParams(window.location.search);
    const hideGuest = params.get('notamu') === '1';
    const raw = params.get('to') || params.get('u');
    const guestName = sanitizeGuestParam(raw || customData?.guestLinks?.[0]?.guestName || '');
    return { guestName, hideGuest };
  }, [customData?.guestLinks]);

  const customHeroImage = !isTypographyPure
    ? customData?.mediaSlots?.heroImage || customData?.mediaSlots?.spotlightImage
    : undefined;
  const bridePortrait = !isTypographyPure ? customData?.mediaSlots?.bridePortrait : undefined;
  const groomPortrait = !isTypographyPure ? customData?.mediaSlots?.groomPortrait : undefined;
  const qrisImage = customData?.qrisImageUrl || customData?.mediaSlots?.qrisImageUrl;
  const audioUrl = customData?.audioUrl || customData?.customMusicTrack?.audioUrl || '';

  const storyChapters = useMemo(() => {
    if (isDemo) return DEMO_STORY_CHAPTERS;
    const customStories = customData?.mediaSlots?.storyChapters || [];
    return customStories.filter((item) => Boolean(item.title || item.story));
  }, [isDemo, customData?.mediaSlots?.storyChapters]);

  const galleryImages = useMemo(() => {
    if (isTypographyPure) return [];
    if (isDemo) return DEMO_GALLERY_IMAGES;
    return (customData?.mediaSlots?.galleryImages || []).filter(Boolean);
  }, [isDemo, isTypographyPure, customData?.mediaSlots?.galleryImages]);

  const showStory = storyChapters.length > 0;
  const showGallery = galleryImages.length > 0;

  const chapters = useMemo(() => {
    const items: Array<{ target: string; label: string; icon: React.ReactNode }> = [
      { target: '#simpul-home', label: 'Beranda', icon: <Home size={16} /> },
      { target: '#simpul-ayat', label: 'Ayat', icon: <Sparkles size={16} /> },
      { target: '#simpul-couple', label: 'Mempelai', icon: <Heart size={16} /> },
    ];
    if (showStory) {
      items.push({ target: '#simpul-story', label: 'Kisah', icon: <BookOpen size={16} /> });
    }
    if (showGallery) {
      items.push({ target: '#simpul-gallery', label: 'Galeri', icon: <Images size={16} /> });
    }
    items.push(
      { target: '#simpul-event', label: 'Acara', icon: <CalendarDays size={16} /> },
      { target: '#simpul-gift', label: 'Bingkisan', icon: <Gift size={16} /> },
      { target: '#simpul-rsvp', label: 'Doa & RSVP', icon: <MessageCircle size={16} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [parting, setParting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [copiedKey, setCopiedKey] = useState('');
  const [notice, setNotice] = useState('');
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const [formName, setFormName] = useState(guestParams.guestName);
  const [attendance, setAttendance] = useState<'Hadir' | 'Ragu' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState('2');
  const [wish, setWish] = useState('');
  const [entries, setEntries] = useState(() =>
    isDemo ? DEMO_WISHES : customData?.guestbookEntries || []
  );
  const [localRsvpCounts, setLocalRsvpCounts] = useState({ hadir: 0, ragu: 0, tidak: 0 });
  const [countdown, setCountdown] = useState({
    days: '000',
    hours: '00',
    mins: '00',
    secs: '00',
  });

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.play().catch(() => {});
  }, [opened]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (!opened) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [opened]);

  useEffect(() => {
    setFormName(guestParams.guestName);
  }, [guestParams.guestName]);

  useEffect(() => {
    setEntries(isDemo ? DEMO_WISHES : customData?.guestbookEntries || []);
  }, [isDemo, customData?.guestbookEntries]);

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Simpul Sutra & Cahaya Fajar`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (!parting) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 950);
    return () => window.clearTimeout(timer);
  }, [parting]);

  useEffect(() => {
    const target = new Date(d.countdownIsoDate).getTime();
    if (!Number.isFinite(target)) return undefined;
    const tick = () => {
      const distance = Math.max(0, target - Date.now());
      setCountdown({
        days: String(Math.floor(distance / 86400000)).padStart(3, '0'),
        hours: String(Math.floor((distance / 3600000) % 24)).padStart(2, '0'),
        mins: String(Math.floor((distance / 60000) % 60)).padStart(2, '0'),
        secs: String(Math.floor((distance / 1000) % 60)).padStart(2, '0'),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [d.countdownIsoDate]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (audioUrl) {
      audioRef.current.src = audioUrl;
    } else {
      audioRef.current.removeAttribute('src');
    }
  }, [audioUrl]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-simpul-reveal]'));
    const sections = chapters
      .map(({ target }, index) => ({
        node: document.querySelector<HTMLElement>(target),
        index,
      }))
      .filter((item): item is { node: HTMLElement; index: number } => Boolean(item.node));

    if (!('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const revealObserver = new IntersectionObserver(
      (observations, observer) => {
        observations.forEach((obs) => {
          if (!obs.isIntersecting) return;
          obs.target.classList.add('is-visible');
          observer.unobserve(obs.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -28px 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));

    const chapterObserver = new IntersectionObserver(
      (observations) => {
        observations.forEach((obs) => {
          if (!obs.isIntersecting) return;
          const match = sections.find((s) => s.node === obs.target);
          if (match) setActiveChapter(match.index);
        });
      },
      { threshold: 0.28 }
    );
    sections.forEach((item) => chapterObserver.observe(item.node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters, opened]);

  const rsvpCounts = useMemo(() => {
    const base = isDemo ? { hadir: 18, ragu: 3, tidak: 1 } : { hadir: 0, ragu: 0, tidak: 0 };
    return (customData?.rsvpList || []).reduce((acc, row) => {
      const state = row.attendance.toLocaleLowerCase('id-ID');
      if (state.includes('ragu') || state.includes('belum')) acc.ragu += 1;
      else if (state.includes('tidak') || state.includes('berhalangan')) acc.tidak += 1;
      else acc.hadir += 1;
      return acc;
    }, base);
  }, [isDemo, customData?.rsvpList]);

  const totals = {
    hadir: rsvpCounts.hadir + localRsvpCounts.hadir,
    ragu: rsvpCounts.ragu + localRsvpCounts.ragu,
    tidak: rsvpCounts.tidak + localRsvpCounts.tidak,
  };

  const bankAccounts = useMemo(
    () =>
      [
        {
          key: 'primary',
          bank: d.bankName,
          account: d.accountNumber,
          holder: d.accountHolder,
        },
        {
          key: 'secondary',
          bank: d.secondaryBankName,
          account: d.secondaryAccountNumber,
          holder: d.secondaryAccountHolder,
        },
      ].filter((item, idx) => idx === 0 || Boolean(item.bank || item.account)),
    [
      d.bankName,
      d.accountNumber,
      d.accountHolder,
      d.secondaryBankName,
      d.secondaryAccountNumber,
      d.secondaryAccountHolder,
    ]
  );

  const handleOpenInvitation = () => {
    if (parting || opened) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpened(true);
    } else {
      setParting(true);
    }

    if (audioRef.current && audioUrl) {
      audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      setPlaying(true);
    }
  };

  const handleToggleVinyl = () => {
    if (audioRef.current && audioUrl) {
      if (audioRef.current.paused) {
        audioRef.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      } else {
        audioRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((prev) => !prev);
  };

  const handleScrollTo = (target: string, index: number) => {
    setActiveChapter(index);
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyAccount = async (account: string, key: string) => {
    const clean = account.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setNotice('Nomor rekening belum dapat disalin di perangkat ini.');
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = formName.trim();
    const cleanWish = wish.trim();

    if (!cleanName || !cleanWish) {
      setNotice('Mohon lengkapi nama dan ucapan doa terlebih dahulu.');
      return;
    }

    const countKey =
      attendance === 'Ragu' ? 'ragu' : attendance === 'Berhalangan' ? 'tidak' : 'hadir';

    if (isDemo) {
      setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
      setLocalRsvpCounts((prev) => ({ ...prev, [countKey]: prev[countKey] + 1 }));
      setWish('');
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Lembar Doa Fajar.');
      return;
    }

    if (!isPublished || !customData) {
      setNotice('Formulir RSVP dan Lembar Doa aktif setelah undangan diterbitkan.');
      return;
    }

    const attendanceValue = countKey === 'tidak' ? 'tidak_hadir' : countKey;
    const parsedCount =
      guestCount === 'Keluarga' ? 5 : Number.parseInt(guestCount, 10) || 1;

    AdminStore.addRsvp(customData.id, {
      name: cleanName,
      attendance: attendanceValue,
      count: parsedCount,
    });
    AdminStore.addGuestbook(customData.id, {
      name: cleanName,
      message: cleanWish,
    });
    setLocalRsvpCounts((prev) => ({ ...prev, [countKey]: prev[countKey] + 1 }));
    setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
    setWish('');
    setNotice('Terima kasih, konfirmasi kehadiran serta doa Anda telah tersimpan.');
  };

  const mapHref = buildMapsHref(d.mapsUrl, d.resepsiVenue || d.akadVenue, d.city);

  return (
    <div className="simpul-app min-h-screen overflow-x-clip bg-[#F8F5EF] text-[#192335]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .simpul-app {
          --simpul-dawn: #F8F5EF;
          --simpul-linen: #EFEAE0;
          --simpul-slate: #192335;
          --simpul-slate-deep: #101725;
          --simpul-saffron: #C86D2D;
          --simpul-saffron-soft: #E5A46B;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .simpul-display {
          font-family: 'Instrument Serif', Georgia, 'Times New Roman', serif;
        }

        .simpul-paper-grid {
          background-color: #F8F5EF;
          background-image:
            linear-gradient(to right, rgba(25, 35, 53, 0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(25, 35, 53, 0.035) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        /* Signature Split-Leaf Silk Knot Cover Gate */
        #silk-gate-cover {
          position: fixed;
          inset: 0;
          z-index: 60;
          height: 100svh;
          width: 100%;
          overflow: hidden;
        }

        #gate-top-panel,
        #gate-bottom-panel {
          position: absolute;
          left: 0;
          right: 0;
          height: 50.5svh;
          transition: transform 920ms cubic-bezier(0.77, 0, 0.175, 1);
          will-change: transform;
        }

        #gate-top-panel {
          top: 0;
        }

        #gate-bottom-panel {
          bottom: 0;
        }

        #silk-gate-cover.is-parting #gate-top-panel {
          transform: translateY(-102%);
        }

        #silk-gate-cover.is-parting #gate-bottom-panel {
          transform: translateY(102%);
        }

        #silk-knot-trigger {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          transition:
            transform 650ms cubic-bezier(0.77, 0, 0.175, 1),
            opacity 480ms ease;
          will-change: transform, opacity;
        }

        #silk-gate-cover.is-parting #silk-knot-trigger {
          transform: translate(-50%, -50%) scale(1.22) rotate(90deg);
          opacity: 0;
          pointer-events: none;
        }

        @keyframes simpulKnotHalo {
          0% { transform: scale(0.95); opacity: 0.72; }
          75% { transform: scale(1.34); opacity: 0; }
          100% { transform: scale(1.34); opacity: 0; }
        }

        .simpul-knot-halo {
          animation: simpulKnotHalo 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .simpul-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .simpul-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Scroll Reveals */
        .simpul-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 780ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 780ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .simpul-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .simpul-delay-1 { transition-delay: 110ms; }
        .simpul-delay-2 { transition-delay: 220ms; }

        /* Pure Grooved Midnight-Slate & Saffron-Silk Vinyl Disc */
        @keyframes simpulVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .simpul-vinyl-disc {
          background:
            radial-gradient(
              circle at 50% 50%,
              #101725 0 8.5%,
              #F8F5EF 9% 11.5%,
              #C86D2D 12% 28%,
              #E5A46B 28.5% 31%,
              transparent 31.5%
            ),
            conic-gradient(
              from 30deg,
              rgba(229, 164, 107, 0.28) 0deg,
              rgba(16, 23, 37, 0.08) 65deg,
              rgba(200, 109, 45, 0.24) 180deg,
              rgba(16, 23, 37, 0.08) 245deg,
              rgba(229, 164, 107, 0.28) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #192335 0px,
              #192335 1.4px,
              #101725 1.9px,
              #24324A 2.6px
            );
          box-shadow:
            0 12px 30px rgba(16, 23, 37, 0.42),
            inset 0 0 0 1px rgba(229, 164, 107, 0.55);
          animation: simpulVinylSpin 10.5s linear infinite;
          animation-play-state: paused;
        }

        .simpul-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .simpul-app *,
          .simpul-app *::before,
          .simpul-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .simpul-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          BELOVED SPLIT-LEAF SILK KNOT COVER GATE (REDESIGNED VISUALLY)
      ===================================================================== */}
      {!opened && (
        <div
          id="silk-gate-cover"
          className={parting ? 'is-parting' : ''}
          role="dialog"
          aria-modal="true"
          aria-label={`Sampul Undangan ${d.brideName} dan ${d.groomName}`}
        >
          {/* Top Leaf: Luminous Dawn Alabaster over silk-sunrise.webp */}
          <div
            id="gate-top-panel"
            className="flex flex-col items-center justify-between overflow-hidden border-b border-[#192335]/15 bg-[#F8F5EF] px-6 pb-14 pt-6 sm:pb-16 sm:pt-9"
          >
            <img
              src={`${ASSET_BASE}/silk-sunrise.webp`}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,245,239,0.78)_0%,rgba(248,245,239,0.58)_55%,rgba(248,245,239,0.92)_100%)]"
            />

            {/* Top Architectural Rule & Monogram */}
            <div className="relative z-10 flex w-full max-w-2xl items-center justify-between border-b border-[#192335]/15 pb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#192335]/75">
              <span>SIMPUL SUTRA</span>
              <span className="simpul-display text-base italic tracking-[0.2em] text-[#C86D2D]">
                {brideInitial} · {groomInitial}
              </span>
              <span className="hidden sm:inline">CAHAYA FAJAR</span>
              <span className="sm:hidden">{d.city.toLocaleUpperCase('id-ID')}</span>
            </div>

            {/* Center Editorial Title */}
            <div className="relative z-10 my-auto text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
                UNDANGAN PERNIKAHAN
              </p>
              <h1 className="simpul-display mt-2 text-[clamp(2.6rem,8vw,5.4rem)] leading-[0.94] tracking-[-0.02em] text-[#192335]">
                {d.brideName}{' '}
                <span className="italic text-[#C86D2D]">&amp;</span>{' '}
                {d.groomName}
              </h1>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#192335]/75 sm:text-xs">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            <div className="h-1" aria-hidden="true" />
          </div>

          {/* Bottom Leaf: Deep Midnight Slate over silk-satin-folds.webp */}
          <div
            id="gate-bottom-panel"
            className="flex flex-col items-center justify-between overflow-hidden border-t border-[#C86D2D]/50 bg-[#192335] px-6 pb-8 pt-14 text-[#F8F5EF] sm:pb-10 sm:pt-16"
          >
            <img
              src={`${ASSET_BASE}/silk-satin-folds.webp`}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,23,37,0.84)_0%,rgba(25,35,53,0.78)_55%,rgba(16,23,37,0.94)_100%)]"
            />

            <div className="relative z-10 my-auto flex flex-col items-center text-center">
              {!guestParams.hideGuest && (
                <div className="mb-5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#E5A46B]/85">
                    Kepada Yth.
                  </p>
                  <p className="simpul-display mt-1.5 text-2xl italic tracking-wide text-[#F8F5EF] sm:text-3xl">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex items-center gap-3 rounded-full border border-[#E5A46B]/55 bg-[#C86D2D]/18 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F8F5EF] backdrop-blur-sm transition hover:border-[#E5A46B] hover:bg-[#C86D2D] hover:text-[#101725] focus-visible:outline-2 focus-visible:outline-[#E5A46B]"
              >
                <span>Urai Simpul &amp; Buka Undangan</span>
                <ArrowUpRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>

            <p className="relative z-10 text-[9px] font-medium uppercase tracking-[0.3em] text-[#F8F5EF]/45">
              KETUK SIMPUL SUTRA DI TENGAH ATAU TOMBOL DI ATAS
            </p>
          </div>

          {/* Center Interactive Endless Silk Knot Medallion */}
          <button
            id="silk-knot-trigger"
            type="button"
            onClick={handleOpenInvitation}
            aria-label="Urai Simpul Sutra dan Buka Undangan"
            className="z-20 flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border border-[#C86D2D]/75 bg-[#F8F5EF] shadow-[0_14px_40px_rgba(16,23,37,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A46B] sm:h-24 sm:w-24"
          >
            <span
              aria-hidden="true"
              className="simpul-knot-halo pointer-events-none absolute inset-0 rounded-full border border-[#E5A46B]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-full border border-[#192335]/15"
            />
            <EndlessSilkKnotSvg className="h-10 w-10 sm:h-12 sm:w-12" stroke="#C86D2D" />
          </button>
        </div>
      )}

      {/* =====================================================================
          TOP FLOATING CHROME
      ===================================================================== */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-5">
        <div className="pointer-events-auto flex items-center gap-2">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#192335]/20 bg-[#F8F5EF]/88 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#192335] backdrop-blur-md transition hover:border-[#C86D2D] hover:bg-[#192335] hover:text-[#F8F5EF] focus-visible:outline-2 focus-visible:outline-[#C86D2D]"
            >
              <ArrowLeft size={13} />
              <span>Kembali</span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {onOrderViaWhatsApp && !customData && (
            <button
              type="button"
              onClick={onOrderViaWhatsApp}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C86D2D]/80 bg-[#192335] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] shadow-[0_8px_24px_rgba(16,23,37,0.28)] transition hover:bg-[#C86D2D] hover:text-[#F8F5EF] focus-visible:outline-2 focus-visible:outline-[#C86D2D]"
            >
              <span>PESAN TEMPLATE</span>
              <span className="hidden sm:inline">· Rp69.000</span>
            </button>
          )}
        </div>
      </header>

      {/* =====================================================================
          DESKTOP LEFT-SIDE ARCHITECTURAL INDEX RAIL (01–08)
      ===================================================================== */}
      <nav
        aria-label="Navigasi Indeks Bagian"
        className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#192335]/14 bg-[#F8F5EF]/86 px-2 py-3.5 shadow-[0_12px_32px_rgba(16,23,37,0.12)] backdrop-blur-md lg:flex"
      >
        {chapters.map((chapter, idx) => {
          const isActive = activeChapter === idx;
          const numLabel = String(idx + 1).padStart(2, '0');
          return (
            <button
              key={chapter.target}
              type="button"
              onClick={() => handleScrollTo(chapter.target, idx)}
              aria-label={`${numLabel} ${chapter.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`group relative flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums transition focus-visible:outline-2 focus-visible:outline-[#C86D2D] ${
                isActive
                  ? 'bg-[#192335] text-[#E5A46B]'
                  : 'text-[#192335]/60 hover:bg-[#EFEAE0] hover:text-[#192335]'
              }`}
            >
              <span>{numLabel}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -right-2 h-px w-2 bg-[#C86D2D]"
                />
              )}
              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-full border border-[#192335]/15 bg-[#192335] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F8F5EF] opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          MOBILE & TABLET FLOATING CAPSULE DOCK
      ===================================================================== */}
      <nav
        aria-label="Navigasi Undangan"
        className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#192335]/15 bg-[#F8F5EF]/92 px-2 py-1.5 shadow-[0_12px_32px_rgba(16,23,37,0.22)] backdrop-blur-md lg:hidden"
      >
        {chapters.map((chapter, idx) => {
          const isActive = activeChapter === idx;
          return (
            <button
              key={chapter.target}
              type="button"
              onClick={() => handleScrollTo(chapter.target, idx)}
              aria-label={chapter.label}
              aria-current={isActive ? 'true' : undefined}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-[#C86D2D] ${
                isActive ? 'bg-[#192335] text-[#E5A46B]' : 'text-[#192335]/65 hover:text-[#192335]'
              }`}
            >
              {chapter.icon}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 h-1 w-1 rounded-full bg-[#C86D2D]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          PURE GROOVED MIDNIGHT-SLATE & SAFFRON-SILK VINYL DISC
      ===================================================================== */}
      <button
        type="button"
        onClick={handleToggleVinyl}
        aria-label={playing ? `Jeda musik ${d.songTitle}` : `Putar musik ${d.songTitle}`}
        title={d.songTitle}
        className={`simpul-vinyl-disc fixed bottom-20 right-4 z-30 h-12 w-12 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C86D2D] lg:bottom-7 lg:right-7 lg:h-14 lg:w-14 ${
          playing ? 'is-spinning' : ''
        }`}
      />

      {/* =====================================================================
          MAIN CONTENT — ZERO transform/filter/perspective on <main> or ancestors
      ===================================================================== */}
      <main>
        {/* SECTION 1: HERO — Full-Viewport Dawn Silk Broadsheet & Unboxed "Untaian Waktu" */}
        <section
          id="simpul-home"
          className="simpul-paper-grid relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-5 pb-28 pt-20 sm:px-10 sm:pt-24 lg:px-16 lg:pb-16 lg:pl-24 lg:pt-20"
        >
          {/* Seamless Full-Bleed Dawn Silk Backdrop (blends silk-knot-plinth & sunrise organically — no jarring mobile photo box!) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={`${ASSET_BASE}/silk-knot-plinth.webp`}
              alt=""
              className="h-full w-full object-cover object-center opacity-28 lg:hidden"
            />
            <img
              src={`${ASSET_BASE}/silk-sunrise.webp`}
              alt=""
              className="hidden h-full w-full object-cover opacity-26 lg:block"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,245,239,0.72)_0%,rgba(248,245,239,0.82)_48%,rgba(248,245,239,0.95)_100%)]" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between">
            {/* Top Architectural Horizon Bar */}
            <div className="flex items-center justify-between border-b border-[#192335]/14 pb-3 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#192335]/70 sm:text-[10px]">
              <span className="text-[#C86D2D]">EDISI FAJAR · SIMPUL SUTRA</span>
              <span>{ribbonDate}</span>
            </div>

            <div className="my-auto grid items-center gap-8 py-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14 lg:py-8">
              {/* Left Broadsheet Editorial Column */}
              <div data-simpul-reveal className="simpul-reveal">
                <div className="mb-4 inline-flex items-center gap-3 lg:hidden">
                  <EndlessSilkKnotSvg className="h-7 w-7" stroke="#C86D2D" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#192335]/65">
                    {brideInitial} · {groomInitial}
                  </span>
                </div>

                <h1 className="simpul-display text-[clamp(3.1rem,12vw,6.8rem)] leading-[0.88] tracking-[-0.025em] text-[#192335]">
                  <span className="block">{d.brideName}</span>
                  <span className="my-1.5 inline-flex items-center gap-3 text-[clamp(1.5rem,4vw,3.1rem)] italic text-[#C86D2D] sm:gap-4">
                    <span className="h-px w-8 bg-[#C86D2D]/60 sm:w-12" />
                    <span>&amp;</span>
                    <span className="h-px w-8 bg-[#C86D2D]/60 sm:w-12" />
                  </span>
                  <span className="block">{d.groomName}</span>
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-[#192335]/14 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#192335]/80 sm:mt-6 sm:gap-x-4 sm:text-[11px] sm:tracking-[0.22em]">
                  <span>{d.eventDateFormatted}</span>
                  <span className="h-1 w-1 rounded-full bg-[#C86D2D]" aria-hidden="true" />
                  <span>{d.city}</span>
                </div>

                {/* If client explicitly uploaded a personal couple heroImage, display it cleanly on mobile too */}
                {customHeroImage && (
                  <div className="mt-6 max-w-[260px] border border-[#192335]/15 bg-[#EFEAE0] p-2 lg:hidden">
                    <div className="aspect-[4/5] overflow-hidden">
                      <img
                        src={customHeroImage}
                        alt={`Potret ${d.brideName} dan ${d.groomName}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Sculptural Silk-Knot Plinth Plate — Desktop Architectural Column ONLY (never a sudden floating vase photo on mobile!) */}
              <div
                data-simpul-reveal
                className="simpul-reveal simpul-delay-1 hidden mx-auto w-full max-w-[400px] lg:block"
              >
                <div className="relative">
                  <div className="relative overflow-hidden border border-[#192335]/15 bg-[#EFEAE0] p-3.5 shadow-[0_24px_60px_rgba(25,35,53,0.12)]">
                    <div className="relative aspect-[4/5] max-h-[54svh] overflow-hidden">
                      <img
                        src={customHeroImage || `${ASSET_BASE}/silk-knot-plinth.webp`}
                        alt={
                          customHeroImage
                            ? `Potret ${d.brideName} dan ${d.groomName}`
                            : 'Simpul Sutra di atas Plinth Batu Fajar'
                        }
                        className={`h-full w-full object-cover ${
                          customHeroImage ? 'object-top' : 'object-center'
                        }`}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between px-1 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#192335]/70">
                      <span>{ribbonDate}</span>
                      <span className="simpul-display text-sm italic tracking-[0.18em] text-[#C86D2D]">
                        {brideInitial} · {groomInitial}
                      </span>
                    </div>
                  </div>

                  {customHeroImage && (
                    <div className="absolute -bottom-5 -left-5 h-28 w-24 overflow-hidden border-2 border-[#C86D2D]/70 bg-[#F8F5EF] p-1 shadow-[0_14px_32px_rgba(16,23,37,0.22)]">
                      <img
                        src={`${ASSET_BASE}/silk-knot-plinth.webp`}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute -right-4 -top-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#C86D2D]/60 bg-[#F8F5EF] shadow-[0_8px_22px_rgba(25,35,53,0.14)]"
                  >
                    <EndlessSilkKnotSvg className="h-8 w-8" stroke="#C86D2D" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom: Unboxed "Untaian Waktu" Single-Row Silk-Thread Countdown */}
            <div data-simpul-reveal className="simpul-reveal w-full max-w-xl">
              <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#192335]/55 sm:tracking-[0.3em]">
                UNTAIAN WAKTU MENUJU AKAD
              </p>
              <div
                aria-label="Hitung mundur menuju hari pernikahan"
                className="mt-2 flex flex-nowrap items-baseline justify-between gap-1 border-b border-[#C86D2D]/35 pb-3 sm:mt-3 sm:justify-start sm:gap-7 sm:pb-4"
              >
                {[
                  { value: countdown.days, label: 'hari' },
                  { value: countdown.hours, label: 'jam' },
                  { value: countdown.mins, label: 'menit' },
                  { value: countdown.secs, label: 'detik' },
                ].map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 shrink-0 self-center rounded-full bg-[#C86D2D]/70 sm:h-1.5 sm:w-1.5"
                      />
                    )}
                    <div className="flex shrink-0 items-baseline gap-1 sm:gap-1.5">
                      <span className="simpul-display text-[clamp(1.75rem,5.5vw,3.5rem)] italic leading-none tabular-nums text-[#192335]">
                        {unit.value}
                      </span>
                      <span className="text-[8.5px] font-medium uppercase tracking-[0.1em] text-[#C86D2D] sm:text-[10px] sm:tracking-[0.16em]">
                        {unit.label}
                      </span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: AYAT — 100% Transparent Over Streaming Dawn Light Video */}
        <section
          id="simpul-ayat"
          className="relative flex min-h-[78svh] flex-col justify-center overflow-hidden px-5 py-20 sm:px-10 lg:px-16 lg:pl-24"
        >
          <video
            ref={videoRef}
            src={DAWN_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          {/* Soft Translucent Dawn Mist Veil — NO opaque card box */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,245,239,0.82)_0%,rgba(248,245,239,0.58)_50%,rgba(248,245,239,0.84)_100%)]"
          />

          <div
            data-simpul-reveal
            className="simpul-reveal relative z-10 mx-auto max-w-3xl bg-transparent text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
              CAHAYA FAJAR · KETENTERAMAN HATI
            </p>
            <SilkThreadDivider className="my-6" />
            <blockquote className="simpul-display text-[clamp(1.75rem,4.2vw,3rem)] italic leading-[1.28] text-[#192335]">
              “{d.quoteText}”
            </blockquote>
            <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C86D2D]">
              — {d.quoteSource}
            </p>
          </div>
        </section>

        {/* SECTION 3: MEMPELAI — Architectural Portraits & Sunlit Silk-Window Centerpiece */}
        <section
          id="simpul-couple"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#F8F5EF] px-5 py-20 sm:px-10 lg:px-16 lg:pl-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-simpul-reveal className="simpul-reveal mb-12 text-center lg:mb-16">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
                DUA KELUARGA · SATU SIMPUL
              </p>
              <h2 className="simpul-display mt-3 text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[0.98] text-[#192335]">
                Mempelai Berbahagia
              </h2>
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.76fr_1fr] lg:gap-10">
              {/* Bride */}
              <article data-simpul-reveal className="simpul-reveal text-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden border border-[#192335]/15 bg-[#EFEAE0] p-2.5">
                  {bridePortrait ? (
                    <img
                      src={bridePortrait}
                      alt={d.brideFullName}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <SilkKnotMonogramCrest initial={brideInitial} subtitle="MEMPELAI WANITA" />
                  )}
                </div>
                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C86D2D]">
                  MEMPELAI WANITA
                </p>
                <h3 className="simpul-display mt-2 text-3xl text-[#192335] sm:text-4xl">
                  {d.brideFullName}
                </h3>
                <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-[#192335]/72 sm:text-sm">
                  {d.brideParents}
                </p>
                {d.brideInstagram && (
                  <a
                    href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.14em] text-[#C86D2D] hover:underline"
                  >
                    <span>@{d.brideInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>

              {/* Centerpiece: silk-stone-window.webp */}
              <div
                data-simpul-reveal
                className="simpul-reveal simpul-delay-1 mx-auto flex w-full max-w-[240px] flex-col items-center lg:max-w-none"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-full border border-[#C86D2D]/40 bg-[#EFEAE0] p-2 shadow-[0_20px_50px_rgba(25,35,53,0.1)]">
                  <img
                    src={`${ASSET_BASE}/silk-stone-window.webp`}
                    alt="Jendela Batu Fajar dan Kain Sutra"
                    className="h-full w-full rounded-t-full object-cover"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <span className="h-px w-8 bg-[#C86D2D]/50" />
                  <span className="simpul-display text-2xl italic text-[#C86D2D]">&amp;</span>
                  <span className="h-px w-8 bg-[#C86D2D]/50" />
                </div>
              </div>

              {/* Groom */}
              <article data-simpul-reveal className="simpul-reveal simpul-delay-2 text-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden border border-[#192335]/15 bg-[#EFEAE0] p-2.5">
                  {groomPortrait ? (
                    <img
                      src={groomPortrait}
                      alt={d.groomFullName}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <SilkKnotMonogramCrest initial={groomInitial} subtitle="MEMPELAI PRIA" />
                  )}
                </div>
                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C86D2D]">
                  MEMPELAI PRIA
                </p>
                <h3 className="simpul-display mt-2 text-3xl text-[#192335] sm:text-4xl">
                  {d.groomFullName}
                </h3>
                <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-[#192335]/72 sm:text-sm">
                  {d.groomParents}
                </p>
                {d.groomInstagram && (
                  <a
                    href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.14em] text-[#C86D2D] hover:underline"
                  >
                    <span>@{d.groomInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4A: KISAH KAMI — Weave Thread Timeline */}
        {showStory && (
          <section
            id="simpul-story"
            className="relative flex min-h-[90svh] flex-col justify-center border-y border-[#192335]/10 bg-[#EFEAE0] px-5 py-20 sm:px-10 lg:px-16 lg:pl-24"
          >
            <div className="mx-auto w-full max-w-5xl">
              <div
                data-simpul-reveal
                className="simpul-reveal mb-12 flex flex-col justify-between gap-4 border-b border-[#192335]/15 pb-6 md:flex-row md:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
                    JEJAK TENUNAN WAKTU
                  </p>
                  <h2 className="simpul-display mt-2 text-[clamp(2.3rem,5vw,3.9rem)] leading-none text-[#192335]">
                    Kisah Kami
                  </h2>
                </div>
                <p className="max-w-sm text-xs leading-relaxed text-[#192335]/70 sm:text-sm">
                  Tiga simpul perjalanan yang menautkan langkah kami hingga menuju hari akad.
                </p>
              </div>

              <div className="relative space-y-8 pl-7 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-[#C86D2D]/45 sm:pl-10">
                {storyChapters.map((item, idx) => (
                  <article
                    key={`${item.chapter || idx}-${item.title}`}
                    data-simpul-reveal
                    className="simpul-reveal relative grid gap-3 border-b border-[#192335]/12 pb-8 last:border-b-0 last:pb-0 md:grid-cols-[0.34fr_0.66fr] md:gap-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-7 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#C86D2D] bg-[#F8F5EF] sm:-left-10"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#C86D2D]" />
                    </span>

                    <div>
                      <span className="inline-block rounded-full border border-[#C86D2D]/45 bg-[#F8F5EF] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C86D2D]">
                        {item.chapter || `Simpul 0${idx + 1}`}
                      </span>
                      {item.date && (
                        <p className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#192335]/60">
                          {item.date}
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="simpul-display text-2xl text-[#192335] sm:text-3xl">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#192335]/78">
                        {item.story}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4B: GALERI MEMPELAI — Strictly Couple Photos Only */}
        {showGallery && (
          <section
            id="simpul-gallery"
            className="relative flex min-h-[90svh] flex-col justify-center bg-[#F8F5EF] px-5 py-20 sm:px-10 lg:px-16 lg:pl-24"
          >
            <div className="mx-auto w-full max-w-6xl">
              <div
                data-simpul-reveal
                className="simpul-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
                    ARSIP POTRET MEMPELAI
                  </p>
                  <h2 className="simpul-display mt-2 text-[clamp(2.3rem,5vw,3.9rem)] leading-none text-[#192335]">
                    Galeri Momen
                  </h2>
                </div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#192335]/55">
                  KETUK FOTO UNTUK MEMPERBESAR
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {galleryImages.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxSrc(src)}
                    className={`group relative overflow-hidden border border-[#192335]/12 bg-[#EFEAE0] p-2 text-left transition hover:border-[#C86D2D]/60 focus-visible:outline-2 focus-visible:outline-[#C86D2D] ${
                      idx % 2 === 1 ? 'lg:mt-8' : ''
                    }`}
                  >
                    <div className="aspect-[3/4] overflow-hidden">
                      <img
                        src={src}
                        alt={`Potret ${d.brideName} dan ${d.groomName} ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 5: ACARA — "Simpul Waktu & Paviliun Fajar" (ZERO Boxy Cards!) */}
        <section
          id="simpul-event"
          className="simpul-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#101725] px-5 py-24 text-[#F8F5EF] sm:px-10 lg:px-16 lg:pl-24"
        >
          {/* Stationary Viewport-Locked Parallax #1: limestone-silk-arch.webp */}
          <img
            src={`${ASSET_BASE}/limestone-silk-arch.webp`}
            alt=""
            aria-hidden="true"
            className="simpul-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(16,23,37,0.72)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-6xl">
            <div data-simpul-reveal className="simpul-reveal mb-12 lg:mb-14">
              <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E5A46B]">
                <span className="h-px w-8 bg-[#E5A46B]" />
                <span>SIMPUL WAKTU &amp; PAVILIUN FAJAR</span>
              </p>
              <h2 className="simpul-display mt-3 text-[clamp(2.5rem,5.8vw,4.5rem)] leading-[0.96] text-[#F8F5EF]">
                Rangkaian Hari Bahagia
              </h2>
            </div>

            {/* Open Architectural Silk-Ribbon Spread — ZERO boxy cards */}
            <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
              {/* Left Open Editorial Ceremonial Bands */}
              <div data-simpul-reveal className="simpul-reveal space-y-10">
                {/* Band 01: Akad Nikah */}
                <div className="border-t border-[#E5A46B]/45 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E5A46B]">
                    <span>01 · AKAD NIKAH</span>
                    <span>{d.eventDateFormatted}</span>
                  </div>
                  <p className="simpul-display mt-3 text-[clamp(2.2rem,5vw,3.6rem)] italic leading-none text-[#F8F5EF]">
                    {d.akadTime}
                  </p>
                  <div className="mt-4 flex items-start gap-2.5 text-sm text-[#F8F5EF]/85">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-[#E5A46B]" />
                    <div>
                      <p className="font-medium text-[#F8F5EF]">{d.akadVenue}</p>
                      <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-[#F8F5EF]/60">
                        {d.city}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Fine Saffron Silk-Thread Divider */}
                <div className="flex items-center gap-4" aria-hidden="true">
                  <span className="h-px flex-1 bg-[#E5A46B]/35" />
                  <EndlessSilkKnotSvg className="h-5 w-5 shrink-0" stroke="#E5A46B" />
                  <span className="h-px flex-1 bg-[#E5A46B]/35" />
                </div>

                {/* Band 02: Resepsi Pernikahan */}
                <div className="border-b border-[#E5A46B]/45 pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E5A46B]">
                    <span>02 · RESEPSI PERNIKAHAN</span>
                    <span>{d.eventDateFormatted}</span>
                  </div>
                  <p className="simpul-display mt-3 text-[clamp(2.2rem,5vw,3.6rem)] italic leading-none text-[#F8F5EF]">
                    {d.resepsiTime}
                  </p>
                  <div className="mt-4 flex items-start gap-2.5 text-sm text-[#F8F5EF]/85">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-[#E5A46B]" />
                    <div>
                      <p className="font-medium text-[#F8F5EF]">{d.resepsiVenue}</p>
                      <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-[#F8F5EF]/60">
                        {d.city}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Tall Architectural Window Frame: sunlit-hall.webp */}
              <div
                data-simpul-reveal
                className="simpul-reveal simpul-delay-1 mx-auto w-full max-w-[360px] lg:max-w-none"
              >
                <div className="relative overflow-hidden border border-[#E5A46B]/40 p-2.5">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img
                      src={`${ASSET_BASE}/sunlit-hall.webp`}
                      alt={`Paviliun ${d.resepsiVenue}`}
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101725]/80 via-transparent to-[#101725]/25"
                    />

                    {/* Overlaid Saffron Date Ribbon */}
                    <div className="absolute left-4 top-4 border border-[#E5A46B]/60 bg-[#101725]/78 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5A46B] backdrop-blur-sm">
                      {ribbonDate}
                    </div>

                    {/* Open Silk-Pill Maps CTA */}
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E5A46B]/75 bg-[#C86D2D]/90 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F8F5EF] transition hover:bg-[#E5A46B] hover:text-[#101725] focus-visible:outline-2 focus-visible:outline-[#E5A46B]"
                      >
                        <span>Buka Peta Lokasi</span>
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: HADIAH — "Bingkisan Sutra" (Soft Handmade-Paper Atmospheric Wash — NO standalone paper photo block!) */}
        <section
          id="simpul-gift"
          className="relative flex min-h-[86svh] flex-col justify-center overflow-hidden bg-[#F8F5EF] px-5 py-20 sm:px-10 lg:px-16 lg:pl-24"
        >
          {/* Full-Bleed Soft Handmade-Paper & Silk-Ribbon Texture Backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={`${ASSET_BASE}/paper-silk-ribbon.webp`}
              alt=""
              className="h-full w-full object-cover object-center opacity-22"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,245,239,0.88)_0%,rgba(248,245,239,0.78)_50%,rgba(248,245,239,0.92)_100%)]" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-3xl">
            <div data-simpul-reveal className="simpul-reveal">
              <div className="flex items-center gap-3">
                <EndlessSilkKnotSvg className="h-6 w-6" stroke="#C86D2D" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C86D2D]">
                  BINGKISAN SUTRA
                </p>
              </div>
              <h2 className="simpul-display mt-3 text-[clamp(2.4rem,5.5vw,4rem)] leading-none text-[#192335]">
                Tanda Kasih &amp; Restu
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#192335]/78">
                Kehadiran serta doa restu Anda adalah bingkisan terindah bagi kami. Apabila Anda
                berkenan menyampaikan tanda kasih secara digital, berikut rincian rekening kami:
              </p>

              <div className="mt-8 divide-y divide-[#192335]/16 border-y border-[#192335]/18">
                  {bankAccounts.map((acc) => {
                    const isCopied = copiedKey === acc.key;
                    return (
                      <div
                        key={acc.key}
                        className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C86D2D]">
                            {acc.bank}
                          </p>
                          <p className="simpul-display mt-1.5 text-2xl tracking-wide tabular-nums text-[#192335] sm:text-3xl">
                            {acc.account}
                          </p>
                          <p className="mt-1 text-xs text-[#192335]/70">a.n. {acc.holder}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyAccount(acc.account, acc.key)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#192335]/25 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#192335] transition hover:border-[#C86D2D] hover:bg-[#192335] hover:text-[#F8F5EF] focus-visible:outline-2 focus-visible:outline-[#C86D2D] sm:self-center"
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                          <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {qrisImage && (
                  <div className="mt-6 flex items-center gap-5 border-b border-[#192335]/15 pb-6">
                    <img
                      src={qrisImage}
                      alt="QRIS Tanda Kasih"
                      className="h-24 w-24 border border-[#192335]/15 bg-white object-contain p-1.5"
                    />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C86D2D]">
                        QRIS DIGITAL
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#192335]/75">
                        Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                      </p>
                    </div>
                  </div>
                )}
              </div>
          </div>
        </section>

        {/* INTERLUDE — Stationary Viewport-Locked Parallax #2: alabaster-silk-plinth.webp */}
        <section
          aria-label="Jeda Puitis"
          className="simpul-window-fixed flex min-h-[44svh] flex-col items-center justify-center overflow-hidden bg-[#192335] px-6 py-16 text-center text-[#F8F5EF] sm:min-h-[52svh] lg:pl-24"
        >
          <img
            src={`${ASSET_BASE}/alabaster-silk-plinth.webp`}
            alt=""
            aria-hidden="true"
            className="simpul-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(16,23,37,0.52)_0%,rgba(25,35,53,0.72)_100%)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <SilkThreadDivider light className="mb-5" />
            <p className="simpul-display text-[clamp(1.6rem,4vw,2.6rem)] italic leading-snug text-[#F8F5EF]">
              “Seperti sutra yang terjalin lembut, setiap doa Anda menguatkan ikatan kami.”
            </p>
          </div>
        </section>

        {/* SECTION 7: RSVP & DOA — "Lembar Doa Fajar" (Midnight Slate Sanctuary) */}
        <section
          id="simpul-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#192335] px-5 py-20 text-[#F8F5EF] sm:px-10 lg:px-16 lg:pl-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-simpul-reveal className="simpul-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E5A46B]">
                LEMBAR DOA FAJAR
              </p>
              <div className="mt-2 flex flex-col justify-between gap-6 border-b border-[#E5A46B]/30 pb-6 lg:flex-row lg:items-end">
                <h2 className="simpul-display text-[clamp(2.4rem,5.2vw,4rem)] leading-none text-[#F8F5EF]">
                  Konfirmasi Kehadiran &amp; Doa
                </h2>

                {/* Inline Silk-Thread Tally — ZERO 3 stat boxes */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-xs text-[#F8F5EF]/80"
                >
                  <span className="inline-flex items-baseline gap-2">
                    <span className="simpul-display text-2xl italic tabular-nums text-[#E5A46B]">
                      {totals.hadir}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Hadir
                    </span>
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#E5A46B]/60" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-2">
                    <span className="simpul-display text-2xl italic tabular-nums text-[#E5A46B]">
                      {totals.ragu}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Ragu
                    </span>
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#E5A46B]/60" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-2">
                    <span className="simpul-display text-2xl italic tabular-nums text-[#E5A46B]">
                      {totals.tidak}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Berhalangan
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              {/* Left: Open Writing-Line Form (NO native <select>) */}
              <form
                onSubmit={handleSubmit}
                data-simpul-reveal
                className="simpul-reveal space-y-7"
                noValidate
              >
                <div>
                  <label
                    htmlFor="simpul-guest-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5A46B]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="simpul-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#E5A46B]/40 bg-transparent pb-2.5 text-sm text-[#F8F5EF] placeholder:text-[#F8F5EF]/35 focus:border-[#E5A46B] focus:outline-none"
                  />
                </div>

                {/* Tactile Silk-Pill Radio Toggles: Kehadiran */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5A46B]">
                    Kehadiran
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {(['Hadir', 'Ragu', 'Berhalangan'] as const).map((option) => {
                      const active = attendance === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAttendance(option)}
                          aria-pressed={active}
                          className={`rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition focus-visible:outline-2 focus-visible:outline-[#E5A46B] ${
                            active
                              ? 'border-[#E5A46B] bg-[#C86D2D] text-[#F8F5EF]'
                              : 'border-[#E5A46B]/35 bg-transparent text-[#F8F5EF]/75 hover:border-[#E5A46B]/70 hover:text-[#F8F5EF]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Tactile Silk-Pill Radio Toggles: Jumlah Tamu */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5A46B]">
                    Jumlah Tamu
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['1', '2', '3', '4', 'Keluarga'].map((qty) => {
                      const active = guestCount === qty;
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setGuestCount(qty)}
                          aria-pressed={active}
                          className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#E5A46B] ${
                            active
                              ? 'border-[#E5A46B] bg-[#E5A46B] text-[#101725]'
                              : 'border-[#E5A46B]/30 bg-transparent text-[#F8F5EF]/75 hover:border-[#E5A46B]/70'
                          }`}
                        >
                          {qty === 'Keluarga' ? 'Keluarga' : `${qty} Orang`}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="simpul-wish"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5A46B]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="simpul-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="Tuliskan doa terbaik untuk Clarissa & Narendra..."
                    className="mt-2 w-full resize-none border-b border-[#E5A46B]/40 bg-transparent pb-2.5 text-sm leading-relaxed text-[#F8F5EF] placeholder:text-[#F8F5EF]/35 focus:border-[#E5A46B] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#E5A46B]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#E5A46B]/80 bg-[#C86D2D] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F8F5EF] transition hover:bg-[#E5A46B] hover:text-[#101725] focus-visible:outline-2 focus-visible:outline-[#E5A46B]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              {/* Right: Cleanly Ruled Broadsheet Wishes */}
              <div data-simpul-reveal className="simpul-reveal simpul-delay-1">
                <div className="flex items-center justify-between border-b border-[#E5A46B]/30 pb-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5A46B]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="text-[11px] font-medium tabular-nums text-[#F8F5EF]/60">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#F8F5EF]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#F8F5EF]/55">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="simpul-display text-2xl text-[#F8F5EF]">{entry.name}</h3>
                          <span className="shrink-0 text-[10px] uppercase tracking-[0.18em] text-[#E5A46B]/75">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#F8F5EF]/78 sm:text-sm">
                          {entry.message}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          FOOTER — Rich Silk Drapery Backdrop & Endless Silk Knot Seal
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#101725] px-5 pb-40 pt-20 text-center text-[#F8F5EF] sm:px-10 lg:pb-20 lg:pl-24">
        <img
          src={`${ASSET_BASE}/silk-satin-folds.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,23,37,0.88)_0%,rgba(16,23,37,0.82)_50%,rgba(16,23,37,0.96)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          {/* Endless Silk Knot Monogram Seal */}
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E5A46B]/55 bg-[#101725]/70 backdrop-blur-sm">
            <EndlessSilkKnotSvg className="h-8 w-8" stroke="#E5A46B" />
            <span className="simpul-display mt-0.5 text-base italic tracking-[0.18em] text-[#F8F5EF]">
              {brideInitial} &amp; {groomInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#F8F5EF]/78 sm:text-sm">
            Merupakan kehormatan dan kebahagiaan mendalam bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir serta memberikan doa restu bagi perjalanan baru kami.
          </p>

          <p className="simpul-display mt-6 text-3xl text-[#F8F5EF] sm:text-4xl">
            {d.brideName} <span className="italic text-[#E5A46B]">&amp;</span> {d.groomName}
          </p>

          <div className="mt-10 border-t border-[#E5A46B]/25 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5A46B]/85 transition hover:text-[#F8F5EF]"
            >
              <span>UNDANGAN DIGITAL OLEH SEKARSITI</span>
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          GALLERY LIGHTBOX MODAL
      ===================================================================== */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Foto Galeri"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101725]/92 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#E5A46B]/50 bg-[#192335] text-[#F8F5EF] transition hover:bg-[#C86D2D]"
          >
            <X size={18} />
          </button>
          <img
            src={lightboxSrc}
            alt="Potret Mempelai Diperbesar"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88svh] max-w-[92vw] border border-[#E5A46B]/40 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
