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

const ASSET_BASE = '/images/serenade-camelia';
const BREEZE_VIDEO = '/videos/serenade-camelia-breeze.mp4';

const DEMO_DATA = {
  brideName: 'Nadia',
  brideFullName: 'Nadia Puspita Salsabila, S.Ars.',
  brideParents: 'Putri Pertama dari Bpk. H. Darmawan Putra & Ibu Hj. Ratna Puspita',
  brideInstagram: '',
  groomName: 'Arkan',
  groomFullName: 'Arkananta Mahendra, M.B.A.',
  groomParents: 'Putra Kedua dari Bpk. Ir. Mahendra Kusuma & Ibu Dra. Sri Widyastuti',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 12 Juni 2027',
  countdownIsoDate: '2027-06-12T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Majapahit Lounge — The Dharmawangsa',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'The Grand Ballroom — The Dharmawangsa',
  city: 'Jakarta',
  mapsUrl: 'https://maps.google.com/?q=The+Dharmawangsa+Jakarta',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu agar kamu merasa tenteram bersamanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA (BCA)',
  accountNumber: '8830 1928 34',
  accountHolder: 'Nadia Puspita Salsabila',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1240 0098 7654 3',
  secondaryAccountHolder: 'Arkananta Mahendra',
  songTitle: 'Sérénade de Camélia — Chamber Strings',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'Prélude',
    date: 'April 2022 · Jakarta',
    title: 'Nada Pertama di Serambi Galeri',
    story:
      'Sebuah sore hujan di pameran arsitektur dan konser kamar menjadi awal percakapan kami. Dari ketertarikan yang sama pada ruang teduh, musik klasik, dan ketenangan senja, simfoni kecil mulai mengalun.',
  },
  {
    chapter: 'Andante',
    date: 'November 2025 · Yogyakarta',
    title: 'Menjaga Irama & Kesabaran',
    story:
      'Di antara kesibukan dan perjalanan lintas kota, kami belajar menyelaraskan tempo—saling mendengarkan tanpa tergesa, merawat rasa percaya, dan menemukan ketenteraman pada satu arah pulang.',
  },
  {
    chapter: 'Finale',
    date: 'Juni 2027 · Jakarta',
    title: 'Janji Suci di Bawah Kelopak Kamelia',
    story:
      'Dengan memohon rahmat Tuhan Yang Maha Esa serta restu kedua orang tua, kami melangkah menuju ikatan suci pernikahan—menghadirkan babak baru yang penuh syukur bersama doa dan kehadiran Anda.',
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
    name: 'Shafira & Reza',
    message:
      'Selamat menempuh hidup baru, Nadia & Arkan. Semoga langkah kalian selalu harmonis seperti serenada yang lembut, penuh berkah, dan saling menguatkan sepanjang waktu.',
    time: 'Baru saja',
  },
  {
    name: 'Studio Arsitektur Kemang',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga rumah tangga kalian menjadi ruang paling hangat, teduh, dan penuh kebahagiaan selamanya.',
    time: '1 jam lalu',
  },
  {
    name: 'Keluarga Besar Mahendra',
    message:
      'Doa tulus kami menyertai ikatan suci kalian berdua. Semoga menjadi keluarga sakinah, mawaddah, warahmah hingga akhir hayat.',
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
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Jakarta')}`;
};

const formatNumericLedgerDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} · ${parts[1]} · ${parts[0]}`;
  }
  return fallback.toLocaleUpperCase('id-ID');
};

const CamelliaBlossomSvg: React.FC<{ className?: string; stroke?: string; accent?: string }> = ({
  className = 'h-10 w-10',
  stroke = '#C49A6C',
  accent = '#A34A54',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 10C37.5 14.5 39.5 22 32 30C24.5 22 26.5 14.5 32 10Z"
      stroke={stroke}
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M32 54C26.5 49.5 24.5 42 32 34C39.5 42 37.5 49.5 32 54Z"
      stroke={stroke}
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M10 32C14.5 26.5 22 24.5 30 32C22 39.5 14.5 37.5 10 32Z"
      stroke={stroke}
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M54 32C49.5 37.5 42 39.5 34 32C42 24.5 49.5 26.5 54 32Z"
      stroke={stroke}
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M16.5 16.5C23 16 28.5 20.5 30.5 30.5C20.5 28.5 16 23 16.5 16.5Z"
      stroke={stroke}
      strokeOpacity="0.7"
      strokeWidth="1.15"
    />
    <path
      d="M47.5 16.5C48 23 43.5 28.5 33.5 30.5C35.5 20.5 41 16 47.5 16.5Z"
      stroke={stroke}
      strokeOpacity="0.7"
      strokeWidth="1.15"
    />
    <path
      d="M16.5 47.5C16 41 20.5 35.5 30.5 33.5C28.5 43.5 23 48 16.5 47.5Z"
      stroke={stroke}
      strokeOpacity="0.7"
      strokeWidth="1.15"
    />
    <path
      d="M47.5 47.5C41 48 35.5 43.5 33.5 33.5C43.5 35.5 48 41 47.5 47.5Z"
      stroke={stroke}
      strokeOpacity="0.7"
      strokeWidth="1.15"
    />
    <circle cx="32" cy="32" r="2.6" fill={accent} />
  </svg>
);

const SerenadeHairlineDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => {
  const lineColor = light ? 'rgba(229, 202, 168, 0.42)' : 'rgba(196, 154, 108, 0.42)';
  const stroke = light ? '#E5CAA8' : '#C49A6C';
  const accent = light ? '#E5CAA8' : '#A34A54';

  return (
    <div className={`flex items-center justify-center gap-3.5 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
      <CamelliaBlossomSvg className="h-6 w-6 shrink-0" stroke={stroke} accent={accent} />
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
    </div>
  );
};

