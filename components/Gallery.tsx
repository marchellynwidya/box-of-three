'use client';

import { useState } from 'react';
import Image from 'next/image';

export type MediaItem = {
  url: string;
  pathname: string;
  uploadedAt: string;
  uploader: string;
};

function originalFileName(pathname: string) {
  const fileName = pathname.split('/').pop() ?? 'foto.jpg';
  const afterUploader = fileName.includes('__') ? fileName.split('__')[1] : fileName;
  return afterUploader.replace(/^\d+-/, '');
}

async function downloadPhoto(item: MediaItem) {
  try {
    const res = await fetch(item.url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = originalFileName(item.pathname);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  } catch {
    // fallback kalau fetch gagal (misal offline): buka tab baru
    window.open(item.url, '_blank');
  }
}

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
          <div
            key={p.pathname}
            className="group relative aspect-square overflow-hidden rounded-xl bg-pinelight/30"
          >
            <button
              onClick={() => setActive(p)}
              className="absolute inset-0 w-full h-full"
              aria-label={`Buka foto dari ${p.uploader}`}
            >
              <Image
                src={p.url}
                alt={`Foto dari ${p.uploader}`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>

            <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 to-transparent text-[11px] text-cream/90 px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {p.uploader}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                downloadPhoto(p);
              }}
              aria-label="Download foto ini"
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-ink/70 text-cream flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-ink/90"
            >
              ⬇
            </button>
          </div>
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

          <button
            onClick={(e) => {
              e.stopPropagation();
              downloadPhoto(active);
            }}
            className="absolute top-6 right-6 px-4 py-2 rounded-full bg-gold text-ink text-sm font-medium hover:bg-gold/90 transition-colors"
          >
            ⬇ Download
          </button>

          <p className="absolute bottom-6 left-0 right-0 text-center text-cream/70 text-sm">
            diupload oleh {active.uploader}
          </p>
        </div>
      )}
    </>
  );
}