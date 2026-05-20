import { useState } from 'react';
import { PenitipanRecord } from '../types';
import { generateQRCode } from '../qrutil';
import {
  QrCode,
  Search,
  Download,
  Printer,
  Bike,
  X,
} from 'lucide-react';

interface QRCodePageProps {
  records: PenitipanRecord[];
  onUpdate: (record: PenitipanRecord) => void;
}

export default function QRCodePage({ records, onUpdate }: QRCodePageProps) {
  const [search, setSearch] = useState('');
  const [selectedQR, setSelectedQR] = useState<PenitipanRecord | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);

  const aktif = records
    .filter((r) => r.status === 'aktif')
    .filter((r) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        r.namaClient.toLowerCase().includes(s) ||
        r.noPol.toLowerCase().includes(s) ||
        r.nomorPenitipan.toLowerCase().includes(s)
      );
    });

  const handleGenerateQR = async (record: PenitipanRecord) => {
    setGenerating(record.id);
    const qr = await generateQRCode(record);
    const updated = { ...record, qrCode: qr };
    onUpdate(updated);
    setGenerating(null);
    setSelectedQR(updated);
  };

  const printQR = (record: PenitipanRecord) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>QR Code - ${record.nomorPenitipan}</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
          .card { border: 2px solid #333; border-radius: 12px; padding: 24px; max-width: 320px; margin: 0 auto; }
          .title { font-size: 20px; font-weight: bold; margin-bottom: 4px; }
          .subtitle { color: #666; font-size: 12px; margin-bottom: 16px; }
          .qr { margin: 16px auto; }
          .info { font-size: 13px; margin: 4px 0; }
          .nopol { font-family: monospace; font-size: 16px; font-weight: bold; background: #f0f0f0; padding: 4px 12px; border-radius: 6px; display: inline-block; margin: 8px 0; }
          .footer { margin-top: 16px; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 12px; }
          ${record.fotoMotor ? '.foto { width: 100%; max-height: 150px; object-fit: cover; border-radius: 8px; margin: 8px 0; }' : ''}
        </style>
      </head>
      <body>
        <div class="card">
          <div class="title">🏍️ ParkSafe</div>
          <div class="subtitle">Bukti Penitipan Motor</div>
          <hr style="border: none; border-top: 1px dashed #ccc; margin: 12px 0;" />
          <img src="${record.qrCode}" alt="QR Code" class="qr" width="200" height="200" />
          ${record.fotoMotor ? `<img src="${record.fotoMotor}" alt="Foto Motor" class="foto" />` : ''}
          <div class="info"><strong>${record.nomorPenitipan}</strong></div>
          <div class="info">Nama: ${record.namaClient}</div>
          <div class="info">Motor: ${record.jenisMotor} (${record.warnaMotor})</div>
          <div class="nopol">${record.noPol}</div>
          <div class="info">Helm: ${record.jumlahHelm} buah</div>
          <div class="info">Masuk: ${new Date(record.tanggalMasuk).toLocaleDateString('id-ID')}</div>
          <div class="info">Keluar: ${new Date(record.tanggalKeluar).toLocaleDateString('id-ID')}</div>
          <div class="info"><strong>${record.jumlahHari} hari | Rp ${record.totalBiaya.toLocaleString('id-ID')}</strong></div>
          <div class="footer">Scan QR untuk verifikasi • Simpan bukti ini</div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">QR Code Generator</h2>
        <p className="text-white/50 text-sm mt-1">Generate & cetak QR code untuk bukti penitipan</p>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari berdasarkan nama, nopol, atau nomor titipan..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 text-sm"
        />
      </div>

      {/* Cards */}
      {aktif.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Bike size={48} className="text-white/15 mx-auto mb-3" />
          <p className="text-white/30">Tidak ada titipan aktif</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {aktif.map((r) => (
            <div key={r.id} className="glass-card rounded-xl p-5 hover:border-blue-500/30 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-blue-400 font-mono text-xs">{r.nomorPenitipan}</p>
                  <p className="text-white font-semibold mt-1">{r.namaClient}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400">
                  Aktif
                </span>
              </div>

              {r.fotoMotor && (
                <div className="rounded-lg overflow-hidden mb-3 border border-white/10">
                  <img src={r.fotoMotor} alt="Foto" className="w-full h-28 object-cover" />
                </div>
              )}

              <div className="text-sm space-y-1 mb-4">
                <p className="text-white/60">🏍️ {r.jenisMotor} • {r.warnaMotor}</p>
                <p className="text-white/80 font-mono font-bold">{r.noPol}</p>
                <p className="text-white/40 text-xs">
                  Helm: {r.jumlahHelm} • {r.jumlahHari} hari
                </p>
              </div>

              {/* QR Preview */}
              {r.qrCode && (
                <div className="bg-white rounded-lg p-2 mb-3 inline-block cursor-pointer" onClick={() => setSelectedQR(r)}>
                  <img src={r.qrCode} alt="QR" className="w-24 h-24" />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => handleGenerateQR(r)}
                  disabled={generating === r.id}
                  className="btn-primary flex-1 text-xs py-2 flex items-center justify-center gap-1"
                >
                  <QrCode size={14} />
                  {generating === r.id ? 'Generating...' : r.qrCode ? 'Regenerate' : 'Generate QR'}
                </button>
                {r.qrCode && (
                  <button
                    onClick={() => printQR(r)}
                    className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
                  >
                    <Printer size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Detail Modal */}
      {selectedQR && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedQR(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-gray-800 font-bold flex items-center gap-2">
                <QrCode size={20} className="text-blue-600" /> Bukti Penitipan
              </h3>
              <button onClick={() => setSelectedQR(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="text-center mb-4">
                <h4 className="text-xl font-bold text-gray-800">🏍️ ParkSafe</h4>
                <p className="text-gray-400 text-xs">Sistem Penitipan Motor</p>
              </div>

              <div className="border-t border-dashed border-gray-200 my-3" />

              {selectedQR.qrCode && (
                <div className="flex justify-center mb-4">
                  <img src={selectedQR.qrCode} alt="QR" className="w-52 h-52" />
                </div>
              )}

              {selectedQR.fotoMotor && (
                <div className="rounded-xl overflow-hidden mb-4 border border-gray-200">
                  <img src={selectedQR.fotoMotor} alt="Foto Motor" className="w-full h-40 object-cover" />
                </div>
              )}

              <div className="text-center space-y-1 text-sm">
                <p className="font-bold text-gray-800 text-base">{selectedQR.nomorPenitipan}</p>
                <p className="text-gray-700 font-medium">{selectedQR.namaClient}</p>
                <p className="text-gray-500">{selectedQR.jenisMotor} ({selectedQR.warnaMotor})</p>
                <p className="font-mono font-bold text-gray-800 bg-gray-100 inline-block px-3 py-1 rounded-lg">{selectedQR.noPol}</p>
                <p className="text-gray-500">Helm: {selectedQR.jumlahHelm} buah</p>
                <p className="text-gray-400 text-xs">
                  {new Date(selectedQR.tanggalMasuk).toLocaleDateString('id-ID')} - {new Date(selectedQR.tanggalKeluar).toLocaleDateString('id-ID')} ({selectedQR.jumlahHari} hari)
                </p>
                <p className="text-emerald-600 font-bold">Rp {selectedQR.totalBiaya.toLocaleString('id-ID')}</p>
              </div>

              <div className="border-t border-dashed border-gray-200 my-4" />

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (selectedQR.qrCode) {
                      const a = document.createElement('a');
                      a.href = selectedQR.qrCode;
                      a.download = `QR-${selectedQR.nomorPenitipan}.png`;
                      a.click();
                    }
                  }}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm"
                >
                  <Download size={16} /> Download QR
                </button>
                <button
                  onClick={() => printQR(selectedQR)}
                  className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
                >
                  <Printer size={16} /> Cetak Bukti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
