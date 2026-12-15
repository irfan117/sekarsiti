import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Anchor, ArrowDown, ArrowLeft, ArrowUpRight, CalendarDays, Check, Copy, Gift, Heart, MapPin, MessageCircle, Music2, Waves } from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const DEMO = {
  brideName: 'Alina', brideFullName: 'Alina Nareswari, S.Ds.', brideParents: 'Putri dari Bapak H. Mahendra Kusuma dan Ibu Rr. Nirmala Putri',
  groomName: 'Rayhan', groomFullName: 'Rayhan Adiputra, M.T.', groomParents: 'Putra dari Bapak H. Aditya Pradana dan Ibu Hj. Larasati',
  eventDateFormatted: 'Sabtu, 22 Mei 2027', countdownIsoDate: '2027-05-22T08:30:00', akadTime: '08.30 – 10.00 WITA', akadVenue: 'Chapel Samudra — The Oceanfront Paviliun',
  resepsiTime: '18.30 – 21.30 WITA', resepsiVenue: 'The Oceanfront Paviliun · Nusa Dua', city: 'Nusa Dua, Bali', mapsUrl: 'https://maps.google.com/?q=Nusa+Dua+Bali',
  quoteText: 'Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat kebesaran Allah.', quoteSource: 'QS. Adz-Dzariyat: 49',
  bankName: 'BANK CENTRAL ASIA (BCA)', accountNumber: '7310 4829 15', accountHolder: 'Rayhan Adiputra', secondaryBankName: 'BANK MANDIRI', secondaryAccountNumber: '1300 0847 2916 3', secondaryAccountHolder: 'Alina Nareswari', songTitle: 'Coastal Ambient Piano',
};

const DEMO_GALLERY = [
  '/images/jurnal-pesisir/coastal-cliff.webp',
  '/images/jurnal-pesisir/tropical-sunset.webp',
  '/images/jurnal-pesisir/beach-arch.webp',
  '/images/jurnal-pesisir/ocean-horizon.webp',
  '/images/jurnal-pesisir/wooden-pier.webp',
];
const DEMO_STORY = [
  { chapter: '01', date: 'Oktober 2023 · Jakarta', title: 'Sebuah percakapan yang tinggal', story: 'Di antara riuh sebuah pameran, kami menemukan percakapan yang terasa sederhana namun ingin terus dilanjutkan.' },
  { chapter: '02', date: 'Agustus 2025 · Bandung', title: 'Belajar membaca arah angin', story: 'Hari-hari mengajarkan kami untuk tumbuh dengan sabar, saling mendengar, dan menjaga harapan dalam doa.' },
  { chapter: '03', date: 'Mei 2027 · Bali', title: 'Berlabuh pada tujuan yang sama', story: 'Kini, dengan restu keluarga, kami siap memulai perjalanan baru dan merayakannya bersama orang-orang terkasih.' },
];

const cleanGuest = (value: string | null) => (value || '').replace(/[<>]/g, '').trim().slice(0, 64);
const dayNumber = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '22' : new Intl.DateTimeFormat('id-ID', { day: '2-digit' }).format(parsed);
};

