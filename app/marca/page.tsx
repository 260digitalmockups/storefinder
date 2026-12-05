'use client';

import React from 'react';
import Link from 'next/link';

const PALETTE = [
  { name: 'Emerald Primary', hex: '#059669', token: '--sf-primary' },
  { name: 'Emerald Hover', hex: '#047857', token: '--sf-primary-hover' },
  { name: 'Emerald Soft', hex: '#D1FAE5', token: '--sf-primary-soft' },
  { name: 'Slate Base', hex: '#F8FAFC', token: '--sf-bg' },
  { name: 'Slate Ink', hex: '#0F172A', token: '--sf-text' },
];

export default function BrandManualPage() {
  return (
    <div className="sf-container">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          paddingBottom: 24,
          borderBottom: '1px solid var(--sf-border)',
          marginBottom: 32,
        }}
      >
        <div>
          <span className="sf-badge">Manual de Marca</span>
          <h1 className="sf-h1" style={{ fontSize: '2rem', marginBottom: 0 }}>
            StoreFinder — Identidad Visual
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={() => window.print()} className="sf-btn sf-btn-primary">
            Exportar a PDF
          </button>
          <Link href="/" className="sf-btn sf-btn-secondary">
            Volver al Inicio
          </Link>
        </div>
      </div>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>Paleta de Colores</h2>
        <div className="sf-form-grid">
          {PALETTE.map((c) => (
            <div key={c.token} className="sf-card" style={{ padding: 16 }}>
              <div
                style={{
                  height: 64,
                  borderRadius: 8,
                  border: '1px solid var(--sf-border)',
                  backgroundColor: c.hex,
                  marginBottom: 12,
                }}
              />
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.name}</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--sf-text-muted)' }}>
                {c.hex}
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--sf-text-muted)' }}>
                {c.token}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>Tipografía y Componentes</h2>
        <div className="sf-card">
          <span className="sf-badge">Label / Tag</span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 8 }}>
            Título Principal (Bold / 28px+)
          </div>
          <p style={{ color: 'var(--sf-text-muted)', marginBottom: 20 }}>
            Cuerpo de texto optimizado para lectura rápida de tablas, métricas y flujos de prospección.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <span className="sf-btn sf-btn-primary">Botón Primario</span>
            <span className="sf-btn sf-btn-secondary">Botón Secundario</span>
          </div>
        </div>
      </section>
    </div>
  );
}
