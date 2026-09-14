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
    if (playing) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setPlaying(!playing);
  }

  function next() {
    setIndex((i) => (i + 1) % tracks.length);
  }

  function prev() {
    setIndex((i) => (i - 1 + tracks.length) % tracks.length);
  }

  if (tracks.length === 0) {
    return (
      <div className="border border-dashed border-pinelight/60 rounded-2xl py-8 text-center text-cream/50 text-sm">
        Belum ada lagu. Upload lagu buat diputer bareng.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-pine border border-pinelight/60 p-5 flex items-center gap-4">
      <audio
        ref={audioRef}
        src={current?.url}
        onEnded={next}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress(el.duration ? el.currentTime / el.duration : 0);
        }}
      />

      <button
        onClick={togglePlay}
        aria-label={playing ? 'Jeda' : 'Putar'}
        className="shrink-0 w-12 h-12 rounded-full bg-gold text-ink flex items-center justify-center text-lg hover:bg-gold/90 transition-colors"
      >
        {playing ? '⏸' : '▶'}
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-cream font-medium">{displayName(current.pathname)}</p>
        <p className="text-cream/50 text-xs mb-2">diupload oleh {current.uploader}</p>
        <div className="h-1 rounded-full bg-pinelight/50 overflow-hidden">
          <div
            className="h-full bg-gold transition-[width]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={prev}
          aria-label="Sebelumnya"
          className="w-9 h-9 rounded-full text-cream/70 hover:text-cream hover:bg-pinelight/40 transition-colors"
        >
          ⏮
        </button>
        <button
          onClick={next}
          aria-label="Berikutnya"
          className="w-9 h-9 rounded-full text-cream/70 hover:text-cream hover:bg-pinelight/40 transition-colors"
        >
          ⏭
        </button>
      </div>
    </div>
  );
}
