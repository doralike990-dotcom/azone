import React, { useEffect, useState } from 'react';
import { MessageSquareText, Clock, Sparkles, Lock, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroSectionProps {
  onOpenSubmitModal: () => void;
  totalAspirations: number;
  isWebsiteOpen: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenSubmitModal,
  totalAspirations,
  isWebsiteOpen,
}) => {
  const [displayCount, setDisplayCount] = useState(totalAspirations);

  useEffect(() => {
    const start = displayCount;
    const end = totalAspirations;
    if (start === end) return;

    const duration = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayCount(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [totalAspirations]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#EFE6FA] via-[#F6D7E5] to-[#FDE4D8] dark:from-[#1B0E33] dark:via-[#36113C] dark:to-[#8F2353] text-[#1B0E33] dark:text-[#F7F4FA] border-b border-[#DED1EF] dark:border-white/10 transition-colors duration-300">
      {/* Sunset Coral-Gold Horizon Atmospheric Glow (zero-blur radial gradient) */}
      <div
        className="animate-magma-aura-a absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(233, 101, 89, 0.36) 0%, rgba(188, 44, 93, 0.16) 34%, transparent 66%)',
        }}
      />

      {/* Lightweight Animated Twilight/Dawn Mountain & Sunset Lake SVG Scenery */}
      <div className="absolute inset-x-0 bottom-0 h-full pointer-events-none overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 760"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full opacity-95"
        >
          <defs>
            <linearGradient id="magmaPeakLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--hero-peak-top)" stopOpacity="0.94" />
              <stop offset="48%" stopColor="var(--hero-peak-mid)" stopOpacity="0.86" />
              <stop offset="100%" stopColor="var(--hero-peak-base)" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="magmaRidgeBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--hero-ridge-back-top)" stopOpacity="0.52" />
              <stop offset="100%" stopColor="var(--hero-ridge-back-bot)" stopOpacity="0.86" />
            </linearGradient>
            <linearGradient id="magmaRidgeMid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--hero-ridge-mid-top)" stopOpacity="0.88" />
              <stop offset="100%" stopColor="var(--hero-ridge-mid-bot)" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="magmaLake" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--hero-lake-start)" stopOpacity="0.92" />
              <stop offset="52%" stopColor="var(--hero-lake-mid)" stopOpacity="0.72" />
              <stop offset="85%" stopColor="var(--hero-lake-end)" stopOpacity="0.78" />
              <stop offset="100%" stopColor="var(--hero-lake-start)" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* Twinkling Sky Stars / Sunset Dust Particles */}
          <g fill="var(--hero-star)">
            <circle cx="160" cy="115" r="2.5" className="animate-magma-twinkle" />
            <circle cx="290" cy="82" r="2" className="animate-magma-twinkle" style={{ animationDelay: '0.8s' }} />
            <circle cx="465" cy="135" r="2.2" className="animate-magma-twinkle" style={{ animationDelay: '1.4s' }} />
            <circle cx="620" cy="95" r="2" className="animate-magma-twinkle" style={{ animationDelay: '0.4s' }} />
            <circle cx="1175" cy="105" r="2.5" className="animate-magma-twinkle" style={{ animationDelay: '1.1s' }} />
            <circle cx="1310" cy="148" r="2" className="animate-magma-twinkle" style={{ animationDelay: '1.9s' }} />
          </g>

          {/* Primary Animated Drifting Clouds */}
          <g className="animate-magma-cloud" opacity="0.34">
            <ellipse cx="1010" cy="182" rx="148" ry="34" fill="var(--hero-cloud)" />
            <ellipse cx="1105" cy="198" rx="115" ry="26" fill="var(--hero-peak-top)" />
            <ellipse cx="1245" cy="312" rx="95" ry="22" fill="var(--hero-cloud)" />
          </g>

          {/* Counter-Drifting Mid Clouds */}
          <g className="animate-magma-cloud-reverse" opacity="0.26">
            <ellipse cx="320" cy="215" rx="135" ry="26" fill="var(--hero-cloud)" />
            <ellipse cx="780" cy="242" rx="165" ry="28" fill="var(--hero-cloud)" />
          </g>

          {/* Soaring Birds Silhouette */}
          <g className="animate-magma-birds" fill="none" stroke="var(--hero-bird)" strokeWidth="2.4" strokeLinecap="round" opacity="0.85">
            <path d="M585 215 q7 -8 14 0 q7 -8 14 0" />
            <path d="M645 198 q8 -10 16 0 q8 -10 16 0" />
            <path d="M708 220 q7 -8 14 0 q7 -8 14 0" />
            <path d="M768 192 q9 -11 18 0 q9 -11 18 0" />
            <path d="M840 212 q7 -8 14 0 q7 -8 14 0" />
            <path d="M905 186 q8 -9 16 0 q8 -9 16 0" />
          </g>

          {/* Distant Mountain Range */}
          <path
            d="M0 540 L210 410 L420 495 L630 340 L835 450 L1035 160 L1255 345 L1440 275 L1440 620 L0 620 Z"
            fill="url(#magmaRidgeBack)"
          />

          {/* Sunlit Coral-Gold Hero Peak */}
          <path
            d="M735 510 L965 210 L1035 160 L1145 275 L1315 395 L1440 445 L1440 605 L690 605 Z"
            fill="url(#magmaPeakLight)"
          />
          <path
            d="M1035 160 L985 290 L1065 365 L1005 495 L735 510 L910 300 Z"
            fill="var(--hero-peak-shade)"
            opacity="0.45"
          />

          {/* Foreground Ridges */}
          <path
            d="M0 555 L195 460 L385 520 L565 420 L795 545 L1015 470 L1215 530 L1440 465 L1440 640 L0 640 Z"
            fill="url(#magmaRidgeMid)"
          />

          {/* Twilight Lake Surface & Animated Water Shimmer */}
          <rect x="0" y="618" width="1440" height="142" fill="url(#magmaLake)" />
          <g className="animate-magma-ripple" stroke="var(--hero-peak-top)" strokeWidth="2" opacity="0.45">
            <line x1="210" y1="646" x2="410" y2="646" />
            <line x1="650" y1="654" x2="940" y2="654" />
            <line x1="1040" y1="642" x2="1280" y2="642" />
            <line x1="480" y1="670" x2="720" y2="670" />
          </g>
          <path d="M0 644 Q360 636 720 646 T1440 640 L1440 760 L0 760 Z" fill="var(--hero-lake-shadow)" opacity="0.58" />

          {/* Smooth Base Transition into Unified Middle Section */}
          <path
            d="M0 760 L0 695 Q180 715 380 700 Q680 680 960 708 Q1220 728 1440 705 L1440 760 Z"
            fill="var(--hero-base)"
          />
        </svg>
      </div>

      {/* Main Centered Hero Content Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:pt-12">
        {/* Offline Website Alert Banner */}
        {!isWebsiteOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8 p-4 rounded-sm bg-[#BC2C5D]/15 dark:bg-[#BC2C5D]/25 border border-[#BC2C5D]/40 dark:border-[#E96559]/50 text-[#36113C] dark:text-[#F7F4FA] text-xs sm:text-sm flex items-center justify-center gap-3 text-center max-w-2xl mx-auto"
          >
            <Lock className="w-5 h-5 text-[#BC2C5D] dark:text-[#FAD29B] shrink-0" />
            <div>
              <strong>Status Website: Offline (Ditutup Sementara).</strong> Pengiriman saran baru sedang dinonaktifkan oleh pengurus MPK untuk rekapitulasi data. Anda tetap dapat membaca daftar saran yang telah masuk.
            </div>
          </motion.div>
        )}

        {/* Centered Top Block: Transparent MPK Logo -> Centered Editorial Copy & CTA */}
        <div className="text-center flex flex-col items-center justify-center max-w-3xl mx-auto">
          {/* Official MPK SMAGA Transparent Logo with Pulse Ring & Noticeable Float */}
          <motion.div
            initial={{ opacity: 0, scale: 0.72, y: 20, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            whileHover={{ scale: 1.1, rotate: -3 }}
            className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-4 cursor-default"
          >
            <span
              aria-hidden="true"
              className="animate-magma-ring absolute inset-1 rounded-full border border-[#BC2C5D]/35 dark:border-[#FAD29B]/35 pointer-events-none"
            />
            <img
              src="/assets/aistudio/logo_mpk_transparent.png"
              alt="Logo Resmi MPK SMA Negeri 3 Surabaya"
              decoding="async"
              className="relative w-full h-full object-contain animate-magma-float"
            />
          </motion.div>

          {/* Clean Unboxed Institutional Kicker Centered Below Logo */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium tracking-wider text-[#5A2D6E] dark:text-[#FAD29B] mb-3"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#BC2C5D] dark:text-[#E96559]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>MAJELIS PERWAKILAN KELAS (MPK)</span>
            </span>
            <span aria-hidden="true" className="text-[#1B0E33]/30 dark:text-white/35">·</span>
            <span>SMA NEGERI 3 SURABAYA</span>
            <span aria-hidden="true" className="text-[#1B0E33]/30 dark:text-white/35">·</span>
            <span className="text-[#36113C] dark:text-[#E5DFEE]">
              Status:{' '}
              <strong className={isWebsiteOpen ? 'text-[#BC2C5D] dark:text-[#FAD29B]' : 'text-[#BC2C5D] dark:text-[#F282A6]'}>
                {isWebsiteOpen ? 'ONLINE' : 'OFFLINE'}
              </strong>
            </span>
          </motion.div>

          {/* Monumental Editorial Display Headline Centered Below Logo */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1B0E33] dark:text-white leading-[1.02] [text-wrap:balance]">
              AZONE SMAGA
              <span className="block text-xl sm:text-2xl lg:text-3xl font-bold text-[#BC2C5D] dark:text-[#FAD29B] tracking-wide mt-2">
                Zona Aspirasi Siswa &amp; Kotak Saran Online
              </span>
            </h1>
          </motion.div>

          {/* Editorial Copy Centered Below Headline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 text-sm sm:text-base text-[#3E3159] dark:text-[#E5DFEE]/90 leading-relaxed max-w-2xl mx-auto [text-wrap:balance]"
          >
            Wadah resmi terbuka yang dikelola oleh MPK SMA Negeri 3 Surabaya untuk menampung
            masukan, keluhan fasilitas, serta ide kreatif dari seluruh siswa demi kemajuan sekolah.
          </motion.p>

          {/* Sharp Rectangular Editorial CTA Pair Centered (with Shimmer Sweep) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              whileHover={{ y: -3, scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onOpenSubmitModal}
              className={`relative overflow-hidden px-6 py-3 text-xs sm:text-sm font-bold rounded-sm transition-colors flex items-center gap-3 shadow-lg cursor-pointer ${
                isWebsiteOpen
                  ? 'bg-[#36113C] text-white hover:bg-[#BC2C5D] dark:bg-white dark:text-[#1B0E33] dark:hover:bg-[#FAD29B]'
                  : 'bg-white/60 dark:bg-white/15 text-[#5A4E7A] dark:text-[#D5C9DF] border border-[#36113C]/20 dark:border-white/25'
              }`}
            >
              {isWebsiteOpen && (
                <span
                  aria-hidden="true"
                  className="animate-magma-shimmer absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 dark:via-[#E96559]/30 to-transparent pointer-events-none"
                />
              )}
              <span className="relative z-10">{isWebsiteOpen ? 'Tulis Saran Siswa' : 'Kotak Saran Offline'}</span>
              <Play className="relative z-10 w-3 h-3 fill-current" />
            </motion.button>

            <motion.a
              whileHover={{ y: -3, scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              href="#katalog-aspirasi"
              className="px-5 py-3 text-xs sm:text-sm font-semibold text-[#1B0E33] dark:text-white border border-[#36113C]/35 dark:border-white/40 hover:bg-[#36113C]/10 dark:hover:bg-white/10 rounded-sm transition-colors cursor-pointer"
            >
              Lihat Kotak Saran ({displayCount})
            </motion.a>
          </motion.div>
        </div>

        {/* Centered Editorial Photo Asset Underneath with Hover Lift */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.58, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -4 }}
          className="mt-10 max-w-3xl mx-auto"
        >
          <div className="relative rounded-lg overflow-hidden border border-[#36113C]/20 dark:border-white/20 shadow-2xl bg-[#160B22]">
            <img
              src="/assets/aistudio/IMG-20261119-WA0033_fdd0d915.jpg"
              alt="Pengurus MPK SMA Negeri 3 Surabaya"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-[420px] sm:h-[500px] md:h-[580px] object-cover object-[50%_52%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0614]/90 via-[#36113C]/20 via-30% to-transparent flex flex-col justify-end p-5 text-white text-center sm:text-left pointer-events-none">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-medium text-[#E96559] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Advokasi Siswa Independen</span>
              </div>
              <p className="text-sm font-semibold leading-snug text-[#F7F4FA]">
                &ldquo;Dari siswa, oleh perwakilan kelas, untuk kebanggaan SMA Negeri 3 Surabaya.&rdquo;
              </p>
              <div className="mt-2 text-xs text-[#C8C2DC] flex items-center justify-center sm:justify-start gap-2">
                <span>Jl. Memet Sastrowiryo No. 54, Komp. Kenjeran, Kec. Bulak, Surabaya</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3-Column Editorial KPI Strip Integrated on Unified Base */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#36113C]/15 dark:border-white/15 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.24 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="p-4 rounded-sm bg-white/85 dark:bg-[#140926]/85 border border-[#D4C3EA] dark:border-white/15 text-center transition-colors hover:border-[#BC2C5D]/50 dark:hover:border-[#E96559]/60 shadow-xs"
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#5A4E7A] dark:text-[#D5C9DF]">
              <MessageSquareText className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>Saran Masuk</span>
            </div>
            <div className="mt-1.5 text-2xl lg:text-3xl font-bold font-mono tabular-nums text-[#1B0E33] dark:text-white">
              {displayCount}
            </div>
            <div className="mt-0.5 text-xs text-[#6D5F8D] dark:text-[#B9B2D1]">Tercatat di sistem AZONE</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.32 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="p-4 rounded-sm bg-white/85 dark:bg-[#140926]/85 border border-[#D4C3EA] dark:border-white/15 text-center transition-colors hover:border-[#BC2C5D]/50 dark:hover:border-[#E96559]/60 shadow-xs"
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#5A4E7A] dark:text-[#D5C9DF]">
              <Clock className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>Waktu Buka Layanan</span>
            </div>
            <div className="mt-1.5 text-xl lg:text-2xl font-bold font-mono tabular-nums text-[#1B0E33] dark:text-white">
              07.00 – 19.00
            </div>
            <div className="mt-0.5 text-xs text-[#6D5F8D] dark:text-[#B9B2D1]">Pukul 07.00 s.d. 19.00 WIB</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="p-4 rounded-sm bg-white/85 dark:bg-[#140926]/85 border border-[#D4C3EA] dark:border-white/15 text-center transition-colors hover:border-[#BC2C5D]/50 dark:hover:border-[#E96559]/60 shadow-xs"
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#5A4E7A] dark:text-[#D5C9DF]">
              <span>Status Layanan</span>
            </div>
            <div
              className={`mt-1.5 text-xl lg:text-2xl font-bold ${
                isWebsiteOpen ? 'text-[#BC2C5D] dark:text-[#FAD29B]' : 'text-[#BC2C5D] dark:text-[#F282A6]'
              }`}
            >
              {isWebsiteOpen ? 'ONLINE' : 'OFFLINE'}
            </div>
            <div className="mt-0.5 text-xs text-[#6D5F8D] dark:text-[#B9B2D1]">
              {isWebsiteOpen ? 'Kotak saran dibuka' : 'Kotak saran ditutup'}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
