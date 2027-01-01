import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  GalleryHorizontalEnd,
  HeartHandshake,
  MapPin,
  Maximize2,
  MessagesSquare,
  Quote,
  Send,
  Sun,
  WalletCards,
  X,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const HERO_BACKDROP = '/images/editorial_venue_rings_1790838653826.jpg';
const HERO_FRAME_ART = '/images/standard_editorial_floral_arch.jpg';
const EVENT_PARALLAX = '/images/art_deco_venue_details_1790840351864.jpg';
const PLASTER_VIDEO = '/videos/serenade-camelia-breeze.mp4';

const DEMO_DATA = {
  brideName: 'Sinta',
  brideFullName: 'Sinta Maharani',
  brideParents: 'Putri kedua Bapak Ir. Budi Hartono dan Ibu Dewi Lestari',
  brideInstagram: '',
  groomName: 'Andi',
  groomFullName: 'Andi Pratama',
  groomParents: 'Putra pertama Bapak H. Ahmad Suryadi dan Ibu Hj. Siti Aminah',
  groomInstagram: '',
  eventDateFormatted: 'Minggu, 18 April 2027',
  countdownIsoDate: '2027-04-18T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Masjid Al-Ikhlas, Bandung',
  resepsiTime: '11.00 – 15.00 WIB',
  resepsiVenue: 'Gedung Serba Guna Melati, Bandung',
  city: 'Bandung',
  mapsUrl: 'https://maps.google.com/?q=Bandung',
  quoteText:
    'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu mendapatkan ketenangan hati dan kasih sayang di antara kamu.',
  quoteSource: 'QS. Ar-Rum · 21',
  bankName: 'BANK MANDIRI',
  accountNumber: '1300 0123 4567 8',
  accountHolder: 'Andi Pratama',
  secondaryBankName: 'BANK BCA',
  secondaryAccountNumber: '876 0123 456',
  secondaryAccountHolder: 'Sinta Maharani',
  songTitle: 'Warm Piano — Modern Ivova Edit',
};

// Strictly actual couple prewedding/wedding photos — NEVER decorative template assets
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_bride_veil_1790901501919.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_WISHES = [
  {
    name: 'Rina & Dimas',
    message:
      'Selamat menempuh hidup baru, Andi & Sinta. Semoga menjadi keluarga yang selalu dipenuhi kasih, ketenangan, dan doa.',
    time: 'Baru saja',
  },
  {
    name: 'Kelvin Wijaya',
    message:
      'Semoga perjalanan baru ini membawa banyak kebahagiaan dan keberkahan. Selamat untuk kalian berdua!',
    time: '2 jam lalu',
  },
  {
    name: 'Maya Putri',
    message:
      'Semoga hari istimewa berjalan lancar dan penuh berkah. Bahagia selalu hingga akhir waktu!',
    time: 'Kemarin',
  },
];

const sanitizeGuestParam = (raw: string | null): string => {
  if (!raw) return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, 64);
};

const buildMapsHref = (url: string | undefined, venue: string, city: string): string => {
  if (url && url.trim()) return url;
  const query = [venue, city].filter(Boolean).join(', ');
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Bandung')}`;
};

const buildCalendarHref = (params: {
  title: string;
  isoDate: string;
  venue: string;
  city: string;
  details: string;
}): string => {
  const datePart = (params.isoDate || '2027-04-18').slice(0, 10).replace(/-/g, '');
  const validDate = /^\d{8}$/.test(datePart) ? datePart : '20270418';
  const start = `${validDate}T080000`;
  const end = `${validDate}T150000`;
  const location = [params.venue, params.city].filter(Boolean).join(', ');
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: params.title,
    dates: `${start}/${end}`,
    ctz: 'Asia/Jakarta',
    location,
    details: params.details,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
};

const formatLedgerDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} · ${parts[1]} · ${parts[0]}`;
  }
  return fallback.toLocaleUpperCase('id-ID');
};

const IvovaSunburstMark: React.FC<{ className?: string; color?: string }> = ({
  className = 'h-6 w-6',
  color = '#B4553A',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M16 2V30M2 16H30" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
    <path
      d="M6.5 6.5L25.5 25.5M25.5 6.5L6.5 25.5"
      stroke={color}
      strokeOpacity="0.55"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
    <circle cx="16" cy="16" r="3" fill={color} />
  </svg>
);

const IvovaMonogramPedestal: React.FC<{ initial: string; numeral: string }> = ({
  initial,
  numeral,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_28%,#FBF5EC_0%,#F1E5D4_62%,#E5D4BE_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 rounded-full border border-[#B98A4E]/45"
    />
    <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#B4553A]">
      {numeral}
    </span>
    <span className="ivova-elegant mt-2 text-7xl leading-none text-[#241A16] sm:text-8xl">
      {initial}
    </span>
    <IvovaSunburstMark className="mt-4 h-5 w-5 opacity-80" color="#B4553A" />
  </div>
);

export const ModernIvovaTemplate: React.FC<Props> = ({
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

  const groomInitial = (d.groomName.trim().charAt(0) || 'A').toUpperCase();
  const brideInitial = (d.brideName.trim().charAt(0) || 'S').toUpperCase();
  const ledgerDate = useMemo(
    () => formatLedgerDate(d.countdownIsoDate, d.eventDateFormatted),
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
  const groomPortrait = !isTypographyPure ? customData?.mediaSlots?.groomPortrait : undefined;
  const bridePortrait = !isTypographyPure ? customData?.mediaSlots?.bridePortrait : undefined;
  const qrisImage = customData?.qrisImageUrl || customData?.mediaSlots?.qrisImageUrl;
  const audioUrl = customData?.audioUrl || customData?.customMusicTrack?.audioUrl || '';

  const galleryImages = useMemo(() => {
    if (isTypographyPure) return [];
    if (isDemo) return DEMO_GALLERY_IMAGES;
    return (customData?.mediaSlots?.galleryImages || []).filter(Boolean);
  }, [isDemo, isTypographyPure, customData?.mediaSlots?.galleryImages]);

  const showGallery = galleryImages.length > 0;

  const chapters = useMemo(() => {
    const items: Array<{ target: string; label: string; icon: React.ReactNode }> = [
      { target: '#ivova-home', label: 'Beranda', icon: <Sun size={16} strokeWidth={1.75} /> },
      { target: '#ivova-ayat', label: 'Ayat', icon: <Quote size={16} strokeWidth={1.75} /> },
      { target: '#ivova-couple', label: 'Mempelai', icon: <HeartHandshake size={16} strokeWidth={1.75} /> },
      { target: '#ivova-event', label: 'Acara', icon: <Compass size={16} strokeWidth={1.75} /> },
    ];
    if (showGallery) {
      items.push({
        target: '#ivova-gallery',
        label: 'Galeri',
        icon: <GalleryHorizontalEnd size={16} strokeWidth={1.75} />,
      });
    }
    items.push(
      { target: '#ivova-gift', label: 'Tanda Kasih', icon: <WalletCards size={16} strokeWidth={1.75} /> },
      { target: '#ivova-rsvp', label: 'RSVP & Doa', icon: <MessagesSquare size={16} strokeWidth={1.75} /> }
    );
    return items;
  }, [showGallery]);

  const [opened, setOpened] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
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
    if (!opened || lightboxIndex !== null) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [opened, lightboxIndex]);

  useEffect(() => {
    setFormName(guestParams.guestName);
  }, [guestParams.guestName]);

  useEffect(() => {
    setEntries(isDemo ? DEMO_WISHES : customData?.guestbookEntries || []);
  }, [isDemo, customData?.guestbookEntries]);

  useEffect(() => {
    document.title = `Undangan ${d.groomName} & ${d.brideName} — Modern Ivova`;
  }, [d.groomName, d.brideName]);

  useEffect(() => {
    if (!lifting) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 1020);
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
    if (lightboxIndex === null || galleryImages.length === 0) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % galleryImages.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, galleryImages.length]);

  useEffect(() => {
    if (!opened) return undefined;
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-ivova-reveal]'));
    const sections = chapters
      .map(({ target }, index) => ({
        node: document.querySelector<HTMLElement>(target),
        index,
      }))
      .filter((item): item is { node: HTMLElement; index: number } => Boolean(item.node));

    if (!('IntersectionObserver' in window)) {
      revealNodes.forEach((n) => n.classList.add('is-visible'));
      return undefined;
    }

    const revealObserver = new IntersectionObserver(
      (list, obs) => {
        list.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
    );
    revealNodes.forEach((n) => revealObserver.observe(n));

    const chapterObserver = new IntersectionObserver(
      (list) => {
        list.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = sections.find((s) => s.node === entry.target);
          if (match) setActiveChapter(match.index);
        });
      },
      { rootMargin: '-38% 0px -46% 0px', threshold: 0.01 }
    );
    sections.forEach((item) => chapterObserver.observe(item.node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [opened, chapters]);

  const baseRsvpCounts = useMemo(() => {
    if (isDemo) return { hadir: 34, ragu: 4, tidak: 1 };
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
      // Fall through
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
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Modern Ivova.');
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
  const calendarHref = useMemo(
    () =>
      buildCalendarHref({
        title: `Pernikahan ${d.groomName} & ${d.brideName}`,
        isoDate: d.countdownIsoDate,
        venue: d.resepsiVenue || d.akadVenue,
        city: d.city,
        details: `Akad Nikah: ${d.akadTime} (${d.akadVenue}) · Resepsi: ${d.resepsiTime} (${d.resepsiVenue})`,
      }),
    [d.groomName, d.brideName, d.countdownIsoDate, d.akadTime, d.akadVenue, d.resepsiTime, d.resepsiVenue, d.city]
  );
  const hasTopBar = Boolean(onBackToLanding || onOrderViaWhatsApp);

  return (
    <div className="ivova-app min-h-screen overflow-x-clip bg-[#F5ECE0] text-[#241A16]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400&family=Italiana&family=Jost:wght@300;400;500;600&display=swap');

        .ivova-app {
          --ivova-sand: #F5ECE0;
          --ivova-sand-deep: #EBDCC8;
          --ivova-ink: #241A16;
          --ivova-muted: #6B5A4F;
          --ivova-terracotta: #B4553A;
          --ivova-burgundy: #6E2B3A;
          --ivova-bronze: #C69755;
          font-family: 'Jost', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .ivova-elegant {
          font-family: 'Italiana', Georgia, serif;
        }

        .ivova-display {
          font-family: 'Fraunces', Georgia, serif;
        }

        /* Cover Gate (00): Sculptural Tuscan Monolith */
        #ivova-cover-gate {
          position: fixed;
          inset: 0;
          z-index: 60;
          height: 100svh;
          width: 100%;
          overflow: hidden;
          transition:
            transform 1.02s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 860ms cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        #ivova-cover-gate.is-lifting {
          transform: translateY(-104%);
          opacity: 0.94;
          pointer-events: none;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .ivova-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .ivova-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Continuous Editorial Marquee */
        @keyframes ivovaMarquee {
          to { transform: translateX(-50%); }
        }

        .ivova-marquee {
          animation: ivovaMarquee 32s linear infinite;
        }

        /* Scroll Reveals */
        .ivova-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 760ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 760ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ivova-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .ivova-delay-1 { transition-delay: 100ms; }
        .ivova-delay-2 { transition-delay: 200ms; }

        /* Pure Grooved Espresso-Terracotta-Bronze Vinyl Disc INSIDE Stationary <button> */
        @keyframes ivovaVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .ivova-vinyl-disc {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background:
            radial-gradient(
              circle at 50% 50%,
              #1B120F 0 8.5%,
              #F5ECE0 9% 11.5%,
              #B4553A 12% 27.5%,
              #E5C28E 28% 30.8%,
              transparent 31.3%
            ),
            conic-gradient(
              from 35deg,
              rgba(229, 194, 142, 0.28) 0deg,
              rgba(36, 26, 22, 0.08) 72deg,
              rgba(180, 85, 58, 0.26) 180deg,
              rgba(36, 26, 22, 0.08) 252deg,
              rgba(229, 194, 142, 0.28) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #241A16 0px,
              #241A16 1.4px,
              #18100D 1.9px,
              #3A2620 2.6px
            );
          box-shadow:
            0 12px 30px rgba(36, 26, 22, 0.44),
            inset 0 0 0 1px rgba(229, 194, 142, 0.56);
          animation: ivovaVinylSpin 10.5s linear infinite;
          animation-play-state: paused;
        }

        .ivova-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .ivova-app *,
          .ivova-app *::before,
          .ivova-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .ivova-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          COVER GATE (00) — Sculptural Tuscan Burgundy & Travertine Gate
      ===================================================================== */}
      {!opened && (
        <div
          id="ivova-cover-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul Undangan Modern Ivova"
          className={lifting ? 'is-lifting' : ''}
        >
          <img
            src={HERO_BACKDROP}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(36,26,22,0.72)_0%,rgba(110,43,58,0.52)_48%,rgba(36,26,22,0.88)_100%)]"
          />
          {/* Sculptural Arch Perimeter Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-t-[12rem] rounded-b-2xl border border-[#E5C28E]/38 sm:inset-7"
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-4xl flex-col items-center justify-between px-6 py-11 text-center text-[#F5ECE0] sm:py-14">
            <div className="flex flex-col items-center">
              <IvovaSunburstMark className="h-6 w-6" color="#E5C28E" />
              <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.4em] text-[#E5C28E]">
                MODERN IVOVA · EDITION
              </p>
            </div>

            <div className="my-auto flex flex-col items-center py-4">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#F5ECE0]/75">
                THE WEDDING OF
              </p>
              <h1 className="ivova-elegant mt-3 text-[clamp(3.6rem,12vw,7.4rem)] leading-[0.86] tracking-[-0.01em] text-[#F5ECE0]">
                {d.groomName}
                <span className="ivova-display mx-3 text-[0.42em] italic text-[#E5C28E]">&amp;</span>
                {d.brideName}
              </h1>
              <p className="mt-6 text-xs uppercase tracking-[0.28em] text-[#E5C28E]">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            <div className="flex flex-col items-center gap-5">
              {!guestParams.hideGuest && (
                <div className="space-y-1">
                  <p className="text-[9.5px] uppercase tracking-[0.3em] text-[#F5ECE0]/72">
                    Kepada Yth.
                  </p>
                  <p className="ivova-display text-2xl italic text-[#F5ECE0] sm:text-3xl">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#E5C28E]/75 bg-[#B4553A] px-8 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.28em] text-[#F5ECE0] shadow-[0_16px_40px_rgba(36,26,22,0.5)] transition hover:bg-[#6E2B3A] focus-visible:outline-2 focus-visible:outline-[#E5C28E]"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#241A16]/22 bg-[#F5ECE0]/92 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#241A16] shadow-[0_8px_22px_rgba(36,26,22,0.14)] backdrop-blur-md transition hover:bg-[#241A16] hover:text-[#F5ECE0] focus-visible:outline-2 focus-visible:outline-[#B4553A]"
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
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5C28E]/55 bg-[#6E2B3A]/95 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#F5ECE0] shadow-[0_8px_24px_rgba(36,26,22,0.28)] backdrop-blur-md transition hover:bg-[#B4553A] focus-visible:outline-2 focus-visible:outline-[#E5C28E]"
              >
                <span>PESAN TEMPLATE · Rp69.000</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          PURE GROOVED ESPRESSO-TERRACOTTA VINYL DISC (Stationary <button> + Spinning <span>)
      ===================================================================== */}
      {opened && (
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? `Jeda musik latar ${d.songTitle}` : `Putar musik latar ${d.songTitle}`}
          aria-pressed={playing}
          title={d.songTitle}
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B4553A] lg:bottom-7 lg:right-5 lg:h-13 lg:w-13"
        >
          <span
            aria-hidden="true"
            className={`ivova-vinyl-disc ${playing ? 'is-spinning' : ''}`}
          />
        </button>
      )}

      {/* =====================================================================
          DESKTOP FLOATING RIGHT-SIDE ESPRESSO & TERRACOTTA RAIL
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#C69755]/36 bg-[#241A16]/90 px-2 py-3 shadow-[0_18px_42px_rgba(36,26,22,0.34)] backdrop-blur-md lg:flex"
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
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#E5C28E] ${
                  active
                    ? 'scale-105 bg-[#B4553A] text-[#F5ECE0] shadow-[0_6px_16px_rgba(180,85,58,0.5)]'
                    : 'text-[#F5ECE0]/68 hover:bg-[#F5ECE0]/10 hover:text-[#E5C28E]'
                }`}
              >
                {ch.icon}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-12 whitespace-nowrap rounded-full border border-[#C69755]/38 bg-[#241A16]/95 px-3 py-1 text-[9px] font-medium uppercase tracking-[0.22em] text-[#E5C28E] opacity-0 shadow-lg transition-all duration-200 translate-x-1 group-hover:translate-x-0 group-hover:opacity-100"
                >
                  {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          MOBILE FLOATING BOTTOM TERRACOTTA-GLOW CAPSULE DOCK
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-[#C69755]/42 bg-[#241A16]/94 px-2.5 py-1.5 shadow-[0_18px_44px_rgba(36,26,22,0.44)] backdrop-blur-md lg:hidden"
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
                className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#E5C28E] ${
                  active
                    ? 'scale-105 bg-[#B4553A] text-[#F5ECE0] shadow-[0_6px_18px_rgba(180,85,58,0.5)]'
                    : 'text-[#F5ECE0]/68 hover:text-[#E5C28E]'
                }`}
              >
                {ch.icon}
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
            SECTION 1: HERO (#ivova-home) — Sunlit Tuscan Modernist Poster
            Rich warm travertine backdrop (NOT flat white!); zero photo box on mobile!
        =================================================================== */}
        <section
          id="ivova-home"
          className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#EBDCC8] px-5 pb-32 sm:px-10 lg:px-16 lg:pb-14 lg:pr-24 ${
            hasTopBar ? 'pt-20 sm:pt-22' : 'pt-10 sm:pt-12'
          }`}
        >
          {/* Full-Bleed Sunlit Travertine & Coupe Atmospheric Backdrop */}
          <img
            src={HERO_BACKDROP}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-82"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(245,236,224,0.74)_0%,rgba(235,220,200,0.42)_48%,rgba(245,236,224,0.84)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(248,241,231,0.42)_0%,rgba(110,43,58,0.14)_100%)]"
          />

          {/* Top Modernist Masthead */}
          <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 border-b border-[#241A16]/18 pb-3 text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#241A16]/85 sm:text-[10px] sm:tracking-[0.28em]">
            <span className="truncate pr-2">
              MODERN IVOVA · {d.city.toLocaleUpperCase('id-ID')}
            </span>
            <span className="shrink-0 tabular-nums text-[#B4553A]">{ledgerDate}</span>
          </header>

          {/* Center Asymmetric Italian Poster Typography */}
          <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl items-center gap-10 py-6 lg:grid-cols-[1.22fr_0.78fr] lg:gap-14">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <p className="text-[10px] font-medium uppercase tracking-[0.36em] text-[#B4553A]">
                THE WEDDING OF
              </p>

              <h2 className="ivova-elegant mt-3 flex flex-col leading-[0.84] tracking-[-0.02em] text-[#241A16]">
                <span className="text-[clamp(3.8rem,13vw,7.8rem)]">{d.groomName}</span>
                <span className="my-1 flex items-center justify-center gap-4 lg:justify-start lg:pl-12">
                  <span className="ivova-display text-[clamp(2rem,5vw,3.4rem)] italic text-[#B4553A]">
                    &amp;
                  </span>
                  <span className="text-[clamp(3.8rem,13vw,7.8rem)]">{d.brideName}</span>
                </span>
              </h2>

              <div className="mt-6 flex flex-col items-center gap-y-1 border-y border-[#241A16]/20 py-2.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#241A16]/88 sm:flex-row sm:gap-x-4 lg:justify-start">
                <span>{d.eventDateFormatted}</span>
                <span className="hidden h-1 w-1 rounded-full bg-[#B4553A] sm:inline-block" aria-hidden="true" />
                <span>{d.city}</span>
              </div>

              {customHeroImage && (
                <div className="mt-6 w-44 overflow-hidden rounded-full border border-[#B4553A]/45 bg-[#F5ECE0] p-1.5 shadow-lg lg:hidden">
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-full">
                    <img
                      src={customHeroImage}
                      alt={`${d.groomName} & ${d.brideName}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Desktop-Only Sculpted Pill Capsule Editorial Frame */}
            <div className="relative mx-auto hidden w-full max-w-[300px] lg:block">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full border border-[#B4553A]/35"
              />
              <div className="aspect-[3/4] w-full overflow-hidden rounded-full border border-[#241A16]/16 bg-[#F5ECE0] p-2 shadow-[0_26px_60px_rgba(36,26,22,0.18)]">
                <div className="h-full w-full overflow-hidden rounded-full">
                  <img
                    src={customHeroImage || HERO_FRAME_ART}
                    alt={
                      customHeroImage
                        ? `${d.groomName} & ${d.brideName}`
                        : 'Detail Undangan Modern Ivova'
                    }
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Unboxed Single-Row Countdown */}
          <div className="relative z-10 mx-auto w-full max-w-6xl border-t border-[#241A16]/18 pt-4">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-[9.5px] font-medium uppercase tracking-[0.3em] text-[#6E2B3A]">
                MENUJU HARI BAHAGIA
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
                    className={`flex flex-col items-center px-3.5 sm:px-6 ${
                      idx > 0 ? 'border-l border-[#241A16]/20' : ''
                    }`}
                  >
                    <span className="ivova-elegant text-[1.95rem] leading-none tabular-nums text-[#241A16] sm:text-4xl">
                      {unit.value}
                    </span>
                    <span className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.22em] text-[#6B5A4F]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Signature Continuous Editorial Marquee Band */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[#241A16]/14 bg-[#241A16] py-3.5 text-[#E5C28E]"
        >
          <div className="ivova-marquee flex w-max items-center gap-10 whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.32em]">
            {Array.from({ length: 6 }).map((_, idx) => (
              <React.Fragment key={idx}>
                <span>
                  {d.groomName} &amp; {d.brideName}
                </span>
                <span className="text-[#B4553A]">✦</span>
                <span>{ledgerDate}</span>
                <span className="text-[#B4553A]">✦</span>
                <span>{d.city}</span>
                <span className="text-[#B4553A]">✦</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* ===================================================================
            SECTION 2: AYAT (#ivova-ayat) — Frosted Warm-Burgundy Glass Pane
            Over Sunlit Plaster Shadow Video
        =================================================================== */}
        <section
          id="ivova-ayat"
          className="relative flex min-h-[76svh] flex-col items-center justify-center overflow-hidden bg-[#241A16] px-5 py-24 text-center text-[#F5ECE0] sm:px-10 lg:px-16 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={PLASTER_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover"
          />
          {/* Full-bleed frosted warm burgundy-terracotta glass veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(36,26,22,0.56)_0%,rgba(110,43,58,0.40)_52%,rgba(180,85,58,0.28)_100%)] backdrop-blur-[5.5px] backdrop-saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,236,224,0.16)_0%,transparent_55%,rgba(36,26,22,0.48)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-2xl border border-[#F5ECE0]/20 sm:inset-7"
          />

          <div
            data-ivova-reveal
            className="ivova-reveal relative z-10 mx-auto max-w-3xl bg-transparent"
          >
            <IvovaSunburstMark className="mx-auto h-6 w-6" color="#E5C28E" />
            <blockquote className="ivova-display mt-7 bg-transparent text-[clamp(1.6rem,3.9vw,2.75rem)] font-light italic leading-[1.36] text-[#F5ECE0] [text-shadow:0_2px_18px_rgba(36,26,22,0.5)]">
              “{d.quoteText}”
            </blockquote>
            <p className="mt-7 text-[10.5px] font-medium uppercase tracking-[0.34em] text-[#E5C28E]">
              — {d.quoteSource} —
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: MEMPELAI (#ivova-couple) — Sculptural Oval Pedestals
            (ZERO forced image jammed between Bride & Groom!)
        =================================================================== */}
        <section
          id="ivova-couple"
          className="relative bg-[#F5ECE0] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto max-w-5xl">
            <div
              data-ivova-reveal
              className="ivova-reveal flex flex-col justify-between gap-3 border-b border-[#241A16]/16 pb-6 sm:flex-row sm:items-end"
            >
              <h2 className="ivova-display text-[clamp(2.5rem,5.2vw,4.2rem)] font-light leading-none text-[#241A16]">
                Dua jiwa, <em className="text-[#B4553A]">satu cerita</em>
              </h2>
              <span className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#6E2B3A]">
                MEMPELAI
              </span>
            </div>

            <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-12 lg:gap-16">
              {[
                {
                  numeral: '01 · MEMPELAI PRIA',
                  name: d.groomName,
                  full: d.groomFullName,
                  parents: d.groomParents,
                  image: groomPortrait,
                  initial: groomInitial,
                  ig: d.groomInstagram,
                },
                {
                  numeral: '02 · MEMPELAI WANITA',
                  name: d.brideName,
                  full: d.brideFullName,
                  parents: d.brideParents,
                  image: bridePortrait,
                  initial: brideInitial,
                  ig: d.brideInstagram,
                },
              ].map((person, idx) => (
                <article
                  key={person.numeral}
                  data-ivova-reveal
                  className={`ivova-reveal flex flex-col items-center text-center ${
                    idx === 1 ? 'ivova-delay-1 md:mt-16' : ''
                  }`}
                >
                  <div className="relative w-full max-w-[300px]">
                    <div className="aspect-[3/4] w-full overflow-hidden rounded-full border border-[#B98A4E]/48 bg-[#EBDCC8] p-2 shadow-[0_20px_50px_rgba(36,26,22,0.1)]">
                      <div className="h-full w-full overflow-hidden rounded-full">
                        {person.image ? (
                          <img
                            src={person.image}
                            alt={person.full}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <IvovaMonogramPedestal
                            initial={person.initial}
                            numeral={idx === 0 ? 'NO. 01' : 'NO. 02'}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B4553A]">
                    {person.numeral}
                  </p>
                  <h3 className="ivova-elegant mt-2 text-5xl leading-none text-[#241A16] sm:text-6xl">
                    {person.name}
                  </h3>
                  <p className="mt-2 text-sm font-medium text-[#241A16]/85">{person.full}</p>
                  <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[#6B5A4F] sm:text-sm">
                    {person.parents}
                  </p>
                  {person.ig && (
                    <a
                      href={`https://instagram.com/${person.ig.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.16em] text-[#6E2B3A] transition hover:text-[#B4553A]"
                    >
                      <span>@{person.ig.replace(/^@/, '')}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4: ACARA (#ivova-event) — Stationary Parallax #1
            (ZERO Card Boxes!)
        =================================================================== */}
        <section
          id="ivova-event"
          className="ivova-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#241A16] px-5 py-24 text-[#F5ECE0] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={EVENT_PARALLAX}
            alt=""
            aria-hidden="true"
            className="ivova-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(36,26,22,0.78)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            <div
              data-ivova-reveal
              className="ivova-reveal flex flex-col justify-between gap-3 border-b border-[#E5C28E]/32 pb-6 sm:flex-row sm:items-end"
            >
              <h2 className="ivova-display text-[clamp(2.5rem,5.4vw,4.3rem)] font-light leading-none text-[#F5ECE0]">
                Waktu &amp; <em className="text-[#E5C28E]">tempat</em>
              </h2>
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#E5C28E]">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            <div
              data-ivova-reveal
              className="ivova-reveal ivova-delay-1 divide-y divide-[#F5ECE0]/16 border-b border-[#E5C28E]/32"
            >
              {[
                { label: '01', title: 'Akad Nikah', time: d.akadTime, venue: d.akadVenue },
                { label: '02', title: 'Resepsi Pernikahan', time: d.resepsiTime, venue: d.resepsiVenue },
              ].map((item) => (
                <div
                  key={item.title}
                  className="grid items-baseline gap-4 py-9 md:grid-cols-[200px_1fr_auto] md:gap-8"
                >
                  <p className="ivova-display text-xl italic text-[#E5C28E] sm:text-2xl">
                    {item.time}
                  </p>
                  <div>
                    <h3 className="ivova-elegant text-4xl text-[#F5ECE0] sm:text-5xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#F5ECE0]/82">{item.venue}</p>
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#B4553A]">
                    SESI {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div
              data-ivova-reveal
              className="ivova-reveal ivova-delay-2 mt-10 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#E5C28E]/75 bg-[#B4553A] px-7 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#F5ECE0] transition hover:bg-[#E5C28E] hover:text-[#241A16] focus-visible:outline-2 focus-visible:outline-[#E5C28E]"
              >
                <MapPin size={14} />
                <span>Buka Peta Lokasi</span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={calendarHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5C28E]/45 px-6 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#E5C28E] transition hover:border-[#E5C28E] hover:bg-[#E5C28E]/12 focus-visible:outline-2 focus-visible:outline-[#E5C28E]"
              >
                <CalendarPlus size={14} />
                <span>Simpan Tanggal</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 5: GALERI (#ivova-gallery) — Modernist Bento Exhibition
            (Strictly Couple Photos Only!)
        =================================================================== */}
        {showGallery && (
          <section
            id="ivova-gallery"
            className="relative bg-[#F5ECE0] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-ivova-reveal
                className="ivova-reveal flex flex-col justify-between gap-3 border-b border-[#241A16]/16 pb-6 sm:flex-row sm:items-end"
              >
                <h2 className="ivova-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-none text-[#241A16]">
                  Potongan <em className="text-[#B4553A]">kenangan</em>
                </h2>
                <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#6E2B3A]">
                  GALERI MEMPELAI
                </span>
              </div>

              <div className="mt-10 grid grid-cols-12 gap-3.5 sm:gap-5">
                {galleryImages.map((src, idx) => {
                  const spanClass =
                    idx === 0
                      ? 'col-span-12 sm:col-span-6 lg:col-span-5 rounded-t-[6rem] rounded-b-xl'
                      : idx === 1
                        ? 'col-span-6 sm:col-span-6 lg:col-span-4 rounded-xl'
                        : idx === 2
                          ? 'col-span-6 sm:col-span-4 lg:col-span-3 rounded-xl'
                          : idx === 3
                            ? 'col-span-6 sm:col-span-4 lg:col-span-6 rounded-xl'
                            : 'col-span-6 sm:col-span-4 lg:col-span-6 rounded-b-[6rem] rounded-t-xl';
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Perbesar foto galeri ${idx + 1}`}
                      data-ivova-reveal
                      className={`ivova-reveal group relative h-64 cursor-pointer overflow-hidden bg-[#EBDCC8] sm:h-72 lg:h-80 focus-visible:outline-2 focus-visible:outline-[#B4553A] ${spanClass}`}
                    >
                      <img
                        src={src}
                        alt={`Potret ${d.groomName} dan ${d.brideName} ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                      />
                      <span className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#241A16]/75 text-[#F5ECE0] opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                        <Maximize2 size={13} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 6: TANDA KASIH (#ivova-gift) — Signature Deep Burgundy Wine
        =================================================================== */}
        <section
          id="ivova-gift"
          className="relative overflow-hidden bg-[#6E2B3A] px-5 py-24 text-[#F5ECE0] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={HERO_FRAME_ART}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-12 mix-blend-luminosity"
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div data-ivova-reveal className="ivova-reveal text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.36em] text-[#E5C28E]">
                TANDA KASIH
              </p>
              <h2 className="ivova-display mt-2 text-[clamp(2.4rem,5vw,4rem)] font-light leading-none text-[#F5ECE0]">
                Kirimkan <em className="text-[#E5C28E]">tanda cinta</em>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#F5ECE0]/80 sm:text-sm">
                Doa restu dan kehadiran Anda adalah hadiah terindah bagi kami. Apabila berkenan
                menyampaikan tanda kasih, dapat melalui rekening berikut.
              </p>
            </div>

            <div
              data-ivova-reveal
              className="ivova-reveal ivova-delay-1 mt-12 divide-y divide-[#F5ECE0]/20 border-y border-[#F5ECE0]/20"
            >
              {bankAccounts.map((acc) => {
                const isCopied = copiedKey === acc.key;
                return (
                  <div
                    key={acc.key}
                    className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#E5C28E]">
                        {acc.bank}
                      </p>
                      <p className="ivova-elegant mt-1.5 text-3xl tracking-wider tabular-nums text-[#F5ECE0] sm:text-4xl">
                        {acc.account}
                      </p>
                      <p className="mt-1 text-xs text-[#F5ECE0]/76">a.n. {acc.holder}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.account, acc.key)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-[#E5C28E]/55 bg-[#241A16]/30 px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#F5ECE0] transition hover:bg-[#E5C28E] hover:text-[#241A16] focus-visible:outline-2 focus-visible:outline-[#E5C28E] sm:self-center"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{isCopied ? 'Tersalin' : 'Salin Rekening'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {qrisImage && (
              <div className="mt-8 flex flex-col items-center gap-4 border-b border-[#F5ECE0]/20 pb-8 text-center sm:flex-row sm:text-left">
                <img
                  src={qrisImage}
                  alt="QRIS Tanda Kasih"
                  className="h-28 w-28 rounded-xl border border-[#E5C28E]/45 bg-white object-contain p-1.5"
                />
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#E5C28E]">
                    QRIS DIGITAL
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5ECE0]/80">
                    Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================================
            SECTION 7: RSVP & DOA (#ivova-rsvp) — Warm Espresso Sanctuary
        =================================================================== */}
        <section
          id="ivova-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#241A16] px-5 py-24 text-[#F5ECE0] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-ivova-reveal className="ivova-reveal">
              <p className="text-[10px] font-medium uppercase tracking-[0.36em] text-[#E5C28E]">
                KONFIRMASI &amp; DOA
              </p>
              <div className="mt-2 flex flex-col justify-between gap-5 border-b border-[#E5C28E]/28 pb-6 lg:flex-row lg:items-end">
                <h2 className="ivova-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-none text-[#F5ECE0]">
                  Doa yang <em className="text-[#E5C28E]">mengalir</em>
                </h2>

                {/* Single-Row Inline Horizontal Tally Ribbon */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-nowrap items-baseline gap-x-3 whitespace-nowrap text-xs text-[#F5ECE0]/84 sm:gap-x-5"
                >
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="ivova-elegant text-2xl tabular-nums text-[#E5C28E]">
                      {totals.hadir}
                    </span>
                    <span className="text-[9px] font-medium uppercase tracking-[0.18em]">
                      Hadir
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#B4553A]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="ivova-elegant text-2xl tabular-nums text-[#E5C28E]">
                      {totals.ragu}
                    </span>
                    <span className="text-[9px] font-medium uppercase tracking-[0.18em]">
                      Ragu
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#B4553A]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="ivova-elegant text-2xl tabular-nums text-[#E5C28E]">
                      {totals.tidak}
                    </span>
                    <span className="text-[9px] font-medium uppercase tracking-[0.18em]">
                      Berhalangan
                    </span>
                  </span>
                </div>
              </div>

              {/* Mobile Tab Switcher */}
              <div className="mt-6 flex gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('form')}
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] transition ${
                    rsvpMobileTab === 'form'
                      ? 'border-[#B4553A] bg-[#B4553A] text-[#F5ECE0]'
                      : 'border-[#E5C28E]/35 text-[#F5ECE0]/75'
                  }`}
                >
                  Tulis Konfirmasi
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('wishes')}
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] transition ${
                    rsvpMobileTab === 'wishes'
                      ? 'border-[#B4553A] bg-[#B4553A] text-[#F5ECE0]'
                      : 'border-[#E5C28E]/35 text-[#F5ECE0]/75'
                  }`}
                >
                  Ucapan ({entries.length})
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              <form
                onSubmit={handleSubmit}
                data-ivova-reveal
                className={`ivova-reveal space-y-7 ${
                  rsvpMobileTab === 'wishes' ? 'hidden lg:block' : 'block'
                }`}
                noValidate
              >
                <div>
                  <label
                    htmlFor="ivova-guest-name"
                    className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5C28E]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="ivova-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#E5C28E]/38 bg-transparent pb-2.5 text-sm text-[#F5ECE0] placeholder:text-[#F5ECE0]/40 focus:border-[#E5C28E] focus:outline-none"
                  />
                </div>

                <fieldset>
                  <legend className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5C28E]">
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
                          className={`cursor-pointer rounded-full border px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.18em] transition focus-visible:outline-2 focus-visible:outline-[#E5C28E] ${
                            active
                              ? 'border-[#B4553A] bg-[#B4553A] text-[#F5ECE0]'
                              : 'border-[#E5C28E]/36 bg-transparent text-[#F5ECE0]/78 hover:border-[#E5C28E]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5C28E]">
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
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#E5C28E] ${
                            active
                              ? 'border-[#E5C28E] bg-[#E5C28E] text-[#241A16]'
                              : 'border-[#E5C28E]/32 bg-transparent text-[#F5ECE0]/78 hover:border-[#E5C28E]'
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
                    htmlFor="ivova-wish"
                    className="block text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5C28E]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="ivova-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={`Tuliskan doa terbaik untuk ${d.groomName} & ${d.brideName}...`}
                    className="mt-2 w-full resize-none border-b border-[#E5C28E]/38 bg-transparent pb-2.5 text-sm leading-relaxed text-[#F5ECE0] placeholder:text-[#F5ECE0]/40 focus:border-[#E5C28E] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#E5C28E]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E5C28E]/75 bg-[#B4553A] px-7 py-3 text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#F5ECE0] transition hover:bg-[#E5C28E] hover:text-[#241A16] focus-visible:outline-2 focus-visible:outline-[#E5C28E]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              <div
                data-ivova-reveal
                className={`ivova-reveal ivova-delay-1 ${
                  rsvpMobileTab === 'form' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#E5C28E]/28 pb-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#E5C28E]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="text-[11px] tabular-nums text-[#F5ECE0]/68">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#F5ECE0]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#F5ECE0]/60">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="ivova-elegant text-2xl text-[#F5ECE0]">{entry.name}</h3>
                          <span className="shrink-0 text-[9.5px] uppercase tracking-[0.18em] text-[#E5C28E]/80">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#F5ECE0]/80 sm:text-sm">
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
          FOOTER — Modernist Tuscan Colophon
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#1B120F] px-5 pb-40 pt-20 text-center text-[#F5ECE0] sm:px-10 lg:pb-20 lg:pr-24">
        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E5C28E]/45 bg-[#241A16]/80">
            <IvovaSunburstMark className="h-5 w-5" color="#E5C28E" />
            <span className="ivova-elegant mt-1 text-base tracking-[0.18em] text-[#F5ECE0]">
              {groomInitial} &amp; {brideInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#F5ECE0]/80 sm:text-sm">
            Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
            hadir untuk memberikan doa restu.
          </p>

          <p className="ivova-elegant mt-6 text-4xl text-[#F5ECE0] sm:text-5xl">
            {d.groomName} <span className="ivova-display text-[0.5em] italic text-[#E5C28E]">&amp;</span>{' '}
            {d.brideName}
          </p>

          <div className="mt-10 border-t border-[#E5C28E]/22 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#E5C28E]/88 transition hover:text-[#F5ECE0]"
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
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Foto Galeri"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B120F]/94 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5C28E]/50 bg-[#241A16] text-[#F5ECE0] transition hover:bg-[#B4553A]"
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
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5C28E]/50 bg-[#241A16]/85 text-[#F5ECE0] transition hover:bg-[#B4553A]"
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
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5C28E]/50 bg-[#241A16]/85 text-[#F5ECE0] transition hover:bg-[#B4553A]"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <img
            src={galleryImages[lightboxIndex]}
            alt={`Potret Mempelai ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86svh] max-w-[90vw] rounded-2xl border border-[#E5C28E]/40 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
