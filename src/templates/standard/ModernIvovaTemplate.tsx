import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, MapPin, Pause, Play } from 'lucide-react';
import { AdminStore } from '../../admin/adminStore';
import { ClientInvitationData } from '../../types/clientInvitation';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const demo = {
  brideName: 'Sinta', brideFullName: 'Sinta Maharani', brideParents: 'Putri kedua Bapak Ir. Budi Hartono dan Ibu Dewi Lestari',
  groomName: 'Andi', groomFullName: 'Andi Pratama', groomParents: 'Putra pertama Bapak H. Ahmad Suryadi dan Ibu Hj. Siti Aminah',
  eventDateFormatted: 'Minggu, 18 April 2027', countdownIsoDate: '2027-04-18T08:00:00',
  akadTime: '08.00 – 10.00 WIB', akadVenue: 'Masjid Al-Ikhlas, Bandung',
  resepsiTime: '11.00 – 15.00 WIB', resepsiVenue: 'Gedung Serba Guna Melati, Bandung',
  city: 'Bandung', mapsUrl: 'https://maps.google.com/?q=Bandung',
  quoteText: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu mendapatkan ketenangan hati dan kasih sayang di antara kamu.',
  quoteSource: 'QS. Ar-Rum · 21', bankName: 'Bank Mandiri', accountNumber: '1300 0123 4567 8', accountHolder: 'Andi Pratama',
  secondaryBankName: 'Bank BCA', secondaryAccountNumber: '876 0123 456', secondaryAccountHolder: 'Sinta Maharani', songTitle: 'Warm Piano — Wedding Edit',
};

const sampleGallery = [
  '/images/wedding_couple_portrait_1790833906470.jpg',
  '/images/wedding_bride_veil_1790901501919.jpg',
  '/images/wedding_ring_exchange_1790833922500.jpg',
  '/images/wedding_vows_bouquet_1790901516667.jpg',
  '/images/wedding_dance_lights_1790901533590.jpg',
  '/images/wedding_shoes_jewelry_1790901548736.jpg',
  '/images/editorial_couple_portrait_1790838636662.jpg',
];

const fallbackWishes = [
  { name: 'Rina & Dimas', message: 'Selamat menempuh hidup baru. Semoga menjadi keluarga yang selalu dipenuhi kasih dan doa.', time: 'Kemarin' },
  { name: 'Kelvin', message: 'Semoga perjalanan baru ini membawa banyak kebahagiaan. Selamat untuk kalian berdua!', time: '2 hari lalu' },
  { name: 'Maya Putri', message: 'Semoga hari istimewa berjalan lancar dan penuh berkah. Bahagia selalu!', time: '3 hari lalu' },
];

const formatDateCompact = (iso: string) => new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso));

