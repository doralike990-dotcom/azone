# Security Specification — AZONE SMAGA Firestore

## 1. Data Invariants
1. Setiap aspirasi harus memiliki ID valid (`^[a-zA-Z0-9_\-]+$`, max 64 karakter), `title` (5–200 karakter saat pembuatan), `description` (15–4000 karakter saat pembuatan), `isPublic == true`, `status` valid (`baru`, `diverifikasi`, `tindak_lanjut`, `ditolak`), `upvotes >= 0`, dan tidak mengandung field liar (*shadow fields*).
2. Pembuatan aspirasi baru oleh siswa wajib berawal dengan `status == 'baru'`, `upvotes == 1`, `comments.size() == 0`, dan `officialResponses.size() == 0`.
3. Siswa publik hanya dapat memperbarui field `upvotes` (+/- 1 suara) atau menambahkan 1 komentar pada `comments` di dokumen aspirasi, tanpa bisa mengubah `status`, `officialResponses`, `title`, `description`, atau `isPublic`. Pada poling, pembaruan suara hanya boleh menambah `totalVotes` maksimal +1 per aksi.
4. Dokumen `settings/site` mendukung `isWebsiteOpen` (boolean) dan `antiBuzzerMode` opsional (`normal` | `ketat`) dengan pengecekan `hasOnly`.
5. Semua path yang tidak didefinisikan secara eksplisit ditolak secara default (`match /{document=**} { allow read, write: if false; }`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Shadow Field Injection on Create**: Payload aspirasi dengan field ekstra `isAdminVerified: true` -> DITOLAK oleh `hasOnly(...)`.
2. **Status Shortcutting by Student**: Siswa membuat aspirasi dengan `status: 'tindak_lanjut'` -> DITOLAK oleh `incoming().status == 'baru'`.
3. **Fake Official Response on Create**: Siswa membuat aspirasi dengan `officialResponses: [{...}]` -> DITOLAK oleh `incoming().officialResponses.size() == 0`.
4. **Upvote Inflation**: Siswa mengubah `upvotes` dari `1` menjadi `999` -> DITOLAK oleh aturan selisih +/- 1.
5. **Status Hijack by Unauthenticated User**: Pengguna non-admin mencoba mengubah `status` pada aspirasi -> DITOLAK oleh `affectedKeys().hasOnly(...)` + `isAdmin()`.
6. **Delete Aspiration by Non-Admin**: Pengguna non-admin mencoba menghapus aspirasi -> DITOLAK oleh `allow delete: if isAdmin()`.
7. **ID Poisoning**: Dokumen ID berisi karakter ilegal atau panjang > 128 karakter (`../etc/passwd`) -> DITOLAK oleh `isValidId()`.
8. **Resource Exhaustion (Oversized String)**: `description` sepanjang 10.000 karakter -> DITOLAK oleh `size() <= 4000`.
9. **Unauthorized Poll Creation**: Pengguna non-admin membuat dokumen di `/polls` -> DITOLAK oleh `allow create: if isAdmin()`.
10. **Poll Title Tampering on Vote**: Siswa saat voting mencoba mengubah `title` poling -> DITOLAK oleh `affectedKeys().hasOnly(['options', 'totalVotes'])`.
11. **Unauthorized Site Offline Toggle**: Pengguna non-admin mencoba mengubah `settings/site` menjadi `isWebsiteOpen: false` -> DITOLAK oleh `allow write: if isAdmin()`.
12. **Unverified Admin Email Spoof**: Token email `sul709857@gmail.com` dengan `email_verified: false` -> DITOLAK oleh `request.auth.token.email_verified == true`.
