import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  ArrowLeft,
  ArrowUpRight,
  BookMarked,
  CalendarClock,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flower2,
  MapPin,
  Maximize2,
  MessageSquareHeart,
  Quote,
  Send,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData, StoryChapterData } from '../../types/clientInvitation';
import { normalizeAudioUrl } from '../../utils/audioUrl';
import { safeCopyToClipboard } from '../../utils/clipboardUtils';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const ASSET_BASE = '/images/timeless-botanical';
const BREEZE_VIDEO = '/videos/timeless-botanical-breeze.mp4';

const DEMO_DATA = {
  brideName: 'Nadia',
  brideFullName: 'Nadia Puspita Salsabila, S.Ars.',
  brideParents: 'Putri Pertama dari Bpk. H. Darmawan Putra & Ibu Hj. Ratna Puspita',
  brideInstagram: '',
  groomName: 'Arkan',
  groomFullName: 'Arkananta Mahendra, M.B.A.',
  groomParents: 'Putra Kedua dari Bpk. Ir. Mahendra Kusuma & Ibu Dra. Sri Widyastuti',
  groomInstagram: '',
  eventDateFormatted: 'Minggu, 20 Juni 2027',
  countdownIsoDate: '2027-06-20T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Pendopo — Plataran Dharmawangsa',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'Plataran Dharmawangsa',
  city: 'Jakarta Selatan',
  mapsUrl: 'https://maps.google.com/?q=Plataran+Dharmawangsa+Jakarta',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'MANDIRI',
  accountNumber: '8901 2345 6789',
  accountHolder: 'Nadia Puspita Salsabila',
  secondaryBankName: 'BCA',
  secondaryAccountNumber: '8830 1928 34',
  secondaryAccountHolder: 'Arkananta Mahendra',
  songTitle: 'Herbarium Nocturne — Acoustic Strings',
};

const DEMO_STORY_CHAPTERS: Array<
  Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'> & { image?: string }
> = [
  {
    chapter: 'Specimen I',
    date: 'Maret 2022 · Jakarta Selatan',
    title: 'Perkenalan di Ruang Botani',
    story:
      'Sebuah sore yang tenang di taman baca dan studio arsitektur mempertemukan dua percakapan panjang tentang cahaya pagi, daun zaitun, dan rumah yang terasa damai.',
  },
  {
    chapter: 'Specimen II',
    date: 'September 2024 · Bandung',
    title: 'Bertumbuh dalam Kesabaran',
    story:
      'Musim silih berganti, jarak sempat menguji, namun kami belajar menjaga akar yang sama—saling mendengarkan, memahami, dan menyederhanakan harapan.',
  },
  {
    chapter: 'Specimen III',
    date: 'Juni 2027 · Jakarta Selatan',
    title: 'Menyemai Janji Suci',
    story:
      'Dengan memohon rahmat Tuhan Yang Maha Esa serta restu kedua orang tua, kami melangkah menuju ikatan pernikahan di bawah rindangnya doa keluarga dan sahabat.',
  },
];

// Strictly actual couple prewedding/wedding photos — NEVER decorative template assets
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_GALLERY_LABELS = [
  'FIG. 01 · CAHAYA PAGI',
  'FIG. 02 · IKATAN CINCIN',
  'FIG. 03 · RANGKAIAN BUNGA',
  'FIG. 04 · DANSA SENJA',
];

