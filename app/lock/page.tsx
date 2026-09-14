'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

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
    <main className="min-h-screen bg-ink flex items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col items-center gap-6 text-center"
      >
        <span className="text-5xl">🔒</span>
        <div className="space-y-1">
          <h1 className="font-display italic text-3xl text-cream">Kotak Kenangan</h1>
          <p className="text-cream/60 text-sm">Masukkan kode buat lihat isinya.</p>
        </div>

        <input
          autoFocus
          inputMode="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Kode rahasia"
          className="w-full text-center tracking-[0.3em] uppercase bg-transparent border-b-2 border-pinelight focus:border-gold text-cream placeholder:text-cream/30 py-3 outline-none transition-colors"
        />

        {error && <p className="text-clay text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading || code.length === 0}
          className="w-full py-3 rounded-full bg-gold text-ink font-semibold disabled:opacity-40 hover:bg-gold/90 transition-colors"
        >
          {loading ? 'Membuka...' : 'Buka'}
        </button>
      </form>
    </main>
  );
}
