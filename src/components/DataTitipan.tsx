import { useState } from 'react';
import { PenitipanRecord, PaymentMethod } from '../types';
import { generateQRCode } from '../qrutil';
import { formatDurasi, hitungJam, hitungBiaya, formatRingkasanBiaya, generateWhatsAppURL, getQRISSettings } from '../store';
import {
  Search,
  CheckCircle,
  Eye,
  QrCode,
  Trash2,
  X,
  Bike,
  User,
  Calendar,
  HardHat,
  Hash,
  FileText,
  Download,
  MessageCircle,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
} from 'lucide-react';
import React from 'react';

interface DataTitipanProps {
  records: PenitipanRecord[];
  onUpdate: (record: PenitipanRecord) => void;
  onDelete: (id: string) => void;
}

export default function DataTitipan({ records, onUpdate, onDelete }: DataTitipanProps) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'semua' | 'aktif' | 'selesai'>('semua');
  const [selectedRecord, setSelectedRecord] = useState<PenitipanRecord | null>(null);
  const [showQR, setShowQR] = useState<PenitipanRecord | null>(null);
  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentRecord, setPaymentRecord] = useState<PenitipanRecord | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('cash');
  const [showQRISModal, setShowQRISModal] = useState(false);
  const [qrisType] = useState<'umum' | 'bca'>('umum');

  const filtered = records
    .filter((r) => {
      if (filterStatus !== 'semua' && r.status !== filterStatus) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          r.namaClient.toLowerCase().includes(s) ||
          r.noPol.toLowerCase().includes(s) ||
          r.nomorPenitipan.toLowerCase().includes(s) ||
          r.jenisMotor.toLowerCase().includes(s)
        );
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Open payment modal instead of direct confirm
  const openPaymentModal = (record: PenitipanRecord) => {
    setPaymentRecord(record);
    setSelectedPayment('cash');
    setShowPaymentModal(true);
  };

  const handleConfirmSelesai = async () => {
    if (!paymentRecord) return;
    const record = paymentRecord;

    const now = new Date();
    const tanggalKeluar = now.toISOString().split('T')[0];
    const waktuKeluar = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const jumlahJam = hitungJam(record.tanggalMasuk, record.waktuMasuk, tanggalKeluar, waktuKeluar);
    const totalBiaya = hitungBiaya(jumlahJam);
    const durasi = formatDurasi(jumlahJam);

    const updated = {
      ...record,
      status: 'selesai' as const,
      tanggalKeluar,
      waktuKeluar,
      jumlahJam,
      jumlahHari: durasi.hari,
      totalBiaya,
      metodePembayaran: selectedPayment,
    };

    const qr = await generateQRCode(updated);
    updated.qrCode = qr;
    onUpdate(updated);
    setShowPaymentModal(false);
    setPaymentRecord(null);
  };

  const handleKirimWhatsApp = (record: PenitipanRecord) => {
    const qris = getQRISSettings();
    const url = generateWhatsAppURL(record, qris);
    window.open(url, '_blank');
  };

  const handleDelete = (id: string) => {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    onDelete(id);
    setSelectedRecord(null);
  };

  const handleShowQR = async (record: PenitipanRecord) => {
    if (!record.qrCode) {
      const qr = await generateQRCode(record);
      record.qrCode = qr;
      onUpdate(record);
    }
    setShowQR(record);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Data Titipan Motor</h2>
        <p className="text-white/50 text-sm mt-1">Kelola semua data penitipan</p>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3 mb-5">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, nopol, atau nomor titipan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 text-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['semua', 'aktif', 'selesai'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                filterStatus === s
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white/10 text-white/50'
              }`}
            >
              {s === 'semua' ? '📋' : s === 'aktif' ? '🟢' : '✅'} {s.charAt(0).toUpperCase() + s.slice(1)} ({
                s === 'semua' ? records.length : records.filter(r => r.status === s).length
              })
            </button>
          ))}
        </div>
      </div>

      {/* Data — Mobile Cards + Desktop Table */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <Bike size={44} className="text-white/15 mx-auto mb-3" />
          <p className="text-white/30 text-sm">Tidak ada data ditemukan</p>
        </div>
      ) : (
        <>
          {/* ===== MOBILE CARDS ===== */}
          <div className="md:hidden space-y-3">
            {filtered.map((r) => (
              <div key={r.id} className="mobile-card">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-semibold text-sm truncate">{r.namaClient}</p>
                    <p className="text-blue-400 font-mono text-xs">{r.nomorPenitipan}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ml-2 ${
                    r.status === 'aktif' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                  }`}>{r.status === 'aktif' ? '● Aktif' : '✓ Selesai'}</span>
                </div>

                <div className="bg-gradient-to-r from-amber-400/90 to-yellow-400/90 rounded-lg px-3 py-1.5 mb-2 text-center">
                  <p className="text-slate-800 font-bold font-mono text-sm tracking-wider">{r.noPol}</p>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs mb-2">
                  <div><span className="text-white/40">Motor:</span> <span className="text-white/70">{r.jenisMotor}</span></div>
                  <div><span className="text-white/40">Helm:</span> <span className="text-white/70">{r.jumlahHelm}</span></div>
                  <div><span className="text-white/40">Masuk:</span> <span className="text-white/70">{new Date(r.tanggalMasuk).toLocaleDateString('id-ID')} {r.waktuMasuk}</span></div>
                  <div>
                    {r.tanggalKeluar ? (
                      <><span className="text-white/40">Durasi:</span> <span className="text-amber-400 font-semibold">{formatDurasi(r.jumlahJam || 0).text}</span></>
                    ) : (
                      <span className="text-emerald-400 font-semibold">Berjalan...</span>
                    )}
                  </div>
                </div>

                {r.totalBiaya > 0 && (
                  <div className="flex items-center justify-between text-xs mb-2 p-2 rounded-lg bg-white/5">
                    <span className="text-white/50">Total:</span>
                    <span className="text-emerald-400 font-bold">Rp {r.totalBiaya.toLocaleString('id-ID')}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1.5 pt-1 border-t border-white/5">
                  <button onClick={() => setSelectedRecord(r)} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium">
                    <Eye size={14} /> Detail
                  </button>
                  <button onClick={() => handleShowQR(r)} className="p-2 rounded-lg bg-purple-500/10 text-purple-400"><QrCode size={14} /></button>
                  {r.noHp && <button onClick={() => handleKirimWhatsApp(r)} className="p-2 rounded-lg bg-green-500/10 text-green-400"><MessageCircle size={14} /></button>}
                  {r.status === 'aktif' && (
                    <button onClick={() => openPaymentModal(r)} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium">
                      <CheckCircle size={14} /> Selesai
                    </button>
                  )}
                  <button onClick={() => handleDelete(r.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>

          {/* ===== DESKTOP TABLE ===== */}
          <div className="hidden md:block glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/50 text-left border-b border-white/10">
                    <th className="px-4 py-3 font-medium">No. Titipan</th>
                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                    <th className="px-4 py-3 font-medium">Motor / NoPol</th>
                    <th className="px-4 py-3 font-medium">Periode</th>
                    <th className="px-4 py-3 font-medium">Biaya</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="table-row border-b border-white/5">
                      <td className="px-4 py-3 text-blue-400 font-mono text-xs">{r.nomorPenitipan}</td>
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{r.namaClient}</p>
                        <p className="text-white/40 text-xs">{r.noHp}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-white/70">{r.jenisMotor}</p>
                        <p className="text-white/80 font-mono text-xs font-bold">{r.noPol}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="text-white/70">{new Date(r.tanggalMasuk).toLocaleDateString('id-ID')} {r.waktuMasuk}</p>
                        {r.tanggalKeluar ? (
                          <p className="text-amber-400 font-medium">{formatDurasi(r.jumlahJam || 0).text}</p>
                        ) : (
                          <p className="text-emerald-400">Berjalan...</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-white/70 text-sm">
                        {r.totalBiaya > 0 ? `Rp ${r.totalBiaya.toLocaleString('id-ID')}` : '-'}
                        {r.metodePembayaran && r.metodePembayaran !== 'belum_bayar' && (
                          <span className="block text-xs mt-0.5 text-white/40">
                            {r.metodePembayaran === 'cash' ? '💵 Tunai' : r.metodePembayaran === 'transfer_bca' ? '🏦 BCA' : '📱 QRIS'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          r.status === 'aktif' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                        }`}>{r.status === 'aktif' ? '● Aktif' : '✓ Selesai'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => setSelectedRecord(r)} className="p-1.5 rounded-lg hover:bg-blue-500/20 text-blue-400"><Eye size={16} /></button>
                          <button onClick={() => handleShowQR(r)} className="p-1.5 rounded-lg hover:bg-purple-500/20 text-purple-400"><QrCode size={16} /></button>
                          {r.noHp && <button onClick={() => handleKirimWhatsApp(r)} className="p-1.5 rounded-lg hover:bg-green-500/20 text-green-400"><MessageCircle size={16} /></button>}
                          {r.status === 'aktif' && <button onClick={() => openPaymentModal(r)} className="p-1.5 rounded-lg hover:bg-emerald-500/20 text-emerald-400"><CheckCircle size={16} /></button>}
                          <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center" onClick={() => setSelectedRecord(null)}>
          <div className="bg-slate-800 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl border-t sm:border border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 sm:py-4 border-b border-white/10 sticky top-0 bg-slate-800 z-10">
              <h3 className="text-white font-bold text-base sm:text-lg">Detail Titipan</h3>
              <button onClick={() => setSelectedRecord(null)} className="text-white/50 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              <div className="text-center mb-2">
                <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-blue-500/20 text-blue-400">
                  {selectedRecord.nomorPenitipan}
                </span>
              </div>

              {selectedRecord.fotoMotor && (
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <img src={selectedRecord.fotoMotor} alt="Foto Motor" className="w-full h-48 object-cover" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <DetailItem icon={<User size={14} />} label="Pelanggan" value={selectedRecord.namaClient} />
                <DetailItem icon={<Hash size={14} />} label="No. HP" value={selectedRecord.noHp || '-'} />
                <DetailItem icon={<Bike size={14} />} label="Jenis Motor" value={selectedRecord.jenisMotor} />
                <DetailItem icon={<Hash size={14} />} label="No Polisi" value={selectedRecord.noPol} />
                <DetailItem icon={<Bike size={14} />} label="Warna" value={selectedRecord.warnaMotor || '-'} />
                <DetailItem icon={<HardHat size={14} />} label="Jumlah Helm" value={String(selectedRecord.jumlahHelm)} />
                <DetailItem icon={<Calendar size={14} />} label="Tanggal Masuk" value={new Date(selectedRecord.tanggalMasuk).toLocaleDateString('id-ID')} />
                <DetailItem icon={<Calendar size={14} />} label="Tanggal Keluar" value={new Date(selectedRecord.tanggalKeluar).toLocaleDateString('id-ID')} />
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Jumlah Hari</span>
                  <span className="text-white font-bold">{selectedRecord.jumlahHari} hari</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-white/50">Tarif/Hari</span>
                  <span className="text-white">Rp {selectedRecord.tarifPerHari.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm mt-2 pt-2 border-t border-white/10">
                  <span className="text-white/70 font-semibold">Total Biaya</span>
                  <span className="text-emerald-400 font-bold text-lg">Rp {selectedRecord.totalBiaya.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {selectedRecord.catatan && (
                <div className="flex items-start gap-2 text-sm">
                  <FileText size={14} className="text-white/40 mt-0.5" />
                  <div>
                    <p className="text-white/40 text-xs">Catatan</p>
                    <p className="text-white/70">{selectedRecord.catatan}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:flex gap-2 pt-2">
                <button onClick={() => handleShowQR(selectedRecord)} className="btn-primary flex items-center justify-center gap-1.5 text-xs sm:text-sm sm:flex-1">
                  <QrCode size={14} /> QR
                </button>
                {selectedRecord.noHp && (
                  <button onClick={() => handleKirimWhatsApp(selectedRecord)} className="btn-secondary flex items-center justify-center gap-1.5 text-xs sm:text-sm sm:flex-1">
                    <MessageCircle size={14} /> WA
                  </button>
                )}
                {selectedRecord.status === 'aktif' && (
                  <button onClick={() => { openPaymentModal(selectedRecord); setSelectedRecord(null); }} className="btn-success col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 text-xs sm:text-sm sm:flex-1">
                    <CheckCircle size={14} /> Selesaikan
                  </button>
                )}
              </div>

              {/* Payment method badge for completed records */}
              {selectedRecord.status === 'selesai' && selectedRecord.metodePembayaran && selectedRecord.metodePembayaran !== 'belum_bayar' && (
                <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-sm">
                  {selectedRecord.metodePembayaran === 'cash' && <><Banknote size={16} className="text-emerald-400" /><span className="text-white/70">Pembayaran: <strong className="text-emerald-400">Tunai (Cash)</strong></span></>}
                  {selectedRecord.metodePembayaran === 'transfer_bca' && <><Building2 size={16} className="text-blue-400" /><span className="text-white/70">Pembayaran: <strong className="text-blue-400">Transfer BCA</strong></span></>}
                  {selectedRecord.metodePembayaran === 'qris_ewallet' && <><Smartphone size={16} className="text-purple-400" /><span className="text-white/70">Pembayaran: <strong className="text-purple-400">QRIS / E-Wallet</strong></span></>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowQR(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-gray-800 font-bold">QR Code Titipan</h3>
              <button onClick={() => setShowQR(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 text-center" id="qr-print-area">
              <div className="mb-4">
                <p className="text-gray-800 font-bold text-lg">ParkSafe</p>
                <p className="text-gray-500 text-xs">Sistem Penitipan Motor</p>
              </div>
              {showQR.qrCode && (
                <img src={showQR.qrCode} alt="QR Code" className="w-56 h-56 mx-auto mb-4" />
              )}
              <div className="text-sm space-y-1">
                <p className="text-gray-800 font-bold">{showQR.nomorPenitipan}</p>
                <p className="text-gray-600">{showQR.namaClient}</p>
                <p className="text-gray-500">{showQR.jenisMotor} • {showQR.noPol}</p>
                <p className="text-gray-400 text-xs">
                  {new Date(showQR.tanggalMasuk).toLocaleDateString('id-ID')} {showQR.waktuMasuk}
                  {showQR.tanggalKeluar ? ` - ${new Date(showQR.tanggalKeluar).toLocaleDateString('id-ID')} ${showQR.waktuKeluar}` : ''}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-2">
              <button onClick={() => { if (showQR.qrCode) { const a = document.createElement('a'); a.href = showQR.qrCode; a.download = `QR-${showQR.nomorPenitipan}.png`; a.click(); } }} className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm">
                <Download size={16} /> Download
              </button>
              <button onClick={() => window.print()} className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
                <FileText size={16} /> Print
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== PAYMENT MODAL (Selesaikan + Pilih Pembayaran) ===== */}
      {showPaymentModal && paymentRecord && (() => {
        const now = new Date();
        const tKeluar = now.toISOString().split('T')[0];
        const wKeluar = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        const jj = hitungJam(paymentRecord.tanggalMasuk, paymentRecord.waktuMasuk, tKeluar, wKeluar);
        const biaya = hitungBiaya(jj);
        const dur = formatDurasi(jj);
        const ringkasan = formatRingkasanBiaya(jj, paymentRecord.tarifPerHari);
        const qris = getQRISSettings();
        return (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
            <div className="bg-slate-800 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl border-t sm:border border-white/10" onClick={e => e.stopPropagation()}>
              <div className="px-4 sm:px-6 py-3 border-b border-white/10 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
                <h3 className="text-white font-bold text-base sm:text-lg flex items-center gap-2"><CreditCard size={18} className="text-emerald-400" /> Selesaikan & Bayar</h3>
                <button onClick={() => setShowPaymentModal(false)} className="text-white/50 hover:text-white"><X size={20} /></button>
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                {/* Ringkasan */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm">
                  <p className="text-white/60 text-xs mb-2">Ringkasan</p>
                  <p className="text-white font-semibold">{paymentRecord.noPol} — {paymentRecord.namaClient}</p>
                  <p className="text-white/50 text-xs mt-1">Durasi: {dur.text} ({jj} jam)</p>
                  <p className="text-white/50 text-xs">Blok: {ringkasan.blok} blok × Rp {ringkasan.tarifPer6Jam.toLocaleString('id-ID')}</p>
                  <p className="text-emerald-400 font-bold text-xl mt-2">Rp {biaya.toLocaleString('id-ID')}</p>
                </div>

                {/* Metode Pembayaran */}
                <div>
                  <p className="text-white/70 text-sm font-semibold mb-3">Pilih Metode Pembayaran:</p>
                  <div className="grid grid-cols-1 gap-2">
                    {([
                      { key: 'cash' as PaymentMethod, label: '💵 Tunai (Cash)', desc: 'Bayar langsung di tempat', icon: <Banknote size={18} /> },
                      { key: 'transfer_bca' as PaymentMethod, label: '🏦 Transfer BCA', desc: qris.rekeningBCA ? `Rek: ${qris.rekeningBCA} (${qris.namaRekening})` : 'Belum diatur', icon: <Building2 size={18} /> },
                      { key: 'qris_ewallet' as PaymentMethod, label: '📱 QRIS / E-Wallet', desc: 'GoPay, OVO, DANA, ShopeePay, dll', icon: <Smartphone size={18} /> },
                    ]).map(m => (
                      <button
                        key={m.key}
                        onClick={() => setSelectedPayment(m.key)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                          selectedPayment === m.key
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <span className={selectedPayment === m.key ? 'text-emerald-400' : 'text-white/50'}>{m.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold ${selectedPayment === m.key ? 'text-emerald-400' : 'text-white/80'}`}>{m.label}</p>
                          <p className="text-white/40 text-xs truncate">{m.desc}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selectedPayment === m.key ? 'border-emerald-500' : 'border-white/20'
                        }`}>
                          {selectedPayment === m.key && <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* QRIS display if selected */}
                {(selectedPayment === 'qris_ewallet' && qris.qrisUmum) && (
                  <div className="p-3 rounded-xl bg-white text-center">
                    <p className="text-gray-800 font-semibold text-sm mb-2">Scan QRIS untuk bayar:</p>
                    <img src={qris.qrisUmum} alt="QRIS" className="w-44 h-44 mx-auto" />
                    <p className="text-gray-500 text-xs mt-2">GoPay • OVO • DANA • ShopeePay • LinkAja</p>
                  </div>
                )}
                {(selectedPayment === 'transfer_bca' && qris.qrisBCA) && (
                  <div className="p-3 rounded-xl bg-white text-center">
                    <p className="text-gray-800 font-semibold text-sm mb-2">Scan QR BCA / Transfer:</p>
                    <img src={qris.qrisBCA} alt="QR BCA" className="w-44 h-44 mx-auto" />
                    {qris.rekeningBCA && (
                      <p className="text-gray-600 text-sm font-mono mt-2">{qris.rekeningBCA} a/n {qris.namaRekening}</p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setShowPaymentModal(false)} className="flex-1 py-3 rounded-xl bg-white/10 text-white/70 font-semibold hover:bg-white/15 transition-colors text-sm">
                    Batal
                  </button>
                  <button onClick={handleConfirmSelesai} className="flex-1 btn-success flex items-center justify-center gap-2 text-sm">
                    <CheckCircle size={16} /> Konfirmasi & Selesai
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===== QRIS VIEW MODAL ===== */}
      {showQRISModal && (() => {
        const qris = getQRISSettings();
        const src = qrisType === 'bca' ? qris.qrisBCA : qris.qrisUmum;
        const title = qrisType === 'bca' ? 'QRIS BCA' : 'QRIS E-Wallet';
        return (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowQRISModal(false)}>
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-gray-800 font-bold">{title}</h3>
                <button onClick={() => setShowQRISModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="p-6 text-center">
                {src ? (
                  <>
                    <img src={src} alt={title} className="w-56 h-56 mx-auto mb-4 rounded-lg" />
                    {qrisType === 'bca' && qris.rekeningBCA && (
                      <p className="text-gray-600 font-mono text-sm mt-2">Rek: {qris.rekeningBCA}</p>
                    )}
                    {qrisType === 'bca' && qris.namaRekening && (
                      <p className="text-gray-500 text-xs">a/n {qris.namaRekening}</p>
                    )}
                  </>
                ) : (
                  <div className="py-12">
                    <Smartphone size={48} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-400">QRIS belum diupload</p>
                    <p className="text-gray-300 text-xs mt-1">Upload di menu Pengaturan</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-white/30 mt-0.5">{icon}</span>
      <div>
        <p className="text-white/40 text-xs">{label}</p>
        <p className="text-white/80 font-medium">{value}</p>
      </div>
    </div>
  );
}
