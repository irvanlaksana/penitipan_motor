import { useState, useEffect } from 'react';
import { TabType, PenitipanRecord, PendingRecord } from './types';
import {
  getAllRecords,
  saveRecord,
  updateRecord,
  deleteRecord,
  loadSampleData,
  getAllPendingRecords,
  loadSamplePendingData,
  getProfile,
  ProfileData,
} from './store';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FormTambah from './components/FormTambah';
import DataTitipan from './components/DataTitipan';
import QRCodePage from './components/QRCodePage';
import Pengaturan from './components/Pengaturan';
import AntrianPending from './components/AntrianPending';
import LandingClient from './components/LandingClient';
import ClientForm from './components/ClientForm';
import ReceiptView from './components/ReceiptView';
import VerifyView from './components/VerifyView';
import DeployGuide from './components/DeployGuide';

// ===========================
// Mode aplikasi:
// admin           → dashboard admin POS
// client-landing  → halaman landing untuk client
// client-register → form registrasi client
// receipt         → halaman tanda terima (scan QR tanda terima)
// verify          → halaman verifikasi penitipan resmi (scan QR motor)
// ===========================
type AppMode = 'admin' | 'client-landing' | 'client-register' | 'receipt' | 'verify';

export default function App() {
  const [mode, setMode] = useState<AppMode>('admin');
  const [paramId, setParamId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [records, setRecords] = useState<PenitipanRecord[]>([]);
  const [pendingRecords, setPendingRecords] = useState<PendingRecord[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<ProfileData>(getProfile());

  // Parse URL untuk menentukan mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('mode');
    const id = params.get('id') || '';

    if (urlMode === 'register' || urlMode === 'client') {
      setMode('client-landing');
    } else if (urlMode === 'receipt' && id) {
      setParamId(id);
      setMode('receipt');
    } else if (urlMode === 'verify' && id) {
      setParamId(id);
      setMode('verify');
    } else {
      setMode('admin');
    }

    // Load data
    loadSampleData();
    loadSamplePendingData();
    refreshData();
  }, []);

  const refreshData = () => {
    setRecords(getAllRecords());
    setPendingRecords(getAllPendingRecords());
  };

  const refreshProfile = () => {
    setProfile(getProfile());
  };

  // Navigasi kembali: bersihkan URL lalu set mode
  const goBack = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setMode('client-landing');
  };

  const goHome = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setMode('admin');
  };

  const handleSave = (record: PenitipanRecord) => {
    saveRecord(record);
    refreshData();
    setActiveTab('data');
  };

  const handleUpdate = (record: PenitipanRecord) => {
    updateRecord(record);
    refreshData();
  };

  const handleDelete = (id: string) => {
    deleteRecord(id);
    refreshData();
  };

  const handleClearData = () => {
    localStorage.removeItem('parksafe_data');
    localStorage.removeItem('parksafe_pending');
    refreshData();
  };

  const pendingCount = pendingRecords.filter(r => r.status === 'pending').length;

  // ============= CLIENT MODES =============

  // 1. Landing page client
  if (mode === 'client-landing') {
    return (
      <LandingClient
        onRegister={() => setMode('client-register')}
      />
    );
  }

  // 2. Form registrasi client
  if (mode === 'client-register') {
    return (
      <ClientForm
        onBack={() => setMode('client-landing')}
      />
    );
  }

  // 3. Halaman tanda terima (scan QR tanda terima dari client)
  if (mode === 'receipt') {
    return (
      <ReceiptView
        recordId={paramId}
        onBack={goBack}
      />
    );
  }

  // 4. Halaman verifikasi penitipan (scan QR resmi dari admin)
  if (mode === 'verify') {
    return (
      <VerifyView
        recordId={paramId}
        onBack={goHome}
      />
    );
  }

  // ============= ADMIN MODE =============
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            records={records}
            pendingRecords={pendingRecords}
            onGoToAntrian={() => setActiveTab('antrian')}
          />
        );
      case 'antrian':
        return (
          <AntrianPending
            pendingRecords={pendingRecords}
            onConfirm={handleSave}
            onRefresh={refreshData}
          />
        );
      case 'tambah':
        return <FormTambah onSave={handleSave} />;
      case 'data':
        return <DataTitipan records={records} onUpdate={handleUpdate} onDelete={handleDelete} />;
      case 'qrcode':
        return <QRCodePage records={records} onUpdate={handleUpdate} />;
      case 'pengaturan':
        return (
          <Pengaturan
            onClearData={handleClearData}
            totalRecords={records.length}
            onRefresh={refreshData}
            onProfileUpdate={refreshProfile}
          />
        );
      case 'deploy':
        return <DeployGuide />;
      default:
        return <Dashboard records={records} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        pendingCount={pendingCount}
        profile={profile}
      />

      {/* Main Content */}
      <main className="flex-1 min-h-screen min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 backdrop-blur-xl bg-slate-900/80 border-b border-white/5 px-4 md:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="pl-12 md:pl-0 min-w-0">
              <h1 className="text-white font-bold text-base sm:text-lg truncate">
                {activeTab === 'dashboard' && '📊 Dashboard'}
                {activeTab === 'antrian' && '📋 Antrian'}
                {activeTab === 'tambah' && '➕ Tambah'}
                {activeTab === 'data' && '📋 Data Titipan'}
                {activeTab === 'qrcode' && '📱 QR Code'}
                {activeTab === 'pengaturan' && '⚙️ Pengaturan'}
                {activeTab === 'deploy' && '🚀 Deploy'}
              </h1>
              {pendingCount > 0 && activeTab !== 'antrian' && (
                <button
                  onClick={() => setActiveTab('antrian')}
                  className="text-amber-400 text-xs animate-pulse"
                >
                  ⚠️ {pendingCount} antrian baru
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-white/70 text-sm font-medium">{profile.nama}</p>
                <p className="text-white/30 text-xs">
                  {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-lg overflow-hidden">
                {profile.foto ? (
                  <img src={profile.foto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profile.nama.charAt(0).toUpperCase()
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-3 sm:p-4 md:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
