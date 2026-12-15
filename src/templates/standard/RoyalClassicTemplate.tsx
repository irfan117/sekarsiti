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

const DEMO_DATA = {
  brideName: 'Tari',
  brideFullName: 'Tari Ayuningtyas, S.E.',
  brideParents: 'Putri dari Bapak H. Hendra Wijaya & Ibu Hj. Sofia Maharani',
  brideInstagram: '',
  groomName: 'Bima',
  groomFullName: 'Bima Sakti Prakoso, M.M.',
  groomParents: 'Putra dari Bapak Ir. Surya Prakoso & Ibu Ratna Kumala',
  groomInstagram: '',
  eventDateFormatted: 'Sabtu, 17 April 2027',
  countdownIsoDate: '2027-04-17T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Glasshouse & Masjid Agung Parahyangan',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'The Langham Heritage Courtyard',
  city: 'Jakarta',
  mapsUrl: 'https://maps.google.com/?q=The+Langham+Jakarta',
  quoteText:
    'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA (BCA)',
  accountNumber: '1234 5678 9012',
  accountHolder: 'Tari Ayuningtyas',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1370 0891 2345 6',
  secondaryAccountHolder: 'Bima Sakti Prakoso',
  songTitle: 'Serenade in Champagne Ivory',
};

const DEMO_STORY_CHAPTERS: Array<Pick<StoryChapterData, 'chapter' | 'title' | 'date' | 'story'>> = [
  {
    chapter: 'BAB I',
    date: 'Oktober 2023 · Jakarta',
    title: 'Pertemuan di Serambi Galeri',
    story:
      'Berawal dari percakapan hangat di sebuah pameran arsitektur klasik di Jakarta Pusat, dua langkah yang semula asing menemukan ritme bicara yang terasa akrab sejak sore pertama.',
  },
  {
    chapter: 'BAB II',
    date: 'Agustus 2025 · Bandung',
    title: 'Menumbuhkan Keyakinan dalam Doa',
    story:
      'Waktu mengajarkan kami bahwa ketenangan bukan berarti tanpa ujian, melainkan kesediaan untuk saling mendengar, merawat kesabaran, dan menyatukan harapan kedua keluarga.',
  },
  {
    chapter: 'BAB III',
    date: 'November 2026 · Jakarta',
    title: 'Lamaran & Janji Menuju Pelaminan',
    story:
      'Di hadapan kedua orang tua tercinta, niat baik itu diikrarkan secara resmi—membuka lembaran baru menuju ikatan suci pernikahan yang insyaAllah diridhai-Nya.',
  },
];

const DEMO_GALLERY_IMAGES = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
];

