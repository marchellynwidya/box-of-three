'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import trio from '@/assets/trio.jpg';

export default function LockPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    setLoading(false);
    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? 'Kode salah, coba lagi.');
      setCode('');
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-10 text-center">
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col items-center gap-4">
        <h1 className="font-display text-5xl font-extrabold leading-none">Kotak<br />Kenangan</h1>
        <p>Masukkan kode buat membuka kotak kenangan kita.</p>
        <input autoFocus value={code} onChange={(e) => setCode(e.target.value)} aria-label="Kode rahasia" placeholder="Masukkan kode..."
          className="w-full rounded-full bg-card px-5 py-3 text-center shadow-soft outline-none" />
        {error && <p role="alert" className="text-sm text-terra">{error}</p>}
        <button type="submit" disabled={loading || !code} className="btn !px-10">{loading ? 'Membuka...' : 'Buka'}</button>
      </form>
      <div className="frame frame-selotip max-w-[380px] -rotate-1 !pb-2.5">
        <Image src={trio} alt="Tiga sahabat tersenyum bersama" priority unoptimized className="h-auto w-full" />
      </div>
    </main>
  );
}
