import { useState, useRef } from 'react';
import { getDefaultTarif, setDefaultTarif, getProfile, setProfile, type ProfileData, getQRISSettings, setQRISSettings } from '../store';
import {
  Settings,
  DollarSign,
  Save,
  CheckCircle,
  Database,
  AlertTriangle,
  Code,
  Copy,
  Play,
  User,
  Camera,
  Smartphone,
  Building2,
} from 'lucide-react';

interface PengaturanProps {
  onClearData: () => void;
  totalRecords: number;
  onRefresh: () => void;
  onProfileUpdate: () => void;
}

const GAS_CODE = `// ============================================================
// Google Apps Script - ParkSafe Backend v2.0
// Sistem Pencatatan Penitipan Motor
// ============================================================
// CARA SETUP (SIMPLE - OTOMATIS):
// 1. Buka Google Sheets → buat spreadsheet baru (kosong)
// 2. Buka menu Extensions → Apps Script
// 3. Hapus semua kode default, paste kode ini
// 4. Klik tombol "Run" → pilih fungsi "setupDatabase"
// 5. Izinkan permission yang diminta
// 6. Deploy → New deployment → Web app
// 7. Set "Who has access" = "Anyone"
// 8. Klik Deploy → salin URL Web App
// ============================================================

// ==================== KONFIGURASI ====================
const CONFIG = {
  SHEET_PENITIPAN: 'DataPenitipan',
  SHEET_SETTINGS: 'Settings',
  SHEET_LOG: 'LogAktivitas',
};

// ==================== AUTO SETUP DATABASE ====================
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  let sheetPenitipan = ss.getSheetByName(CONFIG.SHEET_PENITIPAN);
  if (!sheetPenitipan) {
    sheetPenitipan = ss.insertSheet(CONFIG.SHEET_PENITIPAN);
  }
  
  const headersPenitipan = [
    'ID', 'Nomor Penitipan', 'Nama Pelanggan', 'No HP',
    'Jenis Motor', 'No Polisi', 'Warna Motor', 'Jumlah Helm',
    'Tanggal Masuk', 'Waktu Masuk', 'Tanggal Keluar', 'Waktu Keluar',
    'Jumlah Jam', 'Tarif/Hari', 'Total Biaya', 'Status', 
    'Catatan', 'Foto Motor', 'QR Code', 'Created At'
  ];
  
  if (sheetPenitipan.getLastRow() === 0) {
    sheetPenitipan.appendRow(headersPenitipan);
    const headerRange = sheetPenitipan.getRange(1, 1, 1, headersPenitipan.length);
    headerRange.setBackground('#1e40af');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    sheetPenitipan.setFrozenRows(1);
  }
  
  let sheetSettings = ss.getSheetByName(CONFIG.SHEET_SETTINGS);
  if (!sheetSettings) {
    sheetSettings = ss.insertSheet(CONFIG.SHEET_SETTINGS);
    sheetSettings.appendRow(['Key', 'Value', 'Description']);
    sheetSettings.appendRow(['tarif_per_hari', '10000', 'Tarif penitipan per hari']);
    sheetSettings.appendRow(['nama_usaha', 'ParkSafe', 'Nama usaha']);
  }
  
  let sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG);
  if (!sheetLog) {
    sheetLog = ss.insertSheet(CONFIG.SHEET_LOG);
    sheetLog.appendRow(['Timestamp', 'Action', 'Data', 'User']);
  }
  
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }
  
  SpreadsheetApp.getUi().alert('✅ Setup Berhasil!');
}

function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_PENITIPAN);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const records = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = {};
    headers.forEach((h, j) => { row[h] = data[i][j]; });
    records.push(row);
  }
  
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'success', data: records }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_PENITIPAN);
  const body = JSON.parse(e.postData.contents);
  const action = body.action;
  
  if (action === 'add') {
    const r = body.data;
    sheet.appendRow([
      r.id, r.nomorPenitipan, r.namaClient, r.noHp,
      r.jenisMotor, r.noPol, r.warnaMotor, r.jumlahHelm,
      r.tanggalMasuk, r.waktuMasuk, r.tanggalKeluar, r.waktuKeluar,
      r.jumlahJam, r.tarifPerHari, r.totalBiaya, r.status,
      r.catatan, r.fotoMotor, r.qrCode, new Date().toISOString()
    ]);
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === 'update') {
    const r = body.data;
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === r.id) {
        if (r.status) sheet.getRange(i + 1, 16).setValue(r.status);
        if (r.tanggalKeluar) sheet.getRange(i + 1, 11).setValue(r.tanggalKeluar);
        if (r.waktuKeluar) sheet.getRange(i + 1, 12).setValue(r.waktuKeluar);
        if (r.jumlahJam) sheet.getRange(i + 1, 13).setValue(r.jumlahJam);
        if (r.totalBiaya) sheet.getRange(i + 1, 15).setValue(r.totalBiaya);
        break;
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === 'delete') {
    const id = body.id;
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === id) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export default function Pengaturan({ onClearData, totalRecords, onRefresh, onProfileUpdate }: PengaturanProps) {
  const [tarif, setTarif] = useState(getDefaultTarif());
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Profile state
  const [profile, setProfileState] = useState<ProfileData>(getProfile());
  const [profileSaved, setProfileSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveTarif = () => {
    setDefaultTarif(tarif);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GAS_CODE).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileState(prev => ({ ...prev, nama: e.target.value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      // Compress image
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 200;
        let w = img.width, h = img.height;
        if (w > MAX) { h = h * MAX / w; w = MAX; }
        if (h > MAX) { w = w * MAX / h; h = MAX; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        setProfileState(prev => ({ ...prev, foto: compressed }));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    setProfile(profile);
    setProfileSaved(true);
    onProfileUpdate();
    setTimeout(() => setProfileSaved(false), 2000);
  };

  // QRIS state
  const [qris, setQrisState] = useState(getQRISSettings());
  const [qrisSaved, setQrisSaved] = useState(false);
  const qrisUmumRef = useRef<HTMLInputElement>(null);
  const qrisBcaRef = useRef<HTMLInputElement>(null);

  const handleQRISPhoto = (ref: React.RefObject<HTMLInputElement | null>, field: string) => {
    const file = ref.current?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 600;
        let w = img.width, h = img.height;
        if (w > MAX) { h = h * MAX / w; w = MAX; }
        if (h > MAX) { w = w * MAX / h; h = MAX; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
        setQrisState(prev => ({ ...prev, [field]: canvas.toDataURL('image/jpeg', 0.8) }));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQRIS = () => {
    setQRISSettings(qris);
    setQrisSaved(true);
    setTimeout(() => setQrisSaved(false), 2000);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Pengaturan</h2>
        <p className="text-white/50 text-sm mt-1">Konfigurasi sistem penitipan motor</p>
      </div>

      {/* Profile Settings */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <User size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Profil Admin</h3>
            <p className="text-white/40 text-xs">Nama dan foto akan ditampilkan di sidebar</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
          {/* Photo */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-blue-500/50 transition-colors overflow-hidden bg-white/5 shrink-0"
            >
              {profile.foto ? (
                <img src={profile.foto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <Camera size={24} className="text-white/30 mx-auto mb-1" />
                  <span className="text-white/30 text-xs">Upload</span>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="text-blue-400 text-xs hover:underline"
            >
              Ubah Foto
            </button>
          </div>

          {/* Name Input */}
          <div className="flex-1 space-y-3">
            <div>
              <label className="text-white/60 text-sm mb-1 block">Nama Admin</label>
              <input
                type="text"
                value={profile.nama}
                onChange={handleProfileChange}
                className="input-field"
                placeholder="Masukkan nama Anda"
              />
            </div>
            <button
              onClick={handleSaveProfile}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              {profileSaved ? <CheckCircle size={16} /> : <Save size={16} />}
              {profileSaved ? 'Tersimpan!' : 'Simpan Profil'}
            </button>
          </div>
        </div>
      </div>

      {/* ===== QRIS & Pembayaran ===== */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
            <Smartphone size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">QRIS & Metode Pembayaran</h3>
            <p className="text-white/40 text-xs">Upload QRIS untuk pembayaran digital</p>
          </div>
        </div>

        {/* Nama Usaha & Rekening */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          <div>
            <label className="text-white/60 text-xs mb-1 block">Nama Usaha</label>
            <input type="text" value={qris.namaUsaha} onChange={e => setQrisState(p => ({...p, namaUsaha: e.target.value}))} className="input-field text-sm" placeholder="ParkSafe" />
          </div>
          <div>
            <label className="text-white/60 text-xs mb-1 block">No. Rekening BCA</label>
            <input type="text" value={qris.rekeningBCA} onChange={e => setQrisState(p => ({...p, rekeningBCA: e.target.value}))} className="input-field text-sm" placeholder="1234567890" />
          </div>
          <div>
            <label className="text-white/60 text-xs mb-1 block">Nama Pemilik Rekening</label>
            <input type="text" value={qris.namaRekening} onChange={e => setQrisState(p => ({...p, namaRekening: e.target.value}))} className="input-field text-sm" placeholder="John Doe" />
          </div>
        </div>

        {/* QRIS Uploads */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {/* QRIS Umum */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Smartphone size={16} className="text-purple-400" />
              <p className="text-white/80 text-sm font-semibold">QRIS Umum (E-Wallet)</p>
            </div>
            <div className="flex items-start gap-3">
              <div onClick={() => qrisUmumRef.current?.click()} className="w-28 h-28 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-purple-500/50 transition-colors overflow-hidden shrink-0">
                {qris.qrisUmum ? (
                  <img src={qris.qrisUmum} alt="QRIS" className="w-full h-full object-contain bg-white p-1" />
                ) : (
                  <div className="text-center">
                    <Camera size={20} className="text-white/30 mx-auto mb-1" />
                    <span className="text-white/30 text-xs">Upload</span>
                  </div>
                )}
              </div>
              <input ref={qrisUmumRef} type="file" accept="image/*" onChange={() => handleQRISPhoto(qrisUmumRef, 'qrisUmum')} className="hidden" />
              <div className="text-white/40 text-xs pt-1">
                <p>GoPay, OVO, DANA</p>
                <p>ShopeePay, LinkAja</p>
                <p className="text-white/30 mt-1">JPG/PNG</p>
              </div>
            </div>
          </div>

          {/* QRIS BCA */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={16} className="text-blue-400" />
              <p className="text-white/80 text-sm font-semibold">QRIS / QR BCA</p>
            </div>
            <div className="flex items-start gap-3">
              <div onClick={() => qrisBcaRef.current?.click()} className="w-28 h-28 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-blue-500/50 transition-colors overflow-hidden shrink-0">
                {qris.qrisBCA ? (
                  <img src={qris.qrisBCA} alt="QR BCA" className="w-full h-full object-contain bg-white p-1" />
                ) : (
                  <div className="text-center">
                    <Camera size={20} className="text-white/30 mx-auto mb-1" />
                    <span className="text-white/30 text-xs">Upload</span>
                  </div>
                )}
              </div>
              <input ref={qrisBcaRef} type="file" accept="image/*" onChange={() => handleQRISPhoto(qrisBcaRef, 'qrisBCA')} className="hidden" />
              <div className="text-white/40 text-xs pt-1">
                <p>BCA, BCA Digital</p>
                <p>QRIS via BCA</p>
                <p className="text-white/30 mt-1">JPG/PNG</p>
              </div>
            </div>
          </div>
        </div>

        {/* Metode Pembayaran Info */}
        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-4 text-xs">
          <p className="text-purple-400 font-semibold mb-2">💳 Metode pembayaran yang tersedia:</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/5 rounded-lg p-2 text-center">
              <p className="text-lg mb-0.5">💵</p>
              <p className="text-white/60 font-medium">Tunai</p>
            </div>
            <div className="bg-white/5 rounded-lg p-2 text-center">
              <p className="text-lg mb-0.5">🏦</p>
              <p className="text-white/60 font-medium">Transfer BCA</p>
            </div>
            <div className="bg-white/5 rounded-lg p-2 text-center">
              <p className="text-lg mb-0.5">📱</p>
              <p className="text-white/60 font-medium">QRIS</p>
            </div>
          </div>
        </div>

        <button onClick={handleSaveQRIS} className="btn-primary flex items-center gap-2 text-sm">
          {qrisSaved ? <CheckCircle size={16} /> : <Save size={16} />}
          {qrisSaved ? 'Tersimpan!' : 'Simpan QRIS'}
        </button>
      </div>

      {/* Tarif */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
            <DollarSign size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Tarif Penitipan</h3>
            <p className="text-white/40 text-xs">Tarif per hari — dihitung per blok 6 jam</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">Rp</span>
            <input
              type="number"
              value={tarif}
              onChange={(e) => setTarif(Number(e.target.value))}
              className="input-field pl-10"
              min={0}
              step={1000}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">/ hari</span>
          </div>
          <button onClick={handleSaveTarif} className="btn-success flex items-center gap-2">
            {saved ? <CheckCircle size={18} /> : <Save size={18} />}
            {saved ? 'Tersimpan!' : 'Simpan'}
          </button>
        </div>
        
        {/* Info perhitungan */}
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 mb-3">
          <p className="text-blue-400 text-sm font-medium mb-3">💡 Sistem Perhitungan Per Blok 6 Jam:</p>
          <div className="grid grid-cols-2 gap-2 text-xs mb-3">
            <div className="bg-white/5 rounded-lg p-2.5">
              <p className="text-white/40">Tarif per hari</p>
              <p className="text-white font-bold">Rp {tarif.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-2.5">
              <p className="text-white/40">Tarif per blok 6 jam</p>
              <p className="text-emerald-400 font-bold">Rp {Math.round(tarif / 4).toLocaleString('id-ID')}</p>
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-2.5 text-xs space-y-1">
            <p className="text-white/50 font-medium">Aturan pembulatan:</p>
            <p className="text-white/40">• Sisa ≤ 2 jam → <span className="text-white/70">TIDAK dihitung</span> (bulatkan ke bawah)</p>
            <p className="text-white/40">• Sisa &gt; 2 jam → <span className="text-emerald-400">ditambah 1 blok 6 jam</span></p>
          </div>
        </div>
        
        {/* Contoh perhitungan */}
        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
          <p className="text-white/60 text-xs font-semibold mb-2">Contoh perhitungan:</p>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-white/40">
              <span>1-6 jam</span>
              <span>= 1 blok → <span className="text-white font-medium">Rp {Math.round(tarif/4).toLocaleString('id-ID')}</span></span>
            </div>
            <div className="flex justify-between text-white/40">
              <span>7-8 jam (sisa ≤2 jam)</span>
              <span>= 1 blok → <span className="text-white font-medium">Rp {Math.round(tarif/4).toLocaleString('id-ID')}</span></span>
            </div>
            <div className="flex justify-between text-white/40">
              <span>9-12 jam (sisa &gt;2 jam)</span>
              <span>= 2 blok → <span className="text-white font-medium">Rp {Math.round(2*tarif/4).toLocaleString('id-ID')}</span></span>
            </div>
            <div className="flex justify-between text-white/40">
              <span>13-14 jam (sisa ≤2 jam)</span>
              <span>= 2 blok → <span className="text-white font-medium">Rp {Math.round(2*tarif/4).toLocaleString('id-ID')}</span></span>
            </div>
            <div className="flex justify-between text-white/40">
              <span>15-18 jam (sisa &gt;2 jam)</span>
              <span>= 3 blok → <span className="text-white font-medium">Rp {Math.round(3*tarif/4).toLocaleString('id-ID')}</span></span>
            </div>
            <div className="flex justify-between text-white/40 border-t border-white/10 pt-1.5 mt-1">
              <span>24 jam (1 hari penuh)</span>
              <span>= 4 blok → <span className="text-emerald-400 font-bold">Rp {tarif.toLocaleString('id-ID')}</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Database Info */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <Database size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Database Lokal</h3>
            <p className="text-white/40 text-xs">Data tersimpan di browser (localStorage)</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-white/5">
            <p className="text-white/40 text-xs">Total Records</p>
            <p className="text-white font-bold text-xl">{totalRecords}</p>
          </div>
          <div className="p-3 rounded-xl bg-white/5">
            <p className="text-white/40 text-xs">Storage</p>
            <p className="text-white font-bold text-xl">
              {(new Blob([localStorage.getItem('parksafe_data') || '']).size / 1024).toFixed(1)} KB
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2 mb-4">
          <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
          <p className="text-amber-400/80 text-xs">
            Data lokal dapat hilang jika browser cache dihapus. Gunakan Google Apps Script untuk penyimpanan permanen.
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('PERINGATAN: Semua data akan dihapus permanen. Lanjutkan?')) {
              onClearData();
              onRefresh();
            }
          }}
          className="btn-danger flex items-center gap-2 text-sm"
        >
          <AlertTriangle size={16} /> Hapus Semua Data
        </button>
      </div>

      {/* GAS Integration */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
            <Code size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Google Apps Script Backend</h3>
            <p className="text-white/40 text-xs">Kode GAS dengan auto-setup database</p>
          </div>
        </div>

        <div className="mb-4 space-y-2 text-sm text-white/60">
          <p className="font-semibold text-white/80">📋 Cara Setup:</p>
          <ol className="list-decimal list-inside space-y-1.5 text-xs">
            <li>Buka Google Sheets → buat spreadsheet kosong</li>
            <li>Buka menu <strong>Extensions → Apps Script</strong></li>
            <li>Hapus kode default, paste kode di bawah</li>
            <li>
              <span className="inline-flex items-center gap-1">
                Klik <Play size={12} className="text-emerald-400" /> <strong>Run</strong> → pilih 
                <code className="bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-400 mx-1">setupDatabase</code>
              </span>
            </li>
            <li>Deploy → <strong>New deployment</strong> → <strong>Web app</strong></li>
            <li>Set "Who has access" = <strong>Anyone</strong></li>
            <li>Deploy & salin URL</li>
          </ol>
        </div>

        <div className="relative">
          <pre className="bg-gray-900 rounded-xl p-4 text-xs text-green-400 overflow-x-auto max-h-64 overflow-y-auto border border-white/10 font-mono">
            {GAS_CODE}
          </pre>
          <button
            onClick={handleCopyCode}
            className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all"
            title="Copy code"
          >
            {copied ? <CheckCircle size={16} className="text-emerald-400" /> : <Copy size={16} />}
          </button>
        </div>

        <button onClick={handleCopyCode} className="btn-primary flex items-center gap-2 text-sm mt-4">
          {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
          {copied ? 'Tersalin!' : 'Copy Kode GAS'}
        </button>
      </div>

      {/* Info */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <Settings size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Tentang Aplikasi</h3>
          </div>
        </div>
        <div className="text-sm text-white/50 space-y-2">
          <p><strong className="text-white/70">ParkSafe</strong> - Sistem Pencatatan Penitipan Motor</p>
          <p>Versi 2.1.0 • Dibuat dengan React + Tailwind CSS</p>
          <div className="pt-2 border-t border-white/10 mt-3 space-y-1">
            <p className="text-white/70 font-medium">Fitur:</p>
            <p>✅ Pencatatan data pelanggan & motor</p>
            <p>✅ Perhitungan biaya per jam</p>
            <p>✅ Auto-generated QR Code</p>
            <p>✅ Foto motor</p>
            <p>✅ Dashboard & statistik</p>
            <p>✅ Google Spreadsheet sebagai database</p>
          </div>
        </div>
      </div>
    </div>
  );
}
