'use client';

import React from 'react';
import Link from 'next/link';

const PALETTE = [
  { name: 'Emerald Primary', hex: '#059669', token: '--color-primary' },
  { name: 'Emerald Dark', hex: '#047857', token: '--color-primary-dark' },
  { name: 'Slate Base Light', hex: '#F8FAFC', token: '--color-bg-light' },
  { name: 'Slate Base Dark', hex: '#020617', token: '--color-bg-dark' },
  { name: 'Amber Alert', hex: '#D97706', token: '--color-accent' },
];

export default function BrandManualPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 px-6 py-12">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              Manual de Marca
            </span>
            <h1 className="text-3xl font-bold mt-2">StoreFinder — Identidad Visual</h1>
          </div>
          <div className="flex gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              Exportar a PDF
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium"
            >
              Volver al Inicio
            </Link>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Paleta de Colores</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PALETTE.map((c) => (
              <div
                key={c.token}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
              >
                <div className="h-16 rounded-lg border border-slate-200 dark:border-slate-700" style={{ backgroundColor: c.hex }} />
                <div className="font-semibold text-sm">{c.name}</div>
                <div className="text-xs font-mono text-slate-500">{c.hex}</div>
                <div className="text-xs font-mono text-slate-400">{c.token}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Tipografía y Jerarquía</h2>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Label / Tag</div>
            <div className="text-3xl font-bold">Título Principal (Bold / 30px+)</div>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Cuerpo de texto optimizado para lectura rápida de tablas, métricas y flujos de prospección.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
