import React from 'react';
import { Moon, Sun, MessageSquare, ShieldCheck, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onOpenSubmitModal: () => void;
  isMpkAdmin: boolean;
  onOpenAdminLogin: () => void;
  onLogoutAdmin: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isWebsiteOpen: boolean;
  hasActivePolls: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSubmitModal,
  isMpkAdmin,
  onOpenAdminLogin,
  onLogoutAdmin,
  isDarkMode,
  onToggleDarkMode,
  activeTab,
  setActiveTab,
  isWebsiteOpen,
  hasActivePolls,
}) => {
  const scrollTo = (id: string, tabName: string) => {
    setActiveTab(tabName);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4EEFB] dark:bg-[#1B0E33] text-[#1B0E33] dark:text-[#F7F4FA] border-b border-[#DED1EF] dark:border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Official AZONE Brand Logo + Online / Offline Status */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Beranda AZONE MPK SMAN 3 Surabaya"
            className="flex items-center shrink-0"
          >
            <img
              src="/assets/aistudio/Logo_ATONE_minimalis_20261217_134850_0000_737e4185.png"
              alt="Logo AZONE MPK SMAN 3 Surabaya"
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain dark:brightness-150 dark:contrast-110 transition-all"
            />
          </motion.a>

          <span
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5A4E7A] dark:text-[#D5C9DF]"
            title={isWebsiteOpen ? 'Website Online: Kotak saran sedang aktif' : 'Website Offline: Layanan ditutup sementara'}
          >
            <span aria-hidden="true" className="text-[#1B0E33]/25 dark:text-white/30">·</span>
            <span className={isWebsiteOpen ? 'text-[#BC2C5D] dark:text-[#E96559] font-semibold' : 'text-[#BC2C5D] dark:text-[#F282A6] font-semibold'}>
              {isWebsiteOpen ? 'Online' : 'Offline'}
            </span>
          </span>
        </div>

        {/* Zone 2: Minimalist Editorial Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5A4E7A] dark:text-[#D5C9DF]">
          <button
            type="button"
            onClick={() => scrollTo('katalog-aspirasi', 'aspirasi')}
            className={`relative hover:text-[#1B0E33] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
              activeTab === 'aspirasi' ? 'text-[#1B0E33] dark:text-white font-semibold' : ''
            }`}
          >
            <span>Daftar Saran</span>
            {activeTab === 'aspirasi' && (
              <motion.span
                layoutId="nav-active-underline"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#BC2C5D] dark:bg-[#E96559]"
              />
            )}
          </button>

          {(hasActivePolls || isMpkAdmin) && (
            <button
              type="button"
              onClick={() => scrollTo('suara-siswa-polling', 'polling')}
              className={`relative hover:text-[#1B0E33] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                activeTab === 'polling' ? 'text-[#1B0E33] dark:text-white font-semibold' : ''
              }`}
            >
              <span>
                Polling Siswa{' '}
                {hasActivePolls && (
                  <span className="text-[11px] font-mono text-[#BC2C5D] dark:text-[#E96559]">
                    (Aktif)
                  </span>
                )}
              </span>
              {activeTab === 'polling' && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#BC2C5D] dark:bg-[#E96559]"
                />
              )}
            </button>
          )}
        </nav>

        {/* Zone 3: Controls & Crisp Rectangular Editorial Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isMpkAdmin ? (
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#BC2C5D]/10 dark:bg-[#36113C] text-[#BC2C5D] dark:text-[#E96559] border border-[#BC2C5D]/35 dark:border-[#E96559]/40">
                Pengurus MPK
              </span>
              <motion.button
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={onLogoutAdmin}
                title="Keluar dari akses pengurus"
                className="px-2.5 py-1.5 text-xs font-medium rounded-sm border border-[#D4C3EA] dark:border-white/25 text-[#1B0E33] dark:text-[#F7F4FA] hover:bg-[#E8DCF7] dark:hover:bg-white/10 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
                <span className="hidden sm:inline">Keluar</span>
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ y: -2, scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onOpenAdminLogin}
              title="Akses Pengurus"
              aria-label="Akses Pengurus"
              className="p-2 rounded-sm border border-[#D4C3EA] dark:border-white/20 bg-white/75 dark:bg-white/5 text-[#BC2C5D] dark:text-[#E96559] hover:text-[#36113C] dark:hover:text-white hover:border-[#BC2C5D] dark:hover:border-white/45 transition-colors flex items-center justify-center cursor-pointer shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
            </motion.button>
          )}

          {/* Theme Toggle */}
          <motion.button
            whileHover={{ y: -2, scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle tema gelap atau terang"
            title={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            className="p-2 rounded-sm border border-[#D4C3EA] dark:border-white/20 bg-white/75 dark:bg-white/5 text-[#36113C] dark:text-[#D5C9DF] hover:text-[#BC2C5D] dark:hover:text-white hover:border-[#BC2C5D] dark:hover:border-white/45 transition-colors cursor-pointer overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDarkMode ? 'sun' : 'moon'}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                className="block"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-[#E96559]" /> : <Moon className="w-4 h-4 text-[#36113C]" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Hairline Rectangular Editorial CTA */}
          <motion.button
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onOpenSubmitModal}
            className={`px-4 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              isWebsiteOpen
                ? 'text-[#1B0E33] border border-[#36113C]/45 hover:bg-[#36113C] hover:text-white dark:text-white dark:border-white/55 dark:hover:bg-white dark:hover:text-[#1B0E33]'
                : 'text-[#8780A9] border border-[#D4C3EA] dark:border-white/20 bg-white/50 dark:bg-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{isWebsiteOpen ? 'Tulis Saran' : 'Offline'}</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
};
