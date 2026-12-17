import React, { useState } from 'react';
import { X, Plus, Trash2, Vote, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Poll } from '../types/azone';

interface CreatePollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePoll: (newPoll: Poll) => Promise<void> | void;
}

export const CreatePollModal: React.FC<CreatePollModalProps> = ({
  isOpen,
  onClose,
  onCreatePoll,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fasilitas & Kesiswaan');
  const [endDate, setEndDate] = useState('30 Nov 2026');
  const [options, setOptions] = useState<string[]>([
    'Setuju Sepenuhnya',
    'Perlu Evaluasi Lanjutan',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Rendered via AnimatePresence for smooth open/close transitions

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index] = val;
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    const validOptions = options.map((opt) => opt.trim().slice(0, 150)).filter(Boolean);
    if (validOptions.length < 2) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const nowISO = new Date().toISOString();
    const id = 'poll_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

    const newPoll: Poll = {
      id,
      title: title.trim().slice(0, 200),
      description: (description.trim() || 'Jajak pendapat resmi dari pengurus MPK SMA Negeri 3 Surabaya.').slice(0, 2000),
      category: (category.trim() || 'Fasilitas & Kesiswaan').slice(0, 100),
      commission: 'MPK SMA Negeri 3 Surabaya',
      endDate: (endDate.trim() || '30 Nov 2026').slice(0, 60),
      totalVotes: 0,
      isPublic: true,
      createdAt: nowISO,
      options: validOptions.map((optLabel, idx) => ({
        id: `opt_${Date.now()}_${idx}`,
        label: optLabel,
        votes: 0,
      })),
    };

    try {
      await onCreatePoll(newPoll);
      setTitle('');
      setDescription('');
      setOptions(['Setuju Sepenuhnya', 'Perlu Evaluasi Lanjutan']);
      onClose();
    } catch {
      setSubmitError('Gagal mempublikasikan poling. Pastikan akun pengurus terverifikasi.');
    } finally {
      setIsSubmitting(false);
    }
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
            className="relative w-full max-w-lg bg-white dark:bg-[#160B22] rounded-2xl shadow-2xl border border-[#E5DFEE] dark:border-[#36113C] overflow-hidden"
          >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FAF8FC] dark:bg-[#1D102B] border-b border-[#E5DFEE] dark:border-[#36113C]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#36113C] dark:bg-[#E96559] text-[#E96559] dark:text-[#0A0614] flex items-center justify-center font-bold">
              <Vote className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A0614] dark:text-[#F7F4FA]">
                Buat Poling Baru (Pengurus MPK)
              </h3>
              <p className="text-xs text-[#5A5378] dark:text-[#B9B2D1]">
                Buka jajak pendapat resmi untuk siswa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#8780A9] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] hover:bg-[#F3EFF7] dark:hover:bg-[#36113C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {submitError && (
            <div className="p-2.5 rounded-lg bg-[#BC2C5D]/10 dark:bg-[#BC2C5D]/20 border border-[#BC2C5D]/40 flex items-center gap-2 text-xs text-[#BC2C5D] dark:text-[#F282A6]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
              Topik / Pertanyaan Poling <span className="text-[#BC2C5D] dark:text-[#E96559]">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pengadaan Fasilitas Dispenser Air Minum di Tiap Lantai"
              className="w-full px-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
              Penjelasan Singkat
            </label>
            <textarea
              rows={2}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan latar belakang atau tujuan diadakannya poling ini..."
              className="w-full px-3 py-2 text-sm bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
                Kategori
              </label>
              <input
                type="text"
                maxLength={100}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Fasilitas / Kesiswaan"
                className="w-full px-3 py-1.5 text-xs bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF] mb-1">
                Batas Waktu Poling
              </label>
              <input
                type="text"
                maxLength={60}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="Contoh: 30 Nov 2026"
                className="w-full px-3 py-1.5 text-xs bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA]"
              />
            </div>
          </div>

          {/* Options */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#36113C] dark:text-[#D5C9DF]">
                Pilihan Jawaban (Minimal 2 opsi)
              </label>
              {options.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="text-xs text-[#BC2C5D] dark:text-[#E96559] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Opsi</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-[#8780A9] w-4">{idx + 1}.</span>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Pilihan ${idx + 1}`}
                    className="flex-1 px-3 py-1.5 text-xs bg-[#FAF8FC] dark:bg-[#1D102B] border border-[#E5DFEE] dark:border-[#36113C] rounded-lg focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] focus:outline-none text-[#0A0614] dark:text-[#F7F4FA]"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-1.5 text-[#8780A9] hover:text-[#BC2C5D] dark:hover:text-[#E96559] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Action */}
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5DFEE] dark:border-[#36113C]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-[#5A5378] dark:text-[#B9B2D1] hover:text-[#0A0614] dark:hover:text-[#F7F4FA] cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#BC2C5D] hover:bg-[#36113C] dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#f07b70] rounded-lg transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? 'Mempublikasikan...' : 'Publikasikan Poling'}</span>
            </button>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
