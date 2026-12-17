import { Aspiration } from '../types/azone';

export type AntiBuzzerMode = 'normal' | 'ketat';

export interface MathChallenge {
  id: string;
  question: string;
  answer: number;
}

export interface BuzzerRiskReport {
  isFlagged: boolean;
  score: number;
  reasons: string[];
}

interface StoredBuzzerActivity {
  aspirationTimestamps: number[];
  commentTimestamps: number[];
  voteTimestamps: number[];
  recentFingerprints: { normalized: string; createdAt: number }[];
}

const STORAGE_KEY_ANTIBUZZER = 'azone_smaga_antibuzzer_v1';

export const ANTI_BUZZER_CONFIG = {
  normal: {
    label: 'Mode Normal',
    aspirationCooldownMs: 120_000, // 2 menit
    maxAspirationsPerHour: 4,
    commentCooldownMs: 15_000, // 15 detik
    maxCommentsPer10Min: 8,
    voteCooldownMs: 1_500, // 1.5 detik
    maxVotesPerMinute: 15,
    minTitleChars: 5,
    minDescriptionChars: 15,
    minDescriptionWords: 3,
    minDwellAspirationMs: 2_500,
    minDwellCommentMs: 1_000,
    duplicateThreshold: 0.78,
  },
  ketat: {
    label: 'Mode Ketat (Siaga Buzzer)',
    aspirationCooldownMs: 300_000, // 5 menit
    maxAspirationsPerHour: 2,
    commentCooldownMs: 45_000, // 45 detik
    maxCommentsPer10Min: 4,
    voteCooldownMs: 3_000, // 3 detik
    maxVotesPerMinute: 8,
    minTitleChars: 8,
    minDescriptionChars: 25,
    minDescriptionWords: 5,
    minDwellAspirationMs: 4_000,
    minDwellCommentMs: 2_000,
    duplicateThreshold: 0.62,
  },
} as const;

function readActivity(): StoredBuzzerActivity {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ANTIBUZZER);
    if (!raw) {
      return {
        aspirationTimestamps: [],
        commentTimestamps: [],
        voteTimestamps: [],
        recentFingerprints: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredBuzzerActivity>;
    const now = Date.now();
    const oneHourAgo = now - 3_600_000;
    const tenMinAgo = now - 600_000;
    const oneMinAgo = now - 60_000;
    const oneDayAgo = now - 86_400_000;

    return {
      aspirationTimestamps: Array.isArray(parsed.aspirationTimestamps)
        ? parsed.aspirationTimestamps.filter((t) => typeof t === 'number' && t > oneHourAgo)
        : [],
      commentTimestamps: Array.isArray(parsed.commentTimestamps)
        ? parsed.commentTimestamps.filter((t) => typeof t === 'number' && t > tenMinAgo)
        : [],
      voteTimestamps: Array.isArray(parsed.voteTimestamps)
        ? parsed.voteTimestamps.filter((t) => typeof t === 'number' && t > oneMinAgo)
        : [],
      recentFingerprints: Array.isArray(parsed.recentFingerprints)
        ? parsed.recentFingerprints.filter(
            (f) => f && typeof f.normalized === 'string' && typeof f.createdAt === 'number' && f.createdAt > oneDayAgo
          )
        : [],
    };
  } catch {
    return {
      aspirationTimestamps: [],
      commentTimestamps: [],
      voteTimestamps: [],
      recentFingerprints: [],
    };
  }
}

function writeActivity(activity: StoredBuzzerActivity): void {
  try {
    localStorage.setItem(STORAGE_KEY_ANTIBUZZER, JSON.stringify(activity));
  } catch {
    // Ignore storage quota issues
  }
}

