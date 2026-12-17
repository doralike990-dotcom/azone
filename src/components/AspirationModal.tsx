import React, { useState, useEffect, useRef } from 'react';
import { X, Check, MessageSquare, AlertCircle, ShieldCheck, RefreshCw, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Aspiration } from '../types/azone';
import {
  AntiBuzzerMode,
  ANTI_BUZZER_CONFIG,
  MathChallenge,
  createMathChallenge,
  getAspirationCooldownRemaining,
  recordAspirationAttempt,
  validateAspirationAntiBuzzer,
} from '../utils/antiBuzzer';

interface AspirationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newAspiration: Aspiration) => Promise<void> | void;
  existingAspirations: Aspiration[];
  antiBuzzerMode: AntiBuzzerMode;
  isMpkAdmin?: boolean;
}

export const AspirationModal: React.FC<AspirationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  existingAspirations,
  antiBuzzerMode,
  isMpkAdmin = false,
}) => {
  const [title, setTitle] = useState('');
  const [saranContent, setSaranContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorClass, setAuthorClass] = useState('XI-MIPA 1');

  // Anti-Buzzer states
  const [honeypotValue, setHoneypotValue] = useState('');
  const [challenge, setChallenge] = useState<MathChallenge>(() => createMathChallenge());
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const openedAtRef = useRef<number>(Date.now());

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Reset anti-buzzer challenge & dwell-time timer when modal opens
  useEffect(() => {
    if (!isOpen) return;
    openedAtRef.current = Date.now();
    setHoneypotValue('');
    setChallenge(createMathChallenge());
    setChallengeAnswer('');
    setSubmitError(null);
    setCooldownSeconds(getAspirationCooldownRemaining(antiBuzzerMode, isMpkAdmin));
  }, [isOpen, antiBuzzerMode, isMpkAdmin]);

  // Live cooldown countdown while modal is open
  useEffect(() => {
    if (!isOpen || cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds(getAspirationCooldownRemaining(antiBuzzerMode, isMpkAdmin));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, cooldownSeconds, antiBuzzerMode, isMpkAdmin]);

  const handleRefreshChallenge = () => {
    setChallenge(createMathChallenge());
    setChallengeAnswer('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !saranContent.trim() || isSubmitting) return;

    // Anti-Buzzer multi-layer inspection
    const check = validateAspirationAntiBuzzer({
      title,
      description: saranContent,
      existingAspirations,
      mode: antiBuzzerMode,
      openedAtMs: openedAtRef.current,
      honeypotValue,
      challenge,
      challengeAnswer,
      isMpkAdmin,
    });

    if (!check.valid) {
      setSubmitError(check.reason || 'Pengiriman diblokir oleh proteksi Anti-Buzzer.');
      setCooldownSeconds(getAspirationCooldownRemaining(antiBuzzerMode, isMpkAdmin));
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const nowISO = new Date().toISOString();
    const id = 'asp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

    const newAspiration: Aspiration = {
      id,
      title: title.trim().slice(0, 200),
      category: 'Ide Kreatif Siswa',
      commission: 'Komisi D (Advokasi & Kebijakan)',
      location: 'SMA Negeri 3 Surabaya',
      urgency: 'sedang',
      description: saranContent.trim().slice(0, 4000),
      authorName: isAnonymous ? 'Anonim' : (authorName.trim().slice(0, 100) || 'Siswa SMAGA'),
      authorClass: isAnonymous ? 'Dirahasiakan' : (authorClass.trim().slice(0, 60) || 'SMAGA'),
      isAnonymous,
      isPublic: true,
      createdAt: nowISO,
      status: 'baru',
      upvotes: 1,
      comments: [],
      officialResponses: [],
      timeline: [
        {
          title: 'Saran Diterima di Kotak AZONE',
          date: 'Hari ini',
          description: 'Saran berhasil dicatat oleh sistem MPK SMA Negeri 3 Surabaya.',
          completed: true,
        },
      ],
    };

    try {
      await onSubmit(newAspiration);
      recordAspirationAttempt(newAspiration.title, newAspiration.description);
      setIsSubmitted(true);
    } catch {
      setSubmitError('Gagal mengirim saran ke server. Periksa koneksi internet Anda dan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setTitle('');
    setSaranContent('');
    setAuthorName('');
    setChallengeAnswer('');
    setSubmitError(null);
    setIsSubmitted(false);
    onClose();
  };

  const modeCfg = ANTI_BUZZER_CONFIG[antiBuzzerMode];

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
            className="relative w-full max-w-lg bg-white dark:bg-[#160B22] rounded-2xl shadow-2xl border border-[#E5DFEE] dark:border-[#36113C] max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF8FC] dark:bg-[#1D102B] border-b border-[#E5DFEE] dark:border-[#36113C]">
              <div>
                <h2 className="text-lg font-bold text-[#0A0614] dark:text-[#F7F4FA] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#BC2C5D] dark:text-[#E96559]" />
                  <span>Kotak Saran Siswa SMAGA</span>
                </h2>
                <p className="text-xs text-[#5A5378] dark:text-[#B9B2D1] mt-0.5">
                  Sampaikan masukan, kritik konstruktif, atau ide kreatifmu
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="p-1.5 rounded-lg text-[#8780A9] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] hover:bg-[#F3EFF7] dark:hover:bg-[#36113C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            {isSubmitted ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#E96559]/15 dark:bg-[#E96559]/20 text-[#BC2C5D] dark:text-[#E96559] flex items-center justify-center mb-4">
                  <Check className="w-8 h-8" />
                </div>

                <h3 className="text-xl font-bold text-[#0A0614] dark:text-[#F7F4FA]">
                  Saran Berhasil Dikirimkan!
                </h3>
                <p className="text-sm text-[#5A5378] dark:text-[#B9B2D1] mt-2 max-w-md mx-auto leading-relaxed">
                  Terima kasih atas kepedulian Anda. Saran ini telah lolos verifikasi Anti-Buzzer,
                  tercatat di sistem AZONE, dan akan dipelajari oleh pengurus MPK SMA Negeri 3 Surabaya.
                </p>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#BC2C5D] hover:bg-[#36113C] dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#f07b70] rounded-lg transition-colors cursor-pointer"
                  >
                    Tutup &amp; Lihat Kotak Saran
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Honeypot hidden bot trap */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="azone-honeypot-field">Jangan isi kolom ini</label>
                  <input
                    id="azone-honeypot-field"
                    type="text"
                    name="website_url_trap"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypotValue}
                    onChange={(e) => setHoneypotValue(e.target.value)}
                  />
                </div>

                {cooldownSeconds > 0 && (
                  <div className="p-3 rounded-lg bg-[#FAD29B]/25 dark:bg-[#36113C] border border-[#E96559]/50 flex items-center gap-2 text-xs text-[#36113C] dark:text-[#FAD29B]">
                    <Clock className="w-4 h-4 shrink-0 text-[#BC2C5D] dark:text-[#E96559]" />
                    <span>
                      Jeda Anti-Buzzer aktif: tunggu <strong>{cooldownSeconds} detik</strong> sebelum mengirim saran berikutnya.
                    </span>
                  </div>
                )}

                {submitError && (
                  <div className="p-3 rounded-lg bg-[#BC2C5D]/10 dark:bg-[#BC2C5D]/20 border border-[#BC2C5D]/40 flex items-start gap-2 text-xs text-[#BC2C5D] dark:text-[#F282A6]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Judul Saran */}
                <div>
                  <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
                    Pokok / Judul Saran <span className="text-[#BC2C5D] dark:text-[#E96559]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={modeCfg.minTitleChars}
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Usul penambahan colokan di kantin atau peremajaan bola voli"
                    className="w-full px-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                  />
                </div>

                {/* Isi Kotak Saran */}
                <div>
                  <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
                    Isi Kotak Saran (Jelaskan secara rinci) <span className="text-[#BC2C5D] dark:text-[#E96559]">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    minLength={modeCfg.minDescriptionChars}
                    maxLength={4000}
                    value={saranContent}
                    onChange={(e) => setSaranContent(e.target.value)}
                    placeholder="Tuliskan masukan, keluhan fasilitas, kritik, atau ide kreatifmu dengan santun tanpa spam atau tautan eksternal..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                  />
                </div>

                {/* Identitas Pengirim */}
                <div className="pt-2 border-t border-[#E5DFEE] dark:border-[#36113C]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF]">
                      Identitas Pengirim
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs text-[#5A5378] dark:text-[#B9B2D1]">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#BC2C5D] dark:accent-[#E96559]"
                      />
                      <span>Kirim sebagai Anonim (100% Rahasia)</span>
                    </label>
                  </div>

                  {!isAnonymous && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        maxLength={100}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="Nama Lengkap Siswa"
                        className="w-full px-3 py-1.5 text-xs bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                      />
                      <input
                        type="text"
                        maxLength={60}
                        value={authorClass}
                        onChange={(e) => setAuthorClass(e.target.value)}
                        placeholder="Kelas (cth: XI-MIPA 2)"
                        className="w-full px-3 py-1.5 text-xs bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                      />
                    </div>
                  )}
                </div>

                {/* Anti-Buzzer Human Verification Box */}
                <div className="p-3 rounded-xl bg-[#F4EEFB] dark:bg-[#1D102B] border border-[#DED1EF] dark:border-[#36113C] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#36113C] dark:text-[#FAD29B] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559]" />
                      <span>Verifikasi Anti-Buzzer</span>
                    </span>
                    <span className="text-[11px] font-medium text-[#5A4E7A] dark:text-[#C8C2DC]">
                      {modeCfg.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="antibuzzer-math-input"
                      className="text-xs font-medium text-[#1B0E33] dark:text-[#F7F4FA] whitespace-nowrap"
                    >
                      Berapa hasil <strong className="font-mono text-[#BC2C5D] dark:text-[#E96559]">{challenge.question}</strong> =
                    </label>
                    <input
                      id="antibuzzer-math-input"
                      type="number"
                      inputMode="numeric"
                      required
                      value={challengeAnswer}
                      onChange={(e) => setChallengeAnswer(e.target.value)}
                      placeholder="?"
                      className="w-20 px-2.5 py-1.5 text-xs font-mono font-bold text-center bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA]"
                    />
                    <button
                      type="button"
                      onClick={handleRefreshChallenge}
                      title="Ganti soal verifikasi"
                      aria-label="Ganti soal verifikasi Anti-Buzzer"
                      className="p-1.5 rounded-lg text-[#5A4E7A] dark:text-[#C8C2DC] hover:text-[#BC2C5D] dark:hover:text-[#E96559] hover:bg-white dark:hover:bg-[#2B174A] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-3 border-t border-[#E5DFEE] dark:border-[#36113C]">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-xs font-semibold text-[#5A5378] dark:text-[#B9B2D1] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || cooldownSeconds > 0}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#BC2C5D] hover:bg-[#36113C] dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#f07b70] rounded-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Mengirim Saran...' : 'Kirim Saran ke Kotak MPK'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
