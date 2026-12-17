export type UrgencyLevel = 'rendah' | 'sedang' | 'mendesak';

export type AspirationStatus =
  | 'baru'
  | 'diverifikasi'
  | 'tindak_lanjut'
  | 'ditolak';

export type Category =
  | 'Fasilitas & Sarpras'
  | 'Akademik & Kurikulum'
  | 'Ekstrakurikuler & OSIS'
  | 'Kebijakan & Ketertiban'
  | 'Kesejahteraan & Kantin'
  | 'Ide Kreatif Siswa';

export type Commission =
  | 'Komisi A (Akademik & Kurikulum)'
  | 'Komisi B (Sarana & Prasarana)'
  | 'Komisi C (Kesiswaan & Ekstra)'
  | 'Komisi D (Advokasi & Kebijakan)';

export interface Comment {
  id: string;
  authorName: string;
  authorClass: string;
  isMpkStaff?: boolean;
  content: string;
  createdAt: string;
}

export interface OfficialResponse {
  id: string;
  responderName: string;
  responderRole: string; // e.g., 'Ketua Komisi B MPK SMAGA'
  message: string;
  actionTaken: string;
  date: string;
}

export interface TimelineStep {
  title: string;
  date: string;
  description: string;
  completed: boolean;
}

export interface Aspiration {
  id: string;
  ticketCode?: string;
  title: string;
  description: string;
  category: Category;
  commission: Commission;
  location?: string;
  urgency: UrgencyLevel;
  proposedSolution?: string;
  authorName: string;
  authorClass: string;
  isAnonymous: boolean;
  isPublic?: boolean;
  createdAt: string;
  status: AspirationStatus;
  upvotes: number;
  userUpvoted?: boolean;
  comments: Comment[];
  officialResponses: OfficialResponse[];
  timeline: TimelineStep[];
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  category: string;
  options: PollOption[];
  totalVotes: number;
  votedOptionId?: string | null;
  endDate: string;
  commission: string;
  isPublic?: boolean;
  createdAt?: string;
}