export const ModernIvovaTemplate: React.FC<Props> = ({ onBackToLanding, onOrderViaWhatsApp, customData }) => {
  const data = { ...demo, ...customData };
  const compactDate = formatDateCompact(data.countdownIsoDate);
  const isDemo = !customData;
  const isPublished = customData?.status === 'published' && Boolean(customData.id);
  const typographyOnly = customData?.designMode === 'typography_pure';
  const [formName, setFormName] = useState('');
  const [attendance, setAttendance] = useState('');
  const [wish, setWish] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');
  const [playing, setPlaying] = useState(false);
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });
  const [entries, setEntries] = useState(customData?.guestbookEntries || fallbackWishes);
  const audioRef = useRef<HTMLAudioElement>(null);

  const heroImage = !typographyOnly
    ? customData?.mediaSlots.heroImage || customData?.mediaSlots.spotlightImage || sampleGallery[0]
    : undefined;
  const brideImage = !typographyOnly ? customData?.mediaSlots.bridePortrait || (isDemo ? '/images/editorial_groom_portrait_1790915490996.jpg' : undefined) : undefined;
  const groomImage = !typographyOnly ? customData?.mediaSlots.groomPortrait || (isDemo ? '/images/blueprint_bride_portrait_1791171064118.jpg' : undefined) : undefined;
  const gallery = !typographyOnly
    ? customData?.mediaSlots.galleryImages?.length ? customData.mediaSlots.galleryImages : (isDemo ? sampleGallery : [])
    : [];
  const qrisImage = customData?.qrisImageUrl || customData?.mediaSlots.qrisImageUrl;
  useEffect(() => {
    document.title = `Undangan ${data.brideName} & ${data.groomName} — Modern Ivova`;
  }, [data.brideName, data.groomName]);

  useEffect(() => {
    const target = new Date(data.countdownIsoDate).getTime();
    if (!Number.isFinite(target)) return undefined;
    const tick = () => {
      const left = Math.max(0, target - Date.now());
      setCountdown({
        days: String(Math.floor(left / 86400000)).padStart(2, '0'),
        hours: String(Math.floor((left / 3600000) % 24)).padStart(2, '0'),
        minutes: String(Math.floor((left / 60000) % 60)).padStart(2, '0'),
        seconds: String(Math.floor((left / 1000) % 60)).padStart(2, '0'),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [data.countdownIsoDate]);

  useEffect(() => {
    setEntries(customData?.guestbookEntries || (isDemo ? fallbackWishes : []));
  }, [customData?.guestbookEntries, isDemo]);

  useEffect(() => {
    if (!customData?.audioUrl || !audioRef.current) return;
    audioRef.current.src = customData.audioUrl;
  }, [customData?.audioUrl]);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-ivova-reveal]'));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((observations, current) => observations.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        current.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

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
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setNotice('Nomor rekening belum dapat disalin di perangkat ini.');
    }
  };

  const submitRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formName.trim() || !attendance || !wish.trim()) {
      setNotice('Mohon lengkapi nama, kehadiran, dan ucapan.');
      return;
    }
    if (!isPublished || !customData) {
      setNotice('RSVP akan aktif setelah undangan diterbitkan.');
      return;
    }
    const status = attendance === 'Masih Ragu' ? 'ragu' : attendance === 'Tidak Hadir' ? 'tidak_hadir' : 'hadir';
    AdminStore.addRsvp(customData.id, { name: formName.trim(), attendance: status, count: 1 });
    AdminStore.addGuestbook(customData.id, { name: formName.trim(), message: wish.trim() });
    setEntries((current) => [{ name: formName.trim(), message: wish.trim(), time: 'Baru saja' }, ...current]);
    setWish('');
    setNotice('Terima kasih, konfirmasi dan ucapan Anda telah terkirim.');
  };

  return (
    <div className="ivova-app min-h-screen overflow-x-hidden bg-[#F8F1E7] text-[#241A16]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;1,9..144,300&family=Italiana&family=Jost:wght@300;400;500&display=swap');
        .ivova-app{--paper:#f8f1e7;--paper-deep:#f1e5d4;--ink:#241a16;--muted:#6b5a4f;--terracotta:#b4553a;--terracotta-deep:#8f3f2a;--burgundy:#6e2b3a;--bronze:#b98a4e;font-family:'Jost',system-ui,sans-serif;font-weight:300;line-height:1.65;-webkit-font-smoothing:antialiased}
        .ivova-display{font-family:'Fraunces',Georgia,serif;font-weight:300}.ivova-elegant{font-family:'Italiana',Georgia,serif}
        .ivova-grain{background-image:radial-gradient(rgba(180,85,58,.055) .7px,transparent .7px),radial-gradient(rgba(36,26,22,.025) .7px,transparent .7px);background-size:22px 22px,14px 14px}
        .ivova-marquee{animation:ivovaMarquee 34s linear infinite}.ivova-reveal{opacity:0;transform:translateY(28px);transition:opacity 1s cubic-bezier(.19,1,.22,1),transform 1s cubic-bezier(.19,1,.22,1)}.ivova-reveal.is-visible{opacity:1;transform:none}
        .ivova-photo{transition:transform 1.4s cubic-bezier(.19,1,.22,1)}.ivova-photo:hover{transform:scale(1.04)}
        @keyframes ivovaMarquee{to{transform:translateX(-50%)}}@keyframes ivovaPulse{50%{transform:scale(1.55);opacity:.45}}
        @media(prefers-reduced-motion:reduce){.ivova-app *, .ivova-app *::before,.ivova-app *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.ivova-reveal{opacity:1;transform:none}}
      `}</style>
      <audio ref={audioRef} loop preload="none" />

      <header className="fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:p-5 pointer-events-none">
        <div className="pointer-events-auto flex gap-2">
          {onBackToLanding && <button type="button" onClick={onBackToLanding} className="inline-flex items-center gap-2 border border-[#241A16]/15 bg-[#F8F1E7]/90 px-3 py-2 text-[10px] tracking-wider text-[#241A16] backdrop-blur hover:border-[#B4553A] focus-visible:outline-2 focus-visible:outline-[#B4553A]"><ArrowLeft size={14}/> Kembali</button>}
        </div>
        <div className="pointer-events-auto flex gap-2">
          {customData?.audioUrl && <button type="button" onClick={toggleAudio} aria-label={playing ? 'Jeda musik' : 'Putar musik'} className="inline-flex items-center gap-2 border border-[#241A16]/15 bg-[#F8F1E7]/90 px-3 py-2 text-[10px] text-[#241A16] backdrop-blur hover:border-[#B4553A] focus-visible:outline-2 focus-visible:outline-[#B4553A]">{playing ? <Pause size={14}/> : <Play size={14}/>}<span className="hidden sm:inline">{playing ? 'JEDA' : data.songTitle}</span></button>}
          {onOrderViaWhatsApp && !customData && <button type="button" onClick={onOrderViaWhatsApp} className="border border-[#8F3F2A] bg-[#8F3F2A] px-3 py-2 text-[9px] font-medium tracking-wider text-[#F8F1E7] hover:bg-[#6E2B3A] focus-visible:outline-2 focus-visible:outline-[#B98A4E]">PESAN TEMPLATE · Rp69.000</button>}
        </div>
      </header>

      <main>
        <section className="relative grid min-h-[100svh] grid-rows-[auto_1fr_auto] overflow-hidden bg-[radial-gradient(120%_90%_at_80%_0%,#f4e6d2_0%,transparent_60%),radial-gradient(90%_80%_at_0%_100%,#f0dcc4_0%,transparent_55%),#f8f1e7] px-5 py-6 sm:px-10 sm:py-8 lg:px-20">
          <div className="absolute -bottom-48 -left-44 aspect-square w-[min(64vw,760px)] rounded-full border border-[#B98A4E]/40 after:absolute after:inset-[9%] after:rounded-full after:border after:border-[#B4553A]/20" aria-hidden="true"/>
          <div className="relative z-10 flex items-center justify-between gap-4 text-[8px] uppercase tracking-[.28em] text-[#6B5A4F] sm:text-[10px]"><span>The Wedding Of</span><span>{compactDate}</span></div>
          <div className="relative z-10 flex flex-col justify-center gap-6 py-10 lg:pr-[32vw]">
            <h1 className="ivova-elegant text-[clamp(4.2rem,18vw,10rem)] leading-[.78] tracking-[-.02em] text-[#241A16] lg:text-[clamp(7rem,12vw,11rem)]"><span className="block">{data.groomName}</span><span className="ivova-display my-3 block pl-[.08em] text-[.32em] italic text-[#B4553A]">&amp;</span><span className="block pl-[.12em]">{data.brideName}</span></h1>
            <div className="flex max-w-3xl flex-col gap-5 border-t border-[#241A16]/15 pt-5 sm:flex-row sm:items-end sm:justify-between"><p className="ivova-display text-lg tracking-wide sm:text-xl"><span className="mb-1 block text-[.58em] uppercase tracking-[.3em] text-[#6B5A4F]">Hari Bahagia</span>{data.eventDateFormatted}<br/><span className="text-sm text-[#6B5A4F]">{data.city}, Indonesia</span></p><p className="max-w-[29ch] text-xs leading-6 text-[#6B5A4F]">Dengan penuh rasa syukur, kami mengundang Anda untuk berbagi kebahagiaan di hari istimewa kami.</p></div>
          </div>
          <div className="ivova-reveal relative z-10 flex items-center gap-3 self-end text-[8px] uppercase tracking-[.3em] text-[#8F3F2A]"><span className="h-1.5 w-1.5 animate-[ivovaPulse_2.4s_ease-in-out_infinite] rounded-full bg-[#B98A4E]"/><a href="#ivova-ayat" className="inline-flex items-center gap-3">Gulir untuk membuka <span className="h-px w-10 bg-[#B4553A]/60"/></a></div>
          {heroImage && <div className="absolute right-[-3vw] top-1/2 z-0 hidden h-[78svh] w-[31vw] -translate-y-1/2 overflow-hidden rounded-t-[14rem] rounded-b-2xl shadow-[0_40px_90px_-40px_rgba(36,26,22,.5)] lg:block"><img src={heroImage} alt="Momen pasangan" className="ivova-photo h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-[#241A16]/25 to-transparent"/></div>}
          {heroImage && <div className="absolute bottom-[12%] right-5 z-0 h-[29vh] w-[42vw] overflow-hidden rounded-t-[8rem] rounded-b-xl shadow-xl sm:right-10 sm:h-[34vh] sm:w-[31vw] lg:hidden"><img src={heroImage} alt="Momen pasangan" className="h-full w-full object-cover"/></div>}
        </section>

        <div aria-hidden="true" className="overflow-hidden border-y border-[#241A16]/10 bg-[#F1E5D4] py-5 text-[#241A16]"><div className="ivova-marquee flex w-max items-center gap-12 whitespace-nowrap text-[9px] uppercase tracking-[.3em]"><span>{data.groomName} &amp; {data.brideName}</span><span>✦</span><span>{compactDate}</span><span>✦</span><span>{data.groomName} &amp; {data.brideName}</span><span>✦</span><span>{compactDate}</span><span>✦</span><span>{data.groomName} &amp; {data.brideName}</span><span>✦</span><span>{compactDate}</span></div></div>

        <section id="ivova-ayat" className="ivova-grain grid gap-8 px-5 py-20 sm:px-10 lg:grid-cols-[1.4fr_.6fr] lg:items-end lg:px-20 lg:py-36">
          <p data-ivova-reveal className="ivova-reveal ivova-display max-w-5xl text-[clamp(2.1rem,5.4vw,4.7rem)] leading-[1.15] tracking-[-.02em]">“{data.quoteText}”</p>
          <div data-ivova-reveal className="ivova-reveal border-t border-[#241A16]/15 pt-5 text-sm leading-7 text-[#6B5A4F] lg:border-l lg:border-t-0 lg:pl-7"><span className="mb-3 block text-[9px] uppercase tracking-[.3em] text-[#8F3F2A]">{data.quoteSource || 'QS. Ar-Rum · 21'}</span>Sebuah ikatan yang tumbuh dari ketenangan, dirawat dengan kasih, dan dijaga dalam doa.</div>
        </section>

        <section className="bg-[#F8F1E7] px-5 pb-24 pt-10 sm:px-10 lg:px-20 lg:pb-36">
          <header data-ivova-reveal className="ivova-reveal mb-12 flex flex-wrap items-end justify-between gap-5"><h2 className="ivova-display text-5xl leading-none sm:text-7xl">Dua jiwa,<br/><em className="text-[#B4553A]">satu cerita</em></h2><span className="text-[9px] uppercase tracking-[.32em] text-[#8F3F2A]">Mempelai</span></header>
          <div className="grid grid-cols-2 gap-4 sm:gap-8 lg:gap-16">
            {[{name:data.groomName,full:data.groomFullName,parents:data.groomParents,image:groomImage,child:'Putra'}, {name:data.brideName,full:data.brideFullName,parents:data.brideParents,image:brideImage,child:'Putri'}].map((person,index)=><article data-ivova-reveal key={person.child} className={`ivova-reveal ${index ? 'mt-10 sm:mt-20' : ''}`}>
              <div className={`relative aspect-[4/5] overflow-hidden bg-[#F1E5D4] ${index===0?'rounded-t-[10rem] rounded-b-2xl':'rounded-t-[10rem] rounded-b-2xl'}`}>
                {person.image ? <img src={person.image} alt={person.full} loading="lazy" className="ivova-photo h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center bg-[#F1E5D4]"><span className="ivova-display text-8xl italic text-[#B4553A]/65">{person.name.charAt(0)}</span></div>}
                <span className="absolute left-3 top-3 text-3xl italic text-[#B98A4E] mix-blend-multiply sm:left-5 sm:top-5 sm:text-5xl">0{index+1}</span>
              </div>
              <div className="border-t border-[#B98A4E]/65 pt-4 sm:pt-6"><span className="text-[7px] uppercase tracking-[.22em] text-[#8F3F2A] sm:text-[9px]">{person.child} {index===0?'Pertama':'Kedua'}</span><h3 className="ivova-elegant mt-2 text-[clamp(1.25rem,3.6vw,2.7rem)] leading-tight">{person.name}</h3><p className="mt-1 text-[9px] font-normal text-[#6B5A4F] sm:text-xs">{person.full}</p><p className="mt-3 text-[9px] leading-5 text-[#6B5A4F] sm:text-xs sm:leading-6">{person.parents}</p></div>
            </article>)}
          </div>
        </section>

        <section id="ivova-acara" className="relative overflow-hidden bg-[#241A16] px-5 py-20 text-[#F8F1E7] sm:px-10 lg:px-20 lg:py-32">
          <div className="pointer-events-none absolute -right-[18%] -top-[55%] aspect-square w-[75vw] rounded-full border border-[#B98A4E]/15"/>
          <header data-ivova-reveal className="ivova-reveal relative z-10 mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-12"><h2 className="ivova-display text-5xl sm:text-7xl">Waktu &amp;<br/><em className="text-[#B4553A]">tempat</em></h2><span className="text-[9px] uppercase tracking-[.32em] text-[#B98A4E]">Rangkaian Acara</span></header>
          {[{title:'Akad Nikah',time:data.akadTime,venue:data.akadVenue},{title:'Resepsi',time:data.resepsiTime,venue:data.resepsiVenue}].map((item,index)=><article data-ivova-reveal key={item.title} className="ivova-reveal relative z-10 grid gap-3 border-t border-[#F8F1E7]/15 py-7 sm:grid-cols-[.45fr_1.4fr_auto] sm:items-center sm:gap-8 sm:py-9">
            <span className="ivova-display text-xl text-[#B98A4E] sm:text-2xl">{item.time}</span><div><h3 className="ivova-elegant text-3xl sm:text-4xl">{item.title}</h3><p className="mt-1 text-xs text-[#F8F1E7]/65">{item.venue} · {data.city}</p></div><a href={data.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(item.venue)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 justify-self-start rounded-full border border-[#F8F1E7]/35 px-4 py-2 text-[8px] uppercase tracking-[.2em] transition hover:border-[#B98A4E] hover:bg-[#B98A4E] hover:text-[#241A16] focus-visible:outline-2 focus-visible:outline-[#B98A4E]">Peta <MapPin size={13}/></a>
          </article>)}
        </section>

        <section className="bg-[#F1E5D4] px-5 py-16 text-center sm:px-10 lg:py-24">
          <p data-ivova-reveal className="ivova-reveal ivova-display mb-8 text-lg italic text-[#6B5A4F] sm:text-2xl">Menghitung hari menuju kebahagiaan kami</p>
          <div data-ivova-reveal className="ivova-reveal mx-auto grid max-w-4xl grid-cols-4 divide-x divide-[#241A16]/15">
            {[[countdown.days,'Hari'],[countdown.hours,'Jam'],[countdown.minutes,'Menit'],[countdown.seconds,'Detik']].map(([value,label])=><div key={label} className="px-2 py-2"><span className="ivova-display text-[clamp(2rem,8vw,5rem)] leading-none tabular-nums">{value}</span><span className="mt-2 block text-[7px] uppercase tracking-[.25em] text-[#8F3F2A] sm:text-[9px]">{label}</span></div>)}
          </div>
        </section>

        {gallery.length > 0 && <section id="ivova-galeri" className="bg-[#F8F1E7] px-5 py-20 sm:px-10 lg:px-20 lg:py-32">
          <header data-ivova-reveal className="ivova-reveal mb-10 flex flex-wrap items-end justify-between gap-5"><h2 className="ivova-display text-5xl sm:text-7xl">Potongan <em className="text-[#B4553A]">kenangan</em></h2><span className="text-[9px] uppercase tracking-[.3em] text-[#8F3F2A]">Galeri</span></header>
          <div className="grid auto-rows-[72px] grid-cols-6 gap-2 sm:auto-rows-[90px] sm:gap-4 lg:grid-cols-12 lg:auto-rows-[88px]">
            {gallery.slice(0, 7).map((src,index)=><figure data-ivova-reveal key={`${src}-${index}`} className={`ivova-reveal group relative overflow-hidden bg-[#F1E5D4] ${index===0?'col-span-3 row-span-4 rounded-t-[8rem] lg:col-span-5 lg:row-span-6':index===1?'col-span-3 row-span-3 lg:col-span-4 lg:row-span-4':index===2?'col-span-3 row-span-3 lg:col-span-3 lg:row-span-3':index===3?'col-span-3 row-span-3 lg:col-span-4 lg:row-span-3':index===4?'col-span-3 row-span-3 lg:col-span-4 lg:row-span-3':index===5?'col-span-3 row-span-4 rounded-b-[8rem] lg:col-span-4 lg:row-span-5':'col-span-6 row-span-2 lg:col-span-4 lg:row-span-2'}`}><img src={src} alt={`Kenangan ${data.groomName} dan ${data.brideName} ${index+1}`} loading="lazy" className="ivova-photo h-full w-full object-cover group-hover:scale-105"/></figure>)}
          </div>
        </section>}

        <div id="ivova-rsvp" className="grid lg:grid-cols-2">
          <section className="bg-[#F1E5D4] px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
            <h2 data-ivova-reveal className="ivova-reveal ivova-display text-4xl sm:text-5xl">Konfirmasi <em className="text-[#B4553A]">kehadiran</em></h2><p className="mt-3 max-w-md text-sm leading-7 text-[#6B5A4F]">Kehadiran Anda berarti bagi kami. Mohon sampaikan konfirmasi dan doa restu.</p>
            <form onSubmit={submitRsvp} className="mt-8 space-y-6">
              <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.25em] text-[#8F3F2A]">Nama Lengkap</span><input value={formName} onChange={(event)=>setFormName(event.target.value)} maxLength={100} required autoComplete="name" placeholder="Nama Anda" className="w-full border-0 border-b border-[#241A16]/20 bg-transparent px-0 py-2 text-base text-[#241A16] outline-none placeholder:text-[#6B5A4F]/60 focus:border-[#B4553A]"/></label>
              <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.25em] text-[#8F3F2A]">Kehadiran</span><select value={attendance} onChange={(event)=>setAttendance(event.target.value)} required className="w-full border-0 border-b border-[#241A16]/20 bg-transparent px-0 py-2 text-base text-[#241A16] outline-none focus:border-[#B4553A]"><option value="">Pilih konfirmasi</option><option value="Hadir">Hadir</option><option value="Tidak Hadir">Tidak Hadir</option><option value="Masih Ragu">Masih Ragu</option></select></label>
              <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.25em] text-[#8F3F2A]">Ucapan &amp; Doa</span><textarea value={wish} onChange={(event)=>setWish(event.target.value)} maxLength={600} required rows={3} placeholder="Tuliskan ucapan dan doa terbaik Anda..." className="w-full resize-y border-0 border-b border-[#241A16]/20 bg-transparent px-0 py-2 text-base text-[#241A16] outline-none placeholder:text-[#6B5A4F]/60 focus:border-[#B4553A]"/></label>
              {notice && <p role="status" className="text-sm text-[#8F3F2A]">{notice}</p>}
              <button type="submit" className="inline-flex items-center gap-3 border-b border-[#241A16] pb-2 text-[9px] uppercase tracking-[.25em] text-[#241A16] transition hover:border-[#B4553A] hover:text-[#B4553A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B4553A]">Kirim Konfirmasi <ArrowRight size={15}/></button>
              {isDemo && <p className="text-[10px] text-[#6B5A4F]">Pratinjau katalog · RSVP aktif setelah undangan diterbitkan.</p>}
              {!isDemo && !isPublished && <p className="text-[10px] text-[#6B5A4F]">RSVP aktif setelah undangan diterbitkan.</p>}
            </form>
          </section>
          <section className="relative overflow-hidden bg-[#6E2B3A] px-5 py-16 text-[#F8F1E7] sm:px-10 lg:px-16 lg:py-24">
            <div className="pointer-events-none absolute -bottom-28 -right-28 aspect-square w-[30rem] rounded-full border border-[#B98A4E]/20"/>
            <div className="relative z-10"><h2 data-ivova-reveal className="ivova-reveal ivova-display text-4xl sm:text-5xl">Tanda <em className="text-[#B98A4E]">kasih</em></h2><p className="mt-3 max-w-md text-sm leading-7 text-[#F8F1E7]/70">Doa dan kehadiran Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:</p>
              {[{bank:data.bankName,account:data.accountNumber,owner:data.accountHolder},{bank:data.secondaryBankName,account:data.secondaryAccountNumber,owner:data.secondaryAccountHolder}].filter((account,index)=>index===0||Boolean(account.bank||account.account)).map((account,index)=><div key={`${account.bank}-${index}`} className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F8F1E7]/20 py-6"><div><p className="text-[8px] uppercase tracking-[.28em] text-[#B98A4E]">{account.bank || `Rekening ${index+1}`}</p><p className="ivova-display mt-1 text-xl sm:text-2xl">{account.account || '—'}</p><p className="mt-1 text-xs text-[#F8F1E7]/60">a.n. {account.owner || '—'}</p></div>{account.account && <button type="button" onClick={()=>copyAccount(account.account,`${account.bank}-${index}`)} className="rounded-full border border-[#F8F1E7]/35 px-4 py-2 text-[8px] uppercase tracking-[.2em] transition hover:border-[#B98A4E] hover:bg-[#B98A4E] hover:text-[#241A16] focus-visible:outline-2 focus-visible:outline-[#B98A4E]">{copied===`${account.bank}-${index}`?<Check size={13} className="inline"/>:<Copy size={13} className="inline"/>} {copied===`${account.bank}-${index}`?'Tersalin':'Salin'}</button>}</div>)}
              {qrisImage && <div className="mt-5 inline-flex items-center gap-4 border border-[#F8F1E7]/25 p-3"><img src={qrisImage} alt="Kode QRIS" className="max-h-28 bg-white p-1"/><span className="text-[8px] uppercase tracking-[.18em] text-[#B98A4E]">Pembayaran digital</span></div>}
            </div>
          </section>
        </div>

        <section id="ivova-ucapan" className="bg-[#F8F1E7] px-5 py-16 sm:px-10 lg:px-20 lg:py-24">
          <header data-ivova-reveal className="ivova-reveal mb-7 flex flex-wrap items-end justify-between gap-4"><h2 className="ivova-display text-4xl sm:text-6xl">Doa yang <em className="text-[#B4553A]">mengalir</em></h2><span className="text-[9px] uppercase tracking-[.28em] text-[#8F3F2A]">{entries.length} ucapan</span></header>
          <div className="mx-auto max-w-4xl">{entries.length ? entries.map((entry,index)=><article key={`${entry.name}-${entry.time}-${index}`} className="grid grid-cols-[auto_1fr] gap-4 border-t border-[#241A16]/12 py-5"><div className="ivova-display flex h-11 w-11 items-center justify-center rounded-full bg-[#B4553A] text-xl text-[#F8F1E7]">{entry.name.charAt(0).toUpperCase()}</div><div><div className="flex flex-wrap items-baseline gap-x-3"><h3 className="ivova-elegant text-xl">{entry.name}</h3><span className="text-[8px] uppercase tracking-[.18em] text-[#8F3F2A]">Terima kasih</span><time className="ml-auto text-[9px] text-[#6B5A4F]">{entry.time}</time></div><p className="mt-1 text-sm leading-6 text-[#6B5A4F]">{entry.message}</p></div></article>) : <p className="border-y border-[#241A16]/12 py-7 text-sm text-[#6B5A4F]">Jadilah yang pertama mengirimkan doa untuk kedua mempelai.</p>}</div>
        </section>

        <section className="ivova-grain relative overflow-hidden px-5 py-24 text-center sm:px-10 lg:py-36">
          <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(60vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#B98A4E]/30 after:absolute after:inset-[12%] after:rounded-full after:border after:border-[#B4553A]/15"/>
          <div data-ivova-reveal className="ivova-reveal relative mx-auto max-w-2xl"><p className="text-sm leading-8 text-[#6B5A4F]">Merupakan kebahagiaan dan kehormatan bagi kami apabila Anda berkenan hadir untuk memberikan doa restu.</p><h2 className="ivova-elegant mt-8 text-[clamp(3rem,11vw,6.5rem)] leading-[.82]">{data.groomName}<span className="ivova-display my-3 block text-[.34em] italic text-[#B4553A]">&amp;</span>{data.brideName}</h2><p className="mt-8 text-[9px] uppercase tracking-[.4em] text-[#8F3F2A]">Terima Kasih · {data.city}</p></div>
        </section>
        <footer className="bg-[#241A16] px-5 py-6 text-center text-[8px] uppercase tracking-[.22em] text-[#F8F1E7]/45">Dibuat dengan <span className="text-[#B98A4E]">♥</span> untuk {data.groomName} &amp; {data.brideName} · {new Date(data.countdownIsoDate).getFullYear()}</footer>
      </main>

    </div>
  );
};
