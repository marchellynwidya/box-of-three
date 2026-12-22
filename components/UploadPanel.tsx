'use client';

import { useEffect, useRef, useState } from 'react';

const FRAMES = [['putih', 'Klasik'], ['film', 'Film'], ['perangko', 'Perangko'], ['kotak', 'Kotak-kotak']];
const NAMES = ['Rangga', 'Taka', 'Celine'];
const toHex = (t: string) => Array.from(new TextEncoder().encode(t), (b) => b.toString(16).padStart(2, '0')).join('');

export default function UploadPanel({ onUploaded }: { onUploaded: () => void }) {
  const [uploader, setUploader] = useState('');
  const [frame, setFrame] = useState('putih');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo || !photo.type.startsWith('image/')) return setPreview('');
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function upload(file: File, kind: 'photo' | 'audio') {
    setBusy(true);
    setMessage('');
    // pilihan bingkai disimpan di nama file, jadi API tidak perlu diubah
    const named = kind === 'photo' ? new File([file], `bingkai-${frame}-${description.trim() ? `ket-${toHex(description.trim())}-` : ''}${file.name}`, { type: file.type }) : file;
    const form = new FormData();
    form.append('file', named);
    form.append('kind', kind);
    form.append('uploader', uploader);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error();
      setMessage(kind === 'photo' ? 'Foto berhasil diunggah!' : 'Lagu berhasil diunggah!');
      setPhoto(null);
      setDescription('');
      onUploaded();
    } catch {
      setMessage('Gagal upload, coba lagi.');
    }
    setBusy(false);
  }

  function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f || busy) return;
    if (!f.type.startsWith('image/') && !f.type.startsWith('audio/')) return setMessage('File harus foto atau lagu.');
    setMessage('');
    setPhoto(f);
    setStep(f.type.startsWith('audio/') ? 2 : 1);
  }

  const isSong = photo?.type.startsWith('audio/') ?? false;

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}
      className="space-y-3 rounded-2xl bg-card p-5 text-center shadow-soft">
      <h2 className="font-display text-xl font-bold">Tambah kenangan</h2>
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
      <input ref={audioInput} type="file" accept="audio/*" hidden onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
      <div className="flex gap-3">
        <button onClick={() => photoInput.current?.click()} className="btn flex-1">Pilih foto</button>
        <button onClick={() => audioInput.current?.click()} className="btn !bg-terra">Upload lagu</button>
      </div>
      <p role="status" className="text-sm">{message || 'Bisa juga seret file ke kotak ini.'}</p>

      {photo && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/90 p-4">
          <div role="dialog" aria-modal="true" className="mx-auto max-w-md space-y-4 rounded-2xl bg-paper p-5">
            <h3 className="font-display text-lg font-bold">{isSong ? 'Upload lagu' : step === 1 ? '1. Pilih polaroid' : '2. Isi keterangan'}</h3>
            {isSong ? (
              <p className="break-words text-sm">{photo.name}</p>
            ) : preview && (
              <div className={`frame frame-${frame} mx-auto !w-56`}>
                <img src={preview} alt="Preview foto" className="aspect-square w-full object-cover" />
                <p className="keterangan truncate py-1.5 text-center font-hand text-xl">{description || (uploader ? `oleh ${uploader}` : 'kenangan kita')}</p>
              </div>
            )}

            {step === 1 ? (
              <>
                <div className="grid grid-cols-4 gap-2">
                  {FRAMES.map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setFrame(id)} aria-pressed={frame === id}
                      className={`rounded-lg p-2 text-xs ${frame === id ? 'ring-2 ring-terra' : ''}`}>
                      <span className={`frame frame-${id} !p-1.5 !py-3`}><span className="block aspect-square bg-moss/40" /></span>
                      <span className="mt-1 block">{label}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="btn w-full">Lanjut</button>
              </>
            ) : (
              <>
                <select value={uploader} onChange={(e) => setUploader(e.target.value)} aria-label="Nama yang upload"
                  className="w-full rounded-full border border-moss/30 bg-card px-4 py-2 text-sm">
                  <option value="">Siapa yang upload?</option>
                  {NAMES.map((n) => <option key={n}>{n}</option>)}
                </select>
                {!isSong && (
                  <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={60} aria-label="Deskripsi singkat"
                    placeholder="Deskripsi singkat foto" className="w-full rounded-full border border-moss/30 bg-card px-4 py-2 text-sm" />
                )}
                <button disabled={busy || !uploader} onClick={() => upload(photo, isSong ? 'audio' : 'photo')} className="btn w-full">
                  {busy ? 'Mengunggah...' : 'Upload sekarang'}
                </button>
                {!isSong && <button disabled={busy} onClick={() => setStep(1)} className="text-sm underline">Kembali ganti polaroid</button>}
              </>
            )}
            {message && <p role="alert" className="text-sm text-terra">{message}</p>}
            <button disabled={busy} onClick={() => { setPhoto(null); setMessage(''); }} className="block w-full text-sm underline">Batal</button>
          </div>
        </div>
      )}
    </div>
  );
}
