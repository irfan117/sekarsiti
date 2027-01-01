import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  Diamond,
  Feather,
  MapPin,
  Maximize2,
  Ribbon,
  Send,
  Sparkle,
  Watch,
  X,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData, StoryChapterData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const ASSET_BASE = '/images/voilier-de-soie';
const ATELIER_VIDEO = '/videos/voilier-de-soie-atelier.mp4';

const DEMO_DATA = {
  brideName: 'Nadia',
  brideFullName: 'Nadia Puspita Salsabila, S.Ars.',
  brideParents: 'Putri Pertama dari Bpk. H. Darmawan Putra & Ibu Hj. Ratna Puspita',
  brideInstagram: '',
  groomName: 'Arkan',
  groomFullName: 'Arkananta Mahendra, M.B.A.',
  groomParents: 'Putra Kedua dari Bpk. Ir. Mahendra Kusuma & Ibu Dra. Sri Widyastuti',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 26 Juni 2027',
  countdownIsoDate: '2027-06-26T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Salon Privé — The Royal Pavilion',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'The Royal Pavilion',
  city: 'Jakarta',
  mapsUrl: 'https://maps.google.com/?q=The+Royal+Pavilion+Jakarta',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BCA',
  accountNumber: '7788 9900 1122',
  accountHolder: 'Nadia Puspita Salsabila',
  secondaryBankName: 'MANDIRI',
  secondaryAccountNumber: '1240 0098 7654 3',
  secondaryAccountHolder: 'Arkananta Mahendra',
  songTitle: 'Voilier de Soie — Atelier Nocturne',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'Acte I',
    date: 'April 2022 · Jakarta',
    title: 'Jahitan Pertama di Serambi Atelier',
    story:
      'Pertemuan sederhana di sebuah pameran desain dan kain sutra menjadi awal percakapan panjang kami. Dari apresiasi yang sama pada ketenangan detail, cahaya pagi, dan keanggunan yang bersahaja, benang cerita mulai terajut.',
  },
  {
    chapter: 'Acte II',
    date: 'November 2025 · Bandung',
    title: 'Menemukan Ritme yang Satu',
    story:
      'Jarak dan musim mengajarkan kami menjaga kelembutan sikap. Seperti lipatan satin yang sabar dibentuk, kami belajar saling mendengarkan, bertumbuh dalam doa, dan memilih satu arah pulang.',
  },
  {
    chapter: 'Acte III',
    date: 'Juni 2027 · Jakarta',
    title: 'Ikatan Suci Bermahkota Doa',
    story:
      'Dengan memohon rahmat Tuhan Yang Maha Esa serta restu kedua keluarga tercinta, kami mengikat janji suci pernikahan—menghadirkan babak baru yang hangat dan penuh syukur bersama kehadiran Anda.',
  },
];

// Strictly couple prewedding/wedding photos — NEVER decorative template assets
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_GALLERY_TITLES = [
  'Look 01 · Silhouette',
  'Look 02 · Serment',
  'Look 03 · Bouquet de Soie',
  'Look 04 · Valse du Soir',
];

const DEMO_WISHES = [
  {
    name: 'Shafira & Reza',
    message:
      'Selamat menempuh hidup baru, Nadia & Arkan. Semoga rumah tangga kalian senantiasa teduh, penuh keberkahan, dan indah dalam setiap musim.',
    time: 'Baru saja',
  },
  {
    name: 'Atelier Arsitektur Kemang',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Doa tulus kami agar seluruh langkah kalian berdua selalu dalam lindungan serta rahmat-Nya.',
    time: '2 jam lalu',
  },
  {
    name: 'Keluarga Besar Mahendra',
    message:
      'Turut berbahagia sedalam-dalamnya atas pernikahan kalian. Semoga menjadi keluarga sakinah, mawaddah, warahmah selamanya.',
    time: 'Kemarin',
  },
];

const ROMAN_ACTS = ['I', 'II', 'III', 'IV', 'V'];

const sanitizeGuestParam = (raw: string | null): string => {
  if (!raw) return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, 64);
};

const buildMapsHref = (url: string | undefined, venue: string, city: string): string => {
  if (url && url.trim()) return url;
  const query = [venue, city].filter(Boolean).join(', ');
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Jakarta')}`;
};

