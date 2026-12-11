import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  Zap,
  Volume2,
  VolumeX,
  MapPin,
  Calendar,
  Clock,
  Copy,
  Check,
  Heart,
  Send,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { ClientInvitationData } from '../../types/clientInvitation';
import { AdminStore } from '../../admin/adminStore';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const DEFAULT_DATA = {
  brideName: 'Aisyah',
  brideFullName: 'Aisyah Humaira Putri, S.Psi.',
  brideParents: 'Putri dari Bapak H. Ahmad Fauzi & Ibu Hj. Siti Rahmawati',
  groomName: 'Rizky',
  groomFullName: 'Rizky Ramadhan Pratama, S.T.',
  groomParents: 'Putra dari Bapak H. Hendra Wijaya & Ibu Hj. Nurul Hidayah',
  eventDateFormatted: 'Minggu, 18 Oktober 2026',
  countdownIsoDate: '2026-10-18T08:00:00',
  akadTime: '08.00 – 10.00 WIB',
  akadVenue: 'Masjid Raya Al-Ikhlas',
  resepsiTime: '11.00 – 14.00 WIB',
  resepsiVenue: 'Pendopo Sakinah Heritage',
  city: 'Yogyakarta',
  mapsUrl: 'https://maps.google.com',
  quoteText:
    '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”',
  quoteSource: 'QS. Ar-Rum: 21',
  bankName: 'BSI',
  accountNumber: '7120 4859 10',
  accountHolder: 'Aisyah Humaira Putri',
  songTitle: 'Instrumen Sakinah Piano',
};

const FLORAL_ARTWORK = '/images/standard_editorial_floral_arch.jpg';

