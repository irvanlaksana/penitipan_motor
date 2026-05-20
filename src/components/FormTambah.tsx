import { useState, useRef } from 'react';
import { PenitipanRecord } from '../types';
import { 
  getNextNomorPenitipan, 
  generateId, 
  getDefaultTarif,
} from '../store';
import { generateQRCode } from '../qrutil';
import {
  User,
  Phone,
  Bike,
  Hash,
  Palette,
  HardHat,
  Calendar,
  Clock,
  FileText,
  Camera,
  Save,
  Loader2,
  CheckCircle,
  Info,
} from 'lucide-react';

interface FormTambahProps {
  onSave: (record: PenitipanRecord) => void;
}

// Get current time as HH:mm
function getCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function FormTambah({ onSave }: FormTambahProps) {
  const [form, setForm] = useState({
    namaClient: '',
    noHp: '',
    jenisMotor: '',
    noPol: '',
    warnaMotor: '',
    jumlahHelm: 1,
    tanggalMasuk: new Date().toISOString().split('T')[0],
    waktuMasuk: getCurrentTime(),
    catatan: '',
  });
  const [fotoMotor, setFotoMotor] = useState('');
  const [fotoPreview, setFotoPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'jumlahHelm' ? Number(value) : value }));
  };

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

  const tarif = getDefaultTarif();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.namaClient || !form.jenisMotor || !form.noPol) {
      alert('Mohon isi semua field yang wajib!');
      return;
    }
    setLoading(true);

    const nomorPenitipan = getNextNomorPenitipan();
    const record: PenitipanRecord = {
      id: generateId(),
      nomorPenitipan,
      namaClient: form.namaClient,
      noHp: form.noHp,
      jenisMotor: form.jenisMotor,
      noPol: form.noPol.toUpperCase(),
      warnaMotor: form.warnaMotor,
      jumlahHelm: form.jumlahHelm,
      fotoMotor,
      tanggalMasuk: form.tanggalMasuk,
      waktuMasuk: form.waktuMasuk,
      tanggalKeluar: '',
      waktuKeluar: '',
      jumlahJam: 0,
      jumlahHari: 0,
      tarifPerHari: tarif,
      totalBiaya: 0,
      status: 'aktif',
      metodePembayaran: 'belum_bayar',
      catatan: form.catatan,
      qrCode: '',
      createdAt: new Date().toISOString(),
    };

    const qr = await generateQRCode(record);
    record.qrCode = qr;

    onSave(record);
    setLoading(false);
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
      setForm({
        namaClient: '',
        noHp: '',
        jenisMotor: '',
        noPol: '',
        warnaMotor: '',
        jumlahHelm: 1,
        tanggalMasuk: new Date().toISOString().split('T')[0],
        waktuMasuk: getCurrentTime(),
        catatan: '',
      });
      setFotoMotor('');
      setFotoPreview('');
    }, 2000);
  };

  if (success) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 pulse-glow">
          <CheckCircle size={48} className="text-emerald-400" />
        </div>
        <h3 className="text-white text-xl font-bold mb-2">Berhasil Disimpan!</h3>
        <p className="text-white/50">Data penitipan motor telah dicatat</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Tambah Titipan Baru</h2>
        <p className="text-white/50 text-sm mt-1">Isi data pelanggan dan motor yang akan dititipkan</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Nama */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <User size={14} /> Nama Pelanggan <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="namaClient"
              value={form.namaClient}
              onChange={handleChange}
              className="input-field"
              placeholder="Masukkan nama pelanggan"
              required
            />
          </div>

          {/* No HP */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Phone size={14} /> No. Handphone
            </label>
            <input
              type="tel"
              name="noHp"
              value={form.noHp}
              onChange={handleChange}
              className="input-field"
              placeholder="08xxxxxxxxxx"
            />
          </div>

          {/* Jenis Motor */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Bike size={14} /> Jenis Motor <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="jenisMotor"
              value={form.jenisMotor}
              onChange={handleChange}
              className="input-field"
              placeholder="Contoh: Honda Vario 160"
              required
            />
          </div>

          {/* No Pol */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Hash size={14} /> Nomor Polisi <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="noPol"
              value={form.noPol}
              onChange={handleChange}
              className="input-field uppercase"
              placeholder="Contoh: B 1234 XYZ"
              required
            />
          </div>

          {/* Warna Motor */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Palette size={14} /> Warna Motor
            </label>
            <input
              type="text"
              name="warnaMotor"
              value={form.warnaMotor}
              onChange={handleChange}
              className="input-field"
              placeholder="Contoh: Hitam"
            />
          </div>

          {/* Jumlah Helm */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <HardHat size={14} /> Jumlah Helm
            </label>
            <select
              name="jumlahHelm"
              value={form.jumlahHelm}
              onChange={handleChange}
              className="input-field"
            >
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n} helm</option>
              ))}
            </select>
          </div>

          {/* Tanggal Masuk */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Calendar size={14} /> Tanggal Masuk
            </label>
            <input
              type="date"
              name="tanggalMasuk"
              value={form.tanggalMasuk}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          {/* Waktu Masuk */}
          <div>
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Clock size={14} /> Waktu Masuk
            </label>
            <input
              type="time"
              name="waktuMasuk"
              value={form.waktuMasuk}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          {/* Foto Motor */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <Camera size={14} /> Foto Motor
            </label>
            <div
              onClick={() => fileRef.current?.click()}
              className="w-full h-28 sm:h-32 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-blue-500/50 transition-colors overflow-hidden"
            >
              {fotoPreview ? (
                <img src={fotoPreview} alt="Foto Motor" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <Camera size={24} className="text-white/30 mx-auto mb-1" />
                  <span className="text-white/30 text-xs">Tap untuk foto / upload</span>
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

          {/* Catatan */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-white/70 text-sm font-medium mb-2">
              <FileText size={14} /> Catatan
            </label>
            <textarea
              name="catatan"
              value={form.catatan}
              onChange={handleChange}
              className="input-field"
              rows={3}
              placeholder="Catatan tambahan (opsional)"
            />
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-3">
            <Info size={18} className="text-blue-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-blue-400 font-semibold text-sm mb-1">Biaya Dihitung Saat Selesai</h4>
              <p className="text-white/50 text-xs">
                Biaya dihitung otomatis saat klik <strong className="text-white/70">"Selesaikan"</strong> di Data Titipan berdasarkan durasi nyata.
              </p>
              <p className="text-white/40 text-xs mt-2">
                Tarif: <span className="text-emerald-400 font-semibold">Rp {tarif.toLocaleString('id-ID')}/hari</span>
                {' '}= <span className="text-emerald-400 font-semibold">Rp {Math.round(tarif/4).toLocaleString('id-ID')}/6 jam</span>
              </p>
              <p className="text-white/30 text-xs mt-1">
                Per blok 6 jam • Sisa ≤2 jam tidak dihitung • Sisa &gt;2 jam = +1 blok
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {loading ? 'Menyimpan...' : 'Simpan & Generate QR'}
          </button>
        </div>
      </form>
    </div>
  );
}