export function createMathChallenge(): MathChallenge {
  const useAdd = Math.random() > 0.35;
  if (useAdd) {
    const a = Math.floor(Math.random() * 8) + 2; // 2..9
    const b = Math.floor(Math.random() * 8) + 1; // 1..8
    return {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      question: `${a} + ${b}`,
      answer: a + b,
    };
  }
  const b = Math.floor(Math.random() * 5) + 1; // 1..5
  const a = b + Math.floor(Math.random() * 6) + 2; // ensures positive result >= 2
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    question: `${a} - ${b}`,
    answer: a - b,
  };
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBigrams(str: string): string[] {
  const clean = str.replace(/\s+/g, '');
  if (clean.length < 2) return clean ? [clean] : [];
  const bigrams: string[] = [];
  for (let i = 0; i < clean.length - 1; i += 1) {
    bigrams.push(clean.slice(i, i + 2));
  }
  return bigrams;
}

export function calculateTextSimilarity(rawA: string, rawB: string): number {
  const a = normalizeText(rawA);
  const b = normalizeText(rawB);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const wordsA = new Set(a.split(' ').filter((w) => w.length >= 2));
  const wordsB = new Set(b.split(' ').filter((w) => w.length >= 2));

  let wordJaccard = 0;
  if (wordsA.size > 0 && wordsB.size > 0) {
    let intersection = 0;
    wordsA.forEach((w) => {
      if (wordsB.has(w)) intersection += 1;
    });
    const union = wordsA.size + wordsB.size - intersection;
    wordJaccard = union > 0 ? intersection / union : 0;
  }

  const bigramsA = getBigrams(a);
  const bigramsB = getBigrams(b);
  let bigramDice = 0;
  if (bigramsA.length > 0 && bigramsB.length > 0) {
    const mapB = new Map<string, number>();
    bigramsB.forEach((bg) => mapB.set(bg, (mapB.get(bg) || 0) + 1));
    let matches = 0;
    bigramsA.forEach((bg) => {
      const count = mapB.get(bg) || 0;
      if (count > 0) {
        matches += 1;
        mapB.set(bg, count - 1);
      }
    });
    bigramDice = (2 * matches) / (bigramsA.length + bigramsB.length);
  }

  return Math.max(wordJaccard, bigramDice);
}

const URL_SPAM_REGEX =
  /(https?:\/\/|www\.|bit\.ly\/|tinyurl\.com\/|t\.me\/|wa\.me\/|s\.id\/|linktr\.ee\/|cutt\.ly\/)/i;
const REPEATED_CHAR_REGEX = /(.)\1{5,}/i;
const REPEATED_WORD_REGEX = /\b([a-z0-9]{2,12})\b(?:\s+\1){3,}/i;

function detectSpamSignals(text: string): string | null {
  const trimmed = text.trim();
  if (URL_SPAM_REGEX.test(trimmed)) {
    return 'Demi keamanan anti-buzzer, tautan atau link eksternal tidak diperbolehkan dalam teks.';
  }
  if (REPEATED_CHAR_REGEX.test(trimmed)) {
    return 'Terdeteksi pengulangan karakter berlebihan yang menyerupai spam.';
  }
  if (REPEATED_WORD_REGEX.test(trimmed.toLowerCase())) {
    return 'Terdeteksi pengulangan kata beruntun yang menyerupai spam buzzer.';
  }

  const lettersOnly = trimmed.replace(/[^a-zA-Z]/g, '');
  if (lettersOnly.length > 25) {
    const upperCount = (lettersOnly.match(/[A-Z]/g) || []).length;
    if (upperCount / lettersOnly.length > 0.78) {
      return 'Hindari penggunaan HURUF KAPITAL berlebihan agar aspirasi tetap santun dan mudah dibaca.';
    }
  }

  return null;
}

