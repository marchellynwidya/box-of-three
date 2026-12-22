'use client';

import { useEffect, useRef, useState } from 'react';
import type { MediaItem } from './Gallery';

function displayName(pathname: string) {
  const fileName = pathname.split('/').pop() ?? pathname;
  const withoutUploader = fileName.includes('__') ? fileName.split('__')[1] : fileName;
  return withoutUploader.replace(/^\d+-/, '').replace(/\.[^.]+$/, '');
}

export default function MusicPlayer({ tracks }: { tracks: MediaItem[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const current = tracks[index];

  useEffect(() => {
    setProgress(0);
    if (playing) audioRef.current?.play();
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  function togglePlay() {
    if (!current) return;
    if (playing) audioRef.current?.pause();
    else audioRef.current?.play();
    setPlaying(!playing);
  }

  const step = (n: number) => tracks.length && setIndex((i) => (i + n + tracks.length) % tracks.length);
  const reel = (
    <span className={`h-9 w-9 rounded-full border-[6px] border-dashed border-ink bg-card ${playing ? 'reel' : ''}`} />
  );

  return (
    <div className="rounded-2xl bg-moss p-5 text-card shadow-soft">
      <audio ref={audioRef} src={current?.url} onEnded={() => step(1)}
        onTimeUpdate={(e) => { const el = e.currentTarget; setProgress(el.duration ? el.currentTime / el.duration : 0); }} />
      <div className="mx-auto max-w-[260px] rounded-xl bg-paper p-3 text-ink">
        <p className="truncate border-b-2 border-terra text-center font-hand text-2xl">{current ? displayName(current.pathname) : 'Mixtape kita'}</p>
        <div className="mt-3 flex items-center justify-between rounded-full bg-sand px-5 py-2">{reel}<span className="h-6 w-16 rounded bg-ink" />{reel}</div>
      </div>
      <p className="mt-3 text-center text-sm">{current ? `diupload oleh ${current.uploader}` : 'Belum ada lagu. Upload buat diputer bareng.'}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-card/25"><div className="h-full bg-sand" style={{ width: `${progress * 100}%` }} /></div>
      <div className="mt-3 flex justify-center gap-4">
        <button onClick={() => step(-1)} disabled={!current} aria-label="Sebelumnya" className="h-11 w-11 disabled:opacity-40">⏮</button>
        <button onClick={togglePlay} disabled={!current} aria-label={playing ? 'Jeda' : 'Putar'} className="h-11 w-11 rounded-full bg-card text-ink disabled:opacity-40">{playing ? '⏸' : '▶'}</button>
        <button onClick={() => step(1)} disabled={!current} aria-label="Berikutnya" className="h-11 w-11 disabled:opacity-40">⏭</button>
      </div>
      {tracks.length > 1 && (
        <ul className="mt-3 max-h-40 overflow-y-auto text-sm">
          {tracks.map((t, i) => (
            <li key={t.pathname}>
              <button onClick={() => setIndex(i)} className={`w-full truncate border-t border-card/20 py-2 text-left ${i === index ? 'font-bold text-sand' : ''}`}>{displayName(t.pathname)}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
