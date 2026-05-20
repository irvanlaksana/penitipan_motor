import { PenitipanRecord, PendingRecord } from '../types';
import {
  Bike,
  CheckCircle2,
  Clock,
  DollarSign,
  HardHat,
  TrendingUp,
  AlertTriangle,
  ClipboardList,
} from 'lucide-react';

interface DashboardProps {
  records: PenitipanRecord[];
  pendingRecords?: PendingRecord[];
  onGoToAntrian?: () => void;
}

export default function Dashboard({ records, pendingRecords = [], onGoToAntrian }: DashboardProps) {
  const pendingCount = pendingRecords.filter(r => r.status === 'pending').length;
  const aktif = records.filter((r) => r.status === 'aktif');
  const selesai = records.filter((r) => r.status === 'selesai');
  const totalHelm = records.filter(r => r.status === 'aktif').reduce((s, r) => s + r.jumlahHelm, 0);
  
  const now = new Date();
  const bulanIni = records.filter((r) => {
    const d = new Date(r.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const pendapatan = bulanIni.reduce((s, r) => s + r.totalBiaya, 0);

  // Motor yang hampir jatuh tempo (sisa 24 jam atau kurang)
  const hampirSelesai = aktif.filter((r) => {
    const keluar = new Date(`${r.tanggalKeluar}T${r.waktuKeluar || '12:00'}`);
    const diffJam = Math.ceil((keluar.getTime() - new Date().getTime()) / (1000 * 60 * 60));
    return diffJam <= 24 && diffJam >= 0;
  });

  const stats = [
    {
      label: 'Motor Aktif',
      value: aktif.length,
      icon: <Bike size={28} />,
      gradient: 'from-blue-500 to-blue-700',
      shadowColor: 'rgba(59,130,246,0.3)',
    },
    {
      label: 'Selesai',
      value: selesai.length,
      icon: <CheckCircle2 size={28} />,
      gradient: 'from-emerald-500 to-emerald-700',
      shadowColor: 'rgba(16,185,129,0.3)',
    },
    {
      label: 'Helm Dititipkan',
      value: totalHelm,
      icon: <HardHat size={28} />,
      gradient: 'from-amber-500 to-orange-600',
      shadowColor: 'rgba(245,158,11,0.3)',
    },
    {
      label: 'Pendapatan Bulan Ini',
      value: `Rp ${pendapatan.toLocaleString('id-ID')}`,
      icon: <DollarSign size={28} />,
      gradient: 'from-purple-500 to-purple-700',
      shadowColor: 'rgba(168,85,247,0.3)',
    },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-white/50 text-sm mt-1">Ringkasan penitipan motor hari ini</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="stat-card"
          >
            <div className="flex items-center justify-between mb-2">
              <div
                className={`w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-white shadow-lg`}
                style={{ boxShadow: `0 4px 15px ${stat.shadowColor}` }}
              >
                <span className="[&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-7 sm:[&>svg]:h-7">{stat.icon}</span>
              </div>
              <TrendingUp size={14} className="text-emerald-400 opacity-0 hidden sm:block" />
            </div>
            <p className="text-white/50 text-xs sm:text-sm font-medium">{stat.label}</p>
            <p className="text-white text-lg sm:text-2xl font-bold mt-0.5">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Pending Registrations Alert */}
      {pendingCount > 0 && (
        <div 
          onClick={onGoToAntrian}
          className="glass-card rounded-xl p-4 mb-6 border-l-4 border-blue-500 cursor-pointer hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <ClipboardList size={20} className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-blue-400 font-semibold">Registrasi Menunggu Konfirmasi</h3>
                <p className="text-white/50 text-sm">{pendingCount} client baru mendaftar via QR Code</p>
              </div>
            </div>
            <span className="px-4 py-2 rounded-xl bg-blue-500 text-white font-bold animate-pulse">
              {pendingCount}
            </span>
          </div>
        </div>
      )}

      {/* Alert hampir selesai */}
      {hampirSelesai.length > 0 && (
        <div className="glass-card rounded-xl p-4 mb-6 border-l-4 border-amber-500">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={20} className="text-amber-400" />
            <h3 className="text-amber-400 font-semibold">Perhatian - Hampir Jatuh Tempo</h3>
          </div>
          <div className="space-y-2">
            {hampirSelesai.map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm bg-amber-500/10 rounded-lg px-3 py-2">
                <span className="text-white">{r.namaClient} - {r.noPol}</span>
                <span className="text-amber-400 font-medium">Keluar: {new Date(r.tanggalKeluar).toLocaleDateString('id-ID')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
          <Clock size={18} className="text-blue-400" />
          <h3 className="text-white font-semibold">Titipan Aktif Terkini</h3>
        </div>
        {aktif.length === 0 ? (
          <div className="p-8 text-center">
            <Bike size={40} className="text-white/15 mx-auto mb-2" />
            <p className="text-white/30 text-sm">Belum ada motor dititipkan</p>
          </div>
        ) : (
          <>
            {/* Mobile list */}
            <div className="md:hidden divide-y divide-white/5">
              {aktif.slice(0, 5).map((r) => (
                <div key={r.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{r.namaClient}</p>
                    <p className="text-white/40 text-xs">{r.jenisMotor} • <span className="font-mono">{r.noPol}</span></p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 shrink-0">
                    Aktif
                  </span>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/50 text-left border-b border-white/10">
                    <th className="px-4 py-3 font-medium">Nama</th>
                    <th className="px-4 py-3 font-medium">Motor / NoPol</th>
                    <th className="px-4 py-3 font-medium">Helm</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {aktif.slice(0, 5).map((r) => (
                    <tr key={r.id} className="table-row border-b border-white/5">
                      <td className="px-4 py-3 text-white font-medium">{r.namaClient}</td>
                      <td className="px-4 py-3">
                        <p className="text-white/70 text-xs">{r.jenisMotor}</p>
                        <p className="text-white/80 font-mono text-xs font-bold">{r.noPol}</p>
                      </td>
                      <td className="px-4 py-3 text-white/70 text-center">{r.jumlahHelm}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400">Aktif</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
