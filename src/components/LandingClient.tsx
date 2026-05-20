import { useState } from 'react';
import { Bike, QrCode, Clock, Shield, ChevronRight, Search } from 'lucide-react';
import { getAllPendingRecords } from '../store';

interface LandingClientProps {
  onRegister: () => void;
}

export default function LandingClient({ onRegister }: LandingClientProps) {
  const [showStatusCheck, setShowStatusCheck] = useState(false);
  const [searchNopol, setSearchNopol] = useState('');
  const [searchResult, setSearchResult] = useState<{
    found: boolean;
    status?: string;
    nomorAntrian?: string;
    noPol?: string;
    namaClient?: string;
    receiptUrl?: string;
  } | null>(null);

  const handleCheckStatus = () => {
    if (!searchNopol.trim()) return;
    const pendings = getAllPendingRecords();
    const found = pendings.find(
      r => r.noPol.toLowerCase().replace(/\s/g, '') === searchNopol.toLowerCase().replace(/\s/g, '')
    );
    if (found) {
      const base = window.location.origin + window.location.pathname;
      setSearchResult({
        found: true,
        status: found.status,
        nomorAntrian: found.nomorAntrian,
        noPol: found.noPol,
        namaClient: found.namaClient,
        receiptUrl: `${base}?mode=receipt&id=${found.id}`,
      });
    } else {
      setSearchResult({ found: false });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-lg mx-auto px-6 py-12">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-blue-500/30">
              <Bike size={40} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">ParkSafe</h1>
            <p className="text-blue-300 font-medium">Sistem Penitipan Motor Aman & Terpercaya</p>
          </div>

          {/* Main CTA Card */}
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-6 mb-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-white mb-2">Titipkan Motor Anda</h2>
              <p className="text-white/60 text-sm">Isi data untuk memulai proses penitipan</p>
            </div>

            <button
              onClick={onRegister}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-500/30 group"
            >
              <QrCode size={24} />
              <span>Mulai Registrasi</span>
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Cek Status Card */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4 mb-6">
            <button
              onClick={() => setShowStatusCheck(!showStatusCheck)}
              className="w-full flex items-center justify-between text-white/70 hover:text-white transition-colors"
            >
              <div className="flex items-center gap-2">
                <Search size={16} />
                <span className="text-sm font-medium">Cek Status Penitipan</span>
              </div>
              <ChevronRight
                size={16}
                className={`transition-transform ${showStatusCheck ? 'rotate-90' : ''}`}
              />
            </button>

            {showStatusCheck && (
              <div className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchNopol}
                    onChange={(e) => { setSearchNopol(e.target.value); setSearchResult(null); }}
                    placeholder="Masukkan No. Polisi (cth: B1234XYZ)"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 text-sm"
                    onKeyDown={(e) => e.key === 'Enter' && handleCheckStatus()}
                  />
                  <button
                    onClick={handleCheckStatus}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors text-sm"
                  >
                    Cari
                  </button>
                </div>

                {searchResult && (
                  <div className={`p-3 rounded-xl text-sm ${
                    searchResult.found
                      ? 'bg-emerald-500/10 border border-emerald-500/20'
                      : 'bg-red-500/10 border border-red-500/20'
                  }`}>
                    {searchResult.found ? (
                      <div>
                        <p className="text-emerald-400 font-semibold mb-1">✓ Ditemukan</p>
                        <p className="text-white/70 text-xs">
                          {searchResult.namaClient} • {searchResult.noPol}
                        </p>
                        <p className="text-white/50 text-xs">
                          No. Antrian: {searchResult.nomorAntrian}
                        </p>
                        <p className="text-white/50 text-xs mt-1">
                          Status: {' '}
                          <span className={
                            searchResult.status === 'pending' ? 'text-amber-400' :
                            searchResult.status === 'confirmed' ? 'text-emerald-400' :
                            'text-red-400'
                          }>
                            {searchResult.status === 'pending' ? '⏳ Menunggu Konfirmasi' :
                             searchResult.status === 'confirmed' ? '✅ Dikonfirmasi' :
                             '❌ Dibatalkan'}
                          </span>
                        </p>
                        {searchResult.receiptUrl && (
                          <a
                            href={searchResult.receiptUrl}
                            className="inline-block mt-2 text-blue-400 text-xs underline hover:text-blue-300"
                          >
                            Lihat Detail Tanda Terima →
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-red-400">
                        Tidak ditemukan. Pastikan nomor polisi benar atau daftarkan motor Anda.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Shield size={20} className="text-emerald-400" />
              </div>
              <p className="text-white/80 text-xs font-medium">Aman</p>
              <p className="text-white/40 text-xs">24 Jam Dijaga</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center mx-auto mb-2">
                <QrCode size={20} className="text-amber-400" />
              </div>
              <p className="text-white/80 text-xs font-medium">QR Code</p>
              <p className="text-white/40 text-xs">Bukti Digital</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Clock size={20} className="text-blue-400" />
              </div>
              <p className="text-white/80 text-xs font-medium">Fleksibel</p>
              <p className="text-white/40 text-xs">Durasi Bebas</p>
            </div>
          </div>

          {/* How it works */}
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <h3 className="text-white font-semibold mb-4">Cara Kerja:</h3>
            <div className="space-y-3">
              <Step num="1" title="Isi Formulir" desc="Masukkan data diri dan motor Anda" />
              <Step num="2" title="Dapatkan QR Code" desc="QR sebagai tanda terima digital" />
              <Step num="3" title="Konfirmasi Petugas" desc="Petugas foto motor & konfirmasi" />
              <Step num="4" title="Ambil Motor" desc="Tunjukkan QR Code saat pengambilan" color="emerald" />
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="text-white/30 text-xs">© 2026 ParkSafe • Sistem Penitipan Motor</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({ num, title, desc, color = 'blue' }: {
  num: string; title: string; desc: string; color?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className={`w-6 h-6 rounded-full bg-${color}-500 flex items-center justify-center text-white text-xs font-bold shrink-0`}>
        {num}
      </div>
      <div>
        <p className="text-white/80 text-sm font-medium">{title}</p>
        <p className="text-white/40 text-xs">{desc}</p>
      </div>
    </div>
  );
}
