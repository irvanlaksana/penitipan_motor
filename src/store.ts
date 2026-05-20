import { PenitipanRecord, PendingRecord, QRISSettings } from './types';

const STORAGE_KEY = 'parksafe_data';
const PENDING_KEY = 'parksafe_pending';
const TARIF_KEY = 'parksafe_tarif';
const PROFILE_KEY = 'parksafe_profile';
const QRIS_KEY = 'parksafe_qris';

// ==================== PROFILE ====================
export interface ProfileData {
  nama: string;
  foto: string; // base64
}

export function getProfile(): ProfileData {
  const saved = localStorage.getItem(PROFILE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return { nama: 'Admin ParkSafe', foto: '' };
    }
  }
  return { nama: 'Admin ParkSafe', foto: '' };
}

export function setProfile(profile: ProfileData): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

// ==================== QRIS SETTINGS ====================
const defaultQRIS: QRISSettings = {
  qrisUmum: '',
  qrisBCA: '',
  rekeningBCA: '',
  namaRekening: '',
  namaUsaha: 'ParkSafe Penitipan Motor',
};

export function getQRISSettings(): QRISSettings {
  const saved = localStorage.getItem(QRIS_KEY);
  if (saved) {
    try { return { ...defaultQRIS, ...JSON.parse(saved) }; } catch { return defaultQRIS; }
  }
  return defaultQRIS;
}

export function setQRISSettings(settings: QRISSettings): void {
  localStorage.setItem(QRIS_KEY, JSON.stringify(settings));
}

