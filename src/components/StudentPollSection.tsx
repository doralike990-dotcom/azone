import React, { useState } from 'react';
import { Vote, Check, Clock, Sparkles, Trash2, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Poll } from '../types/azone';
import { AntiBuzzerMode, MathChallenge, createMathChallenge } from '../utils/antiBuzzer';

interface StudentPollSectionProps {
  polls: Poll[];
  onVote: (pollId: string, optionId: string) => void;
  isMpkAdmin: boolean;
  antiBuzzerMode: AntiBuzzerMode;
  onOpenCreatePoll: () => void;
  onDeletePoll: (pollId: string) => void;
}

export const StudentPollSection: React.FC<StudentPollSectionProps> = ({
  polls,
  onVote,
  isMpkAdmin,
  antiBuzzerMode,
  onOpenCreatePoll,
  onDeletePoll,
}) => {
  const [deletingPollId, setDeletingPollId] = useState<string | null>(null);
  const [pollChallenge, setPollChallenge] = useState<MathChallenge>(() => createMathChallenge());
  const [pollAnswer, setPollAnswer] = useState('');
  const [pollError, setPollError] = useState<string | null>(null);
  const [isPollHumanVerified, setIsPollHumanVerified] = useState(false);

  // If there are no polls and user is not admin, do NOT render the polling section at all!
  // "fitur poling hanya ada ketika admin mengadakan poling"
  if (polls.length === 0 && !isMpkAdmin) {
    return null;
  }

  const confirmDelete = (pollId: string) => {
    onDeletePoll(pollId);
    setDeletingPollId(null);
  };

  const needsStrictPollCheck = antiBuzzerMode === 'ketat' && !isMpkAdmin && !isPollHumanVerified;

  const handleVerifyPollHuman = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(pollAnswer.trim());
    if (!pollAnswer.trim() || !Number.isFinite(parsed) || parsed !== pollChallenge.answer) {
      setPollError('Jawaban verifikasi salah, coba hitung kembali.');
      return;
    }
    setPollError(null);
    setIsPollHumanVerified(true);
  };

  const handleOptionClick = (pollId: string, optionId: string) => {
    if (needsStrictPollCheck) {
      setPollError('Selesaikan verifikasi Anti-Buzzer terlebih dahulu sebelum memilih.');
      return;
    }
    onVote(pollId, optionId);
  };

  return (
    <section
      id="suara-siswa-polling"
      className="py-12 bg-[#EDE4F7]/75 dark:bg-[#160B29]/80 border-y border-[#DED1EF] dark:border-white/10 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-semibold text-[#BC2C5D] dark:text-[#E96559] tracking-widest uppercase mb-1">
              SURVEI &amp; JAJAK PENDAPAT MPK
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
              Suara Siswa: Polling SMA Negeri 3 Surabaya
            </h2>
            <p className="text-sm text-[#4B3D6B] dark:text-[#D5C9DF] mt-1.5 max-w-2xl leading-relaxed">
              MPK membuka jajak pendapat resmi untuk topik penting di lingkungan sekolah.
              Pilihan dari seluruh siswa menjadi acuan utama advokasi kami.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Pengurus MPK Only: Create Poll Button */}
            {isMpkAdmin && (
              <motion.button
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onOpenCreatePoll}
                className="px-4 py-2 text-xs font-bold text-white bg-[#36113C] hover:bg-[#BC2C5D] dark:text-[#1B0E33] dark:bg-white dark:hover:bg-[#FAD29B] rounded-sm transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Vote className="w-4 h-4" />
                <span>Buat Poling Baru</span>
              </motion.button>
            )}

            <div className="text-xs text-[#5A4E7A] dark:text-[#C8C2DC] hidden sm:flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>Hasil voting tercatat transparan</span>
            </div>
          </div>
        </div>

        {/* Strict Anti-Buzzer Poll Gate when Mode Ketat is enabled */}
        {polls.length > 0 && needsStrictPollCheck && (
          <form
            onSubmit={handleVerifyPollHuman}
            className="mb-6 p-3.5 rounded-xl bg-white/95 dark:bg-[#1E1035]/90 border border-[#BC2C5D]/40 dark:border-[#E96559]/50 flex flex-wrap items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-2 text-xs text-[#1B0E33] dark:text-[#F7F4FA]">
              <ShieldCheck className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559] shrink-0" />
              <span>
                <strong>Mode Anti-Buzzer Ketat:</strong> Jawab <strong className="font-mono text-[#BC2C5D] dark:text-[#E96559]">{pollChallenge.question}</strong> sebelum memilih.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                inputMode="numeric"
                required
                value={pollAnswer}
                onChange={(e) => setPollAnswer(e.target.value)}
                placeholder="?"
                className="w-16 px-2.5 py-1 text-xs font-mono font-bold text-center bg-[#FAF7FD] dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#BC2C5D] text-[#1B0E33] dark:text-[#F7F4FA]"
              />
              <button
                type="submit"
                className="px-3 py-1 text-xs font-semibold rounded-sm bg-[#36113C] hover:bg-[#BC2C5D] text-white dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#FAD29B] transition-colors cursor-pointer"
              >
                Verifikasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPollChallenge(createMathChallenge());
                  setPollAnswer('');
                  setPollError(null);
                }}
                className="text-xs text-[#5A4E7A] dark:text-[#C8C2DC] hover:text-[#BC2C5D] cursor-pointer"
              >
                Ganti
              </button>
            </div>
            {pollError && (
              <p className="w-full text-xs text-[#BC2C5D] dark:text-[#F282A6] font-medium">
                {pollError}
              </p>
            )}
          </form>
        )}

        {/* If no polls yet (only pengurus sees this empty state) */}
        {polls.length === 0 && isMpkAdmin ? (
          <div className="p-8 text-center rounded-xl bg-white/95 dark:bg-[#1E1035]/90 border border-[#DED1EF] dark:border-white/12 max-w-xl mx-auto">
            <Vote className="w-8 h-8 mx-auto text-[#BC2C5D] dark:text-[#E96559] mb-2 animate-magma-float" />
            <p className="text-sm font-semibold text-[#1B0E33] dark:text-[#F7F4FA]">
              Belum ada poling yang diadakan.
            </p>
            <p className="text-xs text-[#5A4E7A] dark:text-[#D5C9DF] mt-1.5 mb-4 leading-relaxed">
              Sebagai Pengurus MPK, Anda dapat mengadakan jajak pendapat resmi kapan saja. Bagian poling akan otomatis tampil untuk siswa setelah diterbitkan.
            </p>
            <button
              type="button"
              onClick={onOpenCreatePoll}
              className="px-4 py-2 text-xs font-bold bg-[#36113C] text-white hover:bg-[#BC2C5D] dark:bg-white dark:text-[#1B0E33] dark:hover:bg-[#FAD29B] rounded-sm transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
            >
              <Vote className="w-4 h-4" />
              <span>Buat Poling Pertama Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {polls.map((poll, idx) => {
              const hasVoted = Boolean(poll.votedOptionId);

              return (
                <motion.div
                  key={poll.id}
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.34, delay: Math.min(idx * 0.08, 0.28), ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white/95 dark:bg-[#1E1035]/90 rounded-xl border border-[#DED1EF] dark:border-white/12 p-6 flex flex-col justify-between shadow-xs relative"
                >
                  <div>
                    {/* Category & Commission kicker */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A4E7A] dark:text-[#C8C2DC] mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#BC2C5D] dark:text-[#E96559]">
                          {poll.commission}
                        </span>
                        <span>·</span>
                        <span>{poll.category}</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[#8780A9]" />
                        <span>Berakhir: {poll.endDate}</span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
                      {poll.title}
                    </h3>

                    <p className="mt-2 text-xs sm:text-sm text-[#3E3159] dark:text-[#E5DFEE] leading-relaxed">
                      {poll.description}
                    </p>

                    {/* Options List */}
                    <div className="mt-5 space-y-3">
                      {poll.options.map((option) => {
                        const percentage =
                          poll.totalVotes > 0
                            ? Math.round((option.votes / poll.totalVotes) * 100)
                            : 0;
                        const isSelected = poll.votedOptionId === option.id;

                        return (
                          <motion.div
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.98 }}
                            key={option.id}
                            onClick={() => handleOptionClick(poll.id, option.id)}
                            className={`relative overflow-hidden p-3 rounded-lg border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#BC2C5D] dark:border-[#E96559] bg-[#BC2C5D]/8 dark:bg-[#36113C]/70 shadow-xs'
                                : 'border-[#DED1EF] dark:border-white/12 bg-[#FAF7FD] dark:bg-[#140926] hover:border-[#8780A9]'
                            }`}
                          >
                            {/* Progress bar background fill (GPU compositor transform scaleX) */}
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: percentage / 100 }}
                              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute inset-0 origin-left bg-[#E96559]/22 dark:bg-[#E96559]/25 pointer-events-none"
                            />

                            <div className="relative flex items-center justify-between gap-3 text-xs sm:text-sm">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'border-[#BC2C5D] bg-[#BC2C5D] dark:border-[#E96559] dark:bg-[#E96559] text-white dark:text-[#0A0614]'
                                      : 'border-[#8780A9] bg-white dark:bg-[#140926]'
                                  }`}
                                >
                                  {isSelected && <Check className="w-2.5 h-2.5" />}
                                </div>
                                <span
                                  className={`font-medium ${
                                    isSelected
                                      ? 'text-[#1B0E33] dark:text-white font-bold'
                                      : 'text-[#3E3159] dark:text-[#E5DFEE]'
                                  }`}
                                >
                                  {option.label}
                                </span>
                              </div>

                              <div className="text-right shrink-0 font-mono text-xs text-[#5A4E7A] dark:text-[#C8C2DC]">
                                <span className="font-bold text-[#1B0E33] dark:text-white">
                                  {percentage}%
                                </span>{' '}
                                <span className="text-[11px] text-[#8780A9]">({option.votes} suara)</span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Footer: Vote counter & Admin Delete */}
                  <div className="mt-5 pt-3 border-t border-[#E5DFEE] dark:border-white/10 flex items-center justify-between text-xs text-[#5A4E7A] dark:text-[#C8C2DC]">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Vote className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
                      <span>Total: </span>
                      <strong className="font-mono text-[#1B0E33] dark:text-white">
                        {poll.totalVotes}
                      </strong>{' '}
                      suara
                    </div>

                    {/* Admin Delete Action */}
                    {isMpkAdmin ? (
                      <div>
                        {deletingPollId === poll.id ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#BC2C5D] dark:text-[#E96559] font-medium">Hapus?</span>
                            <button
                              type="button"
                              onClick={() => confirmDelete(poll.id)}
                              className="px-2 py-0.5 rounded bg-[#BC2C5D] text-white font-bold hover:bg-[#9f224d] cursor-pointer"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingPollId(null)}
                              className="px-2 py-0.5 rounded bg-[#F4EEFB] dark:bg-[#2B174A] text-[#1B0E33] dark:text-[#E5DFEE] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingPollId(poll.id)}
                            className="text-[#BC2C5D] dark:text-[#E96559] hover:text-[#1B0E33] dark:hover:text-white font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Poling</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs italic text-[#8780A9]">
                        {hasVoted ? 'Pilihan Anda tercatat' : 'Klik opsi untuk memilih'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
