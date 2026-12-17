import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AspirationList } from './components/AspirationList';
import { StudentPollSection } from './components/StudentPollSection';
import { Footer } from './components/Footer';
import { AspirationModal } from './components/AspirationModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CreatePollModal } from './components/CreatePollModal';
import { INITIAL_ASPIRATIONS, INITIAL_POLLS } from './data/mockAspirations';
import { Aspiration, Poll, AspirationStatus, Comment, OfficialResponse } from './types/azone';
import { ShieldCheck, Check, Power, LogOut, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence, MotionConfig, useScroll, useSpring } from 'motion/react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AntiBuzzerMode,
  checkVoteRateLimit,
  recordVoteAttempt,
} from './utils/antiBuzzer';

const STORAGE_KEY_THEME = 'azone_smaga_theme';
const STORAGE_KEY_UPVOTED = 'azone_smaga_upvoted_ids';
const STORAGE_KEY_POLL_VOTES = 'azone_smaga_poll_votes';
const STORAGE_KEY_ADMIN_SESSION = 'azone_smaga_admin_session';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved !== null) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Website Open / Close & Anti-Buzzer Mode state (synced via Firestore settings/site)
  const [isWebsiteOpen, setIsWebsiteOpen] = useState<boolean>(true);
  const [antiBuzzerMode, setAntiBuzzerMode] = useState<AntiBuzzerMode>('normal');

  // Pengurus Auth state
  const [isMpkAdmin, setIsMpkAdmin] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY_ADMIN_SESSION) === 'active';
    } catch {
      return false;
    }
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isCreatePollOpen, setIsCreatePollOpen] = useState(false);

  // Shared Firestore data states
  const [rawAspirations, setRawAspirations] = useState<Aspiration[]>(INITIAL_ASPIRATIONS);
  const [rawPolls, setRawPolls] = useState<Poll[]>(INITIAL_POLLS);

  // Per-browser upvote & poll choice tracking (kept local so multi-user votes don't overwrite personal state)
  const [upvotedIds, setUpvotedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UPVOTED);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pollVotes, setPollVotes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POLL_VOTES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // UI state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('aspirasi');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  // Sync theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'light');
    }
  }, [isDarkMode]);

  // Persist local upvote & poll vote tracking
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_UPVOTED, JSON.stringify(upvotedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [upvotedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_POLL_VOTES, JSON.stringify(pollVotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [pollVotes]);

  // Real-time Firestore listener: Aspirations (shared across all students & pengurus)
  useEffect(() => {
    const aspirationsQuery = query(
      collection(db, 'aspirations'),
      where('isPublic', '==', true)
    );

    const unsubscribe = onSnapshot(
      aspirationsQuery,
      (snapshot) => {
        const list: Aspiration[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Aspiration;
          return {
            ...data,
            id: docSnap.id,
            comments: Array.isArray(data.comments) ? data.comments : [],
            officialResponses: Array.isArray(data.officialResponses) ? data.officialResponses : [],
            timeline: Array.isArray(data.timeline) ? data.timeline : [],
          };
        });
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRawAspirations(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'aspirations');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Polls
  useEffect(() => {
    const pollsQuery = query(collection(db, 'polls'), where('isPublic', '==', true));

    const unsubscribe = onSnapshot(
      pollsQuery,
      (snapshot) => {
        const list: Poll[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Poll;
          return {
            ...data,
            id: docSnap.id,
            options: Array.isArray(data.options) ? data.options : [],
          };
        });
        list.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        setRawPolls(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'polls');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener: Website Online / Offline & Anti-Buzzer Status
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'site'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setIsWebsiteOpen(data.isWebsiteOpen !== false);
          setAntiBuzzerMode(data.antiBuzzerMode === 'ketat' ? 'ketat' : 'normal');
        } else {
          setIsWebsiteOpen(true);
          setAntiBuzzerMode('normal');
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'settings/site');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Merge per-browser upvote & poll-vote flags into rendered lists
  const aspirations = useMemo(() => {
    return rawAspirations.map((item) => ({
      ...item,
      userUpvoted: upvotedIds.includes(item.id),
    }));
  }, [rawAspirations, upvotedIds]);

  const polls = useMemo(() => {
    return rawPolls.map((poll) => ({
      ...poll,
      votedOptionId: pollVotes[poll.id] || null,
    }));
  }, [rawPolls, pollVotes]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Pengurus Auth Handlers
  const handleAdminLoginSuccess = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY_ADMIN_SESSION, 'active');
    } catch {
      // Ignore storage error
    }
    setIsMpkAdmin(true);
    showToast('Berhasil masuk ke panel pengurus MPK.');
  };

  const handleAdminLogout = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
    } catch {
      // Ignore storage error
    }
    setIsMpkAdmin(false);
    showToast('Berhasil keluar dari panel pengurus.');
  };

  // Toggle Website Open / Close (Online / Offline status)
  const handleToggleWebsiteStatus = async () => {
    const next = !isWebsiteOpen;
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        isWebsiteOpen: next,
        antiBuzzerMode,
        updatedAt: new Date().toISOString(),
      });
      showToast(
        next
          ? 'Website diatur ONLINE: Menerima saran siswa'
          : 'Website diatur OFFLINE: Kotak saran ditutup'
      );
    } catch (error) {
      showToast('Gagal memperbarui status website.');
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    }
  };

  // Toggle Anti-Buzzer Mode (Normal / Ketat)
  const handleToggleAntiBuzzerMode = async () => {
    const nextMode: AntiBuzzerMode = antiBuzzerMode === 'normal' ? 'ketat' : 'normal';
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        isWebsiteOpen,
        antiBuzzerMode: nextMode,
        updatedAt: new Date().toISOString(),
      });
      showToast(
        nextMode === 'ketat'
          ? 'Anti-Buzzer diatur ke MODE KETAT (Siaga Buzzer).'
          : 'Anti-Buzzer diatur ke MODE NORMAL.'
      );
    } catch (error) {
      showToast('Gagal memperbarui mode Anti-Buzzer.');
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    }
  };

  const handleOpenSubmit = () => {
    if (!isWebsiteOpen && !isMpkAdmin) {
      showToast('Status saat ini OFFLINE: Kotak saran sedang ditutup sementara.');
      return;
    }
    setIsSubmitModalOpen(true);
  };

  // Student submits saran -> saved to Firestore so it immediately appears for pengurus & public
  const handleAddNewAspiration = async (newAspiration: Aspiration) => {
    const payload = {
      id: newAspiration.id,
      title: newAspiration.title,
      description: newAspiration.description,
      category: newAspiration.category,
      commission: newAspiration.commission,
      location: newAspiration.location || 'SMA Negeri 3 Surabaya',
      urgency: newAspiration.urgency,
      authorName: newAspiration.authorName,
      authorClass: newAspiration.authorClass,
      isAnonymous: newAspiration.isAnonymous,
      isPublic: true,
      createdAt: newAspiration.createdAt,
      status: 'baru' as AspirationStatus,
      upvotes: 1,
      comments: [],
      officialResponses: [],
      timeline: newAspiration.timeline,
    };

    try {
      await setDoc(doc(db, 'aspirations', newAspiration.id), payload);
      setUpvotedIds((prev) => (prev.includes(newAspiration.id) ? prev : [...prev, newAspiration.id]));
      showToast('Saran Anda berhasil dikirimkan!');
    } catch (error) {
      showToast('Gagal menyimpan saran ke database.');
      handleFirestoreError(error, OperationType.CREATE, `aspirations/${newAspiration.id}`);
    }
  };

  const handleDeleteAspiration = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'aspirations', id));
      showToast('Saran berhasil dihapus oleh pengurus MPK.');
    } catch (error) {
      showToast('Gagal menghapus saran.');
      handleFirestoreError(error, OperationType.DELETE, `aspirations/${id}`);
    }
  };

  // Poll handlers: ONLY Pengurus MPK can create/delete
  const handleCreatePoll = async (newPoll: Poll) => {
    const payload = {
      id: newPoll.id,
      title: newPoll.title,
      description: newPoll.description,
      category: newPoll.category,
      commission: newPoll.commission,
      endDate: newPoll.endDate,
      totalVotes: 0,
      options: newPoll.options,
      isPublic: true,
      createdAt: newPoll.createdAt || new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'polls', newPoll.id), payload);
      showToast(`Poling "${newPoll.title}" berhasil dipublikasikan untuk seluruh siswa!`);
    } catch (error) {
      showToast('Gagal mempublikasikan poling.');
      handleFirestoreError(error, OperationType.CREATE, `polls/${newPoll.id}`);
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    try {
      await deleteDoc(doc(db, 'polls', pollId));
      showToast('Poling berhasil dihapus oleh pengurus MPK.');
    } catch (error) {
      showToast('Gagal menghapus poling.');
      handleFirestoreError(error, OperationType.DELETE, `polls/${pollId}`);
    }
  };

  // Any student can vote on active polls (with anti-buzzer rate limit)
  const handleVotePoll = async (pollId: string, optionId: string) => {
    const target = rawPolls.find((p) => p.id === pollId);
    if (!target) return;

    const prevVote = pollVotes[pollId];
    if (prevVote === optionId) return;

    const rateCheck = checkVoteRateLimit(antiBuzzerMode, isMpkAdmin);
    if (!rateCheck.allowed) {
      showToast(rateCheck.reason || 'Aksi terlalu cepat. Tunggu sebentar.');
      return;
    }

    const newOptions = target.options.map((opt) => {
      let count = opt.votes;
      if (prevVote === opt.id) count -= 1;
      if (opt.id === optionId) count += 1;
      return { ...opt, votes: Math.max(0, count) };
    });

    const totalVotes = newOptions.reduce((acc, curr) => acc + curr.votes, 0);

    try {
      await updateDoc(doc(db, 'polls', pollId), {
        options: newOptions,
        totalVotes,
      });
      recordVoteAttempt();
      setPollVotes((prev) => ({ ...prev, [pollId]: optionId }));
    } catch (error) {
      showToast('Gagal menyimpan suara poling.');
      handleFirestoreError(error, OperationType.UPDATE, `polls/${pollId}`);
    }
  };

  const handleUpvote = async (id: string) => {
    const target = rawAspirations.find((a) => a.id === id);
    if (!target) return;

    const rateCheck = checkVoteRateLimit(antiBuzzerMode, isMpkAdmin);
    if (!rateCheck.allowed) {
      showToast(rateCheck.reason || 'Aksi terlalu cepat. Tunggu sebentar.');
      return;
    }

    const alreadyUpvoted = upvotedIds.includes(id);
    const isUpvoted = !alreadyUpvoted;
    const nextUpvotes = isUpvoted ? target.upvotes + 1 : Math.max(0, target.upvotes - 1);

    if (!isUpvoted && target.upvotes <= 0) return;

    try {
      await updateDoc(doc(db, 'aspirations', id), {
        upvotes: nextUpvotes,
      });
      recordVoteAttempt();
      setUpvotedIds((prev) =>
        isUpvoted ? [...prev, id] : prev.filter((item) => item !== id)
      );
      showToast(isUpvoted ? 'Dukungan suara berhasil ditambahkan!' : 'Dukungan suara dibatalkan.');
    } catch (error) {
      showToast('Gagal memperbarui dukungan suara.');
      handleFirestoreError(error, OperationType.UPDATE, `aspirations/${id}`);
    }
  };

  const handleAddComment = async (
    aspirationId: string,
    authorName: string,
    authorClass: string,
    content: string
  ) => {
    const target = rawAspirations.find((a) => a.id === aspirationId);
    if (!target || target.comments.length >= 200) return;

    const newComment: Comment = {
      id: 'c-' + Date.now(),
      authorName: authorName.slice(0, 100),
      authorClass: authorClass.slice(0, 60),
      content: content.slice(0, 1000),
      createdAt: new Date().toISOString(),
      isMpkStaff: isMpkAdmin,
    };

    try {
      await updateDoc(doc(db, 'aspirations', aspirationId), {
        comments: [...target.comments, newComment],
      });
      showToast('Komentarmu berhasil ditambahkan!');
    } catch (error) {
      showToast('Gagal menambahkan komentar.');
      handleFirestoreError(error, OperationType.UPDATE, `aspirations/${aspirationId}`);
    }
  };

  const handleUpdateStatus = async (aspirationId: string, newStatus: AspirationStatus) => {
    try {
      await updateDoc(doc(db, 'aspirations', aspirationId), {
        status: newStatus,
      });
      showToast(`Status diperbarui ke: ${newStatus.toUpperCase()}`);
    } catch (error) {
      showToast('Gagal memperbarui status aspirasi.');
      handleFirestoreError(error, OperationType.UPDATE, `aspirations/${aspirationId}`);
    }
  };

  const handleAddOfficialResponse = async (
    aspirationId: string,
    responderName: string,
    responderRole: string,
    message: string,
    actionTaken: string
  ) => {
    const target = rawAspirations.find((a) => a.id === aspirationId);
    if (!target) return;

    const newResponse: OfficialResponse = {
      id: 'resp-' + Date.now(),
      responderName: (responderName.trim() || 'Pengurus MPK').slice(0, 100),
      responderRole: (responderRole.trim() || 'Pengurus MPK SMAGA').slice(0, 100),
      message: message.slice(0, 2000),
      actionTaken: actionTaken.slice(0, 500),
      date: new Date().toISOString(),
    };

    try {
      await updateDoc(doc(db, 'aspirations', aspirationId), {
        officialResponses: [newResponse, ...target.officialResponses].slice(0, 50),
      });
      showToast('Tanggapan resmi MPK berhasil dipublikasikan!');
    } catch (error) {
      showToast('Gagal mempublikasikan tanggapan resmi.');
      handleFirestoreError(error, OperationType.UPDATE, `aspirations/${aspirationId}`);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-gradient-to-b from-[#F4EEFB] via-[#FAF6FE] to-[#EAE0F6] dark:from-[#140926] dark:via-[#190D30] dark:to-[#0A0614] text-[#1B0E33] dark:text-[#F7F4FA] flex flex-col font-sans transition-colors duration-300">
        {/* Top Scroll Progress Accent */}
        <motion.div
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#BC2C5D] via-[#E96559] to-[#FAD29B] origin-left z-50 pointer-events-none"
        />

        {/* MPK Staff Mode Active Top Control Bar */}
        <AnimatePresence>
          {isMpkAdmin && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#36113C] text-[#F7F4FA] border-b border-[#BC2C5D]/40 px-4 py-2.5 text-xs font-semibold shadow-xs"
            >
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#E96559]" />
                  <span>
                    Panel Pengurus MPK SMA Negeri 3 Surabaya Aktif
                  </span>
                </div>

                {/* Pengurus Actions: Online / Offline Toggle, Anti-Buzzer Mode & Create Poll */}
                <div className="flex items-center gap-2.5 flex-wrap">
                  {/* Fitur Buka / Tutup Website (Online / Offline) */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={handleToggleWebsiteStatus}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                      isWebsiteOpen
                        ? 'bg-[#E96559] text-[#0A0614] hover:bg-[#f07b70]'
                        : 'bg-[#BC2C5D] text-white hover:bg-[#9f224d]'
                    }`}
                    title="Buka (Online) atau tutup (Offline) pengiriman saran oleh siswa"
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>Status Website: {isWebsiteOpen ? 'ONLINE (Buka)' : 'OFFLINE (Tutup)'}</span>
                  </motion.button>

                  {/* Anti-Buzzer Mode Toggle */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={handleToggleAntiBuzzerMode}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer border ${
                      antiBuzzerMode === 'ketat'
                        ? 'bg-[#FAD29B] text-[#1B0E33] border-[#E96559] hover:bg-[#ffe1b8]'
                        : 'bg-[#1D102B] text-[#F7F4FA] border-[#8780A9]/40 hover:bg-[#2B174A]'
                    }`}
                    title="Ubah tingkat proteksi sistem Anti-Buzzer (Normal atau Ketat)"
                  >
                    <ShieldAlert className={`w-3.5 h-3.5 ${antiBuzzerMode === 'ketat' ? 'text-[#BC2C5D]' : 'text-[#E96559]'}`} />
                    <span>Anti-Buzzer: {antiBuzzerMode === 'ketat' ? 'KETAT' : 'NORMAL'}</span>
                  </motion.button>

                  {/* Create Poll Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setIsCreatePollOpen(true)}
                    className="px-2.5 py-1 rounded-md bg-[#0A0614] text-[#F7F4FA] border border-[#8780A9]/30 hover:bg-[#1D102B] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>Buat Poling Baru</span>
                  </motion.button>

                  {/* Logout button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={handleAdminLogout}
                    className="px-2.5 py-1 rounded-md bg-[#160B22] hover:bg-[#230D2B] text-[#F7F4FA] border border-[#8780A9]/40 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-[#E96559]" />
                    <span>Keluar Panel</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Main Navbar */}
      <Navbar
        onOpenSubmitModal={handleOpenSubmit}
        isMpkAdmin={isMpkAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onLogoutAdmin={handleAdminLogout}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isWebsiteOpen={isWebsiteOpen}
        hasActivePolls={polls.length > 0}
      />

      {/* Hero Section */}
      <main className="flex-1">
        <HeroSection
          onOpenSubmitModal={handleOpenSubmit}
          totalAspirations={aspirations.length}
          isWebsiteOpen={isWebsiteOpen}
        />

        {/* Public Kotak Saran Feed */}
        <AspirationList
          aspirations={aspirations}
          onUpvote={handleUpvote}
          onAddComment={handleAddComment}
          onOpenSubmitModal={handleOpenSubmit}
          isMpkAdmin={isMpkAdmin}
          antiBuzzerMode={antiBuzzerMode}
          onUpdateStatus={handleUpdateStatus}
          onAddOfficialResponse={handleAddOfficialResponse}
          onDelete={handleDeleteAspiration}
        />

        {/* Polling Suara Siswa: Muncul hanya ketika pengurus mengadakan poling */}
        <StudentPollSection
          polls={polls}
          onVote={handleVotePoll}
          isMpkAdmin={isMpkAdmin}
          antiBuzzerMode={antiBuzzerMode}
          onOpenCreatePoll={() => setIsCreatePollOpen(true)}
          onDeletePoll={handleDeletePoll}
        />
      </main>

      {/* Footer (Centered with social icons & credits) */}
      <Footer hasActivePolls={polls.length > 0} isMpkAdmin={isMpkAdmin} />

      {/* Dedicated Kotak Saran Modal */}
      <AspirationModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmit={handleAddNewAspiration}
        existingAspirations={rawAspirations}
        antiBuzzerMode={antiBuzzerMode}
        isMpkAdmin={isMpkAdmin}
      />

      {/* Pengurus Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Create Poll Modal (Pengurus MPK Only) */}
      <CreatePollModal
        isOpen={isCreatePollOpen}
        onClose={() => setIsCreatePollOpen(false)}
        onCreatePoll={handleCreatePoll}
      />

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-6 right-6 z-50 bg-[#36113C] dark:bg-[#E96559] text-white dark:text-[#0A0614] px-4 py-2.5 rounded-xl shadow-xl border border-[#BC2C5D]/50 dark:border-[#E96559] text-xs font-semibold flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-[#E96559] dark:text-[#0A0614]" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
