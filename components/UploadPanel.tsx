'use client';

import { useRef, useState } from 'react';

const FRAMES = [['putih', 'Putih'], ['usang', 'Usang'], ['selotip', 'Selotip'], ['daun', 'Daun']];

export default function UploadPanel({ onUploaded }: { onUploaded: () => void }) {
  const [uploader, setUploader] = useState('');
  const [frame, setFrame] = useState('putih');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  async function upload(file: File, kind: 'photo' | 'audio') {
    setBusy(true);
    setMessage('');
    // pilihan bingkai disimpan di nama file, jadi API tidak perlu diubah
    const named = kind === 'photo' ? new File([file], `bingkai-${frame}-${file.name}`, { type: file.type }) : file;
    const form = new FormData();
    form.append('file', named);
    form.append('kind', kind);
    form.append('uploader', uploader || 'Seseorang');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error();
      setMessage(kind === 'photo' ? 'Foto berhasil diunggah!' : 'Lagu berhasil diunggah!');
      onUploaded();
    } catch {
      setMessage('Gagal upload, coba lagi.');
    }
    setBusy(false);
  }

  function pick(files: FileList | null, kind: 'photo' | 'audio') {
    const f = files?.[0];
    if (f && !busy) upload(f, kind);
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
      <input value={uploader} onChange={(e) => setUploader(e.target.value)} aria-label="Nama kamu" placeholder="Nama kamu"
        className="w-full rounded-full border border-moss/30 bg-transparent px-4 py-2 text-sm outline-none focus:border-moss" />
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
      <div className="flex gap-3">
        <button disabled={busy} onClick={() => photoInput.current?.click()} className="btn flex-1">Upload foto</button>
        <button disabled={busy} onClick={() => audioInput.current?.click()} className="btn !bg-terra">Upload lagu</button>
      </div>
      <p role="status" className="text-center text-sm">{busy ? 'Mengunggah...' : message || 'Bisa juga seret file ke kotak ini.'}</p>
    </div>
  );
}
