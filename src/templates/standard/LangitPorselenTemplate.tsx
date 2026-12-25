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
  Sparkles,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData, StoryChapterData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const ASSET_BASE = '/images/langit-porselen';

const DEMO_DATA = {
  brideName: 'Nadia',
  brideFullName: 'Nadia Larasati Putri, M.Ds.',
  brideParents: 'Putri dari Bapak Arief Pranawa dan Ibu Ratih Wulandari',
  brideInstagram: '',
  groomName: 'Raka',
  groomFullName: 'Raka Mahendra Wijaya, S.Ars.',
  groomParents: 'Putra dari Bapak Mahendra Wijaya dan Ibu Diah Kusuma',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 15 Mei 2027',
  countdownIsoDate: '2027-05-15T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Pendopo Royal Ambarrukmo',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'Pendopo Royal Ambarrukmo',
  city: 'Yogyakarta',
  mapsUrl: 'https://maps.google.com/?q=Pendopo+Royal+Ambarrukmo+Yogyakarta',
  quoteText:
    'Semoga cinta menjadi taman yang selalu kita rawat dengan syukur dan kelembutan.',
  quoteSource: 'Doa untuk Awal yang Baru',
  bankName: 'BCA',
  accountNumber: '1234 5678 9012',
  accountHolder: 'Nadia Putri',
  secondaryBankName: '',
  secondaryAccountNumber: '',
  secondaryAccountHolder: '',
  songTitle: 'Poppy Waltz — Piano',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: '01',
    date: 'Juli 2022 · Yogyakarta',
    title: 'Satu Percakapan yang Tinggal',
    story:
      'Sebuah perkenalan sederhana di ruang pamer keramik tumbuh menjadi percakapan panjang tentang hal-hal kecil, mimpi, dan rumah yang ingin dibangun bersama.',
  },
  {
    chapter: '02',
    date: 'Desember 2024 · Yogyakarta',
    title: 'Memilih Arah yang Sama',
    story:
      'Waktu mengajarkan kami untuk saling mendengar. Di tengah hari yang berubah-ubah, kami belajar merawat satu harapan dan ketenangan yang sama.',
  },
  {
    chapter: '03',
    date: 'Mei 2027 · Yogyakarta',
    title: 'Janji di Bawah Langit Porselen',
    story:
      'Dengan restu kedua keluarga tercinta, kami melangkah ke bab baru dan ingin merayakan hari bahagia ini bersama orang-orang yang kami kasihi.',
  },
];

// Strictly actual couple prewedding/wedding photos (never decorative template assets)
const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_WISHES = [
  {
    name: 'Sekar & Bagas',
    message:
      'Selamat menempuh hidup baru Nadia & Raka. Semoga setiap hari menjadi ruang yang teduh, hangat, dan penuh syukur untuk bertumbuh bersama.',
    time: 'Baru saja',
  },
  {
    name: 'Dinda Maharani',
    message:
      'Barakallahu lakuma wa baraka alaikuma. Semoga kasih, ketenteraman, dan keberkahan selalu menyertai perjalanan kalian berdua.',
    time: '2 jam lalu',
  },
  {
    name: 'Studio Arsitektur Prawiro',
    message:
      'Turut berbahagia sedalam-dalamnya! Semoga seluruh rangkaian acara berjalan khidmat dan menjadi awal yang indah.',
    time: 'Kemarin',
  },
  {
    name: 'Keluarga Besar Pranawa',
    message:
      'Doa terbaik kami menyertai langkah baru kalian berdua menuju rumah tangga yang sakinah, mawaddah, warahmah.',
    time: '2 hari lalu',
  },
];

const sanitizeGuestParam = (raw: string | null): string => {
  if (!raw) return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, 64);
};

const buildMapsHref = (url: string | undefined, venue: string, city: string): string => {
  if (url && url.trim()) return url;
  const query = [venue, city].filter(Boolean).join(', ');
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Yogyakarta')}`;
};

const formatDottedDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} · ${parts[1]} · ${parts[0]}`;
  }
  return fallback;
};

const DelftCrestDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => {
  const stroke = light ? '#DEC098' : '#2146B8';
  const lineColor = light ? 'rgba(222, 192, 152, 0.4)' : 'rgba(33, 70, 184, 0.28)';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 2.5C13.6 6.2 15.8 8.4 19.5 10C15.8 11.6 13.6 13.8 12 17.5C10.4 13.8 8.2 11.6 4.5 10C8.2 8.4 10.4 6.2 12 2.5Z"
          stroke={stroke}
          strokeWidth="1.1"
        />
        <circle cx="12" cy="10" r="2" fill="#D43B28" />
        <path d="M12 19.5V21.5" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
      </svg>
      <span className="h-px w-10 sm:w-16" style={{ backgroundColor: lineColor }} />
    </div>
  );
};

const DelftCornerFlourish: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    width="26"
    height="26"
    viewBox="0 0 26 26"
    fill="none"
    className={`pointer-events-none text-[#2146B8]/55 ${className}`}
  >
    <path d="M2 18V2H18" stroke="currentColor" strokeWidth="1.1" />
    <path d="M6 13V6H13" stroke="#B99156" strokeWidth="0.9" />
    <circle cx="6" cy="6" r="1.5" fill="#D43B28" />
  </svg>
);

