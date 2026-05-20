import QRCode from 'qrcode';
import { PenitipanRecord, PendingRecord } from './types';

// Helper untuk mendapatkan base URL yang benar
// Menangani: localhost dev, GAS deploy, atau hosting lainnya
function getBaseUrl(): string {
  const loc = window.location;
  // Hapus query params & hash yang ada
  return loc.origin + loc.pathname;
}

// ====================================================
// 1. QR Registrasi: untuk dipasang di lokasi penitipan
//    → Client scan → buka halaman registrasi
// ====================================================
export async function generateRegistrationQR(): Promise<string> {
  const url = getBaseUrl() + '?mode=register';

  try {
    return await QRCode.toDataURL(url, {
      width: 400,
      margin: 2,
      color: { dark: '#059669', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    });
  } catch (err) {
    console.error('Registration QR error:', err);
    return '';
  }
}

export function getRegistrationUrl(): string {
  return getBaseUrl() + '?mode=register';
}

// ====================================================
// 2. QR Tanda Terima: diberikan ke client setelah daftar
//    → Scan QR → buka halaman receipt / status
//    → Juga bisa di-scan admin untuk verifikasi
// ====================================================
export async function generateTandaTerimaQR(record: PendingRecord): Promise<string> {
  // QR berisi URL ke halaman receipt
  const url = getBaseUrl() + '?mode=receipt&id=' + record.id;

  try {
    return await QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: { dark: '#1e40af', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    });
  } catch (err) {
    console.error('Tanda terima QR error:', err);
    return '';
  }
}

// ====================================================
// 3. QR Penitipan Resmi: setelah admin konfirmasi
//    → Berisi URL ke halaman detail penitipan
//    → Untuk verifikasi saat pengambilan motor
// ====================================================
export async function generateQRCode(record: PenitipanRecord): Promise<string> {
  const url = getBaseUrl() + '?mode=verify&id=' + record.id;

  try {
    return await QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: { dark: '#1e293b', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    });
  } catch (err) {
    console.error('QR Code error:', err);
    return '';
  }
}
