'use client';

import { useRef, useState } from 'react';

export type Song = { id: number; title: string; artist: string; preview: string; link: string };

export default function SongClip({ song, start, end }: { song: Song; start: number; end: number }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  function toggle() {
    const a = ref.current!;
    if (playing) return a.pause();
    if (a.currentTime < start || a.currentTime >= end - 0.2) a.currentTime = start;
    a.play().catch(() => setPlaying(false));
  }

  return (
    <div className="rounded-xl bg-moss p-3 text-left text-card">
      <audio ref={ref} src={song.preview} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => { const a = e.currentTarget; if (a.currentTime >= end) { a.pause(); a.currentTime = start; } }} />
      <div className="flex items-center gap-3">
        <button type="button" onClick={toggle} className="shrink-0 rounded-full bg-card px-3 py-2 text-xs font-bold text-ink">{playing ? 'Jeda' : 'Putar'}</button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{song.title}</p>
          <p className="truncate text-xs">{song.artist}</p>
        </div>
      </div>
      <a href={song.link} target="_blank" rel="noreferrer" className="mt-2 block text-[11px] underline">Cuplikan dari iTunes</a>
    </div>
  );
}
