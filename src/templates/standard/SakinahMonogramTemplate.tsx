import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Gift,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Send,
  Sparkles,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const demo = {
  brideName: 'Aisyah',
  brideFullName: 'Aisyah Humaira Putri, S.Psi.',
  brideParents: 'Putri dari Bapak H. Ahmad Fauzi dan Ibu Hj. Siti Rahmawati',
  groomName: 'Rizky',
  groomFullName: 'Rizky Ramadhan Pratama, S.T.',
  groomParents: 'Putra dari Bapak H. Budi Santoso dan Ibu Hj. Rina Maharani',
  eventDateFormatted: 'Minggu, 14 Februari 2027',
  countdownIsoDate: '2027-02-14T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Masjid Raya Al-Ikhlas',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'Pendopo Sakinah Heritage',
  city: 'Yogyakarta',
  mapsUrl: 'https://maps.google.com/?q=Yogyakarta',
  quoteText: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK SYARIAH INDONESIA (BSI)',
  accountNumber: '7120 4859 10',
  accountHolder: 'Aisyah Humaira Putri',
  secondaryBankName: 'BANK MANDIRI',
  secondaryAccountNumber: '1370 0294 8172 5',
  secondaryAccountHolder: 'Rizky Ramadhan Pratama',
  songTitle: 'Lagu Pernikahan',
};

const baseChapters = [
  { target: '#sakinah-home', label: 'Pembuka', Icon: Home },
  { target: '#sakinah-ayat', label: 'Doa', Icon: BookOpen },
  { target: '#sakinah-couple', label: 'Mempelai', Icon: Heart },
  { target: '#sakinah-story', label: 'Kisah', Icon: Sparkles },
  { target: '#sakinah-event', label: 'Acara', Icon: CalendarDays },
  { target: '#sakinah-gift', label: 'Hadiah', Icon: Gift },
  { target: '#sakinah-rsvp', label: 'RSVP', Icon: MessageCircle },
] as const;

const formatDate = (value: string) => value || demo.eventDateFormatted;
const mapHref = (url: string, venue: string) =>
  url || `https://maps.google.com/?q=${encodeURIComponent(venue)}`;

