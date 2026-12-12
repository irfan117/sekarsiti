import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, CalendarDays, Check, ChevronRight, Copy, Gift, MapPin,
  Moon, Music2, Pause, Play, Send, Sparkles,
} from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const demo = {
  brideName: 'Rayhan', brideFullName: 'Rayhan Pradipta, IAI.',
  brideParents: 'Putra pertama Bapak Prof. Dr. Hendra Pradipta, M.T. dan Ibu Dra. Ratna Ningrum dari Bandung',
  groomName: 'Kalila', groomFullName: 'Kalila Nareswari, M.Sn.',
  groomParents: 'Putri bungsu Bapak Ir. Surya Atmaja Kusuma dan Ibu Dr. Sofia Maharani, M.Hum. dari Yogyakarta',
  eventDateFormatted: 'Sabtu, 23 Oktober 2027', countdownIsoDate: '2027-10-23T17:00:00',
  akadTime: '15.30 – 16.30 WIB', akadVenue: 'Grand Hall — Gedong Putih',
  resepsiTime: '18.30 – 21.00 WIB', resepsiVenue: 'Glasshouse Amphitheater — Gedong Putih',
  city: 'Bandung', mapsUrl: 'https://maps.google.com/?q=Gedong+Putih+Bandung',
  quoteText: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu supaya kamu cenderung dan merasa tenteram kepadanya.',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BANK CENTRAL ASIA', accountNumber: '4372 8910 44', accountHolder: 'Rayhan Pradipta',
  secondaryBankName: 'BANK MANDIRI', secondaryAccountNumber: '1310 0984 5512 0', secondaryAccountHolder: 'Kalila Nareswari',
  songTitle: 'Nocturne — Celestial Piano',
};

const chapters = [
  ['#eclipse-cover-story', 'Cerita'], ['#eclipse-couple', 'Mempelai'], ['#eclipse-countdown', 'Waktu'],
  ['#eclipse-events', 'Acara'], ['#eclipse-gift', 'Hadiah'], ['#eclipse-rsvp', 'RSVP'],
] as const;

const mapHref = (url: string, venue: string) => url || `https://maps.google.com/?q=${encodeURIComponent(venue)}`;

