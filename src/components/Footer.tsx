import React, { useState } from 'react';
import { MapPin, Shield, MessageCircle, Mail, Link as LinkIcon, Check, Copy, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface FooterProps {
  hasActivePolls?: boolean;
  isMpkAdmin?: boolean;
}

const SHARED_AZONE_URL = 'https://ais-pre-d5usi53hpnqle5wmjwsldi-996445147081.asia-southeast1.run.app';

export const Footer: React.FC<FooterProps> = ({
  hasActivePolls = false,
  isMpkAdmin = false,
}) => {
  const [copied, setCopied] = useState(false);

  const getAzoneUrl = () => {
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      // Dev URL (ais-dev-*) cannot be accessed by students; always expose the shareable URL (ais-pre-*)
      if (origin.includes('ais-dev-')) {
        return origin.replace('ais-dev-', 'ais-pre-');
      }
      return origin + (window.location.pathname === '/' ? '' : window.location.pathname);
    }
    return SHARED_AZONE_URL;
  };

  const azoneUrl = getAzoneUrl();

  const handleCopyAzoneLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(azoneUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = azoneUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#EAE0F6] dark:bg-[#0A0614] text-[#4B3D6B] dark:text-[#B9B2D1] py-12 border-t border-[#D6C5EC] dark:border-white/10 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        {/* Official MPK SMAGA Logo & Brand Identity (Centered) */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: -3 }}
          className="w-20 h-20 flex items-center justify-center shrink-0 mb-3 cursor-default"
        >
          <img
            src="/assets/aistudio/logo_mpk_transparent.png"
            alt="Logo Resmi MPK SMA Negeri 3 Surabaya"
            decoding="async"
            className="w-full h-full object-contain animate-magma-float"
          />
        </motion.div>
        <div className="flex items-center justify-center mb-3.5">
          <img
            src="/assets/aistudio/Logo_ATONE_minimalis_20261217_134850_0000_737e4185.png"
            alt="Logo AZONE MPK SMAN 3 Surabaya"
            decoding="async"
            className="h-9 sm:h-10 w-auto object-contain dark:brightness-150 dark:contrast-110"
          />
        </div>

        <p className="text-xs text-[#4B3D6B] dark:text-[#B9B2D1] leading-relaxed max-w-lg mx-auto mb-4">
          Zona Aspirasi Siswa resmi yang dikelola secara independen oleh Majelis Perwakilan
          Kelas (MPK) SMA Negeri 3 Surabaya. Wadah demokratis, aman, dan transparan untuk
          menampung serta memperjuangkan masukan dan ide seluruh siswa.
        </p>

        <div className="flex items-center justify-center gap-2 text-xs text-[#4B3D6B] dark:text-[#B9B2D1] mb-6">
          <Shield className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
          <span>Menjamin kebebasan berpendapat siswa yang bertanggung jawab</span>
        </div>

        {/* Alamat Sekolah SMAGA (Centered) */}
        <div className="flex items-center justify-center gap-2 text-xs text-[#36113C] dark:text-[#D5C9DF] max-w-xl mx-auto mb-6">
          <MapPin className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559] shrink-0" />
          <span>
            SMA Negeri 3 Surabaya, Jl. Memet Sastrowiryo No. 54, Komp. Kenjeran, Kec. Bulak, Surabaya, Jawa Timur 60121
          </span>
        </div>

        {/* Hubungi Pengurus MPK: Logo Gmail & WA, with Logo Instagram underneath (Centered) */}
        <div className="flex flex-col items-center justify-center mb-6">
          <span className="text-xs font-semibold text-[#1B0E33] dark:text-[#F7F4FA] block mb-2.5">
            Hubungi Pengurus MPK SMAGA:
          </span>

          {/* Baris Atas: Logo Gmail & Logo WA */}
          <div className="flex items-center justify-center gap-3">
            {/* Logo Gmail: opens Gmail compose directly to mpksman3sby@gmail.com */}
            <motion.a
              whileHover={{ y: -5, scale: 1.12 }}
              whileTap={{ scale: 0.92 }}
              href="https://mail.google.com/mail/?view=cm&fs=1&to=mpksman3sby@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Kirim Email ke MPK SMAGA (mpksman3sby@gmail.com)"
              aria-label="Gmail MPK SMAGA"
              className="w-10 h-10 rounded-xl bg-white dark:bg-[#160B22] hover:bg-[#36113C] border border-[#D6C5EC] dark:border-[#36113C] hover:border-[#E96559] flex items-center justify-center text-[#BC2C5D] dark:text-[#E96559] hover:text-white dark:hover:text-[#F7F4FA] transition-colors shadow-2xs group cursor-pointer"
            >
              <Mail className="w-5 h-5" />
            </motion.a>

            {/* Logo WhatsApp */}
            <motion.a
              whileHover={{ y: -5, scale: 1.12 }}
              whileTap={{ scale: 0.92 }}
              href="https://whatsapp.com/channel/0029Vb6LSNv1XquTaRmX7O3O"
              target="_blank"
              rel="noopener noreferrer"
              title="Saluran WhatsApp Resmi MPK SMAGA"
              aria-label="WhatsApp Saluran MPK SMAGA"
              className="w-10 h-10 rounded-xl bg-white dark:bg-[#160B22] hover:bg-[#36113C] border border-[#D6C5EC] dark:border-[#36113C] hover:border-[#E96559] flex items-center justify-center text-[#BC2C5D] dark:text-[#E96559] hover:text-white dark:hover:text-[#F7F4FA] transition-colors shadow-2xs group cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
            </motion.a>
          </div>

          {/* Baris Bawah: Logo Instagram */}
          <div className="mt-2.5 flex justify-center">
            <motion.a
              whileHover={{ y: -5, scale: 1.12 }}
              whileTap={{ scale: 0.92 }}
              href="https://www.instagram.com/mpksman3sby?bqrl=dDEwanoxOTZ4aWk3"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram Resmi @mpksman3sby"
              aria-label="Instagram MPK SMAGA"
              className="w-10 h-10 rounded-xl bg-white dark:bg-[#160B22] hover:bg-[#36113C] border border-[#D6C5EC] dark:border-[#36113C] hover:border-[#BC2C5D] flex items-center justify-center text-[#BC2C5D] hover:text-[#F282A6] transition-colors shadow-2xs group cursor-pointer"
            >
              <svg
                className="w-5 h-5 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </motion.a>
          </div>
        </div>

        {/* Tautan Navigasi (Centered) */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#4B3D6B] dark:text-[#B9B2D1] mb-6 pt-4 border-t border-[#D6C5EC] dark:border-[#36113C] w-full">
          <a
            href="#katalog-aspirasi"
            onClick={(e) => scrollToSection(e, 'katalog-aspirasi')}
            className="hover:text-[#BC2C5D] dark:hover:text-[#E96559] transition-colors"
          >
            Daftar Saran Siswa
          </a>
          {(hasActivePolls || isMpkAdmin) && (
            <>
              <span>·</span>
              <a
                href="#suara-siswa-polling"
                onClick={(e) => scrollToSection(e, 'suara-siswa-polling')}
                className="hover:text-[#BC2C5D] dark:hover:text-[#E96559] transition-colors"
              >
                Polling Suara Siswa
              </a>
            </>
          )}
        </div>

        {/* Dedicated LINK AZONE Box */}
        <div className="mb-6 p-3 rounded-xl bg-white/85 dark:bg-[#160B22] border border-[#D6C5EC] dark:border-[#36113C] max-w-lg w-full flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-left min-w-0 flex-1">
            <LinkIcon className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559] shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] uppercase tracking-wider text-[#6D5F8D] dark:text-[#8780A9] font-semibold">
                Link AZONE Portal Resmi:
              </span>
              <a
                href={azoneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#BC2C5D] dark:text-[#E96559] hover:underline truncate block"
                title={azoneUrl}
              >
                {azoneUrl}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={azoneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-sm bg-[#36113C] hover:bg-[#4B2154] text-[#F7F4FA] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              title="Buka Link AZONE di tab baru"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka</span>
            </a>
            <button
              type="button"
              onClick={handleCopyAzoneLink}
              className="px-2.5 py-1.5 rounded-sm bg-[#E96559] hover:bg-[#f07b70] text-[#0A0614] font-semibold transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Credits (Centered) */}
        <div className="text-xs text-[#6D5F8D] dark:text-[#8780A9] space-y-1">
          <div>
            © 2026 Majelis Perwakilan Kelas (MPK) SMA Negeri 3 Surabaya. Hak Cipta Dilindungi.
          </div>
          <div className="text-[11px] opacity-80">
            AZONE SMAGA · Kenjeran, Surabaya
          </div>
        </div>
      </div>
    </footer>
  );
};