const buildCalendarHref = (params: {
  title: string;
  isoDate: string;
  venue: string;
  city: string;
  details: string;
}): string => {
  const datePart = (params.isoDate || '2027-06-26').slice(0, 10).replace(/-/g, '');
  const validDate = /^\d{8}$/.test(datePart) ? datePart : '20270626';
  const start = `${validDate}T080000`;
  const end = `${validDate}T140000`;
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

const VoilierDiamondCrest: React.FC<{
  className?: string;
  stroke?: string;
  accent?: string;
}> = ({ className = 'h-7 w-7', stroke = '#C69B53', accent = '#E7CEA0' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 3L25 18L18 33L11 18L18 3Z"
      stroke={stroke}
      strokeWidth="1.05"
      strokeLinejoin="round"
    />
    <path d="M5 18H31" stroke={stroke} strokeOpacity="0.6" strokeWidth="0.9" />
    <circle cx="18" cy="18" r="2.2" fill={accent} />
  </svg>
);

const AtelierSilkMonogram: React.FC<{ initial: string; actLabel: string }> = ({
  initial,
  actLabel,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#FCF8F2_0%,#F2EAE0_60%,#E4D7C5_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 border border-[#C69B53]/50"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-6 border border-[#171210]/10"
    />
    <VoilierDiamondCrest className="mb-3 h-7 w-7 opacity-90" stroke="#C69B53" accent="#8D5B59" />
    <span className="voilier-display text-7xl font-medium italic leading-none text-[#171210] sm:text-8xl">
      {initial}
    </span>
    <span className="mt-5 h-px w-10 bg-[#C69B53]/75" aria-hidden="true" />
    <span className="mt-3 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
      {actLabel}
    </span>
  </div>
);

export const VoilierDeSoieTemplate: React.FC<Props> = ({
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
      { target: '#voilier-home', label: 'Beranda', icon: <Diamond size={15} strokeWidth={1.75} /> },
      { target: '#voilier-ayat', label: 'Ayat', icon: <Sparkle size={15} strokeWidth={1.75} /> },
      { target: '#voilier-couple', label: 'Mempelai', icon: <Crown size={15} strokeWidth={1.75} /> },
    ];
    if (showStory) {
      items.push({ target: '#voilier-story', label: 'Kisah', icon: <Bookmark size={15} strokeWidth={1.75} /> });
    }
    if (showGallery) {
      items.push({ target: '#voilier-gallery', label: 'Galeri', icon: <Camera size={15} strokeWidth={1.75} /> });
    }
    items.push(
      { target: '#voilier-event', label: 'Acara', icon: <Watch size={15} strokeWidth={1.75} /> },
      { target: '#voilier-gift', label: 'Tanda Kasih', icon: <Ribbon size={15} strokeWidth={1.75} /> },
      { target: '#voilier-rsvp', label: 'Buku Doa', icon: <Feather size={15} strokeWidth={1.75} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [openingDoors, setOpeningDoors] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeLookIdx, setActiveLookIdx] = useState(0);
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
  const lookbookRef = useRef<HTMLDivElement>(null);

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
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Voilier de Soie`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (!openingDoors) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 1080);
    return () => window.clearTimeout(timer);
  }, [openingDoors]);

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
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-voilier-reveal]'));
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
    if (isDemo) return { hadir: 38, ragu: 3, tidak: 2 };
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
    if (openingDoors || opened) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpened(true);
    } else {
      setOpeningDoors(true);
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

  const handleStepLookbook = (dir: -1 | 1) => {
    if (!galleryImages.length) return;
    const next = (activeLookIdx + dir + galleryImages.length) % galleryImages.length;
    setActiveLookIdx(next);
    const card = lookbookRef.current?.children[next] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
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
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Buku Doa Atelier.');
      return;
    }

    if (!isPublished || !customData) {
      setNotice('Formulir RSVP dan Buku Doa aktif setelah undangan diterbitkan.');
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
        title: `Pernikahan ${d.brideName} & ${d.groomName}`,
        isoDate: d.countdownIsoDate,
        venue: d.resepsiVenue || d.akadVenue,
        city: d.city,
        details: `Akad Nikah: ${d.akadTime} (${d.akadVenue}) · Resepsi: ${d.resepsiTime} (${d.resepsiVenue})`,
      }),
    [d.brideName, d.groomName, d.countdownIsoDate, d.akadTime, d.akadVenue, d.resepsiTime, d.resepsiVenue, d.city]
  );
  const hasTopBar = Boolean(onBackToLanding || onOrderViaWhatsApp);

  return (
    <div className="voilier-app min-h-screen overflow-x-clip bg-[#F5EFE6] text-[#171210]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,600;1,6..96,400;1,6..96,500&family=Pinyon+Script&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .voilier-app {
          --voilier-ivory: #F5EFE6;
          --voilier-silk: #EAE1D3;
          --voilier-noir: #171210;
          --voilier-espresso: #231B18;
          --voilier-gold: #C69B53;
          --voilier-gold-soft: #E7CEA0;
          --voilier-mauve: #8D5B59;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .voilier-display {
          font-family: 'Bodoni Moda', Georgia, 'Times New Roman', serif;
        }

        .voilier-script {
          font-family: 'Pinyon Script', Georgia, cursive;
        }

        /* Cover Gate (00): Parting Haute-Couture Silk Curtain Doors */
        .voilier-door-left,
        .voilier-door-right {
          transition: transform 1.05s cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform;
        }

        .voilier-cover-opening .voilier-door-left {
          transform: translateX(-102%);
        }

        .voilier-cover-opening .voilier-door-right {
          transform: translateX(102%);
        }

        .voilier-cover-content {
          transition: opacity 520ms ease, transform 620ms ease;
        }

        .voilier-cover-opening .voilier-cover-content {
          opacity: 0;
          transform: scale(0.97);
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .voilier-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .voilier-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Scroll Reveals */
        .voilier-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 760ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 760ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .voilier-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .voilier-delay-1 { transition-delay: 100ms; }
        .voilier-delay-2 { transition-delay: 200ms; }

        /* Pure Grooved Espresso-Gold Vinyl Disc INSIDE Stationary <button> */
        @keyframes voilierVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .voilier-vinyl-disc {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background:
            radial-gradient(
              circle at 50% 50%,
              #171210 0 8.5%,
              #F5EFE6 9% 11.5%,
              #8D5B59 12% 27.5%,
              #E7CEA0 28% 30.8%,
              transparent 31.3%
            ),
            conic-gradient(
              from 35deg,
              rgba(231, 206, 160, 0.3) 0deg,
              rgba(23, 18, 16, 0.08) 72deg,
              rgba(198, 155, 83, 0.28) 180deg,
              rgba(23, 18, 16, 0.08) 252deg,
              rgba(231, 206, 160, 0.3) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #231B18 0px,
              #231B18 1.4px,
              #171210 1.9px,
              #362924 2.6px
            );
          box-shadow:
            0 12px 30px rgba(23, 18, 16, 0.48),
            inset 0 0 0 1px rgba(231, 206, 160, 0.62);
          animation: voilierVinylSpin 10.5s linear infinite;
          animation-play-state: paused;
        }

        .voilier-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        /* Hide horizontal scrollbar on lookbook rail */
        .voilier-no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .voilier-no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .voilier-app *,
          .voilier-app *::before,
          .voilier-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .voilier-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          COVER GATE (00) — Parting Haute-Couture Silk Curtain Doors
      ===================================================================== */}
      {!opened && (
        <div
          id="voilier-cover-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul Undangan Voilier de Soie"
          className={`fixed inset-0 z-[60] h-[100svh] w-full overflow-hidden ${
            openingDoors ? 'voilier-cover-opening pointer-events-none' : ''
          }`}
        >
          {/* Left & Right Parting Silk Curtain Panels */}
          <div className="voilier-door-left absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#E7CEA0]/30 bg-[#171210]">
            <img
              src={`${ASSET_BASE}/silk-wax-rose.webp`}
              alt=""
              aria-hidden="true"
              className="h-full w-[200%] max-w-none object-cover object-left"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,18,16,0.68)_0%,rgba(23,18,16,0.52)_50%,rgba(23,18,16,0.82)_100%)]" />
          </div>

          <div className="voilier-door-right absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#E7CEA0]/30 bg-[#171210]">
            <img
              src={`${ASSET_BASE}/silk-wax-rose.webp`}
              alt=""
              aria-hidden="true"
              className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-right"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,18,16,0.68)_0%,rgba(23,18,16,0.52)_50%,rgba(23,18,16,0.82)_100%)]" />
          </div>

          {/* Center Couture Masthead Content */}
          <div className="voilier-cover-content relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-11 text-center text-[#F5EFE6] sm:py-14">
            <div className="flex flex-col items-center">
              <VoilierDiamondCrest className="h-8 w-8" stroke="#E7CEA0" accent="#C69B53" />
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.42em] text-[#E7CEA0]">
                MAISON VOILIER DE SOIE
              </p>
            </div>

            <div className="my-auto flex max-w-2xl flex-col items-center py-4">
              <p className="voilier-script text-3xl text-[#E7CEA0] sm:text-4xl">
                L’Invitation au Mariage
              </p>
              <h1 className="voilier-display mt-2 text-[clamp(3.15rem,9.5vw,6.4rem)] font-medium uppercase leading-[0.94] tracking-[0.06em] text-[#F5EFE6]">
                {d.brideName}
                <span className="voilier-script mx-3 inline-block font-normal normal-case tracking-normal text-[#E7CEA0]">
                  &amp;
                </span>
                {d.groomName}
              </h1>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E7CEA0]">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            <div className="flex flex-col items-center gap-5">
              {!guestParams.hideGuest && (
                <div className="space-y-1">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#F5EFE6]/70">
                    Kepada Yth.
                  </p>
                  <p className="voilier-display text-2xl italic text-[#F5EFE6] sm:text-3xl">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex cursor-pointer items-center gap-3 border border-[#E7CEA0]/80 bg-[#171210]/80 px-8 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#F5EFE6] shadow-[0_16px_42px_rgba(0,0,0,0.5)] backdrop-blur-sm transition duration-300 hover:bg-[#E7CEA0] hover:text-[#171210] focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E7CEA0]/50 bg-[#171210]/85 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F5EFE6] shadow-[0_8px_22px_rgba(0,0,0,0.28)] backdrop-blur-md transition hover:bg-[#E7CEA0] hover:text-[#171210] focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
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
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E7CEA0]/70 bg-[#C69B53] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171210] shadow-[0_8px_24px_rgba(0,0,0,0.3)] backdrop-blur-md transition hover:bg-[#E7CEA0] focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
              >
                <span>PESAN TEMPLATE · Rp69.000</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          PURE GROOVED ESPRESSO-GOLD VINYL DISC (Stationary <button> + Spinning <span>)
      ===================================================================== */}
      {opened && (
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? `Jeda musik latar ${d.songTitle}` : `Putar musik latar ${d.songTitle}`}
          aria-pressed={playing}
          title={d.songTitle}
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69B53] lg:bottom-7 lg:right-5 lg:h-13 lg:w-13"
        >
          <span
            aria-hidden="true"
            className={`voilier-vinyl-disc ${playing ? 'is-spinning' : ''}`}
          />
        </button>
      )}

      {/* =====================================================================
          DESKTOP FLOATING RIGHT-SIDE NOIR SILK & CHAMPAGNE RAIL
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1 border border-[#E7CEA0]/36 bg-[#171210]/90 px-1.5 py-2.5 shadow-[0_18px_44px_rgba(0,0,0,0.36)] backdrop-blur-md lg:flex"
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
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#E7CEA0] ${
                  active
                    ? 'bg-[#E7CEA0]/16 text-[#E7CEA0]'
                    : 'text-[#F5EFE6]/62 hover:text-[#E7CEA0]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1.5 left-0 w-[2px] bg-[#E7CEA0]"
                  />
                )}
                {ch.icon}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-12 whitespace-nowrap border border-[#E7CEA0]/36 bg-[#171210]/95 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#E7CEA0] opacity-0 shadow-lg transition-all duration-200 translate-x-1 group-hover:translate-x-0 group-hover:opacity-100"
                >
                  {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          MOBILE FLOATING BOTTOM NOIR COUTURE GOLD-BEAM DOCK
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-0.5 rounded-xl border border-[#E7CEA0]/38 bg-[#171210]/92 px-2 py-1.5 shadow-[0_18px_46px_rgba(0,0,0,0.48)] backdrop-blur-md lg:hidden"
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
                className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#E7CEA0] ${
                  active
                    ? 'bg-[radial-gradient(circle_at_50%_0%,rgba(231,206,160,0.28)_0%,transparent_78%)] text-[#E7CEA0]'
                    : 'text-[#F5EFE6]/62 hover:text-[#E7CEA0]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-[2px] w-5 bg-[#E7CEA0] shadow-[0_0_10px_#E7CEA0]"
                  />
                )}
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
            SECTION 1: HERO (#voilier-home) — Liquid Gold & Ivory Silk Couture Hero
            Rich dark-gold silk folds (NOT flat white!); zero standalone box on mobile!
        =================================================================== */}
        <section
          id="voilier-home"
          className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#171210] px-5 pb-32 text-[#F5EFE6] sm:px-10 lg:px-16 lg:pb-14 lg:pr-24 ${
            hasTopBar ? 'pt-20 sm:pt-22' : 'pt-10 sm:pt-12'
          }`}
        >
          {/* Full-Bleed Liquid Champagne-Gold Silk Folds Backdrop */}
          <img
            src={`${ASSET_BASE}/satin-folds.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-88"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(23,18,16,0.72)_0%,rgba(23,18,16,0.44)_48%,rgba(23,18,16,0.82)_100%)]"
          />

          {/* Top Couture Masthead Ledger */}
          <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 border-b border-[#E7CEA0]/30 pb-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#E7CEA0] sm:text-[10px] sm:tracking-[0.28em]">
            <span className="truncate pr-2">
              VOILIER DE SOIE · {d.city.toLocaleUpperCase('id-ID')}
            </span>
            <span className="shrink-0 tabular-nums text-[#F5EFE6]/90">{ledgerDate}</span>
          </header>

          {/* Center Haute Couture Editorial Spread */}
          <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl items-center gap-10 py-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <p className="voilier-script text-3xl text-[#E7CEA0] sm:text-4xl">
                The Wedding of
              </p>

              <h2 className="voilier-display mt-2 text-[clamp(3.3rem,10.5vw,6.8rem)] font-medium uppercase leading-[0.9] tracking-[0.05em] text-[#F5EFE6] [text-shadow:0_4px_26px_rgba(0,0,0,0.42)]">
                {d.brideName}
                <span className="voilier-script mx-3 inline-block font-normal normal-case tracking-normal text-[#E7CEA0]">
                  &amp;
                </span>
                {d.groomName}
              </h2>

              <div className="mt-6 flex flex-col items-center gap-y-1 border-y border-[#E7CEA0]/36 py-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E7CEA0] sm:flex-row sm:gap-x-4">
                <span>{d.eventDateFormatted}</span>
                <span className="hidden h-1 w-1 rounded-full bg-[#E7CEA0] sm:inline-block" aria-hidden="true" />
                <span>{d.city}</span>
              </div>

              {customHeroImage && (
                <div className="mt-6 w-44 overflow-hidden border border-[#E7CEA0]/50 bg-[#171210]/70 p-1.5 shadow-2xl lg:hidden">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={customHeroImage}
                      alt={`${d.brideName} & ${d.groomName}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Desktop-Only Tall French Atelier Silk-Curtain Frame */}
            <div className="relative mx-auto hidden w-full max-w-[330px] lg:block">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 border border-[#E7CEA0]/36"
              />
              <div className="aspect-[3/4] w-full overflow-hidden border border-[#E7CEA0]/55 bg-[#171210]/60 p-2 shadow-[0_28px_64px_rgba(0,0,0,0.52)]">
                <img
                  src={customHeroImage || `${ASSET_BASE}/linen-curtains.webp`}
                  alt={
                    customHeroImage
                      ? `${d.brideName} & ${d.groomName}`
                      : 'Tirai Sutra Atelier Voilier de Soie'
                  }
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Bottom Unboxed Single-Row Couture Countdown */}
          <div className="relative z-10 mx-auto w-full max-w-6xl border-t border-[#E7CEA0]/30 pt-4">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em] text-[#E7CEA0]">
                HITUNG MUNDUR MENUJU AKAD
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
                      idx > 0 ? 'border-l border-[#E7CEA0]/34' : ''
                    }`}
                  >
                    <span className="voilier-display text-[1.8rem] font-medium leading-none tabular-nums text-[#F5EFE6] sm:text-4xl">
                      {unit.value}
                    </span>
                    <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#E7CEA0]/85">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2: AYAT (#voilier-ayat) — Frosted Silk-Glass Over Golden
            Atelier Video (Soft Frosted Diffusion, Zero Boxed Card!)
        =================================================================== */}
        <section
          id="voilier-ayat"
          className="relative flex min-h-[76svh] flex-col items-center justify-center overflow-hidden bg-[#171210] px-5 py-24 text-center text-[#F5EFE6] sm:px-10 lg:px-16 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={ATELIER_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover"
          />
          {/* Full-bleed frosted couture glass veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(23,18,16,0.48)_0%,rgba(35,27,24,0.34)_52%,rgba(198,155,83,0.16)_100%)] backdrop-blur-[6px] backdrop-saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,239,230,0.14)_0%,transparent_55%,rgba(23,18,16,0.45)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#E7CEA0]/22 sm:inset-7"
          />

          <div
            data-voilier-reveal
            className="voilier-reveal relative z-10 mx-auto max-w-3xl bg-transparent"
          >
            <VoilierDiamondCrest className="mx-auto h-7 w-7" stroke="#E7CEA0" accent="#C69B53" />
            <blockquote className="voilier-display mt-7 bg-transparent text-[clamp(1.6rem,3.9vw,2.75rem)] font-normal italic leading-[1.36] text-[#F5EFE6] [text-shadow:0_2px_18px_rgba(0,0,0,0.55)]">
              “{d.quoteText}”
            </blockquote>
            <p className="mt-7 text-[10.5px] font-semibold uppercase tracking-[0.34em] text-[#E7CEA0]">
              — {d.quoteSource} —
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: MEMPELAI (#voilier-couple) — Pure Couture Lookbook Split
            (ZERO forced image jammed between Bride & Groom!)
        =================================================================== */}
        <section
          id="voilier-couple"
          className="relative overflow-hidden border-t border-[#C69B53]/28 bg-[#F5EFE6] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/champagne-silk.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
          />

          <div className="relative z-10 mx-auto max-w-5xl">
            <div data-voilier-reveal className="voilier-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#8D5B59]">
                LES MARIÉS · ATELIER DE SOIE
              </p>
              <h2 className="voilier-display mt-2 text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-[#171210]">
                Mempelai Berbahagia
              </h2>
            </div>

            {/* Clean Two-Column Couture Plates — Zero Forced Image in Between */}
            <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-12 lg:gap-16">
              {/* Bride */}
              <article data-voilier-reveal className="voilier-reveal flex flex-col items-center text-center">
                <div className="relative w-full max-w-[320px]">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#171210]/16 bg-[#EAE1D3] p-2 shadow-[0_20px_50px_rgba(23,18,16,0.1)]">
                    <div className="h-full w-full overflow-hidden">
                      {bridePortrait ? (
                        <img
                          src={bridePortrait}
                          alt={d.brideFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <AtelierSilkMonogram initial={brideInitial} actLabel="ATELIER · I" />
                      )}
                    </div>
                  </div>
                  <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap border border-[#C69B53]/55 bg-[#F5EFE6] px-4 py-1 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
                    MEMPELAI WANITA
                  </span>
                </div>

                <h3 className="voilier-display mt-9 text-4xl font-medium uppercase tracking-[0.06em] text-[#171210] sm:text-5xl">
                  {d.brideName}
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#171210]/85">{d.brideFullName}</p>
                <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[#171210]/72 sm:text-sm">
                  {d.brideParents}
                </p>
                {d.brideInstagram && (
                  <a
                    href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em] text-[#8D5B59] transition hover:text-[#171210]"
                  >
                    <span>@{d.brideInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>

              {/* Groom */}
              <article
                data-voilier-reveal
                className="voilier-reveal voilier-delay-1 flex flex-col items-center text-center"
              >
                <div className="relative w-full max-w-[320px]">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-[#171210]/16 bg-[#EAE1D3] p-2 shadow-[0_20px_50px_rgba(23,18,16,0.1)]">
                    <div className="h-full w-full overflow-hidden">
                      {groomPortrait ? (
                        <img
                          src={groomPortrait}
                          alt={d.groomFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <AtelierSilkMonogram initial={groomInitial} actLabel="ATELIER · II" />
                      )}
                    </div>
                  </div>
                  <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap border border-[#C69B53]/55 bg-[#F5EFE6] px-4 py-1 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
                    MEMPELAI PRIA
                  </span>
                </div>

                <h3 className="voilier-display mt-9 text-4xl font-medium uppercase tracking-[0.06em] text-[#171210] sm:text-5xl">
                  {d.groomName}
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#171210]/85">{d.groomFullName}</p>
                <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[#171210]/72 sm:text-sm">
                  {d.groomParents}
                </p>
                {d.groomInstagram && (
                  <a
                    href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em] text-[#8D5B59] transition hover:text-[#171210]"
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
            SECTION 4A: KISAH KAMI (#voilier-story) — 3-Column Haute-Couture
            Editorial Broadsheet (Acte I · II · III)
        =================================================================== */}
        {showStory && (
          <section
            id="voilier-story"
            className="relative border-t border-[#C69B53]/28 bg-[#EAE1D3]/72 px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-voilier-reveal
                className="voilier-reveal flex flex-col justify-between gap-3 border-b border-[#171210]/18 pb-6 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#8D5B59]">
                    CHRONIQUE D’ATELIER · KISAH KAMI
                  </p>
                  <h2 className="voilier-display mt-2 text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-[#171210]">
                    Tiga Babak Benang Sutra
                  </h2>
                </div>
                <p className="voilier-script text-3xl text-[#8D5B59]">Acte I · II · III</p>
              </div>

              <div className="mt-10 grid gap-8 md:grid-cols-3 md:divide-x md:divide-[#171210]/14">
                {storyChapters.map((item, idx) => (
                  <article
                    key={`${item.chapter || 'acte'}-${idx}`}
                    data-voilier-reveal
                    className={`voilier-reveal flex flex-col ${
                      idx > 0 ? 'border-t border-[#171210]/14 pt-8 md:border-t-0 md:pl-8 md:pt-0' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="voilier-script text-4xl text-[#C69B53]">
                        {ROMAN_ACTS[idx] || idx + 1}
                      </span>
                      {item.date && (
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#171210]/62">
                          {item.date}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
                      {item.chapter || `Acte ${idx + 1}`}
                    </p>
                    <h3 className="voilier-display mt-1.5 text-2xl font-medium leading-snug text-[#171210]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed text-[#171210]/78 sm:text-sm">
                      {item.story}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 4B: GALERI MEMPELAI (#voilier-gallery) — Interactive
            Parisian Lookbook Horizontal Rail (Strictly Couple Photos Only!)
        =================================================================== */}
        {showGallery && (
          <section
            id="voilier-gallery"
            className="relative border-t border-[#C69B53]/28 bg-[#F5EFE6] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-voilier-reveal
                className="voilier-reveal flex flex-col justify-between gap-4 border-b border-[#171210]/16 pb-6 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#8D5B59]">
                    LOOKBOOK · GALERI MEMPELAI
                  </p>
                  <h2 className="voilier-display mt-2 text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-[#171210]">
                    Potret Kenangan
                  </h2>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="mr-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] tabular-nums text-[#171210]/68">
                    LOOK 0{activeLookIdx + 1} / 0{galleryImages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepLookbook(-1)}
                    aria-label="Potret sebelumnya"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#171210]/25 text-[#171210] transition hover:bg-[#171210] hover:text-[#E7CEA0]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepLookbook(1)}
                    aria-label="Potret berikutnya"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#171210]/25 text-[#171210] transition hover:bg-[#171210] hover:text-[#E7CEA0]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Horizontal Snap Lookbook Strip */}
              <div
                ref={lookbookRef}
                className="voilier-no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
              >
                {galleryImages.map((src, idx) => {
                  const isFocused = idx === activeLookIdx;
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveLookIdx(idx);
                        setLightboxIndex(idx);
                      }}
                      aria-label={`Perbesar potret ${idx + 1}`}
                      className={`group relative w-[78vw] shrink-0 snap-center cursor-pointer border p-2 text-left transition duration-300 focus-visible:outline-2 focus-visible:outline-[#C69B53] sm:w-[320px] lg:w-[340px] ${
                        isFocused
                          ? 'border-[#171210] bg-[#171210] text-[#F5EFE6] shadow-[0_20px_48px_rgba(23,18,16,0.2)]'
                          : 'border-[#C69B53]/42 bg-[#EAE1D3] text-[#171210] hover:border-[#171210]'
                      }`}
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden">
                        <img
                          src={src}
                          alt={`Potret ${d.brideName} dan ${d.groomName} ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                        />
                        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-[#171210]/75 text-[#E7CEA0] opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                          <Maximize2 size={13} />
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between px-1 text-[9.5px] font-semibold uppercase tracking-[0.22em]">
                        <span>
                          {isDemo
                            ? DEMO_GALLERY_TITLES[idx] || `Look 0${idx + 1}`
                            : `Look 0${idx + 1}`}
                        </span>
                        <span className={isFocused ? 'text-[#E7CEA0]' : 'text-[#8D5B59]'}>
                          0{idx + 1}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 5: ACARA (#voilier-event) — "Agenda Salon Privé"
            Stationary Parallax #1 over silk-wax-rose.webp (ZERO Card Boxes!)
        =================================================================== */}
        <section
          id="voilier-event"
          className="voilier-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#171210] px-5 py-24 text-[#F5EFE6] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/silk-wax-rose.webp`}
            alt=""
            aria-hidden="true"
            className="voilier-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(23,18,16,0.74)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
            <div data-voilier-reveal className="voilier-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#E7CEA0]">
                AGENDA SALON PRIVÉ
              </p>
              <h2 className="voilier-display mt-2 text-[clamp(2.5rem,5.4vw,4.3rem)] font-medium leading-none text-[#F5EFE6]">
                Rangkaian Acara
              </h2>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.26em] text-[#E7CEA0]">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            {/* Open Two-Column Couture Spread — ZERO Card Boxes */}
            <div
              data-voilier-reveal
              className="voilier-reveal voilier-delay-1 mt-12 grid items-stretch gap-10 border-y border-[#E7CEA0]/32 py-12 md:grid-cols-[1fr_1px_1fr] md:gap-12"
            >
              <div className="flex flex-col items-center justify-center px-2">
                <p className="voilier-script text-3xl text-[#E7CEA0]">Première</p>
                <h3 className="voilier-display mt-1 text-3xl font-medium uppercase tracking-[0.06em] text-[#F5EFE6] sm:text-4xl">
                  Akad Nikah
                </h3>
                <p className="mt-4 text-sm font-semibold tracking-[0.22em] text-[#E7CEA0]">
                  {d.akadTime}
                </p>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#F5EFE6]/85">
                  {d.akadVenue}
                </p>
              </div>

              <div aria-hidden="true" className="mx-auto h-px w-24 bg-[#E7CEA0]/35 md:h-auto md:w-px" />

              <div className="flex flex-col items-center justify-center px-2">
                <p className="voilier-script text-3xl text-[#E7CEA0]">Soirée</p>
                <h3 className="voilier-display mt-1 text-3xl font-medium uppercase tracking-[0.06em] text-[#F5EFE6] sm:text-4xl">
                  Resepsi Pernikahan
                </h3>
                <p className="mt-4 text-sm font-semibold tracking-[0.22em] text-[#E7CEA0]">
                  {d.resepsiTime}
                </p>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#F5EFE6]/85">
                  {d.resepsiVenue}
                </p>
              </div>
            </div>

            <div
              data-voilier-reveal
              className="voilier-reveal voilier-delay-2 mt-10 flex flex-wrap items-center justify-center gap-3.5"
            >
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 border border-[#E7CEA0]/80 bg-[#C69B53] px-7 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#171210] transition hover:bg-[#E7CEA0] focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
              >
                <MapPin size={14} />
                <span>Buka Peta Lokasi</span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={calendarHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E7CEA0]/50 px-6 py-3.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#E7CEA0] transition hover:border-[#E7CEA0] hover:bg-[#E7CEA0]/12 focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
              >
                <CalendarPlus size={14} />
                <span>Simpan Tanggal</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 6: TANDA KASIH (#voilier-gift) — Airy Silk Ledger Over
            Full-Bleed pressed-rose.webp Wash (NO standalone photo box!)
        =================================================================== */}
        <section
          id="voilier-gift"
          className="relative overflow-hidden bg-[#F5EFE6] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/pressed-rose.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-32"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#F5EFE6]/82"
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div data-voilier-reveal className="voilier-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#8D5B59]">
                TANDA KASIH
              </p>
              <h2 className="voilier-display mt-2 text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-[#171210]">
                Kirimkan Tanda Cinta
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#171210]/76 sm:text-sm">
                Doa restu dan kehadiran Anda merupakan anugerah terindah bagi kami. Apabila
                berkenan menyampaikan tanda kasih, dapat disalurkan melalui rekening berikut.
              </p>
            </div>

            <div
              data-voilier-reveal
              className="voilier-reveal voilier-delay-1 mt-12 divide-y divide-[#171210]/16 border-y border-[#171210]/16"
            >
              {bankAccounts.map((acc) => {
                const isCopied = copiedKey === acc.key;
                return (
                  <div
                    key={acc.key}
                    className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
                        {acc.bank}
                      </p>
                      <p className="voilier-display mt-1.5 text-3xl font-medium tracking-wider tabular-nums text-[#171210] sm:text-4xl">
                        {acc.account}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#171210]/74">
                        a.n. {acc.holder}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.account, acc.key)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-start border border-[#171210]/30 bg-[#F5EFE6]/85 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171210] transition hover:border-[#171210] hover:bg-[#171210] hover:text-[#E7CEA0] focus-visible:outline-2 focus-visible:outline-[#C69B53] sm:self-center"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{isCopied ? 'Tersalin' : 'Salin Rekening'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {qrisImage && (
              <div className="mt-8 flex flex-col items-center gap-4 border-b border-[#171210]/16 pb-8 text-center sm:flex-row sm:text-left">
                <img
                  src={qrisImage}
                  alt="QRIS Tanda Kasih"
                  className="h-28 w-28 border border-[#C69B53]/50 bg-white object-contain p-1.5"
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8D5B59]">
                    QRIS DIGITAL
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#171210]/76">
                    Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================================
            INTERLUDE — Stationary Viewport-Locked Parallax #2: satin-folds.webp
        =================================================================== */}
        <section
          aria-label="Jeda Puitis Sutra"
          className="voilier-window-fixed flex min-h-[42svh] flex-col items-center justify-center overflow-hidden bg-[#171210] px-6 py-16 text-center text-[#F5EFE6] sm:min-h-[48svh] lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/satin-folds.webp`}
            alt=""
            aria-hidden="true"
            className="voilier-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(23,18,16,0.62)_0%,rgba(23,18,16,0.84)_100%)]"
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <VoilierDiamondCrest className="mx-auto mb-4 h-6 w-6" stroke="#E7CEA0" accent="#C69B53" />
            <p className="voilier-display text-[clamp(1.55rem,3.8vw,2.5rem)] font-normal italic leading-snug text-[#F5EFE6]">
              “Seperti sehelai sutra yang dirajut dengan kesabaran, setiap doa Anda menyempurnakan
              awal perjalanan kami.”
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 7: RSVP & DOA (#voilier-rsvp) — Deep Espresso Atelier Sanctuary
        =================================================================== */}
        <section
          id="voilier-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#171210] px-5 py-24 text-[#F5EFE6] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-voilier-reveal className="voilier-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#E7CEA0]">
                BUKU DOA ATELIER
              </p>
              <div className="mt-2 flex flex-col justify-between gap-5 border-b border-[#E7CEA0]/28 pb-6 lg:flex-row lg:items-end">
                <h2 className="voilier-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-[#F5EFE6]">
                  Konfirmasi Kehadiran &amp; Doa
                </h2>

                {/* Single-Row Inline Horizontal Tally Ribbon */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-nowrap items-baseline gap-x-3 whitespace-nowrap text-xs text-[#F5EFE6]/84 sm:gap-x-5"
                >
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="voilier-display text-xl italic tabular-nums text-[#E7CEA0] sm:text-2xl">
                      {totals.hadir}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
                      Hadir
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#C69B53]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="voilier-display text-xl italic tabular-nums text-[#E7CEA0] sm:text-2xl">
                      {totals.ragu}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
                      Ragu
                    </span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#C69B53]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="voilier-display text-xl italic tabular-nums text-[#E7CEA0] sm:text-2xl">
                      {totals.tidak}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
                      Berhalangan
                    </span>
                  </span>
                </div>
              </div>

              {/* Mobile Quick Tab Switcher */}
              <div className="mt-6 flex gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('form')}
                  className={`flex-1 cursor-pointer border py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] transition ${
                    rsvpMobileTab === 'form'
                      ? 'border-[#E7CEA0] bg-[#E7CEA0] text-[#171210]'
                      : 'border-[#E7CEA0]/35 text-[#F5EFE6]/75'
                  }`}
                >
                  Tulis Konfirmasi
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('wishes')}
                  className={`flex-1 cursor-pointer border py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] transition ${
                    rsvpMobileTab === 'wishes'
                      ? 'border-[#E7CEA0] bg-[#E7CEA0] text-[#171210]'
                      : 'border-[#E7CEA0]/35 text-[#F5EFE6]/75'
                  }`}
                >
                  Ucapan ({entries.length})
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              <form
                onSubmit={handleSubmit}
                data-voilier-reveal
                className={`voilier-reveal space-y-7 ${
                  rsvpMobileTab === 'wishes' ? 'hidden lg:block' : 'block'
                }`}
                noValidate
              >
                <div>
                  <label
                    htmlFor="voilier-guest-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E7CEA0]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="voilier-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#E7CEA0]/38 bg-transparent pb-2.5 text-sm text-[#F5EFE6] placeholder:text-[#F5EFE6]/40 focus:border-[#E7CEA0] focus:outline-none"
                  />
                </div>

                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E7CEA0]">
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
                          className={`cursor-pointer border px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] transition focus-visible:outline-2 focus-visible:outline-[#E7CEA0] ${
                            active
                              ? 'border-[#E7CEA0] bg-[#C69B53] text-[#171210]'
                              : 'border-[#E7CEA0]/36 bg-transparent text-[#F5EFE6]/78 hover:border-[#E7CEA0]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E7CEA0]">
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
                          className={`cursor-pointer border px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#E7CEA0] ${
                            active
                              ? 'border-[#E7CEA0] bg-[#E7CEA0] text-[#171210]'
                              : 'border-[#E7CEA0]/32 bg-transparent text-[#F5EFE6]/78 hover:border-[#E7CEA0]'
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
                    htmlFor="voilier-wish"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E7CEA0]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="voilier-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={`Tuliskan doa terbaik untuk ${d.brideName} & ${d.groomName}...`}
                    className="mt-2 w-full resize-none border-b border-[#E7CEA0]/38 bg-transparent pb-2.5 text-sm leading-relaxed text-[#F5EFE6] placeholder:text-[#F5EFE6]/40 focus:border-[#E7CEA0] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#E7CEA0]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2.5 border border-[#E7CEA0]/80 bg-[#C69B53] px-7 py-3 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#171210] transition hover:bg-[#E7CEA0] focus-visible:outline-2 focus-visible:outline-[#E7CEA0]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              <div
                data-voilier-reveal
                className={`voilier-reveal voilier-delay-1 ${
                  rsvpMobileTab === 'form' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#E7CEA0]/28 pb-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E7CEA0]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="text-[11px] font-medium tabular-nums text-[#F5EFE6]/68">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#F5EFE6]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#F5EFE6]/60">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="voilier-display text-xl font-medium text-[#F5EFE6] sm:text-2xl">
                            {entry.name}
                          </h3>
                          <span className="shrink-0 text-[9.5px] uppercase tracking-[0.18em] text-[#E7CEA0]/80">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#F5EFE6]/80 sm:text-sm">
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
          FOOTER — Atelier Champagne Silk Colophon
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#120E0C] px-5 pb-40 pt-20 text-center text-[#F5EFE6] sm:px-10 lg:pb-20 lg:pr-24">
        <img
          src={`${ASSET_BASE}/champagne-silk.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(18,14,12,0.88)_0%,rgba(23,18,16,0.82)_50%,rgba(18,14,12,0.96)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E7CEA0]/52 bg-[#171210]/78 backdrop-blur-sm">
            <VoilierDiamondCrest className="h-6 w-6" stroke="#E7CEA0" accent="#C69B53" />
            <span className="voilier-display mt-1 text-sm italic tracking-[0.18em] text-[#F5EFE6]">
              {brideInitial} &amp; {groomInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#F5EFE6]/82 sm:text-sm">
            Merupakan kehormatan dan kebahagiaan mendalam bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir serta memberikan doa restu bagi perjalanan baru kami.
          </p>

          <p className="voilier-display mt-6 text-3xl font-medium uppercase tracking-[0.06em] text-[#F5EFE6] sm:text-4xl">
            {d.brideName}{' '}
            <span className="voilier-script font-normal normal-case tracking-normal text-[#E7CEA0]">
              &amp;
            </span>{' '}
            {d.groomName}
          </p>

          <div className="mt-10 border-t border-[#E7CEA0]/24 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E7CEA0]/88 transition hover:text-[#F5EFE6]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120E0C]/94 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center border border-[#E7CEA0]/50 bg-[#171210] text-[#F5EFE6] transition hover:bg-[#E7CEA0] hover:text-[#171210]"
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
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#E7CEA0]/50 bg-[#171210]/85 text-[#F5EFE6] transition hover:bg-[#E7CEA0] hover:text-[#171210]"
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
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#E7CEA0]/50 bg-[#171210]/85 text-[#F5EFE6] transition hover:bg-[#E7CEA0] hover:text-[#171210]"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <img
            src={galleryImages[lightboxIndex]}
            alt={`Potret Mempelai ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86svh] max-w-[90vw] border border-[#E7CEA0]/42 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
