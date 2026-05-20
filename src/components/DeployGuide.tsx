import { useState } from 'react';
import {
  Rocket,
  Copy,
  CheckCircle,
  ExternalLink,
  FileCode,
  Table,
  Globe,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

// ============================================================
// KODE GOOGLE APPS SCRIPT BACKEND LENGKAP
// ============================================================
const GAS_CODE_GS = `// ============================================================
// Code.gs — ParkSafe Backend v3
// Sistem Penitipan Motor — Google Apps Script + Spreadsheet
// ============================================================
// LANGKAH:
//   1. Buat Google Spreadsheet baru (kosong)
//   2. Extensions > Apps Script
//   3. Hapus semua kode, paste Code.gs ini
//   4. Jalankan fungsi setupDatabase() sekali
//   5. Deploy > New deployment > Web app
//      - Execute as: Me
//      - Who has access: Anyone
//   6. Copy URL web app
// ============================================================

// ===== KONFIGURASI =====
var SHEETS = {
  RECORDS:  'DataPenitipan',
  PENDING:  'PendingRegistrasi',
  SETTINGS: 'Settings',
};

// ===== AUTO SETUP =====
function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // Sheet DataPenitipan
  var s1 = ss.getSheetByName(SHEETS.RECORDS);
  if (!s1) s1 = ss.insertSheet(SHEETS.RECORDS);
  if (s1.getLastRow() === 0) {
    var h1 = ['id','nomorPenitipan','namaClient','noHp','jenisMotor','noPol','warnaMotor',
              'jumlahHelm','fotoMotor','tanggalMasuk','waktuMasuk','tanggalKeluar','waktuKeluar',
              'jumlahJam','jumlahHari','tarifPerHari','totalBiaya','status','metodePembayaran',
              'catatan','qrCode','createdAt'];
    s1.appendRow(h1);
    s1.getRange(1,1,1,h1.length).setBackground('#1e40af').setFontColor('#fff').setFontWeight('bold');
    s1.setFrozenRows(1);
  }

  // Sheet PendingRegistrasi
  var s2 = ss.getSheetByName(SHEETS.PENDING);
  if (!s2) s2 = ss.insertSheet(SHEETS.PENDING);
  if (s2.getLastRow() === 0) {
    var h2 = ['id','nomorAntrian','namaClient','noHp','jenisMotor','noPol','warnaMotor',
              'jumlahHelm','tanggalKeluar','catatan','qrCodeTandaTerima','createdAt','status'];
    s2.appendRow(h2);
    s2.getRange(1,1,1,h2.length).setBackground('#d97706').setFontColor('#fff').setFontWeight('bold');
    s2.setFrozenRows(1);
  }

  // Sheet Settings
  var s3 = ss.getSheetByName(SHEETS.SETTINGS);
  if (!s3) s3 = ss.insertSheet(SHEETS.SETTINGS);
  if (s3.getLastRow() === 0) {
    s3.appendRow(['key','value']);
    s3.appendRow(['tarif','10000']);
    s3.appendRow(['profile','{"nama":"Admin ParkSafe","foto":""}']);
    s3.appendRow(['qris','{"qrisUmum":"","qrisBCA":"","rekeningBCA":"","namaRekening":"","namaUsaha":"ParkSafe"}']);
    s3.getRange(1,1,1,2).setBackground('#059669').setFontColor('#fff').setFontWeight('bold');
    s3.setFrozenRows(1);
  }

  // Hapus Sheet1 default
  var def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);

  SpreadsheetApp.getUi().alert('✅ Database siap! Lanjutkan ke Deploy.');
}

// ===== WEB APP ENTRY =====
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setTitle('ParkSafe — Penitipan Motor')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ===== HELPERS =====
function _sheet(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}

function _readAll(name) {
  var s = _sheet(name);
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  var headers = data[0];
  var out = [];
  for (var i = 1; i < data.length; i++) {
    var row = {};
    for (var j = 0; j < headers.length; j++) {
      row[headers[j]] = data[i][j];
    }
    out.push(row);
  }
  return out;
}

function _appendRow(name, obj, headers) {
  var s = _sheet(name);
  var row = headers.map(function(h) { return obj[h] !== undefined ? obj[h] : ''; });
  s.appendRow(row);
}

function _findRow(name, id) {
  var s = _sheet(name);
  var data = s.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) return i + 1;
  }
  return -1;
}

function _getSetting(key) {
  var s = _sheet(SHEETS.SETTINGS);
  var data = s.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === key) return data[i][1];
  }
  return null;
}

function _setSetting(key, value) {
  var s = _sheet(SHEETS.SETTINGS);
  var data = s.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      s.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  s.appendRow([key, value]);
}

// ===== HEADERS =====
var REC_H = ['id','nomorPenitipan','namaClient','noHp','jenisMotor','noPol','warnaMotor',
             'jumlahHelm','fotoMotor','tanggalMasuk','waktuMasuk','tanggalKeluar','waktuKeluar',
             'jumlahJam','jumlahHari','tarifPerHari','totalBiaya','status','metodePembayaran',
             'catatan','qrCode','createdAt'];

var PND_H = ['id','nomorAntrian','namaClient','noHp','jenisMotor','noPol','warnaMotor',
             'jumlahHelm','tanggalKeluar','catatan','qrCodeTandaTerima','createdAt','status'];

// ===== API: LOAD ALL (dipanggil saat app init) =====
function gasLoadAll() {
  var records = _readAll(SHEETS.RECORDS);
  var pending = _readAll(SHEETS.PENDING);
  var tarif = Number(_getSetting('tarif')) || 10000;
  var profile = {};
  var qris = {};
  try { profile = JSON.parse(_getSetting('profile') || '{}'); } catch(e) {}
  try { qris = JSON.parse(_getSetting('qris') || '{}'); } catch(e) {}
  return { records: records, pending: pending, tarif: tarif, profile: profile, qris: qris };
}

// ===== API: RECORDS =====
function gasSaveRecord(record) {
  _appendRow(SHEETS.RECORDS, record, REC_H);
  return { ok: true };
}

function gasUpdateRecord(record) {
  var row = _findRow(SHEETS.RECORDS, record.id);
  if (row < 0) return { ok: false };
  var s = _sheet(SHEETS.RECORDS);
  // Update seluruh baris
  var vals = REC_H.map(function(h) { return record[h] !== undefined ? record[h] : ''; });
  s.getRange(row, 1, 1, vals.length).setValues([vals]);
  return { ok: true };
}

function gasDeleteRecord(id) {
  var row = _findRow(SHEETS.RECORDS, id);
  if (row < 0) return { ok: false };
  _sheet(SHEETS.RECORDS).deleteRow(row);
  return { ok: true };
}

// ===== API: PENDING =====
function gasSavePending(record) {
  _appendRow(SHEETS.PENDING, record, PND_H);
  return { ok: true };
}

function gasUpdatePending(record) {
  var row = _findRow(SHEETS.PENDING, record.id);
  if (row < 0) return { ok: false };
  var s = _sheet(SHEETS.PENDING);
  var vals = PND_H.map(function(h) { return record[h] !== undefined ? record[h] : ''; });
  s.getRange(row, 1, 1, vals.length).setValues([vals]);
  return { ok: true };
}

function gasDeletePending(id) {
  var row = _findRow(SHEETS.PENDING, id);
  if (row < 0) return { ok: false };
  _sheet(SHEETS.PENDING).deleteRow(row);
  return { ok: true };
}

// ===== API: SETTINGS =====
function gasGetProfile() {
  try { return JSON.parse(_getSetting('profile') || '{}'); } catch(e) { return {}; }
}
function gasSetProfile(p) { _setSetting('profile', JSON.stringify(p)); return { ok: true }; }

function gasGetTarif() { return Number(_getSetting('tarif')) || 10000; }
function gasSetTarif(t) { _setSetting('tarif', String(t)); return { ok: true }; }

function gasGetQRIS() {
  try { return JSON.parse(_getSetting('qris') || '{}'); } catch(e) { return {}; }
}
function gasSetQRIS(q) { _setSetting('qris', JSON.stringify(q)); return { ok: true }; }

// ===== API: COUNTERS =====
function gasNextPenitipan() {
  var d = new Date();
  var prefix = 'PTM-' + d.getFullYear() +
    ('0' + (d.getMonth()+1)).slice(-2) +
    ('0' + d.getDate()).slice(-2);
  var all = _readAll(SHEETS.RECORDS);
  var count = 0;
  all.forEach(function(r) { if (String(r.nomorPenitipan).indexOf(prefix) === 0) count++; });
  return prefix + '-' + ('000' + (count+1)).slice(-3);
}

function gasNextAntrian() {
  var d = new Date();
  var prefix = 'ANT-' + d.getFullYear() +
    ('0' + (d.getMonth()+1)).slice(-2) +
    ('0' + d.getDate()).slice(-2);
  var all = _readAll(SHEETS.PENDING);
  var count = 0;
  all.forEach(function(r) { if (String(r.nomorAntrian).indexOf(prefix) === 0) count++; });
  return prefix + '-' + ('000' + (count+1)).slice(-3);
}
`;

export default function DeployGuide() {
  const [copied, setCopied] = useState<string | null>(null);
  const [openStep, setOpenStep] = useState(1);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const steps = [
    {
      num: 1,
      title: 'Buat Google Spreadsheet Baru',
      icon: <Table size={20} />,
      color: 'from-emerald-500 to-green-600',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Buka Google Sheets dan buat spreadsheet baru (kosong, tidak perlu isi apapun).</p>
          <a
            href="https://sheets.google.com/create"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            <ExternalLink size={16} /> Buat Spreadsheet Baru
          </a>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400/80">
            <AlertTriangle size={14} className="inline mr-1" />
            Catat URL spreadsheet ini — Anda akan butuhkan nanti.
          </div>
        </div>
      ),
    },
    {
      num: 2,
      title: 'Buka Apps Script Editor',
      icon: <FileCode size={20} />,
      color: 'from-blue-500 to-blue-700',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Di spreadsheet yang baru dibuat:</p>
          <ol className="text-white/50 text-sm space-y-2 list-decimal list-inside">
            <li>Klik menu <strong className="text-white/80">Extensions</strong> → <strong className="text-white/80">Apps Script</strong></li>
            <li>Editor Apps Script akan terbuka di tab baru</li>
            <li>Hapus semua kode default yang ada di <code className="bg-white/10 px-1.5 py-0.5 rounded text-blue-400">Code.gs</code></li>
          </ol>
        </div>
      ),
    },
    {
      num: 3,
      title: 'Paste Kode Code.gs',
      icon: <FileCode size={20} />,
      color: 'from-purple-500 to-purple-700',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Copy kode di bawah ini, lalu paste di editor Apps Script menggantikan semua kode yang ada:</p>
          <div className="relative">
            <pre className="bg-gray-950 rounded-xl p-4 text-xs text-green-400 overflow-x-auto max-h-72 overflow-y-auto border border-white/10 font-mono">
              {GAS_CODE_GS}
            </pre>
            <button
              onClick={() => handleCopy(GAS_CODE_GS, 'code.gs')}
              className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all"
            >
              {copied === 'code.gs' ? <CheckCircle size={16} className="text-emerald-400" /> : <Copy size={16} />}
            </button>
          </div>
          <button
            onClick={() => handleCopy(GAS_CODE_GS, 'code.gs')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {copied === 'code.gs' ? <CheckCircle size={16} /> : <Copy size={16} />}
            {copied === 'code.gs' ? 'Tersalin!' : 'Copy Kode Code.gs'}
          </button>
        </div>
      ),
    },
    {
      num: 4,
      title: 'Buat File index.html',
      icon: <FileCode size={20} />,
      color: 'from-orange-500 to-red-600',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Di editor Apps Script, buat file HTML baru:</p>
          <ol className="text-white/50 text-sm space-y-2 list-decimal list-inside">
            <li>Klik tombol <strong className="text-white/80">+</strong> di samping "Files"</li>
            <li>Pilih <strong className="text-white/80">HTML</strong></li>
            <li>Beri nama: <code className="bg-white/10 px-1.5 py-0.5 rounded text-orange-400">index</code> (tanpa .html)</li>
            <li>Hapus semua kode default yang muncul</li>
            <li>Buka file <code className="bg-white/10 px-1.5 py-0.5 rounded text-orange-400">dist/index.html</code> dari hasil build project ini</li>
            <li>Copy <strong className="text-white/80">seluruh isi</strong> file tersebut, paste ke editor</li>
          </ol>
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400/80 space-y-1">
            <p><strong>💡 Cara mendapatkan dist/index.html:</strong></p>
            <p>Jalankan <code className="bg-white/10 px-1 rounded">npm run build</code> di project ini.</p>
            <p>File hasil build ada di folder <code className="bg-white/10 px-1 rounded">dist/index.html</code></p>
            <p>File ini berisi seluruh app dalam satu file HTML.</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400/80">
            <AlertTriangle size={14} className="inline mr-1" />
            Pastikan nama file harus <strong>index</strong> (sesuai dengan <code>doGet()</code> di Code.gs).
          </div>
        </div>
      ),
    },
    {
      num: 5,
      title: 'Jalankan setupDatabase()',
      icon: <Table size={20} />,
      color: 'from-emerald-500 to-teal-600',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Setup spreadsheet sebagai database:</p>
          <ol className="text-white/50 text-sm space-y-2 list-decimal list-inside">
            <li>Di editor Apps Script, pastikan file <code className="bg-white/10 px-1.5 py-0.5 rounded text-green-400">Code.gs</code> aktif</li>
            <li>Pada dropdown fungsi di atas, pilih <strong className="text-white/80">setupDatabase</strong></li>
            <li>Klik tombol <strong className="text-white/80">▶ Run</strong></li>
            <li>Klik <strong className="text-white/80">Review permissions</strong> → pilih akun Google Anda → <strong className="text-white/80">Allow</strong></li>
            <li>Tunggu sampai muncul alert "✅ Database siap!"</li>
          </ol>
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400/80 space-y-1">
            <p><strong>✅ Setelah berhasil, buka Spreadsheet Anda.</strong></p>
            <p>Akan ada 3 sheet otomatis terbuat:</p>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-0.5 bg-blue-500/20 rounded text-blue-400">DataPenitipan</span>
              <span className="px-2 py-0.5 bg-amber-500/20 rounded text-amber-400">PendingRegistrasi</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 rounded text-emerald-400">Settings</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      num: 6,
      title: 'Deploy sebagai Web App',
      icon: <Globe size={20} />,
      color: 'from-cyan-500 to-blue-600',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Deploy aplikasi agar bisa diakses via browser:</p>
          <ol className="text-white/50 text-sm space-y-2 list-decimal list-inside">
            <li>Klik <strong className="text-white/80">Deploy</strong> → <strong className="text-white/80">New deployment</strong></li>
            <li>Klik icon ⚙️ → pilih <strong className="text-white/80">Web app</strong></li>
            <li>Isi konfigurasi:
              <ul className="list-disc list-inside ml-4 mt-1 space-y-0.5">
                <li>Description: <em className="text-white/60">ParkSafe v1</em></li>
                <li>Execute as: <strong className="text-emerald-400">Me</strong></li>
                <li>Who has access: <strong className="text-emerald-400">Anyone</strong></li>
              </ul>
            </li>
            <li>Klik <strong className="text-white/80">Deploy</strong></li>
            <li>Klik <strong className="text-white/80">Authorize access</strong> → pilih akun → <strong className="text-white/80">Allow</strong></li>
            <li><strong className="text-emerald-400">Salin URL Web App</strong> yang muncul</li>
          </ol>
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400/80">
            <p><strong>🎉 SELESAI!</strong></p>
            <p className="mt-1">Buka URL tersebut di browser — aplikasi ParkSafe Anda sudah live!</p>
          </div>
        </div>
      ),
    },
    {
      num: 7,
      title: 'Update Deployment (Jika Ada Perubahan)',
      icon: <Rocket size={20} />,
      color: 'from-pink-500 to-rose-600',
      content: (
        <div className="space-y-3">
          <p className="text-white/60 text-sm">Jika Anda update kode, deploy ulang:</p>
          <ol className="text-white/50 text-sm space-y-2 list-decimal list-inside">
            <li>Klik <strong className="text-white/80">Deploy</strong> → <strong className="text-white/80">Manage deployments</strong></li>
            <li>Klik icon ✏️ (edit) pada deployment yang ada</li>
            <li>Pada "Version", pilih <strong className="text-white/80">New version</strong></li>
            <li>Klik <strong className="text-white/80">Deploy</strong></li>
          </ol>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400/80">
            <AlertTriangle size={14} className="inline mr-1" />
            URL tetap sama setelah update. Tapi refresh browser (Ctrl+Shift+R) agar cache ter-clear.
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Rocket size={28} className="text-blue-400" /> Deploy ke Google Apps Script
        </h2>
        <p className="text-white/50 text-sm mt-1">
          Ikuti langkah berikut untuk deploy aplikasi ParkSafe ke Google Apps Script + Spreadsheet
        </p>
      </div>

      {/* Architecture Info */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-3">🏗️ Arsitektur Deployment</h3>
        <div className="grid grid-cols-3 gap-3 text-center text-xs mb-4">
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-blue-400 font-bold text-lg mb-1">📱</p>
            <p className="text-blue-400 font-semibold">Frontend</p>
            <p className="text-white/40">React SPA</p>
            <p className="text-white/30">di dalam index.html</p>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <p className="text-purple-400 font-bold text-lg mb-1">⚙️</p>
            <p className="text-purple-400 font-semibold">Backend</p>
            <p className="text-white/40">Google Apps Script</p>
            <p className="text-white/30">Code.gs</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-400 font-bold text-lg mb-1">🗄️</p>
            <p className="text-emerald-400 font-semibold">Database</p>
            <p className="text-white/40">Google Spreadsheet</p>
            <p className="text-white/30">3 Sheet otomatis</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 text-white/30 text-xs">
          <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400">Browser</span>
          <span>→</span>
          <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-400">GAS Web App</span>
          <span>→</span>
          <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400">Spreadsheet DB</span>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step) => (
          <div key={step.num} className="glass-card rounded-xl overflow-hidden">
            <button
              onClick={() => setOpenStep(openStep === step.num ? 0 : step.num)}
              className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/5 transition-colors"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-lg shrink-0`}>
                {step.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">
                  <span className="text-white/40 mr-2">Langkah {step.num}</span>
                  {step.title}
                </p>
              </div>
              {openStep === step.num ? (
                <ChevronDown size={18} className="text-white/30 shrink-0" />
              ) : (
                <ChevronRight size={18} className="text-white/30 shrink-0" />
              )}
            </button>
            {openStep === step.num && (
              <div className="px-4 pb-4 pl-18 animate-fade-in">
                <div className="ml-14 pt-1 border-t border-white/5">
                  <div className="pt-3">{step.content}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* File Structure Summary */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-3">📂 Struktur File di Apps Script</h3>
        <div className="bg-gray-950 rounded-xl p-4 font-mono text-xs space-y-1">
          <p className="text-emerald-400">📁 Apps Script Project</p>
          <p className="text-white/60 ml-4">├── <span className="text-blue-400">Code.gs</span> <span className="text-white/30">← Backend (copy dari Langkah 3)</span></p>
          <p className="text-white/60 ml-4">└── <span className="text-orange-400">index.html</span> <span className="text-white/30">← Frontend (copy dari dist/index.html)</span></p>
        </div>
      </div>

      {/* Spreadsheet Structure */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-3">📊 Sheet yang Dibuat Otomatis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-blue-400 font-bold mb-1">DataPenitipan</p>
            <p className="text-white/40">Data motor yang dititipkan</p>
            <p className="text-white/30 mt-1">22 kolom</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <p className="text-amber-400 font-bold mb-1">PendingRegistrasi</p>
            <p className="text-white/40">Antrian registrasi dari client</p>
            <p className="text-white/30 mt-1">13 kolom</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-emerald-400 font-bold mb-1">Settings</p>
            <p className="text-white/40">Profil, tarif, QRIS</p>
            <p className="text-white/30 mt-1">key-value store</p>
          </div>
        </div>
      </div>

      {/* Quick Copy Buttons */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-white font-semibold mb-3">⚡ Quick Copy</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleCopy(GAS_CODE_GS, 'quick-code')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {copied === 'quick-code' ? <CheckCircle size={16} /> : <Copy size={16} />}
            Copy Code.gs
          </button>
          <a
            href="https://sheets.google.com/create"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <ExternalLink size={16} /> Buat Spreadsheet
          </a>
          <a
            href="https://script.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/10 hover:bg-white/15 text-white/70 hover:text-white px-4 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 text-sm"
          >
            <FileCode size={16} /> Buka Apps Script
          </a>
        </div>
      </div>
    </div>
  );
}
