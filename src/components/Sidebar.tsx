import React from 'react';
import { TabType } from '../types';
import { ProfileData } from '../store';
import {
  LayoutDashboard,
  PlusCircle,
  Database,
  QrCode,
  Settings,
  Bike,
  Menu,
  X,
  ClipboardList,
  User,
  Rocket,
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  pendingCount?: number;
  profile: ProfileData;
}

const menuItems: { key: TabType; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { key: 'antrian', label: 'Antrian Registrasi', icon: <ClipboardList size={20} /> },
  { key: 'tambah', label: 'Tambah Titipan', icon: <PlusCircle size={20} /> },
  { key: 'data', label: 'Data Titipan', icon: <Database size={20} /> },
  { key: 'qrcode', label: 'QR Code', icon: <QrCode size={20} /> },
  { key: 'pengaturan', label: 'Pengaturan', icon: <Settings size={20} /> },
  { key: 'deploy', label: 'Deploy GAS', icon: <Rocket size={20} /> },
];

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen, pendingCount = 0, profile }: SidebarProps) {
  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-blue-600 text-white p-2 rounded-xl shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 z-40 h-screen w-64 flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
        style={{
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Profile Section */}
        <div className="px-4 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            {/* Profile Photo */}
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shrink-0">
              {profile.foto ? (
                <img src={profile.foto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={24} className="text-white" />
              )}
            </div>
            {/* Profile Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">{profile.nama || 'Admin'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-emerald-400 text-xs">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-4">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg">
            <Bike size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">ParkSafe</h1>
            <p className="text-blue-400 text-xs">Penitipan Motor</p>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setActiveTab(item.key);
                setMobileOpen(false);
              }}
              className={`sidebar-item w-full ${activeTab === item.key ? 'active' : ''}`}
            >
              {item.icon}
              <span className="flex-1 text-left">{item.label}</span>
              {/* Badge for pending */}
              {item.key === 'antrian' && pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-900 text-xs font-bold animate-pulse">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10">
          <p className="text-white/30 text-xs text-center">
            © 2026 ParkSafe v2.1
          </p>
        </div>
      </aside>
    </>
  );
}
