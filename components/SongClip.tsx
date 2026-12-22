'use client';

import { useRef, useState } from 'react';

export type Song = { id: number; title: string; artist: string; preview: string; link: string };

export default function SongClip({ song, start, end, autoPlay = false }: { song: Song; start: number; end: number; autoPlay?: boolean }) {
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
      <audio ref={ref} src={song.preview}
        onLoadedMetadata={(e) => { const a = e.currentTarget; a.currentTime = start; if (autoPlay) a.play().catch(() => setPlaying(false)); }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => { const a = e.currentTarget; if (a.currentTime >= end) { a.pause(); a.currentTime = start; } }} />
      <div className="flex items-center gap-3">
        <button type="button" onClick={toggle} aria-label={playing ? 'Jeda' : 'Putar'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-ink">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{song.title}</p>
          <p className="truncate text-xs">{song.artist}</p>
        </div>
      </div>
    </div>
  );
}
