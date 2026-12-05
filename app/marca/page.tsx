'use client';

import React from 'react';
import Link from 'next/link';

const PALETTE = [
  { name: 'Emerald Primary', hex: '#059669', token: '--sf-primary', usage: 'CTAs, acciones principales y acentos' },
  { name: 'Emerald Hover', hex: '#047857', token: '--sf-primary-hover', usage: 'Estados hover y activos' },
  { name: 'Emerald Soft', hex: '#D1FAE5', token: '--sf-primary-soft', usage: 'Badges, etiquetas y resaltados' },
  { name: 'Cosmic Violet', hex: '#4C1D95', token: '--sf-cosmic', usage: 'Acentos del isotipo y gradientes' },
  { name: 'Solar Gold', hex: '#FDE047', token: '--sf-solar', usage: 'Núcleo del prisma y destellos' },
  { name: 'Slate Base', hex: '#F8FAFC', token: '--sf-bg', usage: 'Fondo principal Light Mode' },
  { name: 'Slate Ink', hex: '#0F172A', token: '--sf-text', usage: 'Tipografía principal y alto contraste' },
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
          <span className="sf-badge">Manual de Marca Privado</span>
          <h1 className="sf-h1" style={{ fontSize: '2rem', marginBottom: 0 }}>
            StoreFinder — Sistema de Identidad Visual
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
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>1. Isotipo Oficial (Claro vs. Oscuro)</h2>
        <div className="sf-form-grid">
          <div className="sf-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="56" height="56" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="mBg1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0F172A" />
                  <stop offset="55%" stopColor="#064E3B" />
                  <stop offset="100%" stopColor="#4C1D95" />
                </linearGradient>
                <linearGradient id="mPin1" x1="14" y1="8" x2="34" y2="38" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#34D399" />
                  <stop offset="50%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#FDE047" />
                </linearGradient>
              </defs>
              <rect width="48" height="48" rx="14" fill="url(#mBg1)" />
              <ellipse cx="24" cy="25" rx="19" ry="6.5" transform="rotate(-22 24 25)" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 2.5" opacity="0.85" />
              <path d="M24 7L34 17.5L24 40L14 17.5L24 7Z" fill="url(#mPin1)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="24" cy="18" r="3.2" fill="#0F172A" stroke="#FDE047" strokeWidth="1.5" />
            </svg>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#059669' }}>StoreFinder</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--sf-text-muted)' }}>Aplicación sobre fondo claro</div>
            </div>
          </div>

          <div className="sf-card" style={{ backgroundColor: '#0F172A', color: '#F8FAFC', display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="56" height="56" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect width="48" height="48" rx="14" fill="url(#mBg1)" stroke="#334155" strokeWidth="1" />
              <ellipse cx="24" cy="25" rx="19" ry="6.5" transform="rotate(-22 24 25)" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 2.5" opacity="0.85" />
              <path d="M24 7L34 17.5L24 40L14 17.5L24 7Z" fill="url(#mPin1)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="24" cy="18" r="3.2" fill="#0F172A" stroke="#FDE047" strokeWidth="1.5" />
            </svg>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#34D399' }}>StoreFinder</div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Aplicación sobre fondo oscuro</div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>2. Paleta de Colores y Tokens CSS</h2>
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
              <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--sf-text-muted)' }}>{c.hex}</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--sf-text-muted)', marginBottom: 6 }}>{c.token}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--sf-text-muted)' }}>{c.usage}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>3. Tipografía, Jerarquía y Componentes</h2>
        <div className="sf-card">
          <span className="sf-badge">Label / Tag</span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 8 }}>
            Título Principal (System Sans Bold / 28px–48px)
          </div>
          <p style={{ color: 'var(--sf-text-muted)', marginBottom: 20 }}>
            Cuerpo de texto optimizado para lectura rápida de tablas CRM, métricas 3D y flujos de prospección comercial.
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
