import { useState, useRef } from 'react';
import { PendingRecord, PenitipanRecord } from '../types';
import { generateQRCode } from '../qrutil';
import { 
  getNextNomorPenitipan, 
  generateId, 
  getDefaultTarif,
  deletePendingRecord,
  updatePendingRecord,
} from '../store';
import {
  Clock,
  User,
  Phone,
  Bike,
  Hash,
  HardHat,
  Calendar,
  CheckCircle,
  XCircle,
  Camera,
  Loader2,
  AlertCircle,
  FileText,
  X,
} from 'lucide-react';

interface AntrianPendingProps {
  pendingRecords: PendingRecord[];
  onConfirm: (record: PenitipanRecord) => void;
  onRefresh: () => void;
}

export default function AntrianPending({ pendingRecords, onConfirm, onRefresh }: AntrianPendingProps) {
  const [selectedPending, setSelectedPending] = useState<PendingRecord | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [fotoMotor, setFotoMotor] = useState('');
  const [fotoPreview, setFotoPreview] = useState('');
  const [additionalNote, setAdditionalNote] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const pending = pendingRecords.filter(r => r.status === 'pending');

  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 800;
        let w = img.width, h = img.height;
        if (w > MAX) { h = h * MAX / w; w = MAX; }
        if (h > MAX) { w = w * MAX / h; h = MAX; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.6);
        setFotoMotor(compressed);
        setFotoPreview(compressed);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleOpenConfirm = (record: PendingRecord) => {
    setSelectedPending(record);
    setShowConfirmModal(true);
    setFotoMotor('');
    setFotoPreview('');
    setAdditionalNote('');
  };

  const handleConfirmPenitipan = async () => {
    if (!selectedPending) return;
    if (!fotoMotor) {
      alert('Mohon ambil foto motor terlebih dahulu!');
      return;
    }

    setProcessing(true);

    const tarif = getDefaultTarif();
    const now = new Date();
    const tanggalMasuk = now.toISOString().split('T')[0];
    const waktuMasuk = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const nomorPenitipan = getNextNomorPenitipan();
    
    // Biaya akan dihitung saat selesaikan, bukan saat konfirmasi
    const record: PenitipanRecord = {
      id: generateId(),
      nomorPenitipan,
      namaClient: selectedPending.namaClient,
      noHp: selectedPending.noHp,
      jenisMotor: selectedPending.jenisMotor,
      noPol: selectedPending.noPol,
      warnaMotor: selectedPending.warnaMotor,
      jumlahHelm: selectedPending.jumlahHelm,
      fotoMotor,
      tanggalMasuk,
      tanggalKeluar: '', // Dikosongkan, diisi saat selesaikan
      waktuMasuk,
      waktuKeluar: '',
      jumlahJam: 0,
      jumlahHari: 0,
      tarifPerHari: tarif,
      totalBiaya: 0,
      status: 'aktif',
      metodePembayaran: 'belum_bayar',
      catatan: selectedPending.catatan + (additionalNote ? `\n[Admin] ${additionalNote}` : ''),
      qrCode: '',
      createdAt: new Date().toISOString(),
    };

    // Generate QR
    const qr = await generateQRCode(record);
    record.qrCode = qr;

    // Update pending status
    updatePendingRecord({ ...selectedPending, status: 'confirmed' });

    // Save confirmed record
    onConfirm(record);
    
    setProcessing(false);
    setShowConfirmModal(false);
    setSelectedPending(null);
    onRefresh();
  };

  const handleRejectPending = (record: PendingRecord) => {
    if (!confirm(`Tolak registrasi dari ${record.namaClient}?`)) return;
    updatePendingRecord({ ...record, status: 'cancelled' });
    onRefresh();
  };

  const handleDeletePending = (id: string) => {
    if (!confirm('Hapus data antrian ini?')) return;
    deletePendingRecord(id);
    onRefresh();
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Antrian Registrasi</h2>
        <p className="text-white/50 text-sm mt-1">Data registrasi dari client yang perlu dikonfirmasi</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-5">
        {[
          { label: 'Menunggu', val: pending.length, icon: <Clock size={16} />, cls: 'bg-amber-500/20 text-amber-400' },
          { label: 'Konfirmasi', val: pendingRecords.filter(r => r.status === 'confirmed').length, icon: <CheckCircle size={16} />, cls: 'bg-emerald-500/20 text-emerald-400' },
          { label: 'Ditolak', val: pendingRecords.filter(r => r.status === 'cancelled').length, icon: <XCircle size={16} />, cls: 'bg-red-500/20 text-red-400' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${s.cls.split(' ')[0]}`}>
                <span className={s.cls.split(' ')[1]}>{s.icon}</span>
              </div>
              <div className="min-w-0">
                <p className="text-white/50 text-xs truncate">{s.label}</p>
                <p className="text-white font-bold text-lg sm:text-xl">{s.val}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending List */}
      {pending.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Clock size={48} className="text-white/15 mx-auto mb-3" />
          <p className="text-white/40">Tidak ada antrian registrasi</p>
          <p className="text-white/20 text-sm mt-1">Data dari client akan muncul di sini</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((record) => (
            <div
              key={record.id}
              className="glass-card rounded-xl p-4 hover:border-amber-500/30 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">
                      {record.nomorAntrian}
                    </span>
                    <span className="text-white/30 text-xs">
                      {new Date(record.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-white/30" />
                      <div>
                        <p className="text-white/40 text-xs">Nama</p>
                        <p className="text-white font-medium">{record.namaClient}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-white/30" />
                      <div>
                        <p className="text-white/40 text-xs">No HP</p>
                        <p className="text-white/70">{record.noHp}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bike size={14} className="text-white/30" />
                      <div>
                        <p className="text-white/40 text-xs">Motor</p>
                        <p className="text-white/70">{record.jenisMotor}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Hash size={14} className="text-white/30" />
                      <div>
                        <p className="text-white/40 text-xs">No Polisi</p>
                        <p className="text-white font-mono font-bold">{record.noPol}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-sm">
                    <span className="text-white/40">
                      <HardHat size={14} className="inline mr-1" />
                      {record.jumlahHelm} helm
                    </span>
                    <span className="text-white/40">
                      <Calendar size={14} className="inline mr-1" />
                      Rencana ambil: {new Date(record.tanggalKeluar).toLocaleDateString('id-ID')}
                    </span>
                    {record.warnaMotor && (
                      <span className="text-white/40">Warna: {record.warnaMotor}</span>
                    )}
                  </div>

                  {record.catatan && (
                    <p className="mt-2 text-white/40 text-sm italic">"{record.catatan}"</p>
                  )}
                </div>

                <div className="flex gap-2 sm:flex-col sm:ml-4 sm:shrink-0">
                  <button
                    onClick={() => handleOpenConfirm(record)}
                    className="btn-success text-xs sm:text-sm py-2 px-3 sm:px-4 flex-1 sm:flex-initial flex items-center justify-center gap-1"
                  >
                    <CheckCircle size={14} />
                    Konfirmasi
                  </button>
                  <button
                    onClick={() => handleRejectPending(record)}
                    className="btn-danger text-xs sm:text-sm py-2 px-3 sm:px-4 flex-1 sm:flex-initial flex items-center justify-center gap-1"
                  >
                    <XCircle size={14} />
                    Tolak
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* History Section */}
      {pendingRecords.filter(r => r.status !== 'pending').length > 0 && (
        <div className="mt-8">
          <h3 className="text-white/70 font-semibold mb-4">Riwayat Antrian</h3>
          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/50 text-left border-b border-white/10">
                  <th className="px-4 py-3 font-medium">No. Antrian</th>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">No Pol</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {pendingRecords.filter(r => r.status !== 'pending').slice(0, 10).map((r) => (
                  <tr key={r.id} className="table-row border-b border-white/5">
                    <td className="px-4 py-3 text-amber-400 font-mono text-xs">{r.nomorAntrian}</td>
                    <td className="px-4 py-3 text-white/70">{r.namaClient}</td>
                    <td className="px-4 py-3 text-white/70 font-mono">{r.noPol}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        r.status === 'confirmed'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {r.status === 'confirmed' ? '✓ Dikonfirmasi' : '✗ Ditolak'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs">
                      {new Date(r.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDeletePending(r.id)}
                        className="text-white/30 hover:text-red-400 transition-colors"
                      >
                        <XCircle size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && selectedPending && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/10">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <CheckCircle size={20} className="text-emerald-400" />
                Konfirmasi Penitipan
              </h3>
              <button 
                onClick={() => setShowConfirmModal(false)} 
                className="text-white/50 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              {/* Client Info */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="text-white/70 text-sm font-semibold mb-3">Data dari Client</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-white/40">Nama</p>
                    <p className="text-white font-medium">{selectedPending.namaClient}</p>
                  </div>
                  <div>
                    <p className="text-white/40">No HP</p>
                    <p className="text-white/70">{selectedPending.noHp}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Motor</p>
                    <p className="text-white/70">{selectedPending.jenisMotor} ({selectedPending.warnaMotor || '-'})</p>
                  </div>
                  <div>
                    <p className="text-white/40">No Polisi</p>
                    <p className="text-white font-mono font-bold">{selectedPending.noPol}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Helm</p>
                    <p className="text-white/70">{selectedPending.jumlahHelm} buah</p>
                  </div>
                  <div>
                    <p className="text-white/40">Rencana Ambil</p>
                    <p className="text-white/70">{new Date(selectedPending.tanggalKeluar).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
              </div>

              {/* Foto Motor - REQUIRED */}
              <div>
                <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
                  <Camera size={14} /> Foto Motor <span className="text-red-400">*</span>
                </label>
                <div className="flex items-start gap-4">
                  <div
                    onClick={() => fileRef.current?.click()}
                    className={`w-full h-36 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors overflow-hidden ${
                      fotoPreview ? 'border-emerald-500/50' : 'border-white/20 hover:border-blue-500/50'
                    }`}
                  >
                    {fotoPreview ? (
                      <img src={fotoPreview} alt="Foto Motor" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center">
                        <Camera size={32} className="text-white/30 mx-auto mb-2" />
                        <span className="text-white/30 text-sm">Klik untuk ambil foto motor</span>
                        <p className="text-white/20 text-xs mt-1">Wajib diisi sebelum konfirmasi</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFoto}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Additional Note */}
              <div>
                <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
                  <FileText size={14} /> Catatan Admin (opsional)
                </label>
                <textarea
                  value={additionalNote}
                  onChange={(e) => setAdditionalNote(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 resize-none"
                  rows={2}
                  placeholder="Tambah catatan jika perlu..."
                />
              </div>

              {/* Info */}
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-2">
                <AlertCircle size={16} className="text-blue-400 mt-0.5 shrink-0" />
                <div className="text-sm text-blue-400/80">
                  <p>Setelah konfirmasi:</p>
                  <ul className="list-disc list-inside mt-1 text-xs">
                    <li>Data akan masuk ke sistem penitipan</li>
                    <li>QR Code resmi akan dibuat</li>
                    <li>Biaya dihitung otomatis dari tarif yang berlaku</li>
                  </ul>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white/70 font-semibold hover:bg-white/15 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleConfirmPenitipan}
                  disabled={processing || !fotoMotor}
                  className="flex-1 btn-success flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {processing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <CheckCircle size={18} />
                  )}
                  {processing ? 'Memproses...' : 'Konfirmasi & Simpan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