// ==================== WHATSAPP NOTA ====================
export function generateWhatsAppURL(record: PenitipanRecord, qris: QRISSettings): string {
  const durasi = formatDurasi(record.jumlahJam || 0);
  const blok = hitungBlok6Jam(record.jumlahJam || 0);
  const tarif6 = record.tarifPerHari / 4;
  
  const metodeMap: Record<string, string> = {
    belum_bayar: '⏳ Belum Bayar',
    cash: '💵 Tunai (Cash)',
    transfer_bca: '🏦 Transfer BCA',
    qris_ewallet: '📱 QRIS / E-Wallet',
  };

  let nota = `🤖 *NOTA PENITIPAN MOTOR*\n`;
  nota += `━━━━━━━━━━━━━━━━━━━━\n\n`;
  nota += `🏍️ *${qris.namaUsaha || 'ParkSafe'}*\n`;
  nota += `Struk Bukti Penitipan\n\n`;
  nota += `📌 *No. Titipan:* ${record.nomorPenitipan}\n`;
  nota += `👤 *Nama:* ${record.namaClient}\n`;
  nota += `🏍️ *Motor:* ${record.jenisMotor}\n`;
  nota += `🔢 *No. Polisi:* ${record.noPol}\n`;
  nota += `🎨 *Warna:* ${record.warnaMotor || '-'}\n`;
  nota += `🪖 *Helm:* ${record.jumlahHelm} buah\n\n`;
  nota += `📅 *Masuk:* ${new Date(record.tanggalMasuk).toLocaleDateString('id-ID')} ${record.waktuMasuk}\n`;
  
  if (record.tanggalKeluar) {
    nota += `📅 *Keluar:* ${new Date(record.tanggalKeluar).toLocaleDateString('id-ID')} ${record.waktuKeluar}\n`;
    nota += `⏱️ *Durasi:* ${durasi.text} (${record.jumlahJam} jam)\n`;
    nota += `📦 *Blok:* ${blok} blok × Rp ${Math.ceil(tarif6).toLocaleString('id-ID')}\n\n`;
    nota += `━━━━━━━━━━━━━━━━━━━━\n`;
    nota += `💰 *TOTAL: Rp ${record.totalBiaya.toLocaleString('id-ID')}*\n`;
    nota += `💳 *Bayar:* ${metodeMap[record.metodePembayaran] || '-'}\n`;
    nota += `━━━━━━━━━━━━━━━━━━━━\n`;
  } else {
    nota += `⏳ *Status:* Sedang Berjalan\n\n`;
    nota += `━━━━━━━━━━━━━━━━━━━━\n`;
    nota += `💰 Biaya dihitung saat pengambilan\n`;
    nota += `━━━━━━━━━━━━━━━━━━━━\n`;
  }

  if (record.catatan) {
    nota += `\n📝 *Catatan:* ${record.catatan}\n`;
  }
  
  nota += `\n📱 Tunjukkan QR Code ini saat pengambilan motor.`;
  nota += `\n\n_Terima kasih telah menggunakan layanan kami_ 🙏`;

  const phone = record.noHp.replace(/^0/, '62').replace(/[^0-9]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(nota)}`;
}

// ==================== TARIF (per hari, hitung per blok 6 jam) ====================
export function getDefaultTarif(): number {
  const saved = localStorage.getItem(TARIF_KEY);
  return saved ? Number(saved) : 10000; // Rp 10.000 per hari
}

export function setDefaultTarif(tarif: number): void {
  localStorage.setItem(TARIF_KEY, String(tarif));
}

// Tarif per blok 6 jam = tarif per hari / 4
export function getTarifPer6Jam(): number {
  return getDefaultTarif() / 4;
}

// ==================== PERHITUNGAN BIAYA PER BLOK 6 JAM ====================
// Aturan:
//   - Dihitung per blok 6 jam
//   - Kelebihan ≤ 2 jam → TIDAK dihitung (bulatkan ke bawah)
//   - Kelebihan > 2 jam → dihitung 1 blok 6 jam (bulatkan ke atas)
//
// Contoh:
//   0-6 jam   → 1 blok  (6 jam)
//   7-8 jam   → 1 blok  (6 jam)  — sisa ≤2 jam, tidak dihitung
//   9-12 jam  → 2 blok  (12 jam) — sisa >2 jam, +1 blok
//   13-14 jam → 2 blok  (12 jam) — sisa ≤2 jam
//   15-18 jam → 3 blok  (18 jam) — sisa >2 jam
//   19-20 jam → 3 blok  (18 jam)
//   21-24 jam → 4 blok  (24 jam) = 1 hari
// ============================================================

export function hitungBlok6Jam(jumlahJam: number): number {
  if (jumlahJam <= 0) return 0;
  
  const fullBlocks = Math.floor(jumlahJam / 6);
  const sisa = jumlahJam % 6;
  
  let blocks = fullBlocks;
  if (sisa > 0 && sisa <= 2) {
    // Sisa ≤2 jam → tidak dihitung, tapi minimal 1 blok
    if (blocks === 0) blocks = 1;
  } else if (sisa > 2) {
    // Sisa >2 jam → tambah 1 blok
    blocks += 1;
  }
  
  return Math.max(blocks, 1); // minimal 1 blok
}

export function hitungBiaya(jumlahJam: number): number {
  const blok = hitungBlok6Jam(jumlahJam);
  const tarifPer6 = getTarifPer6Jam();
  return Math.ceil(blok * tarifPer6);
}

// Hitung jumlah jam dari tanggal & waktu
export function hitungJam(
  tanggalMasuk: string,
  waktuMasuk: string,
  tanggalKeluar: string,
  waktuKeluar: string
): number {
  const masuk = new Date(`${tanggalMasuk}T${waktuMasuk || '00:00'}`);
  const keluar = new Date(`${tanggalKeluar}T${waktuKeluar || '00:00'}`);
  const diffMs = keluar.getTime() - masuk.getTime();
  const diffJam = diffMs / (1000 * 60 * 60);
  return Math.max(1, Math.ceil(diffJam)); // minimal 1 jam
}

// Format ringkasan biaya untuk display
export function formatRingkasanBiaya(jumlahJam: number, tarifPerHari: number): {
  blok: number;
  jamTerhitung: number;
  tarifPer6Jam: number;
  total: number;
  text: string;
} {
  const blok = hitungBlok6Jam(jumlahJam);
  const tarif6 = tarifPerHari / 4;
  const total = Math.ceil(blok * tarif6);
  const jamTerhitung = blok * 6;
  
  return {
    blok,
    jamTerhitung,
    tarifPer6Jam: tarif6,
    total,
    text: `${blok} blok × Rp ${tarif6.toLocaleString('id-ID')} = Rp ${total.toLocaleString('id-ID')}`,
  };
}

// Format jam ke hari + jam (untuk display)
export function formatDurasi(jumlahJam: number): { hari: number; jam: number; text: string } {
  const hari = Math.floor(jumlahJam / 24);
  const jam = jumlahJam % 24;
  let text = '';
  if (hari > 0) text += `${hari} hari`;
  if (jam > 0) text += `${hari > 0 ? ' ' : ''}${jam} jam`;
  if (!text) text = '< 1 jam';
  return { hari, jam, text };
}

// ==================== RECORDS (CONFIRMED) ====================
export function getAllRecords(): PenitipanRecord[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveRecord(record: PenitipanRecord): void {
  const records = getAllRecords();
  records.push(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function updateRecord(updated: PenitipanRecord): void {
  const records = getAllRecords();
  const idx = records.findIndex(r => r.id === updated.id);
  if (idx !== -1) {
    records[idx] = updated;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }
}

export function deleteRecord(id: string): void {
  const records = getAllRecords().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function getNextNomorPenitipan(): string {
  const records = getAllRecords();
  const today = new Date();
  const prefix = `PTM-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  const todayRecords = records.filter(r => r.nomorPenitipan.startsWith(prefix));
  const nextNum = todayRecords.length + 1;
  return `${prefix}-${String(nextNum).padStart(3, '0')}`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== PENDING RECORDS (FROM CLIENT) ====================
export function getAllPendingRecords(): PendingRecord[] {
  const data = localStorage.getItem(PENDING_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function savePendingRecord(record: PendingRecord): void {
  const records = getAllPendingRecords();
  records.push(record);
  localStorage.setItem(PENDING_KEY, JSON.stringify(records));
}

export function updatePendingRecord(updated: PendingRecord): void {
  const records = getAllPendingRecords();
  const idx = records.findIndex(r => r.id === updated.id);
  if (idx !== -1) {
    records[idx] = updated;
    localStorage.setItem(PENDING_KEY, JSON.stringify(records));
  }
}

export function deletePendingRecord(id: string): void {
  const records = getAllPendingRecords().filter(r => r.id !== id);
  localStorage.setItem(PENDING_KEY, JSON.stringify(records));
}

export function getPendingRecordById(id: string): PendingRecord | undefined {
  const records = getAllPendingRecords();
  return records.find(r => r.id === id);
}

export function getNextNomorAntrian(): string {
  const records = getAllPendingRecords();
  const today = new Date();
  const prefix = `ANT-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  const todayRecords = records.filter(r => r.nomorAntrian.startsWith(prefix));
  const nextNum = todayRecords.length + 1;
  return `${prefix}-${String(nextNum).padStart(3, '0')}`;
}

// ==================== SAMPLE DATA ====================
export function loadSampleData(): void {
  const records = getAllRecords();
  if (records.length > 0) return;

  const samples: PenitipanRecord[] = [
    {
      id: generateId(),
      nomorPenitipan: 'PTM-20260115-001',
      namaClient: 'Budi Santoso',
      noHp: '081234567890',
      jenisMotor: 'Honda Vario 160',
      noPol: 'B 1234 XYZ',
      warnaMotor: 'Hitam',
      jumlahHelm: 2,
      fotoMotor: '',
      tanggalMasuk: '2026-01-15',
      tanggalKeluar: '',
      waktuMasuk: '08:00',
      waktuKeluar: '',
      jumlahJam: 0,
      jumlahHari: 0,
      tarifPerHari: 10000,
      totalBiaya: 0,
      status: 'aktif',
      metodePembayaran: 'belum_bayar',
      catatan: 'Titip selama mudik',
      qrCode: '',
      createdAt: '2026-01-15T08:00:00.000Z',
    },
    {
      id: generateId(),
      nomorPenitipan: 'PTM-20260114-001',
      namaClient: 'Siti Rahayu',
      noHp: '082345678901',
      jenisMotor: 'Yamaha NMAX 155',
      noPol: 'D 5678 ABC',
      warnaMotor: 'Putih',
      jumlahHelm: 1,
      fotoMotor: '',
      tanggalMasuk: '2026-01-14',
      tanggalKeluar: '',
      waktuMasuk: '09:30',
      waktuKeluar: '',
      jumlahJam: 0,
      jumlahHari: 0,
      tarifPerHari: 10000,
      totalBiaya: 0,
      status: 'aktif',
      metodePembayaran: 'belum_bayar',
      catatan: '',
      qrCode: '',
      createdAt: '2026-01-14T09:30:00.000Z',
    },
    {
      id: generateId(),
      nomorPenitipan: 'PTM-20260110-001',
      namaClient: 'Ahmad Fauzi',
      noHp: '083456789012',
      jenisMotor: 'Honda Beat',
      noPol: 'F 9012 DEF',
      warnaMotor: 'Merah',
      jumlahHelm: 1,
      fotoMotor: '',
      tanggalMasuk: '2026-01-10',
      tanggalKeluar: '2026-01-13',
      waktuMasuk: '07:15',
      waktuKeluar: '10:00',
      jumlahJam: 75,
      jumlahHari: 3,
      tarifPerHari: 10000,
      totalBiaya: 50000,
      status: 'selesai',
      metodePembayaran: 'cash',
      catatan: 'Sudah diambil',
      qrCode: '',
      createdAt: '2026-01-10T07:15:00.000Z',
    },
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
}

// Load sample pending data
export function loadSamplePendingData(): void {
  const records = getAllPendingRecords();
  if (records.length > 0) return;

  const samples: PendingRecord[] = [
    {
      id: generateId(),
      nomorAntrian: 'ANT-20260116-001',
      namaClient: 'Dewi Lestari',
      noHp: '085678901234',
      jenisMotor: 'Honda PCX 160',
      noPol: 'B 7890 KLM',
      warnaMotor: 'Putih',
      jumlahHelm: 2,
      tanggalKeluar: '2026-01-25',
      catatan: 'Titip mudik lebaran',
      qrCodeTandaTerima: '',
      createdAt: new Date().toISOString(),
      status: 'pending',
    },
  ];

  localStorage.setItem(PENDING_KEY, JSON.stringify(samples));
}