export const JurnalPesisirTemplate: React.FC<Props> = ({ onBackToLanding, onOrderViaWhatsApp, customData }) => {
  const d = { ...DEMO, ...customData };
  const isDemo = !customData;
  const published = customData?.status === 'published' && Boolean(customData.id);
  const typographic = customData?.designMode === 'typography_pure';
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [name, setName] = useState(() => typeof window === 'undefined' ? '' : cleanGuest(new URLSearchParams(window.location.search).get('to') || new URLSearchParams(window.location.search).get('u')));
  const [attendance, setAttendance] = useState('hadir');
  const [count, setCount] = useState('2');
  const [wish, setWish] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState({ hari: '000', jam: '00', menit: '00', detik: '00' });
  const [entries, setEntries] = useState(customData?.guestbookEntries || (isDemo ? [
    { name: 'Nadia & Dimas', message: 'Selamat berbahagia, semoga perjalanan kalian selalu dipenuhi keteduhan dan cinta.', time: 'Kemarin' },
    { name: 'Keluarga Pradana', message: 'Doa terbaik untuk Alina dan Rayhan. Semoga menjadi keluarga yang penuh berkah.', time: '2 hari lalu' },
  ] : []));
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrl = customData?.audioUrl || customData?.customMusicTrack?.audioUrl || customData?.mediaSlots?.customMusicTrack?.audioUrl || '';
  const isNoGuest = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('notamu') === '1';
  const hero = !typographic ? customData?.mediaSlots?.heroImage || '/images/jurnal-pesisir/coastal-cliff.webp' : undefined;
  const bridePhoto = !typographic ? customData?.mediaSlots?.bridePortrait : undefined;
  const groomPhoto = !typographic ? customData?.mediaSlots?.groomPortrait : undefined;
  const gallery = !typographic ? customData?.mediaSlots?.galleryImages?.filter(Boolean) || (isDemo ? DEMO_GALLERY : []) : [];
  const story = customData?.mediaSlots?.storyChapters?.length ? customData.mediaSlots.storyChapters : (isDemo ? DEMO_STORY : []);
  const qris = customData?.qrisImageUrl || customData?.mediaSlots?.qrisImageUrl;
  const mapsUrl = (venue: string) => d.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(`${venue}, ${d.city}`)}`;

  useEffect(() => {
    document.title = `Undangan ${d.brideName} & ${d.groomName} — Jurnal Pesisir`;
  }, [d.brideName, d.groomName]);
  useEffect(() => {
    const target = new Date(d.countdownIsoDate).getTime();
    if (!Number.isFinite(target)) return undefined;
    const update = () => {
      const left = Math.max(0, target - Date.now());
      setSeconds({ hari: String(Math.floor(left / 86400000)).padStart(3, '0'), jam: String(Math.floor(left / 3600000 % 24)).padStart(2, '0'), menit: String(Math.floor(left / 60000 % 60)).padStart(2, '0'), detik: String(Math.floor(left / 1000 % 60)).padStart(2, '0') });
    };
    update(); const timer = window.setInterval(update, 1000); return () => window.clearInterval(timer);
  }, [d.countdownIsoDate]);
  useEffect(() => {
    if (!audioRef.current || !audioUrl) return;
    audioRef.current.src = audioUrl;
  }, [audioUrl]);
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-pesisir-reveal]');
    if (!('IntersectionObserver' in window)) { nodes.forEach((node) => node.classList.add('pesisir-visible')); return undefined; }
    const observer = new IntersectionObserver((items, current) => items.forEach((item) => { if (item.isIntersecting) { item.target.classList.add('pesisir-visible'); current.unobserve(item.target); } }), { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    nodes.forEach((node) => observer.observe(node)); return () => observer.disconnect();
  }, [opened]);
  useEffect(() => { setEntries(customData?.guestbookEntries || (isDemo ? entries : [])); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customData?.guestbookEntries, isDemo]);

  const copyAccount = async (value: string, key: string) => {
    try { await navigator.clipboard.writeText(value.replace(/\s/g, '')); setCopied(key); window.setTimeout(() => setCopied(''), 1800); }
    catch { setNotice('Nomor rekening belum dapat disalin di perangkat ini.'); }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !wish.trim()) { setNotice('Mohon lengkapi nama dan ucapan Anda.'); return; }
    if (!published || !customData) { setNotice('RSVP akan aktif setelah undangan diterbitkan.'); return; }
    AdminStore.addRsvp(customData.id, { name: name.trim(), attendance, count: count === 'Keluarga' ? 5 : Number.parseInt(count, 10) || 1 });
    AdminStore.addGuestbook(customData.id, { name: name.trim(), message: wish.trim() });
    setEntries((current) => [{ name: name.trim(), message: wish.trim(), time: 'Baru saja' }, ...current]); setWish(''); setNotice('Terima kasih, konfirmasi dan doa Anda telah terkirim.');
  };
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const openInvitation = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setOpened(true);
    else setOpening(true);
    if (audioRef.current && audioUrl) audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  return <div className="pesisir-app min-h-screen overflow-x-hidden bg-[#FAF7F2] text-[#14244B]">
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400,30,1;9..144,500,30,1;9..144,400,30,1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
      .pesisir-app{--shell:#FAF7F2;--salt:#F1ECE3;--navy:#14244B;--deep:#0D1833;--coral:#D94F3D;--soft:#EE8B72;font-family:'Plus Jakarta Sans',system-ui,sans-serif}.pesisir-display{font-family:'Fraunces',Georgia,serif}.pesisir-grain{background-image:radial-gradient(rgba(20,36,75,.06) .8px,transparent .8px),linear-gradient(to bottom,rgba(20,36,75,.025) 1px,transparent 1px);background-size:22px 22px,100% 42px}.pesisir-reveal{opacity:0;transform:translateY(22px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1)}.pesisir-reveal.pesisir-visible{opacity:1;transform:none}.pesisir-drift{animation:pesisirDrift 9s ease-in-out infinite}@keyframes pesisirDrift{50%{transform:translateY(-7px) rotate(1deg)}}.pesisir-cover-opening{animation:pesisirCoverOpen .72s cubic-bezier(.65,0,.35,1) both;transform-origin:center top;pointer-events:none}@keyframes pesisirCoverOpen{to{opacity:0;transform:translateY(-1.5rem) scale(1.035);filter:blur(7px)}}.pesisir-cover-paper{background-color:#FAF7F2;background-image:radial-gradient(rgba(20,36,75,.055) .65px,transparent .65px),linear-gradient(115deg,rgba(255,255,255,.7),transparent 55%,rgba(217,79,61,.045));background-size:17px 17px,100% 100%}.pesisir-cover-inner{padding-top:0!important;padding-bottom:max(.7rem,env(safe-area-inset-bottom))!important}.pesisir-cover-masthead{padding-top:max(calc(env(safe-area-inset-top) + 3.7rem),4rem)!important}.pesisir-cover-panorama{height:clamp(220px,54svh,460px);mask-image:linear-gradient(to bottom,#000 0%,#000 78%,transparent 100%)}.pesisir-cover-names{overflow-wrap:anywhere;word-break:normal}.pesisir-cover-open{min-height:clamp(44px,6.5svh,52px)!important;padding-inline:clamp(.9rem,3.5vw,1.25rem)!important;padding-block:clamp(.65rem,1.2svh,.85rem)!important;font-size:clamp(8px,2.2vw,10px)!important;gap:clamp(.65rem,2.2vw,1rem)!important}.pesisir-tide-rule{background:repeating-linear-gradient(90deg,#14244B 0 1px,transparent 1px 10px);mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)}@media(max-height:650px){.pesisir-cover-panorama{height:clamp(220px,54svh,315px)}.pesisir-cover-inner{padding-top:0!important;padding-bottom:max(env(safe-area-inset-bottom),.45rem)!important}.pesisir-cover-heading{font-size:clamp(2.15rem,10vw,2.7rem)!important}.pesisir-cover-meta{margin-top:.45rem!important}.pesisir-cover-recipient{margin-top:.35rem!important}.pesisir-cover-open{margin-top:.5rem!important;min-height:44px!important;padding-block:.65rem!important}.pesisir-cover-footer{display:none!important}}@media(prefers-reduced-motion:reduce){.pesisir-app *, .pesisir-app *::before,.pesisir-app *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.pesisir-reveal{opacity:1;transform:none}}
    `}</style>
    <audio ref={audioRef} loop preload="none" />
    {onBackToLanding && <button onClick={onBackToLanding} type="button" className="fixed left-3 top-3 z-30 inline-flex items-center gap-2 border border-white/40 bg-[#0D1833]/70 px-3 py-2 text-[9px] font-bold uppercase tracking-[.2em] text-white backdrop-blur sm:left-6 sm:top-5"><ArrowLeft size={14}/> Kembali</button>}
    {onOrderViaWhatsApp && isDemo && <button onClick={onOrderViaWhatsApp} type="button" className="fixed right-3 top-3 z-30 border border-[#EE8B72] bg-[#0D1833]/80 px-3 py-2 text-[9px] font-bold uppercase tracking-[.16em] text-white backdrop-blur sm:right-6 sm:top-5">Pesan · Rp69.000</button>}

    {!opened && <div role="dialog" aria-modal="true" aria-label={`Sampul undangan ${d.brideName} dan ${d.groomName}`} onAnimationEnd={(event) => { if (event.target === event.currentTarget && event.animationName === 'pesisirCoverOpen') { setOpened(true); setOpening(false); } }} className={`fixed inset-0 z-50 h-[100svh] overflow-hidden bg-[#FAF7F2] text-[#14244B] sm:bg-[#0D1833] sm:text-[#FAF7F2] ${opening ? 'pesisir-cover-opening' : ''}`}>
      <div className="pesisir-cover-paper pesisir-cover-inner relative flex h-full w-full flex-col overflow-hidden px-5 pb-[max(.7rem,env(safe-area-inset-bottom))] sm:hidden">
        <header className="pesisir-cover-masthead absolute left-5 right-5 top-0 z-10 flex items-start justify-between gap-3 border-b border-[#14244B]/30 pt-[max(calc(env(safe-area-inset-top) + 3.7rem),4rem)] pb-2 text-[8px] font-bold uppercase leading-[1.5] tracking-[.19em] text-[#14244B]/85"><span>Jurnal Pesisir<br/><span className="font-medium tracking-[.12em] text-[#14244B]/65">Catatan perjalanan</span></span><span className="text-right">Edisi 01<br/><span className="font-medium tracking-[.12em] text-[#D94F3D]">{new Date(d.countdownIsoDate).getFullYear()}</span></span></header>
        <div className="pesisir-cover-panorama relative -mx-5 w-[calc(100%+2.5rem)] shrink-0 overflow-hidden bg-[#D8D1C5]">
          <img src="/images/jurnal-pesisir/coastal-cliff.webp" alt={`Tebing pesisir dan laut di ${d.city}`} className="h-full w-full object-cover object-[center_52%]"/>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center py-2">
          <p className="text-[8px] font-bold uppercase tracking-[.22em] text-[#D94F3D]">Sebuah hari untuk dikenang</p>
          <h1 className="pesisir-cover-names pesisir-cover-heading pesisir-display mt-1 text-[clamp(2.35rem,11.4vw,4.35rem)] leading-[.76] tracking-[-.055em] text-[#14244B]"><span className="block">{d.brideName}</span><span className="block"><i className="mr-1 align-baseline text-[.44em] font-normal text-[#D94F3D]">&amp;</i>{d.groomName}</span></h1>
          <div className="pesisir-cover-meta mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 border-t border-[#14244B]/25 pt-2"><span className="pesisir-display text-[2.75rem] leading-[.82] text-[#D94F3D]">{dayNumber(d.countdownIsoDate)}</span><div><p className="text-[9px] font-extrabold uppercase tracking-[.14em] text-[#14244B]">{d.eventDateFormatted}</p><p className="mt-1 text-[8px] font-semibold uppercase tracking-[.17em] text-[#14244B]/60">Jurnal Pesisir &nbsp;·&nbsp; Vol. 01</p></div></div>
          <div className="pesisir-tide-rule mt-2 h-[5px] w-full opacity-35"/>
          {!isNoGuest && <div className="pesisir-cover-recipient mt-2 flex min-w-0 items-baseline gap-2"><span className="shrink-0 text-[7px] font-extrabold uppercase tracking-[.18em] text-[#D94F3D]">Untuk</span><span title={name || customData?.guestLinks?.[0]?.guestName || 'Tamu Undangan'} className="pesisir-display min-w-0 truncate text-[1.05rem] text-[#14244B]">{name || customData?.guestLinks?.[0]?.guestName || 'Tamu Undangan'}</span></div>}
          <button onClick={openInvitation} type="button" className="pesisir-cover-open mt-3 inline-flex w-fit items-center justify-center self-end translate-y-2 rounded-md bg-[#14244B] font-extrabold uppercase tracking-[.17em] text-white transition hover:bg-[#1E356B] active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94F3D]"><span>Buka Undangan</span><ArrowUpRight size={15} className="h-[clamp(15px,4vw,17px)] w-[clamp(15px,4vw,17px)] text-[#EE8B72]"/></button>
        </div>
        <div className="pesisir-cover-footer flex shrink-0 items-center justify-between border-t border-[#14244B]/20 pt-2 text-[7px] font-bold uppercase tracking-[.18em] text-[#14244B]/50"><span>Arsip pesisir no. 07</span><span>{d.brideName} × {d.groomName}</span></div>
      </div>
      <div className="relative hidden h-full w-full place-items-end overflow-hidden text-[#FAF7F2] sm:grid sm:place-items-center">
      <img src="/images/jurnal-pesisir/tropical-sunset.webp" alt="Langit senja di atas pantai" className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,24,51,.08)_0%,rgba(13,24,51,.08)_25%,rgba(13,24,51,.55)_55%,#0D1833_100%)] sm:bg-[linear-gradient(90deg,#0D1833_0%,rgba(13,24,51,.92)_38%,rgba(13,24,51,.12)_100%),linear-gradient(0deg,rgba(13,24,51,.65),transparent_60%)]" />
      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-20 sm:px-12 sm:pb-12 lg:px-24">
        <div className="mb-auto flex items-center justify-between gap-4 pt-3 text-[8px] font-semibold uppercase tracking-[.26em] text-white/80"><span>Jurnal Pesisir · Catatan No. 01</span><span className="text-right">{d.city} · {dayNumber(d.countdownIsoDate)}</span></div>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_300px] lg:gap-16">
          <div><div className="mb-4 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[.28em] text-[#EE8B72]"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EE8B72]/80"><Anchor size={17}/></span> Undangan Pernikahan</div>
            <h1 className="pesisir-display max-w-[10ch] text-[clamp(3.4rem,13.5vw,8rem)] leading-[.78] tracking-[-.04em]">{d.brideName}<span className="my-2 block pl-[.15em] text-[.42em] italic text-[#EE8B72]">&amp;</span>{d.groomName}</h1>
            <p className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/35 pt-3 text-[9px] font-semibold uppercase tracking-[.19em] text-white/85 sm:text-[10px]">{d.eventDateFormatted}<span className="text-[#EE8B72]">✦</span>{d.city}</p>
          </div>
          <div className="border-t border-[#EE8B72]/70 pt-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"><p className="text-[9px] font-bold uppercase tracking-[.24em] text-[#EE8B72]">Kepada Yth.</p>{!isNoGuest && <p className="pesisir-display mt-1 text-2xl">{name || customData?.guestLinks?.[0]?.guestName || 'Tamu Undangan'}</p>}<p className="mt-3 text-xs leading-6 text-white/75">Dengan hormat kami mengundang Anda untuk hadir dan berbagi doa pada hari bahagia kami.</p>
            <button onClick={openInvitation} type="button" className="mt-5 inline-flex min-h-12 w-full items-center justify-between border border-[#EE8B72] bg-[#D94F3D] px-4 py-3 text-[9px] font-bold uppercase tracking-[.22em] text-white transition hover:bg-[#B83828]">Buka Jurnal Undangan <ArrowUpRight size={17}/></button>
          </div>
        </div>
      </div>
      </div>
    </div>}

    {opened && <>
      {audioUrl && <button type="button" aria-label={playing ? 'Jeda musik' : `Putar musik${d.songTitle ? `: ${d.songTitle}` : ''}`} aria-pressed={playing} onClick={() => { const audio = audioRef.current; if (!audio) return; if (playing) { audio.pause(); setPlaying(false); } else audio.play().then(() => setPlaying(true)).catch(() => setNotice('Musik belum dapat diputar.')); }} className="fixed bottom-4 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-[#EE8B72] bg-[#0D1833]/90 text-[#EE8B72] shadow-lg"><Music2 size={18}/></button>}
      <main>
        <section id="pesisir-home" className="relative isolate grid min-h-[100svh] overflow-hidden bg-[#0D1833] text-white lg:grid-cols-[.9fr_1.1fr]">
          {hero && <img src={hero} alt={`Pemandangan pesisir untuk pernikahan ${d.brideName} dan ${d.groomName}`} className="absolute inset-0 h-full w-full object-cover lg:static lg:col-start-2 lg:row-span-1" />}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,24,51,.1),rgba(13,24,51,.2)_30%,#0D1833_100%)] lg:bg-[linear-gradient(90deg,#0D1833_0%,#0D1833_42%,rgba(13,24,51,.82)_55%,rgba(13,24,51,.08)_100%)]" />
          <div className="relative z-10 col-start-1 row-start-1 flex flex-col justify-end px-5 pb-12 pt-28 sm:px-10 sm:pb-16 lg:justify-center lg:px-[7vw] lg:py-24">
            <p className="text-[9px] font-bold uppercase tracking-[.34em] text-[#EE8B72]">Arsip Pesisir · {d.city}</p>
            <h2 className="pesisir-display mt-5 text-[clamp(3.7rem,14vw,8rem)] leading-[.78] tracking-[-.04em]">{d.brideName}<span className="my-2 block pl-[.18em] text-[.38em] italic text-[#EE8B72]">&amp;</span>{d.groomName}</h2>
            <p className="mt-7 max-w-md text-sm leading-7 text-white/75">Dua hati berlabuh pada keteduhan yang sama, lalu mengarungi hari-hari dengan cinta.</p>
            <div className="mt-9 grid max-w-md grid-cols-[auto_1fr] items-center gap-x-4 border-t border-white/25 pt-5"><span className="pesisir-display row-span-2 text-5xl text-[#EE8B72]">{dayNumber(d.countdownIsoDate)}</span><span className="text-[9px] font-bold uppercase tracking-[.24em]">{d.eventDateFormatted}</span><span className="mt-1 text-[10px] uppercase tracking-[.18em] text-white/60">{d.city}</span></div>
            <button type="button" onClick={() => jump('pesisir-couple')} className="mt-9 inline-flex w-fit items-center gap-3 text-[9px] font-bold uppercase tracking-[.24em] text-[#EE8B72]"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EE8B72]/60"><ArrowDown size={15}/></span> Baca kisah kami</button>
          </div>
        </section>

        <section className="pesisir-grain px-5 py-20 sm:px-10 sm:py-28 lg:px-24 lg:py-36"><div data-pesisir-reveal className="pesisir-reveal mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.45fr_1.55fr] lg:items-end"><p className="text-[9px] font-bold uppercase tracking-[.32em] text-[#D94F3D]">Catatan dari hati</p><div><blockquote className="pesisir-display text-[clamp(2rem,5.2vw,4.4rem)] leading-[1.15]">“{d.quoteText}”</blockquote><p className="mt-6 text-[9px] font-bold uppercase tracking-[.28em] text-[#D94F3D]">— {d.quoteSource}</p></div></div></section>

        <section id="pesisir-couple" className="relative overflow-hidden bg-[#F1ECE3] px-5 py-20 sm:px-10 sm:py-28 lg:px-24"><div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#D94F3D]/20"/><header data-pesisir-reveal className="pesisir-reveal mx-auto mb-12 max-w-6xl"><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#D94F3D]">01 · Dua insan, satu arah</p><h2 className="pesisir-display mt-3 text-5xl leading-none sm:text-7xl">Yang akan <em className="text-[#D94F3D]">berlayar.</em></h2></header><div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:gap-8 lg:gap-14">{[{role:'Mempelai Wanita',name:d.brideFullName,parents:d.brideParents,photo:bridePhoto,initial:d.brideName[0]},{role:'Mempelai Pria',name:d.groomFullName,parents:d.groomParents,photo:groomPhoto,initial:d.groomName[0]}].map((p,i)=><article key={p.role} data-pesisir-reveal className={`pesisir-reveal ${i?'mt-12 sm:mt-20':''}`}><div className="relative aspect-[4/5] overflow-hidden bg-[#D8D1C5]">{p.photo&&!typographic?<img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#FAF7F2,#D8D1C5)]"><span className="pesisir-display text-8xl italic text-[#14244B]/70">{p.initial}</span></div>}<span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0D1833]/90 to-transparent p-3 pt-12 text-[8px] font-bold uppercase tracking-[.2em] text-white sm:p-5">{p.role}</span></div><h3 className="pesisir-display mt-4 text-[clamp(1.15rem,3.5vw,2.4rem)] leading-none">{p.name}</h3><p className="mt-2 text-[9px] leading-5 text-[#14244B]/70 sm:text-xs sm:leading-6">{p.parents}</p></article>)}</div></section>

        {story.length>0&&<section id="pesisir-story" className="pesisir-grain px-5 py-20 sm:px-10 sm:py-28 lg:px-24"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.65fr_1.35fr]"><header data-pesisir-reveal className="pesisir-reveal self-start lg:sticky lg:top-16"><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#D94F3D]">02 · Catatan perjalanan</p><h2 className="pesisir-display mt-4 text-5xl leading-[.9] sm:text-6xl">Hari yang<br/><em className="text-[#D94F3D]">mendekatkan.</em></h2><p className="mt-5 max-w-sm text-xs leading-6 text-[#14244B]/70">Beberapa lembar kecil dari perjalanan yang kami syukuri.</p><img src="/images/jurnal-pesisir/coastal-sketch.webp" alt="Sketsa garis pantai" className="mt-7 hidden w-full max-w-xs opacity-70 sm:block"/></header><div className="relative border-l border-[#D94F3D]/50 pl-6 sm:pl-10">{story.map((ch,i)=><article key={`${ch.title}-${i}`} data-pesisir-reveal className="pesisir-reveal relative border-b border-[#14244B]/15 py-7 first:pt-0 last:border-0"><span className="absolute -left-[calc(1.5rem+5px)] top-8 h-2.5 w-2.5 rounded-full border-2 border-[#FAF7F2] bg-[#D94F3D] sm:-left-[calc(2.5rem+5px)]"/><p className="text-[9px] font-bold uppercase tracking-[.24em] text-[#D94F3D]">{ch.chapter||`BAB ${i+1}`} · {ch.date}</p><h3 className="pesisir-display mt-2 text-3xl leading-tight sm:text-4xl">{ch.title}</h3><p className="mt-3 max-w-2xl text-xs leading-7 text-[#14244B]/75 sm:text-sm">{ch.story}</p></article>)}</div></div></section>}

        <section id="pesisir-event" className="bg-[#0D1833] px-5 py-20 text-white sm:px-10 sm:py-28 lg:px-24"><div className="mx-auto max-w-6xl"><header data-pesisir-reveal className="pesisir-reveal mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-6"><div><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#EE8B72]">03 · Perhentian berikutnya</p><h2 className="pesisir-display mt-3 text-5xl sm:text-7xl">Hari <em className="text-[#EE8B72]">bahagia.</em></h2></div><p className="text-xs uppercase tracking-[.16em] text-white/60">{d.eventDateFormatted}<br/>{d.city}</p></header><div className="grid gap-10 lg:grid-cols-2">{[{title:'Akad Nikah',time:d.akadTime,place:d.akadVenue},{title:'Resepsi',time:d.resepsiTime,place:d.resepsiVenue}].map((event,i)=><article data-pesisir-reveal key={event.title} className="pesisir-reveal grid grid-cols-[auto_1fr] gap-5 border-b border-white/20 pb-7"><span className="pesisir-display text-4xl italic text-[#EE8B72]">0{i+1}</span><div><p className="text-[9px] font-bold uppercase tracking-[.26em] text-[#EE8B72]">{event.time}</p><h3 className="pesisir-display mt-2 text-3xl sm:text-4xl">{event.title}</h3><p className="mt-2 text-sm leading-6 text-white/70">{event.place}<br/>{d.city}</p><a href={mapsUrl(event.place)} target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 border border-white/35 px-4 text-[9px] font-bold uppercase tracking-[.18em] transition hover:border-[#EE8B72] hover:text-[#EE8B72]"><MapPin size={14}/> Petunjuk lokasi</a></div></article>)}</div><div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-5 border-t border-white/15 pt-8">{Object.entries(seconds).map(([label,value])=><div key={label} className="min-w-14 text-center"><span className="pesisir-display text-3xl tabular-nums sm:text-4xl">{value}</span><span className="mt-1 block text-[8px] font-bold uppercase tracking-[.18em] text-[#EE8B72]">{label}</span></div>)}</div></div></section>

        {gallery.length>0&&<section id="pesisir-gallery" className="bg-[#FAF7F2] px-5 py-20 sm:px-10 sm:py-28 lg:px-24"><header data-pesisir-reveal className="pesisir-reveal mx-auto mb-10 flex max-w-6xl flex-wrap items-end justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#D94F3D]">04 · Fragmen perjalanan</p><h2 className="pesisir-display mt-3 text-5xl sm:text-7xl">Tepi <em className="text-[#D94F3D]">kenangan.</em></h2></div><Waves className="text-[#14244B]" size={34}/></header><div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12">{gallery.slice(0,6).map((src,i)=><figure data-pesisir-reveal key={`${src}-${i}`} className={`pesisir-reveal group relative overflow-hidden bg-[#E3DCD0] ${i===0?'col-span-2 aspect-[16/9] lg:col-span-7 lg:row-span-2 lg:aspect-auto':i===1?'aspect-[4/5] lg:col-span-5 lg:aspect-[4/3]':i===2?'aspect-[4/5] lg:col-span-3':i===3?'aspect-[4/3] lg:col-span-4':i===4?'aspect-[4/3] lg:col-span-5':'aspect-[4/3] lg:col-span-4'}`}><img src={src} alt={`Momen ${d.brideName} dan ${d.groomName} ${i+1}`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/></figure>)}</div></section>}

        <section id="pesisir-gift" className="grid bg-[#F1ECE3] lg:grid-cols-2"><div className="px-5 py-16 sm:px-10 sm:py-20 lg:px-20 lg:py-28"><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#D94F3D]">05 · Tanda kasih</p><h2 className="pesisir-display mt-3 text-5xl leading-none sm:text-6xl">Berbagi <em className="text-[#D94F3D]">doa.</em></h2><p className="mt-4 max-w-md text-xs leading-6 text-[#14244B]/70">Kehadiran dan doa restu Anda merupakan hadiah paling berarti. Bila berkenan, tanda kasih dapat disampaikan melalui:</p>{[{bank:d.bankName,account:d.accountNumber,owner:d.accountHolder},{bank:d.secondaryBankName,account:d.secondaryAccountNumber,owner:d.secondaryAccountHolder}].filter((row,i)=>i===0||row.account).map((row,i)=><div key={row.bank||i} className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#14244B]/20 pt-5"><div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D94F3D]">{row.bank}</p><p className="pesisir-display mt-1 text-2xl">{row.account}</p><p className="mt-1 text-[10px] text-[#14244B]/65">a.n. {row.owner}</p></div><button type="button" onClick={()=>copyAccount(row.account||'',`bank-${i}`)} className="inline-flex min-h-10 items-center gap-2 border border-[#14244B]/40 px-3 text-[8px] font-bold uppercase tracking-[.16em]">{copied===`bank-${i}`?<Check size={14}/>:<Copy size={14}/>} {copied===`bank-${i}`?'Tersalin':'Salin'}</button></div>)}</div><div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-[#D94F3D] p-8 text-center text-white sm:min-h-80 lg:min-h-full"><img src="/images/jurnal-pesisir/watercolor-sea.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-screen"/><div className="relative z-10">{qris?<><p className="text-[9px] font-bold uppercase tracking-[.25em]">Pembayaran digital</p><img src={qris} alt="Kode QRIS" className="mx-auto mt-4 max-h-52 border-8 border-white bg-white"/></>:<Gift size={32} className="mx-auto"/>}<p className="pesisir-display mt-4 text-3xl">Sebuah doa telah cukup.</p></div></div></section>

        <section id="pesisir-rsvp" className="pesisir-grain px-5 py-20 sm:px-10 sm:py-28 lg:px-24"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.9fr_1.1fr]"><div><p className="text-[9px] font-bold uppercase tracking-[.3em] text-[#D94F3D]">06 · Lembar tamu</p><h2 className="pesisir-display mt-3 text-5xl leading-[.9] sm:text-6xl">Sampaikan<br/><em className="text-[#D94F3D]">doa terbaik.</em></h2><p className="mt-5 max-w-sm text-xs leading-6 text-[#14244B]/70">Kami akan menyimpan setiap doa sebagai bagian dari kisah perjalanan ini.</p><div className="mt-8 border-l-2 border-[#D94F3D] pl-5"><span className="pesisir-display text-4xl">{entries.length}</span><span className="ml-3 text-[9px] font-bold uppercase tracking-[.2em]">Ucapan tersimpan</span></div><div className="mt-8 space-y-4" aria-live="polite">{entries.length ? entries.slice(0,5).map((entry,index)=><article key={`${entry.name}-${entry.time}-${index}`} className="border-t border-[#14244B]/15 pt-4"><div className="flex items-baseline justify-between gap-3"><h3 className="pesisir-display text-xl">{entry.name}</h3><time className="shrink-0 text-[8px] font-semibold uppercase tracking-[.14em] text-[#D94F3D]">{entry.time}</time></div><p className="mt-1 text-xs leading-6 text-[#14244B]/75">{entry.message}</p></article>) : <p className="border-t border-[#14244B]/15 pt-4 text-xs text-[#14244B]/65">Belum ada ucapan. Jadilah yang pertama mengirimkan doa.</p>}</div></div><div className="border border-[#14244B]/20 bg-white/60 p-5 sm:p-8"><form onSubmit={submit} className="space-y-5"><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.18em]">Nama</span><input value={name} onChange={e=>setName(e.target.value)} maxLength={100} required className="mt-2 w-full border-b border-[#14244B]/25 bg-transparent py-2 text-sm outline-none focus:border-[#D94F3D]" placeholder="Nama Anda"/></label><div className="grid gap-5 sm:grid-cols-2"><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.18em]">Konfirmasi</span><select value={attendance} onChange={e=>setAttendance(e.target.value)} className="mt-2 w-full border-b border-[#14244B]/25 bg-transparent py-2 text-sm outline-none"><option value="hadir">Hadir</option><option value="ragu">Masih ragu</option><option value="tidak_hadir">Tidak hadir</option></select></label><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.18em]">Jumlah tamu</span><select value={count} onChange={e=>setCount(e.target.value)} className="mt-2 w-full border-b border-[#14244B]/25 bg-transparent py-2 text-sm outline-none"><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="Keluarga">Keluarga</option></select></label></div><label className="block"><span className="text-[9px] font-bold uppercase tracking-[.18em]">Ucapan & doa</span><textarea value={wish} onChange={e=>setWish(e.target.value)} maxLength={600} required rows={4} className="mt-2 w-full resize-y border-b border-[#14244B]/25 bg-transparent py-2 text-sm outline-none focus:border-[#D94F3D]" placeholder="Tuliskan doa untuk kedua mempelai..."/></label>{notice&&<p role="status" className="text-xs text-[#B83828]">{notice}</p>}<button className="inline-flex min-h-12 w-full items-center justify-between bg-[#14244B] px-5 text-[9px] font-bold uppercase tracking-[.2em] text-white transition hover:bg-[#1E356B]" type="submit">Kirim konfirmasi & doa <ArrowUpRight size={16}/></button>{isDemo&&<p className="text-[10px] text-[#14244B]/60">Pratinjau katalog · RSVP aktif setelah undangan diterbitkan.</p>}</form></div></div></section>

        <section className="bg-[#14244B] px-5 py-16 text-white sm:px-10 sm:py-24"><div className="mx-auto max-w-4xl text-center"><Anchor className="mx-auto text-[#EE8B72]"/><p className="mt-5 text-[9px] font-bold uppercase tracking-[.3em] text-[#EE8B72]">Dengan cinta, {d.brideName} &amp; {d.groomName}</p><h2 className="pesisir-display mt-5 text-4xl leading-tight sm:text-6xl">Semoga kita bertemu<br/><em className="text-[#EE8B72]">di tepi kebahagiaan.</em></h2><p className="mx-auto mt-5 max-w-xl text-xs leading-7 text-white/65">Terima kasih atas perhatian, kehadiran, dan doa tulus yang diberikan kepada kami.</p><button onClick={()=>jump('pesisir-home')} type="button" className="mt-8 inline-flex items-center gap-2 border border-white/40 px-5 py-3 text-[9px] font-bold uppercase tracking-[.2em]"><Waves size={15}/> Kembali ke awal</button></div></section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-3 bg-[#0D1833] px-5 py-5 text-[8px] font-semibold uppercase tracking-[.22em] text-white/45 sm:px-10"><span>Jurnal Pesisir · {d.brideName} &amp; {d.groomName}</span><span>{d.city} · {new Date(d.countdownIsoDate).getFullYear()}</span></footer>
    </>}
  </div>;
};