const DEMO_WISHES = [
  {
    name: 'Keluarga Besar Putra',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga rumah tangga Nadia & Arkan senantiasa teduh, diberkahi kesehatan, dan tumbuh subur dalam kebahagiaan.',
    time: 'Baru saja',
  },
  {
    name: 'Alya & Bima Pratama',
    message:
      'Selamat berbahagia! Dari percakapan sederhana hingga hari istimewa ini, semoga langkah kalian selalu seiring dalam kasih dan saling menguatkan.',
    time: '2 jam lalu',
  },
  {
    name: 'Rekan Studio Dharmawangsa',
    message:
      'Doa terbaik untuk Nadia & Arkan. Semoga ikatan suci ini menjadi awal kisah baru yang hangat dan penuh keberkahan hingga akhir waktu.',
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
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Jakarta Selatan')}`;
};

const buildGoogleCalendarHref = (params: {
  title: string;
  isoDate: string;
  location: string;
  details: string;
}): string => {
  const cleanDate = (params.isoDate || '2027-06-20T08:00:00').slice(0, 10).replace(/-/g, '');
  const validDate = /^\d{8}$/.test(cleanDate) ? cleanDate : '20270620';
  const start = `${validDate}T080000`;
  const end = `${validDate}T140000`;
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', params.title);
  url.searchParams.set('dates', `${start}/${end}`);
  url.searchParams.set('location', params.location);
  url.searchParams.set('details', params.details);
  url.searchParams.set('ctz', 'Asia/Jakarta');
  return url.toString();
};

const formatLedgerDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} · ${parts[1]} · ${parts[0]}`;
  }
  return fallback.toLocaleUpperCase('id-ID');
};

const OliveBranchCrest: React.FC<{ className?: string; stroke?: string; accent?: string }> = ({
  className = 'h-7 w-14',
  stroke = '#4F6248',
  accent = '#A6684C',
}) => (
  <svg viewBox="0 0 64 28" fill="none" className={className} aria-hidden="true">
    <path d="M4 14C18 14 46 14 60 14" stroke={stroke} strokeWidth="1.15" strokeLinecap="round" />
    <path
      d="M22 14C18 8.5 13 6 9.5 6.5C10 10.5 15 13.5 22 14Z"
      stroke={stroke}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M32 14C28.5 8 24 5.5 20.5 6C21 10 25.5 13 32 14Z"
      stroke={stroke}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M42 14C46 19.5 51 22 54.5 21.5C54 17.5 49 14.5 42 14Z"
      stroke={stroke}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M32 14C35.5 20 40 22.5 43.5 22C43 18 38.5 15 32 14Z"
      stroke={stroke}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="14" r="2.2" fill={accent} />
  </svg>
);

const PressedSpecimenMonogram: React.FC<{ initial: string; specimenCode: string }> = ({
  initial,
  specimenCode,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#F8F4EC_0%,#ECE5D6_64%,#DFD6C3_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 rounded-[20px] border border-[#4F6248]/28"
    />
    <span
      aria-hidden="true"
      className="tb-mono pointer-events-none absolute right-6 top-6 text-[9px] tracking-[0.22em] text-[#4F6248]/70"
    >
      {specimenCode}
    </span>
    <OliveBranchCrest className="mb-3 h-7 w-16 opacity-90" stroke="#4F6248" accent="#A6684C" />
    <span className="tb-display text-7xl font-light italic leading-none text-[#1F2A21] sm:text-8xl">
      {initial}
    </span>
    <span className="tb-mono mt-5 text-[9px] uppercase tracking-[0.26em] text-[#A6684C]">
      HERBARIUM · OLEA
    </span>
  </div>
);

export const TimelessBotanicalTemplate: React.FC<Props> = ({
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
  const audioUrl = useMemo(
    () =>
      normalizeAudioUrl(
        customData?.audioUrl ||
          customData?.customMusicTrack?.audioUrl ||
          customData?.mediaSlots?.customMusicTrack?.audioUrl ||
          ''
      ),
    [
      customData?.audioUrl,
      customData?.customMusicTrack?.audioUrl,
      customData?.mediaSlots?.customMusicTrack?.audioUrl,
    ]
  );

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
      { target: '#botanical-home', label: 'Beranda', icon: <Sprout size={16} strokeWidth={1.75} /> },
      { target: '#botanical-ayat', label: 'Ayat', icon: <Quote size={16} strokeWidth={1.75} /> },
      { target: '#botanical-couple', label: 'Mempelai', icon: <Users size={16} strokeWidth={1.75} /> },
    ];
    if (showStory) {
      items.push({ target: '#botanical-story', label: 'Kisah', icon: <BookMarked size={16} strokeWidth={1.75} /> });
    }
    if (showGallery) {
      items.push({ target: '#botanical-gallery', label: 'Galeri', icon: <Aperture size={16} strokeWidth={1.75} /> });
    }
    items.push(
      { target: '#botanical-event', label: 'Acara', icon: <CalendarClock size={16} strokeWidth={1.75} /> },
      { target: '#botanical-gift', label: 'Tanda Kasih', icon: <Flower2 size={16} strokeWidth={1.75} /> },
      { target: '#botanical-rsvp', label: 'Buku Tamu', icon: <MessageSquareHeart size={16} strokeWidth={1.75} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [openStoryIdx, setOpenStoryIdx] = useState(0);
  const [activeGiftTab, setActiveGiftTab] = useState(0);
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
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Timeless Botanical`;
  }, [d.brideName, d.groomName]);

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
    if (!audioRef.current) return;
    if (audioUrl) {
      audioRef.current.src = audioUrl;
    } else {
      audioRef.current.removeAttribute('src');
    }
  }, [audioUrl]);

  useEffect(() => {
    if (lightboxIndex === null || galleryImages.length === 0) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % galleryImages.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, galleryImages.length]);

  useEffect(() => {
    if (!opened) return undefined;
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-tb-reveal]'));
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
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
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
      { rootMargin: '-38% 0px -46% 0px', threshold: 0.01 }
    );
    sections.forEach((item) => chapterObserver.observe(item.node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters, opened]);

  const rsvpCounts = useMemo(() => {
    const base = isDemo ? { hadir: 28, ragu: 3, tidak: 1 } : { hadir: 0, ragu: 0, tidak: 0 };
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

  const safeGiftIdx = Math.min(activeGiftTab, Math.max(0, bankAccounts.length - 1));
  const activeAccount = bankAccounts[safeGiftIdx] || bankAccounts[0];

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

  const handleCopyAccount = useCallback(async (account: string, key: string) => {
    const clean = account.replace(/\s+/g, '');
    const ok = await safeCopyToClipboard(clean);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2200);
    } else {
      setNotice('Nomor rekening belum dapat disalin otomatis pada perangkat ini.');
    }
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = formName.trim();
    const cleanWish = wish.trim();

    if (!cleanName || !cleanWish) {
      setNotice('Mohon lengkapi nama dan doa restu terlebih dahulu.');
      return;
    }

    const countKey =
      attendance === 'Ragu' ? 'ragu' : attendance === 'Berhalangan' ? 'tidak' : 'hadir';

    if (isDemo) {
      setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
      setLocalRsvpCounts((prev) => ({ ...prev, [countKey]: prev[countKey] + 1 }));
      setWish('');
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Buku Tamu Herbarium.');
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
    setNotice('Terima kasih, konfirmasi kehadiran serta doa restu Anda telah tersimpan.');
  };

  const mapHref = buildMapsHref(d.mapsUrl, d.resepsiVenue || d.akadVenue, d.city);
  const calendarHref = useMemo(
    () =>
      buildGoogleCalendarHref({
        title: `Pernikahan ${d.brideName} & ${d.groomName}`,
        isoDate: d.countdownIsoDate,
        location: `${d.resepsiVenue || d.akadVenue}, ${d.city}`,
        details: `Akad Nikah: ${d.akadTime} (${d.akadVenue}) · Resepsi: ${d.resepsiTime} (${d.resepsiVenue})`,
      }),
    [
      d.brideName,
      d.groomName,
      d.countdownIsoDate,
      d.akadTime,
      d.akadVenue,
      d.resepsiTime,
      d.resepsiVenue,
      d.city,
    ]
  );
  const hasTopBar = Boolean(onBackToLanding || onOrderViaWhatsApp);

  return (
    <div className="tb-app min-h-screen overflow-x-clip bg-[#F2ECE1] text-[#1F2A21]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .tb-app {
          --tb-linen: #F2ECE1;
          --tb-oat: #E7DFCE;
          --tb-moss: #1F2A21;
          --tb-moss-deep: #141C16;
          --tb-olive: #4F6248;
          --tb-clay: #A6684C;
          --tb-ochre: #C49E5E;
          --tb-ochre-soft: #E2C894;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .tb-display {
          font-family: 'Fraunces', Georgia, 'Times New Roman', serif;
          font-variation-settings: 'SOFT' 60, 'WONK' 1;
        }

        .tb-mono {
          font-family: 'Courier Prime', ui-monospace, SFMono-Regular, monospace;
        }

        /* Cover Gate (00) — Greenhouse Botanical Envelope */
        #tb-cover-gate {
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

        #tb-cover-gate.is-lifting {
          transform: translateY(-104%);
          opacity: 0.94;
          pointer-events: none;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .tb-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .tb-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Scroll Reveals */
        .tb-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 760ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 760ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tb-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .tb-delay-1 { transition-delay: 100ms; }
        .tb-delay-2 { transition-delay: 200ms; }

        /* Pure Grooved Moss-Ochre Vinyl Disc INSIDE Stationary <button> */
        @keyframes tbVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .tb-vinyl-disc {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background:
            radial-gradient(
              circle at 50% 50%,
              #141C16 0 8.5%,
              #F2ECE1 9% 11.5%,
              #A6684C 12% 27.5%,
              #E2C894 28% 30.8%,
              transparent 31.3%
            ),
            conic-gradient(
              from 30deg,
              rgba(226, 200, 148, 0.28) 0deg,
              rgba(20, 28, 22, 0.08) 72deg,
              rgba(196, 158, 94, 0.24) 180deg,
              rgba(20, 28, 22, 0.08) 252deg,
              rgba(226, 200, 148, 0.28) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #1F2A21 0px,
              #1F2A21 1.4px,
              #141C16 1.9px,
              #2E3E30 2.6px
            );
          box-shadow:
            0 12px 30px rgba(20, 28, 22, 0.42),
            inset 0 0 0 1px rgba(226, 200, 148, 0.56);
          animation: tbVinylSpin 11s linear infinite;
          animation-play-state: paused;
        }

        .tb-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .tb-app *,
          .tb-app *::before,
          .tb-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .tb-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          COVER GATE (00) — Botanical Glasshouse & Herbarium Field Label
      ===================================================================== */}
      {!opened && (
        <div
          id="tb-cover-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul Undangan Timeless Botanical"
          className={lifting ? 'is-lifting' : ''}
        >
          <img
            src={`${ASSET_BASE}/conservatory-pathway.webp`}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,28,22,0.72)_0%,rgba(31,42,33,0.48)_45%,rgba(20,28,22,0.86)_100%)]"
          />
          {/* Minimal Herbarium Registration Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-[24px] border border-[#E2C894]/38 sm:inset-7"
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col justify-between px-7 py-9 text-[#F8F4EC] sm:px-14 sm:py-13">
            {/* Top Specimen Index */}
            <div className="tb-mono flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-[#E2C894]">
              <span>TIMELESS BOTANICAL</span>
              <span>{ledgerDate}</span>
            </div>

            {/* Center Organic Fraunces Title */}
            <div className="my-auto flex flex-col items-center py-6 text-center">
              <OliveBranchCrest className="h-7 w-16" stroke="#E2C894" accent="#A6684C" />
              <p className="tb-mono mt-4 text-[10px] uppercase tracking-[0.34em] text-[#F8F4EC]/78">
                HERBARIUM MONOGRAPH · WEDDING
              </p>

              <h1 className="tb-display mt-3 text-[clamp(3.3rem,10.5vw,6.8rem)] font-light leading-[0.94] tracking-[-0.02em] text-[#F8F4EC]">
                {d.brideName}
                <span className="mx-3 font-normal italic text-[#E2C894]">&amp;</span>
                {d.groomName}
              </h1>

              <p className="mt-5 text-xs font-medium uppercase tracking-[0.26em] text-[#E2C894] sm:text-sm">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>

            {/* Bottom Frosted Moss Plinth Bar */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E2C894]/34 bg-[#141C16]/72 px-6 py-4 backdrop-blur-md sm:flex-row">
              {!guestParams.hideGuest ? (
                <div className="text-center sm:text-left">
                  <p className="tb-mono text-[9px] uppercase tracking-[0.28em] text-[#E2C894]/88">
                    KEPADA YTH.
                  </p>
                  <p className="tb-display mt-0.5 text-2xl font-normal italic text-[#F8F4EC]">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E2C894]/80 bg-[#C49E5E] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#141C16] shadow-[0_12px_30px_rgba(20,28,22,0.4)] transition hover:bg-[#E2C894] focus-visible:outline-2 focus-visible:outline-[#E2C894]"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#4F6248]/36 bg-[#F2ECE1]/92 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1F2A21] shadow-[0_8px_22px_rgba(20,28,22,0.14)] backdrop-blur-md transition hover:border-[#1F2A21] hover:bg-[#1F2A21] hover:text-[#F8F4EC] focus-visible:outline-2 focus-visible:outline-[#4F6248]"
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
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E2C894]/58 bg-[#1F2A21]/94 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F8F4EC] shadow-[0_8px_24px_rgba(20,28,22,0.28)] backdrop-blur-md transition hover:bg-[#C49E5E] hover:text-[#141C16] focus-visible:outline-2 focus-visible:outline-[#E2C894]"
              >
                <span>PESAN TEMPLATE · Rp69.000</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          PURE GROOVED MOSS-OCHRE VINYL DISC (Stationary <button> + Spinning <span>)
      ===================================================================== */}
      {opened && (
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? `Jeda musik latar ${d.songTitle}` : `Putar musik latar ${d.songTitle}`}
          aria-pressed={playing}
          title={d.songTitle}
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4F6248] lg:bottom-7 lg:right-5 lg:h-13 lg:w-13"
        >
          <span
            aria-hidden="true"
            className={`tb-vinyl-disc ${playing ? 'is-spinning' : ''}`}
          />
        </button>
      )}

      {/* =====================================================================
          DESKTOP FLOATING RIGHT-SIDE BOTANICAL FIELD-NOTE RAIL
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-2xl border border-[#4F6248]/28 bg-[#F2ECE1]/92 px-2 py-2.5 shadow-[0_14px_34px_rgba(20,28,22,0.16)] backdrop-blur-md lg:flex"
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
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#4F6248] ${
                  active
                    ? 'bg-[#4F6248] text-[#F8F4EC] shadow-sm'
                    : 'text-[#1F2A21]/64 hover:bg-[#4F6248]/12 hover:text-[#1F2A21]'
                }`}
              >
                {ch.icon}
                <span
                  aria-hidden="true"
                  className="tb-mono pointer-events-none absolute right-12 whitespace-nowrap rounded-lg border border-[#4F6248]/30 bg-[#1F2A21]/95 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-[#E2C894] opacity-0 shadow-md transition-all duration-200 translate-x-1 group-hover:translate-x-0 group-hover:opacity-100"
                >
                  {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          MOBILE FLOATING BOTTOM BOTANICAL LINEN RIBBON DOCK
          (Distinct tactile olive-tint + terracotta active bar; fits 8 icons cleanly at 375px!)
      ===================================================================== */}
      {opened && (
        <nav
          aria-label="Navigasi Bagian Undangan"
          className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-0.5 rounded-2xl border border-[#4F6248]/30 bg-[#F2ECE1]/95 px-2 py-1.5 shadow-[0_14px_38px_rgba(20,28,22,0.22)] backdrop-blur-md lg:hidden"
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
                className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#4F6248] ${
                  active
                    ? '-translate-y-0.5 bg-[#4F6248]/16 text-[#1F2A21]'
                    : 'text-[#1F2A21]/60 hover:text-[#4F6248]'
                }`}
              >
                {ch.icon}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 h-[2.5px] w-4 rounded-full bg-[#A6684C]"
                  />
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
            SECTION 1: HERO (#botanical-home) — Warm Sunlit Glasshouse & Herbarium Plate
            Rich, visible glasshouse backdrop (NOT washed white!); mobile has zero boxed photo!
        =================================================================== */}
        <section
          id="botanical-home"
          className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#E7DFCE] px-5 pb-32 sm:px-10 lg:px-16 lg:pb-14 lg:pr-24 ${
            hasTopBar ? 'pt-20 sm:pt-22' : 'pt-10 sm:pt-12'
          }`}
        >
          {/* Full-Bleed Sunlit Olive Glasshouse Backdrop — Rich & Visible */}
          <img
            src={`${ASSET_BASE}/olive-conservatory.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-88"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(242,236,225,0.74)_0%,rgba(231,223,206,0.40)_48%,rgba(242,236,225,0.82)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(248,244,236,0.46)_0%,rgba(31,42,33,0.14)_100%)]"
          />

          {/* Top Herbarium Catalogue Header */}
          <header className="tb-mono relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 border-b border-[#1F2A21]/18 pb-3 text-[9px] uppercase tracking-[0.18em] text-[#1F2A21]/85 sm:text-[10px] sm:tracking-[0.26em]">
            <span className="truncate pr-2">
              TIMELESS BOTANICAL · {d.city.toLocaleUpperCase('id-ID')}
            </span>
            <span className="shrink-0 text-[#A6684C]">{ledgerDate}</span>
          </header>

          {/* Center Asymmetric Herbarium Field-Sheet Composition */}
          <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl items-center gap-8 py-6 lg:grid-cols-[0.76fr_1.24fr] lg:gap-14">
            {/* Desktop-Only Botanical Specimen Plate on LEFT (hidden on mobile!) */}
            <figure className="relative mx-auto hidden w-full max-w-[310px] lg:block">
              <div className="overflow-hidden rounded-[22px] border border-[#4F6248]/34 bg-[#F2ECE1]/92 p-2.5 shadow-[0_24px_54px_rgba(20,28,22,0.18)] backdrop-blur-xs">
                <div className="aspect-[3/4] w-full overflow-hidden rounded-[16px]">
                  <img
                    src={customHeroImage || `${ASSET_BASE}/olive-study.webp`}
                    alt={
                      customHeroImage
                        ? `${d.brideName} & ${d.groomName}`
                        : 'Ilustrasi Herbarium Zaitun & Kamomil'
                    }
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <figcaption className="tb-mono mt-2.5 flex items-center justify-between px-1 text-[9px] uppercase tracking-[0.2em] text-[#4F6248]">
                  <span>FIG. 01 · OLEA</span>
                  <span className="text-[#A6684C]">NO. 2027</span>
                </figcaption>
              </div>
            </figure>

            {/* Right (Desktop) / Centered (Mobile) Organic Fraunces Editorial Title */}
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <p className="tb-mono inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.3em] text-[#A6684C]">
                <span className="h-px w-6 bg-[#4F6248]" aria-hidden="true" />
                <span>UNDANGAN PERNIKAHAN</span>
                <span className="h-px w-6 bg-[#4F6248] lg:hidden" aria-hidden="true" />
              </p>

              <h2 className="tb-display mt-3 text-[clamp(3.4rem,11vw,6.8rem)] font-light leading-[0.92] tracking-[-0.02em] text-[#1F2A21]">
                {d.brideName}
                <span className="mx-3 font-normal italic text-[#A6684C]">&amp;</span>
                {d.groomName}
              </h2>

              <div className="mt-6 flex flex-col items-center justify-center gap-y-1 border-y border-[#4F6248]/34 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1F2A21]/88 sm:flex-row sm:gap-x-3.5 lg:justify-start">
                <span>{d.eventDateFormatted}</span>
                <span className="hidden h-1 w-1 rounded-full bg-[#A6684C] sm:inline-block" aria-hidden="true" />
                <span>{d.city}</span>
              </div>

              {/* Optional client-uploaded couple photo on mobile ONLY when customHeroImage is provided */}
              {customHeroImage && (
                <div className="mt-6 w-44 overflow-hidden rounded-[22px] border border-[#4F6248]/38 bg-[#F2ECE1] p-1.5 shadow-[0_14px_34px_rgba(20,28,22,0.14)] lg:hidden">
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-[16px]">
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

          {/* Bottom Unboxed Single-Row Herbarium Countdown */}
          <div className="relative z-10 mx-auto w-full max-w-6xl border-t border-[#1F2A21]/18 pt-4">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="tb-mono text-[9.5px] uppercase tracking-[0.28em] text-[#4F6248]">
                MENUJU HARI BAHAGIA
              </p>

              <div
                aria-label="Hitung mundur menuju hari pernikahan"
                className="flex flex-nowrap items-baseline justify-center gap-3.5 sm:gap-6"
              >
                {[
                  { value: countdown.days, label: 'Hari' },
                  { value: countdown.hours, label: 'Jam' },
                  { value: countdown.mins, label: 'Menit' },
                  { value: countdown.secs, label: 'Detik' },
                ].map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="tb-mono text-sm text-[#A6684C]/80"
                      >
                        ·
                      </span>
                    )}
                    <div className="flex flex-col items-center">
                      <span className="tb-display text-[1.8rem] font-normal leading-none tabular-nums text-[#1F2A21] sm:text-4xl">
                        {unit.value}
                      </span>
                      <span className="tb-mono mt-1 text-[8.5px] uppercase tracking-[0.2em] text-[#1F2A21]/70">
                        {unit.label}
                      </span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 2: AYAT (#botanical-ayat) — Frosted Greenhouse Glass Pane
            Over Golden-Hour Olive & Chamomile Video (Soft Glass Blur, Zero Whitewash!)
        =================================================================== */}
        <section
          id="botanical-ayat"
          className="relative flex min-h-[76svh] flex-col items-center justify-center overflow-hidden bg-[#141C16] px-5 py-24 text-center text-[#F8F4EC] sm:px-10 lg:px-16 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={BREEZE_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover"
          />
          {/* Full-bleed frosted botanical greenhouse glass pane */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(20,28,22,0.48)_0%,rgba(31,42,33,0.34)_52%,rgba(166,104,76,0.22)_100%)] backdrop-blur-[5.5px] backdrop-saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(248,244,236,0.16)_0%,transparent_55%,rgba(20,28,22,0.44)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-[22px] border border-[#F8F4EC]/20 sm:inset-7"
          />

          <div
            data-tb-reveal
            className="tb-reveal relative z-10 mx-auto max-w-3xl bg-transparent"
          >
            <OliveBranchCrest className="mx-auto h-7 w-16" stroke="#E2C894" accent="#A6684C" />
            <blockquote className="tb-display mt-7 bg-transparent text-[clamp(1.65rem,4vw,2.75rem)] font-light italic leading-[1.35] text-[#F8F4EC] [text-shadow:0_2px_18px_rgba(20,28,22,0.52)]">
              “{d.quoteText}”
            </blockquote>
            <p className="tb-mono mt-7 text-[10.5px] uppercase tracking-[0.3em] text-[#E2C894]">
              — {d.quoteSource} —
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 3: MEMPELAI (#botanical-couple) — Pure Botanical Monograph Duet
            (NO forced decorative photo jammed between Bride & Groom!)
        =================================================================== */}
        <section
          id="botanical-couple"
          className="relative border-t border-[#4F6248]/22 bg-[#F2ECE1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto max-w-5xl">
            <div
              data-tb-reveal
              className="tb-reveal flex flex-col justify-between gap-3 border-b border-[#1F2A21]/14 pb-6 sm:flex-row sm:items-end"
            >
              <div>
                <p className="tb-mono text-[10px] uppercase tracking-[0.3em] text-[#A6684C]">
                  MONOGRAPH · MEMPELAI
                </p>
                <h2 className="tb-display mt-2 text-[clamp(2.4rem,5vw,3.9rem)] font-light leading-none text-[#1F2A21]">
                  Pasangan Berbahagia
                </h2>
              </div>
              <OliveBranchCrest className="h-6 w-14" stroke="#4F6248" accent="#A6684C" />
            </div>

            {/* Clean Two-Column Botanical Monograph — Zero Forced Image in Between */}
            <div className="mt-14 grid gap-12 md:grid-cols-2 md:gap-12 lg:gap-16">
              {/* Bride */}
              <article data-tb-reveal className="tb-reveal flex flex-col">
                <div className="relative aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-[26px] border border-[#4F6248]/28 bg-[#E7DFCE] p-2 shadow-[0_18px_42px_rgba(20,28,22,0.08)]">
                  <div className="h-full w-full overflow-hidden rounded-[20px]">
                    {bridePortrait ? (
                      <img
                        src={bridePortrait}
                        alt={d.brideFullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <PressedSpecimenMonogram initial={brideInitial} specimenCode="SPEC. 01" />
                    )}
                  </div>
                </div>

                <div className="mt-7 border-l-2 border-[#4F6248]/45 pl-5">
                  <p className="tb-mono text-[10px] uppercase tracking-[0.26em] text-[#A6684C]">
                    MEMPELAI WANITA
                  </p>
                  <h3 className="tb-display mt-1.5 text-4xl font-normal text-[#1F2A21] sm:text-5xl">
                    {d.brideName}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-[#1F2A21]/88">{d.brideFullName}</p>
                  <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[#1F2A21]/74 sm:text-sm">
                    {d.brideParents}
                  </p>
                  {d.brideInstagram && (
                    <a
                      href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tb-mono mt-3 inline-flex items-center gap-1 text-[11px] text-[#4F6248] transition hover:text-[#A6684C]"
                    >
                      <span>@{d.brideInstagram.replace(/^@/, '')}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
              </article>

              {/* Groom */}
              <article data-tb-reveal className="tb-reveal tb-delay-1 flex flex-col md:mt-16">
                <div className="relative aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-[26px] border border-[#4F6248]/28 bg-[#E7DFCE] p-2 shadow-[0_18px_42px_rgba(20,28,22,0.08)]">
                  <div className="h-full w-full overflow-hidden rounded-[20px]">
                    {groomPortrait ? (
                      <img
                        src={groomPortrait}
                        alt={d.groomFullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <PressedSpecimenMonogram initial={groomInitial} specimenCode="SPEC. 02" />
                    )}
                  </div>
                </div>

                <div className="mt-7 border-l-2 border-[#A6684C]/55 pl-5">
                  <p className="tb-mono text-[10px] uppercase tracking-[0.26em] text-[#A6684C]">
                    MEMPELAI PRIA
                  </p>
                  <h3 className="tb-display mt-1.5 text-4xl font-normal text-[#1F2A21] sm:text-5xl">
                    {d.groomName}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-[#1F2A21]/88">{d.groomFullName}</p>
                  <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-[#1F2A21]/74 sm:text-sm">
                    {d.groomParents}
                  </p>
                  {d.groomInstagram && (
                    <a
                      href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tb-mono mt-3 inline-flex items-center gap-1 text-[11px] text-[#4F6248] transition hover:text-[#A6684C]"
                    >
                      <span>@{d.groomInstagram.replace(/^@/, '')}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 4A: KISAH KAMI (#botanical-story) — Interactive Herbarium
            Field-Journal Accordion + Pressed Chamomile Specimen Sheet
        =================================================================== */}
        {showStory && (
          <section
            id="botanical-story"
            className="relative border-t border-[#4F6248]/22 bg-[#E7DFCE]/78 px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div data-tb-reveal className="tb-reveal">
                <p className="tb-mono text-[10px] uppercase tracking-[0.3em] text-[#A6684C]">
                  FIELD JOURNAL · KISAH KAMI
                </p>
                <h2 className="tb-display mt-2 text-[clamp(2.4rem,5vw,3.9rem)] font-light leading-none text-[#1F2A21]">
                  Tiga Musim Bertumbuh
                </h2>
              </div>

              <div className="mt-12 grid items-start gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
                {/* Left Pressed Botanical Specimen Sheet (Desktop) */}
                <div className="hidden lg:block">
                  <div className="overflow-hidden rounded-[22px] border border-[#4F6248]/28 bg-[#F2ECE1] p-2.5 shadow-[0_18px_44px_rgba(20,28,22,0.1)]">
                    <div className="aspect-[4/5] w-full overflow-hidden rounded-[16px]">
                      <img
                        src={`${ASSET_BASE}/chamomile-eucalyptus.webp`}
                        alt="Lembar Herbarium Kamomil & Eukaliptus"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="tb-mono mt-2.5 flex items-center justify-between px-1 text-[9.5px] uppercase tracking-[0.2em] text-[#4F6248]">
                      <span>SPECIMEN 0{openStoryIdx + 1}</span>
                      <span className="text-[#A6684C]">
                        {storyChapters[openStoryIdx]?.date || '2022 – 2027'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Interactive Expandable Herbarium Accordion */}
                <div className="divide-y divide-[#1F2A21]/16 border-y border-[#1F2A21]/16">
                  {storyChapters.map((item, idx) => {
                    const isOpen = openStoryIdx === idx;
                    return (
                      <div key={`${item.chapter || 'specimen'}-${idx}`} className="py-5">
                        <button
                          type="button"
                          onClick={() => setOpenStoryIdx(idx)}
                          aria-expanded={isOpen}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-[#4F6248]"
                        >
                          <div>
                            <div className="tb-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.22em] text-[#A6684C]">
                              <span>{item.chapter || `Specimen 0${idx + 1}`}</span>
                              {item.date && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#4F6248]">{item.date}</span>
                                </>
                              )}
                            </div>
                            <h3 className="tb-display mt-1.5 text-2xl font-normal text-[#1F2A21] sm:text-3xl">
                              {item.title}
                            </h3>
                          </div>
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                              isOpen
                                ? 'rotate-180 border-[#4F6248] bg-[#4F6248] text-[#F8F4EC]'
                                : 'border-[#1F2A21]/22 text-[#1F2A21]/70'
                            }`}
                          >
                            <ChevronDown size={16} />
                          </span>
                        </button>

                        {isOpen && (
                          <p className="mt-4 pr-6 text-sm leading-relaxed text-[#1F2A21]/80 sm:text-base">
                            {item.story}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 4B: GALERI MEMPELAI (#botanical-gallery) — Asymmetric
            Editorial Contact-Sheet Collage (Strictly Couple Photos Only!)
        =================================================================== */}
        {showGallery && (
          <section
            id="botanical-gallery"
            className="relative border-t border-[#4F6248]/22 bg-[#F2ECE1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-tb-reveal
                className="tb-reveal flex flex-col justify-between gap-3 border-b border-[#1F2A21]/14 pb-6 sm:flex-row sm:items-end"
              >
                <div>
                  <p className="tb-mono text-[10px] uppercase tracking-[0.3em] text-[#A6684C]">
                    CONTACT SHEET · GALERI MEMPELAI
                  </p>
                  <h2 className="tb-display mt-2 text-[clamp(2.4rem,5vw,3.9rem)] font-light leading-none text-[#1F2A21]">
                    Potret Kenangan
                  </h2>
                </div>
                <p className="tb-mono text-[10px] uppercase tracking-[0.22em] text-[#4F6248]">
                  KLIK POTRET UNTUK MEMPERBESAR
                </p>
              </div>

              {/* Asymmetric 12-Column Magazine Collage with Matched Row Heights */}
              <div className="mt-10 grid grid-cols-12 gap-4 sm:gap-6">
                {galleryImages.map((src, idx) => {
                  const isWide = idx === 0 || idx === 3;
                  const spanClass = isWide
                    ? 'col-span-12 sm:col-span-7'
                    : 'col-span-6 sm:col-span-5';
                  const heightClass = isWide
                    ? 'aspect-[16/11] sm:aspect-auto sm:h-[360px] lg:h-[400px]'
                    : 'aspect-[4/5] sm:aspect-auto sm:h-[360px] lg:h-[400px]';

                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Perbesar potret galeri ${idx + 1}`}
                      data-tb-reveal
                      className={`tb-reveal group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[#4F6248]/26 bg-[#E7DFCE] p-2 text-left transition hover:border-[#4F6248] focus-visible:outline-2 focus-visible:outline-[#4F6248] ${spanClass}`}
                    >
                      <div className={`relative w-full overflow-hidden rounded-[16px] ${heightClass}`}>
                        <img
                          src={src}
                          alt={`Potret ${d.brideName} dan ${d.groomName} ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                        />
                        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#141C16]/72 text-[#F8F4EC] opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                          <Maximize2 size={13} />
                        </span>
                      </div>
                      <span className="tb-mono mt-2 block px-1 text-[9px] uppercase tracking-[0.2em] text-[#4F6248]">
                        {isDemo ? DEMO_GALLERY_LABELS[idx] || `FIG. 0${idx + 1}` : `FIG. 0${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            SECTION 5: ACARA (#botanical-event) — "Agenda Rumah Kaca"
            Stationary Parallax #1 over conservatory-pathway.webp (ZERO Card Boxes!)
            Distinct Horizontal Architectural Schedule Bands
        =================================================================== */}
        <section
          id="botanical-event"
          className="tb-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#141C16] px-5 py-24 text-[#F8F4EC] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/conservatory-pathway.webp`}
            alt=""
            aria-hidden="true"
            className="tb-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(20,28,22,0.74)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            <div data-tb-reveal className="tb-reveal">
              <p className="tb-mono text-[10px] uppercase tracking-[0.32em] text-[#E2C894]">
                AGENDA RUMAH KACA
              </p>
              <div className="mt-2 flex flex-col justify-between gap-3 border-b border-[#E2C894]/34 pb-6 sm:flex-row sm:items-end">
                <h2 className="tb-display text-[clamp(2.5rem,5.4vw,4.2rem)] font-light leading-none text-[#F8F4EC]">
                  Rangkaian Acara
                </h2>
                <p className="tb-mono text-xs uppercase tracking-[0.22em] text-[#E2C894]">
                  {d.eventDateFormatted} · {d.city}
                </p>
              </div>
            </div>

            {/* Open Horizontal Architectural Schedule Bands — ZERO Card Boxes */}
            <div
              data-tb-reveal
              className="tb-reveal tb-delay-1 divide-y divide-[#E2C894]/28 border-b border-[#E2C894]/34"
            >
              {/* Band 1: Akad Nikah */}
              <div className="grid items-baseline gap-4 py-9 md:grid-cols-[200px_1fr_auto] md:gap-8">
                <p className="tb-mono text-sm font-bold tracking-[0.16em] text-[#E2C894]">
                  {d.akadTime}
                </p>
                <div>
                  <h3 className="tb-display text-3xl font-normal italic text-[#F8F4EC] sm:text-4xl">
                    Akad Nikah
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#F8F4EC]/84">{d.akadVenue}</p>
                </div>
                <span className="tb-mono text-[10px] uppercase tracking-[0.24em] text-[#E2C894]/78">
                  SESI PAGI
                </span>
              </div>

              {/* Band 2: Resepsi Pernikahan */}
              <div className="grid items-baseline gap-4 py-9 md:grid-cols-[200px_1fr_auto] md:gap-8">
                <p className="tb-mono text-sm font-bold tracking-[0.16em] text-[#E2C894]">
                  {d.resepsiTime}
                </p>
                <div>
                  <h3 className="tb-display text-3xl font-normal italic text-[#F8F4EC] sm:text-4xl">
                    Resepsi Pernikahan
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#F8F4EC]/84">{d.resepsiVenue}</p>
                </div>
                <span className="tb-mono text-[10px] uppercase tracking-[0.24em] text-[#E2C894]/78">
                  SESI SIANG
                </span>
              </div>
            </div>

            <div
              data-tb-reveal
              className="tb-reveal tb-delay-2 mt-10 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#E2C894]/78 bg-[#C49E5E] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#141C16] shadow-[0_14px_34px_rgba(20,28,22,0.44)] transition hover:bg-[#E2C894] focus-visible:outline-2 focus-visible:outline-[#E2C894]"
              >
                <MapPin size={14} />
                <span>Buka Peta Lokasi</span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={calendarHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2C894]/45 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2C894] transition hover:border-[#E2C894] hover:bg-[#E2C894]/12 focus-visible:outline-2 focus-visible:outline-[#E2C894]"
              >
                <CalendarPlus size={14} />
                <span>Simpan Tanggal</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            SECTION 6: TANDA KASIH (#botanical-gift) — Interactive Account Tabs
            Over Full-Bleed Raw-Linen & Lavender Wash (NO standalone photo box!)
        =================================================================== */}
        <section
          id="botanical-gift"
          className="relative overflow-hidden bg-[#F2ECE1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/linen-lavender.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right-bottom opacity-34"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#F2ECE1]/78"
          />

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <div data-tb-reveal className="tb-reveal">
              <p className="tb-mono text-[10px] uppercase tracking-[0.32em] text-[#A6684C]">
                TANDA KASIH
              </p>
              <h2 className="tb-display mt-2 text-[clamp(2.4rem,5vw,3.9rem)] font-light leading-none text-[#1F2A21]">
                Kirimkan Tanda Cinta
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#1F2A21]/78 sm:text-sm">
                Doa restu dan kehadiran Anda merupakan anugerah terindah bagi kami. Apabila
                berkenan menyampaikan tanda kasih, dapat disalurkan melalui rekening berikut.
              </p>
            </div>

            {/* Interactive Bank Account Selector Tabs */}
            {bankAccounts.length > 1 && (
              <div className="mt-9 inline-flex rounded-full border border-[#4F6248]/32 bg-[#F8F4EC]/85 p-1 backdrop-blur-xs">
                {bankAccounts.map((acc, idx) => {
                  const active = idx === safeGiftIdx;
                  return (
                    <button
                      key={acc.key}
                      type="button"
                      onClick={() => setActiveGiftTab(idx)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${
                        active
                          ? 'bg-[#1F2A21] text-[#E2C894]'
                          : 'text-[#1F2A21]/72 hover:text-[#1F2A21]'
                      }`}
                    >
                      {acc.bank}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Active Account Display Ledger */}
            {activeAccount && (
              <div
                data-tb-reveal
                className="tb-reveal tb-delay-1 mt-8 border-y border-[#1F2A21]/16 py-9"
              >
                <p className="tb-mono text-[10px] uppercase tracking-[0.28em] text-[#A6684C]">
                  {activeAccount.bank}
                </p>
                <p className="tb-display mt-2 text-4xl font-normal tracking-wide tabular-nums text-[#1F2A21] sm:text-5xl">
                  {activeAccount.account}
                </p>
                <p className="mt-2 text-xs font-medium text-[#1F2A21]/76 sm:text-sm">
                  a.n. {activeAccount.holder}
                </p>

                <button
                  type="button"
                  onClick={() => handleCopyAccount(activeAccount.account, activeAccount.key)}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1F2A21]/28 bg-[#F8F4EC]/90 px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F2A21] transition hover:border-[#1F2A21] hover:bg-[#1F2A21] hover:text-[#E2C894] focus-visible:outline-2 focus-visible:outline-[#4F6248]"
                >
                  {copiedKey === activeAccount.key ? <Check size={13} /> : <Copy size={13} />}
                  <span>
                    {copiedKey === activeAccount.key ? 'Nomor Tersalin' : 'Salin Rekening'}
                  </span>
                </button>
              </div>
            )}

            {qrisImage && (
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:text-left">
                <img
                  src={qrisImage}
                  alt="QRIS Tanda Kasih"
                  className="h-28 w-28 rounded-xl border border-[#4F6248]/35 bg-white object-contain p-1.5"
                />
                <div>
                  <p className="tb-mono text-[10px] uppercase tracking-[0.26em] text-[#A6684C]">
                    QRIS DIGITAL
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#1F2A21]/78">
                    Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================================
            INTERLUDE — Stationary Viewport-Locked Parallax #2: olive-conservatory.webp
        =================================================================== */}
        <section
          aria-label="Jeda Puitis Botani"
          className="tb-window-fixed flex min-h-[42svh] flex-col items-center justify-center overflow-hidden bg-[#141C16] px-6 py-16 text-center text-[#F8F4EC] sm:min-h-[48svh] lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/olive-conservatory.webp`}
            alt=""
            aria-hidden="true"
            className="tb-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(20,28,22,0.62)_0%,rgba(31,42,33,0.78)_100%)]"
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <OliveBranchCrest className="mx-auto mb-4 h-6 w-14" stroke="#E2C894" accent="#A6684C" />
            <p className="tb-display text-[clamp(1.55rem,3.8vw,2.5rem)] font-light italic leading-snug text-[#F8F4EC]">
              “Seperti akar zaitun yang tenang di tanah subur, semoga doa restu Anda menumbuhkan
              berkah di setiap musim hidup kami.”
            </p>
          </div>
        </section>

        {/* ===================================================================
            SECTION 7: RSVP & DOA (#botanical-rsvp) — Deep Greenhouse Moss Sanctuary
        =================================================================== */}
        <section
          id="botanical-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#1F2A21] px-5 py-24 text-[#F8F4EC] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-tb-reveal className="tb-reveal">
              <p className="tb-mono text-[10px] uppercase tracking-[0.32em] text-[#E2C894]">
                BUKU TAMU HERBARIUM
              </p>
              <div className="mt-2 flex flex-col justify-between gap-5 border-b border-[#E2C894]/28 pb-6 lg:flex-row lg:items-end">
                <h2 className="tb-display text-[clamp(2.4rem,5vw,3.9rem)] font-light leading-none text-[#F8F4EC]">
                  Konfirmasi Kehadiran &amp; Doa
                </h2>

                {/* Single-Row Inline Horizontal Tally Ribbon */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-nowrap items-baseline gap-x-3 whitespace-nowrap text-xs text-[#F8F4EC]/84 sm:gap-x-5"
                >
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="tb-display text-xl italic tabular-nums text-[#E2C894] sm:text-2xl">
                      {totals.hadir}
                    </span>
                    <span className="tb-mono text-[9px] uppercase tracking-[0.16em]">Hadir</span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#C49E5E]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="tb-display text-xl italic tabular-nums text-[#E2C894] sm:text-2xl">
                      {totals.ragu}
                    </span>
                    <span className="tb-mono text-[9px] uppercase tracking-[0.16em]">Ragu</span>
                  </span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#C49E5E]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-1.5">
                    <span className="tb-display text-xl italic tabular-nums text-[#E2C894] sm:text-2xl">
                      {totals.tidak}
                    </span>
                    <span className="tb-mono text-[9px] uppercase tracking-[0.16em]">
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
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${
                    rsvpMobileTab === 'form'
                      ? 'border-[#E2C894] bg-[#E2C894] text-[#141C16]'
                      : 'border-[#E2C894]/35 text-[#F8F4EC]/75'
                  }`}
                >
                  Tulis Konfirmasi
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpMobileTab('wishes')}
                  className={`flex-1 cursor-pointer rounded-full border py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition ${
                    rsvpMobileTab === 'wishes'
                      ? 'border-[#E2C894] bg-[#E2C894] text-[#141C16]'
                      : 'border-[#E2C894]/35 text-[#F8F4EC]/75'
                  }`}
                >
                  Ucapan ({entries.length})
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              <form
                onSubmit={handleSubmit}
                data-tb-reveal
                className={`tb-reveal space-y-7 ${
                  rsvpMobileTab === 'wishes' ? 'hidden lg:block' : 'block'
                }`}
                noValidate
              >
                <div>
                  <label
                    htmlFor="tb-guest-name"
                    className="tb-mono block text-[10px] uppercase tracking-[0.24em] text-[#E2C894]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="tb-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#E2C894]/38 bg-transparent pb-2.5 text-sm text-[#F8F4EC] placeholder:text-[#F8F4EC]/40 focus:border-[#E2C894] focus:outline-none"
                  />
                </div>

                <fieldset>
                  <legend className="tb-mono text-[10px] uppercase tracking-[0.24em] text-[#E2C894]">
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
                          className={`cursor-pointer rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#E2C894] ${
                            active
                              ? 'border-[#E2C894] bg-[#C49E5E] text-[#141C16]'
                              : 'border-[#E2C894]/36 bg-transparent text-[#F8F4EC]/78 hover:border-[#E2C894]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="tb-mono text-[10px] uppercase tracking-[0.24em] text-[#E2C894]">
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
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition focus-visible:outline-2 focus-visible:outline-[#E2C894] ${
                            active
                              ? 'border-[#E2C894] bg-[#E2C894] text-[#141C16]'
                              : 'border-[#E2C894]/32 bg-transparent text-[#F8F4EC]/78 hover:border-[#E2C894]'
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
                    htmlFor="tb-wish"
                    className="tb-mono block text-[10px] uppercase tracking-[0.24em] text-[#E2C894]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="tb-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={`Tuliskan doa terbaik untuk ${d.brideName} & ${d.groomName}...`}
                    className="mt-2 w-full resize-none border-b border-[#E2C894]/38 bg-transparent pb-2.5 text-sm leading-relaxed text-[#F8F4EC] placeholder:text-[#F8F4EC]/40 focus:border-[#E2C894] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#E2C894]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E2C894]/80 bg-[#C49E5E] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#141C16] transition hover:bg-[#E2C894] focus-visible:outline-2 focus-visible:outline-[#E2C894]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              <div
                data-tb-reveal
                className={`tb-reveal tb-delay-1 ${
                  rsvpMobileTab === 'form' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#E2C894]/28 pb-3">
                  <p className="tb-mono text-[10px] uppercase tracking-[0.26em] text-[#E2C894]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="tb-mono text-[11px] tabular-nums text-[#F8F4EC]/68">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#F8F4EC]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#F8F4EC]/60">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="tb-display text-xl font-normal text-[#F8F4EC] sm:text-2xl">
                            {entry.name}
                          </h3>
                          <span className="tb-mono shrink-0 text-[9.5px] uppercase tracking-[0.16em] text-[#E2C894]/80">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#F8F4EC]/80 sm:text-sm">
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
          FOOTER — Pressed Flowers & Deep Botanical Moss Colophon
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#141C16] px-5 pb-40 pt-20 text-center text-[#F8F4EC] sm:px-10 lg:pb-20 lg:pr-24">
        <img
          src={`${ASSET_BASE}/pressed-flowers.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(20,28,22,0.88)_0%,rgba(31,42,33,0.84)_50%,rgba(20,28,22,0.96)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E2C894]/50 bg-[#141C16]/75 backdrop-blur-sm">
            <OliveBranchCrest className="h-5 w-11" stroke="#E2C894" accent="#A6684C" />
            <span className="tb-display mt-1 text-base italic tracking-[0.16em] text-[#F8F4EC]">
              {brideInitial} &amp; {groomInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#F8F4EC]/82 sm:text-sm">
            Merupakan kehormatan dan kebahagiaan mendalam bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir serta memberikan doa restu bagi perjalanan baru kami.
          </p>

          <p className="tb-display mt-6 text-3xl font-light text-[#F8F4EC] sm:text-4xl">
            {d.brideName} <span className="italic text-[#E2C894]">&amp;</span> {d.groomName}
          </p>

          <div className="mt-10 border-t border-[#E2C894]/24 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="tb-mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-[#E2C894]/88 transition hover:text-[#F8F4EC]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141C16]/94 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E2C894]/50 bg-[#1F2A21] text-[#F8F4EC] transition hover:bg-[#C49E5E] hover:text-[#141C16]"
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
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2C894]/50 bg-[#1F2A21]/85 text-[#F8F4EC] transition hover:bg-[#C49E5E] hover:text-[#141C16]"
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
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2C894]/50 bg-[#1F2A21]/85 text-[#F8F4EC] transition hover:bg-[#C49E5E] hover:text-[#141C16]"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <img
            src={galleryImages[lightboxIndex]}
            alt={`Potret Mempelai ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86svh] max-w-[90vw] rounded-xl border border-[#E2C894]/40 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
