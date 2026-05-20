import { useEffect, useState } from 'react';
import { PendingRecord } from '../types';
import { getPendingRecordById } from '../store';
import {
  ArrowLeft,
  Bike,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Phone,
  HardHat,
  Calendar,
  Palette,
  FileText,
  Download,
  Printer,
  AlertTriangle,
} from 'lucide-react';

interface ReceiptViewProps {
  recordId: string;
  onBack: () => void;
}

export default function ReceiptView({ recordId, onBack }: ReceiptViewProps) {
  const [record, setRecord] = useState<PendingRecord | null | undefined>(undefined);

  useEffect(() => {
    const r = getPendingRecordById(recordId);
    setRecord(r ?? null);
  }, [recordId]);

  const handlePrint = () => {
    if (!record) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Tanda Terima - ${record.nomorAntrian}</title>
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
    .qr-wrap img{width:180px;height:180px}
    .nomor{font-size:20px;font-weight:700;color:#1e40af;margin-top:10px}
    .nopol{text-align:center;padding:14px;background:linear-gradient(135deg,#fbbf24,#f59e0b);border-radius:12px;margin-bottom:16px}
    .nopol p{font-size:22px;font-weight:700;color:#1e293b;font-family:monospace;letter-spacing:2px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
    .item{background:#f8fafc;padding:10px;border-radius:8px}
    .item label{font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px}
    .item p{font-size:13px;color:#1e293b;font-weight:600;margin-top:2px}
    .status-bar{text-align:center;padding:12px;border-radius:10px;margin-bottom:16px;font-weight:600;font-size:13px}
    .status-pending{background:#fef3c7;color:#92400e;border:1px solid #fbbf24}
    .status-confirmed{background:#d1fae5;color:#065f46;border:1px solid #34d399}
    .status-cancelled{background:#fee2e2;color:#991b1b;border:1px solid #f87171}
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
        ${record.qrCodeTandaTerima ? `<img src="${record.qrCodeTandaTerima}" alt="QR Code"/>` : ''}
        <p class="nomor">${record.nomorAntrian}</p>
      </div>
      <div class="status-bar status-${record.status}">
        ${record.status === 'pending' ? '⏳ Menunggu Konfirmasi Admin' : record.status === 'confirmed' ? '✅ Sudah Dikonfirmasi' : '❌ Dibatalkan'}
      </div>
      <div class="nopol"><p>${record.noPol}</p></div>
      <div class="grid">
        <div class="item"><label>Nama</label><p>${record.namaClient}</p></div>
        <div class="item"><label>No. HP</label><p>${record.noHp}</p></div>
        <div class="item"><label>Motor</label><p>${record.jenisMotor}</p></div>
        <div class="item"><label>Warna</label><p>${record.warnaMotor || '-'}</p></div>
        <div class="item"><label>Helm</label><p>${record.jumlahHelm} buah</p></div>
        <div class="item"><label>Rencana Ambil</label><p>${new Date(record.tanggalKeluar).toLocaleDateString('id-ID')}</p></div>
      </div>
      <div class="warning">
        <p>⚠️ <strong>PENTING:</strong> Tunjukkan QR Code ini ke petugas saat pengambilan motor.</p>
      </div>
    </div>
    <div class="footer">
      <p>Registrasi: ${new Date(record.createdAt).toLocaleString('id-ID')}</p>
      <p>ParkSafe • Sistem Penitipan Motor Digital</p>
    </div>
  </div>
  <script>window.onload=function(){window.print()}</script>
</body>
</html>`);
    printWindow.document.close();
  };

  // Loading
  if (record === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Memuat data...</p>
        </div>
      </div>
    );
  }

  // Not Found
  if (!record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Data Tidak Ditemukan</h2>
          <p className="text-slate-500 text-sm mb-6">
            QR Code ini tidak valid atau data sudah dihapus dari sistem.
          </p>
          <button
            onClick={onBack}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={18} /> Kembali
          </button>
        </div>
      </div>
    );
  }

  // Status styling
  const statusConfig = {
    pending: {
      bg: 'bg-amber-50',
      border: 'border-amber-300',
      text: 'text-amber-800',
      icon: <Clock size={20} className="text-amber-600" />,
      label: 'Menunggu Konfirmasi Admin',
      desc: 'Data Anda sudah diterima. Petugas akan segera memproses.',
    },
    confirmed: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-300',
      text: 'text-emerald-800',
      icon: <CheckCircle size={20} className="text-emerald-600" />,
      label: 'Dikonfirmasi ✓',
      desc: 'Motor Anda sudah dicatat dalam sistem. Tunjukkan QR ini saat pengambilan.',
    },
    cancelled: {
      bg: 'bg-red-50',
      border: 'border-red-300',
      text: 'text-red-800',
      icon: <XCircle size={20} className="text-red-600" />,
      label: 'Dibatalkan',
      desc: 'Registrasi ini telah dibatalkan. Hubungi petugas untuk info lebih lanjut.',
    },
  };

  const sts = statusConfig[record.status];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 flex items-center justify-center">
      <div className="max-w-md w-full animate-fade-in">
        {/* Back */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Kembali</span>
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6 text-center text-white">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Bike size={28} />
            </div>
            <h1 className="text-xl font-bold">ParkSafe</h1>
            <p className="text-blue-200 text-xs mt-1">Tanda Terima Penitipan Motor</p>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Status Banner */}
            <div className={`${sts.bg} ${sts.border} border rounded-xl p-4 mb-5 flex items-start gap-3`}>
              {sts.icon}
              <div>
                <p className={`${sts.text} font-bold text-sm`}>{sts.label}</p>
                <p className={`${sts.text} text-xs opacity-80 mt-0.5`}>{sts.desc}</p>
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-slate-50 rounded-2xl p-5 text-center mb-5">
              {record.qrCodeTandaTerima ? (
                <img
                  src={record.qrCodeTandaTerima}
                  alt="QR Tanda Terima"
                  className="w-44 h-44 mx-auto mb-3"
                />
              ) : (
                <div className="w-44 h-44 mx-auto mb-3 bg-slate-200 rounded-xl flex items-center justify-center">
                  <span className="text-slate-400 text-sm">QR tidak tersedia</span>
                </div>
              )}
              <p className="text-blue-700 font-bold text-lg">{record.nomorAntrian}</p>
              <p className="text-slate-400 text-xs">Nomor Antrian</p>
            </div>

            {/* Nopol Highlight */}
            <div className="bg-gradient-to-r from-amber-400 to-yellow-400 rounded-xl p-4 text-center mb-5 shadow-sm">
              <p className="text-slate-800 font-bold text-2xl font-mono tracking-wider">
                {record.noPol}
              </p>
            </div>

            {/* Data Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <InfoItem icon={<User size={14} />} label="Nama" value={record.namaClient} />
              <InfoItem icon={<Phone size={14} />} label="No. HP" value={record.noHp} />
              <InfoItem icon={<Bike size={14} />} label="Motor" value={record.jenisMotor} />
              <InfoItem icon={<Palette size={14} />} label="Warna" value={record.warnaMotor || '-'} />
              <InfoItem icon={<HardHat size={14} />} label="Helm" value={`${record.jumlahHelm} buah`} />
              <InfoItem icon={<Calendar size={14} />} label="Rencana Ambil" value={new Date(record.tanggalKeluar).toLocaleDateString('id-ID')} />
            </div>

            {record.catatan && (
              <div className="flex items-start gap-2 mb-5 bg-slate-50 rounded-xl p-3">
                <FileText size={14} className="text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-slate-400 text-xs">Catatan</p>
                  <p className="text-slate-600 text-sm">{record.catatan}</p>
                </div>
              </div>
            )}

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
              <p className="text-amber-800 text-xs">
                <strong>⚠️ PENTING:</strong> Simpan halaman ini atau screenshot QR Code.
                Tunjukkan kepada petugas saat pengambilan motor.
              </p>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (record.qrCodeTandaTerima) {
                    const a = document.createElement('a');
                    a.href = record.qrCodeTandaTerima;
                    a.download = `TandaTerima-${record.nomorAntrian}.png`;
                    a.click();
                  }
                }}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors text-sm"
              >
                <Download size={16} />
                Download QR
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-900 transition-colors text-sm"
              >
                <Printer size={16} />
                Cetak
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-4 text-center border-t border-slate-100">
            <p className="text-slate-400 text-xs">
              Didaftarkan: {new Date(record.createdAt).toLocaleString('id-ID')}
            </p>
            <p className="text-slate-300 text-xs mt-1">
              ParkSafe • Sistem Penitipan Motor Digital
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3 flex items-start gap-2">
      <span className="text-slate-400 mt-0.5">{icon}</span>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-slate-700 font-semibold text-sm">{value}</p>
      </div>
    </div>
  );
}