const MonogramFrame: React.FC<{
  initial: string;
  roleLabel: string;
  photoUrl?: string;
}> = ({ initial, roleLabel, photoUrl }) => {
  if (photoUrl) {
    return (
      <div className="relative mx-auto w-44 h-56 sm:w-48 sm:h-60 rounded-t-[120px] rounded-b-2xl p-1.5 border border-[#C6A679]/70 bg-[#FAF8F3] shadow-sm">
        <div className="w-full h-full rounded-t-[114px] rounded-b-xl overflow-hidden bg-[#EDE9E0]">
          <img
            src={photoUrl}
            alt={roleLabel}
            className="w-full h-full object-cover object-top"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-40 h-48 sm:w-44 sm:h-52 rounded-t-[120px] rounded-b-2xl p-2 border border-[#C6A679]/70 bg-gradient-to-b from-[#FAF8F3] to-[#F3EFE6] flex flex-col items-center justify-center shadow-xs">
      <div className="w-full h-full rounded-t-[112px] rounded-b-xl border border-dashed border-[#C6A679]/50 flex flex-col items-center justify-center gap-2 px-3">
        <div className="w-20 h-20 rounded-full bg-white/90 border border-[#C6A679]/60 flex items-center justify-center shadow-2xs">
          <span className="font-serif text-4xl text-[#181816] font-normal leading-none">
            {initial}
          </span>
        </div>
        <span className="text-[9px] font-sans uppercase tracking-[0.22em] text-[#8C734B] font-semibold">
          {roleLabel}
        </span>
      </div>
    </div>
  );
};

export const SakinahMonogramTemplate: React.FC<Props> = ({
  onBackToLanding,
  onOrderViaWhatsApp,
  customData,
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Guest name from URL (?to=...)
  const guestName = useMemo(() => {
    if (typeof window === 'undefined') return 'Tamu Undangan';
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('to') || params.get('u') || '';
    const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 64);
    return cleaned || 'Tamu Undangan';
  }, []);

  // Compiled display data
  const brideName = customData?.brideName || DEFAULT_DATA.brideName;
  const brideFullName = customData?.brideFullName || DEFAULT_DATA.brideFullName;
  const brideParents = customData?.brideParents || DEFAULT_DATA.brideParents;
  const groomName = customData?.groomName || DEFAULT_DATA.groomName;
  const groomFullName = customData?.groomFullName || DEFAULT_DATA.groomFullName;
  const groomParents = customData?.groomParents || DEFAULT_DATA.groomParents;
  const eventDateFormatted = customData?.eventDateFormatted || DEFAULT_DATA.eventDateFormatted;
  const countdownIsoDate = customData?.countdownIsoDate || DEFAULT_DATA.countdownIsoDate;
  const akadTime = customData?.akadTime || DEFAULT_DATA.akadTime;
  const akadVenue = customData?.akadVenue || DEFAULT_DATA.akadVenue;
  const resepsiTime = customData?.resepsiTime || DEFAULT_DATA.resepsiTime;
  const resepsiVenue = customData?.resepsiVenue || DEFAULT_DATA.resepsiVenue;
  const city = customData?.city || DEFAULT_DATA.city;
  const mapsUrl = customData?.mapsUrl || DEFAULT_DATA.mapsUrl;
  const quoteText = customData?.quoteText || DEFAULT_DATA.quoteText;
  const quoteSource = customData?.quoteSource || DEFAULT_DATA.quoteSource;
  const bankName = customData?.bankName || DEFAULT_DATA.bankName;
  const accountNumber = customData?.accountNumber || DEFAULT_DATA.accountNumber;
  const accountHolder = customData?.accountHolder || DEFAULT_DATA.accountHolder;
  const secondaryBankName = customData?.secondaryBankName || '';
  const secondaryAccountNumber = customData?.secondaryAccountNumber || '';
  const secondaryAccountHolder = customData?.secondaryAccountHolder || '';
  const audioUrl = customData?.audioUrl || '';

  const isTypographyPure = customData?.designMode === 'typography_pure';
  const bridePhoto = !isTypographyPure ? customData?.mediaSlots?.bridePortrait || '' : '';
  const groomPhoto = !isTypographyPure ? customData?.mediaSlots?.groomPortrait || '' : '';
  const galleryImages = useMemo(() => {
    if (isTypographyPure) return [];
    const list = (customData?.mediaSlots?.galleryImages || []).filter(Boolean);
    return list.length >= 3 ? list.slice(0, 6) : [];
  }, [isTypographyPure, customData?.mediaSlots?.galleryImages]);

  const brideInitial = (brideName.trim().charAt(0) || 'A').toUpperCase();
  const groomInitial = (groomName.trim().charAt(0) || 'R').toUpperCase();

  // RSVP & Guestbook State
  const isPublished = Boolean(customData?.id && customData.status === 'published');
  const [guestbook, setGuestbook] = useState<Array<{ name: string; message: string; time?: string }>>(() => {
    if (customData?.guestbookEntries && customData.guestbookEntries.length > 0) {
      return customData.guestbookEntries;
    }
    return isPublished
      ? []
      : [
          {
            name: 'Keluarga Besar H. Ridwan',
            message: 'Barakallahu lakuma wa baraka alaikuma. Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
            time: 'Contoh ucapan',
          },
        ];
  });
  const [rsvpName, setRsvpName] = useState(guestName !== 'Tamu Undangan' ? guestName : '');
  const [rsvpAttendance, setRsvpAttendance] = useState('Hadir');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Countdown timer
  useEffect(() => {
    const target = new Date(countdownIsoDate).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [countdownIsoDate]);

  const handleOpenInvitation = () => {
    setIsOpened(true);
    if (audioUrl && audioRef.current) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => undefined);
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => undefined);
    }
  };

  const handleCopyAccount = (key: string, value: string) => {
    navigator.clipboard?.writeText(value.replace(/\s/g, '')).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;

    const cleanName = rsvpName.trim().slice(0, 80);
    const cleanMsg = rsvpMessage.trim().slice(0, 400);

    if (isPublished && customData?.id) {
      AdminStore.addRsvp(customData.id, {
        name: cleanName,
        attendance: rsvpAttendance,
        count: Number(rsvpCount) || 1,
      });
      if (cleanMsg) {
        AdminStore.addGuestbook(customData.id, {
          name: cleanName,
          message: cleanMsg,
        });
      }
    }

    if (cleanMsg) {
      setGuestbook((prev) => [{ name: cleanName, message: cleanMsg, time: 'Baru saja' }, ...prev]);
    }

    setRsvpSubmitted(true);
    setRsvpMessage('');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#181816] font-sans selection:bg-[#E8DFCE] relative overflow-x-hidden">
      {audioUrl && <audio ref={audioRef} src={audioUrl} loop preload="none" />}

      {/* Floating Demo Back Button */}
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#181816]/85 hover:bg-[#181816] text-[#FAF8F3] text-xs font-medium backdrop-blur-md shadow-md cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>
      )}

      {/* Floating Music Toggle */}
      {isOpened && audioUrl && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-label="Putar atau hentikan musik"
          className="fixed bottom-20 right-4 z-40 w-10 h-10 rounded-full bg-[#414A35] text-[#FAF8F3] shadow-lg flex items-center justify-center cursor-pointer hover:bg-[#2C2E28] transition-colors"
        >
          {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      )}

      {/* Floating Demo Order CTA */}
      {onOrderViaWhatsApp && (
        <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <button
            type="button"
            onClick={onOrderViaWhatsApp}
            className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#414A35] hover:bg-[#2C2E28] text-[#FAF8F3] text-xs font-semibold shadow-xl border border-[#C6A679]/40 cursor-pointer transition-all active:scale-95"
          >
            <Zap className="w-3.5 h-3.5 text-[#C6A679]" />
            <span>Pesan Template Ini (Rp69.000)</span>
          </button>
        </div>
      )}

      {/* =================================================================
          COVER / OPENING CURTAIN (100% Tanpa Foto Orang Asing)
         ================================================================= */}
      {!isOpened && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#FAF8F3] overflow-hidden">
          <img
            src={FLORAL_ARTWORK}
            alt="Ilustrasi kertas gading dan bunga melati"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F3]/80 via-[#FAF8F3]/65 to-[#FAF8F3]/90" />

          <div className="relative z-10 max-w-md w-full mx-4 p-7 sm:p-10 rounded-[28px] bg-[#FAF8F3]/90 backdrop-blur-md border border-[#C6A679]/60 shadow-2xl text-center space-y-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#8C734B] font-semibold">
              Undangan Pernikahan
            </p>

            {/* Emblem Monogram */}
            <div className="mx-auto w-24 h-24 rounded-full border border-[#C6A679] bg-white/90 flex items-center justify-center shadow-xs">
              <span className="font-serif text-3xl text-[#181816] tracking-wider">
                {brideInitial}
                <span className="text-[#C6A679] text-2xl mx-1">&amp;</span>
                {groomInitial}
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-serif text-3xl sm:text-4xl text-[#181816] font-normal">
                {brideName} &amp; {groomName}
              </h1>
              <p className="text-xs text-[#6B665D] tracking-wide">{eventDateFormatted}</p>
            </div>

            <div className="py-3 px-4 rounded-2xl bg-white/80 border border-[#E6DFD2] space-y-1">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#8C734B] block">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </span>
              <p className="font-serif text-lg text-[#181816] font-medium">{guestName}</p>
            </div>

            <button
              type="button"
              onClick={handleOpenInvitation}
              className="w-full py-3 px-6 rounded-full bg-[#414A35] hover:bg-[#2C2E28] text-[#FAF8F3] text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all active:scale-[0.98]"
            >
              <BookOpen className="w-4 h-4 text-[#C6A679]" />
              <span>Buka Undangan</span>
            </button>
          </div>
        </div>
      )}

      {/* =================================================================
          MAIN INVITATION CONTENT
         ================================================================= */}
      <main className="max-w-xl mx-auto px-4 sm:px-6 pt-12 pb-28 space-y-10">
        {/* 1. HERO HEADER */}
        <section className="relative rounded-[28px] overflow-hidden border border-[#C6A679]/50 bg-white shadow-sm text-center">
          <div className="relative h-64 sm:h-72 overflow-hidden">
            <img
              src={FLORAL_ARTWORK}
              alt="Dekorasi floral gading"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F3]/40 via-[#FAF8F3]/35 to-white" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-4">
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#6E5A3A] font-semibold">
                The Wedding of
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#181816] font-normal mt-2">
                {brideName} <span className="text-[#C6A679]">&amp;</span> {groomName}
              </h2>
              <p className="text-xs text-[#4F4B44] mt-2 font-medium tracking-wider uppercase">
                {eventDateFormatted} &middot; {city}
              </p>
            </div>
          </div>

          {/* Countdown Strip */}
          <div className="px-5 pb-6 pt-2">
            <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
              {[
                { label: 'Hari', val: countdown.days },
                { label: 'Jam', val: countdown.hours },
                { label: 'Menit', val: countdown.minutes },
                { label: 'Detik', val: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="py-2.5 px-2 rounded-xl bg-[#FAF8F3] border border-[#E8DFD1]"
                >
                  <span className="font-serif text-xl sm:text-2xl text-[#181816] block leading-none">
                    {String(item.val).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#8C734B] mt-1 block">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. AYAT SUCI / KUTIPAN */}
        <section className="p-6 sm:p-8 rounded-[24px] bg-white border border-[#E8E1D5] text-center space-y-3 shadow-2xs">
          <Sparkles className="w-5 h-5 text-[#C6A679] mx-auto" />
          <blockquote className="font-serif italic text-sm sm:text-base text-[#3D3A34] leading-relaxed">
            {quoteText}
          </blockquote>
          <cite className="block not-italic text-[11px] uppercase tracking-[0.2em] text-[#8C734B] font-semibold">
            — {quoteSource}
          </cite>
        </section>

        {/* 3. PROFIL MEMPELAI (Otomatis Monogram jika 0 foto, atau Potret Berbingkai jika ada foto mempelai) */}
        <section className="p-6 sm:p-8 rounded-[28px] bg-white border border-[#E8E1D5] text-center space-y-8 shadow-2xs">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C734B] font-semibold">
              Bismillahirrahmanirrahim
            </span>
            <p className="text-xs text-[#6B665D] leading-relaxed max-w-md mx-auto">
              Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-start">
            {/* Mempelai Wanita */}
            <div className="space-y-3">
              <MonogramFrame
                initial={brideInitial}
                roleLabel="Mempelai Wanita"
                photoUrl={bridePhoto}
              />
              <div className="space-y-1">
                <h3 className="font-serif text-xl sm:text-2xl text-[#181816]">{brideFullName}</h3>
                <p className="text-xs text-[#6B665D] leading-relaxed whitespace-pre-line">
                  {brideParents}
                </p>
              </div>
            </div>

            {/* Mempelai Pria */}
            <div className="space-y-3">
              <MonogramFrame
                initial={groomInitial}
                roleLabel="Mempelai Pria"
                photoUrl={groomPhoto}
              />
              <div className="space-y-1">
                <h3 className="font-serif text-xl sm:text-2xl text-[#181816]">{groomFullName}</h3>
                <p className="text-xs text-[#6B665D] leading-relaxed whitespace-pre-line">
                  {groomParents}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. RANGKAIAN ACARA */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C734B] font-semibold">
              Rangkaian Acara
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#181816]">Waktu &amp; Tempat</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Akad */}
            <article className="p-5 rounded-[22px] bg-white border border-[#E8E1D5] space-y-3 text-center shadow-2xs">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FAF8F3] border border-[#C6A679]/50 text-[10px] font-semibold uppercase tracking-widest text-[#8C734B]">
                Akad Nikah
              </span>
              <div className="space-y-1.5 text-xs text-[#4F4B44]">
                <p className="flex items-center justify-center gap-1.5 font-medium text-[#181816]">
                  <Calendar className="w-3.5 h-3.5 text-[#C6A679]" />
                  <span>{eventDateFormatted}</span>
                </p>
                <p className="flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C6A679]" />
                  <span>{akadTime}</span>
                </p>
                <p className="flex items-center justify-center gap-1.5 pt-1 font-semibold text-[#181816]">
                  <MapPin className="w-3.5 h-3.5 text-[#C6A679] shrink-0" />
                  <span>{akadVenue}</span>
                </p>
                <p className="text-[11px] text-[#7A756B]">{city}</p>
              </div>
            </article>

            {/* Resepsi */}
            <article className="p-5 rounded-[22px] bg-white border border-[#E8E1D5] space-y-3 text-center shadow-2xs">
              <span className="inline-block px-3 py-1 rounded-full bg-[#414A35] text-[10px] font-semibold uppercase tracking-widest text-[#FAF8F3]">
                Resepsi
              </span>
              <div className="space-y-1.5 text-xs text-[#4F4B44]">
                <p className="flex items-center justify-center gap-1.5 font-medium text-[#181816]">
                  <Calendar className="w-3.5 h-3.5 text-[#C6A679]" />
                  <span>{eventDateFormatted}</span>
                </p>
                <p className="flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C6A679]" />
                  <span>{resepsiTime}</span>
                </p>
                <p className="flex items-center justify-center gap-1.5 pt-1 font-semibold text-[#181816]">
                  <MapPin className="w-3.5 h-3.5 text-[#C6A679] shrink-0" />
                  <span>{resepsiVenue}</span>
                </p>
                <p className="text-[11px] text-[#7A756B]">{city}</p>
              </div>
            </article>
          </div>

          <div className="text-center pt-1">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181816] hover:bg-[#414A35] text-[#FAF8F3] text-xs font-semibold transition-colors shadow-xs"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C6A679]" />
              <span>Buka Lokasi di Google Maps</span>
            </a>
          </div>
        </section>

        {/* 5. GALERI OPSIONAL (Hanya tampil jika mempelai benar-benar mengunggah >= 3 foto) */}
        {galleryImages.length >= 3 && (
          <section className="space-y-4">
            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C734B] font-semibold">
                Momen Berdua
              </span>
              <h3 className="font-serif text-2xl text-[#181816]">Galeri Kenangan</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {galleryImages.map((src, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] rounded-2xl overflow-hidden border border-[#E8E1D5] bg-[#EDE9E0]"
                >
                  <img
                    src={src}
                    alt={`Galeri momen ${idx + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. AMPLOP DIGITAL */}
        <section className="p-6 sm:p-7 rounded-[24px] bg-white border border-[#E8E1D5] space-y-4 text-center shadow-2xs">
          <div className="space-y-1">
            <Heart className="w-5 h-5 text-[#C6A679] mx-auto" />
            <h3 className="font-serif text-2xl text-[#181816]">Tanda Kasih</h3>
            <p className="text-xs text-[#6B665D] max-w-sm mx-auto leading-relaxed">
              Doa restu Anda merupakan karunia terindah bagi kami. Namun jika berkenan memberikan tanda kasih, dapat melalui rekening berikut:
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#E8DFD1] flex items-center justify-between gap-3 text-left">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#8C734B] font-bold">
                  {bankName}
                </span>
                <p className="font-mono text-base font-bold text-[#181816] mt-0.5">
                  {accountNumber}
                </p>
                <p className="text-xs text-[#6B665D]">a.n. {accountHolder}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyAccount('primary', accountNumber)}
                className="px-3.5 py-2 rounded-full bg-white border border-[#D8CEBE] hover:border-[#414A35] text-xs font-semibold text-[#181816] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedKey === 'primary' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#8C734B]" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>

            {secondaryAccountNumber && (
              <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#E8DFD1] flex items-center justify-between gap-3 text-left">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#8C734B] font-bold">
                    {secondaryBankName || 'Rekening 2'}
                  </span>
                  <p className="font-mono text-base font-bold text-[#181816] mt-0.5">
                    {secondaryAccountNumber}
                  </p>
                  <p className="text-xs text-[#6B665D]">a.n. {secondaryAccountHolder}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyAccount('secondary', secondaryAccountNumber)}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#D8CEBE] hover:border-[#414A35] text-xs font-semibold text-[#181816] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedKey === 'secondary' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#8C734B]" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 7. RSVP & UCAPAN DOA */}
        <section className="p-6 sm:p-7 rounded-[24px] bg-white border border-[#E8E1D5] space-y-5 shadow-2xs">
          <div className="text-center space-y-1">
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#8C734B] font-semibold">
              Konfirmasi &amp; Doa
            </span>
            <h3 className="font-serif text-2xl text-[#181816]">RSVP &amp; Buku Tamu</h3>
          </div>

          <form onSubmit={handleSubmitRsvp} className="space-y-3 text-left">
            <div>
              <label className="block text-[11px] font-semibold text-[#4F4B44] mb-1">
                Nama Tamu
              </label>
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F3] text-xs text-[#181816] focus:outline-none focus:border-[#414A35]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#4F4B44] mb-1">
                  Kehadiran
                </label>
                <select
                  value={rsvpAttendance}
                  onChange={(e) => setRsvpAttendance(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F3] text-xs text-[#181816] focus:outline-none focus:border-[#414A35]"
                >
                  <option value="Hadir">InsyaAllah Hadir</option>
                  <option value="Ragu">Masih Ragu</option>
                  <option value="Tidak Hadir">Berhalangan</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4F4B44] mb-1">
                  Jumlah Tamu
                </label>
                <select
                  value={rsvpCount}
                  onChange={(e) => setRsvpCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F3] text-xs text-[#181816] focus:outline-none focus:border-[#414A35]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Orang
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4F4B44] mb-1">
                Ucapan &amp; Doa Restu
              </label>
              <textarea
                rows={3}
                value={rsvpMessage}
                onChange={(e) => setRsvpMessage(e.target.value)}
                placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD7C8] bg-[#FAF8F3] text-xs text-[#181816] focus:outline-none focus:border-[#414A35]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-5 rounded-full bg-[#414A35] hover:bg-[#2C2E28] text-[#FAF8F3] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-[#C6A679]" />
              <span>Kirim Konfirmasi &amp; Doa</span>
            </button>

            {rsvpSubmitted && (
              <p className="text-center text-[11px] text-emerald-700 font-medium">
                Terima kasih! Konfirmasi dan doa restu Anda telah tercatat.
              </p>
            )}
          </form>

          {guestbook.length > 0 && (
            <div className="pt-3 border-t border-[#EFEAE0] space-y-2.5 max-h-64 overflow-y-auto">
              {guestbook.map((entry, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#FAF8F3] border border-[#EBE4D6] text-left space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif text-sm font-semibold text-[#181816]">
                      {entry.name}
                    </h4>
                    {entry.time && (
                      <span className="text-[10px] text-[#8C734B]">{entry.time}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#5A564E] leading-relaxed whitespace-pre-line">
                    {entry.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="text-center space-y-2 pt-2">
          <p className="font-serif text-lg text-[#181816]">
            {brideName} &amp; {groomName}
          </p>
          <p className="text-[11px] text-[#8C734B]">
            Undangan digital oleh <span className="font-serif font-semibold">sekarsiti.</span>
          </p>
        </footer>
      </main>
    </div>
  );
};
