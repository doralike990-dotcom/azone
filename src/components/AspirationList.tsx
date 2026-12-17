import React, { useState, useMemo } from 'react';
import { Search, Download, ArrowUpDown, RefreshCw, MessageSquare, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Aspiration, AspirationStatus } from '../types/azone';
import { AspirationCard } from './AspirationCard';
import { exportAspirationsToCSV } from '../utils/helpers';
import { AntiBuzzerMode, analyzeAspirationsBuzzerRisk } from '../utils/antiBuzzer';

interface AspirationListProps {
  aspirations: Aspiration[];
  onUpvote: (id: string) => void;
  onAddComment: (aspirationId: string, authorName: string, authorClass: string, content: string) => void;
  onOpenSubmitModal: () => void;
  isMpkAdmin: boolean;
  antiBuzzerMode: AntiBuzzerMode;
  onUpdateStatus?: (aspirationId: string, newStatus: AspirationStatus) => void;
  onAddOfficialResponse?: (
    aspirationId: string,
    responderName: string,
    responderRole: string,
    message: string,
    actionTaken: string
  ) => void;
  onDelete?: (aspirationId: string) => void;
}

export const AspirationList: React.FC<AspirationListProps> = ({
  aspirations,
  onUpvote,
  onAddComment,
  onOpenSubmitModal,
  isMpkAdmin,
  antiBuzzerMode,
  onUpdateStatus,
  onAddOfficialResponse,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | AspirationStatus>('all');
  const [sortBy, setSortBy] = useState<'upvotes' | 'latest'>('upvotes');
  const [onlyFlaggedBuzzer, setOnlyFlaggedBuzzer] = useState(false);

  const buzzerRisks = useMemo(() => analyzeAspirationsBuzzerRisk(aspirations), [aspirations]);
  const flaggedBuzzerCount = useMemo(
    () => Object.values(buzzerRisks).filter((r) => r.isFlagged).length,
    [buzzerRisks]
  );

  const filteredAspirations = useMemo(() => {
    return aspirations
      .filter((item) => {
        const matchSearch =
          item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase());

        const matchStatus = selectedStatus === 'all' || item.status === selectedStatus;
        const matchBuzzerFilter =
          !isMpkAdmin || !onlyFlaggedBuzzer || Boolean(buzzerRisks[item.id]?.isFlagged);

        return matchSearch && matchStatus && matchBuzzerFilter;
      })
      .sort((a, b) => {
        if (sortBy === 'upvotes') {
          return b.upvotes - a.upvotes;
        } else {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [aspirations, searchTerm, selectedStatus, sortBy, isMpkAdmin, onlyFlaggedBuzzer, buzzerRisks]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSortBy('upvotes');
    setOnlyFlaggedBuzzer(false);
  };

  return (
    <section id="katalog-aspirasi" className="py-12 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Section Title & Subdeck */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold text-[#BC2C5D] dark:text-[#E96559] tracking-widest uppercase mb-1">
            KOTAK SARAN &amp; ASPIRASI SISWA
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
            Daftar Saran &amp; Masukan Siswa SMAGA
          </h2>
          <p className="text-sm text-[#4B3D6B] dark:text-[#D5C9DF] mt-1.5 max-w-2xl leading-relaxed">
            Seluruh saran dan ide kreatif yang masuk dapat dilihat di sini secara transparan.
            Berikan dukungan suara atau komentar untuk masukan yang Anda setujui.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Ekspor Rekap CSV hanya untuk Pengurus */}
          {isMpkAdmin && (
            <motion.button
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => exportAspirationsToCSV(filteredAspirations)}
              className="px-3.5 py-2 text-xs font-medium text-[#1B0E33] dark:text-[#F7F4FA] bg-white dark:bg-[#160B22] border border-[#D4C3EA] dark:border-white/15 rounded-sm hover:bg-[#EDE4F7] dark:hover:bg-[#2B174A] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Unduh rekap CSV untuk arsip internal MPK"
            >
              <Download className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>Ekspor Rekap CSV</span>
            </motion.button>
          )}

          <motion.button
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onOpenSubmitModal}
            className="px-4 py-2 text-xs font-bold text-white bg-[#36113C] hover:bg-[#BC2C5D] dark:text-[#1B0E33] dark:bg-white dark:hover:bg-[#FAD29B] rounded-sm transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Tulis Saran Siswa</span>
          </motion.button>
        </div>
      </div>

      {/* Control Bar: Search & Status Filter */}
      <div className="p-4 rounded-xl bg-white/95 dark:bg-[#1E1035]/90 border border-[#DED1EF] dark:border-white/12 shadow-xs mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari saran, kata kunci, atau ide..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7FD] dark:bg-[#130824] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
            />
            <Search className="w-4 h-4 text-[#8780A9] absolute left-3 top-2.5 pointer-events-none" />
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-4 h-4 text-[#8780A9]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'upvotes' | 'latest')}
              className="px-3 py-2 text-xs font-medium bg-[#FAF7FD] dark:bg-[#130824] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA]"
            >
              <option value="upvotes">Dukungan Terbanyak</option>
              <option value="latest">Waktu Masuk Terbaru</option>
            </select>
          </div>
        </div>

        {/* Status Filter Buttons */}
        <div className="pt-2 border-t border-[#E5DFEE] dark:border-white/10 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { label: 'Semua Saran', value: 'all' },
              { label: 'Baru Masuk', value: 'baru' },
              { label: 'Diverifikasi MPK', value: 'diverifikasi' },
              { label: 'Tindak Lanjut', value: 'tindak_lanjut' },
            ].map((s) => {
              const isActive = selectedStatus === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSelectedStatus(s.value as 'all' | AspirationStatus)}
                  className={`relative px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#BC2C5D] dark:text-[#FAD29B] font-semibold'
                      : 'text-[#5A4E7A] dark:text-[#C8C2DC] hover:text-[#1B0E33] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="status-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-md bg-[#BC2C5D]/12 dark:bg-[#36113C] border border-[#BC2C5D]/40 dark:border-[#E96559]/45 pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{s.label}</span>
                </button>
              );
            })}

            {isMpkAdmin && (
              <button
                type="button"
                onClick={() => setOnlyFlaggedBuzzer((prev) => !prev)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer border ${
                  onlyFlaggedBuzzer
                    ? 'bg-[#E96559]/20 border-[#BC2C5D] text-[#BC2C5D] dark:text-[#FAD29B] font-semibold'
                    : 'border-transparent text-[#5A4E7A] dark:text-[#C8C2DC] hover:text-[#1B0E33] dark:hover:text-white'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
                <span>Indikasi Buzzer ({flaggedBuzzerCount})</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5A4E7A] dark:text-[#C8C2DC]">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#36113C] dark:text-[#FAD29B]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>{antiBuzzerMode === 'ketat' ? 'Anti-Buzzer: Ketat' : 'Anti-Buzzer Aktif'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Menampilkan <span className="font-mono tabular-nums font-bold text-[#1B0E33] dark:text-[#F7F4FA]">{filteredAspirations.length}</span> dari {aspirations.length} saran
            </span>
          </div>
        </div>
      </div>

      {/* Aspirations List */}
      {filteredAspirations.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="py-16 px-4 text-center rounded-2xl bg-white/95 dark:bg-[#1E1035]/90 border border-[#DED1EF] dark:border-white/12"
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F4EEFB] dark:bg-[#2B174A] text-[#BC2C5D] dark:text-[#E96559] flex items-center justify-center mb-3 animate-magma-float">
            <MessageSquare className="w-6 h-6" />
          </div>
          {aspirations.length === 0 ? (
            <>
              <h3 className="text-base font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
                Belum ada saran yang masuk
              </h3>
              <p className="text-xs text-[#5A4E7A] dark:text-[#D5C9DF] mt-1.5 max-w-md mx-auto leading-relaxed">
                Jadilah siswa pertama yang menyampaikan aspirasi, masukan fasilitas, atau ide kreatif untuk SMA Negeri 3 Surabaya.
              </p>
            </>
          ) : (
            <>
              <h3 className="text-base font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
                Tidak ada saran yang sesuai
              </h3>
              <p className="text-xs text-[#5A4E7A] dark:text-[#D5C9DF] mt-1.5 max-w-sm mx-auto leading-relaxed">
                Ubah kata kunci pencarian atau atur ulang filter status untuk melihat saran lainnya.
              </p>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 text-xs font-semibold rounded-sm bg-[#F4EEFB] dark:bg-[#2B174A] text-[#1B0E33] dark:text-[#F7F4FA] hover:bg-[#E8DCF7] dark:hover:bg-[#36113C] border border-[#DED1EF] dark:border-white/15 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Atur Ulang Pencarian</span>
              </motion.button>
            </>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence initial={false}>
            {filteredAspirations.map((item, idx) => (
              <AspirationCard
                key={item.id}
                index={idx}
                aspiration={item}
                onUpvote={onUpvote}
                onAddComment={onAddComment}
                isMpkAdmin={isMpkAdmin}
                antiBuzzerMode={antiBuzzerMode}
                buzzerRisk={buzzerRisks[item.id]}
                onUpdateStatus={onUpdateStatus}
                onAddOfficialResponse={onAddOfficialResponse}
                onDelete={onDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};