const PorcelainBotanicalCrest: React.FC<{ label: string; monogram: string }> = ({
  label,
  monogram,
}) => (
  <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden bg-[#F7F8FC] p-6 text-center">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-3 border border-[#B99156]/45"
    />
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className="mb-4 h-20 w-20 text-[#2146B8]"
      fill="none"
    >
      <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
      <circle cx="60" cy="60" r="36" stroke="#B99156" strokeWidth="1" />
      <path
        d="M60 20C64 38 72 46 90 50C72 54 64 62 60 80C56 62 48 54 30 50C48 46 56 38 60 20Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <circle cx="60" cy="50" r="3.5" fill="#D43B28" />
    </svg>
    <p className="langit-serif text-4xl font-medium italic text-[#162244]">{monogram}</p>
    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#2146B8]">
      {label}
    </p>
  </div>
);

export const LangitPorselenTemplate: React.FC<Props> = ({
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
    }),
    [customData]
  );

  const brideInitial = (d.brideName.trim().charAt(0) || 'N').toUpperCase();
  const groomInitial = (d.groomName.trim().charAt(0) || 'R').toUpperCase();
  const dottedDate = useMemo(
    () => formatDottedDate(d.countdownIsoDate, d.eventDateFormatted),
    [d.countdownIsoDate, d.eventDateFormatted]
  );

  const guestParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { isNoTamu: false, urlGuest: '', displayName: 'Tamu Undangan' };
    }
    const params = new URLSearchParams(window.location.search);
    const isNoTamu = params.get('notamu') === '1';
    const urlGuest = sanitizeGuestParam(params.get('to') || params.get('u'));
    const fallbackGuest = customData?.guestLinks?.[0]?.guestName || 'Tamu Undangan';
    return {
      isNoTamu,
      urlGuest,
      displayName: urlGuest || fallbackGuest,
    };
  }, [customData?.guestLinks]);

  const audioUrl =
    customData?.audioUrl ||
    customData?.customMusicTrack?.audioUrl ||
    customData?.mediaSlots?.customMusicTrack?.audioUrl ||
    '';

  const customHeroImage = !isTypographyPure
    ? customData?.mediaSlots?.heroImage || customData?.mediaSlots?.spotlightImage
    : undefined;

  const brideImage = !isTypographyPure
    ? customData?.mediaSlots?.bridePortrait ||
      (isDemo ? '/images/wedding_bride_veil_1790901501919.jpg' : undefined)
    : undefined;

  const groomImage = !isTypographyPure
    ? customData?.mediaSlots?.groomPortrait ||
      (isDemo ? '/images/editorial_groom_portrait_1790915490996.jpg' : undefined)
    : undefined;

  const galleryImages = useMemo(() => {
    if (isTypographyPure) return [];
    if (customData?.mediaSlots?.galleryImages?.length) {
      return customData.mediaSlots.galleryImages.filter(Boolean);
    }
    return isDemo ? DEMO_GALLERY_IMAGES : [];
  }, [customData?.mediaSlots?.galleryImages, isDemo, isTypographyPure]);

  const storyChapters = useMemo(() => {
    if (isDemo) return DEMO_STORY_CHAPTERS;
    const raw = customData?.mediaSlots?.storyChapters;
    if (!Array.isArray(raw)) return [];
    return raw.filter((ch) => ch && (ch.title || ch.story || ch.date));
  }, [customData?.mediaSlots?.storyChapters, isDemo]);

  const qrisImage = customData?.qrisImageUrl || customData?.mediaSlots?.qrisImageUrl;

  const bankAccounts = useMemo(() => {
    const primary = {
      bank: d.bankName,
      number: d.accountNumber,
      holder: d.accountHolder,
    };
    const secondaryBank = customData?.secondaryBankName;
    const secondaryNumber = customData?.secondaryAccountNumber;
    const secondaryHolder = customData?.secondaryAccountHolder;

    const list = [primary];
    if (secondaryBank || secondaryNumber) {
      list.push({
        bank: secondaryBank || 'Rekening Kedua',
        number: secondaryNumber || '',
        holder: secondaryHolder || d.groomFullName,
      });
    }
    return list.filter((item) => Boolean(item.bank || item.number));
  }, [customData, d.accountHolder, d.accountNumber, d.bankName, d.groomFullName]);

  const chapters = useMemo(() => {
    const list: Array<{
      target: string;
      label: string;
      Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
    }> = [
      { target: '#langit-home', label: 'Pembuka', Icon: Home },
      { target: '#langit-ayat', label: 'Ayat & Doa', Icon: BookOpen },
      { target: '#langit-couple', label: 'Mempelai', Icon: Heart },
    ];
    if (storyChapters.length > 0) {
      list.push({ target: '#langit-story', label: 'Kisah', Icon: Sparkles });
    }
    if (galleryImages.length > 0) {
      list.push({ target: '#langit-gallery', label: 'Galeri', Icon: Images });
    }
    list.push(
      { target: '#langit-event', label: 'Acara', Icon: CalendarDays },
      { target: '#langit-gift', label: 'Tanda Kasih', Icon: Gift },
      { target: '#langit-rsvp', label: 'RSVP & Doa', Icon: MessageCircle }
    );
    return list;
  }, [galleryImages.length, storyChapters.length]);

  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [notice, setNotice] = useState('');
  const [formName, setFormName] = useState(() =>
    !guestParams.isNoTamu && guestParams.urlGuest ? guestParams.urlGuest : ''
  );
  const [attendance, setAttendance] = useState<'Hadir' | 'Ragu' | 'Berhalangan'>('Hadir');
  const [guestCount, setGuestCount] = useState('2');
  const [wish, setWish] = useState('');
  const [entries, setEntries] = useState(
    () => customData?.guestbookEntries || (isDemo ? DEMO_WISHES : [])
  );
  const [localRsvpCounts, setLocalRsvpCounts] = useState({ hadir: 0, ragu: 0, tidak: 0 });
  const [countdown, setCountdown] = useState({
    days: '000',
    hours: '00',
    mins: '00',
    secs: '00',
  });

  const audioRef = useRef<HTMLAudioElement>(null);

  const baseRsvpCounts = useMemo(() => {
    if (!customData) {
      return { hadir: 42, ragu: 3, tidak: 1 };
    }
    return (customData.rsvpList || []).reduce(
      (acc, item) => {
        const val = (item.attendance || '').toLocaleLowerCase('id-ID');
        if (val.includes('ragu') || val.includes('belum')) acc.ragu += 1;
        else if (val.includes('tidak') || val.includes('berhalangan')) acc.tidak += 1;
        else acc.hadir += 1;
        return acc;
      },
      { hadir: 0, ragu: 0, tidak: 0 }
    );
  }, [customData]);

  const visibleRsvpCounts = {
    hadir: baseRsvpCounts.hadir + localRsvpCounts.hadir,
    ragu: baseRsvpCounts.ragu + localRsvpCounts.ragu,
    tidak: baseRsvpCounts.tidak + localRsvpCounts.tidak,
  };

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Langit Porselen`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    if (opened || opening) {
      document.body.style.overflow = '';
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [opened, opening]);

  useEffect(() => {
    setEntries(customData?.guestbookEntries || (isDemo ? DEMO_WISHES : []));
  }, [customData?.guestbookEntries, isDemo]);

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
    const revealNodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-langit-reveal]')
    );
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
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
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
      { threshold: 0.35 }
    );
    sections.forEach((item) => chapterObserver.observe(item.node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters, opened]);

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
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyAccount = async (value: string, key: string) => {
    const clean = value.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      setNotice('Nomor rekening belum dapat disalin di perangkat ini.');
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = formName.trim();
    const cleanWish = wish.trim();

    if (!cleanName || !cleanWish) {
      setNotice('Mohon lengkapi nama dan ucapan doa Anda terlebih dahulu.');
      return;
    }

    if (!customData) {
      setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
      setLocalRsvpCounts((prev) => ({
        hadir: prev.hadir + (attendance === 'Hadir' ? 1 : 0),
        ragu: prev.ragu + (attendance === 'Ragu' ? 1 : 0),
        tidak: prev.tidak + (attendance === 'Berhalangan' ? 1 : 0),
      }));
      setWish('');
      setNotice('Pratinjau: konfirmasi kehadiran & doa ditambahkan ke buku tamu contoh.');
      return;
    }

    if (!isPublished) {
      setNotice('RSVP dan buku doa aktif setelah undangan diterbitkan.');
      return;
    }

    const parsedCount =
      guestCount === 'Keluarga' ? 4 : Number.parseInt(guestCount, 10) || 1;
    AdminStore.addRsvp(customData.id, {
      name: cleanName,
      attendance,
      count: parsedCount,
    });
    AdminStore.addGuestbook(customData.id, {
      name: cleanName,
      message: cleanWish,
    });
    setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
    setLocalRsvpCounts((prev) => ({
      hadir: prev.hadir + (attendance === 'Hadir' ? 1 : 0),
      ragu: prev.ragu + (attendance === 'Ragu' ? 1 : 0),
      tidak: prev.tidak + (attendance === 'Berhalangan' ? 1 : 0),
    }));
    setWish('');
    setNotice('Terima kasih, konfirmasi kehadiran serta doa Anda telah tersimpan.');
  };

  const mapHref = buildMapsHref(d.mapsUrl, d.akadVenue, d.city);

  return (
    <div className="langit-app min-h-screen overflow-x-clip bg-[#F7F8FC] text-[#162244]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .langit-app {
          --langit-alabaster: #F7F8FC;
          --langit-porcelain: #EEF1F8;
          --langit-ink: #162244;
          --langit-cobalt: #2146B8;
          --langit-poppy: #D43B28;
          --langit-gold: #B99156;
          --langit-gold-light: #DEC098;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .langit-serif {
          font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
        }

        .langit-porcelain-grain {
          background-image:
            radial-gradient(rgba(33, 70, 184, 0.045) 0.75px, transparent 0.75px),
            radial-gradient(rgba(185, 145, 86, 0.045) 0.6px, transparent 0.6px);
          background-size: 26px 26px, 18px 18px;
          background-position: 0 0, 9px 9px;
        }

        /* Chamfered Octagonal Delft Porcelain Plate */
        .langit-chamfer {
          clip-path: polygon(
            18px 0, calc(100% - 18px) 0,
            100% 18px, 100% calc(100% - 18px),
            calc(100% - 18px) 100%, 18px 100%,
            0 calc(100% - 18px), 0 18px
          );
          -webkit-clip-path: polygon(
            18px 0, calc(100% - 18px) 0,
            100% 18px, 100% calc(100% - 18px),
            calc(100% - 18px) 100%, 18px 100%,
            0 calc(100% - 18px), 0 18px
          );
        }

        .langit-chamfer-sm {
          clip-path: polygon(
            12px 0, calc(100% - 12px) 0,
            100% 12px, 100% calc(100% - 12px),
            calc(100% - 12px) 100%, 12px 100%,
            0 calc(100% - 12px), 0 12px
          );
          -webkit-clip-path: polygon(
            12px 0, calc(100% - 12px) 0,
            100% 12px, 100% calc(100% - 12px),
            calc(100% - 12px) 100%, 12px 100%,
            0 calc(100% - 12px), 0 12px
          );
        }

        /* Stationary Viewport-Locked Window-Reveal Parallax (ZERO ancestor transforms!) */
        .langit-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .langit-window-media-fixed {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Cover Gate Transition */
        .langit-cover-gate {
          transition:
            transform 1.1s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 1s cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        .langit-cover-gate.is-opening {
          transform: translate3d(0, -104%, 0);
          opacity: 0.96;
          pointer-events: none;
        }

        /* Scroll Reveal Choreography */
        .langit-reveal {
          opacity: 0;
          transform: translate3d(0, 20px, 0);
          transition:
            opacity 820ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 820ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .langit-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .langit-delay-1 {
          transition-delay: 110ms;
        }

        .langit-delay-2 {
          transition-delay: 220ms;
        }

        /* Pure Grooved Cobalt Porcelain & Gold Vinyl */
        @keyframes langitVinylSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .langit-vinyl-disc {
          background:
            radial-gradient(circle at 50% 50%, #F7F8FC 0 9%, #B99156 9.5% 27%, #DEC098 27.5% 30%, transparent 30.5%),
            conic-gradient(
              from 35deg,
              rgba(222, 192, 152, 0.26) 0deg,
              rgba(22, 34, 68, 0.05) 60deg,
              rgba(222, 192, 152, 0.22) 180deg,
              rgba(22, 34, 68, 0.05) 245deg,
              rgba(222, 192, 152, 0.26) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #162244 0px,
              #162244 2px,
              #2146B8 2.6px,
              #101A38 3.8px
            );
          animation: langitVinylSpin 8.5s linear infinite;
          animation-play-state: paused;
        }

        .langit-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        .langit-tonearm {
          transform-origin: 78% 20%;
          transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .langit-tonearm.is-engaged {
          transform: rotate(24deg);
        }

        .langit-tonearm.is-lifted {
          transform: rotate(-4deg);
        }

        .langit-wishes-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .langit-wishes-scroll::-webkit-scrollbar-track {
          background: rgba(33, 70, 184, 0.06);
        }
        .langit-wishes-scroll::-webkit-scrollbar-thumb {
          background: rgba(33, 70, 184, 0.32);
          border-radius: 9999px;
        }

        @media (prefers-reduced-motion: reduce) {
          .langit-app *,
          .langit-app *::before,
          .langit-app *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .langit-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* Top Controls (Header) — Glazed Porcelain & Cobalt */}
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          aria-label="Kembali ke katalog"
          className="fixed left-3 top-3 z-[75] inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#2146B8]/30 bg-[#F7F8FC]/92 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#162244] shadow-[0_8px_24px_-8px_rgba(22,34,68,0.22)] backdrop-blur-md transition-colors hover:border-[#2146B8] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2146B8] cursor-pointer sm:left-6 sm:top-5"
        >
          <ArrowLeft size={13} className="text-[#2146B8]" />
          <span>Kembali</span>
        </button>
      )}

      {onOrderViaWhatsApp && isDemo && (
        <button
          type="button"
          onClick={onOrderViaWhatsApp}
          className="fixed right-3 top-3 z-[75] inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-full border border-[#D43B28]/55 bg-[#F7F8FC]/92 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#162244] shadow-[0_8px_24px_-8px_rgba(22,34,68,0.22)] backdrop-blur-md transition-colors hover:bg-[#D43B28] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D43B28] cursor-pointer sm:right-6 sm:top-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#D43B28]" />
          <span>PESAN TEMPLATE</span>
          <span className="hidden text-[#2146B8] sm:inline">· Rp69.000</span>
        </button>
      )}

      {/* =====================================================================
          00. OPENING PORCELAIN-ARCH COVER GATE
         ===================================================================== */}
      {!opened && (
        <section
          role="dialog"
          aria-modal="true"
          aria-label={`Sampul undangan ${d.brideName} dan ${d.groomName}`}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && opening) {
              setOpened(true);
              setOpening(false);
            }
          }}
          className={`langit-cover-gate fixed inset-0 z-[65] flex h-[100svh] items-center justify-center overflow-hidden bg-[#162244] px-4 py-14 sm:px-8 ${
            opening ? 'is-opening' : ''
          }`}
        >
          <img
            src={`${ASSET_BASE}/sky-porcelain-clouds.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(247,248,252,0.25) 0%, rgba(22,34,68,0.62) 72%, rgba(16,26,56,0.86) 100%)',
            }}
          />

          {/* Centered Chamfered Porcelain Gate */}
          <div className="langit-chamfer relative z-10 flex max-h-[calc(100svh-5rem)] w-full max-w-[460px] flex-col items-center overflow-y-auto bg-[#F7F8FC]/95 px-[clamp(1.25rem,4vw,2.5rem)] py-[clamp(1.75rem,4vh,2.75rem)] text-center text-[#162244] shadow-[0_32px_90px_-18px_rgba(12,20,46,0.65)] backdrop-blur-md">
            <div
              aria-hidden="true"
              className="langit-chamfer-sm pointer-events-none absolute inset-3 border border-[#2146B8]/25"
            />
            <DelftCornerFlourish className="absolute left-4 top-4" />
            <DelftCornerFlourish className="absolute right-4 top-4 rotate-90" />

            <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#2146B8]">
              Undangan Pernikahan
            </p>

            <DelftCrestDivider className="my-3.5" />

            <h1 className="langit-serif mt-1 text-[clamp(2.45rem,9.5vw,4.35rem)] font-normal leading-[0.86] tracking-[-0.03em] text-[#162244]">
              <span className="block">{d.brideName}</span>
              <span className="my-1 block text-[0.46em] italic text-[#D43B28]">&amp;</span>
              <span className="block">{d.groomName}</span>
            </h1>

            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#162244]/75">
              {d.eventDateFormatted} <span className="mx-1.5 text-[#D43B28]">✦</span> {d.city}
            </p>

            {!guestParams.isNoTamu && (
              <div className="mt-5 w-full border-y border-[#2146B8]/20 bg-[#EEF1F8]/70 px-4 py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#2146B8]/85">
                  Kepada Yth.
                </p>
                <p className="langit-serif mt-0.5 break-words text-xl font-medium text-[#162244] sm:text-2xl">
                  {guestParams.displayName}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenInvitation}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#B99156] bg-[#D43B28] px-7 py-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F7F8FC] shadow-[0_14px_30px_-10px_rgba(212,59,40,0.6)] transition-all hover:bg-[#B82D1C] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2146B8] cursor-pointer"
            >
              <span>Buka Undangan</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </section>
      )}

      {/* =====================================================================
          DESKTOP FLOATING VERTICAL RIGHT-SIDE GLAZED PORCELAIN RAIL
         ===================================================================== */}
      <nav
        aria-label="Navigasi Bab Undangan"
        className={`fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#2146B8]/25 px-2 py-3.5 shadow-[0_18px_42px_-16px_rgba(22,34,68,0.28)] backdrop-blur-md transition-opacity duration-700 lg:flex ${
          opened || opening ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ backgroundColor: 'rgba(247, 248, 252, 0.90)' }}
      >
        {chapters.map((chapter, idx) => {
          const isActive = activeChapter === idx;
          const IconComponent = chapter.Icon;
          const num = String(idx + 1).padStart(2, '0');
          return (
            <button
              key={chapter.target}
              type="button"
              onClick={() => handleScrollTo(chapter.target, idx)}
              aria-label={`${num} · ${chapter.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`group relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2146B8] cursor-pointer ${
                isActive
                  ? 'border-[#2146B8]/40 bg-[#2146B8]/10 text-[#2146B8]'
                  : 'border-transparent text-[#162244]/55 hover:border-[#2146B8]/25 hover:text-[#2146B8]'
              }`}
            >
              <IconComponent size={15} strokeWidth={1.7} />
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 top-0.5 h-2 w-2 rounded-full bg-[#D43B28] ring-2 ring-[#F7F8FC]"
                />
              )}
              <span
                role="tooltip"
                className="pointer-events-none absolute right-12 whitespace-nowrap rounded-sm border border-[#2146B8]/25 bg-[#F7F8FC]/96 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#162244] opacity-0 shadow-lg backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <span className="text-[#D43B28]">{num}</span> · {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          MOBILE FLOATING GLAZED PORCELAIN CAPSULE DOCK
         ===================================================================== */}
      <nav
        aria-label="Navigasi Undangan Mobile"
        className={`fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#2146B8]/25 px-2 py-1.5 shadow-[0_18px_40px_-14px_rgba(22,34,68,0.28)] backdrop-blur-md transition-opacity duration-700 lg:hidden ${
          opened || opening ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ backgroundColor: 'rgba(247, 248, 252, 0.92)' }}
      >
        {chapters.slice(0, 6).map((chapter, idx) => {
          const isActive = activeChapter === idx;
          const IconComponent = chapter.Icon;
          return (
            <button
              key={chapter.target}
              type="button"
              onClick={() => handleScrollTo(chapter.target, idx)}
              aria-label={chapter.label}
              aria-current={isActive ? 'true' : undefined}
              className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                isActive ? 'text-[#2146B8]' : 'text-[#162244]/55 hover:text-[#2146B8]'
              }`}
            >
              <IconComponent size={16} strokeWidth={1.7} />
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-[#D43B28]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          PURE GROOVED COBALT PORCELAIN & GOLD VINYL DISC (No badge, no icon)
         ===================================================================== */}
      <div
        className={`fixed bottom-20 right-4 z-30 transition-opacity duration-700 lg:bottom-7 lg:left-7 lg:right-auto ${
          opened || opening ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={handleToggleVinyl}
          aria-label={playing ? 'Jeda musik latar' : 'Putar musik latar'}
          aria-pressed={playing}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-[#B99156]/60 bg-[#162244]/95 p-1.5 shadow-[0_16px_36px_-12px_rgba(16,26,56,0.65)] transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B99156] cursor-pointer sm:h-16 sm:w-16"
        >
          <span
            aria-hidden="true"
            className={`langit-vinyl-disc block h-full w-full rounded-full border border-[#DEC098]/35 shadow-inner ${
              playing ? 'is-spinning' : ''
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#162244] ring-1 ring-[#F7F8FC]/80"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className={`langit-tonearm pointer-events-none absolute -top-1 -right-1 h-9 w-9 drop-shadow sm:h-10 sm:w-10 ${
              playing ? 'is-engaged' : 'is-lifted'
            }`}
          >
            <circle cx="31" cy="8" r="4" fill="#B99156" stroke="#F7F8FC" strokeWidth="0.9" />
            <circle cx="31" cy="8" r="1.5" fill="#162244" />
            <path
              d="M31 8 L25 22 L17 28"
              fill="none"
              stroke="#DEC098"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="14.2"
              y="26.8"
              width="4.5"
              height="2.6"
              rx="0.6"
              transform="rotate(-34 16.5 28)"
              fill="#B99156"
              stroke="#162244"
              strokeWidth="0.5"
            />
          </svg>
        </button>
      </div>

      {/* Main Content — NO ancestor transform so position:fixed parallax windows lock cleanly */}
      <main>
        {/* ===================================================================
            01. HERO — Celestial Sky Horizon & Dual-Plate Delft Porcelain Art
           =================================================================== */}
        <section
          id="langit-home"
          className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#F7F8FC] px-4 pb-[clamp(2.25rem,5vh,4rem)] pt-[clamp(4.25rem,8vh,5.5rem)] sm:px-10 lg:px-16 lg:pr-24"
        >
          {/* Upper Celestial Sky Wash bleeding gently into porcelain alabaster */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[62svh]">
            <img
              src={`${ASSET_BASE}/sky-porcelain-clouds.webp`}
              alt=""
              fetchPriority="high"
              className="h-full w-full object-cover object-top opacity-75"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(247,248,252,0.18) 0%, rgba(247,248,252,0.52) 55%, #F7F8FC 100%)',
              }}
            />
          </div>

          {/* Delft Cobalt Double-Hairline Architectural Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 -z-10 border border-[#2146B8]/18 sm:inset-6"
          />
          <DelftCornerFlourish className="absolute left-3 top-3 sm:left-6 sm:top-6" />
          <DelftCornerFlourish className="absolute right-3 top-3 rotate-90 sm:right-6 sm:top-6" />

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between">
            {/* Top Editorial Ledger */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2146B8]/22 pb-3 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#162244]">
              <span>Langit Porselen · {d.city}</span>
              <span className="text-[#2146B8]">{dottedDate}</span>
            </div>

            {/* Center Composition: Editorial Typography + Dual-Layer Chamfered Porcelain Plates */}
            <div className="my-auto grid items-center gap-[clamp(1.75rem,4vh,3.25rem)] py-[clamp(1rem,3vh,2.25rem)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#D43B28]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#D43B28]" />
                  <span>Walimatul Ursy</span>
                </p>

                <h2 className="langit-serif mt-3 text-[clamp(2.85rem,9.5vw,5.75rem)] font-normal leading-[0.84] tracking-[-0.035em] text-[#162244]">
                  <span className="block">{d.brideName}</span>
                  <span className="my-1.5 block pl-4 text-[0.46em] italic text-[#D43B28]">
                    &amp; {d.groomName}
                  </span>
                </h2>

                <p className="mt-5 max-w-md text-sm leading-7 text-[#162244]/82 sm:text-[15px]">
                  Dengan memohon rahmat serta ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
                  untuk menghadiri perayaan ikatan suci kami pada{' '}
                  <strong className="font-semibold text-[#162244]">
                    {d.eventDateFormatted}
                  </strong>{' '}
                  di {d.city}.
                </p>

                {/* UNBOXED Editorial Sundial Countdown ("Horizon Waktu") */}
                <div className="mt-8 border-y border-[#2146B8]/25 py-4">
                  <p className="mb-2.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2146B8]">
                    Horizon Waktu Menuju Hari Bahagia
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:gap-x-6">
                    {[
                      { value: countdown.days, label: 'hari' },
                      { value: countdown.hours, label: 'jam' },
                      { value: countdown.mins, label: 'menit' },
                      { value: countdown.secs, label: 'detik' },
                    ].map((unit, idx) => (
                      <React.Fragment key={unit.label}>
                        <div className="inline-flex items-baseline gap-1.5">
                          <span className="langit-serif tabular-nums text-3xl font-medium italic leading-none text-[#162244] sm:text-5xl">
                            {unit.value}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2146B8]">
                            {unit.label}
                          </span>
                        </div>
                        {idx < 3 && (
                          <span aria-hidden="true" className="text-xs text-[#D43B28]">
                            ✦
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* Signature Dual-Layer Delft Porcelain Art Composition (NO single arch card!) */}
              <div className="relative mx-auto w-full max-w-[min(86vw,380px)] pb-5 pr-3 sm:pb-7 sm:pr-5 lg:max-w-[min(34vw,420px)]">
                {/* Primary Chamfered Octagonal Ceramic Plate */}
                <div className="langit-chamfer relative bg-white p-2.5 shadow-[0_28px_70px_-24px_rgba(22,34,68,0.28)] ring-1 ring-[#2146B8]/25">
                  <div className="langit-chamfer-sm relative aspect-[4/5] max-h-[54svh] overflow-hidden bg-[#EEF1F8]">
                    {customHeroImage ? (
                      <img
                        src={customHeroImage}
                        alt={`Potret ${d.brideName} dan ${d.groomName}`}
                        fetchPriority="high"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <img
                        src={`${ASSET_BASE}/porcelain-poppy-vase.webp`}
                        alt={`Vas porselen biru Delft dan bunga poppy ${d.brideName} dan ${d.groomName}`}
                        fetchPriority="high"
                        className="h-full w-full object-cover object-center"
                      />
                    )}
                  </div>
                </div>

                {/* Overlapping Offset Ceramic Tile Cameo */}
                <div className="langit-chamfer-sm absolute -bottom-2 right-0 w-32 bg-white p-1.5 shadow-[0_20px_44px_-16px_rgba(22,34,68,0.38)] ring-1 ring-[#B99156]/55 sm:w-40">
                  <div className="aspect-square overflow-hidden bg-[#EEF1F8]">
                    {customHeroImage ? (
                      <img
                        src={`${ASSET_BASE}/porcelain-poppy-vase.webp`}
                        alt="Ornamen vas porselen bunga poppy"
                        className="h-full w-full object-cover"
                      />
                    ) : isTypographyPure ? (
                      <PorcelainBotanicalCrest
                        monogram={`${brideInitial}&${groomInitial}`}
                        label="Monogram"
                      />
                    ) : (
                      <img
                        src={`${ASSET_BASE}/sky-porcelain-clouds.webp`}
                        alt="Awan porselen biru"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>

                {/* Poppy Vermilion Kiln Seal Stamp */}
                <div
                  aria-hidden="true"
                  className="absolute -left-2 top-6 flex h-16 w-16 flex-col items-center justify-center rounded-full border border-[#DEC098] bg-[#D43B28] text-center text-[#F7F8FC] shadow-lg sm:-left-5"
                >
                  <span className="text-[7px] font-bold uppercase tracking-[0.2em]">Kiln Seal</span>
                  <span className="langit-serif text-sm font-semibold leading-tight">
                    {brideInitial}·{groomInitial}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            02. AYAT & DOA — 100% Transparent Over Living Flowing Silk Video
           =================================================================== */}
        <section
          id="langit-ayat"
          className="relative isolate flex min-h-[72svh] items-center justify-center overflow-hidden border-y border-[#2146B8]/18 bg-[#EEF1F8] px-5 py-[clamp(4.5rem,10vh,8rem)] sm:min-h-[82svh] sm:px-10 lg:px-16 lg:pr-24"
        >
          <video
            src="/videos/langit-porselen-silk.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                'linear-gradient(180deg, rgba(247,248,252,0.62) 0%, rgba(247,248,252,0.34) 50%, rgba(247,248,252,0.66) 100%), radial-gradient(circle at 50% 50%, rgba(247,248,252,0.38) 0%, transparent 72%)',
            }}
          />

          {/* Pure Transparent Foreground Typography — NO card, NO white box, NO blur box */}
          <div
            data-langit-reveal
            className="langit-reveal mx-auto max-w-3xl bg-transparent px-2 text-center"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#2146B8]">
              Doa &amp; Harapan
            </p>
            <DelftCrestDivider className="my-5" />
            <blockquote className="langit-serif text-2xl font-normal italic leading-[1.45] text-[#162244] drop-shadow-[0_1px_12px_rgba(247,248,252,0.95)] sm:text-4xl sm:leading-[1.35]">
              “{d.quoteText}”
            </blockquote>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D43B28]">
              — {d.quoteSource} —
            </p>
            <DelftCrestDivider className="mt-6" />
          </div>
        </section>

        {/* ===================================================================
            03. MEMPELAI — Delft Triptych Uniting Bride, White Orchids & Groom
           =================================================================== */}
        <section
          id="langit-couple"
          className="langit-porcelain-grain flex min-h-[100svh] flex-col justify-center bg-[#F7F8FC] px-5 py-[clamp(4rem,8vh,7rem)] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto max-w-6xl">
            <div data-langit-reveal className="langit-reveal text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D43B28]">
                Mempelai Berbahagia
              </p>
              <h2 className="langit-serif mt-3 text-[clamp(2.1rem,5vw,3.35rem)] font-normal text-[#162244]">
                Dua Nama dalam Satu Doa
              </h2>
              <DelftCrestDivider className="mt-5" />
            </div>

            <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1fr_220px_1fr] lg:gap-8">
              {/* Mempelai Wanita */}
              <article
                data-langit-reveal
                className="langit-reveal flex flex-col items-center text-center"
              >
                <div className="langit-chamfer w-full max-w-[320px] bg-white p-2.5 shadow-[0_22px_55px_-26px_rgba(22,34,68,0.25)] ring-1 ring-[#B99156]/45">
                  {!isTypographyPure && brideImage ? (
                    <div className="langit-chamfer-sm aspect-[3/4] overflow-hidden bg-[#EEF1F8]">
                      <img
                        src={brideImage}
                        alt={d.brideFullName}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <PorcelainBotanicalCrest
                      monogram={brideInitial}
                      label="Mempelai Wanita"
                    />
                  )}
                </div>

                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.28em] text-[#2146B8]">
                  Mempelai Wanita
                </p>
                <h3 className="langit-serif mt-2 text-3xl font-normal text-[#162244] sm:text-4xl">
                  {d.brideFullName}
                </h3>
                <p className="mt-2.5 max-w-xs text-xs leading-6 text-[#162244]/75 sm:text-sm">
                  {d.brideParents}
                </p>
                {d.brideInstagram && (
                  <p className="mt-2 text-xs font-medium text-[#D43B28]">
                    @{d.brideInstagram.replace(/^@/, '')}
                  </p>
                )}
              </article>

              {/* Center Ornamental Silk & White Orchids Ceramic Triptych Plate */}
              <div
                data-langit-reveal
                className="langit-reveal langit-delay-1 mx-auto flex flex-col items-center"
              >
                <div className="h-8 w-px bg-[#2146B8]/25 lg:hidden" />
                <div className="langit-chamfer-sm w-44 bg-white p-2 shadow-[0_20px_48px_-22px_rgba(22,34,68,0.24)] ring-1 ring-[#2146B8]/22 lg:w-full">
                  <div className="aspect-[3/4] overflow-hidden bg-[#EEF1F8]">
                    <img
                      src={`${ASSET_BASE}/silk-white-orchids.webp`}
                      alt="Sutra putih dan anggrek Phalaenopsis"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <p className="langit-serif mt-3 text-xl italic text-[#D43B28]">
                  {brideInitial} &amp; {groomInitial}
                </p>
                <div className="h-8 w-px bg-[#2146B8]/25 lg:hidden" />
              </div>

              {/* Mempelai Pria */}
              <article
                data-langit-reveal
                className="langit-reveal langit-delay-2 flex flex-col items-center text-center"
              >
                <div className="langit-chamfer w-full max-w-[320px] bg-white p-2.5 shadow-[0_22px_55px_-26px_rgba(22,34,68,0.25)] ring-1 ring-[#B99156]/45">
                  {!isTypographyPure && groomImage ? (
                    <div className="langit-chamfer-sm aspect-[3/4] overflow-hidden bg-[#EEF1F8]">
                      <img
                        src={groomImage}
                        alt={d.groomFullName}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <PorcelainBotanicalCrest
                      monogram={groomInitial}
                      label="Mempelai Pria"
                    />
                  )}
                </div>

                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.28em] text-[#2146B8]">
                  Mempelai Pria
                </p>
                <h3 className="langit-serif mt-2 text-3xl font-normal text-[#162244] sm:text-4xl">
                  {d.groomFullName}
                </h3>
                <p className="mt-2.5 max-w-xs text-xs leading-6 text-[#162244]/75 sm:text-sm">
                  {d.groomParents}
                </p>
                {d.groomInstagram && (
                  <p className="mt-2 text-xs font-medium text-[#D43B28]">
                    @{d.groomInstagram.replace(/^@/, '')}
                  </p>
                )}
              </article>
            </div>
          </div>
        </section>

        {/* ===================================================================
            04A. KISAH CINTA — Editorial Delft Meridian Timeline
           =================================================================== */}
        {storyChapters.length > 0 && (
          <section
            id="langit-story"
            className="flex min-h-[85svh] flex-col justify-center border-t border-[#2146B8]/15 bg-[#EEF1F8] px-5 py-[clamp(4rem,8vh,6.75rem)] sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-4xl">
              <div data-langit-reveal className="langit-reveal text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#2146B8]">
                  Jejak Perjalanan
                </p>
                <h2 className="langit-serif mt-3 text-4xl font-normal text-[#162244] sm:text-5xl">
                  Kisah Kami
                </h2>
                <DelftCrestDivider className="mt-5" />
              </div>

              <div className="relative mt-14 space-y-8 border-l border-[#2146B8]/25 pl-6 sm:pl-10">
                {storyChapters.map((item, idx) => (
                  <article
                    key={`${item.chapter}-${idx}`}
                    data-langit-reveal
                    className={`langit-reveal ${
                      idx === 1 ? 'langit-delay-1' : idx === 2 ? 'langit-delay-2' : ''
                    } relative border-b border-[#2146B8]/15 pb-8 last:border-b-0 last:pb-0`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-1.5 flex h-2.5 w-2.5 rotate-45 bg-[#D43B28] ring-4 ring-[#EEF1F8] sm:-left-[45px]"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="langit-serif text-3xl italic text-[#2146B8]">
                        Bab {item.chapter}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D43B28]">
                        {item.date}
                      </span>
                    </div>
                    <h3 className="langit-serif mt-2 text-2xl font-medium leading-snug text-[#162244] sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 max-w-2xl text-xs leading-7 text-[#162244]/80 sm:text-sm">
                      {item.story}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            04B. GALERI MEMPELAI — Strictly Couple Photos (Omitted if empty/pure)
           =================================================================== */}
        {galleryImages.length > 0 && (
          <section
            id="langit-gallery"
            className="flex min-h-[85svh] flex-col justify-center border-t border-[#2146B8]/15 bg-[#F7F8FC] px-5 py-[clamp(4rem,8vh,6.5rem)] sm:px-10 lg:px-16 lg:pr-24"
          >
            <div className="mx-auto max-w-6xl">
              <div
                data-langit-reveal
                className="langit-reveal flex flex-col items-center justify-between gap-4 border-b border-[#2146B8]/20 pb-6 text-center sm:flex-row sm:text-left"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D43B28]">
                    Kurasi Potret
                  </p>
                  <h2 className="langit-serif mt-1.5 text-3xl font-normal text-[#162244] sm:text-4xl">
                    Galeri Momen Bahagia
                  </h2>
                </div>
                <p className="max-w-sm text-xs leading-6 text-[#162244]/72">
                  Rekaman jejak kasih dan kebersamaan yang mengantar kami menuju hari istimewa.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
                {galleryImages.map((src, idx) => (
                  <figure
                    key={`${src}-${idx}`}
                    data-langit-reveal
                    className={`langit-reveal ${
                      idx % 2 === 1 ? 'langit-delay-1 lg:mt-8' : ''
                    } flex flex-col bg-white p-2 shadow-[0_18px_40px_-24px_rgba(22,34,68,0.22)] ring-1 ring-[#2146B8]/20`}
                  >
                    <div className="langit-chamfer-sm aspect-[3/4] overflow-hidden bg-[#EEF1F8]">
                      <img
                        src={src}
                        alt={`Galeri ${d.brideName} dan ${d.groomName} ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                    <figcaption className="mt-2.5 flex items-center justify-between px-1 text-[9px] font-bold uppercase tracking-[0.22em] text-[#2146B8]">
                      <span>Plat {String(idx + 1).padStart(2, '0')}</span>
                      <span className="text-[#D43B28]">✦</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================
            05. PRASASTI WAKTU & KONSERVATORI — Stationary Parallax #1 + Asymmetric Diptych Folio
           =================================================================== */}
        <section
          id="langit-event"
          className="langit-window-fixed flex min-h-[100svh] flex-col justify-center bg-[#162244] px-5 py-[clamp(4.5rem,9vh,7.5rem)] text-[#F7F8FC] sm:px-10 lg:px-16 lg:pr-24"
        >
          <img
            src={`${ASSET_BASE}/orchid-conservatory.webp`}
            alt=""
            aria-hidden="true"
            className="langit-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{ backgroundColor: 'rgba(22, 34, 68, 0.58)' }}
          />

          <div className="relative z-10 mx-auto max-w-6xl">
            <div data-langit-reveal className="langit-reveal text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#DEC098]">
                Prasasti Waktu &amp; Konservatori
              </p>
              <h2 className="langit-serif mt-3 text-4xl font-normal text-[#F7F8FC] sm:text-5xl lg:text-6xl">
                Waktu &amp; Tempat Perayaan
              </h2>
              <DelftCrestDivider light className="mt-5" />
            </div>

            {/* Asymmetric Delft Ceramic Diptych Folio (NO 2 side-by-side white cards!) */}
            <div className="mt-14 grid items-stretch gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
              {/* Left Architectural Plate */}
              <div
                data-langit-reveal
                className="langit-reveal flex flex-col justify-between border border-[#B99156]/55 bg-[#162244]/78 p-6 backdrop-blur-md sm:p-8"
              >
                <div>
                  <div className="langit-chamfer-sm aspect-[4/3] overflow-hidden border border-[#DEC098]/35 bg-[#101A38]">
                    <img
                      src={`${ASSET_BASE}/orchid-conservatory.webp`}
                      alt="Konservatori anggrek putih"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-6 border-t border-[#B99156]/35 pt-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#DEC098]">
                      Tanggal Perayaan
                    </p>
                    <p className="langit-serif mt-1.5 text-3xl font-normal text-[#F7F8FC]">
                      {d.eventDateFormatted}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#F7F8FC]/75">
                      {d.city}
                    </p>
                  </div>
                </div>

                <a
                  href={mapHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#DEC098] bg-[#D43B28] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F7F8FC] shadow-lg transition-colors hover:bg-[#B82D1C] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#DEC098]"
                >
                  <MapPin size={15} />
                  <span>Buka Peta Lokasi</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>

              {/* Right Continuous Unified Delft Porcelain Itinerary Tablet */}
              <div
                data-langit-reveal
                className="langit-reveal langit-delay-1 langit-chamfer relative flex flex-col justify-center bg-[#F7F8FC]/96 p-8 text-[#162244] shadow-[0_32px_80px_-24px_rgba(12,20,46,0.7)] sm:p-12"
              >
                <DelftCornerFlourish className="absolute left-4 top-4" />
                <DelftCornerFlourish className="absolute right-4 top-4 rotate-90" />

                <div className="relative space-y-8 border-l-2 border-[#2146B8]/30 pl-6 sm:pl-8">
                  {/* Babak I: Akad Nikah */}
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#F7F8FC] bg-[#2146B8] sm:-left-[39px]"
                    />
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D43B28]">
                      Babak I · Prosesi Sakral
                    </p>
                    <h3 className="langit-serif mt-1 text-3xl font-medium text-[#162244]">
                      Akad Nikah
                    </h3>
                    <p className="langit-serif mt-2 text-2xl italic text-[#2146B8]">
                      {d.akadTime}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#162244]">{d.akadVenue}</p>
                    <p className="text-xs text-[#162244]/70">{d.city}</p>
                  </div>

                  <div className="h-px w-full bg-[#2146B8]/18" />

                  {/* Babak II: Resepsi Pernikahan */}
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#F7F8FC] bg-[#D43B28] sm:-left-[39px]"
                    />
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D43B28]">
                      Babak II · Ramah Tamah
                    </p>
                    <h3 className="langit-serif mt-1 text-3xl font-medium text-[#162244]">
                      Resepsi Pernikahan
                    </h3>
                    <p className="langit-serif mt-2 text-2xl italic text-[#2146B8]">
                      {d.resepsiTime}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#162244]">{d.resepsiVenue}</p>
                    <p className="text-xs text-[#162244]/70">{d.city}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            06. BEJANA TANDA KASIH — Ceramic Still-Life & Delft Keepsake Slips
           =================================================================== */}
        <section
          id="langit-gift"
          className="langit-porcelain-grain flex min-h-[90svh] flex-col justify-center bg-[#F7F8FC] px-5 py-[clamp(4rem,8vh,7rem)] sm:px-10 lg:px-16 lg:pr-24"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
              {/* Left Ceramic Vessel Still-Life Wing */}
              <div data-langit-reveal className="langit-reveal mx-auto w-full max-w-[min(84vw,360px)] lg:max-w-none">
                <div className="langit-chamfer bg-white p-2.5 shadow-[0_24px_60px_-26px_rgba(22,34,68,0.25)] ring-1 ring-[#B99156]/45">
                  <div className="langit-chamfer-sm aspect-[4/5] overflow-hidden bg-[#EEF1F8]">
                    <img
                      src={`${ASSET_BASE}/olive-shadow-plaster.webp`}
                      alt="Bejana keramik dan ranting zaitun"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Right Porcelain Keepsake Ledger Folio */}
              <div>
                <div data-langit-reveal className="langit-reveal">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#2146B8]">
                    Bejana Tanda Kasih
                  </p>
                  <h2 className="langit-serif mt-3 text-4xl font-normal text-[#162244] sm:text-5xl">
                    Hadiah &amp; Doa Restu
                  </h2>
                  <p className="mt-4 max-w-xl text-xs leading-7 text-[#162244]/78 sm:text-sm">
                    Kehadiran dan doa restu Anda merupakan karunia terindah bagi kami. Apabila
                    berkenan mengirimkan tanda kasih, dapat disalurkan melalui lembaran rekening
                    berikut:
                  </p>
                </div>

                <div className="mt-8 space-y-4">
                  {bankAccounts.map((acc, idx) => {
                    const key = `bank-${idx}`;
                    const isCopied = copiedKey === key;
                    return (
                      <div
                        key={key}
                        data-langit-reveal
                        className="langit-reveal langit-chamfer-sm relative flex flex-col justify-between gap-4 border border-[#2146B8]/25 bg-white px-6 py-5 shadow-[0_16px_40px_-24px_rgba(22,34,68,0.2)] sm:flex-row sm:items-center"
                      >
                        <DelftCornerFlourish className="absolute left-2 top-2 scale-75" />
                        <div className="pl-2">
                          <span className="inline-block border-b border-[#D43B28]/40 pb-0.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#D43B28]">
                            {acc.bank}
                          </span>
                          <p className="langit-serif tabular-nums mt-2 text-2xl font-medium tracking-wide text-[#162244] sm:text-3xl">
                            {acc.number}
                          </p>
                          <p className="mt-1 text-xs text-[#162244]/72">a.n. {acc.holder}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyAccount(acc.number, key)}
                          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#2146B8]/35 bg-[#EEF1F8] px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#162244] transition-colors hover:bg-[#2146B8] hover:text-white cursor-pointer"
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={14} />}
                          <span>{isCopied ? 'Tersalin' : 'Salin Nomor'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {qrisImage && (
                  <div className="mt-6 inline-flex items-center gap-5 border border-[#B99156]/50 bg-white p-4 shadow-sm">
                    <img
                      src={qrisImage}
                      alt="QRIS Tanda Kasih"
                      loading="lazy"
                      className="h-28 w-28 object-contain"
                    />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#2146B8]">
                        Pindai QRIS
                      </p>
                      <p className="mt-1 max-w-[18ch] text-xs text-[#162244]/72">
                        Tersedia untuk pembayaran instan via QRIS.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            INTERLUDE — Stationary Viewport-Locked Kintsugi Marble Parallax #2
           =================================================================== */}
        <section
          aria-hidden="true"
          className="langit-window-fixed flex min-h-[38svh] items-center justify-center bg-[#101A38] px-5 py-16 text-center text-[#F7F8FC]"
        >
          <img
            src={`${ASSET_BASE}/obsidian-marble-sculpture.webp`}
            alt=""
            className="langit-window-media-fixed"
          />
          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{ backgroundColor: 'rgba(16, 26, 56, 0.72)' }}
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#DEC098]">
              {d.brideName} &amp; {d.groomName}
            </p>
            <p className="langit-serif mt-3 text-3xl italic text-[#F7F8FC] sm:text-4xl">
              “Setiap doa yang terucap adalah jejak cahaya di langit porselen kami.”
            </p>
          </div>
        </section>

        {/* ===================================================================
            07. LEMBAR DOA LANGIT PORSELEN — Luminous Sky-Porcelain & Cyanotype RSVP
           =================================================================== */}
        <section
          id="langit-rsvp"
          className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#EEF2FA] px-5 py-[clamp(4.5rem,8vh,7rem)] text-[#162244] sm:px-10 lg:px-16 lg:pr-24"
        >
          {/* Decorative Cyanotype Botanical Margin Plates */}
          <img
            src={`${ASSET_BASE}/cyanotype-botanical.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 top-6 h-56 w-44 rotate-[-8deg] object-cover opacity-15 mix-blend-multiply sm:h-72 sm:w-56 sm:opacity-20"
          />
          <img
            src={`${ASSET_BASE}/cyanotype-botanical.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-10 h-56 w-44 rotate-[10deg] object-cover opacity-15 mix-blend-multiply sm:h-72 sm:w-56 sm:opacity-20"
          />

          <div className="relative z-10 mx-auto max-w-5xl">
            <div data-langit-reveal className="langit-reveal text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#2146B8]">
                Lembar Doa Langit Porselen
              </p>
              <h2 className="langit-serif mt-3 text-4xl font-normal text-[#162244] sm:text-5xl">
                Kehadiran &amp; Ucapan Restu
              </h2>
              <DelftCrestDivider className="mt-5" />
            </div>

            {/* Inline Porcelain Tally Ribbon (NO 3 boxy stat cards!) */}
            <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-[#2146B8]/22 py-4 text-center">
              {[
                { label: 'Hadir', value: visibleRsvpCounts.hadir, dot: '#2146B8' },
                { label: 'Masih Ragu', value: visibleRsvpCounts.ragu, dot: '#B99156' },
                { label: 'Berhalangan', value: visibleRsvpCounts.tidak, dot: '#D43B28' },
              ].map((stat, idx) => (
                <React.Fragment key={stat.label}>
                  <div className="inline-flex items-baseline gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: stat.dot }}
                    />
                    <span className="langit-serif tabular-nums text-3xl font-medium italic text-[#162244]">
                      {stat.value}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2146B8]">
                      {stat.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <span aria-hidden="true" className="hidden text-[#2146B8]/30 sm:inline">
                      |
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Bespoke Porcelain Stationery Form (Calligraphy ink lines + Glazed Pill Toggles) */}
            <form
              onSubmit={handleSubmit}
              data-langit-reveal
              className="langit-reveal langit-chamfer relative mx-auto mt-12 max-w-3xl bg-white p-7 shadow-[0_24px_64px_-26px_rgba(22,34,68,0.2)] ring-1 ring-[#2146B8]/20 sm:p-11"
            >
              <DelftCornerFlourish className="absolute left-3.5 top-3.5" />
              <DelftCornerFlourish className="absolute right-3.5 top-3.5 rotate-90" />

              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="langit-guest-name"
                    className="block text-[10px] font-bold uppercase tracking-[0.24em] text-[#2146B8]"
                  >
                    Nama Tamu
                  </label>
                  <input
                    id="langit-guest-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Tuliskan nama lengkap Anda"
                    className="mt-1 w-full border-0 border-b border-[#2146B8]/35 bg-transparent px-0 py-2.5 text-base text-[#162244] placeholder:text-[#162244]/35 focus:border-[#D43B28] focus:outline-none"
                  />
                </div>

                {/* Glazed Ceramic Pill Toggles for Kehadiran & Jumlah Tamu */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#2146B8]">
                      Konfirmasi Kehadiran
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Konfirmasi Kehadiran"
                      className="mt-2.5 flex flex-wrap gap-2"
                    >
                      {(['Hadir', 'Ragu', 'Berhalangan'] as const).map((option) => {
                        const active = attendance === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setAttendance(option)}
                            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#2146B8] bg-[#2146B8] text-white'
                                : 'border-[#2146B8]/25 bg-[#F7F8FC] text-[#162244] hover:border-[#2146B8]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#2146B8]">
                      Jumlah Tamu
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Jumlah Tamu"
                      className="mt-2.5 flex flex-wrap gap-2"
                    >
                      {['1', '2', '3', 'Keluarga'].map((opt) => {
                        const active = guestCount === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setGuestCount(opt)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#D43B28] bg-[#D43B28] text-white'
                                : 'border-[#2146B8]/25 bg-[#F7F8FC] text-[#162244] hover:border-[#2146B8]'
                            }`}
                          >
                            {opt === 'Keluarga' ? 'Keluarga' : `${opt} Orang`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="langit-wish"
                    className="block text-[10px] font-bold uppercase tracking-[0.24em] text-[#2146B8]"
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    id="langit-wish"
                    rows={3}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                    className="mt-1 w-full resize-none border-0 border-b border-[#2146B8]/35 bg-transparent px-0 py-2.5 text-base text-[#162244] placeholder:text-[#162244]/35 focus:border-[#D43B28] focus:outline-none"
                  />
                </div>

                {notice && (
                  <p
                    role="status"
                    className="border-l-2 border-[#D43B28] bg-[#EEF1F8] px-3.5 py-2.5 text-xs text-[#162244]"
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D43B28] px-7 py-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#F7F8FC] shadow-[0_12px_28px_-10px_rgba(212,59,40,0.5)] transition-colors hover:bg-[#B82D1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2146B8] cursor-pointer"
                >
                  <span>Kirim Konfirmasi &amp; Doa</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </form>

            {/* Hand-Numbered Delft Porcelain Wish Tiles */}
            <div className="mt-14">
              {entries.length === 0 ? (
                <div className="mx-auto max-w-xl border border-[#2146B8]/20 bg-white/80 p-8 text-center">
                  <p className="langit-serif text-2xl text-[#162244]">
                    Belum ada ucapan tertulis
                  </p>
                  <p className="mt-2 text-xs text-[#162244]/70">
                    Jadilah yang pertama menuliskan doa restu bagi {d.brideName} &amp;{' '}
                    {d.groomName}.
                  </p>
                </div>
              ) : (
                <div className="langit-wishes-scroll grid max-h-[540px] gap-5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {entries.map((entry, idx) => (
                    <article
                      key={`${entry.name}-${idx}`}
                      className="relative border border-[#2146B8]/22 bg-white p-5 shadow-[0_14px_34px_-22px_rgba(22,34,68,0.18)]"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-1.5 border border-[#2146B8]/10"
                      />
                      <div className="relative flex items-center justify-between gap-2 border-b border-[#2146B8]/12 pb-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF1F8] text-[10px] font-bold text-[#2146B8]">
                            {(entry.name.trim().charAt(0) || 'T').toUpperCase()}
                          </span>
                          <h4 className="langit-serif text-xl font-medium text-[#162244]">
                            {entry.name}
                          </h4>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D43B28]">
                          No. {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="langit-serif relative mt-3 whitespace-pre-line text-lg italic leading-relaxed text-[#162244]/85">
                        “{entry.message}”
                      </p>
                      {entry.time && (
                        <p className="relative mt-3 text-[10px] uppercase tracking-[0.16em] text-[#2146B8]/65">
                          {entry.time}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          08. PIRINGAN PENUTUP LANGIT PORSELEN — Celestial Sky & Medallion Finale
         ===================================================================== */}
      <footer className="relative isolate flex min-h-[75svh] flex-col justify-center overflow-hidden border-t border-[#B99156]/40 bg-[#162244] px-5 py-[clamp(4.5rem,9vh,7rem)] pb-40 text-center text-[#F7F8FC] sm:px-10 lg:px-16 lg:pb-20 lg:pr-24">
        <img
          src={`${ASSET_BASE}/sky-porcelain-clouds.webp`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(22,34,68,0.68) 0%, rgba(16,26,56,0.94) 80%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          {/* Circular Delft Porcelain Plate Medallion */}
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#DEC098]/70 bg-[#F7F8FC] p-2 shadow-[0_20px_50px_-15px_rgba(10,16,38,0.8)]">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed border-[#2146B8]/55">
              <span className="langit-serif text-3xl font-medium text-[#162244]">
                {brideInitial}
                <span className="mx-0.5 italic text-[#D43B28]">&amp;</span>
                {groomInitial}
              </span>
              <span className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.24em] text-[#2146B8]">
                {dottedDate}
              </span>
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-xl text-sm leading-7 text-[#F7F8FC]/85">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir untuk memberikan doa restu.
          </p>

          <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#DEC098]">
            Kami Yang Berbahagia
          </p>
          <p className="langit-serif mt-2 text-5xl font-normal text-[#F7F8FC] sm:text-6xl">
            {d.brideName} <span className="italic text-[#D43B28]">&amp;</span> {d.groomName}
          </p>

          <DelftCrestDivider light className="my-8" />

          <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#F7F8FC]/70">
            UNDANGAN DIGITAL OLEH{' '}
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noreferrer"
              className="text-[#DEC098] underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              SEKARSITI
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};
