import { Aspiration, AspirationStatus, UrgencyLevel } from '../types/azone';

export function generateTicketCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `AZ-2026-${randomNum}`;
}

export function formatDateIndo(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date) + ' WIB';
  } catch {
    return dateString;
  }
}

export function getStatusLabel(status: AspirationStatus): string {
  switch (status) {
    case 'baru':
      return 'Baru Masuk';
    case 'diverifikasi':
      return 'Diverifikasi MPK';
    case 'tindak_lanjut':
      return 'Proses Tindak Lanjut';
    case 'ditolak':
      return 'Selesai Evaluasi';
    default:
      return 'Baru Masuk';
  }
}

export function getStatusTextTheme(status: AspirationStatus): {
  textColor: string;
  borderColor: string;
  dotBg: string;
  badgeBg: string;
} {
  switch (status) {
    case 'baru':
      return {
        textColor: 'text-[#5A5088] dark:text-[#C8C2DC]',
        borderColor: 'border-[#8780A9]/50 dark:border-[#8780A9]/45',
        dotBg: 'bg-[#8780A9]',
        badgeBg: 'bg-[#F3EFF7] dark:bg-[#23143C]',
      };
    case 'diverifikasi':
      return {
        textColor: 'text-[#BC2C5D] dark:text-[#F282A6]',
        borderColor: 'border-[#BC2C5D]/40 dark:border-[#BC2C5D]/50',
        dotBg: 'bg-[#BC2C5D]',
        badgeBg: 'bg-[#BC2C5D]/10 dark:bg-[#BC2C5D]/20',
      };
    case 'tindak_lanjut':
      return {
        textColor: 'text-[#C2453A] dark:text-[#FAD29B]',
        borderColor: 'border-[#E96559]/40 dark:border-[#E96559]/50',
        dotBg: 'bg-[#E96559]',
        badgeBg: 'bg-[#E96559]/10 dark:bg-[#E96559]/20',
      };
    case 'ditolak':
      return {
        textColor: 'text-[#36113C] dark:text-[#D5C9DF]',
        borderColor: 'border-[#36113C]/30 dark:border-[#6A3673]',
        dotBg: 'bg-[#36113C] dark:bg-[#B48CC2]',
        badgeBg: 'bg-[#36113C]/10 dark:bg-[#36113C]/60',
      };
    default:
      return {
        textColor: 'text-[#5A5088] dark:text-[#C8C2DC]',
        borderColor: 'border-[#8780A9]/50 dark:border-[#8780A9]/45',
        dotBg: 'bg-[#8780A9]',
        badgeBg: 'bg-[#F3EFF7] dark:bg-[#23143C]',
      };
  }
}

export function getUrgencyBadge(urgency: UrgencyLevel): { text: string; color: string } {
  switch (urgency) {
    case 'mendesak':
      return { text: 'Urgensi Tinggi (Mendesak)', color: 'text-[#BC2C5D] dark:text-[#E96559] font-semibold' };
    case 'sedang':
      return { text: 'Urgensi Sedang', color: 'text-[#C2453A] dark:text-[#FAD29B] font-medium' };
    case 'rendah':
      return { text: 'Urgensi Reguler', color: 'text-[#5A5378] dark:text-[#C8C2DC]' };
  }
}

export function exportAspirationsToCSV(aspirations: Aspiration[]): void {
  const headers = [
    'No.',
    'Tanggal Masuk',
    'Judul Aspirasi',
    'Kategori',
    'Komisi Penanggung Jawab',
    'Status Advokasi',
    'Urgensi',
    'Lokasi SMAGA',
    'Pengirim',
    'Kelas',
    'Jumlah Dukungan Siswa',
    'Deskripsi Lengkap',
    'Solusi Diusulkan',
    'Tanggapan Resmi MPK',
  ];

  const rows = aspirations.map((item, idx) => [
    idx + 1,
    `"${formatDateIndo(item.createdAt)}"`,
    `"${item.title.replace(/"/g, '""')}"`,
    `"${item.category}"`,
    `"${item.commission}"`,
    `"${getStatusLabel(item.status)}"`,
    `"${item.urgency.toUpperCase()}"`,
    `"${(item.location || '-').replace(/"/g, '""')}"`,
    `"${item.isAnonymous ? 'Anonim' : item.authorName.replace(/"/g, '""')}"`,
    `"${item.isAnonymous ? 'Dirahasiakan' : item.authorClass}"`,
    item.upvotes,
    `"${item.description.replace(/"/g, '""')}"`,
    `"${(item.proposedSolution || '-').replace(/"/g, '""')}"`,
    `"${(item.officialResponses.length > 0 ? item.officialResponses[0].message : 'Belum ada tanggapan').replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `rekap_aspirasi_azone_smaga_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