export const SakinahMonogramTemplate: React.FC<Props> = ({
  onBackToLanding,
  onOrderViaWhatsApp,
  customData,
}) => {
  const invitation = customData;
  const d = { ...demo, ...invitation };
  const compactEventDate = d.countdownIsoDate.slice(0, 10).split('-').reverse().join('.');
  const isDemo = !invitation;
  const isPublished = invitation?.status === 'published' && Boolean(invitation.id);
  const isTypographyOnly = invitation?.designMode === 'typography_pure';
  const isNavy =
    (invitation?.mediaSlots as Record<string, unknown> | undefined)?.__themePreset === 'navy' ||
    invitation?.slug === 'resma-angga';
  const storyChapters = useMemo(() => {
    const raw = (invitation?.mediaSlots as Record<string, unknown> | undefined)?.storyChapters as
      | Array<{ chapter?: string; title: string; date: string; story?: string }>
      | undefined;
    return Array.isArray(raw) ? raw.filter((item) => item && (item.title || item.date)) : [];
  }, [invitation?.mediaSlots]);
  const chapters = useMemo(
    () =>
      baseChapters.filter(
        (ch) => ch.target !== '#sakinah-story' || storyChapters.length > 0
      ),
    [storyChapters.length]
  );
  const guestDisplayName = useMemo(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const q = p.get('to') || p.get('u');
      if (q && q.trim()) return q.replace(/[<>]/g, '').trim().slice(0, 64);
    }
    return invitation?.guestLinks?.[0]?.guestName || 'Tamu Undangan';
  }, [invitation?.guestLinks]);
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState('');
  const [notice, setNotice] = useState('');
  const [formName, setFormName] = useState('');
  const [attendance, setAttendance] = useState('Hadir');
  const [guestCount, setGuestCount] = useState('2');
  const [wish, setWish] = useState('');
  const [entries, setEntries] = useState(invitation?.guestbookEntries || []);
  const [localRsvpCounts, setLocalRsvpCounts] = useState({ hadir: 0, ragu: 0, tidak: 0 });
  const audioRef = useRef<HTMLAudioElement>(null);
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', mins: '00', secs: '00' });

  const brideImage = !isTypographyOnly ? invitation?.mediaSlots.bridePortrait : undefined;
  const groomImage = !isTypographyOnly ? invitation?.mediaSlots.groomPortrait || brideImage : undefined;
  const heroImage = !isTypographyOnly
    ? invitation?.mediaSlots.heroImage || invitation?.mediaSlots.spotlightImage || '/images/standard_editorial_floral_arch.jpg'
    : undefined;
  const qrisImage = invitation?.qrisImageUrl || invitation?.mediaSlots.qrisImageUrl;
  const rsvpCounts = useMemo(() => (invitation?.rsvpList || []).reduce(
    (counts, item) => {
      const value = item.attendance.toLocaleLowerCase('id-ID');
      if (value.includes('ragu') || value.includes('belum')) counts.ragu += 1;
      else if (value.includes('tidak') || value.includes('berhalangan')) counts.tidak += 1;
      else counts.hadir += 1;
      return counts;
    },
    { hadir: 0, ragu: 0, tidak: 0 },
  ), [invitation?.rsvpList]);
  const visibleRsvpCounts = {
    hadir: rsvpCounts.hadir + localRsvpCounts.hadir,
    ragu: rsvpCounts.ragu + localRsvpCounts.ragu,
    tidak: rsvpCounts.tidak + localRsvpCounts.tidak,
  };

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Sakinah Monogram`;
  }, [d.brideName, d.groomName]);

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
    setEntries(invitation?.guestbookEntries || []);
  }, [invitation?.guestbookEntries]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-sakinah-reveal]'));
    const sections = chapters
      .map(({ target }, index) => ({ node: document.querySelector<HTMLElement>(target), index }))
      .filter((item): item is { node: HTMLElement; index: number } => Boolean(item.node));

    if (!('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const revealObserver = new IntersectionObserver((observations, observer) => {
      observations.forEach((observation) => {
        if (!observation.isIntersecting) return;
        observation.target.classList.add('is-visible');
        observer.unobserve(observation.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealNodes.forEach((node) => revealObserver.observe(node));

    const chapterObserver = new IntersectionObserver((observations) => {
      observations.forEach((observation) => {
        if (!observation.isIntersecting) return;
        const section = sections.find((item) => item.node === observation.target);
        if (section) setActiveChapter(section.index);
      });
    }, { threshold: 0, rootMargin: '-32% 0px -52% 0px' });
    sections.forEach(({ node }) => chapterObserver.observe(node));

    return () => {
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  }, [chapters]);

  useEffect(() => {
    if (!invitation?.audioUrl || !audioRef.current) return;
    audioRef.current.src = invitation.audioUrl;
  }, [invitation?.audioUrl]);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio || !invitation?.audioUrl) {
      setNotice('Musik latar belum tersedia untuk undangan ini.');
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
        setNotice('Musik belum dapat diputar. Coba ketuk tombol musik sekali lagi.');
      }
    }
  };

  const openInvitation = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpened(true);
      return;
    }
    setOpening(true);
    window.setTimeout(() => setOpened(true), 1350);
  };

  const copyAccount = async (account: string, label: string) => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.replace(/\s/g, ''));
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2200);
    } catch {
      setNotice('Nomor rekening belum dapat disalin di perangkat ini.');
    }
  };

  const submitFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formName.trim() || !wish.trim()) {
      setNotice('Mohon lengkapi nama dan ucapan terlebih dahulu.');
      return;
    }
    if (!isPublished || !invitation) {
      setNotice('Formulir aktif setelah undangan diterbitkan.');
      return;
    }
    const rsvpAttendance = attendance === 'Ragu' ? 'ragu' : attendance === 'Tidak Hadir' ? 'tidak_hadir' : 'hadir';
    const countKey = attendance === 'Ragu' ? 'ragu' : attendance === 'Tidak Hadir' ? 'tidak' : 'hadir';
    AdminStore.addRsvp(invitation.id, {
      name: formName.trim(),
      attendance: rsvpAttendance,
      count: Number.parseInt(guestCount, 10) || 1,
    });
    AdminStore.addGuestbook(invitation.id, { name: formName.trim(), message: wish.trim() });
    setLocalRsvpCounts((current) => ({ ...current, [countKey]: current[countKey] + 1 }));
    setEntries([{ name: formName.trim(), message: wish.trim(), time: 'Baru saja' }, ...entries]);
    setFormName('');
    setWish('');
    setNotice('Konfirmasi dan ucapan berhasil dikirim. Terima kasih!');
  };

  const scrollTo = (selector: string) => document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  const formatRSVP = (value: string) => value === 'ragu' ? 'Ragu' : value === 'tidak_hadir' ? 'Tidak hadir' : 'Hadir';

  const palette = isNavy
    ? {
        plum: '#162B47',
        wine: '#0B172A',
        rosewood: '#23416B',
        rosewoodInk: '#26426B',
        muted: '#536781',
        roseGlow: 'rgba(35,65,107,.42)',
        doorGlow: 'rgba(35,65,107,.32)',
        plum25: 'rgba(22,43,71,0.25)',
        plum95: 'rgba(22,43,71,0.95)',
        wine10: 'rgba(11,23,42,0.10)',
        wine20: 'rgba(11,23,42,0.20)',
        wine35: 'rgba(11,23,42,0.35)',
        wine65: 'rgba(11,23,42,0.65)',
        muted60: 'rgba(83,103,129,0.60)',
        rose04: 'rgba(35,65,107,0.035)',
        portraitBrideFallback: 'linear-gradient(155deg,#CBD5E1,#64748B 56%,#23416B)',
        portraitGroomFallback: 'linear-gradient(25deg,#23416B,#475569 48%,#CBD5E1)',
      }
    : {
        plum: '#51243A',
        wine: '#24131B',
        rosewood: '#693C50',
        rosewoodInk: '#563744',
        muted: '#806D72',
        roseGlow: 'rgba(105,60,80,.42)',
        doorGlow: 'rgba(105,60,80,.30)',
        plum25: 'rgba(81,36,58,0.25)',
        plum95: 'rgba(81,36,58,0.95)',
        wine10: 'rgba(36,19,27,0.10)',
        wine20: 'rgba(36,19,27,0.20)',
        wine35: 'rgba(36,19,27,0.35)',
        wine65: 'rgba(36,19,27,0.65)',
        muted60: 'rgba(128,109,114,0.60)',
        rose04: 'rgba(105,60,80,0.035)',
        portraitBrideFallback: 'linear-gradient(155deg,#D7C5BC,#A67D87 56%,#693C50)',
        portraitGroomFallback: 'linear-gradient(25deg,#693C50,#9E727D 48%,#D9C3B6)',
      };

  return (
    <div
      className={`sakinah-app min-h-screen bg-[#FAF7F2] text-[var(--plum)] ${isNavy ? 'sakinah-navy' : ''}`}
      style={
        {
          '--plum': palette.plum,
          '--wine': palette.wine,
          '--rosewood': palette.rosewood,
          '--rosewood-ink': palette.rosewoodInk,
          '--muted': palette.muted,
          '--plum-25': palette.plum25,
          '--plum-95': palette.plum95,
          '--wine-35': palette.wine35,
          '--muted-60': palette.muted60,
          '--rose-04': palette.rose04,
        } as React.CSSProperties
      }
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .sakinah-app { --ivory:#FAF7F2; --paper:#F2ECE2; --gold:#C59B5F; --gold-hi:#DFC08E; font-family:'Plus Jakarta Sans',sans-serif; }
        .sakinah-display { font-family:'Cormorant Garamond',Georgia,serif; }
        .sakinah-grain { background-image:radial-gradient(rgba(197,155,95,.1) .7px,transparent .7px),radial-gradient(rgba(22,43,71,.025) .7px,transparent .7px); background-size:22px 22px,13px 13px; }
        .sakinah-sanctuary { background-color:var(--wine); background-image:radial-gradient(ellipse at 50% 0%,rgba(197,155,95,.17),transparent 46%),radial-gradient(ellipse at 100% 100%,${palette.roseGlow},transparent 45%); }
        .sakinah-rule { height:1px; background:linear-gradient(90deg,transparent,rgba(197,155,95,.72),transparent); }
        .sakinah-cover-door { transition:transform 1.3s cubic-bezier(.77,0,.175,1); }
        .sakinah-cover-open .sakinah-cover-left { transform:translateX(-102%); }
        .sakinah-cover-open .sakinah-cover-right { transform:translateX(102%); }
        .sakinah-cover-open .sakinah-cover-content { opacity:0; transform:scale(.96); transition:opacity .4s ease,transform .65s ease; }
        .sakinah-arch { border-radius:999px 999px 0 0; }
        .sakinah-reveal { opacity:0; transform:translate3d(0,24px,0); transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1); will-change:opacity,transform; }
        .sakinah-reveal.is-visible { opacity:1; transform:translate3d(0,0,0); }
        .sakinah-reveal-delay-1 { transition-delay:120ms; }
        .sakinah-reveal-delay-2 { transition-delay:220ms; }
        .sakinah-reveal-delay-3 { transition-delay:320ms; }
        .sakinah-arch img { transition:transform 1.4s cubic-bezier(.22,1,.36,1),filter 1.4s ease; filter:saturate(.92) contrast(1.025); }
        .sakinah-arch:hover img { transform:scale(1.045); }
        .sakinah-seal-orbit { animation:sakinahOrbit 32s linear infinite; }
        @keyframes sakinahOrbit { to { transform:rotate(360deg); } }
        .sakinah-vinyl-spin { animation:sakinahOrbit 8s linear infinite; }
        .sakinah-vinyl-paused { animation-play-state:paused; }
        @media(prefers-reduced-motion:reduce){.sakinah-app *, .sakinah-app *::before,.sakinah-app *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.sakinah-reveal{opacity:1;transform:none;will-change:auto}}
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      <header className="fixed inset-x-0 top-0 z-30 flex items-start justify-between p-3 sm:p-5 pointer-events-none">
        <div className="pointer-events-auto flex gap-2">
          {onBackToLanding && <button type="button" onClick={onBackToLanding} className="inline-flex items-center gap-2 border border-[#C59B5F]/50 bg-[#FAF7F2]/95 px-3 py-2 text-[11px] font-semibold tracking-wide text-[var(--plum)] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"><ArrowLeft size={14} /> Kembali</button>}
        </div>
        <div className="pointer-events-auto flex gap-2">
          {onOrderViaWhatsApp && !invitation && <button type="button" onClick={onOrderViaWhatsApp} className="inline-flex items-center gap-2 border border-[#C59B5F] bg-[#C59B5F] px-3 py-2 text-[10px] font-bold tracking-[.1em] text-[var(--wine)] shadow-md transition hover:bg-[#DFC08E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">PESAN TEMPLATE <span className="hidden sm:inline">· Rp69.000</span></button>}
        </div>
      </header>

      <main className="overflow-x-hidden">
        <section id="sakinah-home" className="relative min-h-[100svh] overflow-hidden bg-[var(--wine)] text-[#FAF7F2]">
          <div className="absolute inset-x-0 top-0 h-[59svh] overflow-hidden lg:inset-y-0 lg:left-[46%] lg:h-auto">
            {heroImage ? <img src={heroImage} alt="Rangkaian bunga dan detail undangan" className="h-full w-full object-cover object-center" /> : <div className="flex h-full items-center justify-center" style={{ background: `radial-gradient(ellipse at center, ${palette.rosewood}, ${palette.wine})` }}><span className="sakinah-display text-8xl italic text-[#DFC08E]">{d.brideName.charAt(0)}&amp;{d.groomName.charAt(0)}</span></div>}
            <div className="pointer-events-none absolute inset-0 lg:hidden" style={{ background: `linear-gradient(to bottom, ${palette.wine10}, transparent 48%, ${palette.wine})` }} />
            <div className="pointer-events-none absolute inset-0 hidden lg:block" style={{ background: `linear-gradient(to right, transparent, transparent 60%, ${palette.wine20})` }} />
            <div className="absolute inset-x-5 top-20 border-t border-[#DFC08E]/40 lg:hidden" />
          </div>
          <div
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[46%] lg:block"
            style={{
              backgroundImage: `radial-gradient(ellipse at 10% 80%, ${palette.roseGlow}, transparent 48%), linear-gradient(135deg, ${palette.wine}, ${palette.plum})`,
            }}
          />
          <div data-sakinah-reveal className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-end px-6 pb-24 pt-[46svh] sakinah-reveal sm:px-12 sm:pb-28 lg:justify-center lg:px-[8vw] lg:pb-16 lg:pt-16">
            <div className="max-w-[690px]">
              <p className="mb-5 flex items-center gap-3 text-[9px] font-bold tracking-[.34em] text-[#DFC08E] sm:text-[10px]"><span className="h-px w-9 bg-[#C59B5F]" />UNDANGAN PERNIKAHAN</p>
              <h1 className="sakinah-display text-[clamp(3.5rem,13vw,7rem)] font-medium leading-[.76] tracking-[-.045em] text-[#FAF7F2] lg:text-[clamp(5rem,8vw,8.5rem)]">
                <span className="block">{d.brideName}</span><span className="my-1 block text-[2.1rem] italic font-normal leading-none text-[#DFC08E] sm:text-[3rem]">&amp;</span><span className="block">{d.groomName}</span>
              </h1>
              <p className="mt-6 text-[9px] font-semibold uppercase tracking-[.19em] text-[#FAF7F2]/75 sm:text-[10px]">{formatDate(d.eventDateFormatted)} <span className="mx-1 text-[#DFC08E]">·</span> {d.city}</p>
              <div className="mt-6 flex max-w-lg flex-col gap-5 border-t border-[#C59B5F]/40 pt-5 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-xs text-[11px] leading-6 text-[#FAF7F2]/65 sm:text-xs">Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda untuk menjadi bagian dari hari penuh syukur kami.</p>
                <button type="button" onClick={() => scrollTo('#sakinah-event')} className="inline-flex shrink-0 items-center gap-2 text-[9px] font-bold uppercase tracking-[.19em] text-[#DFC08E] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC08E]">LIHAT RANGKAIAN <ChevronRight size={14} /></button>
              </div>
              <div className="mt-7 grid max-w-sm grid-cols-4 divide-x divide-[#DFC08E]/25">
                {[[countdown.days,'Hari'],[countdown.hours,'Jam'],[countdown.mins,'Menit'],[countdown.secs,'Detik']].map(([value,label])=><div key={label} className="text-left first:pl-0 px-3"><span className="sakinah-display text-2xl font-semibold text-[#FAF7F2] sm:text-3xl">{value}</span><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.15em] text-[#DFC08E]">{label}</span></div>)}
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute right-5 top-[calc(59svh-2.6rem)] z-10 flex h-[5.2rem] w-[5.2rem] items-center justify-center rounded-full border border-[#DFC08E]/75 bg-[var(--wine)] shadow-[0_10px_35px_rgba(0,0,0,.35)] lg:right-[calc(54%-2.6rem)] lg:top-1/2 lg:h-24 lg:w-24 lg:-translate-y-1/2">
            <span className="absolute inset-1.5 rounded-full border border-[#C59B5F]/40" /><span className="sakinah-display text-lg italic text-[#DFC08E] sm:text-xl">{d.brideName.charAt(0)}&amp;{d.groomName.charAt(0)}</span>
          </div>
          <button type="button" onClick={() => scrollTo('#sakinah-ayat')} aria-label="Gulir ke bagian berikutnya" className="absolute bottom-5 right-6 z-10 flex items-center gap-2 text-[8px] font-semibold tracking-[.18em] text-[#DFC08E] transition hover:translate-y-1 focus-visible:outline-2 focus-visible:outline-[#C59B5F] lg:right-12"><ArrowDown size={16} /> GULIR</button>
        </section>

        <section id="sakinah-ayat" className="sakinah-grain relative overflow-hidden bg-[#F2ECE2] px-6 py-24 text-[var(--plum)] sm:px-12 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.55fr_2fr_.65fr] lg:items-start lg:gap-12">
            <div data-sakinah-reveal className="sakinah-reveal"><p className="text-[9px] font-bold tracking-[.28em] text-[#8F6D39]">01 <span className="mx-2 text-[#C59B5F]">/</span> DOA</p><div className="mt-5 hidden h-px w-20 bg-[#C59B5F] lg:block" /></div>
            <div data-sakinah-reveal className="sakinah-reveal sakinah-reveal-delay-1"><p className="mb-8 text-[9px] font-bold tracking-[.3em] text-[var(--muted)]">PETIKAN KITAB SUCI</p><span className="sakinah-display -mb-5 block text-7xl leading-[.6] text-[#C59B5F]">“</span><blockquote className="sakinah-display max-w-4xl text-3xl leading-[1.25] text-[var(--plum)] sm:text-5xl lg:text-[4rem]">{d.quoteText}</blockquote></div>
            <div data-sakinah-reveal className="sakinah-reveal sakinah-reveal-delay-2 flex items-center gap-4 lg:mt-20 lg:block"><div className="h-px w-12 bg-[#C59B5F] lg:mb-4 lg:h-12 lg:w-px"/><p className="text-[10px] font-semibold tracking-[.18em] text-[#8F6D39]">{d.quoteSource}</p></div>
          </div>
        </section>

        <section id="sakinah-couple" className="relative overflow-hidden bg-[#FAF7F2] px-5 py-24 sm:px-12 lg:px-20 lg:py-32">
          <div className="sakinah-grain absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl">
            <header data-sakinah-reveal className="sakinah-reveal mb-12 max-w-xl"><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">DUA KISAH, SATU PERJALANAN</p><h2 className="sakinah-display mt-3 text-5xl leading-[.92] text-[var(--plum)] sm:text-7xl">Dipertemukan untuk<br/><em className="text-[#8F6D39]">bertumbuh bersama.</em></h2></header>
            <div className="relative grid items-start gap-14 md:grid-cols-12 md:gap-8">
              <article data-sakinah-reveal className="sakinah-reveal relative md:col-span-6 md:col-start-1 md:pr-10">
                <div className="relative aspect-[.88] max-h-[620px] overflow-hidden bg-[#F2ECE2]">
                  {brideImage ? <img src={brideImage} alt={d.brideName} className="h-full w-full object-cover object-top"/> : <div className="flex h-full items-center justify-center" style={{ background: palette.portraitBrideFallback }}><span className="sakinah-display text-[12rem] italic text-[#FAF7F2]/85">{d.brideName.charAt(0)}</span></div>}
                  <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-20" style={{ background: `linear-gradient(to top, ${palette.wine65}, transparent)` }}><p className="text-[8px] font-bold tracking-[.25em] text-[#DFC08E]">01 <span className="mx-2">/</span> MEMPELAI WANITA</p></div>
                </div>
                <div className="relative z-10 -mt-3 ml-4 border-l border-[#C59B5F] bg-[#FAF7F2] py-4 pl-5 sm:ml-10 sm:pl-7">
                  <h3 className="sakinah-display text-4xl leading-none text-[var(--plum)] sm:text-5xl">{d.brideName}</h3><p className="mt-2 text-[10px] font-semibold text-[var(--rosewood-ink)]">{d.brideFullName}</p><p className="mt-3 max-w-sm text-[11px] leading-5 text-[var(--muted)]">{d.brideParents}</p>
                </div>
              </article>
              <div aria-hidden="true" className="absolute left-1/2 top-[39%] z-20 hidden h-24 w-24 -translate-x-1/2 items-center justify-center rounded-full border border-[#C59B5F] bg-[var(--wine)] shadow-[0_10px_38px_rgba(0,0,0,.22)] md:flex"><span className="absolute inset-2 rounded-full border border-[#DFC08E]/40"/><span className="sakinah-display text-xl italic text-[#DFC08E]">{d.brideName.charAt(0)}&amp;{d.groomName.charAt(0)}</span></div>
              <article data-sakinah-reveal className="sakinah-reveal sakinah-reveal-delay-1 relative md:col-span-5 md:col-start-8 md:mt-36">
                <div className="relative aspect-[.78] max-h-[560px] overflow-hidden bg-[#F2ECE2]">
                  {groomImage ? <img src={groomImage} alt={d.groomName} className="h-full w-full object-cover object-top"/> : <div className="flex h-full items-center justify-center" style={{ background: palette.portraitGroomFallback }}><span className="sakinah-display text-[11rem] italic text-[#FAF7F2]/85">{d.groomName.charAt(0)}</span></div>}
                  <div className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-20" style={{ background: `linear-gradient(to top, ${palette.wine65}, transparent)` }}><p className="text-[8px] font-bold tracking-[.25em] text-[#DFC08E]">02 <span className="mx-2">/</span> MEMPELAI PRIA</p></div>
                </div>
                <div className="relative z-10 -mt-3 mr-4 border-r border-[#C59B5F] bg-[#FAF7F2] py-4 pr-5 text-right sm:mr-10 sm:pr-7">
                  <h3 className="sakinah-display text-4xl leading-none text-[var(--plum)] sm:text-5xl">{d.groomName}</h3><p className="mt-2 text-[10px] font-semibold text-[var(--rosewood-ink)]">{d.groomFullName}</p><p className="mt-3 ml-auto max-w-sm text-[11px] leading-5 text-[var(--muted)]">{d.groomParents}</p>
                </div>
              </article>
            </div>
            <div className="mt-12 flex items-center justify-center gap-3 text-[9px] font-semibold tracking-[.2em] text-[#8F6D39]"><span className="h-px w-10 bg-[#C59B5F]/60"/>{d.brideName.toLocaleUpperCase('id-ID')} &amp; {d.groomName.toLocaleUpperCase('id-ID')}<span className="h-px w-10 bg-[#C59B5F]/60"/></div>
          </div>
        </section>

        {storyChapters.length > 0 && (
          <section id="sakinah-story" className="sakinah-sanctuary relative overflow-hidden px-5 py-24 text-[#FAF7F2] sm:px-12 lg:px-20 lg:py-32">
            <div className="sakinah-grain pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
            <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#C59B5F]/10 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-6xl">
              <header data-sakinah-reveal className="sakinah-reveal mb-14 flex flex-col gap-5 border-b border-[#DFC08E]/25 pb-8 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="flex items-center gap-3 text-[9px] font-bold tracking-[.34em] text-[#DFC08E]">
                    <span className="h-px w-8 bg-[#C59B5F]" />PERJALANAN CINTA
                  </p>
                  <h2 className="sakinah-display mt-3 text-5xl leading-[.92] text-[#FAF7F2] sm:text-6xl lg:text-[4.25rem]">
                    Kisah <em className="text-[#DFC08E]">Kami</em>
                  </h2>
                </div>
                <div className="flex items-center gap-3 self-start md:self-auto">
                  <span className="border border-[#C59B5F]/40 px-3 py-1.5 text-[9px] font-semibold tracking-[.2em] text-[#DFC08E]">
                    {storyChapters.length} BABAK
                  </span>
                  <span className="text-[10px] font-semibold tracking-[.14em] text-[#FAF7F2]/75">
                    {d.brideName} <span className="text-[#DFC08E]">&amp;</span> {d.groomName}
                  </span>
                </div>
              </header>

              {/* Mobile vertical chronicle + Desktop staggered editorial spread */}
              <div className="relative">
                {/* Desktop horizontal connector hairline */}
                <div aria-hidden="true" className="pointer-events-none absolute left-8 right-8 top-4 hidden h-px bg-gradient-to-r from-[#C59B5F]/20 via-[#DFC08E]/55 to-[#C59B5F]/20 md:block" />
                {/* Mobile vertical connector hairline */}
                <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-[11px] top-4 w-px bg-gradient-to-b from-[#DFC08E]/60 via-[#C59B5F]/35 to-transparent md:hidden" />

                <div className="grid gap-8 md:grid-cols-3 md:gap-7 lg:gap-9">
                  {storyChapters.map((item, idx) => (
                    <article
                      key={`${item.date}-${idx}`}
                      data-sakinah-reveal
                      className={`sakinah-reveal ${idx === 1 ? 'sakinah-reveal-delay-1 md:mt-8' : idx === 2 ? 'sakinah-reveal-delay-2 md:mt-16' : ''} relative pl-9 md:pl-0`}
                    >
                      {/* Mobile diamond milestone node */}
                      <span
                        aria-hidden="true"
                        className="absolute left-[5px] top-5 z-10 h-3.5 w-3.5 rotate-45 border border-[#DFC08E] md:hidden"
                        style={{ backgroundColor: palette.plum }}
                      />
                      {/* Desktop top diamond milestone node */}
                      <div className="mb-5 hidden items-center gap-3 md:flex">
                        <span
                          aria-hidden="true"
                          className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC08E]/70 text-[10px] font-bold tracking-[.12em] text-[#DFC08E] shadow-md"
                          style={{ backgroundColor: palette.plum }}
                        >
                          0{idx + 1}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-[.24em] text-[#DFC08E]/85">
                          {item.chapter || `BABAK 0${idx + 1}`}
                        </span>
                      </div>

                      <div
                        className="group relative overflow-hidden border border-[#C59B5F]/40 p-6 transition duration-500 hover:border-[#DFC08E]/75 sm:p-7"
                        style={{
                          background: `linear-gradient(155deg, ${isNavy ? 'rgba(22,43,71,0.58)' : 'rgba(81,36,58,0.52)'}, ${isNavy ? 'rgba(11,23,42,0.88)' : 'rgba(36,19,27,0.88)'})`,
                        }}
                      >
                        {/* Inner double hairline frame */}
                        <div aria-hidden="true" className="pointer-events-none absolute inset-2 border border-[#DFC08E]/15" />
                        {/* Watermark serif numeral */}
                        <span
                          aria-hidden="true"
                          className="sakinah-display pointer-events-none absolute -bottom-5 right-3 select-none text-[6.5rem] italic leading-none text-[#DFC08E]/[0.07]"
                        >
                          0{idx + 1}
                        </span>

                        <div className="relative">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFC08E]/20 pb-3">
                            <span className="text-[8px] font-bold uppercase tracking-[.24em] text-[#DFC08E] md:hidden">
                              {item.chapter || `BABAK 0${idx + 1}`}
                            </span>
                            <span className="inline-flex items-center gap-1.5 border border-[#C59B5F]/40 bg-[#C59B5F]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#DFC08E]">
                              <CalendarDays size={11} className="text-[#C59B5F]" />
                              {item.date}
                            </span>
                          </div>

                          <h3 className="sakinah-display mt-5 text-3xl leading-[1.08] text-[#FAF7F2] sm:text-[2.15rem]">
                            {item.title}
                          </h3>
                          <div className="my-3.5 h-px w-10 bg-[#C59B5F]/65 transition-all duration-500 group-hover:w-16" />
                          {item.story && (
                            <p className="text-xs leading-6 text-[#FAF7F2]/80">
                              {item.story}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section id="sakinah-event" className="relative overflow-hidden bg-[#F2ECE2] px-5 py-24 sm:px-12 lg:px-20 lg:py-32">
          <div className="mx-auto max-w-5xl">
            <header data-sakinah-reveal className="sakinah-reveal mb-14 flex flex-col gap-3 border-b border-[#C59B5F]/45 pb-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">WAKTU UNTUK MERAYAKAN</p><h2 className="sakinah-display mt-2 text-5xl leading-none text-[var(--plum)] sm:text-6xl">Rangkaian Acara</h2></div><p className="text-[10px] font-semibold tracking-[.14em] text-[var(--muted)]">{formatDate(d.eventDateFormatted)} <span className="text-[#C59B5F]">·</span> {d.city}</p></header>
            <div className="relative">
              <div aria-hidden="true" className="absolute bottom-8 left-[7px] top-8 w-px bg-[#C59B5F]/70 md:left-1/2 md:-translate-x-1/2" />
              {[
                { title:'Akad Nikah', time:d.akadTime, venue:d.akadVenue },
                { title:'Resepsi', time:d.resepsiTime, venue:d.resepsiVenue },
              ].map((event,index)=><div key={event.title} data-sakinah-reveal className={`sakinah-reveal ${index ? 'sakinah-reveal-delay-1' : ''} relative grid grid-cols-[1fr] md:grid-cols-2 md:gap-16`}>
                <div aria-hidden="true" className="absolute left-0 top-10 z-10 flex h-4 w-4 items-center justify-center rounded-full border border-[#8F6D39] bg-[#F2ECE2] md:left-1/2 md:-translate-x-1/2"><span className="h-1.5 w-1.5 rounded-full bg-[#8F6D39]"/></div>
                <article className={`pb-12 pl-9 md:pl-0 ${index===0?'md:col-start-1 md:pr-8 md:text-right':'md:col-start-2 md:row-start-2 md:pl-8 md:text-left'}`}>
                  <p className="text-[9px] font-bold tracking-[.25em] text-[#8F6D39]">0{index+1} <span className="mx-2 text-[#C59B5F]/70">/</span> {index===0?'JANJI SUCI':'SYUKURAN'}</p><h3 className="sakinah-display mt-2 text-4xl text-[var(--plum)] sm:text-5xl">{event.title}</h3><p className={`mt-3 inline-flex items-center gap-2 border-y border-[#C59B5F]/40 py-2 text-[10px] font-semibold tracking-[.08em] text-[var(--rosewood-ink)] ${index===0?'md:flex-row-reverse':''}`}><CalendarDays size={14} className="text-[#8F6D39]"/>{event.time}</p><p className={`mt-3 flex items-center gap-2 text-xs text-[var(--muted)] ${index===0?'md:justify-end':''}`}><MapPin size={14} className="shrink-0 text-[#8F6D39]"/>{event.venue}</p><a href={mapHref(d.mapsUrl,event.venue)} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 border-b border-[#8F6D39]/60 pb-1 text-[9px] font-bold tracking-[.15em] text-[var(--plum)] hover:text-[#8F6D39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]">BUKA PETUNJUK ARAH <ChevronRight size={13}/></a>
                </article>
                {index===0 && <div aria-hidden="true" className="hidden md:col-start-2 md:row-start-1 md:block"/>}
              </div>)}
            </div>
          </div>
        </section>

        <section id="sakinah-gift" className="sakinah-grain relative overflow-hidden bg-[#FAF7F2] px-5 py-24 text-[var(--plum)] sm:px-12 lg:px-20 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.72fr_1.28fr] lg:gap-20">
            <header data-sakinah-reveal className="sakinah-reveal lg:sticky lg:top-24 lg:self-start"><Gift size={21} className="text-[#8F6D39]"/><p className="mt-5 text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">TANDA KASIH</p><h2 className="sakinah-display mt-2 text-5xl leading-[.92] sm:text-6xl">Berbagi dalam doa.</h2><p className="mt-5 max-w-sm text-xs leading-6 text-[var(--muted)]">Doa restu Anda adalah hadiah yang paling berarti. Bagi yang berkenan, tanda kasih dapat disampaikan melalui rekening berikut.</p>
              {qrisImage && <div className="mt-8 inline-block border border-[#C59B5F]/55 bg-[#F2ECE2] p-3"><p className="mb-3 text-[8px] font-bold tracking-[.18em] text-[#8F6D39]">ATAU PINDAI QRIS</p><img src={qrisImage} alt="Kode QRIS" className="max-h-44"/></div>}
            </header>
            <div className="space-y-5">
              {[
                { bank:d.bankName, account:d.accountNumber, holder:d.accountHolder },
                { bank:d.secondaryBankName, account:d.secondaryAccountNumber, holder:d.secondaryAccountHolder },
              ].filter((account,index)=>index===0||Boolean(account.bank||account.account)).map((account,index)=><article data-sakinah-reveal key={`${account.bank}-${index}`} className={`sakinah-reveal ${index ? 'sakinah-reveal-delay-1' : ''} relative border border-[#C59B5F]/55 bg-[#F2ECE2] p-5 sm:p-8`}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-1.5 border border-[#C59B5F]/20"/><div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[9px] font-bold tracking-[.24em] text-[#8F6D39]">0{index+1} <span className="mx-2 text-[#C59B5F]/70">/</span> {account.bank || 'REKENING'}</p><p className="sakinah-display mt-3 break-all text-3xl tracking-[.07em] text-[var(--plum)] sm:text-4xl">{account.account || '—'}</p><p className="mt-2 text-[10px] text-[var(--muted)]">Atas nama <span className="font-semibold text-[var(--rosewood-ink)]">{account.holder || '—'}</span></p></div>{account.account && <button type="button" onClick={() => copyAccount(account.account,`${account.bank}-${index}`)} className="inline-flex shrink-0 items-center justify-center gap-2 self-start border border-[var(--plum)] px-4 py-2.5 text-[9px] font-bold tracking-[.15em] text-[var(--plum)] transition hover:bg-[var(--plum)] hover:text-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F] sm:self-center">{copied===`${account.bank}-${index}`?<Check size={13}/>:<Copy size={13}/>} {copied===`${account.bank}-${index}`?'TERSALIN':'SALIN'}</button>}</div>
              </article>)}
            </div>
          </div>
        </section>

        <section id="sakinah-rsvp" className="sakinah-sanctuary relative overflow-hidden px-5 py-24 text-[#FAF7F2] sm:px-12 lg:px-20 lg:py-32">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-[radial-gradient(ellipse_at_80%_25%,rgba(197,155,95,.1),transparent_50%)] lg:block" aria-hidden="true"/>
          <div data-sakinah-reveal className="sakinah-reveal relative mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.82fr_1.18fr] lg:gap-20">
            <aside className="py-2">
              <p className="text-[9px] font-bold tracking-[.32em] text-[#DFC08E]">KABAR KEHADIRAN</p><h2 className="sakinah-display mt-3 max-w-lg text-5xl leading-[.9] text-[#FAF7F2] sm:text-6xl">Sampai jumpa di hari bahagia.</h2><p className="mt-5 max-w-md text-xs leading-6 text-[#FAF7F2]/65">Kehadiran dan doa restu Anda akan menjadi kebahagiaan bagi kami.</p>
              <div className="mt-8 grid max-w-sm grid-cols-3 border-y border-[#DFC08E]/30 py-4">{[[visibleRsvpCounts.hadir,'Hadir'],[visibleRsvpCounts.ragu,'Ragu'],[visibleRsvpCounts.tidak,'Berhalangan']].map(([value,label])=><div key={label} className="text-left"><strong className="sakinah-display text-3xl text-[#DFC08E]">{value}</strong><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.13em] text-[#FAF7F2]/60">{label}</span></div>)}</div>
              <div className="mt-9"><div className="mb-4 flex items-baseline justify-between border-b border-[#DFC08E]/30 pb-2"><p className="text-[9px] font-bold tracking-[.2em] text-[#DFC08E]">UCAPAN TERBARU</p><span className="text-[9px] text-[#FAF7F2]/50">{entries.length}</span></div><div className="space-y-4">{entries.length ? entries.slice(0,2).map((entry,index)=><article key={`${entry.name}-${entry.time}-${index}`} className="border-l border-[#C59B5F] pl-3"><div className="flex items-baseline justify-between gap-3"><h3 className="sakinah-display text-xl font-semibold text-[#FAF7F2]">{entry.name}</h3><span className="shrink-0 text-[8px] text-[#FAF7F2]/50">{entry.time}</span></div><p className="mt-1 line-clamp-2 text-[10px] leading-5 text-[#FAF7F2]/65">{entry.message}</p></article>) : <p className="text-[11px] text-[#FAF7F2]/55">Doa pertama akan hadir di sini.</p>}</div></div>
            </aside>
            <div className="border border-[#C59B5F]/55 bg-[#FAF7F2] p-5 text-[var(--plum)] shadow-[0_22px_70px_rgba(0,0,0,.25)] sm:p-8 lg:p-10">
              <div className="mb-7 flex items-center justify-between border-b border-[#C59B5F]/35 pb-4"><div><p className="text-[9px] font-bold tracking-[.2em] text-[#8F6D39]">FORMULIR KEHADIRAN</p><p className="sakinah-display mt-1 text-2xl text-[var(--plum)]">Kirim salam dan doa</p></div><MessageCircle size={19} className="text-[#8F6D39]"/></div>
              <form onSubmit={submitFeedback} className="space-y-5">
                <label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[var(--muted)]">Nama</span><input value={formName} onChange={(event)=>setFormName(event.target.value)} maxLength={100} required placeholder="Nama Anda" className="mt-1 w-full border-0 border-b border-[var(--plum-25)] bg-transparent py-2 text-sm text-[var(--plum)] outline-none placeholder:text-[var(--muted-60)] focus:border-[#C59B5F] focus:ring-0" /></label>
                <div className="grid gap-5 sm:grid-cols-2"><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[var(--muted)]">Konfirmasi</span><select value={attendance} onChange={(event)=>setAttendance(event.target.value)} className="mt-1 w-full border-0 border-b border-[var(--plum-25)] bg-transparent py-2 text-sm text-[var(--plum)] outline-none focus:border-[#C59B5F] focus:ring-0"><option>Hadir</option><option>Ragu</option><option>Tidak Hadir</option></select></label><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[var(--muted)]">Jumlah tamu</span><select value={guestCount} onChange={(event)=>setGuestCount(event.target.value)} className="mt-1 w-full border-0 border-b border-[var(--plum-25)] bg-transparent py-2 text-sm text-[var(--plum)] outline-none focus:border-[#C59B5F] focus:ring-0"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option><option value="5">Keluarga</option></select></label></div>
                <label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[var(--muted)]">Ucapan &amp; doa</span><textarea value={wish} onChange={(event)=>setWish(event.target.value)} maxLength={600} required rows={3} placeholder="Tuliskan doa terbaik untuk kedua mempelai…" className="mt-1 w-full resize-y border-0 border-b border-[var(--plum-25)] bg-transparent py-2 text-sm leading-6 text-[var(--plum)] outline-none placeholder:text-[var(--muted-60)] focus:border-[#C59B5F] focus:ring-0" /></label>
                {notice && <p role="status" className="text-xs leading-5 text-[var(--muted)]">{notice}</p>}
                <button type="submit" className="inline-flex w-full items-center justify-center gap-2 bg-[var(--plum)] px-5 py-3 text-[9px] font-bold tracking-[.2em] text-[#FAF7F2] transition hover:bg-[var(--rosewood)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"><Send size={13}/> KIRIM KONFIRMASI &amp; UCAPAN</button>
                {isDemo && <p className="text-center text-[9px] leading-4 text-[var(--muted)]">Pratinjau katalog · formulir aktif setelah undangan diterbitkan</p>}
                {!isDemo && !isPublished && <p className="text-center text-[9px] leading-4 text-[var(--muted)]">Formulir akan aktif ketika undangan dipublikasikan.</p>}
              </form>
            </div>
          </div>
        </section>

        <footer className="sakinah-grain relative overflow-hidden bg-[#FAF7F2] px-5 py-24 text-[var(--plum)] sm:px-10 lg:py-32">
          <div className="pointer-events-none absolute -right-16 -top-20 sakinah-display text-[18rem] leading-none text-[var(--rose-04)] sm:right-0 sm:text-[28rem]" aria-hidden="true">&amp;</div>
          <div data-sakinah-reveal className="sakinah-reveal relative mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[.7fr_1.3fr] md:gap-20">
            <div className="mx-auto flex h-48 w-48 items-center justify-center border border-[#C59B5F]/65 p-2 sm:h-60 sm:w-60 md:mx-0"><div className="flex h-full w-full items-center justify-center border border-[#C59B5F]/35 bg-[#F2ECE2]"><span className="sakinah-display text-6xl italic tracking-[-.08em] text-[var(--plum)] sm:text-7xl">{d.brideName.charAt(0)}<span className="text-4xl text-[#8F6D39]">&amp;</span>{d.groomName.charAt(0)}</span></div></div>
            <div className="text-center md:text-left"><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">DENGAN PENUH SYUKUR</p><h2 className="sakinah-display mt-3 text-5xl leading-[.92] sm:text-7xl">{d.brideName}<br/><em className="text-[#8F6D39]">&amp; {d.groomName}</em></h2><p className="mt-5 max-w-lg text-xs leading-6 text-[var(--muted)] md:text-sm">Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir serta menyampaikan doa restu.</p><p className="sakinah-display mt-7 text-2xl italic text-[var(--rosewood)] sm:text-3xl">Wassalamu’alaikum warahmatullahi wabarakatuh</p><div className="my-7 h-px max-w-sm bg-gradient-to-r from-[#C59B5F]/70 to-transparent"/><p className="text-[9px] font-semibold tracking-[.2em] text-[#8F6D39]">{d.city.toLocaleUpperCase('id-ID')} <span className="mx-2 text-[#C59B5F]">·</span> {formatDate(d.eventDateFormatted).toLocaleUpperCase('id-ID')}</p></div>
          </div>
        </footer>
      </main>

      {/* Desktop Floating Right Editorial Chapter Rail */}
      {opened && (
        <nav
          aria-label="Navigasi bab undangan desktop"
          className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-end"
        >
          <div
            className="flex flex-col items-center gap-1.5 rounded-full border border-[#C59B5F]/45 px-1.5 py-2.5 shadow-[0_18px_48px_rgba(0,0,0,0.38)] backdrop-blur-md"
            style={{ backgroundColor: isNavy ? 'rgba(11, 23, 42, 0.9)' : 'rgba(36, 19, 27, 0.9)' }}
          >
            {chapters.map(({ target, label, Icon }, index) => {
              const isActive = activeChapter === index;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => scrollTo(target)}
                  aria-label={`${label} undangan`}
                  aria-current={isActive ? 'location' : undefined}
                  title={`0${index + 1} · ${label}`}
                  style={isActive ? { backgroundColor: palette.plum, color: '#DFC08E' } : undefined}
                  className={`group relative flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08E] ${
                    isActive
                      ? 'border-[#DFC08E]/80 shadow-sm'
                      : 'border-transparent text-[#FAF7F2]/70 hover:border-[#C59B5F]/50 hover:text-[#DFC08E]'
                  }`}
                >
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span
                    className="pointer-events-none absolute right-12 whitespace-nowrap rounded-full border border-[#C59B5F]/50 px-3 py-1 text-[9px] font-semibold uppercase tracking-[.16em] text-[#DFC08E] opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 translate-x-1"
                    style={{ backgroundColor: isNavy ? 'rgba(11, 23, 42, 0.95)' : 'rgba(36, 19, 27, 0.95)' }}
                  >
                    <span className="mr-1.5 text-[#FAF7F2]/60">0{index + 1}</span>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile Floating Luxury Capsule Dock */}
      {opened && (
        <nav
          aria-label="Navigasi undangan"
          className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(.65rem,env(safe-area-inset-bottom))] pointer-events-none lg:hidden"
        >
          <div
            className="pointer-events-auto flex max-w-[95vw] items-center gap-1.5 overflow-x-auto rounded-full border border-[#C59B5F]/50 px-2.5 py-1.5 shadow-[0_14px_38px_rgba(0,0,0,.45)] backdrop-blur-xl"
            style={{ backgroundColor: isNavy ? 'rgba(11, 23, 42, 0.93)' : 'rgba(36, 19, 27, 0.93)' }}
          >
            {chapters.map(({ target, label, Icon }, index) => {
              const isActive = activeChapter === index;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => scrollTo(target)}
                  aria-label={`${label} undangan`}
                  aria-current={isActive ? 'location' : undefined}
                  title={label}
                  style={isActive ? { backgroundColor: palette.plum, color: '#DFC08E' } : undefined}
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#DFC08E] ${
                    isActive
                      ? 'border-[#DFC08E]/65 shadow-[0_0_12px_rgba(223,192,142,0.18)]'
                      : 'border-transparent text-[#FAF7F2]/70 hover:text-[#DFC08E]'
                  }`}
                >
                  <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#DFC08E]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Theme-Matched Vinyl Music Player */}
      {opened && (
        <div className="fixed bottom-[4.85rem] right-3.5 z-30 lg:bottom-6 lg:left-6 lg:right-auto">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={playing ? 'Jeda musik latar' : 'Putar musik latar'}
            className="group relative flex items-center gap-3 rounded-full border border-[#C59B5F]/55 p-1.5 pr-1.5 sm:pr-4 shadow-[0_14px_36px_rgba(0,0,0,.42)] backdrop-blur-md transition duration-300 hover:border-[#DFC08E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08E]"
            style={{ backgroundColor: isNavy ? 'rgba(11, 23, 42, 0.92)' : 'rgba(36, 19, 27, 0.92)' }}
          >
            {/* Rotating Vinyl Disc */}
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DFC08E]/70 shadow-inner">
              <span
                className={`sakinah-vinyl-spin ${playing ? '' : 'sakinah-vinyl-paused'} absolute inset-0 rounded-full`}
                style={{
                  backgroundImage: isNavy
                    ? 'conic-gradient(from 40deg, transparent 0%, rgba(223,192,142,0.18) 12%, transparent 28%, rgba(255,255,255,0.08) 54%, transparent 72%), repeating-radial-gradient(circle at center, #08101F 0px, #08101F 2px, #162B47 3px, #0B172A 4px)'
                    : 'conic-gradient(from 40deg, transparent 0%, rgba(223,192,142,0.18) 12%, transparent 28%, rgba(255,255,255,0.08) 54%, transparent 72%), repeating-radial-gradient(circle at center, #1A0D13 0px, #1A0D13 2px, #3B1B2A 3px, #24131B 4px)',
                }}
              />
              {/* Inner Theme Label */}
              <span
                className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#DFC08E]/80 text-[#DFC08E]"
                style={{ backgroundColor: palette.plum }}
              >
                {playing ? <Pause size={9} strokeWidth={2.4} /> : <Play size={9} strokeWidth={2.4} className="translate-x-[0.5px]" />}
              </span>
              {/* Tonearm Needle */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -right-0.5 -top-0.5 z-20 h-4 w-0.5 origin-top rounded-full bg-[#DFC08E] shadow transition-transform duration-500 ${
                  playing ? 'rotate-[26deg]' : 'rotate-[8deg]'
                }`}
              />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[8px] font-bold uppercase tracking-[.22em] text-[#DFC08E]">
                {playing ? 'SEDANG DIPUTAR' : invitation?.audioUrl ? 'PUTAR MUSIK' : 'VINYL MUSIK'}
              </span>
              <span className="block max-w-[120px] truncate text-[10px] font-medium text-[#FAF7F2]/85">
                {d.songTitle}
              </span>
            </span>
          </button>
        </div>
      )}

      {!opened && <div className={`fixed inset-0 z-40 overflow-hidden bg-[var(--wine)] ${opening ? 'sakinah-cover-open' : ''}`} role="dialog" aria-modal="true" aria-label="Sampul undangan">
        <div
          className="sakinah-cover-door sakinah-cover-left absolute inset-y-0 left-0 w-1/2 border-r border-[#C59B5F]/40"
          style={{
            backgroundImage: `radial-gradient(ellipse at 75% 42%, rgba(197,155,95,.14), transparent 50%), radial-gradient(ellipse at bottom, ${palette.doorGlow}, transparent 55%), linear-gradient(135deg, ${palette.plum}, ${palette.wine})`,
          }}
        ><div className="absolute inset-3 border-y border-l border-[#C59B5F]/25 sm:inset-6" /></div>
        <div
          className="sakinah-cover-door sakinah-cover-right absolute inset-y-0 right-0 w-1/2 border-l border-[#C59B5F]/40"
          style={{
            backgroundImage: `radial-gradient(ellipse at 25% 42%, rgba(197,155,95,.14), transparent 50%), radial-gradient(ellipse at bottom, ${palette.doorGlow}, transparent 55%), linear-gradient(225deg, ${palette.plum}, ${palette.wine})`,
          }}
        ><div className="absolute inset-3 border-y border-r border-[#C59B5F]/25 sm:inset-6" /></div>
        <div className="sakinah-cover-content absolute inset-0 z-10 flex flex-col items-center justify-between px-6 py-10 text-center text-[#FAF7F2] sm:py-12">
          <div><p className="text-[9px] font-semibold tracking-[.35em] text-[#DFC08E] sm:text-[10px]">UNDANGAN PERNIKAHAN</p><div className="mx-auto mt-3 flex items-center justify-center gap-3"><span className="h-px w-7 bg-[#C59B5F]/55"/><p className="text-[9px] tracking-[.18em] text-[#FAF7F2]/75">{formatDate(d.eventDateFormatted).toLocaleUpperCase('id-ID')}</p><span className="h-px w-7 bg-[#C59B5F]/55"/></div></div>
          <div className="flex flex-col items-center">
            <p className="sakinah-display text-[2.8rem] leading-[.9] sm:text-6xl">{d.brideName}<span className="block py-1 text-[2rem] italic text-[#DFC08E] sm:text-4xl">&amp;</span>{d.groomName}</p>
            <button type="button" onClick={openInvitation} disabled={opening} aria-label="Buka undangan" className="group relative mt-7 flex h-24 w-24 items-center justify-center rounded-full border border-[#DFC08E]/85 bg-[radial-gradient(circle_at_35%_28%,#EED6AC,#C59B5F_56%,#8F6D39)] text-[var(--wine)] shadow-[0_12px_40px_rgba(197,155,95,.3),inset_0_2px_3px_rgba(255,250,240,.6)] transition duration-300 hover:scale-105 hover:shadow-[0_18px_48px_rgba(197,155,95,.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC08E]">
              <span className="sakinah-seal-orbit pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#DFC08E]/50" aria-hidden="true" />
              <span className="absolute inset-2 rounded-full border border-[var(--wine-35)]" aria-hidden="true" />
              <span className="sakinah-display text-2xl font-semibold">{d.brideName.charAt(0)}<span className="px-0.5 italic">&amp;</span>{d.groomName.charAt(0)}</span>
            </button>
            <p className="mt-5 text-[8px] font-semibold tracking-[.22em] text-[#DFC08E]">KETUK SEGEL UNTUK MEMBUKA</p>
          </div>
          <div
            className="w-full max-w-xs border border-[#C59B5F]/35 px-5 py-3"
            style={{ backgroundColor: isNavy ? 'rgba(35, 65, 107, 0.7)' : 'rgba(105, 60, 80, 0.65)' }}
          ><p className="text-[8px] tracking-[.2em] text-[#DFC08E]/85">KEPADA YTH.</p><p className="sakinah-display mt-1 truncate text-xl text-[#FAF7F2]">{guestDisplayName}</p></div>
        </div>
      </div>}

      {notice && <div role="status" className="fixed bottom-20 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 border border-[#C59B5F]/60 bg-[var(--wine)] px-4 py-2 text-center text-[11px] text-[#FAF7F2] shadow-xl">{notice}<button type="button" aria-label="Tutup pemberitahuan" onClick={()=>setNotice('')} className="ml-3 text-[#DFC08E]">×</button></div>}
    </div>
  );
};
