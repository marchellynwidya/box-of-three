'use client';

import { useState } from 'react';
import Image from 'next/image';

export type MediaItem = {
  url: string;
  pathname: string;
  uploadedAt: string;
  uploader: string;
};

export default function Gallery({ photos }: { photos: MediaItem[] }) {
  const [active, setActive] = useState<MediaItem | null>(null);

  if (photos.length === 0) {
    return (
      <div className="border border-dashed border-pinelight/60 rounded-2xl py-16 text-center text-cream/50">
        Belum ada foto. Upload yang pertama, yuk.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {photos.map((p) => (
          <button
            key={p.pathname}
            onClick={() => setActive(p)}
            className="group relative aspect-square overflow-hidden rounded-xl bg-pinelight/30"
          >
            <Image
              src={p.url}
              alt={`Foto dari ${p.uploader}`}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 to-transparent text-[11px] text-cream/90 px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              {p.uploader}
            </span>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-ink/95 flex items-center justify-center p-4 sm:p-10"
          onClick={() => setActive(null)}
        >
          <div className="relative w-full max-w-3xl aspect-[4/3]">
            <Image
              src={active.url}
              alt={`Foto dari ${active.uploader}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <p className="absolute bottom-6 left-0 right-0 text-center text-cream/70 text-sm">
            diupload oleh {active.uploader}
          </p>
        </div>
      )}
    </>
  );
}
