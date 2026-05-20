import { useEffect, useState } from 'react';
import { PenitipanRecord } from '../types';
import { getAllRecords } from '../store';
import {
  ArrowLeft,
  Bike,
  CheckCircle,
  User,
  Phone,
  HardHat,
  Calendar,
  Palette,
  DollarSign,
  AlertTriangle,
  ShieldCheck,
  Clock,
} from 'lucide-react';

interface VerifyViewProps {
  recordId: string;
  onBack: () => void;
}

export default function VerifyView({ recordId, onBack }: VerifyViewProps) {
  const [record, setRecord] = useState<PenitipanRecord | null | undefined>(undefined);

  useEffect(() => {
    const all = getAllRecords();
    const found = all.find(r => r.id === recordId);
    setRecord(found ?? null);
  }, [recordId]);

  // Loading
  if (record === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Memverifikasi...</p>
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
            QR Code tidak valid atau data sudah dihapus.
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

  const isAktif = record.status === 'aktif';
  const sisaJam = Math.max(0, Math.ceil(
    (new Date(`${record.tanggalKeluar}T${record.waktuKeluar || '12:00'}`).getTime() - Date.now()) / (1000 * 60 * 60)
  ));
  const sisaHari = Math.floor(sisaJam / 24);
  const sisaJamMod = sisaJam % 24;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 flex items-center justify-center">
      <div className="max-w-md w-full animate-fade-in">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Kembali</span>
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className={`px-6 py-6 text-center text-white ${
            isAktif
              ? 'bg-gradient-to-r from-emerald-600 to-green-600'
              : 'bg-gradient-to-r from-slate-600 to-slate-700'
          }`}>
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-3">
              {isAktif ? <ShieldCheck size={32} /> : <CheckCircle size={32} />}
            </div>
            <h1 className="text-xl font-bold">
              {isAktif ? 'Penitipan Aktif ✓' : 'Penitipan Selesai'}
            </h1>
            <p className="text-white/80 text-xs mt-1">Verifikasi data penitipan motor</p>
          </div>

          <div className="p-6">
            {/* Nomor Penitipan */}
            <div className="bg-blue-50 rounded-xl p-3 text-center mb-4">
              <p className="text-blue-400 text-xs font-medium">Nomor Penitipan</p>
              <p className="text-blue-700 font-bold text-lg font-mono">{record.nomorPenitipan}</p>
            </div>

            {/* Nopol */}
            <div className="bg-gradient-to-r from-amber-400 to-yellow-400 rounded-xl p-4 text-center mb-5 shadow-sm">
              <p className="text-slate-800 font-bold text-2xl font-mono tracking-wider">
                {record.noPol}
              </p>
            </div>

            {/* Foto Motor */}
            {record.fotoMotor && (
              <div className="rounded-xl overflow-hidden mb-5 border border-slate-200">
                <img src={record.fotoMotor} alt="Foto Motor" className="w-full h-44 object-cover" />
              </div>
            )}

            {/* QR Code */}
            {record.qrCode && (
              <div className="bg-slate-50 rounded-xl p-4 text-center mb-5">
                <img src={record.qrCode} alt="QR Code" className="w-36 h-36 mx-auto" />
              </div>
            )}

            {/* Status + Sisa Waktu */}
            {isAktif && (
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                  <ShieldCheck size={20} className="text-emerald-500 mx-auto mb-1" />
                  <p className="text-emerald-700 font-bold text-sm">AKTIF</p>
                </div>
                <div className={`rounded-xl p-3 text-center border ${
                  sisaJam <= 24
                    ? 'bg-red-50 border-red-200'
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <Clock size={20} className={`mx-auto mb-1 ${sisaJam <= 24 ? 'text-red-500' : 'text-blue-500'}`} />
                  <p className={`font-bold text-sm ${sisaJam <= 24 ? 'text-red-700' : 'text-blue-700'}`}>
                    {sisaHari > 0 ? `${sisaHari} hari` : ''} {sisaJamMod > 0 ? `${sisaJamMod} jam` : ''} lagi
                  </p>
                </div>
              </div>
            )}

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <InfoItem icon={<User size={14} />} label="Nama" value={record.namaClient} />
              <InfoItem icon={<Phone size={14} />} label="No. HP" value={record.noHp || '-'} />
              <InfoItem icon={<Bike size={14} />} label="Motor" value={record.jenisMotor} />
              <InfoItem icon={<Palette size={14} />} label="Warna" value={record.warnaMotor || '-'} />
              <InfoItem icon={<HardHat size={14} />} label="Helm" value={`${record.jumlahHelm} buah`} />
              <InfoItem
                icon={<Calendar size={14} />}
                label="Periode"
                value={`${new Date(record.tanggalMasuk).toLocaleDateString('id-ID')} – ${new Date(record.tanggalKeluar).toLocaleDateString('id-ID')}`}
              />
            </div>

            {/* Biaya */}
            <div className="bg-slate-50 rounded-xl p-4 mb-5">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign size={16} className="text-slate-400" />
                <p className="text-slate-500 text-xs font-medium">Rincian Biaya</p>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{record.jumlahHari} hari × Rp {record.tarifPerHari.toLocaleString('id-ID')}</span>
                <span className="text-slate-800 font-bold">
                  Rp {record.totalBiaya.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Info */}
            {isAktif && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <p className="text-emerald-800 text-xs">
                  <strong>✅ DATA VALID</strong> — Motor terdaftar dalam sistem ParkSafe.
                  Tunjukkan QR Code ini ke petugas untuk pengambilan motor.
                </p>
              </div>
            )}
            {!isAktif && (
              <div className="bg-slate-100 border border-slate-200 rounded-xl p-4">
                <p className="text-slate-600 text-xs">
                  Motor sudah diambil. Penitipan selesai.
                </p>
              </div>
            )}
          </div>

          <div className="bg-slate-50 px-6 py-4 text-center border-t border-slate-100">
            <p className="text-slate-300 text-xs">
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
      <div className="min-w-0">
        <p className="text-slate-400 text-xs">{label}</p>
        <p className="text-slate-700 font-semibold text-sm break-words">{value}</p>
      </div>
    </div>
  );
}
