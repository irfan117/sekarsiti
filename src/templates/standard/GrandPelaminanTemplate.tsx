import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Feather,
  Frame,
  Gem,
  MailOpen,
  MapPin,
  Maximize2,
  PenTool,
  ScrollText,
  Send,
  X,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData, StoryChapterData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const ASSET_BASE = '/images/le-jardin';
const AMBIENT_VIDEO = '/videos/eclipse-amour-candlelight.mp4';

const DEMO_DATA = {
  brideName: 'Nadia',
  brideFullName: 'Nadia Puspita Salsabila, S.Ars.',
  brideParents: 'Putri Pertama dari Bpk. H. Darmawan Putra & Ibu Hj. Ratna Puspita',
  brideInstagram: '',
  groomName: 'Arkan',
  groomFullName: 'Arkananta Mahendra, M.B.A.',
  groomParents: 'Putra Kedua dari Bpk. Ir. Mahendra Kusuma & Ibu Dra. Sri Widyastuti',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 19 Juni 2027',
  countdownIsoDate: '2027-06-19T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Majapahit Lounge — The Dharmawangsa',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'The Grand Ballroom — The Dharmawangsa',
  city: 'Jakarta',
  mapsUrl: 'https://maps.google.com/?q=The+Dharmawangsa+Jakarta',
  quoteText:
    'Dengan restu kedua keluarga tercinta, kami menyambut babak baru dalam taman kehidupan yang penuh syukur.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA (BCA)',
  accountNumber: '8830 1928 34',
  accountHolder: 'Nadia Puspita Salsabila',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1240 0098 7654 3',
  secondaryAccountHolder: 'Arkananta Mahendra',
  songTitle: 'Le Jardin du Palais — String Quartet',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'Promenade I',
    date: 'Mei 2022 · Jakarta',
    title: 'Langkah Pertama di Serambi Konservatori',
    story:
      'Sebuah sore cerah di pameran arsitektur dan taman botani mempertemukan percakapan kami. Dari kekaguman yang sama pada cahaya senja, batu kapur klasik, dan keteduhan ruang, benih kebersamaan perlahan tumbuh.',
  },
  {
    chapter: 'Promenade II',
    date: 'Oktober 2025 · Bandung',
    title: 'Merawat Musim & Kesetiaan',
    story:
      'Di antara jarak, kesibukan, dan pergantian musim, kami belajar saling menjaga tanpa tergesa—menyuburkan rasa percaya hingga dua keluarga besar dipertemukan dalam satu niat yang teduh.',
  },
  {
    chapter: 'Promenade III',
    date: 'Juni 2027 · Jakarta',
    title: 'Janji Suci di Taman Orangerie',
    story:
      'Dengan memohon rahmat Tuhan Yang Maha Esa serta restu kedua orang tua, kami melangkah menuju ikatan suci pernikahan—menyambut babak baru yang penuh syukur bersama doa dan kehadiran Anda.',
  },
];

// Strictly actual couple prewedding/wedding photos — NEVER template decorative assets
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_GALLERY_CAPTIONS = [
  'Potret Cahaya Pagi',
  'Sumpah & Cincin',
  'Buket Taman Istana',
  'Dansa Senja Pertama',
];

const DEMO_WISHES = [
  {
    name: 'Clarissa & Bimo',
    message:
      'Selamat menempuh hidup baru, Nadia & Arkan. Semoga rumah tangga kalian senantiasa teduh seperti taman pagi yang mekar, penuh berkah, dan saling menguatkan sepanjang masa.',
    time: 'Baru saja',
  },
  {
    name: 'Atelier Arsitektur Dharmawangsa',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga ikatan suci kalian menjadi ruang paling hangat, harmonis, dan penuh rasa syukur selamanya.',
    time: '1 jam lalu',
  },
  {
    name: 'Keluarga Besar Darmawan',
    message:
      'Doa tulus kami mengiringi langkah kalian berdua. Semoga menjadi keluarga sakinah, mawaddah, warahmah hingga akhir hayat.',
    time: 'Kemarin',
  },
];

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const sanitizeGuestParam = (raw: string | null): string => {
  if (!raw) return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, 64);
};

const buildMapsHref = (url: string | undefined, venue: string, city: string): string => {
  if (url && url.trim()) return url;
  const query = [venue, city].filter(Boolean).join(', ');
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Jakarta')}`;
};

const buildCalendarHref = (
  brideName: string,
  groomName: string,
  isoDate: string,
  venue: string,
  city: string
): string => {
  const start = new Date(isoDate);
  const valid = Number.isFinite(start.getTime());
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
  const end = valid ? new Date(start.getTime() + 4 * 3600000) : new Date();
  const dates = valid ? `${fmt(start)}/${fmt(end)}` : '';
  const text = encodeURIComponent(`Pernikahan ${brideName} & ${groomName}`);
  const location = encodeURIComponent([venue, city].filter(Boolean).join(', '));
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}${
    dates ? `&dates=${dates}` : ''
  }&location=${location}`;
};

const formatNumericLedgerDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} · ${parts[1]} · ${parts[0]}`;
  }
  return fallback.toLocaleUpperCase('id-ID');
};

