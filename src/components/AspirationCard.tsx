import React, { useState, useRef, useEffect } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Send,
  ShieldCheck,
  ShieldAlert,
  CheckCircle,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Aspiration, AspirationStatus } from '../types/azone';
import { formatDateIndo, getStatusLabel, getStatusTextTheme } from '../utils/helpers';
import {
  AntiBuzzerMode,
  BuzzerRiskReport,
  MathChallenge,
  createMathChallenge,
  recordCommentAttempt,
  validateCommentAntiBuzzer,
} from '../utils/antiBuzzer';

interface AspirationCardProps {
  aspiration: Aspiration;
  index?: number;
  onUpvote: (id: string) => void;
  onAddComment: (aspirationId: string, authorName: string, authorClass: string, content: string) => void;
  isMpkAdmin: boolean;
  antiBuzzerMode: AntiBuzzerMode;
  buzzerRisk?: BuzzerRiskReport;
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

export const AspirationCard: React.FC<AspirationCardProps> = ({
  aspiration,
  index = 0,
  onUpvote,
  onAddComment,
  isMpkAdmin,
  antiBuzzerMode,
  buzzerRisk,
  onUpdateStatus,
  onAddOfficialResponse,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentClass, setCommentClass] = useState('');

  // Comment Anti-Buzzer state
  const [commentHoneypot, setCommentHoneypot] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentChallenge, setCommentChallenge] = useState<MathChallenge>(() => createMathChallenge());
  const [commentChallengeAns, setCommentChallengeAns] = useState('');
  const drawerOpenedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (isExpanded) {
      drawerOpenedAtRef.current = Date.now();
      setCommentError(null);
      setCommentHoneypot('');
      setCommentChallenge(createMathChallenge());
      setCommentChallengeAns('');
    }
  }, [isExpanded]);

  // Admin response state
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [adminResponder, setAdminResponder] = useState('Pengurus MPK SMAGA');
  const [adminRole, setAdminRole] = useState<string>('Pengurus MPK SMAGA');
  const [adminMessage, setAdminMessage] = useState('');
  const [adminAction, setAdminAction] = useState('');

  // Delete confirm state
  const [confirmDelete, setConfirmDelete] = useState(false);

  const statusTheme = getStatusTextTheme(aspiration.status);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const check = validateCommentAntiBuzzer({
      content: newComment,
      existingComments: aspiration.comments.map((c) => c.content),
      mode: antiBuzzerMode,
      openedAtMs: drawerOpenedAtRef.current,
      honeypotValue: commentHoneypot,
      challenge: commentChallenge,
      challengeAnswer: commentChallengeAns,
      isMpkAdmin,
    });

    if (!check.valid) {
      setCommentError(check.reason || 'Komentar ditolak oleh sistem Anti-Buzzer.');
      return;
    }

    setCommentError(null);
    recordCommentAttempt();
    onAddComment(
      aspiration.id,
      commentAuthor.trim() || 'Siswa SMAGA',
      commentClass.trim() || 'Siswa',
      newComment.trim()
    );
    setNewComment('');
    setCommentChallenge(createMathChallenge());
    setCommentChallengeAns('');
  };

  const handleAdminResponseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminMessage.trim() || !onAddOfficialResponse) return;
    onAddOfficialResponse(
      aspiration.id,
      adminResponder.trim(),
      adminRole.trim(),
      adminMessage.trim(),
      adminAction.trim()
    );
    setAdminMessage('');
    setAdminAction('');
    setShowAdminForm(false);
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    if (onDelete) {
      onDelete(aspiration.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="bg-white/95 dark:bg-[#1E1035]/90 rounded-xl border border-[#DED1EF] dark:border-white/12 p-5 hover:border-[#BC2C5D]/45 dark:hover:border-[#E96559]/45 hover:shadow-md transition-colors duration-200"
    >
      {/* Top Header: Unboxed metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A4E7A] dark:text-[#C8C2DC] mb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#BC2C5D] dark:text-[#E96559]">
            {aspiration.category || 'Kotak Saran'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatDateIndo(aspiration.createdAt)}</span>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 font-medium ${statusTheme.textColor}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusTheme.dotBg}`}></span>
            <span>{getStatusLabel(aspiration.status)}</span>
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base sm:text-lg font-bold text-[#1B0E33] dark:text-[#F7F4FA] leading-snug">
        {aspiration.title}
      </h3>

      {/* Description / Saran Isi */}
      <p className="mt-2 text-sm text-[#3E3159] dark:text-[#E5DFEE] leading-relaxed whitespace-pre-line">
        {aspiration.description}
      </p>

      {/* Polling choice / Selected poll option if included */}
      {aspiration.proposedSolution && (
        <div className="mt-3 p-3 rounded-lg bg-[#FAF7FD] dark:bg-[#140926] border border-[#BC2C5D]/25 dark:border-[#BC2C5D]/40 text-xs text-[#1B0E33] dark:text-[#F7F4FA]">
          <span className="font-semibold text-[#BC2C5D] dark:text-[#E96559] block mb-0.5">
            Suara Polling / Usulan Saran Siswa:
          </span>
          <span>{aspiration.proposedSolution}</span>
        </div>
      )}

      {/* Meta context line: Author info */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A4E7A] dark:text-[#C8C2DC]">
        <span>
          Pengirim: {aspiration.isAnonymous ? 'Anonim (Dirahasiakan)' : `${aspiration.authorName} (${aspiration.authorClass})`}
        </span>
      </div>

      {/* Admin-only Buzzer Anomaly Warning */}
      {isMpkAdmin && buzzerRisk?.isFlagged && (
        <div className="mt-3 p-2.5 rounded-lg bg-[#FAD29B]/25 dark:bg-[#36113C]/85 border border-[#BC2C5D]/40 dark:border-[#E96559]/50 text-xs text-[#36113C] dark:text-[#FAD29B] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-[#BC2C5D] dark:text-[#E96559] mt-0.5" />
          <div>
            <span className="font-bold">Deteksi Anti-Buzzer MPK:</span>{' '}
            <span>{buzzerRisk.reasons.join(' · ')}</span>
          </div>
        </div>
      )}

      {/* Official Response Preview (if exists) */}
      {aspiration.officialResponses.length > 0 && (
        <div className="mt-3 p-3.5 rounded-lg border border-[#E96559]/45 bg-[#FFF4F2] dark:bg-[#230D2B]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#BC2C5D] dark:text-[#E96559] mb-1">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#E96559]" />
              <span>Tanggapan Resmi Pengurus MPK SMAGA</span>
            </span>
            <span className="font-mono text-[#5A4E7A] dark:text-[#C8C2DC] font-normal">
              {aspiration.officialResponses[0].responderRole}
            </span>
          </div>
          <p className="text-xs text-[#1B0E33] dark:text-[#F7F4FA] italic leading-relaxed">
            "{aspiration.officialResponses[0].message}"
          </p>
          {aspiration.officialResponses[0].actionTaken && (
            <div className="mt-1.5 text-xs text-[#BC2C5D] dark:text-[#FAD29B] font-medium">
              <strong>Tindakan:</strong> {aspiration.officialResponses[0].actionTaken}
            </div>
          )}
        </div>
      )}

      {/* Action Strip: Upvote & Comments toggle */}
      <div className="mt-4 pt-3 border-t border-[#E5DFEE] dark:border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* Upvote button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => onUpvote(aspiration.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              aspiration.userUpvoted
                ? 'bg-[#BC2C5D]/12 dark:bg-[#36113C] text-[#BC2C5D] dark:text-[#FAD29B] border border-[#BC2C5D]/40 dark:border-[#E96559]/50'
                : 'bg-[#F4EEFB] dark:bg-[#140926] text-[#1B0E33] dark:text-[#E5DFEE] border border-[#DED1EF] dark:border-white/10 hover:bg-[#EAE0F6] dark:hover:bg-[#2B174A]'
            }`}
          >
            <motion.span
              key={aspiration.upvotes}
              initial={{ scale: 1.45, rotate: -14 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 440, damping: 16 }}
              className="inline-flex"
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${aspiration.userUpvoted ? 'fill-current text-[#BC2C5D] dark:text-[#E96559]' : ''}`} />
            </motion.span>
            <span className="tabular-nums">{aspiration.upvotes} Dukungan</span>
          </motion.button>

          {/* Toggle comments */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#5A4E7A] dark:text-[#C8C2DC] hover:bg-[#F4EEFB] dark:hover:bg-[#2B174A] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{aspiration.comments.length} Komentar</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {/* Admin Quick Delete Action */}
        {isMpkAdmin && onDelete && (
          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#BC2C5D] dark:text-[#E96559] font-medium">Hapus saran ini?</span>
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  className="px-2 py-1 rounded bg-[#BC2C5D] text-white font-bold hover:bg-[#9f224d] transition-colors cursor-pointer"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1 rounded bg-[#F4EEFB] dark:bg-[#2B174A] text-[#1B0E33] dark:text-[#E5DFEE] hover:bg-[#EAE0F6] dark:hover:bg-[#36113C] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                title="Hapus saran ini dari sistem"
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#BC2C5D] dark:text-[#E96559] hover:bg-[#BC2C5D]/10 dark:hover:bg-[#36113C] border border-transparent hover:border-[#BC2C5D]/30 dark:hover:border-[#E96559]/40 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* MPK Staff Mode Controls */}
      {isMpkAdmin && (
        <div className="mt-4 p-3.5 rounded-xl bg-[#F4EEFB] dark:bg-[#230D2B] border border-[#BC2C5D]/30 dark:border-[#6A2C75]">
          <div className="flex items-center justify-between text-xs font-bold text-[#36113C] dark:text-[#E96559] mb-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#BC2C5D] dark:text-[#E96559]" />
              <span>Panel Pengurus MPK</span>
            </span>
            <span className="font-mono text-[#5A4E7A] dark:text-[#C8C2DC] font-normal">Kontrol Verifikasi</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4B3D6B] dark:text-[#D5C9DF]">Ubah Status:</span>
              <select
                value={aspiration.status === 'ditolak' ? 'tindak_lanjut' : aspiration.status}
                onChange={(e) => onUpdateStatus && onUpdateStatus(aspiration.id, e.target.value as AspirationStatus)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 text-[#1B0E33] dark:text-[#F7F4FA] focus:outline-none focus:ring-2 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559]"
              >
                <option value="baru">Baru Masuk</option>
                <option value="diverifikasi">Diverifikasi MPK</option>
                <option value="tindak_lanjut">Proses Tindak Lanjut</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAdminForm(!showAdminForm)}
              className="text-xs px-3 py-1.5 rounded-sm bg-[#36113C] hover:bg-[#BC2C5D] text-white dark:bg-[#E96559] dark:text-[#0A0614] dark:hover:bg-[#FAD29B] font-semibold transition-colors cursor-pointer"
            >
              {showAdminForm ? 'Tutup Formulir Respon' : 'Tulis Tanggapan Resmi MPK'}
            </button>
          </div>

          {/* Form write official response */}
          <AnimatePresence initial={false}>
            {showAdminForm && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleAdminResponseSubmit}
                className="mt-3 pt-3 border-t border-[#BC2C5D]/20 dark:border-[#6A2C75] space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Pengurus MPK (cth: Aditya B.)"
                    value={adminResponder}
                    onChange={(e) => setAdminResponder(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg text-[#1B0E33] dark:text-[#F7F4FA] focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559]"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Jabatan (cth: Pengurus MPK SMAGA)"
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg text-[#1B0E33] dark:text-[#F7F4FA] focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559]"
                    required
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Pesan hasil tindak lanjut atau klarifikasi resmi MPK untuk siswa..."
                  value={adminMessage}
                  onChange={(e) => setAdminMessage(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg text-[#1B0E33] dark:text-[#F7F4FA] focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559]"
                  required
                />
                <input
                  type="text"
                  placeholder="Aksi konkret (cth: Pemasangan fasilitas tambahan oleh sarpras sekolah)"
                  value={adminAction}
                  onChange={(e) => setAdminAction(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg text-[#1B0E33] dark:text-[#F7F4FA] focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAdminForm(false)}
                    className="px-3 py-1 text-xs text-[#5A4E7A] dark:text-[#C8C2DC] hover:text-[#1B0E33] dark:hover:text-white cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 text-xs font-semibold bg-[#36113C] hover:bg-[#BC2C5D] text-white dark:bg-[#E96559] dark:text-[#0A0614] rounded-sm dark:hover:bg-[#FAD29B] transition-colors cursor-pointer"
                  >
                    Publikasikan Tanggapan
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Expandable Comments Drawer */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 pt-4 border-t border-[#E5DFEE] dark:border-white/10 space-y-3"
          >
            <h4 className="text-xs font-bold text-[#1B0E33] dark:text-[#F7F4FA]">
              Diskusi &amp; Komentar Siswa ({aspiration.comments.length})
            </h4>

            {aspiration.comments.length === 0 ? (
              <p className="text-xs text-[#5A4E7A] dark:text-[#C8C2DC] italic">
                Belum ada komentar. Berikan saran atau tanggapanmu di bawah!
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {aspiration.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-2.5 rounded-lg bg-[#FAF7FD] dark:bg-[#140926] border border-[#DED1EF] dark:border-white/12 text-xs"
                  >
                    <div className="flex items-center justify-between text-[#5A4E7A] dark:text-[#C8C2DC] mb-1">
                      <span className="font-semibold text-[#1B0E33] dark:text-[#F7F4FA]">
                        {comment.authorName} <span className="font-normal text-[#8780A9]">({comment.authorClass})</span>
                      </span>
                      <span>{formatDateIndo(comment.createdAt)}</span>
                    </div>
                    <p className="text-[#3E3159] dark:text-[#E5DFEE] leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Input */}
            <form onSubmit={handleCommentSubmit} className="pt-2 space-y-2">
              {/* Honeypot field for bots */}
              <div className="sr-only" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={commentHoneypot}
                  onChange={(e) => setCommentHoneypot(e.target.value)}
                />
              </div>

              {commentError && (
                <div className="p-2 rounded-lg bg-[#BC2C5D]/10 dark:bg-[#BC2C5D]/20 border border-[#BC2C5D]/40 flex items-center gap-1.5 text-xs text-[#BC2C5D] dark:text-[#F282A6]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{commentError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Namamu (opsional)"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-[#FAF7FD] dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                />
                <input
                  type="text"
                  placeholder="Kelas (cth: XI-4)"
                  value={commentClass}
                  onChange={(e) => setCommentClass(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-[#FAF7FD] dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                />
              </div>

              {antiBuzzerMode === 'ketat' && !isMpkAdmin && (
                <div className="flex items-center gap-2 text-xs text-[#36113C] dark:text-[#FAD29B] bg-[#F4EEFB] dark:bg-[#1D102B] px-2.5 py-1.5 rounded-lg border border-[#DED1EF] dark:border-[#36113C]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#BC2C5D] dark:text-[#E96559] shrink-0" />
                  <span>Anti-Buzzer Ketat: {commentChallenge.question} =</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    required
                    value={commentChallengeAns}
                    onChange={(e) => setCommentChallengeAns(e.target.value)}
                    placeholder="?"
                    className="w-14 px-2 py-0.5 text-xs font-mono font-bold text-center bg-white dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] text-[#1B0E33] dark:text-[#F7F4FA]"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Tulis pendapat atau komentar tambahan..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-[#FAF7FD] dark:bg-[#140926] border border-[#DED1EF] dark:border-white/15 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#BC2C5D] dark:focus:ring-[#E96559] text-[#1B0E33] dark:text-[#F7F4FA] placeholder:text-[#8780A9]"
                />
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#36113C] hover:bg-[#BC2C5D] dark:text-[#1B0E33] dark:bg-white dark:hover:bg-[#FAD29B] rounded-sm transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Kirim</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
