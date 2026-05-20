export type PaymentMethod = 'belum_bayar' | 'cash' | 'transfer_bca' | 'qris_ewallet';

export interface PenitipanRecord {
  id: string;
  nomorPenitipan: string;
  namaClient: string;
  noHp: string;
  jenisMotor: string;
  noPol: string;
  warnaMotor: string;
  jumlahHelm: number;
  fotoMotor: string; // base64 or URL
  tanggalMasuk: string;
  tanggalKeluar: string;
  waktuMasuk: string; // jam masuk HH:mm
  waktuKeluar: string; // jam keluar HH:mm
  jumlahJam: number; // total jam penitipan
  jumlahHari: number; // untuk display (jumlahJam / 24)
  tarifPerHari: number; // display per hari
  totalBiaya: number; // dihitung dari blok 6 jam
  status: 'aktif' | 'selesai';
  metodePembayaran: PaymentMethod;
  catatan: string;
  qrCode: string; // base64
  createdAt: string;
}

// Data dari client yang belum dikonfirmasi admin
export interface PendingRecord {
  id: string;
  nomorAntrian: string;
  namaClient: string;
  noHp: string;
  jenisMotor: string;
  noPol: string;
  warnaMotor: string;
  jumlahHelm: number;
  tanggalKeluar: string;
  catatan: string;
  qrCodeTandaTerima: string; // QR untuk client sebagai bukti registrasi
  createdAt: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export type TabType = 'dashboard' | 'tambah' | 'data' | 'qrcode' | 'antrian' | 'pengaturan' | 'deploy';

export interface DashboardStats {
  totalAktif: number;
  totalSelesai: number;
  totalMotor: number;
  pendapatanBulanIni: number;
  totalPending: number;
}

// QRIS payment settings
export interface QRISSettings {
  qrisUmum: string;       // QRIS umum (semua e-wallet)
  qrisBCA: string;        // QRIS khusus BCA
  rekeningBCA: string;    // Nomor rekening BCA
  namaRekening: string;   // Nama pemilik rekening
  namaUsaha: string;      // Nama usaha
}
