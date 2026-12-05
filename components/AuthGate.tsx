'use client';

import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'sf_auth_ok';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') {
        setUnlocked(true);
      }
    } catch {
      // Ignorar
    }
    setChecked(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (data.ok) {
        if (remember) {
          localStorage.setItem(STORAGE_KEY, '1');
        }
        setUnlocked(true);
      } else {
        setError(data.error || 'Contraseña incorrecta.');
      }
    } catch {
      setError('Error de conexión al validar contraseña.');
    } finally {
      setLoading(false);
    }
  }

  if (!checked) return null;
  if (unlocked) return <>{children}</>;

  return (
    <div className="sf-container" style={{ maxWidth: 420, paddingTop: 80 }}>
      <form onSubmit={handleSubmit} className="sf-card">
        <span className="sf-badge">Acceso Privado</span>
        <h1 className="sf-h1" style={{ fontSize: '1.6rem', marginBottom: 16 }}>
          StoreFinder Scout Engine
        </h1>
        <div style={{ marginBottom: 16 }}>
          <label className="sf-label">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingresa la contraseña..."
            className="sf-input"
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', marginBottom: 20, cursor: 'pointer' }}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Recordar acceso en este dispositivo
        </label>
        {error && (
          <div className="sf-alert" style={{ marginTop: 0, marginBottom: 16 }}>
            {error}
          </div>
        )}
        <button type="submit" disabled={loading} className="sf-btn sf-btn-primary" style={{ width: '100%' }}>
          {loading ? 'Verificando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
