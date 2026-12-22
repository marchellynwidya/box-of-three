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
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) return setPreview('');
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
      if (kind === 'photo') {
        setPhoto(null);
        setDescription('');
      }
      onUploaded();
    } catch {
      setMessage('Gagal upload, coba lagi.');
    }
    setBusy(false);
  }

  function pick(files: FileList | null, kind: 'photo' | 'audio') {
    const f = files?.[0];
    if (!f || busy) return;
    setMessage('');
    if (kind === 'photo') return setPhoto(f);
    if (!uploader) return setMessage('Pilih namamu dulu.');
    upload(f, kind);
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const type = e.dataTransfer.files[0]?.type ?? '';
        if (type.startsWith('image/')) pick(e.dataTransfer.files, 'photo');
        if (type.startsWith('audio/')) pick(e.dataTransfer.files, 'audio');
      }}
      className="space-y-4 rounded-2xl bg-card p-5 shadow-soft"
    >
      <select value={uploader} onChange={(e) => setUploader(e.target.value)} aria-label="Nama yang upload"
        className="w-full rounded-full border border-moss/30 bg-card px-4 py-2 text-sm outline-none focus:border-moss">
        <option value="">Siapa yang upload?</option>
        {NAMES.map((n) => <option key={n}>{n}</option>)}
      </select>
      <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={60} aria-label="Deskripsi singkat"
        placeholder="Deskripsi singkat foto" className="w-full rounded-full border border-moss/30 bg-transparent px-4 py-2 text-sm outline-none focus:border-moss" />
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Pilih bingkai polaroid</legend>
        <div className="grid grid-cols-4 gap-3">
          {FRAMES.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFrame(id)} aria-pressed={frame === id}
              className={`rounded-lg p-2 text-xs ${frame === id ? 'ring-2 ring-terra' : ''}`}>
              <span className={`frame frame-${id} !p-1.5 !pb-4`}><span className="block aspect-square bg-moss/25" /></span>
              <span className="mt-1 block">{label}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files, 'photo'); e.target.value = ''; }} />
      <input ref={audioInput} type="file" accept="audio/*" hidden onChange={(e) => { pick(e.target.files, 'audio'); e.target.value = ''; }} />
      {preview && (
        <div className={`frame frame-${frame} mx-auto !w-52`}>
          <img src={preview} alt="Preview foto" className="aspect-square w-full object-cover" />
          <p className="keterangan truncate py-1.5 text-center font-hand text-xl">{description || `oleh ${uploader || '...'}`}</p>
        </div>
      )}
      {photo ? (
        <div className="flex gap-3">
          <button disabled={busy || !uploader} onClick={() => upload(photo, 'photo')} className="btn flex-1">{uploader ? 'Upload foto ini' : 'Pilih nama dulu'}</button>
          <button disabled={busy} onClick={() => setPhoto(null)} className="btn !bg-terra">Batal</button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button disabled={busy} onClick={() => photoInput.current?.click()} className="btn flex-1">Pilih foto</button>
          <button disabled={busy} onClick={() => audioInput.current?.click()} className="btn !bg-terra">Upload lagu</button>
        </div>
      )}
      <p role="status" className="text-center text-sm">{busy ? 'Mengunggah...' : message || 'Bisa juga seret file ke kotak ini.'}</p>
    </div>
  );
}
