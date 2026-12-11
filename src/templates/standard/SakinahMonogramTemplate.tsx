import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  Gift,
  MapPin,
  Pause,
  Play,
  Send,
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

const chapters = [
  ['#sakinah-home', 'Pembuka'],
  ['#sakinah-ayat', 'Doa'],
  ['#sakinah-couple', 'Mempelai'],
  ['#sakinah-event', 'Acara'],
  ['#sakinah-gift', 'Hadiah'],
  ['#sakinah-rsvp', 'RSVP'],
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
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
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

  return (
    <div className="sakinah-app min-h-screen bg-[#FAF7F2] text-[#0B2B24]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .sakinah-app { --forest:#0B2B24; --deep:#061A16; --leaf:#174438; --ink:#244238; --muted:#63756C; --ivory:#FAF7F2; --paper:#F2ECE2; --gold:#C59B5F; --gold-hi:#DFC08E; font-family:'Plus Jakarta Sans',sans-serif; }
        .sakinah-display { font-family:'Cormorant Garamond',Georgia,serif; }
        .sakinah-grain { background-image:radial-gradient(rgba(197,155,95,.1) .7px,transparent .7px),radial-gradient(rgba(11,43,36,.025) .7px,transparent .7px); background-size:22px 22px,13px 13px; }
        .sakinah-sanctuary { background-color:var(--deep); background-image:radial-gradient(ellipse at 50% 0%,rgba(197,155,95,.17),transparent 46%),radial-gradient(ellipse at 100% 100%,rgba(42,105,82,.23),transparent 45%); }
        .sakinah-rule { height:1px; background:linear-gradient(90deg,transparent,rgba(197,155,95,.72),transparent); }
        .sakinah-cover-door { transition:transform 1.3s cubic-bezier(.77,0,.175,1); }
        .sakinah-cover-open .sakinah-cover-left { transform:translateX(-102%); }
        .sakinah-cover-open .sakinah-cover-right { transform:translateX(102%); }
        .sakinah-cover-open .sakinah-cover-content { opacity:0; transform:scale(.96); transition:opacity .4s ease,transform .65s ease; }
        .sakinah-arch { border-radius:999px 999px 0 0; }
        .sakinah-reveal { animation:sakinahRise .8s cubic-bezier(.22,1,.36,1) both; }
        @keyframes sakinahRise { from {opacity:0;transform:translateY(18px)} to {opacity:1;transform:translateY(0)} }
        @media(prefers-reduced-motion:reduce){.sakinah-app *, .sakinah-app *::before,.sakinah-app *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
      `}</style>

      <audio ref={audioRef} loop preload="none" />

      <header className="fixed inset-x-0 top-0 z-30 flex items-start justify-between p-3 sm:p-5 pointer-events-none">
        <div className="pointer-events-auto flex gap-2">
          {onBackToLanding && <button type="button" onClick={onBackToLanding} className="inline-flex items-center gap-2 border border-[#C59B5F]/50 bg-[#FAF7F2]/95 px-3 py-2 text-[11px] font-semibold tracking-wide text-[#0B2B24] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"><ArrowLeft size={14} /> Kembali</button>}
        </div>
        <div className="pointer-events-auto flex gap-2">
          {invitation?.audioUrl && <button type="button" onClick={toggleMusic} aria-label={playing ? 'Jeda musik' : 'Putar musik'} className="inline-flex items-center gap-2 border border-[#C59B5F]/50 bg-[#0B2B24]/95 px-3 py-2 text-[10px] font-semibold tracking-[.12em] text-[#DFC08E] shadow-sm transition hover:bg-[#174438] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]">{playing ? <Pause size={14} /> : <Play size={14} />}<span className="hidden sm:inline">{playing ? 'JEDA' : 'MUSIK'}</span></button>}
          {onOrderViaWhatsApp && !invitation && <button type="button" onClick={onOrderViaWhatsApp} className="inline-flex items-center gap-2 border border-[#C59B5F] bg-[#C59B5F] px-3 py-2 text-[10px] font-bold tracking-[.1em] text-[#061A16] shadow-md transition hover:bg-[#DFC08E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">PESAN TEMPLATE <span className="hidden sm:inline">· Rp69.000</span></button>}
        </div>
      </header>

      <main className="overflow-x-hidden">
        <section id="sakinah-home" className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#FAF7F2] px-5 pb-20 pt-24 sm:px-12 lg:px-20">
          <div className="absolute inset-4 border border-[#C59B5F]/25 sm:inset-8" aria-hidden="true" />
          <div className="sakinah-grain absolute inset-0 opacity-80" aria-hidden="true" />
          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.04fr_.96fr] lg:gap-16">
            <div className="order-2 text-center lg:order-1 lg:text-left sakinah-reveal">
              <p className="mb-5 flex items-center justify-center gap-3 text-[9px] font-bold tracking-[.32em] text-[#8F6D39] lg:justify-start sm:text-[10px]"><span className="h-px w-9 bg-[#C59B5F]" />UNDANGAN PERNIKAHAN<span className="h-px w-9 bg-[#C59B5F] lg:hidden" /></p>
              <h1 className="sakinah-display text-[3.5rem] font-medium leading-[.82] tracking-[-.04em] text-[#0B2B24] sm:text-[5.5rem] lg:text-[clamp(5rem,8vw,8rem)]">
                <span className="block">{d.brideName}</span><span className="my-1 block text-[2.4rem] italic font-normal text-[#C59B5F] sm:text-[3.4rem] lg:text-[4rem]">&amp;</span><span className="block">{d.groomName}</span>
              </h1>
              <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.2em] text-[#244238] sm:text-xs">{formatDate(d.eventDateFormatted)} <span className="mx-1 text-[#C59B5F]">·</span> {d.city}</p>
              <div className="sakinah-rule my-6 max-w-sm lg:mx-0 mx-auto" />
              <p className="mx-auto max-w-md text-xs leading-7 text-[#63756C] sm:text-sm lg:mx-0">Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menjadi bagian dari hari penuh syukur kami.</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
                <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.18em] text-[#63756C]"><CalendarDays size={15} className="text-[#8F6D39]" />{formatDate(d.eventDateFormatted)}</div>
                <button type="button" onClick={() => scrollTo('#sakinah-event')} className="inline-flex items-center gap-2 border-b border-[#C59B5F] pb-1 text-[9px] font-bold uppercase tracking-[.2em] text-[#0B2B24] hover:text-[#8F6D39] focus-visible:outline-2 focus-visible:outline-[#C59B5F]">Lihat detail <ChevronRight size={13} /></button>
              </div>
              <div className="mt-8 grid max-w-sm grid-cols-4 divide-x divide-[#C59B5F]/30 border-y border-[#C59B5F]/35 py-3 mx-auto lg:mx-0">
                {[[countdown.days,'Hari'],[countdown.hours,'Jam'],[countdown.mins,'Menit'],[countdown.secs,'Detik']].map(([value,label])=><div key={label} className="text-center"><span className="sakinah-display text-2xl font-semibold text-[#0B2B24] sm:text-3xl">{value}</span><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.15em] text-[#8F6D39]">{label}</span></div>)}
              </div>
            </div>
            <div className="order-1 mx-auto w-full max-w-[300px] sakinah-reveal sm:max-w-[400px] lg:order-2 lg:max-w-[440px]">
              <div className="sakinah-arch relative aspect-[.78] overflow-hidden border border-[#C59B5F]/55 bg-[#F2ECE2] p-2 shadow-[0_28px_70px_rgba(11,43,36,.16)]">
                {heroImage ? <img src={heroImage} alt="Rangkaian bunga dan detail undangan" className="sakinah-arch h-full w-full object-cover" /> : <div className="sakinah-arch flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#174438,#061A16)]"><div className="sakinah-display text-7xl italic text-[#DFC08E]">{d.brideName.charAt(0)}<span className="text-4xl">&amp;</span>{d.groomName.charAt(0)}</div></div>}
                <div className="pointer-events-none absolute inset-4 border border-[#DFC08E]/55" />
                <div className="absolute inset-x-0 bottom-4 flex justify-center"><span className="border border-[#C59B5F]/60 bg-[#FAF7F2]/95 px-4 py-2 text-[10px] font-semibold tracking-[.2em] text-[#0B2B24]">{d.brideName.charAt(0)} <span className="text-[#C59B5F]">·</span> {d.groomName.charAt(0)} <span className="mx-1 text-[#C59B5F]">/</span> {compactEventDate}</span></div>
              </div>
            </div>
          </div>
          <button type="button" onClick={() => scrollTo('#sakinah-ayat')} aria-label="Gulir ke bagian berikutnya" className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 text-[#8F6D39] transition hover:translate-y-1 focus-visible:outline-2 focus-visible:outline-[#C59B5F]"><ArrowDown size={18} /></button>
        </section>

        <section id="sakinah-ayat" className="sakinah-sanctuary relative flex min-h-[76svh] items-center px-6 py-24 text-center text-[#FAF7F2] sm:px-12">
          <div className="absolute inset-5 border border-[#C59B5F]/25 sm:inset-8" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl">
            <p className="mb-7 text-[9px] font-bold tracking-[.35em] text-[#DFC08E]">DOA &amp; HARAPAN</p>
            <span className="sakinah-display block text-5xl leading-none text-[#C59B5F]/70">“</span>
            <blockquote className="sakinah-display text-3xl leading-[1.35] text-[#FAF7F2] sm:text-5xl">{d.quoteText}</blockquote>
            <div className="sakinah-rule mx-auto my-8 max-w-[100px]" />
            <p className="text-[10px] font-semibold tracking-[.25em] text-[#DFC08E]">{d.quoteSource}</p>
          </div>
        </section>

        <section id="sakinah-couple" className="sakinah-grain relative overflow-hidden bg-[#F2ECE2] px-5 py-24 sm:px-12 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center"><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">DUA HATI, SATU TUJUAN</p><h2 className="sakinah-display mt-2 text-5xl text-[#0B2B24] sm:text-6xl">Saling Menyempurnakan</h2></header>
            <div className="grid gap-12 md:grid-cols-2 md:gap-16">
              {[
                { name:d.brideName, full:d.brideFullName, parents:d.brideParents, image:brideImage, role:'Mempelai Wanita' },
                { name:d.groomName, full:d.groomFullName, parents:d.groomParents, image:groomImage, role:'Mempelai Pria' },
              ].map((person,index)=><article key={person.role} className={`grid items-center gap-6 sm:grid-cols-[.85fr_1.15fr] ${index===1?'sm:[&>div:first-child]:order-2':''}`}>
                <div className="relative mx-auto aspect-[.82] w-full max-w-[260px] overflow-hidden rounded-t-full border border-[#C59B5F]/50 bg-[#0B2B24] p-1.5">
                  {person.image ? <img src={person.image} alt={person.name} className="h-full w-full rounded-t-full object-cover" /> : <div className="flex h-full items-center justify-center rounded-t-full bg-[radial-gradient(ellipse_at_bottom,#174438,#061A16)]"><span className="sakinah-display text-8xl italic text-[#DFC08E]">{person.name.charAt(0)}</span></div>}
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap border border-[#C59B5F]/50 bg-[#FAF7F2] px-3 py-1 text-[8px] font-bold uppercase tracking-[.18em] text-[#0B2B24]">{person.role}</span>
                </div>
                <div className={`text-center ${index===1?'sm:text-right':'sm:text-left'}`}><p className="text-[9px] font-bold tracking-[.24em] text-[#8F6D39]">{person.role.toUpperCase()}</p><h3 className="sakinah-display mt-2 text-4xl leading-none text-[#0B2B24] sm:text-5xl">{person.name}</h3><p className="mt-2 text-[11px] font-semibold text-[#244238]">{person.full}</p><div className="sakinah-rule my-4 mx-auto max-w-[80px] sm:mx-0" /><p className="text-xs leading-6 text-[#63756C]">{person.parents}</p></div>
              </article>)}
            </div>
          </div>
        </section>

        <section id="sakinah-event" className="relative overflow-hidden bg-[#FAF7F2] px-5 py-24 sm:px-12 lg:px-20">
          <div className="sakinah-grain absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative mx-auto max-w-5xl">
            <header className="mb-12 text-center"><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">CATAT TANGGALNYA</p><h2 className="sakinah-display mt-2 text-5xl text-[#0B2B24] sm:text-6xl">Hari yang Kami Nantikan</h2><p className="mt-3 text-xs tracking-wide text-[#63756C]">{formatDate(d.eventDateFormatted)} <span className="text-[#C59B5F]">·</span> {d.city}</p></header>
            <div className="grid border-y border-[#C59B5F]/35 md:grid-cols-2 md:divide-x md:divide-[#C59B5F]/30">
              {[
                { title:'Akad Nikah', time:d.akadTime, venue:d.akadVenue },
                { title:'Resepsi', time:d.resepsiTime, venue:d.resepsiVenue },
              ].map((event,index)=><article key={event.title} className={`px-5 py-9 text-center sm:px-10 ${index?'border-t border-[#C59B5F]/30 md:border-t-0':''}`}>
                <p className="text-[9px] font-bold tracking-[.28em] text-[#8F6D39]">0{index+1} <span className="mx-2 text-[#C59B5F]/60">/</span> RANGKAIAN ACARA</p><h3 className="sakinah-display mt-3 text-4xl text-[#0B2B24]">{event.title}</h3><p className="mt-3 text-xs font-semibold text-[#244238]">{event.time}</p><p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#63756C]"><MapPin size={14} className="shrink-0 text-[#8F6D39]" />{event.venue}</p><a href={mapHref(d.mapsUrl,event.venue)} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 border border-[#0B2B24] px-4 py-2.5 text-[9px] font-bold tracking-[.17em] text-[#0B2B24] transition hover:bg-[#0B2B24] hover:text-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]">BUKA PETA <ChevronRight size={13} /></a>
              </article>)}
            </div>
          </div>
        </section>

        <section id="sakinah-gift" className="sakinah-sanctuary px-5 py-24 text-[#FAF7F2] sm:px-12 lg:px-20">
          <div className="mx-auto max-w-5xl">
            <header className="mb-10 text-center"><Gift size={20} className="mx-auto text-[#DFC08E]" /><p className="mt-4 text-[9px] font-bold tracking-[.32em] text-[#DFC08E]">TANDA KASIH</p><h2 className="sakinah-display mt-1 text-5xl sm:text-6xl">Doa adalah Hadiah Terindah</h2><p className="mt-3 text-xs text-[#FAF7F2]/70">Bagi keluarga dan sahabat yang ingin berbagi kebahagiaan.</p></header>
            <div className="grid gap-0 border-y border-[#C59B5F]/45 md:grid-cols-2 md:divide-x md:divide-[#C59B5F]/35">
              {[
                { bank:d.bankName, account:d.accountNumber, holder:d.accountHolder },
                { bank:d.secondaryBankName, account:d.secondaryAccountNumber, holder:d.secondaryAccountHolder },
              ].filter((account,index)=>index===0||Boolean(account.bank||account.account)).map((account,index)=><article key={`${account.bank}-${index}`} className={`px-6 py-8 text-center sm:px-10 ${index?'border-t border-[#C59B5F]/35 md:border-t-0':''}`}>
                <p className="text-[9px] font-bold tracking-[.25em] text-[#DFC08E]">{account.bank}</p><p className="sakinah-display mt-4 text-3xl tracking-[.08em] text-[#FAF7F2] sm:text-4xl">{account.account || '—'}</p><p className="mt-2 text-[10px] text-[#FAF7F2]/65">a.n. {account.holder || '—'}</p>{account.account && <button type="button" onClick={() => copyAccount(account.account,`${account.bank}-${index}`)} className="mt-6 inline-flex items-center gap-2 border border-[#C59B5F]/70 px-4 py-2 text-[9px] font-bold tracking-[.16em] text-[#DFC08E] transition hover:bg-[#C59B5F] hover:text-[#061A16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08E]">{copied===`${account.bank}-${index}`?<Check size={13}/>:<Copy size={13}/>} {copied===`${account.bank}-${index}`?'TERSALIN':'SALIN NOMOR'}</button>}
              </article>)}
            </div>
            {qrisImage && <div className="mt-8 text-center"><p className="mb-3 text-[9px] font-bold tracking-[.2em] text-[#DFC08E]">ATAU PINDAI QRIS</p><img src={qrisImage} alt="Kode QRIS" className="mx-auto max-h-48 border border-[#C59B5F]/45 bg-white p-2" /></div>}
          </div>
        </section>

        <section id="sakinah-rsvp" className="sakinah-grain bg-[#F2ECE2] px-5 py-24 sm:px-12 lg:px-20">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.9fr_1.1fr]">
            <div><p className="text-[9px] font-bold tracking-[.32em] text-[#8F6D39]">KABAR KEHADIRAN</p><h2 className="sakinah-display mt-2 text-5xl leading-[.95] text-[#0B2B24] sm:text-6xl">Sampai Jumpa di Hari Bahagia</h2><p className="mt-4 max-w-md text-xs leading-6 text-[#63756C]">Kehadiran dan doa restu Anda akan menjadi kebahagiaan bagi kami. Silakan sampaikan konfirmasi dan ucapan.</p>
              <div className="mt-7 grid max-w-sm grid-cols-3 border-y border-[#C59B5F]/35 py-3">{[[visibleRsvpCounts.hadir,'Hadir'],[visibleRsvpCounts.ragu,'Ragu'],[visibleRsvpCounts.tidak,'Berhalangan']].map(([value,label])=><div key={label} className="text-center"><strong className="sakinah-display text-2xl text-[#0B2B24]">{value}</strong><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.13em] text-[#63756C]">{label}</span></div>)}</div>
              <div className="mt-8 border-l-2 border-[#C59B5F] pl-4"><p className="text-[9px] font-bold tracking-[.2em] text-[#8F6D39]">UCAPAN &amp; DOA</p><p className="sakinah-display mt-1 text-2xl text-[#0B2B24]">{entries.length} pesan tersampaikan</p></div>
            </div>
            <div className="border border-[#C59B5F]/45 bg-[#FAF7F2] p-5 shadow-[0_18px_50px_rgba(11,43,36,.07)] sm:p-8">
              <form onSubmit={submitFeedback} className="space-y-5">
                <label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#63756C]">Nama</span><input value={formName} onChange={(event)=>setFormName(event.target.value)} maxLength={100} required placeholder="Nama Anda" className="mt-1 w-full border-0 border-b border-[#0B2B24]/25 bg-transparent py-2 text-sm text-[#0B2B24] outline-none placeholder:text-[#63756C]/60 focus:border-[#C59B5F] focus:ring-0" /></label>
                <div className="grid gap-5 sm:grid-cols-2"><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#63756C]">Konfirmasi</span><select value={attendance} onChange={(event)=>setAttendance(event.target.value)} className="mt-1 w-full border-0 border-b border-[#0B2B24]/25 bg-transparent py-2 text-sm text-[#0B2B24] outline-none focus:border-[#C59B5F] focus:ring-0"><option>Hadir</option><option>Ragu</option><option>Tidak Hadir</option></select></label><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#63756C]">Jumlah tamu</span><select value={guestCount} onChange={(event)=>setGuestCount(event.target.value)} className="mt-1 w-full border-0 border-b border-[#0B2B24]/25 bg-transparent py-2 text-sm text-[#0B2B24] outline-none focus:border-[#C59B5F] focus:ring-0"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option><option value="5">Keluarga</option></select></label></div>
                <label className="block"><span className="text-[9px] font-bold uppercase tracking-[.16em] text-[#63756C]">Ucapan &amp; doa</span><textarea value={wish} onChange={(event)=>setWish(event.target.value)} maxLength={600} required rows={3} placeholder="Tuliskan doa terbaik untuk kedua mempelai…" className="mt-1 w-full resize-y border-0 border-b border-[#0B2B24]/25 bg-transparent py-2 text-sm leading-6 text-[#0B2B24] outline-none placeholder:text-[#63756C]/60 focus:border-[#C59B5F] focus:ring-0" /></label>
                {notice && <p role="status" className="text-xs leading-5 text-[#527067]">{notice}</p>}
                <button type="submit" className="inline-flex w-full items-center justify-center gap-2 bg-[#0B2B24] px-5 py-3 text-[9px] font-bold tracking-[.2em] text-[#FAF7F2] transition hover:bg-[#174438] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"><Send size={13}/> KIRIM KONFIRMASI &amp; UCAPAN</button>
                {isDemo && <p className="text-center text-[9px] leading-4 text-[#63756C]">Pratinjau katalog · formulir aktif setelah undangan diterbitkan</p>}
                {!isDemo && !isPublished && <p className="text-center text-[9px] leading-4 text-[#63756C]">Formulir akan aktif ketika undangan dipublikasikan.</p>}
              </form>
              <div className="mt-8 border-t border-[#C59B5F]/30 pt-5"><div className="mb-4 flex items-center justify-between"><p className="text-[9px] font-bold tracking-[.2em] text-[#8F6D39]">DOA DARI KELUARGA &amp; SAHABAT</p><span className="text-[9px] text-[#63756C]">{entries.length}</span></div><div className="max-h-72 space-y-4 overflow-y-auto pr-2">
                {entries.length ? entries.map((entry,index)=><article key={`${entry.name}-${entry.time}-${index}`} className="border-l border-[#C59B5F]/70 pl-3"><div className="flex items-baseline justify-between gap-3"><h3 className="sakinah-display text-xl font-semibold text-[#0B2B24]">{entry.name}</h3><span className="shrink-0 text-[8px] text-[#63756C]">{entry.time}</span></div><p className="mt-1 whitespace-pre-line text-[11px] leading-5 text-[#527067]">{entry.message}</p></article>) : <p className="py-3 text-center text-xs text-[#63756C]">Jadilah yang pertama menyampaikan doa.</p>}
              </div></div>
            </div>
          </div>
        </section>

        <footer className="sakinah-sanctuary relative overflow-hidden px-5 py-20 text-center text-[#FAF7F2] sm:px-10">
          <p className="text-[9px] font-bold tracking-[.32em] text-[#DFC08E]">DENGAN PENUH SYUKUR</p><h2 className="sakinah-display mt-4 text-5xl sm:text-7xl">{d.brideName} <span className="italic text-[#C59B5F]">&amp;</span> {d.groomName}</h2><p className="mx-auto mt-5 max-w-lg text-xs leading-6 text-[#FAF7F2]/70">Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p><p className="sakinah-display mt-8 text-3xl italic text-[#DFC08E]">Wassalamu’alaikum warahmatullahi wabarakatuh</p><div className="sakinah-rule mx-auto my-8 max-w-28" /><p className="text-[9px] tracking-[.22em] text-[#FAF7F2]/55">{d.city.toLocaleUpperCase('id-ID')} · {formatDate(d.eventDateFormatted).toLocaleUpperCase('id-ID')}</p>
        </footer>
      </main>

      <nav aria-label="Navigasi undangan" className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pointer-events-none">
        <div className="pointer-events-auto flex max-w-[96vw] items-center gap-0.5 overflow-x-auto border border-[#C59B5F]/45 bg-[#061A16]/95 p-1.5 shadow-[0_10px_32px_rgba(6,26,22,.28)]">
          {chapters.map(([target,label],index)=><button key={target} type="button" onClick={()=>scrollTo(target)} className="shrink-0 px-2.5 py-2 text-[8px] font-semibold uppercase tracking-[.12em] text-[#FAF7F2]/75 transition hover:bg-[#C59B5F] hover:text-[#061A16] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#DFC08E] sm:px-3 sm:text-[9px]"><span className="mr-1 text-[#DFC08E]/70">0{index+1}</span>{label}</button>)}
        </div>
      </nav>

      {!opened && <div className={`fixed inset-0 z-40 overflow-hidden bg-[#061A16] ${opening ? 'sakinah-cover-open' : ''}`} role="dialog" aria-modal="true" aria-label="Sampul undangan">
        <div className="sakinah-cover-door sakinah-cover-left absolute inset-y-0 left-0 w-1/2 border-r border-[#C59B5F]/40 bg-[radial-gradient(ellipse_at_75%_42%,rgba(197,155,95,.14),transparent_50%),radial-gradient(ellipse_at_bottom,rgba(42,105,82,.3),transparent_55%),linear-gradient(135deg,#0B2B24,#061A16)]"><div className="absolute inset-3 border-y border-l border-[#C59B5F]/25 sm:inset-6" /></div>
        <div className="sakinah-cover-door sakinah-cover-right absolute inset-y-0 right-0 w-1/2 border-l border-[#C59B5F]/40 bg-[radial-gradient(ellipse_at_25%_42%,rgba(197,155,95,.14),transparent_50%),radial-gradient(ellipse_at_bottom,rgba(42,105,82,.3),transparent_55%),linear-gradient(225deg,#0B2B24,#061A16)]"><div className="absolute inset-3 border-y border-r border-[#C59B5F]/25 sm:inset-6" /></div>
        <div className="sakinah-cover-content absolute inset-0 z-10 flex flex-col items-center justify-between px-6 py-10 text-center text-[#FAF7F2] sm:py-12">
          <div><p className="text-[9px] font-semibold tracking-[.35em] text-[#DFC08E] sm:text-[10px]">UNDANGAN PERNIKAHAN</p><div className="mx-auto mt-3 flex items-center justify-center gap-3"><span className="h-px w-7 bg-[#C59B5F]/55"/><p className="text-[9px] tracking-[.18em] text-[#FAF7F2]/75">{formatDate(d.eventDateFormatted).toLocaleUpperCase('id-ID')}</p><span className="h-px w-7 bg-[#C59B5F]/55"/></div></div>
          <div className="flex flex-col items-center"><p className="sakinah-display text-[2.8rem] leading-[.9] sm:text-6xl">{d.brideName}<span className="block py-1 text-[2rem] italic text-[#DFC08E] sm:text-4xl">&amp;</span>{d.groomName}</p><button type="button" onClick={openInvitation} disabled={opening} aria-label="Buka undangan" className="group relative mt-7 flex h-24 w-24 items-center justify-center rounded-full border border-[#DFC08E]/85 bg-[radial-gradient(circle_at_35%_28%,#EED6AC,#C59B5F_56%,#8F6D39)] text-[#061A16] shadow-[0_12px_40px_rgba(197,155,95,.3),inset_0_2px_3px_rgba(255,250,240,.6)] transition duration-300 hover:scale-105 hover:shadow-[0_18px_48px_rgba(197,155,95,.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC08E]"><span className="absolute inset-2 rounded-full border border-[#061A16]/35"/><span className="sakinah-display text-2xl font-semibold">{d.brideName.charAt(0)}<span className="px-0.5 italic">&amp;</span>{d.groomName.charAt(0)}</span></button><p className="mt-5 text-[8px] font-semibold tracking-[.22em] text-[#DFC08E]">KETUK SEGEL UNTUK MEMBUKA</p></div>
          <div className="w-full max-w-xs border border-[#C59B5F]/35 bg-[#174438]/65 px-5 py-3"><p className="text-[8px] tracking-[.2em] text-[#DFC08E]/85">KEPADA YTH.</p><p className="sakinah-display mt-1 truncate text-xl text-[#FAF7F2]">{invitation?.guestLinks?.[0]?.guestName || 'Tamu Undangan'}</p></div>
        </div>
      </div>}

      {notice && <div role="status" className="fixed bottom-20 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 border border-[#C59B5F]/60 bg-[#061A16] px-4 py-2 text-center text-[11px] text-[#FAF7F2] shadow-xl">{notice}<button type="button" aria-label="Tutup pemberitahuan" onClick={()=>setNotice('')} className="ml-3 text-[#DFC08E]">×</button></div>}
    </div>
  );
};