const CamelliaMonogramCrest: React.FC<{ initial: string; subtitle: string }> = ({
  initial,
  subtitle,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#FFFDFB_0%,#F5EDE4_65%,#EAE0D4_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 rounded-t-full border border-[#C49A6C]/45"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-6 rounded-t-full border border-[#A34A54]/20"
    />
    <CamelliaBlossomSvg className="mb-3 h-11 w-11 opacity-85" stroke="#C49A6C" accent="#A34A54" />
    <span className="camelia-display text-6xl font-medium italic leading-none text-[#2B1D1B] sm:text-7xl">
      {initial}
    </span>
    <span className="mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A34A54]">
      {subtitle}
    </span>
  </div>
);

export const SerenadeCameliaTemplate: React.FC<Props> = ({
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
    const items: Array<{ target: string; label: string; icon: React.ReactNode }> = [
      { target: '#camelia-home', label: 'Beranda', icon: <Home size={16} /> },
      { target: '#camelia-ayat', label: 'Ayat', icon: <Sparkles size={16} /> },
      { target: '#camelia-couple', label: 'Mempelai', icon: <Heart size={16} /> },
    ];
    if (showStory) {
      items.push({ target: '#camelia-story', label: 'Kisah', icon: <BookOpen size={16} /> });
    }
    if (showGallery) {
      items.push({ target: '#camelia-gallery', label: 'Galeri', icon: <Images size={16} /> });
    }
    items.push(
      { target: '#camelia-event', label: 'Acara', icon: <CalendarDays size={16} /> },
      { target: '#camelia-gift', label: 'Tanda Kasih', icon: <Gift size={16} /> },
      { target: '#camelia-rsvp', label: 'Buku Doa', icon: <MessageCircle size={16} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [lifting, setLifting] = useState(false);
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
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Sérénade de Camélia`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (!lifting) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 1060);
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
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-camelia-reveal]'));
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
    const base = isDemo ? { hadir: 22, ragu: 3, tidak: 1 } : { hadir: 0, ragu: 0, tidak: 0 };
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
      setNotice('Pratinjau: konfirmasi kehadiran & doa telah ditambahkan pada Buku Doa Serenada.');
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

  return (
    <div className="camelia-app min-h-screen overflow-x-clip bg-[#FAF6F1] text-[#2B1D1B]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .camelia-app {
          --camelia-pearl: #FAF6F1;
          --camelia-silk: #F2EAE1;
          --camelia-ink: #2B1D1B;
          --camelia-ink-deep: #1D1312;
          --camelia-rose: #A34A54;
          --camelia-rose-soft: #C77A82;
          --camelia-crimson: #7D2F39;
          --camelia-gold: #C49A6C;
          --camelia-gold-soft: #E5CAA8;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .camelia-display {
          font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
        }

        /* Cover Gate (00): Silk Curtain & Camellia Wax Seal */
        #camelia-cover-gate {
          position: fixed;
          inset: 0;
          z-index: 60;
          height: 100svh;
          width: 100%;
          overflow: hidden;
          transition:
            transform 1.05s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 900ms cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        #camelia-cover-gate.is-lifting {
          transform: translateY(-104%);
          opacity: 0.92;
          pointer-events: none;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .camelia-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .camelia-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Scroll Reveals */
        .camelia-reveal {
          opacity: 0;
          transform: translate3d(0, 18px, 0);
          transition:
            opacity 780ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 780ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .camelia-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .camelia-delay-1 { transition-delay: 110ms; }
        .camelia-delay-2 { transition-delay: 220ms; }

        /* Pure Grooved Mahogany & Champagne-Gold Vinyl Disc */
        @keyframes cameliaVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .camelia-vinyl-disc {
          background:
            radial-gradient(
              circle at 50% 50%,
              #1D1312 0 8.5%,
              #FAF6F1 9% 11.5%,
              #7D2F39 12% 28%,
              #E5CAA8 28.5% 31%,
              transparent 31.5%
            ),
            conic-gradient(
              from 35deg,
              rgba(229, 202, 168, 0.26) 0deg,
              rgba(29, 19, 18, 0.08) 68deg,
              rgba(196, 154, 108, 0.24) 180deg,
              rgba(29, 19, 18, 0.08) 248deg,
              rgba(229, 202, 168, 0.26) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #2B1D1B 0px,
              #2B1D1B 1.4px,
              #1D1312 1.9px,
              #3D2825 2.6px
            );
          box-shadow:
            0 12px 30px rgba(29, 19, 18, 0.4),
            inset 0 0 0 1px rgba(229, 202, 168, 0.58);
          animation: cameliaVinylSpin 10.5s linear infinite;
          animation-play-state: paused;
        }

        .camelia-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .camelia-app *,
          .camelia-app *::before,
          .camelia-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .camelia-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* =====================================================================
          COVER GATE (00) — Silk Curtain & Camellia Wax Seal
      ===================================================================== */}
      {!opened && (
        <div
          id="camelia-cover-gate"
          className={lifting ? 'is-lifting' : ''}
          role="dialog"
          aria-modal="true"
          aria-label={`Sampul Undangan ${d.brideName} dan ${d.groomName}`}
        >
          <img
            src={`${ASSET_BASE}/camellia-silk.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(250,246,241,0.78)_0%,rgba(242,234,225,0.68)_52%,rgba(29,19,18,0.42)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(250,246,241,0.72)_0%,rgba(250,246,241,0.48)_45%,rgba(250,246,241,0.82)_100%)]"
          />

          {/* Fine Champagne-Gold Inner Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#C49A6C]/55 sm:inset-7"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5.5 border border-[#A34A54]/20 sm:inset-9"
          />

          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-8 py-10 text-center sm:px-14 sm:py-14">
            {/* Top Emblem & Title */}
            <div className="flex flex-col items-center">
              <CamelliaBlossomSvg className="h-9 w-9 sm:h-10 sm:w-10" stroke="#C49A6C" accent="#7D2F39" />
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#7D2F39]">
                SÉRÉNADE DE CAMÉLIA
              </p>
            </div>

            {/* Center Couple Display */}
            <div className="my-auto max-w-2xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#2B1D1B]/70">
                UNDANGAN PERNIKAHAN
              </p>
              <h1 className="camelia-display mt-2 text-[clamp(3.1rem,9.5vw,6.2rem)] font-medium leading-[0.92] tracking-[-0.01em] text-[#2B1D1B]">
                {d.brideName}{' '}
                <span className="font-normal italic text-[#A34A54]">&amp;</span>{' '}
                {d.groomName}
              </h1>
              <div className="mt-4 flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#2B1D1B]/80 sm:text-xs">
                <span>{d.eventDateFormatted}</span>
                <span className="h-1 w-1 rounded-full bg-[#A34A54]" aria-hidden="true" />
                <span>{d.city}</span>
              </div>
            </div>

            {/* Bottom Guest Greeting & Velvet Crimson Wax-Seal Button */}
            <div className="flex flex-col items-center">
              {!guestParams.hideGuest && (
                <div className="mb-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A34A54]">
                    Kepada Yth.
                  </p>
                  <p className="camelia-display mt-1 text-2xl font-medium italic text-[#2B1D1B] sm:text-3xl">
                    {guestParams.guestName || 'Bapak / Ibu / Saudara/i'}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#E5CAA8]/70 bg-[#7D2F39] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FAF6F1] shadow-[0_14px_34px_rgba(43,29,27,0.3)] transition hover:bg-[#A34A54] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D2F39]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-[#E5CAA8]/65 bg-[#5E2028] text-[9px] font-serif italic text-[#E5CAA8]"
                >
                  {brideInitial}
                </span>
                <span>Buka Undangan</span>
                <ArrowUpRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          </div>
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
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#2B1D1B]/18 bg-[#FAF6F1]/88 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2B1D1B] backdrop-blur-md transition hover:border-[#A34A54] hover:bg-[#2B1D1B] hover:text-[#FAF6F1] focus-visible:outline-2 focus-visible:outline-[#A34A54]"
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
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C49A6C]/70 bg-[#7D2F39] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FAF6F1] shadow-[0_8px_24px_rgba(43,29,27,0.24)] transition hover:bg-[#A34A54] focus-visible:outline-2 focus-visible:outline-[#C49A6C]"
            >
              <span>PESAN TEMPLATE</span>
              <span className="hidden sm:inline">· Rp69.000</span>
            </button>
          )}
        </div>
      </header>

      {/* =====================================================================
          DESKTOP RIGHT-SIDE PEARL-CREAM & ROSE-GOLD RAIL
      ===================================================================== */}
      <nav
        aria-label="Navigasi Bagian Undangan"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#C49A6C]/35 bg-[#FAF6F1]/88 px-2 py-3.5 shadow-[0_12px_32px_rgba(43,29,27,0.12)] backdrop-blur-md lg:flex"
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
              className={`group relative flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums transition focus-visible:outline-2 focus-visible:outline-[#A34A54] ${
                isActive
                  ? 'bg-[#7D2F39] text-[#FAF6F1]'
                  : 'text-[#2B1D1B]/60 hover:bg-[#F2EAE1] hover:text-[#2B1D1B]'
              }`}
            >
              <span>{numLabel}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -left-2 h-px w-2 bg-[#A34A54]"
                />
              )}
              <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-[#C49A6C]/35 bg-[#2B1D1B] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF6F1] opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          MOBILE & TABLET FLOATING PEARL-CREAM CAPSULE DOCK
      ===================================================================== */}
      <nav
        aria-label="Navigasi Undangan"
        className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#C49A6C]/35 bg-[#FAF6F1]/92 px-2 py-1.5 shadow-[0_12px_32px_rgba(43,29,27,0.2)] backdrop-blur-md lg:hidden"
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
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-[#A34A54] ${
                isActive ? 'bg-[#7D2F39] text-[#FAF6F1]' : 'text-[#2B1D1B]/65 hover:text-[#2B1D1B]'
              }`}
            >
              {chapter.icon}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 h-1 w-1 rounded-full bg-[#E5CAA8]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          PURE GROOVED MAHOGANY & CHAMPAGNE-GOLD VINYL DISC
      ===================================================================== */}
      <button
        type="button"
        onClick={handleToggleVinyl}
        aria-label={playing ? `Jeda musik ${d.songTitle}` : `Putar musik ${d.songTitle}`}
        title={d.songTitle}
        className={`camelia-vinyl-disc fixed bottom-20 right-4 z-30 h-12 w-12 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A34A54] lg:bottom-7 lg:left-7 lg:right-auto lg:h-14 lg:w-14 ${
          playing ? 'is-spinning' : ''
        }`}
      />

      {/* =====================================================================
          MAIN CONTENT — ZERO transform/filter/perspective on <main> or ancestors
      ===================================================================== */}
      <main>
        {/* SECTION 1: HERO — Full-Viewport Champagne Serenade & Unboxed "Irama Menuju Hari" */}
        <section
          id="camelia-home"
          className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#FAF6F1] px-5 pb-36 pt-20 sm:px-10 sm:pb-32 sm:pt-24 lg:px-16 lg:pb-16 lg:pr-24 lg:pt-20"
        >
          {/* Full-Bleed Luminous Champagne-Silk & Camellia Wash */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={`${ASSET_BASE}/camellia-floating-silk.webp`}
              alt=""
              className="h-full w-full object-cover object-center opacity-34 lg:opacity-28"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,246,241,0.74)_0%,rgba(250,246,241,0.68)_48%,rgba(250,246,241,0.94)_100%)]" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between">
            {/* Top Editorial Ledger */}
            <div className="flex items-center justify-between border-b border-[#2B1D1B]/14 pb-3 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#2B1D1B]/72 sm:text-[10px]">
              <span className="text-[#A34A54]">
                SÉRÉNADE DE CAMÉLIA · {d.city.toLocaleUpperCase('id-ID')}
              </span>
              <span className="tabular-nums">{ledgerDate}</span>
            </div>

            {/* Center Composition */}
            <div className="my-auto grid items-center gap-8 py-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14 lg:py-8">
              <div data-camelia-reveal className="camelia-reveal text-center lg:text-left">
                <div className="mb-4 inline-flex items-center gap-3">
                  <CamelliaBlossomSvg className="h-6 w-6" stroke="#C49A6C" accent="#A34A54" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#A34A54]">
                    THE WEDDING CELEBRATION
                  </span>
                </div>

                <h1 className="camelia-display text-[clamp(3.3rem,10vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.015em] text-[#2B1D1B]">
                  {d.brideName}
                  <span className="mx-3 inline-block font-normal italic text-[#A34A54]">&amp;</span>
                  {d.groomName}
                </h1>

                {/* Date & City Hairline — NO verbose intro paragraph */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-[#C49A6C]/45 pt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#2B1D1B]/80 sm:text-xs lg:justify-start">
                  <span>{d.eventDateFormatted}</span>
                  <span className="h-1 w-1 rounded-full bg-[#A34A54]" aria-hidden="true" />
                  <span className="text-[#7D2F39]">{d.city}</span>
                </div>

                {/* Optional Couple-Uploaded Hero Photo on Mobile/Tablet ONLY when client uploaded one */}
                {customHeroImage && (
                  <div className="mx-auto mt-7 max-w-xs overflow-hidden rounded-t-full border border-[#C49A6C]/50 bg-[#F2EAE1] p-2 shadow-[0_18px_40px_rgba(43,29,27,0.12)] lg:hidden">
                    <img
                      src={customHeroImage}
                      alt={`${d.brideName} & ${d.groomName}`}
                      className="aspect-[4/5] w-full rounded-t-full object-cover object-top"
                    />
                  </div>
                )}
              </div>

              {/* Desktop-Only Sculpted Still-Life Plate (hidden on mobile!) */}
              <div
                data-camelia-reveal
                className="camelia-reveal camelia-delay-1 relative hidden lg:block"
              >
                <div className="relative mx-auto max-w-[360px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 rounded-t-full border border-[#C49A6C]/45"
                  />
                  <div className="relative overflow-hidden rounded-t-full border border-[#2B1D1B]/12 bg-[#F2EAE1] p-2.5 shadow-[0_24px_60px_rgba(43,29,27,0.14)]">
                    <img
                      src={customHeroImage || `${ASSET_BASE}/camellia-vase.webp`}
                      alt={
                        customHeroImage
                          ? `${d.brideName} & ${d.groomName}`
                          : 'Rangkaian Kamelia Porselen'
                      }
                      className={`aspect-[4/5] w-full rounded-t-full object-cover ${
                        customHeroImage ? 'object-top' : 'object-center'
                      }`}
                    />
                  </div>

                  {customHeroImage && (
                    <div className="absolute -bottom-5 -left-8 w-28 overflow-hidden rounded-t-full border border-[#C49A6C]/60 bg-[#FAF6F1] p-1.5 shadow-lg">
                      <img
                        src={`${ASSET_BASE}/camellia-vase.webp`}
                        alt=""
                        aria-hidden="true"
                        className="aspect-[4/5] w-full rounded-t-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom: Unboxed Single-Row "Irama Menuju Hari" Countdown */}
            <div className="border-t border-[#2B1D1B]/14 pt-5">
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#A34A54] sm:text-[10px]">
                  IRAMA MENUJU HARI
                </p>

                <div
                  aria-label="Hitung Mundur Pernikahan"
                  className="flex flex-nowrap items-baseline justify-center gap-2 sm:gap-6"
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
                          className="h-1 w-1 shrink-0 self-center rounded-full bg-[#C49A6C]"
                        />
                      )}
                      <div className="flex shrink-0 items-baseline gap-1 sm:gap-1.5">
                        <span className="camelia-display text-2xl font-medium italic leading-none tabular-nums text-[#2B1D1B] sm:text-4xl">
                          {unit.value}
                        </span>
                        <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#2B1D1B]/65 sm:text-[10px] sm:tracking-[0.2em]">
                          {unit.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: AYAT — 100% Transparent Over Billowing French Curtains Video */}
        <section
          id="camelia-ayat"
          className="relative flex min-h-[72svh] flex-col items-center justify-center overflow-hidden bg-[#F2EAE1] px-6 py-24 text-center sm:min-h-[82svh] sm:px-10 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={BREEZE_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(250,246,241,0.58)_0%,rgba(250,246,241,0.72)_68%,rgba(242,234,225,0.84)_100%)]"
          />

          <div
            data-camelia-reveal
            className="camelia-reveal relative z-10 mx-auto max-w-3xl bg-transparent"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#7D2F39]">
              BISMILLAHIRRAHMANIRRAHIM
            </p>
            <SerenadeHairlineDivider className="my-5" />
            <blockquote className="camelia-display text-[clamp(1.65rem,4vw,2.75rem)] font-medium italic leading-[1.36] text-[#2B1D1B]">
              “{d.quoteText}”
            </blockquote>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7D2F39]">
              — {d.quoteSource}
            </p>
          </div>
        </section>

        {/* SECTION 3: MEMPELAI — Soft Oval Pearl-Framed Portraits & Camellia Silk Ribbon */}
        <section
          id="camelia-couple"
          className="relative bg-[#FAF6F1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto max-w-6xl">
            <div data-camelia-reveal className="camelia-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#A34A54]">
                MEMPELAI BERBAHAGIA
              </p>
              <h2 className="camelia-display mt-2 text-[clamp(2.5rem,5.5vw,4.3rem)] font-medium leading-none text-[#2B1D1B]">
                Dua Hati dalam Satu Irama
              </h2>
              <SerenadeHairlineDivider className="mt-5" />
            </div>

            <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
              {/* Bride */}
              <article
                data-camelia-reveal
                className="camelia-reveal flex flex-col items-center text-center"
              >
                <div className="relative w-60 sm:w-68">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2.5 rounded-t-full border border-[#C49A6C]/45"
                  />
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-t-full border border-[#2B1D1B]/12 bg-[#F2EAE1] p-2 shadow-[0_18px_45px_rgba(43,29,27,0.1)]">
                    <div className="h-full w-full overflow-hidden rounded-t-full">
                      {bridePortrait ? (
                        <img
                          src={bridePortrait}
                          alt={d.brideFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <CamelliaMonogramCrest initial={brideInitial} subtitle="MEMPELAI WANITA" />
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A34A54]">
                  MEMPELAI WANITA
                </p>
                <h3 className="camelia-display mt-2 text-4xl font-medium text-[#2B1D1B] sm:text-5xl">
                  {d.brideName}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#2B1D1B]/85">{d.brideFullName}</p>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#2B1D1B]/70 sm:text-sm">
                  {d.brideParents}
                </p>
                {d.brideInstagram && (
                  <a
                    href={`https://instagram.com/${d.brideInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em] text-[#7D2F39] transition hover:text-[#A34A54]"
                  >
                    <span>@{d.brideInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>

              {/* Center Horizontal Camellia Silk Ribbon Centerpiece */}
              <div
                data-camelia-reveal
                className="camelia-reveal camelia-delay-1 flex flex-col items-center justify-center"
              >
                <div className="relative h-24 w-56 overflow-hidden rounded-full border border-[#C49A6C]/50 bg-[#F2EAE1] p-1.5 shadow-[0_14px_34px_rgba(43,29,27,0.1)] lg:h-44 lg:w-32 lg:rounded-full">
                  <img
                    src={`${ASSET_BASE}/camellia-resting-silk.webp`}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full rounded-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1.5 rounded-full bg-[#2B1D1B]/25"
                  />
                  <span className="camelia-display pointer-events-none absolute inset-0 flex items-center justify-center text-4xl italic text-[#FAF6F1] drop-shadow">
                    &amp;
                  </span>
                </div>
              </div>

              {/* Groom */}
              <article
                data-camelia-reveal
                className="camelia-reveal camelia-delay-2 flex flex-col items-center text-center"
              >
                <div className="relative w-60 sm:w-68">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2.5 rounded-t-full border border-[#C49A6C]/45"
                  />
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-t-full border border-[#2B1D1B]/12 bg-[#F2EAE1] p-2 shadow-[0_18px_45px_rgba(43,29,27,0.1)]">
                    <div className="h-full w-full overflow-hidden rounded-t-full">
                      {groomPortrait ? (
                        <img
                          src={groomPortrait}
                          alt={d.groomFullName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <CamelliaMonogramCrest initial={groomInitial} subtitle="MEMPELAI PRIA" />
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A34A54]">
                  MEMPELAI PRIA
                </p>
                <h3 className="camelia-display mt-2 text-4xl font-medium text-[#2B1D1B] sm:text-5xl">
                  {d.groomName}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#2B1D1B]/85">{d.groomFullName}</p>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#2B1D1B]/70 sm:text-sm">
                  {d.groomParents}
                </p>
                {d.groomInstagram && (
                  <a
                    href={`https://instagram.com/${d.groomInstagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em] text-[#7D2F39] transition hover:text-[#A34A54]"
                  >
                    <span>@{d.groomInstagram.replace(/^@/, '')}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4A: KISAH KAMI — Open Ruled Editorial Musical Score (No Boxy Cards!) */}
        {showStory && (
          <section
            id="camelia-story"
            className="relative border-t border-[#C49A6C]/28 bg-[#F2EAE1]/65 px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-5xl">
              <div data-camelia-reveal className="camelia-reveal flex flex-col justify-between gap-4 border-b border-[#2B1D1B]/16 pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#A34A54]">
                    KISAH KAMI · PARTITUR CINTA
                  </p>
                  <h2 className="camelia-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#2B1D1B]">
                    Tiga Babak Serenada
                  </h2>
                </div>
                <p className="camelia-display text-lg italic text-[#7D2F39]">
                  Prélude · Andante · Finale
                </p>
              </div>

              <ol className="divide-y divide-[#2B1D1B]/14">
                {storyChapters.map((item, idx) => (
                  <li
                    key={`${item.chapter || 'babak'}-${idx}`}
                    data-camelia-reveal
                    className="camelia-reveal grid gap-4 py-9 sm:grid-cols-[170px_1fr] sm:gap-10"
                  >
                    <div>
                      <p className="camelia-display text-2xl font-medium italic text-[#7D2F39]">
                        {item.chapter || `Babak 0${idx + 1}`}
                      </p>
                      {item.date && (
                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#2B1D1B]/60">
                          {item.date}
                        </p>
                      )}
                    </div>
                    <div>
                      <h3 className="camelia-display text-2xl font-medium text-[#2B1D1B] sm:text-3xl">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#2B1D1B]/78">
                        {item.story}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* SECTION 4B: GALERI MEMPELAI — Strictly Couple Photos Only (Hidden if Empty / typography_pure) */}
        {showGallery && (
          <section
            id="camelia-gallery"
            className="relative border-t border-[#C49A6C]/28 bg-[#FAF6F1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div data-camelia-reveal className="camelia-reveal text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#A34A54]">
                  POTRET KENANGAN
                </p>
                <h2 className="camelia-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#2B1D1B]">
                  Galeri Mempelai
                </h2>
                <SerenadeHairlineDivider className="mt-5" />
              </div>

              <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {galleryImages.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxSrc(src)}
                    aria-label={`Perbesar foto galeri ${idx + 1}`}
                    data-camelia-reveal
                    className={`camelia-reveal group relative overflow-hidden border border-[#C49A6C]/40 bg-[#F2EAE1] p-1.5 text-left transition hover:border-[#A34A54] focus-visible:outline-2 focus-visible:outline-[#A34A54] ${
                      idx % 2 === 1 ? 'sm:translate-y-4' : ''
                    }`}
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden">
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

        {/* SECTION 5: ACARA — "Serenada Waktu & Balkon" (Stationary Parallax #1, ZERO Card Boxes!) */}
        <section
          id="camelia-event"
          className="camelia-window-fixed flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#1D1312] px-5 py-24 text-[#FAF6F1] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/camellia-balcony.webp`}
            alt=""
            aria-hidden="true"
            className="camelia-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(29,19,18,0.68)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(29,19,18,0.45)_0%,rgba(29,19,18,0.18)_50%,rgba(29,19,18,0.58)_100%)]"
          />

          <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
            <div data-camelia-reveal className="camelia-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E5CAA8]">
                SERENADA WAKTU &amp; BALKON
              </p>
              <h2 className="camelia-display mt-2 text-[clamp(2.5rem,5.5vw,4.3rem)] font-medium leading-none text-[#FAF6F1]">
                Rangkaian Acara
              </h2>
              <p className="mt-4 text-xs font-medium uppercase tracking-[0.26em] text-[#E5CAA8]/90 sm:text-sm">
                {d.eventDateFormatted} · {d.city}
              </p>
              <SerenadeHairlineDivider light className="mt-5" />
            </div>

            {/* Open Two-Movement Musical Spread — ZERO White/Dark Card Boxes */}
            <div
              data-camelia-reveal
              className="camelia-reveal camelia-delay-1 mt-14 grid items-stretch gap-12 border-y border-[#E5CAA8]/30 py-12 md:grid-cols-[1fr_1px_1fr] md:gap-10"
            >
              {/* Movement I: Akad Nikah */}
              <div className="flex flex-col items-center justify-center px-2 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#E5CAA8]">
                  GERAKAN I · AKAD NIKAH
                </p>
                <h3 className="camelia-display mt-3 text-4xl font-medium italic text-[#FAF6F1] sm:text-5xl">
                  Akad Nikah
                </h3>
                <p className="mt-4 text-sm font-semibold tracking-[0.2em] text-[#E5CAA8]">
                  {d.akadTime}
                </p>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#FAF6F1]/85">
                  {d.akadVenue}
                </p>
              </div>

              {/* Vertical Champagne-Gold Hairline Divider */}
              <div
                aria-hidden="true"
                className="mx-auto h-px w-24 bg-[#E5CAA8]/35 md:h-auto md:w-px"
              />

              {/* Movement II: Resepsi */}
              <div className="flex flex-col items-center justify-center px-2 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#E5CAA8]">
                  GERAKAN II · RESEPSI
                </p>
                <h3 className="camelia-display mt-3 text-4xl font-medium italic text-[#FAF6F1] sm:text-5xl">
                  Resepsi Pernikahan
                </h3>
                <p className="mt-4 text-sm font-semibold tracking-[0.2em] text-[#E5CAA8]">
                  {d.resepsiTime}
                </p>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#FAF6F1]/85">
                  {d.resepsiVenue}
                </p>
              </div>
            </div>

            <div data-camelia-reveal className="camelia-reveal camelia-delay-2 mt-11">
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#E5CAA8]/65 bg-[#7D2F39] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF6F1] shadow-[0_14px_34px_rgba(29,19,18,0.42)] transition hover:bg-[#A34A54] focus-visible:outline-2 focus-visible:outline-[#E5CAA8]"
              >
                <MapPin size={14} />
                <span>Buka Peta Lokasi</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 6: TANDA KASIH — Airy Editorial Ledger Over Soft Full-Bleed Wax-Seal Wash */}
        <section
          id="camelia-gift"
          className="relative overflow-hidden bg-[#FAF6F1] px-5 py-24 sm:px-10 lg:px-16 lg:pr-24"
        >
          {/* Full-Bleed Soft Blush-Parchment & Wax-Seal Atmospheric Wash (NO standalone paper box!) */}
          <img
            src={`${ASSET_BASE}/camellia-wax-seal.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-22"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FAF6F1]/86"
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div data-camelia-reveal className="camelia-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#A34A54]">
                TANDA KASIH
              </p>
              <h2 className="camelia-display mt-2 text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#2B1D1B]">
                Kirimkan Tanda Cinta
              </h2>
              <SerenadeHairlineDivider className="mt-5" />
              <p className="mx-auto mt-5 max-w-xl text-xs leading-relaxed text-[#2B1D1B]/76 sm:text-sm">
                Doa restu dan kehadiran Anda merupakan anugerah terindah bagi kami. Namun apabila
                Bapak/Ibu/Saudara/i berkenan menyampaikan tanda kasih, dapat disalurkan melalui
                rekening berikut.
              </p>
            </div>

            <div
              data-camelia-reveal
              className="camelia-reveal camelia-delay-1 mt-12 divide-y divide-[#2B1D1B]/15 border-y border-[#2B1D1B]/15"
            >
              {bankAccounts.map((acc) => {
                const isCopied = copiedKey === acc.key;
                return (
                  <div
                    key={acc.key}
                    className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A34A54]">
                        {acc.bank}
                      </p>
                      <p className="camelia-display mt-1.5 text-3xl font-medium tracking-wide tabular-nums text-[#2B1D1B] sm:text-4xl">
                        {acc.account}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#2B1D1B]/72">
                        a.n. {acc.holder}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.account, acc.key)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-[#2B1D1B]/25 bg-[#FAF6F1]/75 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2B1D1B] transition hover:border-[#7D2F39] hover:bg-[#7D2F39] hover:text-[#FAF6F1] focus-visible:outline-2 focus-visible:outline-[#A34A54] sm:self-center"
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
                data-camelia-reveal
                className="camelia-reveal mt-8 flex flex-col items-center gap-4 border-b border-[#2B1D1B]/15 pb-8 text-center sm:flex-row sm:text-left"
              >
                <img
                  src={qrisImage}
                  alt="QRIS Tanda Kasih"
                  className="h-28 w-28 border border-[#C49A6C]/45 bg-white object-contain p-1.5"
                />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A34A54]">
                    QRIS DIGITAL
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#2B1D1B]/76">
                    Pindai kode QRIS berikut untuk kemudahan pengiriman tanda kasih.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* INTERLUDE — Stationary Viewport-Locked Parallax #2: french-window-curtains.webp */}
        <section
          aria-label="Jeda Puitis"
          className="camelia-window-fixed flex min-h-[44svh] flex-col items-center justify-center overflow-hidden bg-[#2B1D1B] px-6 py-16 text-center text-[#FAF6F1] sm:min-h-[52svh] lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/french-window-curtains.webp`}
            alt=""
            aria-hidden="true"
            className="camelia-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(29,19,18,0.52)_0%,rgba(43,29,27,0.74)_100%)]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <SerenadeHairlineDivider light className="mb-5" />
            <p className="camelia-display text-[clamp(1.65rem,4vw,2.65rem)] font-medium italic leading-snug text-[#FAF6F1]">
              “Di balik tirai jendela senja, setiap untaian doa Anda menjadi melodi paling indah bagi perjalanan kami.”
            </p>
          </div>
        </section>

        {/* SECTION 7: RSVP & DOA — "Buku Doa Serenada" (Deep Mahogany & Dusty Rose Sanctuary) */}
        <section
          id="camelia-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[#2B1D1B] px-5 py-24 text-[#FAF6F1] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div data-camelia-reveal className="camelia-reveal">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E5CAA8]">
                BUKU DOA SERENADA
              </p>
              <div className="mt-2 flex flex-col justify-between gap-6 border-b border-[#E5CAA8]/28 pb-6 lg:flex-row lg:items-end">
                <h2 className="camelia-display text-[clamp(2.4rem,5.2vw,4rem)] font-medium leading-none text-[#FAF6F1]">
                  Konfirmasi Kehadiran &amp; Doa
                </h2>

                {/* Inline Horizontal Tally Ribbon — ZERO 3 stat boxes */}
                <div
                  aria-label="Ringkasan Konfirmasi Kehadiran"
                  className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-xs text-[#FAF6F1]/82"
                >
                  <span className="inline-flex items-baseline gap-2">
                    <span className="camelia-display text-2xl font-medium italic tabular-nums text-[#E5CAA8]">
                      {totals.hadir}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Hadir
                    </span>
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#C77A82]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-2">
                    <span className="camelia-display text-2xl font-medium italic tabular-nums text-[#E5CAA8]">
                      {totals.ragu}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Ragu
                    </span>
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#C77A82]" aria-hidden="true" />
                  <span className="inline-flex items-baseline gap-2">
                    <span className="camelia-display text-2xl font-medium italic tabular-nums text-[#E5CAA8]">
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
              {/* Left: Open Champagne Writing-Line Form (NO native <select>) */}
              <form
                onSubmit={handleSubmit}
                data-camelia-reveal
                className="camelia-reveal space-y-7"
                noValidate
              >
                <div>
                  <label
                    htmlFor="camelia-guest-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5CAA8]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="camelia-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama Anda atau keluarga"
                    className="mt-2 w-full border-b border-[#E5CAA8]/38 bg-transparent pb-2.5 text-sm text-[#FAF6F1] placeholder:text-[#FAF6F1]/38 focus:border-[#E5CAA8] focus:outline-none"
                  />
                </div>

                {/* Tactile Rose-Gold Pill Radio Toggles: Kehadiran */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5CAA8]">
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
                          className={`cursor-pointer rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition focus-visible:outline-2 focus-visible:outline-[#E5CAA8] ${
                            active
                              ? 'border-[#E5CAA8] bg-[#7D2F39] text-[#FAF6F1]'
                              : 'border-[#E5CAA8]/35 bg-transparent text-[#FAF6F1]/75 hover:border-[#E5CAA8]/75 hover:text-[#FAF6F1]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Tactile Rose-Gold Pill Radio Toggles: Jumlah Tamu */}
                <fieldset>
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5CAA8]">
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
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#E5CAA8] ${
                            active
                              ? 'border-[#E5CAA8] bg-[#E5CAA8] text-[#1D1312]'
                              : 'border-[#E5CAA8]/30 bg-transparent text-[#FAF6F1]/75 hover:border-[#E5CAA8]/75'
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
                    htmlFor="camelia-wish"
                    className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5CAA8]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="camelia-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={`Tuliskan doa terbaik untuk ${d.brideName} & ${d.groomName}...`}
                    className="mt-2 w-full resize-none border-b border-[#E5CAA8]/38 bg-transparent pb-2.5 text-sm leading-relaxed text-[#FAF6F1] placeholder:text-[#FAF6F1]/38 focus:border-[#E5CAA8] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p role="status" className="text-xs leading-relaxed text-[#E5CAA8]">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E5CAA8]/75 bg-[#7D2F39] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF6F1] transition hover:bg-[#A34A54] focus-visible:outline-2 focus-visible:outline-[#E5CAA8]"
                >
                  <Send size={13} />
                  <span>Kirim Doa &amp; Konfirmasi</span>
                </button>
              </form>

              {/* Right: Cleanly Ruled Guestbook Entries */}
              <div data-camelia-reveal className="camelia-reveal camelia-delay-1">
                <div className="flex items-center justify-between border-b border-[#E5CAA8]/28 pb-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5CAA8]">
                    UNTAIAN DOA TAMU
                  </p>
                  <span className="text-[11px] font-medium tabular-nums text-[#FAF6F1]/65">
                    {entries.length} Ucapan
                  </span>
                </div>

                <div className="mt-2 max-h-[420px] divide-y divide-[#FAF6F1]/12 overflow-y-auto pr-2">
                  {entries.length === 0 ? (
                    <p className="py-10 text-sm italic text-[#FAF6F1]/58">
                      Belum ada ucapan. Jadilah yang pertama menuliskan doa restu untuk kedua
                      mempelai.
                    </p>
                  ) : (
                    entries.map((entry, idx) => (
                      <article key={`${entry.name}-${idx}`} className="py-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="camelia-display text-2xl font-medium text-[#FAF6F1]">
                            {entry.name}
                          </h3>
                          <span className="shrink-0 text-[10px] uppercase tracking-[0.18em] text-[#E5CAA8]/78">
                            {entry.time}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#FAF6F1]/78 sm:text-sm">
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
          FOOTER — Twilight Camellia Balcony Backdrop & Engraved Monogram Seal
      ===================================================================== */}
      <footer className="relative overflow-hidden bg-[#1D1312] px-5 pb-40 pt-20 text-center text-[#FAF6F1] sm:px-10 lg:pb-20 lg:pr-24">
        <img
          src={`${ASSET_BASE}/camellia-balcony-detail.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(29,19,18,0.88)_0%,rgba(43,29,27,0.8)_50%,rgba(29,19,18,0.96)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          {/* Engraved Camellia Monogram Seal */}
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#E5CAA8]/55 bg-[#1D1312]/72 backdrop-blur-sm">
            <CamelliaBlossomSvg className="h-8 w-8" stroke="#E5CAA8" accent="#C77A82" />
            <span className="camelia-display mt-0.5 text-base font-medium italic tracking-[0.18em] text-[#FAF6F1]">
              {brideInitial} &amp; {groomInitial}
            </span>
          </div>

          <p className="mt-7 text-xs leading-relaxed text-[#FAF6F1]/80 sm:text-sm">
            Merupakan kehormatan dan kebahagiaan mendalam bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir serta memberikan doa restu bagi perjalanan baru kami.
          </p>

          <p className="camelia-display mt-6 text-3xl font-medium text-[#FAF6F1] sm:text-4xl">
            {d.brideName} <span className="font-normal italic text-[#E5CAA8]">&amp;</span>{' '}
            {d.groomName}
          </p>

          <div className="mt-10 border-t border-[#E5CAA8]/25 pt-6">
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5CAA8]/85 transition hover:text-[#FAF6F1]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1312]/92 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5CAA8]/50 bg-[#2B1D1B] text-[#FAF6F1] transition hover:bg-[#7D2F39]"
          >
            <X size={18} />
          </button>
          <img
            src={lightboxSrc}
            alt="Potret Mempelai Diperbesar"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88svh] max-w-[92vw] border border-[#E5CAA8]/40 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
