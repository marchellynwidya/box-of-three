'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Gallery, { type MediaItem } from '@/components/Gallery';
import MusicPlayer from '@/components/MusicPlayer';
import UploadPanel from '@/components/UploadPanel';

export default function HomePage() {
  const router = useRouter();
  const [photos, setPhotos] = useState<MediaItem[]>([]);
  const [audio, setAudio] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMedia = useCallback(async () => {
    const res = await fetch('/api/media');
    if (res.ok) {
      const data = await res.json();
      setPhotos(data.photos);
      setAudio(data.audio);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/lock');
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-ink px-5 py-8 sm:px-10 sm:py-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display italic text-4xl text-cream">Kotak Kenangan</h1>
            <p className="text-cream/50 text-sm mt-1">
              {photos.length} foto &middot; {audio.length} lagu
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-cream/40 hover:text-cream text-sm shrink-0 mt-2"
          >
            Kunci lagi
          </button>
        </header>

        <MusicPlayer tracks={audio} />

        <UploadPanel onUploaded={loadMedia} />

        <section>
          <h2 className="font-display italic text-xl text-cream/80 mb-3">Foto-foto</h2>
          {loading ? (
            <p className="text-cream/40 text-sm">Memuat...</p>
          ) : (
            <Gallery photos={photos} />
          )}
        </section>
      </div>
    </main>
  );
}
