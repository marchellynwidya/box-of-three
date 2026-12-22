'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Gallery, { type MediaItem } from '@/components/Gallery';
import MusicPlayer from '@/components/MusicPlayer';
import UploadPanel from '@/components/UploadPanel';
import hero from '@/assets/hero.jpg';
import daun from '@/assets/daun.jpg';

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

  useEffect(() => { loadMedia(); }, [loadMedia]);

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/lock');
    router.refresh();
  }

  return (
    <main className="min-h-screen pb-16">
      <header className="mx-auto max-w-5xl px-5 pt-8">
        <div className="flex justify-end">
          <button onClick={handleLogout} className="btn !px-4 !py-2">Kunci lagi</button>
        </div>
        <div className="grid items-center gap-8 py-4 md:grid-cols-2">
          <div>
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold leading-none">Kotak<br />Kenangan</h1>
            <p className="mt-3 font-hand text-3xl">Satu kotak, sejuta cerita.</p>
          </div>
          <div className="frame frame-selotip mx-auto w-full max-w-[440px] rotate-2 !pb-2.5">
            <Image src={hero} alt="Tiga sahabat duduk memandang langit" priority quality={95} className="h-auto w-full" />
          </div>
        </div>
      </header>

      <div className="bg-top bg-repeat-y bg-[length:100%_auto]" style={{ backgroundImage: `linear-gradient(rgba(245,234,214,.82), rgba(245,234,214,.82)), url(${daun.src})` }}>
        <div className="mx-auto max-w-5xl space-y-12 px-5 pt-6">
          <div className="grid items-start gap-5 md:grid-cols-2">
            <MusicPlayer tracks={audio} />
            <UploadPanel onUploaded={loadMedia} />
          </div>
          {loading ? <p>Memuat kenangan...</p> : <Gallery photos={photos} onDeleted={loadMedia} />}
        </div>
      </div>
    </main>
  );
}
