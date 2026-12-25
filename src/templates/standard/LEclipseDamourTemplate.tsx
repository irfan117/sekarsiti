import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Compass,
  Copy,
  Gift,
  Heart,
  Home,
  Images,
  MapPin,
  MessageCircle,
  Moon,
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

const ASSET_BASE = '/images/eclipse-amour';
const CANDLELIGHT_VIDEO = '/videos/eclipse-amour-candlelight.mp4';

const DEMO_DATA = {
  brideName: 'Rayhan',
  brideFullName: 'Rayhan Pradipta, IAI.',
  brideParents:
    'Putra pertama Bapak Prof. Dr. Hendra Pradipta, M.T. dan Ibu Dra. Ratna Ningrum dari Bandung',
  brideInstagram: '',
  groomName: 'Kalila',
  groomFullName: 'Kalila Nareswari, M.Sn.',
  groomParents:
    'Putri bungsu Bapak Ir. Surya Atmaja Kusuma dan Ibu Dr. Sofia Maharani, M.Hum. dari Yogyakarta',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 23 Oktober 2027',
  countdownIsoDate: '2027-10-23T17:00:00',
  akadTime: '15.30 – 16.30 WIB',
  akadVenue: 'Grand Hall — Gedong Putih',
  resepsiTime: '18.30 – 21.00 WIB',
  resepsiVenue: 'Glasshouse Amphitheater — Gedong Putih',
  city: 'Bandung',
  mapsUrl: 'https://maps.google.com/?q=Gedong+Putih+Bandung',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu supaya kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA',
  accountNumber: '4372 8910 44',
  accountHolder: 'Rayhan Pradipta',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1310 0984 5512 0',
  secondaryAccountHolder: 'Kalila Nareswari',
  songTitle: 'Nocturne — Celestial Piano',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'Fase I · Pertemuan',
    date: 'Oktober 2022 · Bandung',
    title: 'Dua Orbit di Bawah Kubah Senja',
    story:
      'Sebuah perjumpaan singkat di pameran arsitektur dan seni rupa menjadi titik balik yang tak terduga. Percakapan tentang ruang, cahaya malam, dan ketenangan perlahan menyatukan langkah kami.',
  },
  {
    chapter: 'Fase II · Janji',
    date: 'Februari 2025 · Yogyakarta',
    title: 'Menyelaraskan Arah & Kesabaran',
    story:
      'Di antara jarak dua kota dan ritme hidup yang terus bergerak, kami belajar menjaga satu kompas yang sama—saling menguatkan dalam doa, mendengar dengan tenang, dan memilih pulang pada satu hati.',
  },
  {
    chapter: 'Fase III · Gerhana',
    date: 'Oktober 2027 · Bandung',
    title: 'Saat Dua Cahaya Menjadi Satu',
    story:
      'Dengan restu kedua orang tua dan keluarga tercinta, kami melangkah menuju ikatan suci pernikahan—memohon kehadiran serta doa restu Anda di malam yang penuh syukur ini.',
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
    name: 'Nadia & Raka',
    message:
      'Selamat menempuh perjalanan baru, Rayhan & Kalila. Semoga rumah tangga kalian senantiasa diliputi ketenangan, kasih yang hangat, dan keberkahan sepanjang waktu.',
    time: 'Baru saja',
  },
  {
    name: 'Arsitektur ITB 2016',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga setiap rencana indah yang dirajut bersama terwujud dengan penuh syukur dan kebahagiaan.',
    time: '2 jam lalu',
  },
  {
    name: 'Keluarga Besar Kusuma',
    message:
      'Doa terbaik dari Yogyakarta menyertai langkah suci kalian berdua. Semoga sakinah, mawaddah, warahmah hingga akhir masa.',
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
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Bandung')}`;
};

const formatSealDate = (isoDate: string, city: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const monthIdx = Number.parseInt(parts[1], 10) - 1;
    const monthLabel = MONTH_ABBR_ID[monthIdx] || parts[1];
    return `${parts[2]} · ${monthLabel} · ${parts[0]}${city ? ` · ${city.toLocaleUpperCase('id-ID')}` : ''}`;
  }
  return `${fallback.toLocaleUpperCase('id-ID')}${city ? ` · ${city.toLocaleUpperCase('id-ID')}` : ''}`;
};

const CrescentDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = true,
  className = '',
}) => {
  const stroke = light ? '#EAC5A2' : '#7E2634';
  const line = light ? 'rgba(212, 155, 106, 0.42)' : 'rgba(126, 38, 52, 0.32)';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: line }} />
      <svg width="26" height="18" viewBox="0 0 26 18" fill="none" className="shrink-0">
        <path
          d="M15.6 2.2A6.8 6.8 0 1 0 15.6 15.8A5.4 5.4 0 1 1 15.6 2.2Z"
          stroke={stroke}
          strokeWidth="1.15"
        />
        <circle cx="19.5" cy="9" r="1.4" fill="#D49B6A" />
      </svg>
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: line }} />
    </div>
  );
};

const PhaseGlyph: React.FC<{ phase: 0 | 1 | 2 }> = ({ phase }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <circle cx="14" cy="14" r="12" stroke="#D49B6A" strokeOpacity="0.45" strokeWidth="1" />
    {phase === 0 && (
      <path
        d="M15.8 7.4A6.8 6.8 0 1 0 15.8 20.6A5.2 5.2 0 1 1 15.8 7.4Z"
        fill="#EAC5A2"
      />
    )}
    {phase === 1 && (
      <>
        <circle cx="14" cy="14" r="6.5" stroke="#EAC5A2" strokeWidth="1.1" />
        <path d="M14 7.5A6.5 6.5 0 0 1 14 20.5Z" fill="#D49B6A" />
      </>
    )}
    {phase === 2 && (
      <>
        <circle cx="14" cy="14" r="6.8" fill="#0B0F1A" stroke="#EAC5A2" strokeWidth="1.35" />
        <circle cx="14" cy="14" r="9.4" stroke="#D49B6A" strokeOpacity="0.65" strokeDasharray="2 3" />
      </>
    )}
  </svg>
);

const ObservatoryMonogramCrest: React.FC<{ initial: string; subtitle: string }> = ({
  initial,
  subtitle,
}) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#222B45_0%,#13192B_58%,#0B0F1A_100%)] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-4 rounded-t-full border border-[#D49B6A]/35"
    />
    <svg
      viewBox="0 0 160 160"
      className="mb-3 h-28 w-28 text-[#D49B6A]"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="80"
        cy="80"
        r="64"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeDasharray="2 5"
      />
      <circle cx="80" cy="80" r="50" stroke="#EAC5A2" strokeOpacity="0.65" strokeWidth="1" />
      <path
        d="M93 38A44 44 0 1 0 93 122A35 35 0 1 1 93 38Z"
        fill="#7E2634"
        fillOpacity="0.35"
        stroke="#D49B6A"
        strokeWidth="1"
      />
    </svg>
    <span className="eclipse-display text-6xl font-light italic text-[#F4EDE2] sm:text-7xl">
      {initial}
    </span>
    <span className="mt-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#EAC5A2]/80">
      {subtitle}
    </span>
  </div>
);