const PalaceArchCrestSvg: React.FC<{ className?: string; stroke?: string; accent?: string }> = ({
  className = 'h-11 w-11',
  stroke = '#B89356',
  accent = '#9F5D52',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 52V28C16 19.16 23.16 12 32 12C40.84 12 48 19.16 48 28V52"
      stroke={stroke}
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M21 52V29C21 22.92 25.92 18 32 18C38.08 18 43 22.92 43 29V52"
      stroke={stroke}
      strokeOpacity="0.5"
      strokeWidth="1"
    />
    <path d="M32 48V24" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
    <path
      d="M32 40C27 38.5 24.5 34.5 25.5 30.5C29 31.5 31.5 35.5 32 40Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M32 40C37 38.5 39.5 34.5 38.5 30.5C35 31.5 32.5 35.5 32 40Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M32 31C28.5 29.5 27 26.5 28 23.5C30.5 24.5 31.8 27.5 32 31Z"
      stroke={stroke}
      strokeOpacity="0.85"
      strokeWidth="1.05"
      strokeLinejoin="round"
    />
    <path
      d="M32 31C35.5 29.5 37 26.5 36 23.5C33.5 24.5 32.2 27.5 32 31Z"
      stroke={stroke}
      strokeOpacity="0.85"
      strokeWidth="1.05"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="18" r="2.2" fill={accent} />
    <path d="M12 52H52" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
);

/** Engraved French Conservatory Window Monogram Plate (used when no portrait / typography_pure) */
const ConservatoryMonogramPlate: React.FC<{ initial: string; numeral: string }> = ({
  initial,
  numeral,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_26%,#FDFCF9_0%,#F6F4EE_58%,#E7E2D4_100%)] p-6 text-center">
    {/* Architectural French Conservatory Mullion Grid */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 border border-[#B89356]/48"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-[#B89356]/18"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 top-[34%] h-px bg-[#B89356]/22"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 bottom-[24%] h-px bg-[#B89356]/22"
    />
    <PalaceArchCrestSvg className="relative z-10 mb-3 h-11 w-11 opacity-85" stroke="#B89356" accent="#9F5D52" />
    <span className="jardin-display relative z-10 text-7xl font-medium italic leading-none text-[#1E3129] sm:text-8xl">
      {initial}
    </span>
    <span className="relative z-10 mt-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9F5D52]">
      SALON · {numeral}
    </span>
  </div>
);

export const GrandPelaminanTemplate: React.FC<Props> = ({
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

  const brideInitial = (d.brideName.trim().charAt(0) || 'N').toUpperCase();
  const groomInitial = (d.groomName.trim().charAt(0) || 'A').toUpperCase();
  const ledgerDate = useMemo(
    () => formatNumericLedgerDate(d.countdownIsoDate, d.eventDateFormatted),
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
    const items: Array<{ target: string; label: string; shortLabel: string; icon: React.ReactNode }> = [
      { target: '#jardin-home', label: 'Beranda', shortLabel: 'Beranda', icon: <Compass size={16} strokeWidth={1.75} /> },
      { target: '#jardin-ayat', label: 'Ayat', shortLabel: 'Ayat', icon: <Feather size={16} strokeWidth={1.75} /> },
      { target: '#jardin-couple', label: 'Mempelai', shortLabel: 'Mempelai', icon: <Gem size={16} strokeWidth={1.75} /> },
    ];
    if (showStory) {
      items.push({ target: '#jardin-story', label: 'Kisah', shortLabel: 'Kisah', icon: <ScrollText size={16} strokeWidth={1.75} /> });
    }
    if (showGallery) {
      items.push({ target: '#jardin-gallery', label: 'Galeri', shortLabel: 'Galeri', icon: <Frame size={16} strokeWidth={1.75} /> });
    }
    items.push(
      { target: '#jardin-event', label: 'Acara', shortLabel: 'Acara', icon: <Clock size={16} strokeWidth={1.75} /> },
      { target: '#jardin-gift', label: 'Tanda Kasih', shortLabel: 'Kasih', icon: <MailOpen size={16} strokeWidth={1.75} /> },
      { target: '#jardin-rsvp', label: 'Buku Tamu', shortLabel: 'Doa', icon: <PenTool size={16} strokeWidth={1.75} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [rsvpMobileTab, setRsvpMobileTab] = useState<'form' | 'wishes'>('form');
  const [copiedKey, setCopiedKey] = useState('');
  const [notice, setNotice] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Le Jardin du Palais`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (!lifting) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 1040);
    return () => window.clearTimeout(timer);
  }, [lifting]);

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
    const audio = audioRef.current;
    if (!audio) return;
    if (audioUrl) {
      audio.src = audioUrl;
    } else {
      audio.removeAttribute('src');
    }
  }, [audioUrl]);

  useEffect(() => {
    if (!opened) return undefined;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-jardin-reveal]'));
    if (!nodes.length) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (list) => {
        list.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [opened, showStory, showGallery]);

  useEffect(() => {
    if (!opened || typeof IntersectionObserver === 'undefined') return undefined;
    const sectionEls = chapters
      .map((ch) => document.querySelector<HTMLElement>(ch.target))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sectionEls.length) return undefined;

    const observer = new IntersectionObserver(
      (list) => {
        list.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = chapters.findIndex((ch) => ch.target === `#${entry.target.id}`);
            if (idx >= 0) setActiveChapter(idx);
          }
        });
      },
      { rootMargin: '-38% 0px -46% 0px', threshold: 0.01 }
    );

    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened, chapters]);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % galleryImages.length));
      }
      if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, galleryImages.length]);

  const baseRsvpCounts = useMemo(() => {
    if (isDemo) return { hadir: 42, ragu: 4, tidak: 2 };
    const list = customData?.rsvpList || [];
    return list.reduce(
      (acc, item) => {
        const val = (item.attendance || '').toLowerCase();
        if (val.includes('ragu')) acc.ragu += 1;
        else if (val.includes('tidak') || val.includes('berhalangan')) acc.tidak += 1;
        else acc.hadir += 1;
        return acc;
      },
      { hadir: 0, ragu: 0, tidak: 0 }
    );
  }, [isDemo, customData?.rsvpList]);

  const totals = {
    hadir: baseRsvpCounts.hadir + localRsvpCounts.hadir,
    ragu: baseRsvpCounts.ragu + localRsvpCounts.ragu,
    tidak: baseRsvpCounts.tidak + localRsvpCounts.tidak,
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

  const safeStoryIndex = Math.min(activeStoryIndex, Math.max(0, storyChapters.length - 1));
  const currentStory = storyChapters[safeStoryIndex];
  const safeGalleryIndex = Math.min(activeGalleryIndex, Math.max(0, galleryImages.length - 1));
  const featuredGallerySrc = galleryImages[safeGalleryIndex];

  const handleOpenInvitation = () => {
    if (lifting || opened) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpened(true);
    } else {
      setLifting(true);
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
    const markCopied = () => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2000);
    };

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(clean);
        markCopied();
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = clean;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (copied) {
        markCopied();
        return;
      }
    } catch {
      // Fall through to notice
    }

    setNotice('Nomor rekening belum dapat disalin otomatis di perangkat ini.');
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
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Buku Tamu Orangerie.');
      return;
    }

    if (!isPublished || !customData) {
      setNotice('Formulir RSVP dan Buku Tamu aktif setelah undangan diterbitkan.');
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
  const calendarHref = buildCalendarHref(
    d.brideName,
    d.groomName,
    d.countdownIsoDate,
    d.akadVenue || d.resepsiVenue,
    d.city
  );
  const hasTopBar = Boolean(onBackToLanding || onOrderViaWhatsApp);

  return (
    <div className="jardin-app min-h-screen overflow-x-clip bg-[#F6F4EE] text-[#1E3129]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .jardin-app {
          --jardin-limestone: #F6F4EE;
          --jardin-travertine: #ECE8DC;
          --jardin-cypress: #1E3129;
          --jardin-cypress-deep: #13201B;
          --jardin-brass: #B89356;
          --jardin-brass-soft: #DFC28C;
          --jardin-terracotta: #9F5D52;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .jardin-display {
          font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
        }

        /* Cover Gate (00): French Conservatory Glass Doors */
        #jardin-cover-gate {
          position: fixed;
          inset: 0;
          z-index: 60;
          height: 100svh;
          width: 100%;
          overflow: hidden;
          transition:
            transform 1.02s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 880ms cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        #jardin-cover-gate.is-lifting {
          transform: translateY(-104%);
          opacity: 0.92;
          pointer-events: none;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .jardin-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .jardin-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Scroll Reveals */
        .jardin-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 760ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 760ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .jardin-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .jardin-delay-1 { transition-delay: 100ms; }
        .jardin-delay-2 { transition-delay: 200ms; }

        /* Pure Grooved Cypress & Antique-Brass Vinyl Disc */
        @keyframes jardinVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .jardin-vinyl-disc {
          background:
            radial-gradient(
              circle at 50% 50%,
              #13201B 0 8.5%,
              #F6F4EE 9% 11.5%,
              #9F5D52 12% 27.5%,
              #DFC28C 28% 30.8%,
              transparent 31.3%
            ),
            conic-gradient(
              from 40deg,
              rgba(223, 194, 140, 0.28) 0deg,
              rgba(19, 32, 27, 0.08) 72deg,
              rgba(184, 147, 86, 0.26) 185deg,
              rgba(19, 32, 27, 0.08) 256deg,
              rgba(223, 194, 140, 0.28) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #1E3129 0px,
              #1E3129 1.4px,
              #13201B 1.9px,
              #294238 2.6px
            );
          box-shadow:
            0 12px 30px rgba(19, 32, 27, 0.42),
            inset 0 0 0 1px rgba(223, 194, 140, 0.62);
          animation: jardinVinylSpin 10.5s linear infinite;
          animation-play-state: paused;
        }

        .jardin-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .jardin-app *,
          .jardin-app *::before,
          .jardin-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .jardin-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          COVER GATE (00) — French Conservatory Triptych Archway Gate
      ===================================================================== */}
      {!opened && (
        <div
          id="jardin-cover-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul Undangan Le Jardin du Palais"
          className={lifting ? 'is-lifting' : ''}
        >
          <img
            src={`${ASSET_BASE}/palace-arch-garden.webp`}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,32,27,0.72)_0%,rgba(30,49,41,0.56)_46%,rgba(19,32,27,0.88)_100%)]"
          />
          {/* Architectural Conservatory Triptych Mullion Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#DFC28C]/42 sm:inset-7"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-4 left-[14%] hidden w-px bg-[#DFC28C]/18 lg:block sm:inset-y-7"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-4 right-[14%] hidden w-px bg-[#DFC28C]/18 lg:block sm:inset-y-7"
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col justify-between px-8 py-10 text-[#F6F4EE] sm:px-14 sm:py-14">
            {/* Top Architectural Cornice */}
            <div className="flex items-center justify-between border-b border-[#DFC28C]/30 pb-4 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#DFC28C] sm:text-[10px]">
              <span>LE JARDIN DU PALAIS</span>
              <span className="tabular-nums">{ledgerDate}</span>
            </div>

            {/* Center Monumental Asymmetric Folio */}
            <div className="my-auto flex flex-col items-center py-6 text-center">
              <PalaceArchCrestSvg className="h-12 w-12 sm:h-14 sm:w-14" stroke="#DFC28C" accent="#9F5D52" />
              <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.38em] text-[#F6F4EE]/75">
                INVITATION AU MARIAGE
              </p>

              <h1 className="jardin-display mt-3 flex flex-col items-center leading-[0.88] text-[#F6F4EE]">
                <span className="text-[clamp(3.6rem,11vw,7.4rem)] font-medium tracking-[-0.01em]">
                  {d.brideName}
                </span>
                <span className="mt-1 flex items-center gap-4 text-[clamp(3.6rem,11vw,7.4rem)] font-medium tracking-[-0.01em]">
                  <span className="text-[0.62em] font-normal italic text-[#DFC28C]">&amp;</span>
                  <span>{d.groomName}</span>
                </span>
              </h1>

              <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.28em] text-[#DFC28C] sm:text-xs">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            {/* Bottom Architectural Plinth: Guest Plaque + Open Latch */}
            <div className="flex flex-col items-center justify-between gap-5 border-t border-[#DFC28C]/30 pt-5 sm:flex-row sm:items-end">
              {!guestParams.hideGuest ? (
                <div className="text-center sm:text-left">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#DFC28C]/85">
                    KEPADA YTH.
                  </p>
                  <p className="jardin-display mt-1 text-2xl font-medium italic text-[#F6F4EE] sm:text-3xl">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#DFC28C]/80 bg-[#1E3129]/90 px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F6F4EE] shadow-[0_16px_40px_rgba(19,32,27,0.52)] backdrop-blur-sm transition duration-300 hover:border-[#F6F4EE] hover:bg-[#B89356] hover:text-[#13201B] focus-visible:outline-2 focus-visible:outline-[#DFC28C]"
              >
                <span>Buka Undangan</span>
                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FLOATING PREVIEW CONTROLS (Back & Order)
      ===================================================================== */}
      {hasTopBar && (
        <div className="pointer-events-none fixed inset-x-0 top-3.5 z-40 flex items-center justify-between px-4 sm:top-4 sm:px-6">
          <div className="pointer-events-auto">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#B89356]/48 bg-[#F6F4EE]/92 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E3129] shadow-[0_8px_22px_rgba(19,32,27,0.14)] backdrop-blur-md transition hover:border-[#1E3129] hover:bg-[#1E3129] hover:text-[#F6F4EE] focus-visible:outline-2 focus-visible:outline-[#B89356]"
              >
                <ArrowLeft size={13} />
                <span>Kembali</span>
              </button>
            )}
          </div>
          <div className="pointer-events-auto">
            {onOrderViaWhatsApp && (
              <button
                type="button"
                onClick={onOrderViaWhatsApp}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DFC28C]/65 bg-[#1E3129]/94 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F6F4EE] shadow-[0_8px_24px_rgba(19,32,27,0.28)] backdrop-blur-md transition hover:bg-[#B89356] hover:text-[#13201B] focus-visible:outline-2 focus-visible:outline-[#DFC28C]"
              >
                <span>PESAN TEMPLATE · Rp69.000</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          PURE GROOVED CYPRESS-BRASS VINYL DISC (Stationary <button> + Spinning <span>)
      ===================================================================== */}
      {opened && (
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? `Jeda musik latar ${d.songTitle}` : `Putar musik latar ${d.songTitle}`}
          aria-pressed={playing}
          title={d.songTitle}
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B89356] lg:bottom-7 lg:right-5 lg:h-13 lg:w-13"
        >
          <span
            aria-hidden="true"
            className={`jardin-vinyl-disc block h-full w-full rounded-full ${playing ? 'is-spinning' : ''}`}
          />
        </button>
      )}

      {/* =====================================================================
          DESKTOP FLOATING RIGHT-SIDE DEEP CYPRESS & GILDED BRASS RAIL
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#DFC28C]/38 bg-[#13201B]/90 px-2 py-3 shadow-[0_18px_42px_rgba(19,32,27,0.34)] backdrop-blur-md lg:flex"
        >
          {chapters.map((ch, idx) => {
            const active = activeChapter === idx;
            return (
              <button
                key={ch.target}
                type="button"
                onClick={() => handleScrollTo(ch.target, idx)}
                aria-label={ch.label}
                aria-current={active ? 'location' : undefined}
                title={ch.label}
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#DFC28C] ${
                  active
                    ? 'scale-105 bg-[#DFC28C] text-[#13201B] shadow-[0_0_18px_rgba(223,194,140,0.45)]'
                    : 'text-[#F6F4EE]/68 hover:bg-[#DFC28C]/14 hover:text-[#DFC28C]'
                }`}
              >
                {ch.icon}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-12 whitespace-nowrap rounded-full border border-[#DFC28C]/38 bg-[#13201B]/95 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#DFC28C] opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 translate-x-1.5"
                >
                  {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          MOBILE FLOATING BOTTOM CYPRESS-BRASS EXPANDING CAPSULE DOCK
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#DFC28C]/42 bg-[#13201B]/92 px-1.5 py-1.5 shadow-[0_18px_44px_rgba(19,32,27,0.44)] backdrop-blur-md lg:hidden"
        >
          {chapters.map((ch, idx) => {
            const active = activeChapter === idx;
            return (
              <button
                key={ch.target}
                type="button"
                onClick={() => handleScrollTo(ch.target, idx)}
                aria-label={ch.label}
                aria-current={active ? 'location' : undefined}
                className={`relative flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-[#DFC28C] ${
                  active
                    ? 'bg-[#DFC28C] px-2.5 text-[#13201B] shadow-[0_0_16px_rgba(223,194,140,0.4)]'
                    : 'w-8 text-[#F6F4EE]/72 hover:-translate-y-0.5 hover:text-[#DFC28C]'
                }`}
              >
                {ch.icon}
                {active && (
                  <span className="text-[8.5px] font-bold uppercase tracking-[0.14em]">
                    {ch.shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          MAIN CONTENT — ZERO transform/filter/perspective on <main> or ancestors!
      ===================================================================== */}
      <main>
        {/* ===================================================================
            SECTION 1: HERO (#jardin-home) — Centered Conservatory Triptych
            Desktop: Monumental Bride Name | Sculpted Lancet Gazebo Arch | Groom Name
            Mobile: Pure Sunlit Atmospheric Wash + Stacked Display (NO boxy photo!)
        =================================================================== */}
        <section
          id="jardin-home"
          className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#F6F4EE] px-5 pb-34 sm:px-10 lg:px-16 lg:pb-14 lg:pr-24 ${
            hasTopBar ? 'pt-20 sm:pt-22' : 'pt-10 sm:pt-12'
          }`}
        >
          {/* Full-Bleed Sunlit Rose-Archway Atmospheric Backdrop — Rich & Visible (Not Washed White!) */}
          <img
            src={`${ASSET_BASE}/palace-roses-arch.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-88"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(236,232,220,0.68)_0%,rgba(236,232,220,0.34)_48%,rgba(236,232,220,0.74)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(246,244,238,0.44)_0%,rgba(30,49,41,0.14)_100%)]"
          />

          {/* Top Editorial Cornice Ledger */}
          <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 border-b border-[#1E3129]/16 pb-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#1E3129]/82 sm:text-[10px] sm:tracking-[0.26em]">
            <span className="truncate pr-2">
              LE JARDIN DU PALAIS · {d.city.toLocaleUpperCase('id-ID')}
            </span>
            <span className="shrink-0 tabular-nums text-[#9F5D52]">{ledgerDate}</span>
          </header>

          {/* Center Monumental Triptych — Completely distinct from left/right split templates */}
          <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col items-center py-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#9F5D52]">
              THE WEDDING OF
            </p>

            {/* Desktop Triptych: Bride Name | Central Lancet Gazebo Arch | Groom Name */}
            <div className="mt-4 hidden w-full items-center justify-center lg:grid lg:grid-cols-[1fr_270px_1fr] xl:grid-cols-[1fr_300px_1fr]">
              <div className="pr-8 text-right">
                <h2 className="jardin-display text-[clamp(4.4rem,6.4vw,6.8rem)] font-medium leading-[0.88] tracking-[-0.015em] text-[#1E3129]">
                  {d.brideName}
                </h2>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1E3129]/65">
                  {d.eventDateFormatted}
                </p>
              </div>

              {/* Sculpted Center Palace Gazebo Arch Window */}
              <div className="relative mx-auto w-full">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2.5 rounded-t-full border border-[#B89356]/55"
                />
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-full border border-[#1E3129]/16 bg-[#ECE8DC] p-2 shadow-[0_24px_56px_rgba(19,32,27,0.16)]">
                  <div className="h-full w-full overflow-hidden rounded-t-full">
                    <img
                      src={customHeroImage || `${ASSET_BASE}/palace-gazebo.webp`}
                      alt={
                        customHeroImage
                          ? `${d.brideName} & ${d.groomName}`
                          : 'Paviliun Taman Istana Le Jardin du Palais'
                      }
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </div>
                {/* Gilded Keystone Ampersand Seal at Arch Base */}
                <span
                  aria-hidden="true"
                  className="jardin-display absolute -bottom-5 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-[#B89356]/70 bg-[#F6F4EE] text-2xl italic text-[#9F5D52] shadow-sm"
                >
                  &amp;
                </span>
              </div>

              <div className="pl-8 text-left">
                <h2 className="jardin-display text-[clamp(4.4rem,6.4vw,6.8rem)] font-medium leading-[0.88] tracking-[-0.015em] text-[#1E3129]">
                  {d.groomName}
                </h2>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1E3129]/65">
                  {d.city} · INDONESIA
                </p>
              </div>
            </div>

            {/* Mobile & Tablet Monumental Stacked Display (NO standalone decorative photo box!) */}
            <div className="mt-4 flex flex-col items-center text-center lg:hidden">
              <h2 className="jardin-display flex flex-col items-center leading-[0.9] text-[#1E3129]">
                <span className="text-[clamp(3.6rem,13vw,5.4rem)] font-medium">{d.brideName}</span>
                <span className="my-1 text-3xl font-normal italic text-[#B89356]">&amp;</span>
                <span className="text-[clamp(3.6rem,13vw,5.4rem)] font-medium">{d.groomName}</span>
              </h2>

              <div className="mt-6 flex items-center gap-3.5 border-y border-[#B89356]/42 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#1E3129]/85">
                <span>{d.eventDateFormatted}</span>
                <span className="h-1 w-1 rounded-full bg-[#B89356]" aria-hidden="true" />
                <span>{d.city}</span>
              </div>

              {customHeroImage && (
                <div className="mt-6 w-44 overflow-hidden rounded-t-full border border-[#B89356]/55 bg-[#ECE8DC] p-1.5 shadow-[0_14px_32px_rgba(19,32,27,0.12)]">
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-t-full">
                    <img
                      src={customHeroImage}
                      alt={`${d.brideName} & ${d.groomName}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Unboxed Single-Row "Lonceng Taman" Countdown with Vertical Brass Hairlines */}
          <div className="relative z-10 mx-auto w-full max-w-4xl border-t border-[#1E3129]/16 pt-4">
            <div className="flex flex-col items-center gap-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#9F5D52] sm:text-[10px]">
                LONCENG TAMAN MENUJU AKAD
              </p>

              <div
                aria-label="Hitung mundur menuju hari pernikahan"
                className="flex flex-nowrap items-center justify-center"
              >
                {[
                  { value: countdown.days, label: 'Hari' },
                  { value: countdown.hours, label: 'Jam' },
                  { value: countdown.mins, label: 'Menit' },
                  { value: countdown.secs, label: 'Detik' },
                ].map((unit, idx) => (
                  <div
                    key={unit.label}
                    className={`flex flex-col items-center px-3.5 sm:px-7 ${
                      idx > 0 ? 'border-l border-[#B89356]/42' : ''
                    }`}
                  >
                    <span className="jardin-display text-[1.8rem] font-medium leading-none tabular-nums text-[#1E3129] sm:text-4xl">
                      {unit.value}
                    </span>
                    <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#1E3129]/65 sm:text-[9px]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2: AYAT (#jardin-ayat) — 100% Transparent Split-Axis Verse
            Over Flickering Brass Candlelight Video (Vivid & Translucent — NO Whitewash!)
        =================================================================== */}
        <section
          id="jardin-ayat"
          className="relative flex min-h-[78svh] flex-col justify-center overflow-hidden bg-[#13201B] px-5 py-24 text-[#F6F4EE] sm:px-10 lg:px-16 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={AMBIENT_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover"
          />
          {/* Full-bleed frosted conservatory glass pane diffusing the candlelight softly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(246,244,238,0.12)_0%,rgba(19,32,27,0.38)_52%,rgba(223,194,140,0.10)_100%)] backdrop-blur-[6px] backdrop-saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.16)_0%,transparent_55%,rgba(19,32,27,0.42)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#F6F4EE]/18 sm:inset-7"
          />

          <div
            data-jardin-reveal
            className="jardin-reveal relative z-10 mx-auto grid w-full max-w-5xl items-start gap-6 bg-transparent lg:grid-cols-[210px_1fr] lg:gap-12"
          >
            {/* Left Architectural Marginalia Column */}
            <div className="flex items-center gap-3 border-b border-[#DFC28C]/48 pb-4 lg:flex-col lg:items-start lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">
              <PalaceArchCrestSvg className="h-9 w-9 shrink-0" stroke="#DFC28C" accent="#9F5D52" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#DFC28C]">
                  DOA &amp; RESTU
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F6F4EE]/90">
                  {d.quoteSource}
                </p>
              </div>
            </div>

            {/* Right 100% Transparent Verse Typography */}
            <blockquote className="jardin-display bg-transparent text-[clamp(1.75rem,4.1vw,3.05rem)] font-medium italic leading-[1.3] text-[#F6F4EE] [text-shadow:0_2px_18px_rgba(19,32,27,0.55)]">
              “{d.quoteText}”
            </blockquote>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: MEMPELAI (#jardin-couple) — Pure Staggered Architectural Duet
            (NO forced decorative photo jammed between Bride & Groom!)
        =================================================================== */}
        <section
          id="jardin-couple"
          className="relative border-t border-[#B89356]/30 bg-[#F6F4EE] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto max-w-5xl">
            <div
              data-jardin-reveal
              className="jardin-reveal flex flex-col justify-between gap-4 border-b border-[#1E3129]/16 pb-6 sm:flex-row sm:items-end"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9F5D52]">
                  SANG MEMPELAI · SALON D’HONNEUR
                </p>
                <h2 className="jardin-display mt-2 text-[clamp(2.5rem,5.2vw,4.2rem)] font-medium leading-none text-[#1E3129]">
                  Dua Jiwa di Taman Istana
                </h2>
              </div>
              <p className="jardin-display text-lg italic text-[#1E3129]/72">
                {d.brideName} &amp; {d.groomName}
              </p>
            </div>

            {/* Clean Staggered Two-Wing Architectural Duet — Zero Forced Image in Between */}
            <div className="mt-14 grid items-start gap-14 md:grid-cols-[1fr_1px_1fr] md:gap-10 lg:gap-14">
              {/* BRIDE WING */}
              <article
                data-jardin-reveal
                className="jardin-reveal flex flex-col items-start text-left"
              >
                <div className="flex w-full items-baseline justify-between border-b border-[#B89356]/38 pb-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9F5D52]">
                    MEMPELAI WANITA
                  </span>
                  <span className="jardin-display text-2xl italic text-[#B89356]">01</span>
                </div>

                <div className="relative mt-6 w-full max-w-[320px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-full w-full border border-[#B89356]/48"
                  />
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#1E3129]/18 bg-[#ECE8DC] p-2 shadow-[0_18px_44px_rgba(19,32,27,0.1)]">
                    <div className="h-full w-full overflow-hidden">
                      {bridePortrait ? (
                        <img
                          src={bridePortrait}
                          alt={d.brideFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <ConservatoryMonogramPlate initial={brideInitial} numeral="I" />
                      )}
                    </div>
                  </div>
                </div>

                <h3 className="jardin-display mt-8 text-5xl font-medium leading-none text-[#1E3129] sm:text-6xl">
                  {d.brideName}
                </h3>
                <p className="mt-2.5 text-sm font-semibold tracking-wide text-[#1E3129]/88 sm:text-base">
                  {d.brideFullName}
                </p>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#1E3129]/74 sm:text-sm">
                  {d.brideParents}
                </p>
                {d.brideInstagram && (
                  <a
                    href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 border-b border-[#B89356]/60 pb-0.5 text-[11px] font-semibold tracking-[0.16em] text-[#1E3129] transition hover:text-[#9F5D52]"
                  >
                    <span>@{d.brideInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>

              {/* Thin Gilded Brass Meridian Divider (Desktop Only) */}
              <div
                aria-hidden="true"
                className="hidden h-full w-px bg-[linear-gradient(180deg,transparent_0%,rgba(184,147,86,0.52)_18%,rgba(184,147,86,0.52)_82%,transparent_100%)] md:block"
              />

              {/* GROOM WING — Staggered Downward on Desktop for Editorial Asymmetry */}
              <article
                data-jardin-reveal
                className="jardin-reveal jardin-delay-1 flex flex-col items-start text-left md:mt-20"
              >
                <div className="flex w-full items-baseline justify-between border-b border-[#B89356]/38 pb-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9F5D52]">
                    MEMPELAI PRIA
                  </span>
                  <span className="jardin-display text-2xl italic text-[#B89356]">02</span>
                </div>

                <div className="relative mt-6 w-full max-w-[320px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-full w-full border border-[#B89356]/48"
                  />
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#1E3129]/18 bg-[#ECE8DC] p-2 shadow-[0_18px_44px_rgba(19,32,27,0.1)]">
                    <div className="h-full w-full overflow-hidden">
                      {groomPortrait ? (
                        <img
                          src={groomPortrait}
                          alt={d.groomFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <ConservatoryMonogramPlate initial={groomInitial} numeral="II" />
                      )}
                    </div>
                  </div>
                </div>

                <h3 className="jardin-display mt-8 text-5xl font-medium leading-none text-[#1E3129] sm:text-6xl">
                  {d.groomName}
                </h3>
                <p className="mt-2.5 text-sm font-semibold tracking-wide text-[#1E3129]/88 sm:text-base">
                  {d.groomFullName}
                </p>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#1E3129]/74 sm:text-sm">
                  {d.groomParents}
                </p>
                {d.groomInstagram && (
                  <a
                    href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 border-b border-[#B89356]/60 pb-0.5 text-[11px] font-semibold tracking-[0.16em] text-[#1E3129] transition hover:text-[#9F5D52]"
                  >
                    <span>@{d.groomInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4A: KISAH KAMI (#jardin-story) — Interactive Promenade Folio
            (Tap chapters interactively + prev/next navigation!)
        =================================================================== */}
        {showStory && currentStory && (
          <section
            id="jardin-story"
            className="relative border-t border-[#B89356]/30 bg-[#ECE8DC]/72 px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-5xl">
              <div
                data-jardin-reveal
                className="jardin-reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9F5D52]">
                    KISAH KAMI · PROMENADE DU JARDIN
                  </p>
                  <h2 className="jardin-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#1E3129]">
                    Jejak Langkah Kami
                  </h2>
                </div>

                {/* Chapter Prev/Next Stepper */}
                <div className="flex items-center gap-2">
                  <span className="mr-2 text-[11px] font-semibold tabular-nums tracking-[0.2em] text-[#1E3129]/65">
                    0{safeStoryIndex + 1} / 0{storyChapters.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStoryIndex(
                        (safeStoryIndex - 1 + storyChapters.length) % storyChapters.length
                      )
                    }
                    aria-label="Babak sebelumnya"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1E3129]/24 text-[#1E3129] transition hover:border-[#1E3129] hover:bg-[#1E3129] hover:text-[#DFC28C]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStoryIndex((safeStoryIndex + 1) % storyChapters.length)}
                    aria-label="Babak berikutnya"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1E3129]/24 text-[#1E3129] transition hover:border-[#1E3129] hover:bg-[#1E3129] hover:text-[#DFC28C]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Interactive Chapter Index Tabs */}
              <div
                role="tablist"
                aria-label="Babak Kisah Mempelai"
                className="mt-9 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#1E3129]/16 pb-px"
              >
                {storyChapters.map((item, idx) => {
                  const active = idx === safeStoryIndex;
                  return (
                    <button
                      key={`${item.chapter || 'babak'}-${idx}`}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveStoryIndex(idx)}
                      className={`shrink-0 cursor-pointer border-b-2 px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-[#B89356] ${
                        active
                          ? 'border-[#1E3129] text-[#1E3129]'
                          : 'border-transparent text-[#1E3129]/55 hover:text-[#1E3129]'
                      }`}
                    >
                      <span className="jardin-display block text-xl font-medium italic">
                        {item.chapter || `Promenade ${ROMAN_NUMERALS[idx] || idx + 1}`}
                      </span>
                      {item.date && (
                        <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.22em] opacity-75">
                          {item.date}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Chapter Editorial Spread + Natural Garden Gazebo Visual */}
              <div
                role="tabpanel"
                className="mt-10 grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12"
              >
                <div className="grid items-start gap-6 sm:grid-cols-[120px_1fr] sm:gap-8">
                  <div className="flex items-baseline gap-4 sm:flex-col sm:gap-2">
                    <span className="jardin-display text-6xl font-medium italic leading-none text-[#B89356] sm:text-7xl">
                      {ROMAN_NUMERALS[safeStoryIndex] || safeStoryIndex + 1}
                    </span>
                    {currentStory.date && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9F5D52]">
                        {currentStory.date}
                      </span>
                    )}
                  </div>

                  <div className="border-l border-[#B89356]/45 pl-6 sm:pl-8">
                    <h3 className="jardin-display text-3xl font-medium leading-tight text-[#1E3129] sm:text-4xl">
                      {currentStory.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#1E3129]/82 sm:text-base">
                      {currentStory.story}
                    </p>
                    {storyChapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveStoryIndex((safeStoryIndex + 1) % storyChapters.length)
                        }
                        className="mt-6 inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#1E3129] transition hover:text-[#9F5D52]"
                      >
                        <span>Lanjut ke Babak Berikutnya</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Natural Garden Pavilion Vignette paired with Promenade Story */}
                <div className="hidden overflow-hidden border border-[#B89356]/48 bg-[#F6F4EE] p-2 shadow-[0_16px_40px_rgba(19,32,27,0.1)] lg:block">
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={`${ASSET_BASE}/garden-gazebo-roses.webp`}
                      alt="Paviliun Mawar Taman Istana"
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 4B: GALERI MEMPELAI (#jardin-gallery) — Interactive
            "Salon d'Exposition" Curated Showcase (Strictly Couple Photos Only!)
        =================================================================== */}
        {showGallery && featuredGallerySrc && (
          <section
            id="jardin-gallery"
            className="relative border-t border-[#B89356]/30 bg-[#F6F4EE] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-jardin-reveal
                className="jardin-reveal flex flex-col justify-between gap-4 border-b border-[#1E3129]/16 pb-6 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9F5D52]">
                    SALON D’EXPOSITION · POTRET MEMPELAI
                  </p>
                  <h2 className="jardin-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#1E3129]">
                    Galeri Kenangan
                  </h2>
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1E3129]/65 tabular-nums">
                  PLATE 0{safeGalleryIndex + 1} / 0{galleryImages.length}
                </p>
              </div>

              {/* Interactive Featured Salon Portrait + Numbered Catalogue Plates */}
              <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:gap-8">
                {/* Featured Large Frame */}
                <div className="relative border border-[#B89356]/48 bg-[#ECE8DC] p-2.5 shadow-[0_20px_50px_rgba(19,32,27,0.1)]">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeGalleryIndex)}
                    aria-label="Perbesar potret terpilih"
                    className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-[#B89356]"
                  >
                    <img
                      src={featuredGallerySrc}
                      alt={`Potret ${d.brideName} dan ${d.groomName} ${safeGalleryIndex + 1}`}
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#DFC28C]/70 bg-[#13201B]/80 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F6F4EE] backdrop-blur-sm transition group-hover:bg-[#B89356] group-hover:text-[#13201B]">
                      <Maximize2 size={12} />
                      <span>Perbesar</span>
                    </span>
                  </button>
                  <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#1E3129]/75">
                    <span>
                      {isDemo
                        ? DEMO_GALLERY_CAPTIONS[safeGalleryIndex] || `Potret 0${safeGalleryIndex + 1}`
                        : `Potret Mempelai 0${safeGalleryIndex + 1}`}
                    </span>
                    <span className="text-[#9F5D52]">{d.brideName} &amp; {d.groomName}</span>
                  </div>
                </div>

                {/* Right / Bottom Interactive Catalogue Thumbnails */}
                <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-2 lg:gap-3.5">
                  {galleryImages.map((src, idx) => {
                    const selected = idx === safeGalleryIndex;
                    return (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => setActiveGalleryIndex(idx)}
                        aria-label={`Pilih potret ${idx + 1}`}
                        aria-pressed={selected}
                        className={`group relative cursor-pointer overflow-hidden border p-1 transition focus-visible:outline-2 focus-visible:outline-[#B89356] ${
                          selected
                            ? 'border-[#1E3129] bg-[#1E3129] shadow-md'
                            : 'border-[#B89356]/40 bg-[#ECE8DC] opacity-78 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden">
                          <img
                            src={src}
                            alt={`Miniatur potret ${idx + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                          />
                        </div>
                        <span
                          className={`mt-1 block text-center text-[9px] font-semibold uppercase tracking-[0.2em] ${
                            selected ? 'text-[#DFC28C]' : 'text-[#1E3129]/70'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 5: ACARA (#jardin-event) — "Agenda Taman & Konservatori"
            Stationary Parallax #1, ZERO Card Boxes, Architectural Broadsheet
        =================================================================== */}
        <section
          id="jardin-event"
          className="jardin-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#13201B] px-5 py-24 text-[#F6F4EE] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/palace-conservatory.webp`}
            alt=""
            aria-hidden="true"
            className="jardin-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(19,32,27,0.72)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(19,32,27,0.45)_0%,rgba(19,32,27,0.18)_50%,rgba(19,32,27,0.58)_100%)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            <div
              data-jardin-reveal
              className="jardin-reveal flex flex-col justify-between gap-3 border-b border-[#DFC28C]/36 pb-6 sm:flex-row sm:items-end"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#DFC28C]">
                  AGENDA TAMAN &amp; KONSERVATORI
                </p>
                <h2 className="jardin-display mt-2 text-[clamp(2.5rem,5.5vw,4.3rem)] font-medium leading-none text-[#F6F4EE]">
                  Rangkaian Acara
                </h2>
              </div>
              <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#DFC28C]">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            {/* Open Two-Column Architectural Spread — ZERO Card Boxes */}
            <div
              data-jardin-reveal
              className="jardin-reveal jardin-delay-1 grid items-stretch gap-10 border-b border-[#DFC28C]/36 py-12 md:grid-cols-[1fr_1px_1fr] md:gap-12"
            >
              <div className="flex flex-col justify-between text-left">
                <div>
                  <span className="jardin-display text-3xl italic text-[#DFC28C]/80">I.</span>
                  <h3 className="jardin-display mt-1 text-4xl font-medium text-[#F6F4EE] sm:text-5xl">
                    Akad Nikah
                  </h3>
                </div>
                <div className="mt-6 space-y-2 border-l border-[#DFC28C]/45 pl-4">
                  <p className="text-sm font-semibold tracking-[0.2em] text-[#DFC28C]">
                    {d.akadTime}
                  </p>
                  <p className="text-sm leading-relaxed text-[#F6F4EE]/86">{d.akadVenue}</p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="h-px w-full bg-[#DFC28C]/32 md:h-auto md:w-px"
              />

              <div className="flex flex-col justify-between text-left">
                <div>
                  <span className="jardin-display text-3xl italic text-[#DFC28C]/80">II.</span>
                  <h3 className="jardin-display mt-1 text-4xl font-medium text-[#F6F4EE] sm:text-5xl">
                    Resepsi Pernikahan
                  </h3>
                </div>
                <div className="mt-6 space-y-2 border-l border-[#DFC28C]/45 pl-4">
                  <p className="text-sm font-semibold tracking-[0.2em] text-[#DFC28C]">
                    {d.resepsiTime}
                  </p>
                  <p className="text-sm leading-relaxed text-[#F6F4EE]/86">{d.resepsiVenue}</p>
                </div>
              </div>
            </div>

            {/* Dual Action Bar: Maps + Save to Calendar */}
            <div
              data-jardin-reveal
              className="jardin-reveal jardin-delay-2 mt-10 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#DFC28C]/78 bg-[#1E3129] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F6F4EE] shadow-[0_14px_34px_rgba(19,32,27,0.48)] transition hover:bg-[#B89356] hover:text-[#13201B] focus-visible:outline-2 focus-visible:outline-[#DFC28C]"
              >
                <MapPin size={14} />
                <span>Buka Peta Lokasi</span>
                <ArrowUpRight size={14} />
              </a>

              <a
                href={calendarHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFC28C]/45 bg-transparent px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC28C] transition hover:border-[#DFC28C] hover:bg-[#DFC28C]/12 focus-visible:outline-2 focus-visible:outline-[#DFC28C]"
              >
                <CalendarPlus size={14} />
                <span>Simpan Tanggal</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 6: TANDA KASIH (#jardin-gift) — Two-Column Open Brass Ledger
            Over Soft Limestone Colonnade Wash (NO standalone photo box!)
        =================================================================== */}
        <section
          id="jardin-gift"
          className="relative overflow-hidden bg-[#F6F4EE] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/limestone-colonnade.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-22"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#F6F4EE]/86"
          />

          <div className="relative z-10 mx-auto max-w-4xl">
            <div data-jardin-reveal className="jardin-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#9F5D52]">
                TANDA KASIH
              </p>
              <h2 className="jardin-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#1E3129]">
                Kirimkan Tanda Kasih
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#1E3129]/78 sm:text-sm">
                Doa restu dan kehadiran Anda merupakan anugerah terindah bagi kami. Namun apabila
                Bapak/Ibu/Saudara/i berkenan menyampaikan tanda kasih, dapat disalurkan melalui
                rekening berikut.
              </p>
            </div>

            <div
              data-jardin-reveal
              className={`jardin-reveal jardin-delay-1 mt-12 grid gap-8 border-y border-[#1E3129]/16 py-10 ${
                bankAccounts.length > 1
                  ? 'md:grid-cols-2 md:divide-x md:divide-[#1E3129]/16'
                  : 'max-w-lg mx-auto'
              }`}
            >
              {bankAccounts.map((acc, idx) => {
                const isCopied = copiedKey === acc.key;
                return (
                  <div
                    key={acc.key}
                    className={`flex flex-col items-center text-center ${
                      idx === 1 ? 'border-t border-[#1E3129]/14 pt-8 md:border-t-0 md:pt-0 md:pl-8' : 'md:pr-8'
                    }`}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9F5D52]">
                      {acc.bank}
                    </p>
                    <p className="jardin-display mt-2 text-3xl font-medium tracking-wide tabular-nums text-[#1E3129] sm:text-4xl">
                      {acc.account}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#1E3129]/74">
                      a.n. {acc.holder}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.account, acc.key)}
                      className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1E3129]/28 bg-[#F6F4EE]/80 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1E3129] transition hover:border-[#1E3129] hover:bg-[#1E3129] hover:text-[#DFC28C] focus-visible:outline-2 focus-visible:outline-[#B89356]"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{isCopied ? 'Tersalin' : 'Salin Rekening'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {qrisImage && (
              <div
                data-jardin-reveal
                className="jardin-reveal mt-8 flex flex-col items-center gap-4 border-b border-[#1E3129]/16 pb-8 text-center sm:flex-row sm:justify-center sm:text-left"
              >
                <img
                  src={qrisImage}
                  alt="QRIS Tanda Kasih"
                  className="h-28 w-28 border border-[#B89356]/48 bg-white object-contain p-1.5"
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9F5D52]">
                    QRIS DIGITAL
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#1E3129]/78">
                    Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================================
            INTERLUDE — Stationary Viewport-Locked Parallax #2: courtyard-roses.webp
        =================================================================== */}
        <section
          aria-label="Jeda Puitis Taman"
          className="jardin-window-fixed flex min-h-[44svh] flex-col justify-end overflow-hidden bg-[#13201B] px-5 py-16 text-[#F6F4EE] sm:min-h-[52svh] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/courtyard-roses.webp`}
            alt=""
            aria-hidden="true"
            className="jardin-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(19,32,27,0.42)_0%,rgba(19,32,27,0.82)_100%)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl border-l border-[#DFC28C]/55 pl-5 sm:pl-8">
            <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#DFC28C]">
              COUR DES ROSES
            </p>
            <p className="jardin-display mt-2 max-w-2xl text-[clamp(1.6rem,3.8vw,2.6rem)] font-medium italic leading-snug text-[#F6F4EE]">
              “Di halaman mawar yang teduh, setiap doa restu Anda adalah cahaya paling indah bagi perjalanan kami.”
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 7: RSVP & DOA (#jardin-rsvp) — "Buku Tamu Orangerie"
            Deep Palace Cypress Sanctuary with Mobile Tab Switcher
        =================================================================== */}
        <section
          id="jardin-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#1E3129] px-5 py-24 text-[#F6F4EE] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-jardin-reveal className="jardin-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#DFC28C]">
                BUKU TAMU ORANGERIE
              </p>
              <div className="mt-2 flex flex-col justify-between gap-5 border-b border-[#DFC28C]/28 pb-6 lg:flex-row lg:items-end">
                <h2 className="jardin-display text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#F6F4EE]">
                  Konfirmasi Kehadiran &amp; Doa
                </h2>

                {/* Single-Row Inline Horizontal Tally Ribbon */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-nowrap items-baseline gap-x-3 whitespace-nowrap text-xs text-[#F6F4EE]/84 sm:gap-x-5"
                >
                  <span className="inline-flex items-baseline gap-1.5 sm:gap-2">
                    <span className="jardin-display text-xl font-medium italic tabular-nums text-[#DFC28C] sm:text-2xl">
                      {totals.hadir}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.22em]">
                      Hadir
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#B89356]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5 sm:gap-2">
                    <span className="jardin-display text-xl font-medium italic tabular-nums text-[#DFC28C] sm:text-2xl">
                      {totals.ragu}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.22em]">
                      Ragu
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#B89356]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5 sm:gap-2">
                    <span className="jardin-display text-xl font-medium italic tabular-nums text-[#DFC28C] sm:text-2xl">
                      {totals.tidak}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.22em]">
                      Berhalangan
                    </span>
                  </span>
                </div>
              </div>

              {/* Mobile Quick Tab Switcher: Tulis Doa vs Untaian Doa */}
              <div className="mt-6 flex gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('form')}
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${
                    rsvpMobileTab === 'form'
                      ? 'border-[#DFC28C] bg-[#DFC28C] text-[#13201B]'
                      : 'border-[#DFC28C]/35 text-[#F6F4EE]/75'
                  }`}
                >
                  Tulis Konfirmasi
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('wishes')}
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${
                    rsvpMobileTab === 'wishes'
                      ? 'border-[#DFC28C] bg-[#DFC28C] text-[#13201B]'
                      : 'border-[#DFC28C]/35 text-[#F6F4EE]/75'
                  }`}
                >
                  Untaian Doa ({entries.length})
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              {/* Left: Open Gilded Writing-Line Form */}
              <form
                onSubmit={handleSubmit}
                data-jardin-reveal
                className={`jardin-reveal space-y-7 ${
                  rsvpMobileTab === 'wishes' ? 'hidden lg:block' : 'block'
                }`}
                noValidate
              >
                <div>
                  <label
                    htmlFor="jardin-guest-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC28C]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="jardin-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#DFC28C]/38 bg-transparent pb-2.5 text-sm text-[#F6F4EE] placeholder:text-[#F6F4EE]/40 focus:border-[#DFC28C] focus:outline-none"
                  />
                </div>

                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC28C]">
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
                          className={`cursor-pointer rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition focus-visible:outline-2 focus-visible:outline-[#DFC28C] ${
                            active
                              ? 'border-[#DFC28C] bg-[#B89356] text-[#13201B]'
                              : 'border-[#DFC28C]/36 bg-transparent text-[#F6F4EE]/78 hover:border-[#DFC28C]/78 hover:text-[#F6F4EE]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC28C]">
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
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#DFC28C] ${
                            active
                              ? 'border-[#DFC28C] bg-[#DFC28C] text-[#13201B]'
                              : 'border-[#DFC28C]/32 bg-transparent text-[#F6F4EE]/78 hover:border-[#DFC28C]/78'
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
                    htmlFor="jardin-wish"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC28C]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="jardin-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={`Tuliskan doa terbaik untuk ${d.brideName} & ${d.groomName}...`}
                    className="mt-2 w-full resize-none border-b border-[#DFC28C]/38 bg-transparent pb-2.5 text-sm leading-relaxed text-[#F6F4EE] placeholder:text-[#F6F4EE]/40 focus:border-[#DFC28C] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#DFC28C]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#DFC28C]/80 bg-[#B89356] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#13201B] transition hover:bg-[#DFC28C] focus-visible:outline-2 focus-visible:outline-[#DFC28C]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              {/* Right: Cleanly Ruled Guestbook Entries */}
              <div
                data-jardin-reveal
                className={`jardin-reveal jardin-delay-1 ${
                  rsvpMobileTab === 'form' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#DFC28C]/28 pb-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFC28C]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="text-[11px] font-medium tabular-nums text-[#F6F4EE]/68">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#F6F4EE]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#F6F4EE]/60">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="jardin-display text-2xl font-medium text-[#F6F4EE]">
                            {entry.name}
                          </h3>
                          <span className="shrink-0 text-[10px] uppercase tracking-[0.18em] text-[#DFC28C]/80">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#F6F4EE]/80 sm:text-sm">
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
          FOOTER — Sunlit Palace Conservatory Backdrop & Orangery Monogram Seal
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#13201B] px-5 pb-40 pt-20 text-center text-[#F6F4EE] sm:px-10 lg:pb-20 lg:pr-24">
        <img
          src={`${ASSET_BASE}/sunlit-conservatory.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(19,32,27,0.88)_0%,rgba(30,49,41,0.78)_50%,rgba(19,32,27,0.96)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#DFC28C]/58 bg-[#13201B]/72 backdrop-blur-sm">
            <PalaceArchCrestSvg className="h-8 w-8" stroke="#DFC28C" accent="#9F5D52" />
            <span className="jardin-display mt-0.5 text-base font-medium italic tracking-[0.18em] text-[#F6F4EE]">
              {brideInitial} &amp; {groomInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#F6F4EE]/82 sm:text-sm">
            Merupakan kehormatan dan kebahagiaan mendalam bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir serta memberikan doa restu bagi perjalanan baru kami.
          </p>

          <p className="jardin-display mt-6 text-3xl font-medium text-[#F6F4EE] sm:text-4xl">
            {d.brideName} <span className="font-normal italic text-[#DFC28C]">&amp;</span>{' '}
            {d.groomName}
          </p>

          <div className="mt-10 border-t border-[#DFC28C]/26 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFC28C]/88 transition hover:text-[#F6F4EE]"
            >
              <span>UNDANGAN DIGITAL OLEH SEKARSITI</span>
              <ArrowUpRight size={11} />
            </a>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          GALLERY LIGHTBOX MODAL (With Prev / Next Navigation)
      ===================================================================== */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Foto Galeri"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#13201B]/94 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#DFC28C]/50 bg-[#1E3129] text-[#F6F4EE] transition hover:bg-[#B89356] hover:text-[#13201B]"
          >
            <X size={18} />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + galleryImages.length) % galleryImages.length);
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DFC28C]/50 bg-[#1E3129]/85 text-[#F6F4EE] transition hover:bg-[#B89356] hover:text-[#13201B]"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % galleryImages.length);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#DFC28C]/50 bg-[#1E3129]/85 text-[#F6F4EE] transition hover:bg-[#B89356] hover:text-[#13201B]"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <img
            src={galleryImages[lightboxIndex]}
            alt={`Potret Mempelai ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86svh] max-w-[90vw] border border-[#DFC28C]/42 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