const DEMO_WISHES = [
  {
    name: 'Keluarga Besar dr. Aditya Pramono',
    message:
      'Selamat menempuh hidup baru untuk Tari & Bima. Semoga Allah SWT senantiasa melimpahkan keberkahan, ketenteraman, serta kebahagiaan yang teduh dalam rumah tangga kalian.',
    time: 'Baru saja',
  },
  {
    name: 'Nadia Kusuma & Suami',
    message:
      'Turut berbahagia sedalam-dalamnya! Semoga seluruh rangkaian acara berjalan khidmat dan menjadi awal perjalanan sakinah mawaddah warahmah.',
    time: '2 jam lalu',
  },
  {
    name: 'Rekan Divisi Treasury Jakarta',
    message:
      'Selamat berbahagia Tari dan Bima! Doa terbaik kami menyertai langkah baru kalian berdua menuju hari istimewa.',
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

const formatDottedDate = (isoDate: string, fallback: string): string => {
  const datePart = (isoDate || '').slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]} . ${parts[1]} . ${parts[0]}`;
  }
  return fallback;
};

const FleurDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => {
  const stroke = light ? '#DEC098' : '#B8895A';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span
        className="h-px w-12 sm:w-16"
        style={{ backgroundColor: light ? 'rgba(222,192,152,0.42)' : 'rgba(184,137,90,0.45)' }}
      />
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
        <path
          d="M9 1.5L11.2 6.8L16.5 9L11.2 11.2L9 16.5L6.8 11.2L1.5 9L6.8 6.8L9 1.5Z"
          stroke={stroke}
          strokeWidth="1"
        />
        <circle cx="9" cy="9" r="1.5" fill={stroke} />
      </svg>
      <span
        className="h-px w-12 sm:w-16"
        style={{ backgroundColor: light ? 'rgba(222,192,152,0.42)' : 'rgba(184,137,90,0.45)' }}
      />
    </div>
  );
};

export const RoyalClassicTemplate: React.FC<Props> = ({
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

  const brideInitial = (d.brideName.trim().charAt(0) || 'T').toUpperCase();
  const groomInitial = (d.groomName.trim().charAt(0) || 'B').toUpperCase();
  const dottedDate = useMemo(
    () => formatDottedDate(d.countdownIsoDate, d.eventDateFormatted),
    [d.countdownIsoDate, d.eventDateFormatted]
  );
  const eventStamp = useMemo(() => {
    const date = new Date(d.countdownIsoDate);
    if (!Number.isFinite(date.getTime())) return { day: '', monthYear: d.eventDateFormatted };
    return {
      day: new Intl.DateTimeFormat('id-ID', { day: '2-digit' }).format(date),
      monthYear: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date),
    };
  }, [d.countdownIsoDate, d.eventDateFormatted]);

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

  const heroImage = !isTypographyPure
    ? customData?.mediaSlots?.heroImage ||
      customData?.mediaSlots?.spotlightImage ||
      '/images/royal-classic/royal-european-arch.webp'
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
    const secondaryBank = isDemo ? DEMO_DATA.secondaryBankName : customData?.secondaryBankName;
    const secondaryNumber = isDemo
      ? DEMO_DATA.secondaryAccountNumber
      : customData?.secondaryAccountNumber;
    const secondaryHolder = isDemo
      ? DEMO_DATA.secondaryAccountHolder
      : customData?.secondaryAccountHolder;

    const list = [primary];
    if (secondaryBank || secondaryNumber) {
      list.push({
        bank: secondaryBank || 'Rekening Kedua',
        number: secondaryNumber || '',
        holder: secondaryHolder || d.groomFullName,
      });
    }
    return list.filter((item) => Boolean(item.bank || item.number));
  }, [customData, d.accountHolder, d.accountNumber, d.bankName, d.groomFullName, isDemo]);

  const chapters = useMemo(() => {
    const list: Array<{
      target: string;
      label: string;
      Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
    }> = [
      { target: '#royal-home', label: 'Pembuka', Icon: Home },
      { target: '#royal-ayat', label: 'Ayat Suci', Icon: BookOpen },
      { target: '#royal-couple', label: 'Mempelai', Icon: Heart },
    ];
    if (storyChapters.length > 0) {
      list.push({ target: '#royal-story', label: 'Kisah', Icon: Sparkles });
    } else if (galleryImages.length > 0) {
      list.push({ target: '#royal-gallery', label: 'Galeri', Icon: Images });
    }
    list.push(
      { target: '#royal-event', label: 'Acara', Icon: CalendarDays },
      { target: '#royal-gift', label: 'Hadiah', Icon: Gift },
      { target: '#royal-rsvp', label: 'RSVP & Doa', Icon: MessageCircle }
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
    days: '00',
    hours: '00',
    mins: '00',
    secs: '00',
  });

  const audioRef = useRef<HTMLAudioElement>(null);

  const baseRsvpCounts = useMemo(() => {
    if (!customData) {
      return { hadir: 48, ragu: 4, tidak: 2 };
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
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Royal Classic Ivory`;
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
        days: String(Math.floor(distance / 86400000)).padStart(2, '0'),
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
      document.querySelectorAll<HTMLElement>('[data-royal-reveal]')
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
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));

    const chapterObserver = new IntersectionObserver(
      (observations) => {
        observations.forEach((obs) => {
          if (!obs.isIntersecting) return;
          const found = sections.find((item) => item.node === obs.target);
          if (found) setActiveChapter(found.index);
        });
      },
      { threshold: 0, rootMargin: '-32% 0px -52% 0px' }
    );
    sections.forEach(({ node }) => chapterObserver.observe(node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters]);

  useEffect(() => {
    const media = Array.from(document.querySelectorAll<HTMLElement>('[data-royal-parallax]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactViewport = window.matchMedia('(max-width: 767px)');
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reducedMotion.matches || compactViewport.matches) {
        media.forEach((image) => image.style.setProperty('--royal-parallax-y', '0px'));
        return;
      }
      media.forEach((image) => {
        const section = image.parentElement;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
        const distanceFromCenter = rect.top + rect.height / 2 - window.innerHeight / 2;
        const offset = Math.max(-72, Math.min(72, distanceFromCenter * -0.12));
        image.style.setProperty('--royal-parallax-y', `${offset.toFixed(1)}px`);
      });
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    reducedMotion.addEventListener('change', requestUpdate);
    compactViewport.addEventListener('change', requestUpdate);
    update();

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      reducedMotion.removeEventListener('change', requestUpdate);
      compactViewport.removeEventListener('change', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
      media.forEach((image) => image.style.removeProperty('--royal-parallax-y'));
    };
  }, []);

  const handleOpenInvitation = () => {
    if (opening || opened) return;
    const audio = audioRef.current;
    if (audioUrl && audio) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      setPlaying(true);
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setOpened(true);
      return;
    }

    setOpening(true);
    window.setTimeout(() => {
      setOpened(true);
    }, 1150);
  };

  const handleToggleVinyl = async () => {
    const audio = audioRef.current;
    if (!audioUrl || !audio) {
      setPlaying((prev) => !prev);
      return;
    }
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const handleCopyAccount = async (accountNumber: string, key: string) => {
    if (!accountNumber) return;
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s/g, ''));
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2400);
    } catch {
      setNotice('Nomor rekening belum dapat disalin secara otomatis di perangkat ini.');
    }
  };

  const handleScrollTo = (selector: string, index: number) => {
    setActiveChapter(index);
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmitRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = formName.trim();
    const cleanWish = wish.trim();

    if (!cleanName || !cleanWish) {
      setNotice('Mohon lengkapi nama lengkap serta untaian doa Anda terlebih dahulu.');
      return;
    }

    const rsvpStatus =
      attendance === 'Ragu' ? 'ragu' : attendance === 'Berhalangan' ? 'tidak_hadir' : 'hadir';
    const counterKey: 'hadir' | 'ragu' | 'tidak' =
      attendance === 'Ragu' ? 'ragu' : attendance === 'Berhalangan' ? 'tidak' : 'hadir';
    const parsedCount = attendance === 'Berhalangan' ? 0 : Number.parseInt(guestCount, 10) || 1;

    if (isPublished && customData) {
      AdminStore.addRsvp(customData.id, {
        name: cleanName,
        attendance: rsvpStatus,
        count: parsedCount,
      });
      AdminStore.addGuestbook(customData.id, {
        name: cleanName,
        message: cleanWish,
      });
      setLocalRsvpCounts((prev) => ({ ...prev, [counterKey]: prev[counterKey] + 1 }));
      setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
      setWish('');
      setNotice('Terima kasih. Konfirmasi kehadiran dan doa restu Anda telah tercatat.');
      return;
    }

    if (isDemo) {
      setLocalRsvpCounts((prev) => ({ ...prev, [counterKey]: prev[counterKey] + 1 }));
      setEntries((prev) => [{ name: cleanName, message: cleanWish, time: 'Baru saja' }, ...prev]);
      setWish('');
      setNotice(
        'Pratinjau Katalog: Konfirmasi & doa ditampilkan secara lokal (tersimpan permanen saat undangan diterbitkan).'
      );
      return;
    }

    setNotice('Formulir RSVP dan buku tamu akan aktif setelah undangan resmi diterbitkan.');
  };

  return (
    <div className="royal-app min-h-screen bg-[#FAF6F0] text-[#231A16] selection:bg-[#DEC098]/40 selection:text-[#231A16]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .royal-app {
          --royal-ivory: #FAF6F0;
          --royal-parchment: #F3ECE1;
          --royal-stone: #E8DEC9;
          --royal-ink: #231A16;
          --royal-umber: #3D2E27;
          --royal-taupe: #7A685D;
          --royal-champagne: #B8895A;
          --royal-bronze: #8C6239;
          --royal-highlight: #DEC098;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .royal-serif {
          font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
        }

        .royal-paper-texture {
          background-image:
            radial-gradient(rgba(140, 98, 57, 0.055) 0.75px, transparent 0.75px),
            radial-gradient(rgba(35, 26, 22, 0.03) 0.6px, transparent 0.6px);
          background-size: 24px 24px, 16px 16px;
          background-position: 0 0, 8px 8px;
        }

        /* Scroll-linked images remain inside their normally scrolling sections. */
        .royal-window {
          position: relative;
          overflow: hidden;
        }

        .royal-window-media {
          position: absolute;
          top: -14%;
          left: 0;
          width: 100%;
          height: 128%;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
          transform: translate3d(0, var(--royal-parallax-y, 0px), 0) scale(1.045);
          will-change: transform;
        }

        /* Viewport-locked stationary window reveal for sections V & VII (iOS/Android/Desktop safe) */
        .royal-window-fixed {
          position: relative;
          clip-path: inset(0);
          -webkit-clip-path: inset(0);
        }

        .royal-window-media-fixed {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100lvh;
          object-fit: cover;
          pointer-events: none;
          z-index: 0;
        }

        /* Opening Couture Gate Transition */
        .royal-cover-gate {
          transition:
            transform 1.15s cubic-bezier(0.76, 0, 0.24, 1),
            opacity 1.05s cubic-bezier(0.76, 0, 0.24, 1);
          will-change: transform, opacity;
        }

        .royal-cover-meta { top: max(calc(env(safe-area-inset-top) + 3.5rem), 3.5rem); }
        .royal-cover-title {
          font-size: clamp(2.55rem, 10.8vw, 4.6rem);
          line-height: 0.76;
        }
        .royal-cover-message { max-width: 34ch; }
        .royal-cover-inner {
          padding-top: max(calc(env(safe-area-inset-top) + 5rem), 5.5rem);
          padding-bottom: max(calc(env(safe-area-inset-bottom) + 0.75rem), 1rem);
        }

        .royal-hero-meta { top: max(calc(env(safe-area-inset-top) + 3.5rem), 3.5rem); }
        .royal-hero-inner {
          padding-top: max(calc(env(safe-area-inset-top) + 5rem), 5.5rem);
          padding-bottom: max(calc(env(safe-area-inset-bottom) + 8rem), 9rem);
        }
        .royal-hero-title {
          font-size: clamp(2.55rem, 10.6vw, 4.85rem);
          line-height: 0.76;
        }
        .royal-hero-aside { row-gap: 0.65rem; }
        .royal-hero-date-stamp { width: 4rem; height: 4rem; }
        .royal-hero-action { min-height: 2.75rem; }

        @media (min-width: 768px) {
          .royal-hero-title { font-size: clamp(4.5rem, 8.5vw, 6.8rem); }
        }
        @media (min-width: 1024px) {
          .royal-hero-title { font-size: clamp(6rem, 9.4vw, 9.5rem); }
        }

        .royal-cover-gate.is-opening {
          transform: translate3d(0, -103%, 0);
          opacity: 0.96;
          pointer-events: none;
        }

        .royal-cover-plate {
          transition: transform 1.15s cubic-bezier(0.76, 0, 0.24, 1);
        }

        .royal-cover-gate.is-opening .royal-cover-plate {
          transform: scale(0.965) translate3d(0, -14px, 0);
        }

        /* Scroll Reveal Choreography — applied strictly on foreground leaf wrappers */
        .royal-reveal {
          opacity: 0;
          transform: translate3d(0, 22px, 0);
          transition:
            opacity 850ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 850ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .royal-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .royal-delay-1 {
          transition-delay: 100ms;
        }

        .royal-delay-2 {
          transition-delay: 200ms;
        }

        /* Pure Grooved Champagne & Espresso Vinyl */
        @keyframes royalVinylSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .royal-vinyl-disc {
          background:
            radial-gradient(circle at 50% 50%, #FAF6F0 0 8%, #B8895A 8.5% 27%, #8C6239 27.5% 30%, transparent 30.5%),
            conic-gradient(
              from 35deg,
              rgba(222, 192, 152, 0.24) 0deg,
              rgba(35, 26, 22, 0.04) 55deg,
              rgba(222, 192, 152, 0.2) 180deg,
              rgba(35, 26, 22, 0.04) 245deg,
              rgba(222, 192, 152, 0.24) 360deg
            ),
            repeating-radial-gradient(
              circle at 50% 50%,
              #231A16 0px,
              #231A16 2px,
              #3A2B24 2.6px,
              #1B1412 3.8px
            );
          animation: royalVinylSpin 8.5s linear infinite;
          animation-play-state: paused;
        }

        .royal-vinyl-disc.is-spinning {
          animation-play-state: running;
        }

        .royal-tonearm {
          transform-origin: 78% 20%;
          transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .royal-tonearm.is-engaged {
          transform: rotate(24deg);
        }

        .royal-tonearm.is-lifted {
          transform: rotate(-4deg);
        }

        /* Custom subtle scrollbar for wishes stream */
        .royal-wishes-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .royal-wishes-scroll::-webkit-scrollbar-track {
          background: rgba(250, 246, 240, 0.06);
        }
        .royal-wishes-scroll::-webkit-scrollbar-thumb {
          background: rgba(222, 192, 152, 0.38);
          border-radius: 9999px;
        }

        @media (prefers-reduced-motion: reduce) {
          .royal-app *,
          .royal-app *::before,
          .royal-app *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          .royal-reveal {
            opacity: 1 !important;
            transform: none !important;
          }
          .royal-window-media {
            transform: scale(1.02) !important;
            will-change: auto;
          }
        }

        @media (max-width: 767px) {
          .royal-window-media {
            top: -5%;
            height: 110%;
            transform: scale(1.025);
            will-change: auto;
          }
          .royal-app #royal-rsvp {
            padding-bottom: max(9rem, calc(env(safe-area-inset-bottom) + 8rem));
          }
          .royal-reveal { transform: translate3d(0, 16px, 0); }
        }

        @media (max-height: 650px) {
          .royal-cover-inner { padding-top: 5.25rem; padding-bottom: max(0.65rem, env(safe-area-inset-bottom)); }
          .royal-cover-title { font-size: clamp(2.05rem, 7.5vw, 3.25rem); }
          .royal-cover-message { display: none; }
          .royal-cover-main { gap: 0.5rem; }
          .royal-cover-mark { margin-bottom: 0.45rem; }
          .royal-cover-date { margin-top: 0.45rem; padding-top: 0.4rem; font-size: 8px; }
          .royal-cover-invite { padding-top: 0.5rem; }
          .royal-cover-invite-name { margin-top: 0.1rem; padding-bottom: 0.4rem; font-size: 1.05rem; }
          .royal-cover-open { margin-top: 0.65rem; min-height: 2.5rem; padding-top: 0.55rem; padding-bottom: 0.55rem; }
          .royal-hero-inner { padding-top: 5rem; padding-bottom: max(calc(env(safe-area-inset-bottom) + 8rem), 9rem); }
          .royal-hero-title { font-size: clamp(2rem, 7.6vw, 3.25rem); }
          .royal-hero-mark { width: 2rem; height: 2rem; }
          .royal-hero-blurb { margin-top: 0.5rem; font-size: 10px; line-height: 1.35; }
          .royal-hero-aside { row-gap: 0.45rem; padding-top: 0.5rem; }
          .royal-hero-date-stamp { width: 3.25rem; height: 3.25rem; }
          .royal-hero-action { min-height: 2.2rem; padding-top: 0.35rem; padding-bottom: 0.35rem; }
        }

        @media (max-height: 680px) and (min-width: 768px) {
          .royal-hero-title { font-size: clamp(4.6rem, 8vw, 7.4rem); }
          .royal-hero-blurb { margin-top: 1rem; line-height: 1.45; }
          .royal-hero-aside { row-gap: 0.8rem; }
        }

        @media (min-width: 1024px) {
          .royal-cover-inner { padding-top: 2.5rem; padding-bottom: 1.5rem; }
          .royal-cover-meta { top: 4rem; }
          .royal-hero-inner { padding-top: 6rem; padding-bottom: 4rem; }
          .royal-hero-meta { top: 4rem; }
        }

      `}</style>

      <audio ref={audioRef} loop preload="none" />

      {/* Top Utility Controls (Back & Catalog Order CTA) */}
      {(onBackToLanding || (onOrderViaWhatsApp && !customData)) && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-7 sm:py-5">
          <div className="pointer-events-auto">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-2 border border-[#B8895A]/50 bg-[#FAF6F0]/95 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#231A16] shadow-[0_10px_28px_-14px_rgba(35,26,22,0.35)] transition-colors hover:border-[#8C6239] hover:bg-[#F3ECE1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239] cursor-pointer"
              >
                <ArrowLeft size={13} strokeWidth={1.8} />
                <span>Kembali</span>
              </button>
            )}
          </div>
          <div className="pointer-events-auto">
            {onOrderViaWhatsApp && !customData && (
              <button
                type="button"
                onClick={onOrderViaWhatsApp}
                className="inline-flex items-center gap-2 whitespace-nowrap border border-[#B8895A] bg-[#231A16] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#DEC098] shadow-[0_12px_30px_-14px_rgba(35,26,22,0.5)] transition-colors hover:bg-[#3D2E27] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8895A] sm:px-4 sm:text-[10px] sm:tracking-[0.22em] cursor-pointer"
              >
                <span>PESAN TEMPLATE<span className="hidden sm:inline"> · Rp69.000</span></span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Photo-led editorial invitation cover */}
      {!opened && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Sampul Undangan Pernikahan ${d.brideName} dan ${d.groomName}`}
          className={`royal-cover-gate fixed inset-0 z-40 flex h-[100svh] min-h-[100svh] max-h-[100svh] flex-col overflow-hidden bg-[#211815] px-5 text-[#FAF6F0] sm:px-10 lg:px-[8vw] ${opening ? 'is-opening' : ''}`}
        >
          <img
            src="/images/royal-classic/royal-ivory-curtains.webp"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(33,24,21,0.08) 0%, rgba(33,24,21,0.18) 26%, rgba(33,24,21,0.62) 47%, rgba(33,24,21,0.95) 70%, #211815 100%), linear-gradient(90deg, rgba(33,24,21,0.42) 0%, transparent 48%, rgba(33,24,21,0.32) 100%), radial-gradient(ellipse at 72% 28%, transparent 0%, rgba(33,24,21,0.4) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(90deg, #211815 0%, #211815 29%, rgba(33,24,21,0.85) 45%, rgba(33,24,21,0.08) 78%), linear-gradient(0deg, rgba(33,24,21,0.58), transparent 45%)',
            }}
          />
          <div className="royal-cover-inner relative z-10 mx-auto flex h-full min-h-0 w-full max-w-[1500px] flex-col justify-end lg:justify-center">
            <div className="royal-cover-meta absolute inset-x-0 flex items-center justify-between gap-3 text-[7px] font-semibold uppercase tracking-[0.2em] text-[#F6EBDD]/85 sm:text-[8px] sm:tracking-[0.28em] lg:top-8">
              <span>Royal Classic · Invitation Journal</span>
              <span className="text-right">{d.city} · {dottedDate}</span>
            </div>
            <div className="royal-cover-main grid min-w-0 items-end gap-3 sm:gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
              <div>
                <div className="royal-cover-mark mb-2 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.24em] text-[#E6C9A0] sm:mb-4 sm:gap-3 sm:text-[9px] sm:tracking-[0.3em]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D2AC78]/70 bg-[#211815]/45 font-serif text-[10px] tracking-normal sm:h-9 sm:w-9 sm:text-xs">
                    {brideInitial}<span className="mx-0.5 italic">&amp;</span>{groomInitial}
                  </span>
                  <span>Undangan Pernikahan</span>
                </div>
                <h1 className="royal-cover-title royal-serif max-w-[12ch] break-words font-normal tracking-[-0.04em] lg:max-w-[11ch]">
                  <span className="block">{d.brideName}</span>
                  <span className="my-1 block pl-[0.14em] text-[0.48em] italic leading-none text-[#D2AC78]">&amp;</span>
                  <span className="block pl-[0.1em]">{d.groomName}</span>
                </h1>
                <div className="royal-cover-date mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#D2AC78]/45 pt-2.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#F6EBDD]/85 sm:mt-5 sm:gap-x-3 sm:pt-4 sm:text-[10px] sm:tracking-[0.2em]">
                  <span>{d.eventDateFormatted}</span><span className="text-[#D2AC78]">✦</span><span>{d.city}</span>
                </div>
              </div>

              <aside className="royal-cover-invite royal-cover-plate border-t border-[#D2AC78]/55 pt-3 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-1">
                <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#E6C9A0] sm:text-[9px] sm:tracking-[0.28em]">
                  Dengan hormat, kami mengundang
                </p>
                {!guestParams.isNoTamu && (
                  <div className="mt-2 border-b border-[#D2AC78]/35 pb-4">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#F6EBDD]/60">Kepada Yth.</p>
                    <p className="royal-cover-invite-name royal-serif mt-1 break-words text-xl leading-tight text-[#FAF6F0] sm:text-2xl">{guestParams.displayName}</p>
                  </div>
                )}
                <p className="royal-cover-message mt-3 text-[11px] leading-[1.45] text-[#F6EBDD]/80 sm:mt-4 sm:text-xs sm:leading-6">
                  Kehadiran serta doa restu Anda akan menjadi bagian yang berarti pada hari bahagia kami.
                </p>
                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  className="royal-cover-open mt-3 inline-flex min-h-11 w-full items-center justify-between gap-4 border border-[#D2AC78] bg-[#D2AC78] px-4 py-2.5 text-left text-[8px] font-bold uppercase tracking-[0.2em] text-[#211815] transition-colors hover:bg-[#E6C9A0] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FAF6F0] cursor-pointer sm:mt-5 sm:min-h-12 sm:text-[9px] sm:tracking-[0.23em]"
                >
                  <span className="inline-flex items-center gap-3"><Heart size={15} strokeWidth={1.7} /> Buka Undangan</span>
                  <ArrowUpRight size={17} />
                </button>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Floating Vertical Right-Side Chapter Rail (NEVER shown on mobile) */}
      <nav
        aria-label="Navigasi Bab Undangan"
        className={`fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#DEC098]/30 px-2 py-3.5 shadow-[0_20px_45px_-20px_rgba(27,20,18,0.6)] transition-opacity duration-700 lg:flex ${
          opened || opening ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ backgroundColor: 'rgba(27, 20, 18, 0.88)' }}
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
              className={`group relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DEC098] cursor-pointer ${
                isActive
                  ? 'border-[#DEC098] bg-[#B8895A]/25 text-[#DEC098]'
                  : 'border-transparent text-[#FAF6F0]/60 hover:border-[#DEC098]/35 hover:text-[#FAF6F0]'
              }`}
            >
              <IconComponent size={15} strokeWidth={1.7} />
              <span
                role="tooltip"
                className="pointer-events-none absolute right-12 whitespace-nowrap border border-[#DEC098]/35 bg-[#1B1412]/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#FAF6F0] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <span className="text-[#DEC098]">{num}</span> · {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Pure Grooved Champagne & Espresso Spinning Vinyl Disc (No text badge, no play/pause icon) */}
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
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-[#B8895A]/55 bg-[#1B1412]/90 p-1.5 shadow-[0_16px_36px_-12px_rgba(27,20,18,0.65)] transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8895A] cursor-pointer"
        >
          {/* Grooved Espresso/Bronze Vinyl Record */}
          <span
            aria-hidden="true"
            className={`royal-vinyl-disc block h-full w-full rounded-full border border-[#DEC098]/30 shadow-inner ${
              playing ? 'is-spinning' : ''
            }`}
          />
          {/* Ivory Spindle Dot */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#FAF6F0] ring-1 ring-[#231A16]/40"
          />
          {/* Champagne Tonearm Needle */}
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className={`royal-tonearm pointer-events-none absolute -top-1 -right-1 h-10 w-10 drop-shadow ${
              playing ? 'is-engaged' : 'is-lifted'
            }`}
          >
            <circle cx="31" cy="8" r="4" fill="#B8895A" stroke="#FAF6F0" strokeWidth="0.9" />
            <circle cx="31" cy="8" r="1.5" fill="#231A16" />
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
              fill="#B8895A"
              stroke="#231A16"
              strokeWidth="0.5"
            />
          </svg>
        </button>
      </div>

      {/* Main invitation stays in normal page flow for natural scrolling. */}
      <main>
        {/* =====================================================================
            01. HERO — Light-Filled Classical Villa Editorial Spread (#FAF6F0)
           ===================================================================== */}
        <section
          id="royal-home"
          className="royal-hero-scene relative isolate h-[100svh] min-h-[100svh] max-h-[100svh] overflow-hidden bg-[#211815] text-[#FAF6F0]"
        >
          {!isTypographyPure && (
            <img
              src={heroImage || '/images/royal-classic/royal-european-arch.webp'}
              alt={`Foto undangan ${d.brideName} dan ${d.groomName}`}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-[58%_center]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(33,24,21,0.2) 0%, rgba(33,24,21,0.16) 24%, rgba(33,24,21,0.42) 44%, rgba(33,24,21,0.78) 67%, #211815 100%), linear-gradient(90deg, rgba(33,24,21,0.45) 0%, transparent 42%, rgba(33,24,21,0.34) 100%), radial-gradient(ellipse at 70% 30%, transparent 0%, rgba(33,24,21,0.42) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(90deg, #211815 0%, rgba(33,24,21,0.96) 30%, rgba(33,24,21,0.76) 49%, rgba(33,24,21,0.08) 78%), linear-gradient(0deg, rgba(33,24,21,0.85) 0%, transparent 44%)',
            }}
          />
          <div className="royal-hero-inner relative z-10 mx-auto flex h-full min-h-0 max-w-[1600px] flex-col justify-end px-5 sm:px-10 lg:justify-center lg:px-[8vw] lg:pb-16 lg:pt-24">
            <div className="royal-hero-meta absolute left-5 right-5 flex items-start justify-between gap-4 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#F6EBDD]/85 sm:left-10 sm:right-10 sm:text-[9px] sm:tracking-[0.24em] lg:left-[8vw] lg:right-[8vw] lg:top-6">
              <span className="max-w-[15ch]">Jurnal Perayaan<br className="sm:hidden" /> · {d.city}</span>
              <span className="text-right">{dottedDate}</span>
            </div>

            <div className="grid min-w-0 items-end gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(220px,.54fr)] lg:gap-12">
              <div className="max-w-4xl">
                <div className="mb-2 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.26em] text-[#E6C9A0] sm:mb-5 sm:gap-3 sm:text-[9px] sm:tracking-[0.34em] lg:mb-7">
                  <span className="royal-hero-mark flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D2AC78]/70 bg-[#211815]/40 font-serif text-[10px] tracking-[0.12em] sm:h-9 sm:w-9 sm:text-[11px]">
                    {brideInitial}<span className="mx-0.5 italic">&amp;</span>{groomInitial}
                  </span>
                  <span>Undangan Pernikahan</span>
                  <span className="hidden h-px w-12 bg-[#D2AC78]/70 sm:block" />
                </div>

                <h1 className="royal-hero-title royal-serif max-w-[12ch] break-words font-normal tracking-[-0.045em] text-[#FAF6F0] lg:max-w-[11ch]">
                  <span className="block">{d.brideName}</span>
                  <span className="my-0.5 block pl-[0.16em] text-[0.5em] italic leading-[0.9] text-[#D2AC78]">&amp;</span>
                  <span className="block pl-[0.12em]">{d.groomName}</span>
                </h1>

                <p className="royal-hero-blurb mt-3 max-w-lg text-[10px] leading-[1.45] text-[#F6EBDD]/85 sm:mt-5 sm:text-sm sm:leading-6 lg:mt-8 lg:leading-7">
                  Dengan penuh syukur, kami mengundang Anda untuk menyaksikan awal perjalanan baru dan berbagi doa pada hari yang kami nantikan.
                </p>
              </div>

              <aside className="royal-hero-aside grid min-w-0 grid-cols-[auto_1fr] items-center gap-x-3 border-t border-[#D2AC78]/45 pt-3 sm:gap-x-5 sm:pt-5 lg:max-w-[300px] lg:grid-cols-1 lg:gap-y-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                <div className="royal-hero-date-stamp row-span-2 flex flex-col items-center justify-center border border-[#D2AC78]/70 text-center sm:row-span-1 sm:h-[90px] sm:w-[90px] lg:row-span-1">
                  <span className="royal-serif text-3xl leading-none text-[#FAF6F0]">{eventStamp.day}</span>
                  <span className="mt-1 text-[8px] uppercase tracking-[0.16em] text-[#E6C9A0]">{eventStamp.monthYear}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#D2AC78]">Hari Bahagia</p>
                  <p className="royal-serif mt-1 text-lg leading-tight text-[#FAF6F0] sm:text-xl">{d.eventDateFormatted}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#F6EBDD]/65">{d.city}</p>
                </div>
                <a
                  href="#royal-couple"
                  onClick={(event) => {
                    event.preventDefault();
                    handleScrollTo('#royal-couple', 2);
                  }}
                  className="royal-hero-action col-span-2 inline-flex items-center justify-between gap-6 border-y border-[#D2AC78]/55 py-2 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#F6EBDD] transition-colors hover:text-[#E6C9A0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C9A0] sm:text-[9px] sm:tracking-[0.22em] lg:col-span-1"
                >
                  <span>Lanjut ke kisah kami</span><ArrowUpRight size={16} />
                </a>
                <div className="col-span-2 grid grid-cols-4 divide-x divide-[#D2AC78]/35 border-b border-[#D2AC78]/35 pb-1 lg:col-span-1">
                  {[
                    { value: countdown.days, label: 'Hari' },
                    { value: countdown.hours, label: 'Jam' },
                    { value: countdown.mins, label: 'Menit' },
                    { value: countdown.secs, label: 'Detik' },
                  ].map((unit) => (
                    <div key={unit.label} className="px-1 text-center first:pl-0 last:pr-0">
                      <span className="royal-serif block text-xl leading-none tabular-nums text-[#FAF6F0] sm:text-2xl">{unit.value}</span>
                      <span className="mt-1 block text-[7px] font-semibold uppercase tracking-[0.16em] text-[#E6C9A0]/85 sm:text-[8px]">{unit.label}</span>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
            <div className="mt-8 hidden items-center gap-4 text-[8px] uppercase tracking-[0.34em] text-[#E6C9A0]/75 lg:flex">
              <span className="h-px w-12 bg-[#D2AC78]/70" /><span>Dengan cinta dan doa</span>
            </div>
          </div>
        </section>

        {/* =====================================================================
            02. WINDOW 1 — #royal-ayat (Champagne Silk Sanctuary)
           ===================================================================== */}
        <section
          id="royal-ayat"
          className="royal-window border-b border-[#B8895A]/30 px-5 py-24 sm:px-10 sm:py-28 lg:py-36"
        >
          <img
            src="/images/royal-classic/royal-silk-folds.webp"
            alt=""
            aria-hidden="true"
            className="royal-window-media"
            data-royal-parallax
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{ backgroundColor: 'rgba(250, 246, 240, 0.78)' }}
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div
              data-royal-reveal
              className="royal-reveal border border-[#B8895A]/55 bg-[#FAF6F0]/95 p-2.5 shadow-[0_26px_65px_-28px_rgba(35,26,22,0.22)] sm:p-3.5"
            >
              <div className="border border-[#B8895A]/30 px-6 py-11 text-center sm:px-14 sm:py-16">
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#8C6239]">
                  Untaian Ayat Suci
                </p>

                <FleurDivider className="my-5" />

                <blockquote className="royal-serif text-2xl italic font-normal leading-[1.55] text-[#231A16] sm:text-3xl lg:text-[2.1rem]">
                  &ldquo;{d.quoteText}&rdquo;
                </blockquote>

                <cite className="mt-7 block not-italic text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8C6239]">
                  — {d.quoteSource} —
                </cite>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            03. THE COUPLE — Rosewood portrait spread
           ===================================================================== */}
        <section
          id="royal-couple"
          className="relative isolate overflow-hidden bg-[#30221F] px-5 py-20 text-[#FAF6F0] sm:px-10 sm:py-24 lg:px-[8vw] lg:py-32"
        >
          <img
            src="/images/royal-classic/royal-stone-colonnade.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-0 hidden h-full w-[46%] object-cover object-center opacity-[0.18] lg:block"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#30221F_0%,rgba(48,34,31,.94)_52%,rgba(48,34,31,.46)_100%)]" />
          <div className="relative mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[.72fr_1.28fr] lg:gap-16">
            <header data-royal-reveal className="royal-reveal self-start lg:sticky lg:top-24">
              <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#D2AC78]">II · Dua Keluarga, Satu Janji</p>
              <h2 className="royal-serif mt-4 max-w-[10ch] text-5xl font-normal leading-[0.92] tracking-[-0.025em] text-[#FAF6F0] sm:text-6xl lg:text-7xl">
                Dua insan<br /><em className="text-[#D6B58E]">satu arah.</em>
              </h2>
              <p className="mt-5 max-w-sm text-xs leading-6 text-[#F6EBDD]/75 sm:text-sm sm:leading-7">
                Dengan restu keluarga dan kasih sayang-Nya, kami bersiap mengikat janji serta melangkah bersama dalam satu kehidupan.
              </p>
              <div className="mt-8 hidden items-center gap-3 text-[8px] uppercase tracking-[0.3em] text-[#E6C9A0] lg:flex">
                <span className="h-px w-10 bg-[#D2AC78]" /> Disatukan dalam doa
              </div>
            </header>

            <div className="grid grid-cols-2 items-start gap-3 sm:gap-6 lg:gap-8">
              {[
                { role: 'Mempelai Wanita', name: d.brideFullName, parents: d.brideParents, image: brideImage, instagram: d.brideInstagram, initial: brideInitial },
                { role: 'Mempelai Pria', name: d.groomFullName, parents: d.groomParents, image: groomImage, instagram: d.groomInstagram, initial: groomInitial },
              ].map((person, index) => (
                <article
                  key={person.role}
                  data-royal-reveal
                  className={`royal-reveal ${index ? 'royal-delay-2 lg:mt-24' : ''}`}
                >
                  <figure className="relative aspect-[3/4] overflow-hidden bg-[#5C443A]">
                    {person.image ? (
                      <img src={person.image} alt={person.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-1000 hover:scale-[1.035]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#4B3730]">
                        <span className="royal-serif text-[clamp(5rem,15vw,10rem)] italic text-[#D2AC78]">{person.initial}</span>
                      </div>
                    )}
                    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#211815]/95 via-[#211815]/35 to-transparent" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-3 sm:p-5 lg:p-6">
                      <p className="text-[7px] font-semibold uppercase tracking-[0.2em] text-[#E6C9A0] sm:text-[9px] sm:tracking-[0.26em]">{person.role}</p>
                      <h3 className="royal-serif mt-1.5 break-words text-[clamp(1rem,3.5vw,2.3rem)] leading-[0.96] text-[#FAF6F0]">{person.name}</h3>
                    </figcaption>
                  </figure>
                  <p className="mt-3 text-[9px] leading-[1.65] text-[#F6EBDD]/72 sm:mt-4 sm:text-xs sm:leading-6">{person.parents}</p>
                  {person.instagram && (
                    <a
                      href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex min-h-10 items-center gap-1 text-[9px] font-medium tracking-[0.12em] text-[#E6C9A0] underline-offset-4 hover:underline sm:text-[11px]"
                    >
                      @{person.instagram.replace(/^@/, '')}<ArrowUpRight size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================================
            04A. OUR STORY — a typographic letterpress timeline
           ===================================================================== */}
        {storyChapters.length > 0 && (
          <section
            id="royal-story"
            className="royal-paper-texture relative overflow-hidden border-b border-[#B8895A]/35 bg-[#F5EDE2] px-5 py-20 text-[#2C201C] sm:px-10 sm:py-24 lg:px-[8vw] lg:py-32"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 4% 16%, rgba(184,137,90,.13), transparent 34%), radial-gradient(ellipse at 96% 88%, rgba(100,47,53,.08), transparent 32%)' }} />
            <div className="relative mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[.7fr_1.3fr] lg:gap-16">
              <header data-royal-reveal className="royal-reveal self-start lg:sticky lg:top-24">
                <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#8F653B]">III · Kisah Perjalanan</p>
                <h2 className="royal-serif mt-4 max-w-[10ch] text-5xl font-normal leading-[0.92] sm:text-6xl lg:text-7xl">
                  Waktu yang<br /><em className="text-[#8F653B]">mendekatkan.</em>
                </h2>
                <p className="mt-5 max-w-sm text-xs leading-6 text-[#5D4A40] sm:text-sm sm:leading-7">
                  Setiap langkah membawa kami semakin dekat pada janji yang kini siap kami rayakan bersama keluarga dan sahabat.
                </p>
                <FleurDivider className="mt-7 justify-start" />
                <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.28em] text-[#8F653B]">Tari &amp; Bima · Dari dua langkah menjadi satu</p>
              </header>

              <div className="relative border-y border-[#8F653B]/45 py-2">
                <span aria-hidden="true" className="absolute bottom-8 left-[1.25rem] top-8 w-px bg-gradient-to-b from-transparent via-[#B8895A]/70 to-transparent sm:left-[1.5rem]" />
                {storyChapters.map((item, idx) => {
                  const chapterLabel = item.chapter || `BAB ${['I', 'II', 'III', 'IV', 'V'][idx] || idx + 1}`;
                  return (
                    <article
                      key={`${item.title}-${idx}`}
                      data-royal-reveal
                      className={`royal-reveal relative grid grid-cols-[2.75rem_1fr] gap-4 border-b border-[#8F653B]/28 py-6 last:border-b-0 sm:grid-cols-[3.25rem_1fr] sm:gap-6 sm:py-9 ${idx % 2 ? 'royal-delay-1' : ''}`}
                    >
                      <div className="relative z-10 flex justify-center">
                        <span className="royal-serif flex h-10 w-10 items-center justify-center border border-[#B8895A]/70 bg-[#F5EDE2] text-sm text-[#6B3A3D] sm:h-12 sm:w-12 sm:text-base">{String(idx + 1).padStart(2, '0')}</span>
                      </div>
                      <div className="min-w-0 pt-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[#B8895A]/30 pb-2">
                          <span className="text-[8px] font-bold uppercase tracking-[0.26em] text-[#8F653B] sm:text-[9px]">{chapterLabel}</span>
                          {item.date && <time className="text-[8px] font-medium uppercase tracking-[0.16em] text-[#746157] sm:text-[9px] sm:tracking-[0.2em]">{item.date}</time>}
                        </div>
                        <h3 className="royal-serif mt-3 text-[1.7rem] font-normal leading-[0.98] text-[#2C201C] sm:text-4xl">{item.title}</h3>
                        {item.story && <p className="mt-3 max-w-2xl text-xs leading-[1.8] text-[#5D4A40] sm:text-sm sm:leading-[1.9]">{item.story}</p>}
                        <div aria-hidden="true" className="mt-4 flex items-center gap-2 text-[#A47750]"><span className="h-px w-8 bg-[#B8895A]/55" /><span className="text-[8px]">✦</span></div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================================
            04B. GALERI — Airy Classical Editorial Photo Spread (#FAF6F0)
           ===================================================================== */}
        {galleryImages.length > 0 && (
          <section
            id="royal-gallery"
            className="border-b border-[#B8895A]/35 bg-[#211815] px-5 py-20 text-[#FAF6F0] sm:px-10 sm:py-24 lg:px-[8vw] lg:py-28"
          >
            <div className="mx-auto max-w-6xl">
              <header
                data-royal-reveal
                className="royal-reveal mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#D2AC78]/40 pb-6 sm:mb-14"
              >
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#D2AC78]">
                    IV · Potret &amp; Kenangan
                  </p>
                  <h2 className="royal-serif mt-2 text-5xl font-normal leading-[0.9] text-[#FAF6F0] sm:text-6xl lg:text-7xl">
                    Hari-hari<br /><em className="text-[#D6B58E]">yang disimpan.</em>
                  </h2>
                </div>
                <p className="text-[8px] font-medium uppercase tracking-[0.24em] text-[#F6EBDD]/65 sm:text-[10px] sm:tracking-[0.28em]">
                  {d.brideName} &amp; {d.groomName} · {dottedDate}
                </p>
              </header>

              {/* Editorial Asymmetric Spread for first 4 images */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
                {galleryImages.slice(0, 4).map((src, idx) => {
                  const layoutClass =
                    idx === 0
                      ? 'sm:col-span-1 lg:col-span-5 lg:row-span-2 rounded-t-[48%] aspect-[4/5] lg:aspect-auto lg:min-h-[620px]'
                      : idx === 1
                        ? 'sm:col-span-1 lg:col-span-7 aspect-[4/3] lg:aspect-[16/10]'
                        : idx === 2
                          ? 'sm:col-span-1 lg:col-span-3 aspect-[4/5]'
                          : 'sm:col-span-1 lg:col-span-4 aspect-[4/3] lg:aspect-[5/4]';

                  return (
                    <figure
                      key={`${src}-${idx}`}
                      data-royal-reveal
                      className={`royal-reveal group relative overflow-hidden bg-[#4B3730] ${layoutClass}`}
                    >
                      <div
                        className={`relative h-full w-full overflow-hidden ${
                          idx === 0 ? 'rounded-t-[48%]' : ''
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Galeri ${d.brideName} & ${d.groomName} ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-1000 group-hover:scale-[1.035]"
                        />
                      </div>
                    </figure>
                  );
                })}
              </div>

              {/* Additional client photos beyond 4 */}
              {galleryImages.length > 4 && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {galleryImages.slice(4).map((src, extraIdx) => (
                    <figure
                      key={`${src}-extra-${extraIdx}`}
                      data-royal-reveal
                      className="royal-reveal group aspect-[4/3] overflow-hidden bg-[#4B3730]"
                    >
                      <div className="h-full w-full overflow-hidden">
                        <img
                          src={src}
                          alt={`Galeri ${d.brideName} & ${d.groomName} ${extraIdx + 5}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-1000 group-hover:scale-[1.035]"
                        />
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* =====================================================================
            05. WINDOW 2 + EVENT DIPTYCH — #royal-event
                Limestone Cloister Window + Engraved Akad & Resepsi
           ===================================================================== */}
        <section id="royal-event" className="border-b border-[#B8895A]/30 bg-[#F3ECE1]">
          {/* Architectural window band with viewport-locked stationary parallax */}
          <div
            id="royal-architectural-window"
            className="royal-window-fixed flex min-h-[46svh] items-center justify-center px-5 py-20 lg:min-h-[56svh]"
          >
            <img
              src="/images/royal-classic/royal-stone-colonnade.webp"
              alt=""
              aria-hidden="true"
              className="royal-window-media-fixed"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(27,20,18,0.62) 0%, rgba(27,20,18,0.48) 50%, rgba(27,20,18,0.72) 100%)',
              }}
            />

            <div
              data-royal-reveal
              className="royal-reveal relative z-10 mx-auto max-w-2xl text-center"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#DEC098]">
                V · Waktu &amp; Tempat Perayaan
              </p>
              <h2 className="royal-serif mt-3 text-4xl font-normal leading-tight text-[#FAF6F0] sm:text-5xl lg:text-6xl">
                Rangkaian Hari Bahagia
              </h2>
              <FleurDivider light className="my-5" />
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#FAF6F0]/90 sm:text-sm">
                {d.eventDateFormatted} · {d.city}
              </p>
            </div>
          </div>

          {/* Engraved Letterpress Akad & Resepsi Diptych */}
          <div className="bg-[#F5EDE2] px-5 py-16 sm:px-10 sm:py-20 lg:px-[8vw] lg:py-24">
            <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[.45fr_1.55fr] lg:gap-14">
              <aside data-royal-reveal className="royal-reveal self-start lg:sticky lg:top-24">
                <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#8F653B]">V · Rangkaian Acara</p>
                <h3 className="royal-serif mt-3 max-w-[9ch] text-4xl font-normal leading-[0.95] text-[#2C201C] sm:text-5xl">Dua waktu,<br /><em className="text-[#8F653B]">satu perayaan.</em></h3>
                <p className="mt-4 max-w-xs text-xs leading-6 text-[#5D4A40]">Catat waktu dan tempat agar kami dapat menyambut Anda dengan baik.</p>
              </aside>
              <div
                data-royal-reveal
                className="royal-reveal self-start border-y border-[#8F653B]/45"
              >
                <div className="grid divide-y divide-[#8F653B]/35 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                  {/* Left Wing: Akad Nikah */}
                  <article className="flex flex-col justify-between py-7 text-left sm:py-10 sm:pr-8 lg:py-12 lg:pr-10">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8C6239]">
                        Bagian I · Ikatan Suci
                      </p>
                      <h3 className="royal-serif mt-3 text-3xl font-medium text-[#231A16] sm:text-4xl">
                        Akad Nikah
                      </h3>
                      <FleurDivider className="my-5 justify-start" />
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#231A16]">
                        {d.eventDateFormatted}
                      </p>
                      <p className="royal-serif mt-2 text-2xl italic text-[#8C6239]">
                        {d.akadTime}
                      </p>
                      <div className="mt-5 border-t border-[#B8895A]/25 pt-5">
                        <p className="text-sm font-semibold text-[#231A16]">{d.akadVenue}</p>
                        <p className="mt-1 text-xs text-[#7A685D]">{d.city}</p>
                      </div>
                    </div>

                    <div className="mt-8">
                      <a
                        href={buildMapsHref(d.mapsUrl, d.akadVenue, d.city)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 border border-[#B8895A] bg-transparent px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#231A16] transition-colors hover:bg-[#231A16] hover:text-[#DEC098] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239]"
                      >
                        <MapPin size={13} strokeWidth={1.8} />
                        <span>Petunjuk Lokasi</span>
                      </a>
                    </div>
                  </article>

                  {/* Right Wing: Resepsi Pernikahan */}
                  <article className="flex flex-col justify-between py-7 text-left sm:py-10 sm:pl-8 lg:py-12 lg:pl-10">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8C6239]">
                        Bagian II · Jamuan Syukur
                      </p>
                      <h3 className="royal-serif mt-3 text-3xl font-medium text-[#231A16] sm:text-4xl">
                        Resepsi Pernikahan
                      </h3>
                      <FleurDivider className="my-5 justify-start" />
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#231A16]">
                        {d.eventDateFormatted}
                      </p>
                      <p className="royal-serif mt-2 text-2xl italic text-[#8C6239]">
                        {d.resepsiTime}
                      </p>
                      <div className="mt-5 border-t border-[#B8895A]/25 pt-5">
                        <p className="text-sm font-semibold text-[#231A16]">{d.resepsiVenue}</p>
                        <p className="mt-1 text-xs text-[#7A685D]">{d.city}</p>
                      </div>
                    </div>

                    <div className="mt-8">
                      <a
                        href={buildMapsHref(d.mapsUrl, d.resepsiVenue, d.city)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 border border-[#231A16] bg-[#231A16] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DEC098] transition-colors hover:border-[#8C6239] hover:bg-[#3D2E27] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239]"
                      >
                        <MapPin size={13} strokeWidth={1.8} />
                        <span>Buka Google Maps</span>
                      </a>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            06. TANDA KASIH — Ivory Letterpress Vouchers on Rosewood
           ===================================================================== */}
        <section
          id="royal-gift"
          className="relative overflow-hidden border-b border-[#D2AC78]/40 bg-[#642F35] px-5 py-20 pb-40 text-[#FAF6F0] sm:px-10 sm:py-24 sm:pb-40 lg:px-[8vw] lg:py-28 lg:pb-28"
        >
          <div className="mx-auto max-w-4xl">
            <header data-royal-reveal className="royal-reveal mx-auto max-w-2xl text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E6C9A0]">
                VI · Tanda Kasih
              </p>
              <h2 className="royal-serif mt-3 text-4xl font-normal text-[#FAF6F0] sm:text-5xl">
                Ungkapan Doa &amp; <em className="italic text-[#E6C9A0]">Kehangatan</em>
              </h2>
              <p className="mt-4 text-sm leading-[1.85] text-[#F6EBDD]/78">
                Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami.
                Apabila hendak menyampaikan tanda kasih secara digital, dapat melalui rekening
                berikut:
              </p>
            </header>

            <div
              className={`mt-12 grid gap-6 ${
                bankAccounts.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-lg'
              }`}
            >
              {bankAccounts.map((acct, idx) => {
                const key = `bank-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <article
                    key={key}
                    data-royal-reveal
                    className={`royal-reveal relative overflow-hidden border border-[#E6C9A0]/75 bg-[#F3ECE1] p-2 shadow-[0_30px_70px_-32px_rgba(20,10,10,.55)] ${idx % 2 ? 'md:translate-y-8' : ''}`}
                  >
                    <div className="relative flex h-full flex-col justify-between border border-[#B8895A]/28 bg-[#FAF6F0]/92 p-6 sm:p-8">
                      <img
                        src="/images/royal-classic/royal-handmade-ribbon-paper.webp"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.11]"
                      />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 border-b border-[#B8895A]/25 pb-3">
                          <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#8C6239]">
                            {acct.bank}
                          </span>
                          <span className="royal-serif text-sm italic text-[#7A685D]">
                            0{idx + 1}
                          </span>
                        </div>

                        <p className="royal-serif mt-5 text-2xl font-medium tracking-[0.06em] tabular-nums text-[#231A16] sm:text-3xl">
                          {acct.number || '—'}
                        </p>
                        <p className="mt-2 text-xs text-[#7A685D]">
                          Atas nama{' '}
                          <strong className="font-semibold text-[#231A16]">{acct.holder}</strong>
                        </p>
                      </div>

                      {acct.number && (
                        <div className="relative z-10 mt-6">
                          <button
                            type="button"
                            onClick={() => handleCopyAccount(acct.number, key)}
                            className="inline-flex items-center gap-2 border border-[#B8895A]/70 bg-[#F3ECE1]/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#231A16] transition-colors hover:border-[#231A16] hover:bg-[#231A16] hover:text-[#DEC098] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239] cursor-pointer"
                          >
                            {isCopied ? <Check size={13} /> : <Copy size={13} />}
                            <span>{isCopied ? 'Nomor Tersalin' : 'Salin Nomor Rekening'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {qrisImage && (
              <div
                data-royal-reveal
                className="royal-reveal mx-auto mt-8 max-w-sm border border-[#B8895A]/50 bg-[#F3ECE1]/70 p-2 text-center"
              >
                <div className="border border-[#B8895A]/30 bg-[#FAF6F0] p-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8C6239]">
                    QRIS Tanda Kasih
                  </p>
                  <img
                    src={qrisImage}
                    alt="Kode QRIS Pernikahan"
                    loading="lazy"
                    className="mx-auto mt-4 max-h-52 w-auto border border-[#B8895A]/30 bg-white p-2"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================================
            07. WINDOW 3 — #royal-rsvp (Twilight Garden Sanctuary)
           ===================================================================== */}
        <section
          id="royal-rsvp"
          className="royal-window-fixed px-5 py-24 sm:px-10 lg:px-20 lg:py-32"
        >
          <img
            src="/images/royal-classic/royal-garden-reception.webp"
            alt=""
            aria-hidden="true"
            className="royal-window-media-fixed"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'linear-gradient(180deg, rgba(27,20,18,0.80) 0%, rgba(27,20,18,0.86) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-6xl">
            <header data-royal-reveal className="royal-reveal mx-auto max-w-2xl text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-[#DEC098]">
                VII · Konfirmasi &amp; Doa Restu
              </p>
              <h2 className="royal-serif mt-3 text-4xl font-normal text-[#FAF6F0] sm:text-5xl">
                Buku Tamu &amp; <em className="italic text-[#DEC098]">Kehadiran</em>
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-[#FAF6F0]/80">
                Merupakan kebahagiaan bagi kami untuk menyambut kehadiran serta membaca untaian doa
                tulus dari Bapak/Ibu/Saudara/i.
              </p>
            </header>

            <div className="mt-14 grid items-start gap-10 lg:grid-cols-[0.96fr_1.04fr] lg:gap-12">
              {/* Left: Crisp #FAF6F0 Letterpress RSVP Card */}
              <div
                data-royal-reveal
                className="royal-reveal border border-[#B8895A]/65 bg-[#FAF6F0] p-2.5 text-[#231A16] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.65)] sm:p-3.5"
              >
                <div className="border border-[#B8895A]/30 p-6 sm:p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C6239]">
                    Lembar Konfirmasi Tamu
                  </p>
                  <h3 className="royal-serif mt-1.5 text-3xl font-medium text-[#231A16]">
                    Konfirmasi Kehadiran
                  </h3>

                  <form onSubmit={handleSubmitRsvp} className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="royal-rsvp-name"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8C6239]"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="royal-rsvp-name"
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        maxLength={80}
                        required
                        placeholder="Tuliskan nama lengkap Anda"
                        className="w-full border border-[#B8895A]/45 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#231A16] placeholder:text-[#7A685D]/65 focus:border-[#8C6239] focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="royal-rsvp-status"
                          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8C6239]"
                        >
                          Status Kehadiran
                        </label>
                        <select
                          id="royal-rsvp-status"
                          value={attendance}
                          onChange={(e) =>
                            setAttendance(e.target.value as 'Hadir' | 'Ragu' | 'Berhalangan')
                          }
                          className="w-full border border-[#B8895A]/45 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#231A16] focus:border-[#8C6239] focus:outline-none"
                        >
                          <option value="Hadir">InsyaAllah Hadir</option>
                          <option value="Ragu">Masih Menyesuaikan</option>
                          <option value="Berhalangan">Berhalangan Hadir</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="royal-rsvp-count"
                          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8C6239]"
                        >
                          Jumlah Tamu
                        </label>
                        <select
                          id="royal-rsvp-count"
                          value={guestCount}
                          onChange={(e) => setGuestCount(e.target.value)}
                          disabled={attendance === 'Berhalangan'}
                          className="w-full border border-[#B8895A]/45 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#231A16] disabled:opacity-50 focus:border-[#8C6239] focus:outline-none"
                        >
                          <option value="1">1 Orang</option>
                          <option value="2">2 Orang</option>
                          <option value="3">3 Orang</option>
                          <option value="4">4 Orang</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="royal-rsvp-wish"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8C6239]"
                      >
                        Ucapan &amp; Doa Restu
                      </label>
                      <textarea
                        id="royal-rsvp-wish"
                        rows={4}
                        value={wish}
                        onChange={(e) => setWish(e.target.value)}
                        maxLength={500}
                        required
                        placeholder="Tuliskan doa dan harapan terbaik untuk kedua mempelai..."
                        className="w-full resize-y border border-[#B8895A]/45 bg-[#FAF6F0] px-3.5 py-2.5 text-sm leading-relaxed text-[#231A16] placeholder:text-[#7A685D]/65 focus:border-[#8C6239] focus:outline-none"
                      />
                    </div>

                    {notice && (
                      <p
                        role="status"
                        className="border-l-2 border-[#8C6239] bg-[#F3ECE1] px-3.5 py-2.5 text-xs leading-relaxed text-[#3D2E27]"
                      >
                        {notice}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full border border-[#231A16] bg-[#231A16] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DEC098] transition-colors hover:border-[#8C6239] hover:bg-[#3D2E27] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6239] cursor-pointer"
                    >
                      Kirim Konfirmasi &amp; Doa
                    </button>
                  </form>
                </div>
              </div>

              {/* Right: Attendance Counters & Wishes Stream over Veiled Candlelit Garden */}
              <div data-royal-reveal className="royal-reveal royal-delay-1 space-y-6">
                {/* Attendance Counters */}
                <div className="grid grid-cols-3 divide-x divide-[#DEC098]/25 border border-[#DEC098]/35 bg-[#1B1412]/72 py-5 text-center">
                  <div className="px-2">
                    <span className="royal-serif block text-3xl font-medium tabular-nums text-[#FAF6F0] sm:text-4xl">
                      {visibleRsvpCounts.hadir}
                    </span>
                    <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#DEC098]">
                      Hadir
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="royal-serif block text-3xl font-medium tabular-nums text-[#FAF6F0] sm:text-4xl">
                      {visibleRsvpCounts.ragu}
                    </span>
                    <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#DEC098]">
                      Ragu
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="royal-serif block text-3xl font-medium tabular-nums text-[#FAF6F0] sm:text-4xl">
                      {visibleRsvpCounts.tidak}
                    </span>
                    <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#DEC098]">
                      Berhalangan
                    </span>
                  </div>
                </div>

                {/* Wishes Feed Header */}
                <div className="flex items-center justify-between border-b border-[#DEC098]/25 pb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DEC098]">
                  <span>Untaian Doa Tamu</span>
                  <span>{entries.length} Ucapan</span>
                </div>

                {/* Wishes Feed List */}
                {entries.length === 0 ? (
                  <div className="border border-[#DEC098]/25 bg-[#1B1412]/65 p-8 text-center">
                    <p className="royal-serif text-xl italic text-[#FAF6F0]/85">
                      Belum ada untaian doa tertulis.
                    </p>
                    <p className="mt-1.5 text-xs text-[#DEC098]/75">
                      Jadilah yang pertama menuliskan doa restu bagi {d.brideName} &amp;{' '}
                      {d.groomName}.
                    </p>
                  </div>
                ) : (
                  <div className="royal-wishes-scroll max-h-[430px] space-y-3.5 overflow-y-auto pr-1.5">
                    {entries.map((entry, idx) => (
                      <article
                        key={`${entry.name}-${idx}`}
                        className="border border-[#DEC098]/20 border-l-2 border-l-[#B8895A] bg-[#1B1412]/76 px-5 py-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="royal-serif text-xl font-medium text-[#FAF6F0]">
                            {entry.name}
                          </h4>
                          {entry.time && (
                            <span className="text-[10px] tracking-[0.14em] text-[#DEC098]/70">
                              {entry.time}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-[1.8] text-[#FAF6F0]/85 sm:text-[13px]">
                          {entry.message}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Closing Signature — a final rosewood alcove */}
      <footer className="relative isolate min-h-[72svh] overflow-hidden border-t border-[#D2AC78]/55 bg-[#3D2527] px-5 py-20 pb-40 text-center text-[#FAF6F0] sm:px-10 sm:py-24 lg:px-[8vw] lg:pb-20">
        <img
          src="/images/royal-classic/royal-whitewashed-doorway.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(145deg,rgba(39,24,24,.92),rgba(69,34,39,.94)_58%,rgba(36,22,22,.97))]" />
        <div className="relative z-10 mx-auto flex min-h-[54svh] max-w-4xl flex-col items-center justify-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D2AC78]/75 bg-[#30201E]/80 p-1.5">
            <div className="flex h-full w-full items-center justify-center rounded-full border border-[#D2AC78]/35">
              <span className="royal-serif text-lg font-medium text-[#E6C9A0]">
                {brideInitial}
                <span className="mx-0.5 italic text-[#B8895A]">&amp;</span>
                {groomInitial}
              </span>
            </div>
          </div>

          <p className="mt-7 max-w-2xl text-sm leading-[1.9] text-[#F6EBDD]/82 sm:text-base">
            Satu hari, satu janji, dan banyak doa yang akan kami bawa pulang. Merupakan kebahagiaan bagi kami apabila
            Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.
          </p>

          <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#E6C9A0]">
            Kami Yang Berbahagia
          </p>
          <p className="royal-serif mt-3 max-w-[14ch] text-5xl font-normal leading-[0.9] text-[#FAF6F0] sm:text-6xl lg:text-7xl">
            {d.brideName} <span className="italic text-[#D2AC78]">&amp;</span> {d.groomName}
          </p>

          <FleurDivider light className="my-8" />

          <p className="text-[8px] font-semibold uppercase tracking-[0.3em] text-[#F6EBDD]/65">
            UNDANGAN DIGITAL OLEH{' '}
            <a
              href="https://ssiti.tech"
              target="_blank"
              rel="noreferrer"
              className="text-[#E6C9A0] underline-offset-4 transition-colors hover:text-[#FAF6F0] hover:underline"
            >
              SEKARSITI
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};