export const LEclipseDamourTemplate: React.FC<Props> = ({ onBackToLanding, onOrderViaWhatsApp, customData }) => {
  const d = { ...demo, ...customData };
  const isPublished = customData?.status === 'published' && Boolean(customData.id);
  const isDemo = !customData;
  const typographyOnly = customData?.designMode === 'typography_pure';
  const [coverOpen, setCoverOpen] = useState(false);
  const [coverOpening, setCoverOpening] = useState(false);
  const [alignment, setAlignment] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [copied, setCopied] = useState('');
  const [notice, setNotice] = useState('');
  const [guestName, setGuestName] = useState('');
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState('Hadir');
  const [guestCount, setGuestCount] = useState('2');
  const [message, setMessage] = useState('');
  const [entries, setEntries] = useState(customData?.guestbookEntries || []);
  const [localRsvpCounts, setLocalRsvpCounts] = useState({ hadir: 0, ragu: 0, tidak: 0 });
  const [countdown, setCountdown] = useState({ days: '000', hours: '00', minutes: '00', seconds: '00' });
  const audioRef = useRef<HTMLAudioElement>(null);

  const heroImage = !typographyOnly
    ? customData?.mediaSlots.heroImage || customData?.mediaSlots.spotlightImage || '/images/standard_editorial_floral_arch.jpg'
    : undefined;
  const brideImage = !typographyOnly ? customData?.mediaSlots.bridePortrait : undefined;
  const groomImage = !typographyOnly ? customData?.mediaSlots.groomPortrait : undefined;
  const qrisImage = customData?.qrisImageUrl || customData?.mediaSlots.qrisImageUrl;
  const compactDate = (d.countdownIsoDate || '').slice(0, 10).split('-').reverse().join(' / ');
  const rsvpCounts = useMemo(() => (customData?.rsvpList || []).reduce((counts, row) => {
    const state = row.attendance.toLocaleLowerCase('id-ID');
    if (state.includes('ragu') || state.includes('belum')) counts.ragu += 1;
    else if (state.includes('tidak') || state.includes('berhalangan')) counts.tidak += 1;
    else counts.hadir += 1;
    return counts;
  }, { hadir: 0, ragu: 0, tidak: 0 }), [customData?.rsvpList]);
  const totals = {
    hadir: rsvpCounts.hadir + localRsvpCounts.hadir,
    ragu: rsvpCounts.ragu + localRsvpCounts.ragu,
    tidak: rsvpCounts.tidak + localRsvpCounts.tidak,
  };

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — L'Éclipse d'Amour`;
  }, [d.brideName, d.groomName]);

  useEffect(() => {
    const target = new Date(d.countdownIsoDate).getTime();
    if (!Number.isFinite(target)) return undefined;
    const tick = () => {
      const distance = Math.max(0, target - Date.now());
      setCountdown({
        days: String(Math.floor(distance / 86400000)).padStart(3, '0'),
        hours: String(Math.floor((distance / 3600000) % 24)).padStart(2, '0'),
        minutes: String(Math.floor((distance / 60000) % 60)).padStart(2, '0'),
        seconds: String(Math.floor((distance / 1000) % 60)).padStart(2, '0'),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [d.countdownIsoDate]);

  useEffect(() => {
    setEntries(customData?.guestbookEntries || []);
  }, [customData?.guestbookEntries]);

  useEffect(() => {
    const queryName = new URLSearchParams(window.location.search).get('to') || new URLSearchParams(window.location.search).get('u');
    const safeGuest = (queryName || customData?.guestLinks?.[0]?.guestName || '').replace(/[<>]/g, '').trim().slice(0, 64);
    setGuestName(safeGuest);
    setName(safeGuest);
  }, [customData?.guestLinks]);

  useEffect(() => {
    if (!customData?.audioUrl || !audioRef.current) return;
    audioRef.current.src = customData.audioUrl;
  }, [customData?.audioUrl]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-eclipse-reveal]'));
    const sections = chapters.map(([selector], index) => ({ node: document.querySelector(selector), index }));
    if (!('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }
    const reveals = new IntersectionObserver((observations, observer) => observations.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealNodes.forEach((node) => reveals.observe(node));
    const navigation = new IntersectionObserver((observations) => observations.forEach((entry) => {
      if (entry.isIntersecting) {
        const section = sections.find((item) => item.node === entry.target);
        if (section) setActiveChapter(section.index);
      }
    }), { rootMargin: '-35% 0px -50% 0px' });
    sections.forEach(({ node }) => { if (node) navigation.observe(node); });
    return () => { reveals.disconnect(); navigation.disconnect(); };
  }, []);

  const openCover = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCoverOpen(true);
      return;
    }
    setCoverOpening(true);
    window.setTimeout(() => setCoverOpen(true), 1050);
  };

  const toggleAudio = async () => {
    if (!audioRef.current || !customData?.audioUrl) {
      setNotice('Musik latar belum tersedia untuk undangan ini.');
      return;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setNotice('Musik belum dapat diputar. Coba kembali.');
    }
  };

  const copyAccount = async (account: string, key: string) => {
    try {
      await navigator.clipboard.writeText(account.replace(/\s/g, ''));
      setCopied(key);
      window.setTimeout(() => setCopied(''), 2200);
    } catch {
      setNotice('Nomor rekening belum dapat disalin di perangkat ini.');
    }
  };

  const submitFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !message.trim()) {
      setNotice('Mohon lengkapi nama dan ucapan terlebih dahulu.');
      return;
    }
    if (!isPublished || !customData) {
      setNotice('Formulir aktif setelah undangan diterbitkan.');
      return;
    }
    const attendanceKey = attendance === 'Ragu' ? 'ragu' : attendance === 'Tidak Hadir' ? 'tidak' : 'hadir';
    const attendanceValue = attendanceKey === 'tidak' ? 'tidak_hadir' : attendanceKey;
    AdminStore.addRsvp(customData.id, {
      name: name.trim(), attendance: attendanceValue, count: guestCount === 'Keluarga' ? 5 : Number.parseInt(guestCount, 10) || 1,
    });
    AdminStore.addGuestbook(customData.id, { name: name.trim(), message: message.trim() });
    setLocalRsvpCounts((current) => ({ ...current, [attendanceKey]: current[attendanceKey] + 1 }));
    setEntries((current) => [{ name: name.trim(), message: message.trim(), time: 'Baru saja' }, ...current]);
    setMessage('');
    setNotice('Konfirmasi dan ucapan berhasil dikirim. Terima kasih.');
  };

  const jumpTo = (selector: string) => document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="eclipse-app min-h-screen overflow-x-hidden bg-[#0D111D] text-[#F5EFE6]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
        .eclipse-app { --night:#0D111D; --obsidian:#151B2E; --paper:#F5EFE6; --muted:#C5BDB0; --copper:#D48C70; --copper-light:#E8B49E; --wine:#8C2D38; --wine-deep:#591921; font-family:'Plus Jakarta Sans',sans-serif; }
        .eclipse-display { font-family:'Cormorant Garamond',Georgia,serif; }
        .eclipse-grain { background-image:radial-gradient(rgba(212,140,112,.08) .7px,transparent .7px),radial-gradient(rgba(245,239,230,.025) .7px,transparent .7px); background-size:22px 22px,14px 14px; }
        .eclipse-paper-grain { background-image:radial-gradient(rgba(140,45,56,.055) .7px,transparent .7px),radial-gradient(rgba(21,27,46,.025) .7px,transparent .7px); background-size:22px 22px,14px 14px; }
        .eclipse-ring { transform-origin:center; animation:eclipseOrbit 72s linear infinite; }
        .eclipse-ring-reverse { transform-origin:center; animation:eclipseOrbitReverse 54s linear infinite; }
        .eclipse-ribbon { transform-origin:50% 50%; animation:ribbonDrift 9s ease-in-out infinite; }
        .eclipse-reveal { opacity:0; transform:translate3d(0,22px,0); transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1); }
        .eclipse-reveal.is-visible { opacity:1; transform:translate3d(0,0,0); }
        .eclipse-reveal-delay { transition-delay:140ms; }
        @keyframes eclipseOrbit { to { transform:rotate(360deg); } }
        @keyframes eclipseOrbitReverse { to { transform:rotate(-360deg); } }
        @keyframes ribbonDrift { 0%,100% { transform:rotate(-2deg) translateY(0); } 50% { transform:rotate(2deg) translateY(-5px); } }
        @media(prefers-reduced-motion:reduce){.eclipse-app *, .eclipse-app *::before, .eclipse-app *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.eclipse-reveal{opacity:1;transform:none}}
      `}</style>
      <audio ref={audioRef} loop preload="none" />

      <header className="fixed inset-x-0 top-0 z-30 flex items-start justify-between p-3 sm:p-5 pointer-events-none">
        <div className="pointer-events-auto flex gap-2">
          {onBackToLanding && <button type="button" onClick={onBackToLanding} className="inline-flex items-center gap-2 border border-[#D48C70]/40 bg-[#0D111D]/80 px-3 py-2 text-[10px] font-medium tracking-wider text-[#F5EFE6] backdrop-blur-sm transition hover:border-[#D48C70] focus-visible:outline-2 focus-visible:outline-[#E8B49E]"><ArrowLeft size={14}/> Kembali</button>}
        </div>
        <div className="pointer-events-auto flex gap-2">
          {customData?.audioUrl && <button type="button" onClick={toggleAudio} aria-label={playing ? 'Jeda musik' : 'Putar musik'} className="inline-flex items-center gap-2 border border-[#D48C70]/40 bg-[#0D111D]/80 px-3 py-2 text-[10px] tracking-wider text-[#F5EFE6] backdrop-blur-sm hover:border-[#D48C70] focus-visible:outline-2 focus-visible:outline-[#E8B49E]">{playing ? <Pause size={14}/> : <Music2 size={14}/>}<span className="hidden sm:inline">{playing ? 'JEDA' : d.songTitle}</span></button>}
          {onOrderViaWhatsApp && !customData && <button type="button" onClick={onOrderViaWhatsApp} className="inline-flex items-center gap-2 border border-[#D48C70] bg-[#8C2D38] px-3 py-2 text-[10px] font-semibold tracking-wider text-[#F5EFE6] shadow-md transition hover:bg-[#D48C70] hover:text-[#0D111D] focus-visible:outline-2 focus-visible:outline-[#E8B49E]">PESAN TEMPLATE <span className="hidden sm:inline">· Rp69.000</span></button>}
        </div>
      </header>

      <main>
        <section id="eclipse-cover-story" className="eclipse-grain relative flex min-h-[100svh] items-center overflow-hidden bg-[#0D111D] px-5 py-24 sm:px-10 lg:px-20">
          <div className="pointer-events-none absolute -right-[22vw] top-1/2 hidden aspect-square w-[70vw] -translate-y-1/2 rounded-full border border-[#D48C70]/15 lg:block" />
          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
            <div data-eclipse-reveal className="eclipse-reveal order-2 lg:order-1">
              <p className="mb-6 flex items-center gap-3 text-[9px] font-semibold tracking-[.34em] text-[#E8B49E]"><span className="h-px w-9 bg-[#D48C70]"/>UNE HISTOIRE SOUS LES ÉTOILES</p>
              <h1 className="eclipse-display text-[clamp(3.8rem,12vw,7rem)] font-light leading-[.78] tracking-[-.04em] text-[#F5EFE6] sm:text-[6rem]">
                <span className="block">{d.brideName}</span><span className="my-2 block text-[2.2rem] italic text-[#D48C70] sm:text-4xl">&amp;</span><span className="block">{d.groomName}</span>
              </h1>
              <p className="mt-7 text-[10px] font-medium tracking-[.22em] text-[#C5BDB0]">{d.eventDateFormatted} <span className="mx-2 text-[#D48C70]">·</span> {d.city}</p>
              <p className="mt-5 max-w-md text-xs leading-7 text-[#C5BDB0]/80">Dua perjalanan berpendar di bawah langit yang sama. Dengan penuh syukur, kami mengundang Anda untuk hadir dalam perayaan kami.</p>
              <button type="button" onClick={() => jumpTo('#eclipse-events')} className="mt-8 inline-flex items-center gap-3 border-b border-[#D48C70]/60 pb-2 text-[9px] font-semibold tracking-[.22em] text-[#E8B49E] transition hover:border-[#E8B49E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D48C70]">JELAJAHI CERITA <ChevronRight size={14}/></button>
            </div>
            <div data-eclipse-reveal className="eclipse-reveal eclipse-reveal-delay relative mx-auto aspect-square w-full max-w-[360px] lg:order-2 lg:max-w-[470px]">
              <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <circle cx="300" cy="300" r="248" fill="none" stroke="#D48C70" strokeOpacity=".26" strokeWidth="1" strokeDasharray="2 8" className="eclipse-ring"/>
                <circle cx="300" cy="300" r="205" fill="none" stroke="#E8B49E" strokeOpacity=".44" strokeWidth="1" className="eclipse-ring-reverse"/>
                <ellipse cx="300" cy="300" rx="130" ry="222" fill="none" stroke="#D48C70" strokeOpacity=".52" strokeWidth="1" transform="rotate(42 300 300)"/>
                <ellipse cx="300" cy="300" rx="130" ry="222" fill="none" stroke="#C5BDB0" strokeOpacity=".25" strokeWidth="1" transform="rotate(-42 300 300)"/>
                <circle cx="300" cy="300" r="122" fill="url(#eclipseGlow)"/>
                <defs><radialGradient id="eclipseGlow"><stop stopColor="#D48C70" stopOpacity=".42"/><stop offset="1" stopColor="#8C2D38" stopOpacity=".04"/></radialGradient></defs>
                <circle cx="300" cy="300" r="66" fill="#151B2E" stroke="#D48C70" strokeWidth="1.2"/>
                <circle cx="300" cy="300" r="53" fill="none" stroke="#E8B49E" strokeOpacity=".65"/>
                <text x="300" y="310" textAnchor="middle" fill="#F5EFE6" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="32" fontStyle="italic">{d.brideName.charAt(0)} &amp; {d.groomName.charAt(0)}</text>
                {[0,45,90,135,180,225,270,315].map((angle) => <circle key={angle} cx="300" cy="52" r="2.5" fill="#E8B49E" transform={`rotate(${angle} 300 300)`}/>) }
              </svg>
              {heroImage && <div className="absolute bottom-[4%] right-[0%] h-[28%] w-[28%] overflow-hidden rounded-full border border-[#D48C70]/60 bg-[#151B2E] p-1 shadow-[0_0_40px_rgba(212,140,112,.18)]"><img src={heroImage} alt="Detail floral undangan" className="h-full w-full rounded-full object-cover"/></div>}
              <div className="eclipse-ribbon absolute left-[4%] top-[17%] h-16 w-36 -rotate-[24deg] border-y border-[#8C2D38]/80 bg-gradient-to-r from-[#591921]/10 via-[#8C2D38]/55 to-[#591921]/10 sm:h-20 sm:w-48" aria-hidden="true"/>
              <p className="absolute bottom-[3%] left-0 text-[8px] tracking-[.2em] text-[#C5BDB0]">OBSERVATOIRE · {compactDate}</p>
            </div>
          </div>
          <button type="button" onClick={() => jumpTo('#eclipse-couple')} aria-label="Gulir ke bagian selanjutnya" className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[#D48C70] hover:text-[#E8B49E] focus-visible:outline-2 focus-visible:outline-[#D48C70]"><ArrowDown size={17}/></button>
        </section>

        <section id="eclipse-couple" className="relative overflow-hidden bg-[#F5EFE6] px-5 py-24 text-[#151B2E] sm:px-10 lg:px-20 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <header data-eclipse-reveal className="eclipse-reveal mb-14 grid gap-4 border-b border-[#D48C70]/45 pb-7 md:grid-cols-[.6fr_1.4fr] md:items-end"><p className="text-[9px] font-semibold tracking-[.28em] text-[#8C2D38]">01 <span className="mx-2 text-[#D48C70]">/</span> LES DEUX ORBITES</p><h2 className="eclipse-display text-5xl leading-[.88] sm:text-7xl">Dua nama,<br/><em className="text-[#8C2D38]">satu semesta.</em></h2></header>
            <div className="relative grid gap-10 md:grid-cols-2 md:gap-24">
              {[
                { name:d.brideName, full:d.brideFullName, parents:d.brideParents, image:brideImage, role:'Orbit Pertama' },
                { name:d.groomName, full:d.groomFullName, parents:d.groomParents, image:groomImage, role:'Orbit Kedua' },
              ].map((person, index) => <article data-eclipse-reveal key={person.role} className={`eclipse-reveal ${index ? 'eclipse-reveal-delay' : ''} ${index ? 'md:mt-24' : ''}`}>
                <div className={`relative aspect-[.9] max-h-[540px] overflow-hidden bg-[#151B2E] ${index ? 'md:ml-6' : 'md:mr-6'}`}>
                  {person.image ? <img src={person.image} alt={person.name} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_35%_30%,#526077,#151B2E_60%,#0D111D)]"><span className="eclipse-display text-[12rem] font-light italic text-[#E8B49E]/80">{person.name.charAt(0)}</span></div>}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D111D]/80 to-transparent px-5 pb-5 pt-20"><p className="text-[8px] font-semibold tracking-[.24em] text-[#E8B49E]">0{index + 1} / {person.role.toLocaleUpperCase('id-ID')}</p></div>
                </div>
                <div className={`relative z-10 -mt-2 border-t border-[#D48C70]/70 bg-[#F5EFE6] py-5 ${index ? 'mr-5 pl-2 text-right sm:mr-12' : 'ml-5 pr-2 sm:ml-12'}`}>
                  <h3 className="eclipse-display text-4xl leading-none sm:text-5xl">{person.name}</h3><p className="mt-2 text-[10px] font-medium text-[#151B2E]/80">{person.full}</p><p className="mt-3 text-[11px] leading-6 text-[#151B2E]/65">{person.parents}</p>
                </div>
              </article>)}
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[37%] hidden h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border border-[#D48C70]/60 bg-[#151B2E] text-[#E8B49E] md:flex"><span className="eclipse-display text-sm italic">{d.brideName.charAt(0)}&amp;{d.groomName.charAt(0)}</span></div>
            </div>
          </div>
        </section>

        <section id="eclipse-countdown" className="eclipse-grain relative overflow-hidden bg-[#151B2E] px-5 py-24 text-[#F5EFE6] sm:px-10 lg:px-20 lg:py-32">
          <div className="pointer-events-none absolute -right-24 top-1/2 h-[32rem] w-[32rem] -translate-y-1/2 rounded-full border border-[#D48C70]/15"/>
          <div className="relative mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.7fr_1.3fr] lg:items-end">
            <header data-eclipse-reveal className="eclipse-reveal"><p className="text-[9px] font-semibold tracking-[.3em] text-[#E8B49E]">02 / SEBELUM KITA BERTEMU</p><h2 className="eclipse-display mt-4 text-5xl leading-[.9] sm:text-6xl">Saat semesta<br/><em className="text-[#D48C70]">menjadi saksi.</em></h2><p className="mt-5 text-[10px] tracking-[.14em] text-[#C5BDB0]">{d.eventDateFormatted}</p></header>
            <div data-eclipse-reveal className="eclipse-reveal eclipse-reveal-delay grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {[[countdown.days,'Hari'],[countdown.hours,'Jam'],[countdown.minutes,'Menit'],[countdown.seconds,'Detik']].map(([value,label]) => <div key={label} className="border-t border-[#D48C70]/50 pt-4"><span className="eclipse-display text-5xl font-light tabular-nums text-[#F5EFE6] sm:text-6xl">{value}</span><span className="mt-2 block text-[8px] font-semibold uppercase tracking-[.22em] text-[#E8B49E]">{label}</span></div>)}
            </div>
          </div>
        </section>

        <section id="eclipse-events" className="relative overflow-hidden bg-[#F5EFE6] px-5 py-24 text-[#151B2E] sm:px-10 lg:px-20 lg:py-32">
          <div className="mx-auto max-w-5xl">
            <header data-eclipse-reveal className="eclipse-reveal mb-14 flex flex-col gap-4 border-b border-[#D48C70]/50 pb-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-semibold tracking-[.3em] text-[#8C2D38]">03 / THE GATHERING</p><h2 className="eclipse-display mt-3 text-5xl sm:text-6xl">Malam yang dinanti</h2></div><p className="text-[10px] font-medium tracking-[.12em] text-[#151B2E]/65">{d.city} · {d.eventDateFormatted}</p></header>
            <div className="relative">
              <div aria-hidden="true" className="absolute bottom-5 left-[6px] top-5 w-px bg-[#D48C70]/65 sm:left-1/2 sm:-translate-x-1/2"/>
              {[{title:'Akad Nikah',time:d.akadTime,venue:d.akadVenue},{title:'Resepsi',time:d.resepsiTime,venue:d.resepsiVenue}].map((event,index) => <article data-eclipse-reveal key={event.title} className={`eclipse-reveal ${index ? 'eclipse-reveal-delay' : ''} relative grid gap-5 pb-12 pl-8 sm:grid-cols-2 sm:gap-14 sm:pl-0 ${index ? 'sm:mt-6' : ''}`}>
                <span aria-hidden="true" className="absolute left-0 top-2 h-3.5 w-3.5 rounded-full border border-[#8C2D38] bg-[#F5EFE6] sm:left-1/2 sm:-translate-x-1/2"/>
                <div className={index ? 'sm:col-start-2 sm:row-start-1' : 'sm:pr-10 sm:text-right'}><p className="text-[8px] font-semibold tracking-[.24em] text-[#8C2D38]">0{index+1} / {index ? 'CELEBRATION' : 'CEREMONY'}</p><h3 className="eclipse-display mt-2 text-4xl sm:text-5xl">{event.title}</h3><p className="mt-3 inline-flex items-center gap-2 border-y border-[#D48C70]/45 py-2 text-[10px] font-medium"><CalendarDays size={14} className="text-[#8C2D38]"/>{event.time}</p><p className={`mt-3 flex items-center gap-2 text-xs text-[#151B2E]/65 ${index ? '' : 'sm:justify-end'}`}><MapPin size={14} className="shrink-0 text-[#8C2D38]"/>{event.venue}</p><a href={mapHref(d.mapsUrl,event.venue)} target="_blank" rel="noreferrer" className={`mt-4 inline-flex items-center gap-2 border-b border-[#8C2D38]/45 pb-1 text-[9px] font-semibold tracking-[.15em] text-[#151B2E] hover:text-[#8C2D38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D48C70] ${index ? '' : 'sm:flex-row-reverse'}`}>BUKA PETA <ChevronRight size={13}/></a></div>
                {index === 0 && <div aria-hidden="true" className="hidden sm:block"/>}
              </article>)}
            </div>
          </div>
        </section>

        <section id="eclipse-gift" className="eclipse-grain relative overflow-hidden bg-[#0D111D] px-5 py-24 text-[#F5EFE6] sm:px-10 lg:px-20 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.7fr_1.3fr] lg:gap-20">
            <header data-eclipse-reveal className="eclipse-reveal lg:sticky lg:top-24 lg:self-start"><Gift size={20} className="text-[#D48C70]"/><p className="mt-5 text-[9px] font-semibold tracking-[.3em] text-[#E8B49E]">04 / TANDA KASIH</p><h2 className="eclipse-display mt-3 text-5xl leading-[.9] sm:text-6xl">Sebuah doa<br/><em className="text-[#D48C70]">telah cukup.</em></h2><p className="mt-5 max-w-sm text-xs leading-6 text-[#C5BDB0]/75">Doa restu Anda adalah hadiah terindah. Jika berkenan, tanda kasih dapat disampaikan melalui rekening berikut.</p>
              {qrisImage && <div className="mt-7 inline-block border border-[#D48C70]/45 bg-[#F5EFE6] p-3"><p className="mb-3 text-[8px] font-semibold tracking-[.2em] text-[#8C2D38]">PEMBAYARAN DIGITAL</p><img src={qrisImage} alt="Kode QRIS" className="max-h-44"/></div>}
            </header>
            <div className="space-y-4">{[
              {bank:d.bankName,account:d.accountNumber,holder:d.accountHolder},
              {bank:d.secondaryBankName,account:d.secondaryAccountNumber,holder:d.secondaryAccountHolder},
            ].filter((account,index) => index === 0 || Boolean(account.bank || account.account)).map((account,index) => <article data-eclipse-reveal key={`${account.bank}-${index}`} className={`eclipse-reveal ${index ? 'eclipse-reveal-delay' : ''} relative border border-[#D48C70]/40 bg-[#151B2E]/75 p-5 sm:p-8`}>
              <div aria-hidden="true" className="absolute inset-2 border border-[#D48C70]/10"/><div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[8px] font-semibold tracking-[.24em] text-[#E8B49E]">0{index+1} / {account.bank || 'REKENING'}</p><p className="eclipse-display mt-3 break-all text-3xl tracking-[.06em] sm:text-4xl">{account.account || '—'}</p><p className="mt-2 text-[10px] text-[#C5BDB0]/70">Atas nama <span className="text-[#F5EFE6]">{account.holder || '—'}</span></p></div>{account.account && <button type="button" onClick={() => copyAccount(account.account,`${account.bank}-${index}`)} className="inline-flex items-center justify-center gap-2 self-start border border-[#D48C70]/55 px-4 py-2.5 text-[9px] font-semibold tracking-[.16em] text-[#E8B49E] transition hover:bg-[#D48C70] hover:text-[#0D111D] focus-visible:outline-2 focus-visible:outline-[#D48C70] sm:self-center">{copied === `${account.bank}-${index}` ? <Check size={13}/> : <Copy size={13}/>} {copied === `${account.bank}-${index}` ? 'TERSALIN' : 'SALIN NOMOR'}</button>}</div>
            </article>)}</div>
          </div>
        </section>

        <section id="eclipse-rsvp" className="relative overflow-hidden bg-[#F5EFE6] px-5 py-24 text-[#151B2E] sm:px-10 lg:px-20 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <aside data-eclipse-reveal className="eclipse-reveal"><p className="text-[9px] font-semibold tracking-[.3em] text-[#8C2D38]">05 / RSVP &amp; UCAPAN</p><h2 className="eclipse-display mt-4 text-5xl leading-[.9] sm:text-6xl">Sampai di bawah<br/><em className="text-[#8C2D38]">langit yang sama.</em></h2><p className="mt-5 max-w-sm text-xs leading-6 text-[#151B2E]/65">Kehadiran dan doa restu Anda akan menjadi bagian dari kisah kami.</p>
              <div className="mt-8 grid max-w-sm grid-cols-3 border-y border-[#D48C70]/45 py-4">{[[totals.hadir,'Hadir'],[totals.ragu,'Ragu'],[totals.tidak,'Absen']].map(([value,label]) => <div key={label} className="text-center"><span className="eclipse-display text-3xl">{value}</span><span className="mt-1 block text-[8px] font-semibold uppercase tracking-[.17em] text-[#8C2D38]">{label}</span></div>)}</div>
              <p className="mt-7 text-[9px] font-semibold tracking-[.19em] text-[#8C2D38]">{entries.length} PESAN DARI PARA TAMU</p>
            </aside>
            <div data-eclipse-reveal className="eclipse-reveal eclipse-reveal-delay border border-[#D48C70]/45 bg-white/55 p-5 sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-[#D48C70]/35 pb-4"><div><p className="text-[8px] font-semibold tracking-[.23em] text-[#8C2D38]">KIRIM KONFIRMASI</p><h3 className="eclipse-display mt-1 text-3xl">Ucapan &amp; doa</h3></div><Sparkles size={18} className="text-[#D48C70]"/></div>
              <form onSubmit={submitFeedback} className="space-y-5">
                <label className="block"><span className="text-[8px] font-semibold uppercase tracking-[.16em] text-[#151B2E]/60">Nama</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required placeholder="Nama Anda" className="mt-1 w-full border-0 border-b border-[#151B2E]/25 bg-transparent py-2 text-sm text-[#151B2E] outline-none placeholder:text-[#151B2E]/35 focus:border-[#8C2D38] focus:ring-0"/></label>
                <div className="grid gap-5 sm:grid-cols-2"><label className="block"><span className="text-[8px] font-semibold uppercase tracking-[.16em] text-[#151B2E]/60">Konfirmasi</span><select value={attendance} onChange={(event) => setAttendance(event.target.value)} className="mt-1 w-full border-0 border-b border-[#151B2E]/25 bg-transparent py-2 text-sm text-[#151B2E] outline-none focus:border-[#8C2D38] focus:ring-0"><option>Hadir</option><option>Ragu</option><option>Tidak Hadir</option></select></label><label className="block"><span className="text-[8px] font-semibold uppercase tracking-[.16em] text-[#151B2E]/60">Jumlah tamu</span><select value={guestCount} onChange={(event) => setGuestCount(event.target.value)} className="mt-1 w-full border-0 border-b border-[#151B2E]/25 bg-transparent py-2 text-sm text-[#151B2E] outline-none focus:border-[#8C2D38] focus:ring-0"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option><option value="Keluarga">Keluarga</option></select></label></div>
                <label className="block"><span className="text-[8px] font-semibold uppercase tracking-[.16em] text-[#151B2E]/60">Pesan untuk mempelai</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={600} required rows={3} placeholder="Tuliskan doa terbaik…" className="mt-1 w-full resize-y border-0 border-b border-[#151B2E]/25 bg-transparent py-2 text-sm leading-6 text-[#151B2E] outline-none placeholder:text-[#151B2E]/35 focus:border-[#8C2D38] focus:ring-0"/></label>
                {notice && <p role="status" className="text-xs text-[#8C2D38]">{notice}</p>}
                <button type="submit" className="inline-flex w-full items-center justify-center gap-2 bg-[#151B2E] px-5 py-3 text-[9px] font-semibold tracking-[.2em] text-[#F5EFE6] transition hover:bg-[#8C2D38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D48C70]"><Send size={13}/> KIRIM RSVP &amp; UCAPAN</button>
                {isDemo && <p className="text-center text-[9px] text-[#151B2E]/55">Pratinjau katalog · formulir aktif setelah undangan diterbitkan</p>}
                {!isDemo && !isPublished && <p className="text-center text-[9px] text-[#151B2E]/55">Formulir aktif setelah undangan diterbitkan.</p>}
              </form>
              <div className="mt-7 max-h-64 space-y-4 overflow-y-auto border-t border-[#D48C70]/35 pt-5">{entries.length ? entries.map((entry,index) => <article key={`${entry.name}-${entry.time}-${index}`} className="border-l border-[#D48C70]/60 pl-3"><div className="flex items-baseline justify-between gap-3"><h4 className="eclipse-display text-xl font-semibold">{entry.name}</h4><span className="shrink-0 text-[8px] text-[#151B2E]/50">{entry.time}</span></div><p className="mt-1 whitespace-pre-line text-[11px] leading-5 text-[#151B2E]/70">{entry.message}</p></article>) : <p className="py-2 text-center text-xs text-[#151B2E]/55">Jadilah yang pertama mengirim doa.</p>}</div>
            </div>
          </div>
        </section>

        <footer className="eclipse-grain relative overflow-hidden bg-[#0D111D] px-5 py-24 text-center text-[#F5EFE6] sm:px-10 lg:py-32">
          <div data-eclipse-reveal className="eclipse-reveal relative mx-auto max-w-3xl">
            <p className="text-[9px] font-semibold tracking-[.3em] text-[#E8B49E]">ET LEURS ORBITES NE FONT QU'UN</p>
            <div className="relative mx-auto mt-8 flex h-36 w-36 items-center justify-center rounded-full border border-[#D48C70]/60"><span className="absolute inset-2 rounded-full border border-dashed border-[#D48C70]/35 eclipse-ring"/><span className="eclipse-display text-3xl italic text-[#F5EFE6]">{d.brideName.charAt(0)}&amp;{d.groomName.charAt(0)}</span></div>
            <h2 className="eclipse-display mt-8 text-5xl sm:text-7xl">À bientôt, <em className="text-[#D48C70]">sous les étoiles.</em></h2>
            <p className="mx-auto mt-5 max-w-lg text-xs leading-6 text-[#C5BDB0]/75">Merupakan kebahagiaan bagi kami apabila Anda hadir dan memberikan doa restu.</p>
            <p className="mt-7 text-[9px] font-medium tracking-[.2em] text-[#C5BDB0]/65">{d.city.toLocaleUpperCase('id-ID')} · {d.eventDateFormatted.toLocaleUpperCase('id-ID')}</p>
          </div>
        </footer>
      </main>

      <nav aria-label="Navigasi undangan" className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pointer-events-none">
        <div className="pointer-events-auto flex max-w-[96vw] items-center gap-1 overflow-x-auto border border-[#D48C70]/35 bg-[#0D111D]/95 p-1.5 shadow-[0_10px_35px_rgba(13,17,29,.35)] backdrop-blur-sm">
          {chapters.map(([target,label],index) => <button key={target} type="button" onClick={() => document.querySelector(target)?.scrollIntoView({ behavior:'smooth' })} aria-label={`${label} undangan`} aria-current={activeChapter === index ? 'location' : undefined} className={`shrink-0 px-3 py-2 text-[8px] font-medium uppercase tracking-[.14em] transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E8B49E] ${activeChapter === index ? 'bg-[#8C2D38] text-[#F5EFE6]' : 'text-[#C5BDB0] hover:bg-[#151B2E] hover:text-[#E8B49E]'}`}>{label}</button>)}
        </div>
      </nav>

      {!coverOpen && <section role="dialog" aria-modal="true" aria-label="Sampul undangan L'Éclipse d'Amour" className={`fixed inset-0 z-50 flex min-h-[100svh] flex-col justify-between overflow-x-hidden overflow-y-auto bg-[#0D111D] px-5 py-6 text-center text-[#F5EFE6] sm:px-10 sm:py-8 ${coverOpening ? 'eclipse-cover-opening' : ''}`}>
        <style>{`.eclipse-cover-opening{animation:eclipseCoverAway 1.05s cubic-bezier(.76,0,.24,1) forwards}@keyframes eclipseCoverAway{to{transform:translateY(-102%);opacity:0;visibility:hidden}}`}</style>
        <div className="absolute inset-4 border border-[#D48C70]/25 sm:inset-7" aria-hidden="true"/>
        <div className="relative z-10 flex items-center justify-between gap-3 text-left">
          {onBackToLanding && <button type="button" onClick={onBackToLanding} className="inline-flex items-center gap-2 text-[9px] font-medium tracking-[.15em] text-[#C5BDB0] hover:text-[#E8B49E] focus-visible:outline-2 focus-visible:outline-[#D48C70]"><ArrowLeft size={14}/> KEMBALI</button>}
          {onOrderViaWhatsApp && !customData && <button type="button" onClick={onOrderViaWhatsApp} className="border border-[#D48C70]/55 px-3 py-2 text-[8px] font-medium tracking-[.15em] text-[#E8B49E] hover:bg-[#8C2D38] focus-visible:outline-2 focus-visible:outline-[#D48C70]">PESAN TEMPLATE · Rp69.000</button>}
        </div>
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center py-6">
          <p className="text-[9px] font-medium tracking-[.34em] text-[#E8B49E]">INVITATION AU MARIAGE</p>
          <p className="mt-3 text-[9px] tracking-[.18em] text-[#C5BDB0]">{d.eventDateFormatted.toLocaleUpperCase('id-ID')}</p>
          <div className="relative my-6 aspect-square w-[min(62vw,270px)] sm:my-8 sm:w-[330px]">
            <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
              <circle cx="200" cy="200" r="176" fill="none" stroke="#D48C70" strokeOpacity=".25" strokeDasharray="2 7" className="eclipse-ring"/>
              <circle cx="200" cy="200" r="145" fill="none" stroke="#E8B49E" strokeOpacity=".5" className="eclipse-ring-reverse"/>
              <ellipse cx="200" cy="200" rx="92" ry="152" fill="none" stroke="#D48C70" strokeOpacity=".7" transform="rotate(38 200 200)"/>
              <circle cx="200" cy="200" r="76" fill="#151B2E" stroke="#D48C70"/>
              <circle cx="200" cy="200" r="62" fill="none" stroke="#E8B49E" strokeOpacity=".45"/>
              <g style={{ transform:`rotate(${(alignment / 100) * 70 - 35}deg)`, transformOrigin:'200px 200px', transition:'transform .12s ease-out' }}><circle cx="200" cy="76" r="47" fill="#0D111D" stroke="#D48C70" strokeWidth="1.2"/><circle cx="200" cy="76" r="42" fill="none" stroke="#8C2D38" strokeOpacity=".7"/></g>
              <text x="200" y="207" textAnchor="middle" fill="#F5EFE6" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="22" fontStyle="italic">{d.brideName.charAt(0)} &amp; {d.groomName.charAt(0)}</text>
            </svg>
          </div>
          <h1 className="eclipse-display text-4xl font-light leading-none sm:text-6xl">{d.brideName}<span className="mx-3 text-[#D48C70]">&amp;</span>{d.groomName}</h1>
          <p className="mt-3 text-[8px] font-medium tracking-[.22em] text-[#C5BDB0]">{guestName ? `UNTUK ${guestName.toLocaleUpperCase('id-ID')}` : 'DUA ORBITES · SATU TAKDIR'}</p>
          <label htmlFor="eclipse-alignment" className="mt-8 w-full max-w-xs text-left"><span className="mb-3 flex items-center justify-between text-[8px] font-medium tracking-[.16em] text-[#C5BDB0]"><span>SELARASKAN ORBIT</span><span className="text-[#E8B49E]">{alignment}%</span></span><input id="eclipse-alignment" type="range" min="0" max="100" value={alignment} onChange={(event) => { const value = Number(event.target.value); setAlignment(value); if (value === 100) openCover(); }} aria-valuetext={`${alignment} persen terselaraskan`} className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#151B2E] accent-[#D48C70] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8B49E]"/></label>
          <button type="button" onClick={openCover} className="mt-6 inline-flex items-center gap-2 border border-[#D48C70]/65 px-5 py-3 text-[9px] font-medium tracking-[.22em] text-[#E8B49E] transition hover:bg-[#8C2D38] hover:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B49E]"><Moon size={14}/> BUKA UNDANGAN</button>
        </div>
        <p className="relative z-10 text-[8px] tracking-[.2em] text-[#C5BDB0]/55">{d.city.toLocaleUpperCase('id-ID')} · {compactDate}</p>
      </section>}

      {notice && <div role="status" className="fixed bottom-20 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 border border-[#D48C70]/55 bg-[#0D111D] px-4 py-2 text-center text-[11px] text-[#F5EFE6] shadow-xl">{notice}<button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice('')} className="ml-3 text-[#E8B49E]">×</button></div>}
    </div>
  );
};
