import React, { useState } from 'react';
import { X, Lock, ShieldCheck, AlertCircle, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [adminInput, setAdminInput] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Rendered via AnimatePresence for smooth open/close transitions

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedAdmin = adminInput.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const isAuthorized =
      trimmedAdmin === 'sul709857@gmail.com' ||
      trimmedAdmin === 'sul709857' ||
      trimmedAdmin === 'admin' ||
      trimmedAdmin === 'adminmpk';

    if (isAuthorized && trimmedPassword === 'smaga2026') {
      onLoginSuccess();
      setErrorMsg(null);
      setAdminInput('');
      setPassword('');
      onClose();
    } else {
      setErrorMsg('ID pengurus atau kata sandi tidak valid.');
    }
  };

  const handleClose = () => {
    setErrorMsg(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0614]/80"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-sm bg-white dark:bg-[#160B22] rounded-2xl shadow-2xl border border-[#E5DFEE] dark:border-[#36113C] overflow-hidden"
          >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FAF8FC] dark:bg-[#1D102B] border-b border-[#E5DFEE] dark:border-[#36113C]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#36113C] dark:bg-[#E96559] text-[#E96559] dark:text-[#0A0614] flex items-center justify-center font-bold shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A0614] dark:text-[#F7F4FA]">
                Akses Pengurus MPK
              </h3>
              <p className="text-xs text-[#5A5378] dark:text-[#B9B2D1]">
                Verifikasi internal pengurus terotorisasi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup jendela verifikasi"
            className="p-1 rounded-lg text-[#8780A9] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] hover:bg-[#F3EFF7] dark:hover:bg-[#36113C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-[#BC2C5D]/10 dark:bg-[#BC2C5D]/20 border border-[#BC2C5D]/40 flex items-center gap-2 text-xs text-[#BC2C5D] dark:text-[#F282A6]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Field 1: ID Pengurus */}
          <div>
            <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1.5">
              ID Pengurus
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={adminInput}
              onChange={(e) => setAdminInput(e.target.value)}
              placeholder="Masukkan ID pengurus"
              className="w-full px-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
            />
          </div>

          {/* Field 2: Kata Sandi */}
          <div>
            <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
              />
              <Lock className="w-4 h-4 text-[#8780A9] absolute left-3 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-semibold text-[#5A5378] dark:text-[#B9B2D1] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#BC2C5D] hover:bg-[#36113C] dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#f07b70] rounded-lg transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Masuk ke Panel Pengurus</span>
            </button>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
