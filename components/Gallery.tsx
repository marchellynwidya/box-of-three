'use client';

import { useEffect, useState } from 'react';
import SongClip, { type Song } from './SongClip';
import Image from 'next/image';

export type MediaItem = { url: string; pathname: string; uploadedAt: string; uploader: string };

const TILT = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3'];
const frameOf = (p: string) => p.match(/bingkai-(putih|film|perangko|kotak|usang|selotip|daun)/)?.[1] ?? 'putih';

// deskripsi disimpan sebagai hex di nama file
function descriptionOf(pathname: string) {
  const hex = pathname.match(/ket-((?:[0-9a-f]{2})+)-/)?.[1];
  if (!hex) return '';
  const bytes = new Uint8Array(hex.match(/../g)!.map((h) => parseInt(h, 16)));
  return new TextDecoder().decode(bytes);
}

function originalFileName(pathname: string) {
  const fileName = pathname.split('/').pop() ?? 'foto.jpg';
  const afterUploader = fileName.includes('__') ? fileName.split('__')[1] : fileName;
  return afterUploader.replace(/^\d+-/, '').replace(/bingkai-[a-z]+-/, '').replace(/lagu-\d+-\d+-\d+-/, '').replace(/ket-[0-9a-f]+-/, '');
}

async function downloadPhoto(item: MediaItem) {
  try {
    const res = await fetch(item.url);
    const blobUrl = URL.createObjectURL(await res.blob());
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = originalFileName(item.pathname);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(item.url, '_blank');
  }
}

function PhotoSong({ pathname }: { pathname: string }) {
  const m = pathname.match(/lagu-(\d+)-(\d+)-(\d+)-/);
  const id = m?.[1];
  const [song, setSong] = useState<Song | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSong(null);
    setFailed(false);
    if (!id) return;
    fetch(`/api/lagu?id=${id}`)
      .then((r) => r.json())
      .then((d) => (d.songs?.[0] ? setSong(d.songs[0]) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [id]);

  if (!m) return null;
  if (!song) return <p className="mt-3 text-sm">{failed ? 'Lagu tidak bisa dimuat.' : 'Memuat lagu...'}</p>;
  return <div className="mt-3"><SongClip key={pathname} song={song} start={+m[2]} end={+m[3]} autoPlay /></div>;
}

export default function Gallery({ photos, onDeleted }: { photos: MediaItem[]; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState<MediaItem | null>(null);
  const [newest, setNewest] = useState(true);
  const sorted = [...photos].sort((a, b) => (newest ? 1 : -1) * (+new Date(b.uploadedAt) - +new Date(a.uploadedAt)));

  function close() {
    setActive(null);
    setConfirming(false);
    setError('');
  }

  async function remove(item: MediaItem) {
    setBusy(true);
    setError('');
    const res = await fetch('/api/hapus', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: item.url }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError('Gagal menghapus, coba lagi.');
    close();
    onDeleted();
  }

  return (
    <section>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold">Galeri</h2>
          <p className="text-sm">{photos.length} kenangan tersimpan</p>
        </div>
        <select value={newest ? 'baru' : 'lama'} onChange={(e) => setNewest(e.target.value === 'baru')} aria-label="Urutkan foto"
          className="rounded-lg bg-card px-3 py-2 text-sm shadow-soft">
          <option value="baru">Terbaru</option>
          <option value="lama">Terlama</option>
        </select>
      </div>

      {photos.length === 0 ? (
        <div className="mx-auto w-56 -rotate-2">
          <div className="frame frame-selotip">
            <div className="flex aspect-square items-center justify-center bg-moss/10 p-4 text-center text-sm">Belum ada foto. Pilih bingkai, lalu upload yang pertama.</div>
            <p className="py-2 text-center font-hand text-2xl">kenangan pertama</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4">
          {sorted.map((p, i) => (
            <figure key={p.pathname} className={`frame frame-${frameOf(p.pathname)} ${TILT[i % 4]} transition-transform hover:z-10 hover:rotate-0 hover:scale-105`}>
              <button onClick={() => { close(); setActive(p); }} className="relative block aspect-square w-full overflow-hidden" aria-label={`Buka foto dari ${p.uploader}`}>
                <Image src={p.url} alt={`Foto dari ${p.uploader}`} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
              </button>
              <figcaption className="py-1.5 text-center text-ink">
                <span className={`block truncate font-hand text-xl ${frameOf(p.pathname) === 'film' ? 'text-paper' : ''}`}>{descriptionOf(p.pathname) || `oleh ${p.uploader}`}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/95 p-4" onClick={close}>
          <div className="mx-auto flex min-h-full max-w-5xl flex-col items-center justify-center gap-4 md:flex-row" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-[60vh] w-full md:h-[80vh] md:flex-1">
              <Image src={active.url} alt={`Foto dari ${active.uploader}`} fill sizes="(max-width: 768px) 100vw, 70vw" quality={90} className="object-contain" />
            </div>
            <aside className="w-full rounded-2xl bg-card p-5 md:w-72">
              <h3 className="font-display text-lg font-bold">Info foto</h3>
              <dl className="mt-3 space-y-2 text-sm">
                {[
                  ['Deskripsi', descriptionOf(active.pathname) || '-'],
                  ['Diupload oleh', active.uploader],
                  ['Tanggal', new Date(active.uploadedAt).toLocaleDateString('id-ID', { dateStyle: 'long' })],
                  ['Jam', new Date(active.uploadedAt).toLocaleTimeString('id-ID', { timeStyle: 'short' })],
                  ['Nama file', originalFileName(active.pathname)],
                  ['Bingkai', frameOf(active.pathname)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-moss/70">{label}</dt>
                    <dd className="break-words font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <PhotoSong pathname={active.pathname} />
              {error && <p role="alert" className="mt-3 text-sm text-terra">{error}</p>}
              <div className="mt-4 flex flex-col gap-2">
                <button onClick={() => downloadPhoto(active)} className="btn">Download</button>
                {confirming ? (
                  <>
                    <p className="text-center text-sm">Hapus foto ini selamanya?</p>
                    <button disabled={busy} onClick={() => remove(active)} className="btn !bg-red-700">{busy ? 'Menghapus...' : 'Ya, hapus'}</button>
                    <button disabled={busy} onClick={() => setConfirming(false)} className="text-sm underline">Batal</button>
                  </>
                ) : (
                  <button onClick={() => setConfirming(true)} className="btn !bg-terra">Hapus</button>
                )}
                <button onClick={close} className="text-sm underline">Tutup</button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </section>
  );
}
