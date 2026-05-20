import { useState } from 'react';
import { PendingRecord } from '../types';
import { getNextNomorAntrian, generateId, savePendingRecord } from '../store';
import { generateTandaTerimaQR } from '../qrutil';
import {
  User,
  Phone,
  Bike,
  Hash,
  Palette,
  HardHat,
  Calendar,
  FileText,
  Send,
  Loader2,
  CheckCircle,
  ArrowLeft,
  QrCode,
  Download,
  Printer,
  Share2,
} from 'lucide-react';

interface ClientFormProps {
  onBack: () => void;
}

export default function ClientForm({ onBack }: ClientFormProps) {
  const [form, setForm] = useState({
    namaClient: '',
    noHp: '',
    jenisMotor: '',
    noPol: '',
    warnaMotor: '',
    jumlahHelm: 1,
    tanggalKeluar: '',
    catatan: '',
  });
  const [loading, setLoading] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<PendingRecord | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'jumlahHelm' ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.namaClient || !form.noHp || !form.jenisMotor || !form.noPol || !form.tanggalKeluar) {
      alert('Mohon isi semua field yang wajib!');
      return;
    }
    setLoading(true);

    const nomorAntrian = getNextNomorAntrian();
    const record: PendingRecord = {
      id: generateId(),
      nomorAntrian,
      namaClient: form.namaClient,
      noHp: form.noHp,
      jenisMotor: form.jenisMotor,
      noPol: form.noPol.toUpperCase(),
      warnaMotor: form.warnaMotor,
      jumlahHelm: form.jumlahHelm,
      tanggalKeluar: form.tanggalKeluar,
      catatan: form.catatan,
      qrCodeTandaTerima: '',
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    // Generate QR — berisi URL ke halaman receipt
    const qr = await generateTandaTerimaQR(record);
    record.qrCodeTandaTerima = qr;

    // Simpan ke pending
    savePendingRecord(record);

    setLoading(false);
    setSubmittedRecord(record);
  };

  // Fungsi untuk mendapatkan link receipt
  const getReceiptUrl = (id: string) => {
    const base = window.location.origin + window.location.pathname;
    return `${base}?mode=receipt&id=${id}`;
  };

  const handlePrint = () => {
    if (!submittedRecord) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const receiptUrl = getReceiptUrl(submittedRecord.id);
    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Tanda Terima - ${submittedRecord.nomorAntrian}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;padding:20px;background:#f8fafc}
    .card{max-width:400px;margin:0 auto;background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.1);overflow:hidden}
    .header{background:linear-gradient(135deg,#1e40af,#3b82f6);color:#fff;padding:24px;text-align:center}
    .header h1{font-size:22px;margin-bottom:4px}
    .header p{opacity:.8;font-size:12px}
    .badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 16px;border-radius:20px;font-size:11px;margin-top:8px;font-weight:600}
    .content{padding:24px}
    .qr-wrap{text-align:center;padding:20px;background:#f1f5f9;border-radius:12px;margin-bottom:20px}
    .qr-wrap img{width:200px;height:200px}
    .nomor{font-size:20px;font-weight:700;color:#1e40af;margin-top:12px}
    .scan-hint{font-size:10px;color:#94a3b8;margin-top:6px}
    .nopol{text-align:center;padding:14px;background:linear-gradient(135deg,#fbbf24,#f59e0b);border-radius:12px;margin-bottom:16px}
    .nopol p{font-size:22px;font-weight:700;color:#1e293b;font-family:monospace;letter-spacing:2px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
    .item{background:#f8fafc;padding:10px;border-radius:8px}
    .item label{font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px}
    .item p{font-size:13px;color:#1e293b;font-weight:600;margin-top:2px}
    .warning{background:#fffbeb;border:1px solid #fbbf24;border-radius:8px;padding:12px;margin-bottom:16px}
    .warning p{font-size:11px;color:#92400e}
    .footer{text-align:center;padding:16px;background:#f8fafc;border-top:1px dashed #e2e8f0}
    .footer p{font-size:10px;color:#94a3b8;line-height:1.6}
    @media print{body{padding:0;background:#fff}.card{box-shadow:none}}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>🏍️ ParkSafe</h1>
      <p>Sistem Penitipan Motor</p>
      <span class="badge">TANDA TERIMA PENITIPAN</span>
    </div>
    <div class="content">
      <div class="qr-wrap">
        ${submittedRecord.qrCodeTandaTerima ? `<img src="${submittedRecord.qrCodeTandaTerima}" alt="QR Code"/>` : ''}
        <p class="nomor">${submittedRecord.nomorAntrian}</p>
        <p class="scan-hint">Scan QR untuk cek status penitipan</p>
      </div>
      <div class="nopol"><p>${submittedRecord.noPol}</p></div>
      <div class="grid">
        <div class="item"><label>Nama</label><p>${submittedRecord.namaClient}</p></div>
        <div class="item"><label>No. HP</label><p>${submittedRecord.noHp}</p></div>
        <div class="item"><label>Motor</label><p>${submittedRecord.jenisMotor}</p></div>
        <div class="item"><label>Warna</label><p>${submittedRecord.warnaMotor || '-'}</p></div>
        <div class="item"><label>Helm</label><p>${submittedRecord.jumlahHelm} buah</p></div>
        <div class="item"><label>Rencana Ambil</label><p>${new Date(submittedRecord.tanggalKeluar).toLocaleDateString('id-ID')}</p></div>
      </div>
      <div class="warning">
        <p>⚠️ <strong>PENTING:</strong> Simpan tanda terima ini. Tunjukkan QR Code ke petugas saat pengambilan motor.</p>
      </div>
    </div>
    <div class="footer">
      <p>Registrasi: ${new Date(submittedRecord.createdAt).toLocaleString('id-ID')}</p>
      <p>Status: Menunggu Konfirmasi Admin</p>
      <p style="margin-top:4px;font-size:9px;color:#cbd5e1;word-break:break-all">${receiptUrl}</p>
    </div>
  </div>
  <script>window.onload=function(){window.print()}</script>
</body>
</html>`);
    printWindow.document.close();
  };

  const handleShare = async () => {
    if (!submittedRecord) return;
    const url = getReceiptUrl(submittedRecord.id);
    const shareData = {
      title: 'Tanda Terima ParkSafe',
      text: `Tanda Terima Penitipan Motor\n${submittedRecord.nomorAntrian}\n${submittedRecord.noPol}`,
      url,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      alert('Link tanda terima disalin!');
    }
  };

  // ====================== SUCCESS SCREEN ======================
  if (submittedRecord) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 flex items-center justify-center">
        <div className="max-w-md w-full animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-8 text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-1">Registrasi Berhasil!</h2>
              <p className="text-white/80 text-sm">Simpan QR Code di bawah sebagai tanda terima</p>
            </div>

            <div className="p-6">
              {/* QR Code */}
              <div className="bg-slate-50 rounded-2xl p-5 text-center mb-5">
                {submittedRecord.qrCodeTandaTerima ? (
                  <img
                    src={submittedRecord.qrCodeTandaTerima}
                    alt="QR Tanda Terima"
                    className="w-52 h-52 mx-auto mb-3"
                  />
                ) : (
                  <div className="w-52 h-52 mx-auto mb-3 bg-slate-200 rounded-xl flex items-center justify-center">
                    <QrCode size={48} className="text-slate-400" />
                  </div>
                )}
                <p className="text-blue-700 font-bold text-xl">{submittedRecord.nomorAntrian}</p>
                <p className="text-slate-400 text-xs mt-1">Scan QR ini untuk lihat status & detail</p>
              </div>

              {/* Nopol */}
              <div className="bg-gradient-to-r from-amber-400 to-yellow-400 rounded-xl p-3 text-center mb-5">
                <p className="text-slate-800 font-bold text-xl font-mono tracking-wider">
                  {submittedRecord.noPol}
                </p>
              </div>

              {/* Info */}
              <div className="space-y-2.5 mb-5">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-400 text-sm">Nama</span>
                  <span className="font-semibold text-slate-800 text-sm">{submittedRecord.namaClient}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-400 text-sm">Motor</span>
                  <span className="font-semibold text-slate-800 text-sm">{submittedRecord.jenisMotor}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-400 text-sm">Warna</span>
                  <span className="text-slate-600 text-sm">{submittedRecord.warnaMotor || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-400 text-sm">Helm</span>
                  <span className="text-slate-600 text-sm">{submittedRecord.jumlahHelm} buah</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-400 text-sm">Rencana Ambil</span>
                  <span className="font-semibold text-slate-800 text-sm">
                    {new Date(submittedRecord.tanggalKeluar).toLocaleDateString('id-ID', {
                      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
                <p className="text-amber-800 text-sm font-medium mb-1">⚠️ Penting</p>
                <ul className="text-amber-700 text-xs space-y-1 list-disc list-inside">
                  <li>Screenshot atau cetak halaman ini</li>
                  <li>Tunjukkan QR Code ke petugas saat ambil motor</li>
                  <li>QR dapat di-scan untuk melihat status terkini</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    if (submittedRecord.qrCodeTandaTerima) {
                      const a = document.createElement('a');
                      a.href = submittedRecord.qrCodeTandaTerima;
                      a.download = `TandaTerima-${submittedRecord.nomorAntrian}.png`;
                      a.click();
                    }
                  }}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
                >
                  <Download size={18} />
                  <span className="text-xs">Download</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-900 transition-colors"
                >
                  <Printer size={18} />
                  <span className="text-xs">Cetak</span>
                </button>
                <button
                  onClick={handleShare}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <Share2 size={18} />
                  <span className="text-xs">Bagikan</span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 px-6 py-4 text-center border-t border-slate-100">
              <p className="text-slate-400 text-xs">
                Status: <span className="text-amber-600 font-semibold">Menunggu Konfirmasi Petugas</span>
              </p>
              <button
                onClick={onBack}
                className="mt-3 text-blue-600 text-sm font-medium hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <ArrowLeft size={14} /> Kembali ke Beranda
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ====================== FORM ======================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
      {/* Header */}
      <div className="max-w-lg mx-auto pt-4 pb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Kembali</span>
        </button>

        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Bike size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Registrasi Penitipan</h1>
          <p className="text-white/60 text-sm">Isi data Anda untuk menitipkan motor</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-lg mx-auto pb-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-6 space-y-5">
          {/* Nama */}
          <div>
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
              <User size={14} /> Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="namaClient"
              value={form.namaClient}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
              placeholder="Masukkan nama lengkap Anda"
              required
            />
          </div>

          {/* No HP */}
          <div>
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
              <Phone size={14} /> Nomor WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="noHp"
              value={form.noHp}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
              placeholder="08xxxxxxxxxx"
              required
            />
          </div>

          {/* Jenis Motor */}
          <div>
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
              <Bike size={14} /> Jenis Motor <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="jenisMotor"
              value={form.jenisMotor}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
              placeholder="Contoh: Honda Vario 160"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* No Pol */}
            <div>
              <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
                <Hash size={14} /> No. Polisi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="noPol"
                value={form.noPol}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors uppercase text-slate-800"
                placeholder="B 1234 XYZ"
                required
              />
            </div>

            {/* Warna */}
            <div>
              <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
                <Palette size={14} /> Warna Motor
              </label>
              <input
                type="text"
                name="warnaMotor"
                value={form.warnaMotor}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
                placeholder="Hitam"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Jumlah Helm */}
            <div>
              <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
                <HardHat size={14} /> Jumlah Helm
              </label>
              <select
                name="jumlahHelm"
                value={form.jumlahHelm}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
              >
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} helm</option>
                ))}
              </select>
            </div>

            {/* Tanggal Keluar */}
            <div>
              <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
                <Calendar size={14} /> Rencana Ambil <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="tanggalKeluar"
                value={form.tanggalKeluar}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-slate-800"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label className="flex items-center gap-2 text-slate-600 text-sm font-medium mb-2">
              <FileText size={14} /> Catatan (opsional)
            </label>
            <textarea
              name="catatan"
              value={form.catatan}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors resize-none text-slate-800"
              rows={3}
              placeholder="Catatan tambahan jika ada..."
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex gap-3">
              <QrCode size={20} className="text-blue-600 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Setelah submit:</p>
                <ul className="text-xs space-y-0.5 text-blue-700">
                  <li>• Anda mendapat QR Code tanda terima</li>
                  <li>• QR bisa di-scan untuk cek status penitipan</li>
                  <li>• Tunjukkan QR saat pengambilan motor</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
            {loading ? 'Memproses...' : 'Daftar Penitipan'}
          </button>
        </form>

        <p className="text-center text-white/30 text-xs mt-6 px-4">
          Dengan mendaftar, Anda menyetujui syarat dan ketentuan yang berlaku.
          Data Anda akan diverifikasi oleh petugas.
        </p>
      </div>
    </div>
  );
}