export const LEclipseDamourTemplate: React.FC<Props> = ({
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

  const brideInitial = (d.brideName.trim().charAt(0) || 'R').toUpperCase();
  const groomInitial = (d.groomName.trim().charAt(0) || 'K').toUpperCase();
  const sealDate = useMemo(
    () => formatSealDate(d.countdownIsoDate, d.city, d.eventDateFormatted),
    [d.countdownIsoDate, d.city, d.eventDateFormatted]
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
  const audioUrl = customData?.audioUrl || '';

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
      { target: '#eclipse-home', label: 'Beranda', icon: <Home size={16} /> },
      { target: '#eclipse-ayat', label: 'Ayat', icon: <Sparkles size={16} /> },
      { target: '#eclipse-couple', label: 'Mempelai', icon: <Heart size={16} /> },
    ];
    if (showStory) {
      items.push({ target: '#eclipse-story', label: 'Kisah', icon: <BookOpen size={16} /> });
    }
    if (showGallery) {
      items.push({ target: '#eclipse-gallery', label: 'Galeri', icon: <Images size={16} /> });
    }
    items.push(
      { target: '#eclipse-event', label: 'Acara', icon: <CalendarDays size={16} /> },
      { target: '#eclipse-gift', label: 'Hadiah', icon: <Gift size={16} /> },
      { target: '#eclipse-rsvp', label: 'RSVP', icon: <MessageCircle size={16} /> }
    );
    return items;
  }, [showStory, showGallery]);

  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [alignment, setAlignment] = useState(8);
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

  const compactNumDate = useMemo(() => {
    const parts = (d.countdownIsoDate || '').slice(0, 10).split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}·${parts[1]}·${parts[0].slice(2)}`;
    }
    return '23·10·27';
  }, [d.countdownIsoDate]);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.play().catch(() => {});
  }, [opened]);

  useEffect(() => {
    setFormName(guestParams.guestName);
  }, [guestParams.guestName]);

  useEffect(() => {
    setEntries(isDemo ? DEMO_WISHES : customData?.guestbookEntries || []);
  }, [isDemo, customData?.guestbookEntries]);

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — L'Éclipse d'Amour`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (!opening) return undefined;
    const timer = window.setTimeout(() => setOpened(true), 1080);
    return () => window.clearTimeout(timer);
  }, [opening]);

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
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-eclipse-reveal]'));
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
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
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
      { threshold: 0.3 }
    );
    sections.forEach((item) => chapterObserver.observe(item.node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters, opened]);

  const rsvpCounts = useMemo(() => {
    const base = isDemo ? { hadir: 14, ragu: 2, tidak: 1 } : { hadir: 0, ragu: 0, tidak: 0 };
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpened(true);
    } else {
      setOpening(true);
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
      setNotice('Pratinjau: konfirmasi kehadiran & doa ditambahkan ke buku tamu observatorium.');
      return;
    }

    if (!isPublished || !customData) {
      setNotice('Formulir RSVP dan buku doa aktif setelah undangan diterbitkan.');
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

  const mapHref = buildMapsHref(d.mapsUrl, d.akadVenue, d.city);

  return (
    <div className="eclipse-app min-h-screen overflow-x-clip bg-[#0B0F1A] text-[#F4EDE2]">
      <style>{`
        .eclipse-app {
          --eclipse-night: #0B0F1A;
          --eclipse-velvet: #13192B;
          --eclipse-brass: #D49B6A;
          --eclipse-brass-light: #EAC5A2;
          --eclipse-ivory: #F4EDE2;
          --eclipse-wax: #7E2634;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .eclipse-display {
          font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
        }

        .eclipse-stardust {
          background-color: #0B0F1A;
          background-image:
            radial-gradient(ellipse 68% 54% at 14% 18%, rgba(212, 155, 106, 0.085) 0%, transparent 62%),
            radial-gradient(ellipse 58% 48% at 86% 78%, rgba(126, 38, 52, 0.095) 0%, transparent 60%),
            radial-gradient(ellipse 50% 42% at 62% 22%, rgba(36, 51, 92, 0.24) 0%, transparent 65%),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420' viewBox='0 0 420 420'%3E%3Cg fill='%23EAC5A2'%3E%3Ccircle cx='34' cy='58' r='0.9' fill-opacity='0.22'/%3E%3Ccircle cx='148' cy='27' r='0.6' fill-opacity='0.14'/%3E%3Ccircle cx='286' cy='74' r='1.1' fill-opacity='0.18'/%3E%3Ccircle cx='382' cy='41' r='0.7' fill-opacity='0.15'/%3E%3Ccircle cx='91' cy='163' r='0.75' fill-opacity='0.16'/%3E%3Ccircle cx='219' cy='139' r='0.55' fill-opacity='0.12'/%3E%3Ccircle cx='347' cy='188' r='0.95' fill-opacity='0.2'/%3E%3Ccircle cx='52' cy='279' r='0.65' fill-opacity='0.14'/%3E%3Ccircle cx='176' cy='251' r='1.05' fill-opacity='0.18'/%3E%3Ccircle cx='298' cy='312' r='0.7' fill-opacity='0.15'/%3E%3Ccircle cx='394' cy='295' r='0.85' fill-opacity='0.17'/%3E%3Ccircle cx='118' cy='378' r='0.8' fill-opacity='0.16'/%3E%3Ccircle cx='244' cy='392' r='0.6' fill-opacity='0.12'/%3E%3C/g%3E%3C/svg%3E");
          background-repeat: no-repeat, no-repeat, no-repeat, repeat;
          background-size: 100% 100%, 100% 100%, 100% 100%, 420px 420px;
        }

        .eclipse-parchment-grain {
          background-image:
            radial-gradient(rgba(126, 38, 52, 0.05) 0.7px, transparent 0.7px),
            radial-gradient(rgba(19, 25, 43, 0.04) 0.6px, transparent 0.6px);
          background-size: 24px 24px, 16px 16px;
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .eclipse-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .eclipse-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Cover Gate Lift */
        .eclipse-cover-gate {
          transition:
            transform 1.08s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 0.96s cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        .eclipse-cover-gate.is-opening {
          transform: translate3d(0, -104%, 0);
          opacity: 0.96;
          pointer-events: none;
        }

        /* Celestial Orbital Rotations */
        @keyframes eclipseOrbitCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes eclipseOrbitCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        .eclipse-orbit-slow {
          transform-origin: center;
          animation: eclipseOrbitCW 68s linear infinite;
        }

        .eclipse-orbit-reverse {
          transform-origin: center;
          animation: eclipseOrbitCCW 52s linear infinite;
        }

        /* Scroll Reveals */
        .eclipse-reveal {
          opacity: 0;
          transform: translate3d(0, 20px, 0);
          transition:
            opacity 820ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 820ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .eclipse-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .eclipse-delay-1 { transition-delay: 120ms; }
        .eclipse-delay-2 { transition-delay: 240ms; }

        /* Pure Grooved Obsidian & Burnished Brass Vinyl Disc */
        @keyframes eclipseVinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .eclipse-vinyl-disc {
          background:
            radial-gradient(
              circle at 50% 50%,
              #0B0F1A 0 8.5%,
              #EAC5A2 9% 11%,
              #7E2634 11.5% 27%,
              #D49B6A 27.5% 30.5%,
              transparent 31%
            ),
            conic-gradient(
              from 25deg,
              rgba(234, 197, 162, 0.28) 0deg,
              rgba(11, 15, 26, 0.08) 55deg,
              rgba(212, 155, 106, 0.24) 175deg,
              rgba(11, 15, 26, 0.08) 240deg,
              rgba(234, 197, 162, 0.28) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #13192B 0px,
              #13192B 1.4px,
              #0B0F1A 1.9px,
              #1C243D 2.6px
            );
          box-shadow:
            0 12px 32px rgba(0, 0, 0, 0.55),
            inset 0 0 0 1px rgba(212, 155, 106, 0.55);
          animation: eclipseVinylSpin 11s linear infinite;
          animation-play-state: paused;
        }

        .eclipse-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        @media (prefers-reduced-motion: reduce) {
          .eclipse-app *,
          .eclipse-app *::before,
          .eclipse-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .eclipse-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* Top Floating Chrome */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-5">
        <div className="pointer-events-auto flex items-center gap-2">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#D49B6A]/40 bg-[#0B0F1A]/82 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F4EDE2] backdrop-blur-md transition hover:border-[#EAC5A2] hover:bg-[#13192B] focus-visible:outline-2 focus-visible:outline-[#EAC5A2]"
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
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D49B6A]/70 bg-[#7E2634] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F4EDE2] shadow-[0_8px_24px_rgba(126,38,52,0.45)] transition hover:bg-[#D49B6A] hover:text-[#0B0F1A] focus-visible:outline-2 focus-visible:outline-[#EAC5A2]"
            >
              <span>PESAN TEMPLATE</span>
              <span className="hidden sm:inline">· Rp69.000</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content — ZERO transform/filter/perspective on <main> or ancestors */}
      <main>
        {/* SECTION 1: HERO — Full-Viewport Celestial Stage & Unboxed Orbital Horology Countdown */}
        <section
          id="eclipse-home"
          className="eclipse-stardust relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#0B0F1A] px-5 pb-28 pt-20 sm:px-10 sm:pt-24 lg:px-20 lg:pb-16 lg:pt-24 lg:pr-24"
        >
          {/* Subtle Atmospheric Starry Twilight Backdrop filling top & bottom edges */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={`${ASSET_BASE}/observatory-twilight.webp`}
              alt=""
              className="h-full w-full object-cover object-center opacity-25"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,15,26,0.72)_0%,rgba(11,15,26,0.58)_48%,rgba(11,15,26,0.9)_100%)]" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between">
            {/* Top Editorial Horizon Rule */}
            <div className="flex items-center justify-between gap-3 border-b border-[#D49B6A]/25 pb-3 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#EAC5A2]/85 sm:text-[10px]">
              <span>OBSERVATORIUM MALAM</span>
              <span className="text-[#F4EDE2]/65">{sealDate}</span>
            </div>

            {/* Center: Couple Names + Circular Brass Astrolabe Side-by-Side */}
            <div className="my-auto grid grid-cols-[minmax(0,1fr)_minmax(132px,40%)] items-center gap-x-4 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(220px,44%)] sm:gap-x-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-x-14 lg:py-8">
              <div data-eclipse-reveal className="eclipse-reveal min-w-0">
                <p className="flex items-center gap-2 text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#EAC5A2] sm:gap-3 sm:text-[10px] sm:tracking-[0.32em]">
                  <span className="h-px w-5 shrink-0 bg-[#D49B6A] sm:w-8" />
                  <span>GERHANA KASIH</span>
                </p>

                <h1 className="eclipse-display mt-3 text-[clamp(2.55rem,10vw,6.2rem)] font-light leading-[0.88] tracking-[-0.03em] text-[#F4EDE2] sm:mt-5">
                  <span className="block">{d.brideName}</span>
                  <span className="my-1 inline-flex items-center gap-2.5 text-[clamp(1.35rem,3.6vw,2.9rem)] italic text-[#D49B6A] sm:my-1.5 sm:gap-4">
                    <span className="h-px w-5 bg-[#D49B6A]/55 sm:w-8" />
                    <span>&amp;</span>
                    <span className="h-px w-5 bg-[#D49B6A]/55 sm:w-8" />
                  </span>
                  <span className="block">{d.groomName}</span>
                </h1>

                <p className="mt-4 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#EAC5A2]/90 sm:mt-6 sm:text-[11px] sm:tracking-[0.24em]">
                  {d.eventDateFormatted} <span className="mx-1.5 text-[#D49B6A] sm:mx-2">✦</span> {d.city}
                </p>
              </div>

              {/* Right: Clean Static Circular Brass Astrolabe Frame (NO rotating dotted rings!) */}
              <div
                data-eclipse-reveal
                className="eclipse-reveal eclipse-delay-1 relative mx-auto w-full max-w-[175px] sm:max-w-[270px] lg:max-w-[400px]"
              >
                <div className="relative aspect-square w-full rounded-full border border-[#D49B6A]/35 p-2 sm:p-3">
                  <div className="relative h-full w-full overflow-hidden rounded-full border border-[#D49B6A]/70 bg-[#13192B] p-1 shadow-[0_24px_65px_rgba(0,0,0,0.6)] sm:p-1.5">
                    <div className="relative h-full w-full overflow-hidden rounded-full">
                      <img
                        src={customHeroImage || `${ASSET_BASE}/brass-astrolabe-floral.webp`}
                        alt={
                          customHeroImage
                            ? `Potret ${d.brideName} dan ${d.groomName}`
                            : 'Astrolabe kuningan antik dan bunga malam'
                        }
                        className={`h-full w-full object-cover ${
                          customHeroImage ? 'object-top' : 'object-center'
                        }`}
                      />
                      <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-[#0B0F1A]/40 via-transparent to-transparent" />
                    </div>
                  </div>

                  {/* Overlapping Medallion */}
                  {customHeroImage ? (
                    <div className="absolute -bottom-1 right-0 h-[32%] w-[32%] overflow-hidden rounded-full border-2 border-[#D49B6A] bg-[#0B0F1A] p-0.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)] sm:right-2 sm:p-1">
                      <img
                        src={`${ASSET_BASE}/brass-astrolabe-floral.webp`}
                        alt="Medalion astrolabe kuningan"
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-1 right-0 flex h-[32%] w-[32%] flex-col items-center justify-center rounded-full border border-[#D49B6A]/85 bg-[radial-gradient(circle_at_35%_30%,#1C2540_0%,#0B0F1A_78%)] p-1 text-center shadow-[0_14px_34px_rgba(0,0,0,0.72)] sm:right-2"
                    >
                      <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                        <circle cx="50" cy="50" r="39" stroke="#EAC5A2" strokeOpacity="0.4" strokeWidth="0.9" />
                        <path
                          d="M55 24A16 16 0 1 0 55 54A12.5 12.5 0 1 1 55 24Z"
                          fill="#EAC5A2"
                          fillOpacity="0.9"
                        />
                        <text
                          x="50"
                          y="74"
                          textAnchor="middle"
                          fill="#F4EDE2"
                          fontSize="11"
                          letterSpacing="1.6"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {compactNumDate}
                        </text>
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom: Unboxed Orbital Horology Strip anchored cleanly above dock */}
            <div data-eclipse-reveal className="eclipse-reveal w-full max-w-xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 18 18"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9"
                      cy="9"
                      r="7.5"
                      stroke="#D49B6A"
                      strokeOpacity="0.55"
                      strokeWidth="0.9"
                    />
                    <path
                      d="M10.4 4.2A4.9 4.9 0 1 0 10.4 13.8A3.8 3.8 0 1 1 10.4 4.2Z"
                      fill="#EAC5A2"
                    />
                  </svg>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#EAC5A2]">
                    Fase Menuju Gerhana
                  </span>
                </div>
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#F4EDE2]/55">
                  {d.city}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="relative my-2.5 h-px w-full bg-gradient-to-r from-[#D49B6A]/75 via-[#EAC5A2]/50 to-transparent sm:my-3"
              >
                <span className="absolute -top-[3px] left-0 h-1.5 w-1.5 rounded-full bg-[#EAC5A2]" />
              </div>

              <div className="flex flex-nowrap items-baseline justify-between gap-1 sm:gap-3">
                {[
                  { value: countdown.days, unit: 'hari' },
                  { value: countdown.hours, unit: 'jam' },
                  { value: countdown.mins, unit: 'menit' },
                  { value: countdown.secs, unit: 'detik' },
                ].map((item, idx) => (
                  <React.Fragment key={item.unit}>
                    <div className="flex shrink-0 items-baseline gap-1 sm:gap-1.5">
                      <span className="eclipse-display text-[1.7rem] font-light italic leading-none tabular-nums text-[#F4EDE2] sm:text-[clamp(2.1rem,4.5vw,3.4rem)]">
                        {item.value}
                      </span>
                      <span className="eclipse-display text-xs italic text-[#EAC5A2]/85 sm:text-base">
                        {item.unit}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-[10px] text-[#D49B6A]/75 select-none sm:text-xs"
                      >
                        ○
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: AYAT — 100% Transparent Verse Over Flickering Candlelight Video */}
        <section
          id="eclipse-ayat"
          className="relative flex min-h-[80svh] flex-col justify-center overflow-hidden bg-[#0B0F1A] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
        >
          <video
            ref={videoRef}
            src={CANDLELIGHT_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          {/* Soft Nocturnal Radial Scrim — ZERO opaque card or box over the video */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(11, 15, 26, 0.44) 0%, rgba(11, 15, 26, 0.74) 100%)',
            }}
          />

          <div
            data-eclipse-reveal
            className="eclipse-reveal relative z-10 mx-auto max-w-3xl bg-transparent text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
              CAHAYA DALAM KETENANGAN
            </p>
            <CrescentDivider light className="my-6" />
            <blockquote className="eclipse-display bg-transparent text-[clamp(1.65rem,3.6vw,2.75rem)] font-light italic leading-[1.35] text-[#F4EDE2] [text-shadow:0_2px_22px_rgba(11,15,26,0.75)]">
              “{d.quoteText}”
            </blockquote>
            <CrescentDivider light className="my-6" />
            <cite className="block not-italic text-[11px] font-semibold uppercase tracking-[0.3em] text-[#EAC5A2]">
              {d.quoteSource}
            </cite>
          </div>
        </section>

        {/* SECTION 3: MEMPELAI — Arched Observatory Frames United by Astrolabe Jasmine */}
        <section
          id="eclipse-couple"
          className="eclipse-stardust relative flex min-h-[100svh] flex-col justify-center bg-[#0B0F1A] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <header
              data-eclipse-reveal
              className="eclipse-reveal mb-12 text-center sm:mb-16"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
                01 · LES DEUX ORBITES
              </p>
              <h2 className="eclipse-display mt-3 text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[0.95] text-[#F4EDE2]">
                Dua Nama, <em className="text-[#D49B6A]">Satu Semesta</em>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#F4EDE2]/68 sm:text-[13px]">
                Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud
                menyelenggarakan pernikahan putra-putri kami:
              </p>
            </header>

            <div className="grid items-center gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-8 lg:gap-12">
              {/* First Person */}
              <article data-eclipse-reveal className="eclipse-reveal text-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[290px] overflow-hidden rounded-t-full border border-[#D49B6A]/55 bg-[#13192B] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:max-w-[320px]">
                  <div className="h-full w-full overflow-hidden rounded-t-full">
                    {bridePortrait ? (
                      <img
                        src={bridePortrait}
                        alt={d.brideFullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <ObservatoryMonogramCrest
                        initial={brideInitial}
                        subtitle="Orbit Pertama"
                      />
                    )}
                  </div>
                </div>
                <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#D49B6A]">
                  MEMPELAI I
                </p>
                <h3 className="eclipse-display mt-2 text-4xl font-light text-[#F4EDE2] sm:text-5xl">
                  {d.brideName}
                </h3>
                <p className="mt-1.5 text-xs font-medium tracking-[0.06em] text-[#EAC5A2]">
                  {d.brideFullName}
                </p>
                <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-[#F4EDE2]/68">
                  {d.brideParents}
                </p>
              </article>

              {/* Centerpiece Astrolabe-Jasmine Still-Life Plate */}
              <div
                data-eclipse-reveal
                className="eclipse-reveal eclipse-delay-1 flex flex-col items-center justify-center py-2"
              >
                <div className="relative h-44 w-44 overflow-hidden rounded-full border border-[#D49B6A]/65 bg-[#13192B] p-2 shadow-[0_0_50px_rgba(212,155,106,0.16)] sm:h-52 sm:w-52">
                  <img
                    src={`${ASSET_BASE}/astrolabe-jasmine.webp`}
                    alt="Astrolabe kuningan dan rangkaian melati malam"
                    className="h-full w-full rounded-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-[#0B0F1A]/55 via-transparent to-transparent" />
                </div>
                <span className="eclipse-display mt-4 text-3xl italic text-[#D49B6A]">
                  &amp;
                </span>
              </div>

              {/* Second Person */}
              <article data-eclipse-reveal className="eclipse-reveal eclipse-delay-2 text-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[290px] overflow-hidden rounded-t-full border border-[#D49B6A]/55 bg-[#13192B] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:max-w-[320px]">
                  <div className="h-full w-full overflow-hidden rounded-t-full">
                    {groomPortrait ? (
                      <img
                        src={groomPortrait}
                        alt={d.groomFullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <ObservatoryMonogramCrest
                        initial={groomInitial}
                        subtitle="Orbit Kedua"
                      />
                    )}
                  </div>
                </div>
                <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#D49B6A]">
                  MEMPELAI II
                </p>
                <h3 className="eclipse-display mt-2 text-4xl font-light text-[#F4EDE2] sm:text-5xl">
                  {d.groomName}
                </h3>
                <p className="mt-1.5 text-xs font-medium tracking-[0.06em] text-[#EAC5A2]">
                  {d.groomFullName}
                </p>
                <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-[#F4EDE2]/68">
                  {d.groomParents}
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4A: KISAH KAMI — Celestial Phase Ledger */}
        {showStory && (
          <section
            id="eclipse-story"
            className="relative flex min-h-[100svh] flex-col justify-center bg-[#13192B] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
          >
            <div className="mx-auto w-full max-w-5xl">
              <header
                data-eclipse-reveal
                className="eclipse-reveal mb-14 flex flex-col gap-3 border-b border-[#D49B6A]/30 pb-6 sm:flex-row sm:items-end sm:justify-between"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
                    02 · FASE PERJALANAN
                  </p>
                  <h2 className="eclipse-display mt-2 text-[clamp(2.5rem,5.5vw,4.3rem)] font-light leading-[0.95] text-[#F4EDE2]">
                    Kisah <em className="text-[#D49B6A]">di Bawah Bulan</em>
                  </h2>
                </div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#F4EDE2]/55">
                  Tiga Fase Menuju Gerhana
                </p>
              </header>

              <div className="relative space-y-10 sm:space-y-12">
                {/* Vertical Brass Meridian Thread */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-4 left-[13px] top-4 w-px bg-gradient-to-b from-[#D49B6A]/70 via-[#EAC5A2]/45 to-transparent md:left-1/2 md:-translate-x-1/2"
                />

                {storyChapters.map((item, idx) => {
                  const isEven = idx % 2 === 1;
                  const phaseIdx = (idx % 3) as 0 | 1 | 2;
                  return (
                    <article
                      key={`${item.chapter}-${idx}`}
                      data-eclipse-reveal
                      className={`eclipse-reveal relative grid gap-4 pl-12 md:grid-cols-2 md:gap-14 md:pl-0 ${
                        idx === 1 ? 'eclipse-delay-1' : idx === 2 ? 'eclipse-delay-2' : ''
                      }`}
                    >
                      {/* Phase Moon Node */}
                      <div className="absolute left-0 top-1 bg-[#13192B] md:left-1/2 md:-translate-x-1/2">
                        <PhaseGlyph phase={phaseIdx} />
                      </div>

                      <div
                        className={
                          isEven
                            ? 'md:col-start-2 md:pl-4 md:text-left'
                            : 'md:col-start-1 md:pr-4 md:text-right'
                        }
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#EAC5A2]">
                          {item.chapter || `Fase 0${idx + 1}`}
                        </p>
                        <p className="mt-1 text-[11px] tracking-[0.12em] text-[#F4EDE2]/55">
                          {item.date}
                        </p>
                        <h3 className="eclipse-display mt-3 text-3xl font-light text-[#F4EDE2] sm:text-4xl">
                          {item.title}
                        </h3>
                        <p className="mt-3 text-xs leading-7 text-[#F4EDE2]/72 sm:text-[13px]">
                          {item.story}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4B: GALERI MEMPELAI — Strictly Couple Photos Only */}
        {showGallery && (
          <section
            id="eclipse-gallery"
            className="eclipse-stardust relative flex min-h-[100svh] flex-col justify-center bg-[#0B0F1A] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
          >
            <div className="mx-auto w-full max-w-6xl">
              <header
                data-eclipse-reveal
                className="eclipse-reveal mb-12 flex flex-col gap-3 border-b border-[#D49B6A]/30 pb-6 sm:flex-row sm:items-end sm:justify-between"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
                    03 · ARSIP POTRET
                  </p>
                  <h2 className="eclipse-display mt-2 text-[clamp(2.5rem,5.5vw,4.3rem)] font-light leading-[0.95] text-[#F4EDE2]">
                    Bingkai <em className="text-[#D49B6A]">Kenangan</em>
                  </h2>
                </div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#F4EDE2]/55">
                  Ketuk potret untuk memperbesar
                </p>
              </header>

              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {galleryImages.map((src, idx) => {
                  const isArched = idx === 0 || idx === 3;
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setLightboxSrc(src)}
                      data-eclipse-reveal
                      className={`eclipse-reveal group relative overflow-hidden border border-[#D49B6A]/45 bg-[#13192B] p-1.5 text-left transition hover:border-[#EAC5A2] focus-visible:outline-2 focus-visible:outline-[#EAC5A2] ${
                        isArched ? 'rounded-t-full' : ''
                      } ${idx % 2 === 1 ? 'sm:mt-8' : ''}`}
                    >
                      <div
                        className={`relative aspect-[3/4] w-full overflow-hidden ${
                          isArched ? 'rounded-t-full' : ''
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Galeri momen ${d.brideName} dan ${d.groomName} ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F1A]/60 via-transparent to-transparent opacity-75 transition group-hover:opacity-40" />
                        <span className="absolute bottom-2.5 left-2.5 rounded-full border border-[#D49B6A]/45 bg-[#0B0F1A]/78 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#EAC5A2] backdrop-blur-sm">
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

        {/* SECTION 5: ACARA — "Ephemeris Malam & Observatorium" with Stationary Parallax #1 */}
        <section
          id="eclipse-event"
          className="eclipse-window-fixed flex min-h-[100svh] flex-col justify-center bg-[#0B0F1A] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
        >
          {/* Stationary Viewport-Locked Parallax #1 */}
          <img
            src={`${ASSET_BASE}/observatory-twilight.webp`}
            alt=""
            aria-hidden="true"
            className="eclipse-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0B0F1A]/82 via-[#0B0F1A]/62 to-[#0B0F1A]/88"
          />

          <div className="relative z-10 mx-auto w-full max-w-6xl">
            <header data-eclipse-reveal className="eclipse-reveal text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
                EPHEMERIS MALAM &amp; OBSERVATORIUM
              </p>
              <h2 className="eclipse-display mt-3 text-[clamp(2.5rem,5.5vw,4.5rem)] font-light leading-[0.95] text-[#F4EDE2]">
                Rangkaian <em className="text-[#D49B6A]">Perayaan</em>
              </h2>

              {/* Open Brass Date Meridian (No card box) */}
              <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-4 border-y border-[#D49B6A]/35 py-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F4EDE2]/88">
                <span>{d.eventDateFormatted}</span>
                <Compass size={14} strokeWidth={1.4} className="shrink-0 text-[#D49B6A]" />
                <span className="text-[#EAC5A2]">{d.city}</span>
              </div>
            </header>

            {/* Open-Air Observatory Meridian Split (ZERO card container, ZERO center oval image) */}
            <div className="mx-auto mt-12 grid max-w-4xl items-center gap-10 md:mt-16 md:grid-cols-[1fr_auto_1fr] md:gap-12">
              {/* Left Open Column: Akad Nikah */}
              <article
                data-eclipse-reveal
                className="eclipse-reveal text-center md:text-right"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#EAC5A2]">
                  FASE I · PROSESI SAKRAL
                </p>
                <h3 className="eclipse-display mt-2 text-[clamp(2.25rem,4vw,3.35rem)] font-light leading-tight text-[#F4EDE2]">
                  Akad Nikah
                </h3>
                <p className="eclipse-display mt-4 inline-block border-b border-[#D49B6A]/55 pb-2 text-2xl italic tracking-wide text-[#EAC5A2] sm:text-3xl">
                  {d.akadTime}
                </p>
                <div className="mt-4 flex items-start justify-center gap-2 text-xs leading-6 text-[#F4EDE2]/82 sm:text-sm md:justify-end">
                  <MapPin size={14} className="mt-1 shrink-0 text-[#D49B6A]" />
                  <span>{d.akadVenue}</span>
                </div>
              </article>

              {/* Minimal Brass Meridian Divider (NO image) */}
              <div
                aria-hidden="true"
                className="flex items-center justify-center md:flex-col"
              >
                <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D49B6A]/55 md:h-20 md:w-px md:bg-gradient-to-b" />
                <span className="mx-3 text-xs text-[#EAC5A2] md:mx-0 md:my-3">☾</span>
                <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D49B6A]/55 md:h-20 md:w-px md:bg-gradient-to-t" />
              </div>

              {/* Right Open Column: Resepsi Malam */}
              <article
                data-eclipse-reveal
                className="eclipse-reveal eclipse-delay-1 text-center md:text-left"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#EAC5A2]">
                  FASE II · PERJAMUAN MALAM
                </p>
                <h3 className="eclipse-display mt-2 text-[clamp(2.25rem,4vw,3.35rem)] font-light leading-tight text-[#F4EDE2]">
                  Resepsi Malam
                </h3>
                <p className="eclipse-display mt-4 inline-block border-b border-[#D49B6A]/55 pb-2 text-2xl italic tracking-wide text-[#EAC5A2] sm:text-3xl">
                  {d.resepsiTime}
                </p>
                <div className="mt-4 flex items-start justify-center gap-2 text-xs leading-6 text-[#F4EDE2]/82 sm:text-sm md:justify-start">
                  <MapPin size={14} className="mt-1 shrink-0 text-[#D49B6A]" />
                  <span>{d.resepsiVenue}</span>
                </div>
              </article>
            </div>

            {/* Open Centered Maps Meridian Action */}
            <div data-eclipse-reveal className="eclipse-reveal mt-12 flex flex-col items-center text-center">
              <span aria-hidden="true" className="mb-6 h-10 w-px bg-gradient-to-b from-[#D49B6A]/65 to-transparent" />
              <a
                href={mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#D49B6A] bg-[#7E2634]/95 px-7 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F4EDE2] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition hover:bg-[#D49B6A] hover:text-[#0B0F1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAC5A2]"
              >
                <span>Navigasi ke Observatorium</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 6: TANDA KASIH — Warm Parchment Ivory Contrast + Velvet Astrolabe Wing */}
        <section
          id="eclipse-gift"
          className="eclipse-parchment-grain relative flex min-h-[100svh] flex-col justify-center bg-[#F4EDE2] px-5 py-20 text-[#13192B] sm:px-10 lg:px-20 lg:pr-24"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
            {/* Left: Engraved Brass-Rule Envelope Ledger */}
            <div data-eclipse-reveal className="eclipse-reveal">
              <p className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#7E2634]">
                <Gift size={14} />
                <span>TANDA KASIH BELUDRU &amp; KUNINGAN</span>
              </p>
              <h2 className="eclipse-display mt-3 text-[clamp(2.5rem,5.5vw,4.4rem)] font-light leading-[0.95] text-[#13192B]">
                Doa Restu <em className="text-[#7E2634]">Adalah Hadiah Terindah</em>
              </h2>
              <p className="mt-4 max-w-lg text-xs leading-relaxed text-[#13192B]/72 sm:text-[13px]">
                Kehadiran dan untaian doa Anda adalah kehormatan terbesar bagi kami. Apabila
                berkenan menyampaikan tanda kasih, dapat disalurkan melalui rekening berikut:
              </p>

              <div className="mt-8 divide-y divide-[#13192B]/15 border-y border-[#7E2634]/35">
                {bankAccounts.map((acc, idx) => (
                  <article
                    key={acc.key}
                    className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#7E2634]">
                        0{idx + 1} · {acc.bank || 'REKENING'}
                      </p>
                      <p className="eclipse-display mt-2 break-all text-3xl font-medium tracking-[0.05em] text-[#13192B] sm:text-4xl">
                        {acc.account || '—'}
                      </p>
                      <p className="mt-1 text-xs text-[#13192B]/70">
                        a.n. <strong className="font-semibold text-[#13192B]">{acc.holder || '—'}</strong>
                      </p>
                    </div>
                    {acc.account && (
                      <button
                        type="button"
                        onClick={() => handleCopyAccount(acc.account, acc.key)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 self-start border border-[#13192B]/35 bg-transparent px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#13192B] transition hover:border-[#7E2634] hover:bg-[#7E2634] hover:text-[#F4EDE2] focus-visible:outline-2 focus-visible:outline-[#7E2634] sm:self-center"
                      >
                        {copiedKey === acc.key ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedKey === acc.key ? 'Tersalin' : 'Salin Nomor'}</span>
                      </button>
                    )}
                  </article>
                ))}
              </div>

              {qrisImage && (
                <div className="mt-7 inline-flex flex-col items-start border border-[#7E2634]/30 bg-white/80 p-4">
                  <span className="mb-2.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#7E2634]">
                    QRIS DIGITAL
                  </span>
                  <img src={qrisImage} alt="Kode QRIS Tanda Kasih" className="max-h-44 w-auto" />
                </div>
              )}
            </div>

            {/* Right: Tactile Velvet & Brass Astrolabe Still-Life Wing */}
            <div data-eclipse-reveal className="eclipse-reveal eclipse-delay-1 mx-auto w-full max-w-md">
              <div className="relative overflow-hidden rounded-t-full border border-[#7E2634]/35 bg-[#13192B] p-2.5 shadow-[0_24px_60px_rgba(19,25,43,0.18)]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full">
                  <img
                    src={`${ASSET_BASE}/velvet-astrolabe.webp`}
                    alt="Astrolabe kuningan di atas beludru malam"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F1A]/65 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-5 px-5 text-center">
                    <p className="eclipse-display text-2xl italic text-[#F4EDE2]">
                      {d.brideName} &amp; {d.groomName}
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.26em] text-[#EAC5A2]">
                      Terima Kasih Atas Doa Restu
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERLUDE: Stationary Viewport-Locked Parallax #2 (Obsidian Kintsugi) */}
        <section
          aria-label="Jeda Kintsugi Obsidian"
          className="eclipse-window-fixed flex min-h-[42svh] items-center justify-center bg-[#0B0F1A] px-5 py-16 text-center sm:px-10 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/obsidian-kintsugi.webp`}
            alt=""
            aria-hidden="true"
            className="eclipse-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[#0B0F1A]/62"
          />
          <div data-eclipse-reveal className="eclipse-reveal relative z-10 max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
              KINTSUGI MALAM · JEJAK DOA
            </p>
            <p className="eclipse-display mt-3 text-[clamp(1.7rem,4vw,2.8rem)] font-light italic text-[#F4EDE2]">
              “Setiap doa yang Anda titipkan adalah benang emas yang menyatukan langkah kami.”
            </p>
          </div>
        </section>

        {/* SECTION 7: RSVP & GUESTBOOK — "Buku Tamu Observatorium" */}
        <section
          id="eclipse-rsvp"
          className="eclipse-stardust relative flex min-h-[100svh] flex-col justify-center bg-[#0B0F1A] px-5 py-20 sm:px-10 lg:px-20 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <header data-eclipse-reveal className="eclipse-reveal mb-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#EAC5A2]">
                BUKU TAMU OBSERVATORIUM
              </p>
              <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="eclipse-display text-[clamp(2.15rem,4.2vw,3.75rem)] font-light leading-[0.98] text-[#F4EDE2]">
                  Konfirmasi &amp; <em className="text-[#D49B6A]">Untaian Doa</em>
                </h2>

                {/* Inline Eclipse Phase Tally (NO 3 stat boxes!) */}
                <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#D49B6A]/35 py-2.5 text-xs sm:flex-nowrap">
                  <span className="inline-flex items-center gap-2 text-[#F4EDE2]">
                    <span className="h-2 w-2 rounded-full bg-[#EAC5A2]" />
                    <strong className="eclipse-display text-xl font-medium tabular-nums text-[#EAC5A2]">
                      {totals.hadir}
                    </strong>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#F4EDE2]/70">
                      Hadir
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-[#D49B6A]/50">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#F4EDE2]">
                    <span className="h-2 w-2 rounded-full border border-[#D49B6A]" />
                    <strong className="eclipse-display text-xl font-medium tabular-nums text-[#F4EDE2]">
                      {totals.ragu}
                    </strong>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#F4EDE2]/70">
                      Ragu
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-[#D49B6A]/50">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#F4EDE2]">
                    <span className="h-2 w-2 rounded-full bg-[#7E2634]" />
                    <strong className="eclipse-display text-xl font-medium tabular-nums text-[#F4EDE2]/80">
                      {totals.tidak}
                    </strong>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#F4EDE2]/70">
                      Berhalangan
                    </span>
                  </span>
                </div>
              </div>
            </header>

            {/* Two-Column Nocturnal Writing Desk & Brass-Notched Starlight Wishes */}
            <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              {/* Left: Open Writing Lines & Tactile Pill Toggles */}
              <form
                onSubmit={handleSubmit}
                data-eclipse-reveal
                className="eclipse-reveal space-y-7 border-t border-[#D49B6A]/40 pt-7"
              >
                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EAC5A2]">
                    Nama Tamu
                  </span>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    maxLength={100}
                    required
                    placeholder="Tuliskan nama lengkap Anda"
                    className="mt-2 w-full border-0 border-b border-[#D49B6A]/40 bg-transparent py-2.5 text-sm text-[#F4EDE2] outline-none transition placeholder:text-[#F4EDE2]/35 focus:border-[#EAC5A2]"
                  />
                </label>

                {/* Tactile Brass/Burgundy Pill Toggles for Kehadiran */}
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EAC5A2]">
                    Kehadiran
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Pilih kehadiran">
                    {(['Hadir', 'Ragu', 'Berhalangan'] as const).map((option) => {
                      const active = attendance === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAttendance(option)}
                          aria-pressed={active}
                          className={`rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition focus-visible:outline-2 focus-visible:outline-[#EAC5A2] ${
                            active
                              ? 'border-[#EAC5A2] bg-[#7E2634] text-[#F4EDE2]'
                              : 'border-[#D49B6A]/40 bg-transparent text-[#F4EDE2]/75 hover:border-[#EAC5A2] hover:text-[#F4EDE2]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tactile Pill Toggles for Jumlah Tamu */}
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EAC5A2]">
                    Jumlah Tamu
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Pilih jumlah tamu">
                    {['1', '2', '3', '4', 'Keluarga'].map((opt) => {
                      const active = guestCount === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGuestCount(opt)}
                          aria-pressed={active}
                          className={`rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-[#EAC5A2] ${
                            active
                              ? 'border-[#EAC5A2] bg-[#D49B6A] text-[#0B0F1A]'
                              : 'border-[#D49B6A]/35 bg-transparent text-[#F4EDE2]/75 hover:border-[#EAC5A2]'
                          }`}
                        >
                          {opt === 'Keluarga' ? 'Keluarga' : `${opt} Orang`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#EAC5A2]">
                    Untaian Doa &amp; Ucapan
                  </span>
                  <textarea
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    maxLength={600}
                    required
                    rows={3}
                    placeholder="Tuliskan doa terbaik Anda untuk kedua mempelai…"
                    className="mt-2 w-full resize-y border-0 border-b border-[#D49B6A]/40 bg-transparent py-2.5 text-sm leading-relaxed text-[#F4EDE2] outline-none transition placeholder:text-[#F4EDE2]/35 focus:border-[#EAC5A2]"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 border border-[#D49B6A] bg-[#7E2634] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F4EDE2] transition hover:bg-[#D49B6A] hover:text-[#0B0F1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAC5A2]"
                >
                  <Send size={13} />
                  <span>Kirim Konfirmasi &amp; Doa</span>
                </button>

                {isDemo && (
                  <p className="text-[10px] tracking-[0.12em] text-[#F4EDE2]/50">
                    Pratinjau katalog · Anda dapat mencoba mengirim ucapan contoh secara langsung.
                  </p>
                )}
              </form>

              {/* Right: Numbered Nocturnal Folio Notes */}
              <div
                data-eclipse-reveal
                className="eclipse-reveal eclipse-delay-1 flex flex-col border-t border-[#D49B6A]/40 pt-7"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#EAC5A2]">
                    CATATAN BINTANG · {entries.length} UCAPAN
                  </span>
                </div>

                <div className="max-h-[430px] space-y-5 overflow-y-auto pr-2">
                  {entries.length > 0 ? (
                    entries.map((entry, idx) => (
                      <article
                        key={`${entry.name}-${entry.time}-${idx}`}
                        className="border-t border-[#D49B6A]/25 pt-4 first:border-t-0 first:pt-0"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="eclipse-display text-2xl font-normal text-[#F4EDE2]">
                            <span className="mr-2 text-xs font-sans tracking-[0.2em] text-[#D49B6A]">
                              ✦ {String(idx + 1).padStart(2, '0')}
                            </span>
                            {entry.name}
                          </h3>
                          <span className="shrink-0 text-[10px] tracking-[0.1em] text-[#F4EDE2]/45">
                            {entry.time}
                          </span>
                        </div>
                        <p className="eclipse-display mt-2 whitespace-pre-line text-lg italic leading-relaxed text-[#F4EDE2]/82">
                          “{entry.message}”
                        </p>
                      </article>
                    ))
                  ) : (
                    <p className="py-8 text-center text-xs text-[#F4EDE2]/55">
                      Jadilah yang pertama menitipkan doa di buku tamu observatorium ini.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER — Twilight Glasshouse Sanctuary & Eclipse Monogram Medallion */}
        <footer className="relative flex min-h-[80svh] flex-col justify-center overflow-hidden bg-[#0B0F1A] px-5 pb-40 pt-24 text-center sm:px-10 lg:pb-20 lg:pr-24">
          <img
            src={`${ASSET_BASE}/glasshouse-twilight.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F1A] via-[#0B0F1A]/75 to-[#0B0F1A]/85"
          />

          <div
            data-eclipse-reveal
            className="eclipse-reveal relative z-10 mx-auto max-w-2xl"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#EAC5A2]">
              ET LEURS ORBITES NE FONT QU&apos;UN
            </p>

            {/* Solar-Lunar Eclipse Monogram Medallion */}
            <div className="relative mx-auto mt-8 flex h-36 w-36 items-center justify-center rounded-full border border-[#D49B6A]/65 bg-[#0B0F1A]/70 backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="eclipse-orbit-slow absolute inset-2 rounded-full border border-dashed border-[#EAC5A2]/45"
              />
              <span className="eclipse-display text-3xl font-light italic text-[#F4EDE2]">
                {brideInitial} &amp; {groomInitial}
              </span>
            </div>

            <h2 className="eclipse-display mt-8 text-[clamp(2.4rem,6vw,4.5rem)] font-light leading-[0.95] text-[#F4EDE2]">
              Terima Kasih, <em className="text-[#D49B6A]">Sampai Jumpa</em>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#F4EDE2]/75 sm:text-[13px]">
              Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
              berkenan hadir serta memberikan doa restu.
            </p>
            <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.26em] text-[#EAC5A2]/80">
              {d.brideName} &amp; {d.groomName} · {d.eventDateFormatted}
            </p>

            <div className="mt-10 border-t border-[#D49B6A]/25 pt-6">
              <a
                href="https://ssiti.tech"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#EAC5A2]/75 transition hover:text-[#F4EDE2]"
              >
                <span>UNDANGAN DIGITAL OLEH SEKARSITI</span>
                <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Desktop Right-Side Obsidian & Brass Orbital Navigation Rail */}
      {opened && (
        <nav
          aria-label="Navigasi bab undangan"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#D49B6A]/35 bg-[#0B0F1A]/88 px-2 py-3 shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-md lg:flex"
        >
          {chapters.map((chapter, idx) => {
            const active = activeChapter === idx;
            return (
              <button
                key={chapter.target}
                type="button"
                onClick={() => handleScrollTo(chapter.target, idx)}
                aria-label={chapter.label}
                aria-current={active ? 'location' : undefined}
                className={`group relative flex h-9 w-9 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-[#EAC5A2] ${
                  active
                    ? 'border border-[#EAC5A2] bg-[#7E2634] text-[#F4EDE2] shadow-[0_0_16px_rgba(212,155,106,0.45)]'
                    : 'text-[#F4EDE2]/65 hover:bg-[#13192B] hover:text-[#EAC5A2]'
                }`}
              >
                {chapter.icon}
                <span className="pointer-events-none absolute right-12 whitespace-nowrap rounded-full border border-[#D49B6A]/45 bg-[#0B0F1A]/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#F4EDE2] opacity-0 transition group-hover:opacity-100">
                  {chapter.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Mobile Floating Bottom Nocturnal Brass Capsule Dock */}
      {opened && (
        <nav
          aria-label="Navigasi seluler undangan"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#D49B6A]/40 bg-[#0B0F1A]/92 px-2 py-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.65)] backdrop-blur-md">
            {chapters.map((chapter, idx) => {
              const active = activeChapter === idx;
              return (
                <button
                  key={chapter.target}
                  type="button"
                  onClick={() => handleScrollTo(chapter.target, idx)}
                  aria-label={chapter.label}
                  aria-current={active ? 'location' : undefined}
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-[#EAC5A2] ${
                    active
                      ? 'bg-[#7E2634] text-[#F4EDE2]'
                      : 'text-[#F4EDE2]/65 hover:text-[#EAC5A2]'
                  }`}
                >
                  {chapter.icon}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 h-1 w-1 rounded-full bg-[#EAC5A2]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Pure Grooved Obsidian & Burnished Brass Vinyl Disc (Zero icon / zero text badge) */}
      {opened && (
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? `Jeda musik ${d.songTitle}` : `Putar musik ${d.songTitle}`}
          aria-pressed={playing}
          className={`eclipse-vinyl-disc fixed bottom-20 right-4 z-30 h-12 w-12 rounded-full transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAC5A2] lg:bottom-7 lg:right-6 lg:h-14 lg:w-14 ${
            playing ? 'is-spinning' : ''
          }`}
        />
      )}

      {/* COVER GATE (00) — Classic Interactive Orbit-Alignment Eclipse Cover enhanced with Starry Observatory Backdrop (NO rotating dotted rings!) */}
      {!opened && (
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Sampul undangan L'Éclipse d'Amour"
          className={`eclipse-cover-gate fixed inset-0 z-50 flex min-h-[100svh] flex-col justify-between overflow-x-clip overflow-y-auto bg-[#0B0F1A] px-5 py-6 text-center text-[#F4EDE2] sm:px-10 sm:py-8 ${
            opening ? 'is-opening' : ''
          }`}
        >
          {/* Subtle Starry Arched Observatory Backdrop */}
          <img
            src={`${ASSET_BASE}/starry-arch-window.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,15,26,0.58)_0%,rgba(11,15,26,0.92)_100%)]"
          />

          {/* Fine Outer Brass Hairline Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-[#D49B6A]/25 sm:inset-7"
          />

          {/* Top Bar on Cover Gate */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div>
              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="inline-flex items-center gap-2 whitespace-nowrap px-2 py-2 text-[9px] font-medium uppercase tracking-[0.18em] text-[#C5BDB0] transition hover:text-[#EAC5A2]"
                >
                  <ArrowLeft size={13} />
                  <span>Kembali</span>
                </button>
              )}
            </div>
            <div>
              {onOrderViaWhatsApp && !customData && (
                <button
                  type="button"
                  onClick={onOrderViaWhatsApp}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap border border-[#D49B6A]/60 bg-[#0B0F1A]/60 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#EAC5A2] backdrop-blur-sm transition hover:bg-[#7E2634] hover:text-[#F4EDE2]"
                >
                  <span>PESAN TEMPLATE</span>
                  <span className="hidden sm:inline">· Rp69.000</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Interactive Eclipse Alignment Emblem */}
          <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center py-4 sm:py-6">
            <p className="text-[9px] font-medium uppercase tracking-[0.34em] text-[#EAC5A2]">
              INVITATION AU MARIAGE
            </p>
            <p className="mt-2.5 text-[9px] uppercase tracking-[0.2em] text-[#F4EDE2]/75">
              {d.eventDateFormatted}
            </p>

            {/* Clean Static Brass Eclipse Emblem with Interactive Lunar Alignment */}
            <div className="relative my-5 aspect-square w-[min(56vw,230px)] sm:my-7 sm:w-[290px]">
              <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
                <circle
                  cx="200"
                  cy="200"
                  r="172"
                  fill="none"
                  stroke="#D49B6A"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="142"
                  fill="none"
                  stroke="#EAC5A2"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="200"
                  cy="200"
                  rx="92"
                  ry="152"
                  fill="none"
                  stroke="#D49B6A"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                  transform="rotate(38 200 200)"
                />
                <circle cx="200" cy="200" r="76" fill="#13192B" stroke="#D49B6A" strokeWidth="1.2" />
                <circle cx="200" cy="200" r="62" fill="none" stroke="#EAC5A2" strokeOpacity="0.42" />
                <g
                  style={{
                    transform: `rotate(${(alignment / 100) * 70 - 35}deg)`,
                    transformOrigin: '200px 200px',
                    transition: 'transform 120ms ease-out',
                  }}
                >
                  <circle cx="200" cy="76" r="46" fill="#0B0F1A" stroke="#D49B6A" strokeWidth="1.2" />
                  <circle cx="200" cy="76" r="40" fill="none" stroke="#7E2634" strokeOpacity="0.75" />
                </g>
                <text
                  x="200"
                  y="207"
                  textAnchor="middle"
                  fill="#F4EDE2"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="24"
                  fontStyle="italic"
                >
                  {brideInitial} &amp; {groomInitial}
                </text>
              </svg>
            </div>

            <h1 className="eclipse-display text-[clamp(2.5rem,9vw,4.2rem)] font-light leading-none text-[#F4EDE2]">
              <span>{d.brideName}</span>
              <span className="mx-3 italic text-[#D49B6A]">&amp;</span>
              <span>{d.groomName}</span>
            </h1>

            {!guestParams.hideGuest && (
              <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.24em] text-[#F4EDE2]/80">
                {guestParams.guestName
                  ? `KEPADA YTH. ${guestParams.guestName}`
                  : 'DUA ORBIT · SATU TAKDIR'}
              </p>
            )}

            {/* Interactive Orbit Alignment Slider */}
            <label htmlFor="eclipse-alignment" className="mt-6 w-full max-w-xs text-left sm:mt-7">
              <span className="mb-2.5 flex items-center justify-between text-[8.5px] font-medium uppercase tracking-[0.18em] text-[#F4EDE2]/75">
                <span>SELARASKAN ORBIT</span>
                <span className="text-[#EAC5A2]">{alignment}%</span>
              </span>
              <input
                id="eclipse-alignment"
                type="range"
                min="0"
                max="100"
                value={alignment}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setAlignment(value);
                  if (value === 100) handleOpenInvitation();
                }}
                aria-valuetext={`${alignment} persen terselaraskan`}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#13192B] accent-[#D49B6A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAC5A2]"
              />
            </label>

            <button
              type="button"
              onClick={handleOpenInvitation}
              className="mt-6 inline-flex items-center gap-2 border border-[#D49B6A]/70 bg-[#0B0F1A]/55 px-6 py-3 text-[9.5px] font-medium uppercase tracking-[0.24em] text-[#EAC5A2] backdrop-blur-sm transition hover:bg-[#7E2634] hover:text-[#F4EDE2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAC5A2]"
            >
              <Moon size={13} />
              <span>Buka Undangan</span>
            </button>
          </div>

          <p className="relative z-10 text-[8.5px] uppercase tracking-[0.26em] text-[#F4EDE2]/55">
            {d.city} · {sealDate}
          </p>
        </section>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0F1A]/92 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#D49B6A]/55 bg-[#13192B] text-[#F4EDE2] hover:bg-[#7E2634]"
          >
            <X size={18} />
          </button>
          <img
            src={lightboxSrc}
            alt="Potret mempelai ukuran penuh"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86vh] max-w-[92vw] border border-[#D49B6A]/55 object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Toast Notice */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[65] flex max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-full border border-[#D49B6A]/60 bg-[#0B0F1A]/95 px-5 py-2.5 text-xs text-[#F4EDE2] shadow-2xl backdrop-blur-md lg:bottom-8"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Tutup pemberitahuan"
            className="text-[#EAC5A2] hover:text-[#F4EDE2]"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};