export function getAspirationCooldownRemaining(mode: AntiBuzzerMode, isMpkAdmin?: boolean): number {
  if (isMpkAdmin) return 0;
  const cfg = ANTI_BUZZER_CONFIG[mode];
  const activity = readActivity();
  if (activity.aspirationTimestamps.length === 0) return 0;
  const last = Math.max(...activity.aspirationTimestamps);
  const remainingMs = cfg.aspirationCooldownMs - (Date.now() - last);
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

export function checkAspirationRateLimit(
  mode: AntiBuzzerMode,
  isMpkAdmin?: boolean
): { allowed: boolean; waitSeconds?: number; reason?: string } {
  if (isMpkAdmin) return { allowed: true };

  const cfg = ANTI_BUZZER_CONFIG[mode];
  const activity = readActivity();
  const now = Date.now();

  if (activity.aspirationTimestamps.length > 0) {
    const last = Math.max(...activity.aspirationTimestamps);
    const diff = now - last;
    if (diff < cfg.aspirationCooldownMs) {
      const waitSeconds = Math.ceil((cfg.aspirationCooldownMs - diff) / 1000);
      return {
        allowed: false,
        waitSeconds,
        reason: `Proteksi Anti-Buzzer aktif: harap tunggu ${waitSeconds} detik sebelum mengirim saran berikutnya.`,
      };
    }
  }

  if (activity.aspirationTimestamps.length >= cfg.maxAspirationsPerHour) {
    return {
      allowed: false,
      reason: `Batas anti-buzzer tercapai (maksimal ${cfg.maxAspirationsPerHour} saran per jam dari perangkat yang sama).`,
    };
  }

  return { allowed: true };
}

export function recordAspirationAttempt(title: string, description: string): void {
  const activity = readActivity();
  const now = Date.now();
  activity.aspirationTimestamps.push(now);
  activity.recentFingerprints.push({
    normalized: normalizeText(`${title} ${description}`),
    createdAt: now,
  });
  activity.recentFingerprints = activity.recentFingerprints.slice(-15);
  writeActivity(activity);
}

export function validateAspirationAntiBuzzer(params: {
  title: string;
  description: string;
  existingAspirations: Aspiration[];
  mode: AntiBuzzerMode;
  openedAtMs: number;
  honeypotValue: string;
  challenge: MathChallenge;
  challengeAnswer: string;
  isMpkAdmin?: boolean;
}): { valid: boolean; reason?: string } {
  const {
    title,
    description,
    existingAspirations,
    mode,
    openedAtMs,
    honeypotValue,
    challenge,
    challengeAnswer,
    isMpkAdmin,
  } = params;
  const cfg = ANTI_BUZZER_CONFIG[mode];

  // 1. Honeypot trap
  if (honeypotValue.trim().length > 0) {
    return {
      valid: false,
      reason: 'Verifikasi Anti-Buzzer menolak pengiriman karena terdeteksi input otomatis (bot).',
    };
  }

  // 2. Bot speed / dwell-time check
  if (!isMpkAdmin && Date.now() - openedAtMs < cfg.minDwellAspirationMs) {
    return {
      valid: false,
      reason: 'Pengisian terlalu cepat. Mohon periksa kembali saranmu sejenak sebelum dikirim.',
    };
  }

  // 3. Human challenge verification
  const numericAnswer = Number(challengeAnswer.trim());
  if (!challengeAnswer.trim() || !Number.isFinite(numericAnswer) || numericAnswer !== challenge.answer) {
    return {
      valid: false,
      reason: `Jawaban verifikasi Anti-Buzzer (${challenge.question}) belum tepat.`,
    };
  }

  // 4. Rate limit & cooldown check
  const rateCheck = checkAspirationRateLimit(mode, isMpkAdmin);
  if (!rateCheck.allowed) {
    return { valid: false, reason: rateCheck.reason };
  }

  // 5. Meaningful length & word count checks
  const cleanTitle = title.trim();
  const cleanDesc = description.trim();
  if (cleanTitle.length < cfg.minTitleChars) {
    return {
      valid: false,
      reason: `Judul saran minimal ${cfg.minTitleChars} karakter agar jelas dan bukan spam.`,
    };
  }
  if (cleanDesc.length < cfg.minDescriptionChars) {
    return {
      valid: false,
      reason: `Isi saran minimal ${cfg.minDescriptionChars} karakter agar dapat ditindaklanjuti MPK.`,
    };
  }
  const descWords = normalizeText(cleanDesc)
    .split(' ')
    .filter((w) => w.length >= 2);
  if (descWords.length < cfg.minDescriptionWords) {
    return {
      valid: false,
      reason: `Tuliskan minimal ${cfg.minDescriptionWords} kata yang bermakna pada isi saran.`,
    };
  }

  // 6. Spam pattern filter
  const titleSpam = detectSpamSignals(cleanTitle);
  if (titleSpam) return { valid: false, reason: titleSpam };
  const descSpam = detectSpamSignals(cleanDesc);
  if (descSpam) return { valid: false, reason: descSpam };

  // 7. Duplicate / copy-paste buzzer campaign check
  const combinedCandidate = `${cleanTitle} ${cleanDesc}`;
  for (const item of existingAspirations.slice(0, 60)) {
    const existingText = `${item.title} ${item.description}`;
    const sim = calculateTextSimilarity(combinedCandidate, existingText);
    const titleSim = calculateTextSimilarity(cleanTitle, item.title);
    if (sim >= cfg.duplicateThreshold || (titleSim >= 0.88 && cleanTitle.length >= 10)) {
      return {
        valid: false,
        reason: `Terdeteksi saran serupa dengan "${item.title}". Hindari duplikasi massal—berikan Dukungan Suara pada saran yang sudah ada.`,
      };
    }
  }

  const activity = readActivity();
  const normalizedCandidate = normalizeText(combinedCandidate);
  for (const fp of activity.recentFingerprints) {
    if (calculateTextSimilarity(normalizedCandidate, fp.normalized) >= cfg.duplicateThreshold) {
      return {
        valid: false,
        reason: 'Saran dengan isi serupa baru saja dikirim dari perangkat ini. Hindari pengiriman berulang.',
      };
    }
  }

  return { valid: true };
}

export function validateCommentAntiBuzzer(params: {
  content: string;
  existingComments: string[];
  mode: AntiBuzzerMode;
  openedAtMs: number;
  honeypotValue: string;
  challenge?: MathChallenge;
  challengeAnswer?: string;
  isMpkAdmin?: boolean;
}): { valid: boolean; reason?: string } {
  const {
    content,
    existingComments,
    mode,
    openedAtMs,
    honeypotValue,
    challenge,
    challengeAnswer,
    isMpkAdmin,
  } = params;
  const cfg = ANTI_BUZZER_CONFIG[mode];

  if (honeypotValue.trim().length > 0) {
    return {
      valid: false,
      reason: 'Verifikasi Anti-Buzzer menolak komentar otomatis.',
    };
  }

  if (!isMpkAdmin && Date.now() - openedAtMs < cfg.minDwellCommentMs) {
    return {
      valid: false,
      reason: 'Komentar dikirim terlalu cepat. Mohon tunggu sebentar.',
    };
  }

  if (mode === 'ketat' && !isMpkAdmin && challenge) {
    const parsed = Number((challengeAnswer || '').trim());
    if (!(challengeAnswer || '').trim() || !Number.isFinite(parsed) || parsed !== challenge.answer) {
      return {
        valid: false,
        reason: `Jawab verifikasi Anti-Buzzer (${challenge.question}) terlebih dahulu.`,
      };
    }
  }

  if (!isMpkAdmin) {
    const activity = readActivity();
    const now = Date.now();
    if (activity.commentTimestamps.length > 0) {
      const last = Math.max(...activity.commentTimestamps);
      const diff = now - last;
      if (diff < cfg.commentCooldownMs) {
        const waitSec = Math.ceil((cfg.commentCooldownMs - diff) / 1000);
        return {
          valid: false,
          reason: `Jeda komentar Anti-Buzzer: tunggu ${waitSec} detik lagi.`,
        };
      }
    }
    if (activity.commentTimestamps.length >= cfg.maxCommentsPer10Min) {
      return {
        valid: false,
        reason: `Batas komentar (${cfg.maxCommentsPer10Min} komentar per 10 menit) tercapai.`,
      };
    }
  }

  const clean = content.trim();
  if (clean.length < 3) {
    return { valid: false, reason: 'Komentar terlalu singkat (minimal 3 karakter).' };
  }

  const spamSignal = detectSpamSignals(clean);
  if (spamSignal) {
    return { valid: false, reason: spamSignal };
  }

  const normalized = normalizeText(clean);
  if (!normalized) {
    return { valid: false, reason: 'Komentar harus berisi kata yang bermakna.' };
  }

  for (const prev of existingComments) {
    if (calculateTextSimilarity(clean, prev) >= 0.85) {
      return {
        valid: false,
        reason: 'Komentar identik/serupa sudah ada di utas ini. Hindari spam komentar berulang.',
      };
    }
  }

  return { valid: true };
}

export function recordCommentAttempt(): void {
  const activity = readActivity();
  activity.commentTimestamps.push(Date.now());
  writeActivity(activity);
}

export function checkVoteRateLimit(
  mode: AntiBuzzerMode,
  isMpkAdmin?: boolean
): { allowed: boolean; reason?: string } {
  if (isMpkAdmin) return { allowed: true };
  const cfg = ANTI_BUZZER_CONFIG[mode];
  const activity = readActivity();
  const now = Date.now();

  if (activity.voteTimestamps.length > 0) {
    const last = Math.max(...activity.voteTimestamps);
    if (now - last < cfg.voteCooldownMs) {
      return {
        allowed: false,
        reason: 'Klik suara terlalu cepat. Jeda Anti-Buzzer mencegah spam vote.',
      };
    }
  }

  if (activity.voteTimestamps.length >= cfg.maxVotesPerMinute) {
    return {
      allowed: false,
      reason: `Batas vote Anti-Buzzer (${cfg.maxVotesPerMinute} aksi/menit) tercapai. Tunggu 1 menit.`,
    };
  }

  return { allowed: true };
}

export function recordVoteAttempt(): void {
  const activity = readActivity();
  activity.voteTimestamps.push(Date.now());
  writeActivity(activity);
}

export function analyzeAspirationsBuzzerRisk(
  aspirations: Aspiration[]
): Record<string, BuzzerRiskReport> {
  const reports: Record<string, BuzzerRiskReport> = {};
  if (aspirations.length === 0) return reports;

  const times = aspirations.map((a) => ({
    id: a.id,
    ts: new Date(a.createdAt).getTime() || 0,
    text: `${a.title} ${a.description}`,
  }));

  for (let i = 0; i < aspirations.length; i += 1) {
    const current = aspirations[i];
    const reasons: string[] = [];
    let score = 0;

    // Check similarity with other posts
    let similarCount = 0;
    for (let j = 0; j < aspirations.length; j += 1) {
      if (i === j) continue;
      const sim = calculateTextSimilarity(
        `${current.title} ${current.description}`,
        `${aspirations[j].title} ${aspirations[j].description}`
      );
      if (sim >= 0.65) {
        similarCount += 1;
      }
    }
    if (similarCount > 0) {
      score += 50;
      reasons.push(`Teks mirip dengan ${similarCount} saran lain`);
    }

    // Check rapid burst cluster (>= 3 posts within 3 minutes)
    const currentTs = times[i].ts;
    if (currentTs > 0) {
      const nearbyCount = times.filter(
        (t) => t.id !== current.id && Math.abs(t.ts - currentTs) <= 180_000
      ).length;
      if (nearbyCount >= 2) {
        score += 35;
        reasons.push(`Dikirim beruntun (${nearbyCount + 1} saran dalam 3 menit)`);
      }
    }

    // Check spammy patterns
    const spamIssue = detectSpamSignals(`${current.title} ${current.description}`);
    if (spamIssue) {
      score += 35;
      reasons.push('Pola teks mencurigakan (kapital/repetisi/link)');
    }

    reports[current.id] = {
      isFlagged: score >= 35,
      score,
      reasons,
    };
  }

  return reports;
}
