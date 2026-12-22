'use client';

import { useEffect, useRef, useState } from 'react';
import SongClip, { type Song } from './SongClip';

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
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [song, setSong] = useState<Song | null>(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(30);
  const [searching, setSearching] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!photo || !photo.type.startsWith('image/')) return setPreview('');
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function reset() {
    setPhoto(null); setDescription(''); setQuery(''); setSongs([]); setSong(null);
    setStart(0); setEnd(30); setNote(''); setStep(1);
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setNote('');
    const res = await fetch(`/api/lagu?q=${encodeURIComponent(query)}`).catch(() => null);
    const data = res?.ok ? await res.json() : null;
    setSongs(data?.songs ?? []);
    setNote(!data ? 'Gagal mencari, coba lagi.' : data.songs.length ? '' : 'Lagu tidak ketemu.');
    setSearching(false);
  }

  async function upload(file: File) {
    setBusy(true);
    setMessage('');
    // bingkai, lagu, dan deskripsi disimpan di nama file, jadi API upload tidak perlu diubah
    const tags = [
      `bingkai-${frame}-`,
      song ? `lagu-${song.id}-${start}-${end}-` : '',
      description.trim() ? `ket-${toHex(description.trim())}-` : '',
    ].join('');
    const form = new FormData();
    form.append('file', new File([file], tags + file.name, { type: file.type }));
    form.append('kind', 'photo');
    form.append('uploader', uploader);
    const res = await fetch('/api/upload', { method: 'POST', body: form }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setMessage('Gagal upload, coba lagi.');
    reset();
    setMessage('Foto berhasil diunggah!');
    onUploaded();
  }

  function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f || busy) return;
    if (!f.type.startsWith('image/')) return setMessage('Pilih file foto ya.');
    reset();
    setMessage('');
    setPhoto(f);
  }

  const field = 'w-full rounded-full border border-moss/30 bg-card px-4 py-2 text-sm';
  const titles = ['1. Pilih polaroid', '2. Pilih lagu', '3. Isi keterangan'];

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}
      className="mx-auto max-w-md space-y-3 rounded-2xl bg-card p-5 text-center shadow-soft">
      <h2 className="font-display text-xl font-bold">Tambah kenangan</h2>
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
      <button onClick={() => photoInput.current?.click()} className="btn w-full">Pilih foto</button>
      <p role="status" className="text-sm">{message}</p>

      {photo && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/90 p-4">
          <div role="dialog" aria-modal="true" className="mx-auto max-w-md space-y-4 rounded-2xl bg-paper p-5">
            <h3 className="font-display text-lg font-bold">{titles[step - 1]}</h3>
            {preview && (
              <div className={`frame frame-${frame} mx-auto !w-56`}>
                <img src={preview} alt="Preview foto" className="aspect-square w-full object-cover" />
                <p className="keterangan truncate py-1.5 text-center font-hand text-xl">{description || (uploader ? `oleh ${uploader}` : 'kenangan kita')}</p>
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-4 gap-2">
                {FRAMES.map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setFrame(id)} aria-pressed={frame === id}
                    className={`rounded-lg p-2 text-xs ${frame === id ? 'ring-2 ring-terra' : ''}`}>
                    <span className={`frame frame-${id} !p-1.5 !py-3`}><span className="block aspect-square bg-moss/40" /></span>
                    <span className="mt-1 block">{label}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <>
                <form onSubmit={search} className="flex gap-2">
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari judul lagu" aria-label="Cari judul lagu" className={field} />
                  <button disabled={searching} className="btn !px-4">{searching ? '...' : 'Cari'}</button>
                </form>
                {note && <p className="text-sm">{note}</p>}
                {songs.length > 0 && (
                  <ul className="max-h-44 overflow-y-auto text-left text-sm">
                    {songs.map((t) => (
                      <li key={t.id}>
                        <button onClick={() => { setSong(t); setSongs([]); setStart(0); setEnd(30); }}
                          className="w-full truncate border-b border-moss/20 py-2 text-left">{t.title} - {t.artist}</button>
                      </li>
                    ))}
                  </ul>
                )}
                {song && (
                  <>
                    <SongClip key={`${song.id}-${start}-${end}`} song={song} start={start} end={end} />
                    <label className="block text-left text-sm">Mulai: detik {start}
                      <input type="range" min={0} max={25} value={start} className="w-full accent-terra"
                        onChange={(e) => { const v = +e.target.value; setStart(v); if (end < v + 5) setEnd(v + 5); }} />
                    </label>
                    <label className="block text-left text-sm">Selesai: detik {end}
                      <input type="range" min={5} max={30} value={end} className="w-full accent-terra"
                        onChange={(e) => { const v = +e.target.value; setEnd(v); if (start > v - 5) setStart(v - 5); }} />
                    </label>
                    <button onClick={() => setSong(null)} className="text-sm underline">Hapus lagu</button>
                  </>
                )}
              </>
            )}

            {step === 3 && (
              <>
                <select value={uploader} onChange={(e) => setUploader(e.target.value)} aria-label="Nama yang upload" className={field}>
                  <option value="">Siapa yang upload?</option>
                  {NAMES.map((n) => <option key={n}>{n}</option>)}
                </select>
                <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={60} aria-label="Deskripsi singkat"
                  placeholder="Deskripsi singkat foto" className={field} />
                {song && <p className="text-sm">Lagu: {song.title} (detik {start}-{end})</p>}
              </>
            )}

            {message && <p role="alert" className="text-sm text-terra">{message}</p>}
            {step < 3 ? (
              <button onClick={() => setStep(step + 1)} className="btn w-full">{step === 2 && !song ? 'Lewati, tanpa lagu' : 'Lanjut'}</button>
            ) : (
              <button disabled={busy || !uploader} onClick={() => upload(photo)} className="btn w-full">{busy ? 'Mengunggah...' : 'Upload sekarang'}</button>
            )}
            <div className="flex justify-center gap-6 text-sm underline">
              {step > 1 && <button disabled={busy} onClick={() => setStep(step - 1)}>Kembali</button>}
              <button disabled={busy} onClick={() => { reset(); setMessage(''); }}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
