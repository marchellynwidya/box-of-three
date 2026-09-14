'use client';

import { useRef, useState } from 'react';

export default function UploadPanel({ onUploaded }: { onUploaded: () => void }) {
  const [uploader, setUploader] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  async function upload(file: File, kind: 'photo' | 'audio') {
    setBusy(true);
    setMessage('');

    const form = new FormData();
    form.append('file', file);
    form.append('kind', kind);
    form.append('uploader', uploader || 'Seseorang');

    const res = await fetch('/api/upload', { method: 'POST', body: form });

    setBusy(false);

    if (res.ok) {
      setMessage(kind === 'photo' ? 'Foto keupload!' : 'Lagu keupload!');
      onUploaded();
    } else {
      setMessage('Gagal upload, coba lagi.');
    }
  }

  return (
    <div className="rounded-2xl bg-pine/60 border border-pinelight/60 p-5 space-y-4">
      <div>
        <label className="block text-xs text-cream/60 mb-1">Nama kamu</label>
        <input
          value={uploader}
          onChange={(e) => setUploader(e.target.value)}
          placeholder="Biar keliatan siapa yang upload"
          className="w-full bg-ink/40 rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream/30 outline-none border border-pinelight/40 focus:border-gold"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          ref={photoInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f, 'photo');
            e.target.value = '';
          }}
        />
        <button
          disabled={busy}
          onClick={() => photoInput.current?.click()}
          className="px-4 py-2 rounded-full bg-gold text-ink text-sm font-medium disabled:opacity-40 hover:bg-gold/90 transition-colors"
        >
          + Foto
        </button>

        <input
          ref={audioInput}
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f, 'audio');
            e.target.value = '';
          }}
        />
        <button
          disabled={busy}
          onClick={() => audioInput.current?.click()}
          className="px-4 py-2 rounded-full border border-gold text-gold text-sm font-medium disabled:opacity-40 hover:bg-gold/10 transition-colors"
        >
          + Lagu
        </button>

        {busy && <span className="text-cream/50 text-sm self-center">Mengupload...</span>}
        {!busy && message && <span className="text-cream/50 text-sm self-center">{message}</span>}
      </div>
    </div>
  );
}
