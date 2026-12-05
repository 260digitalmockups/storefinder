'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { MarketRecord, ScoutResponse, ScoutSource, VendorLead, WebsiteStatus } from '@/lib/scraper/types';

const SOURCES: Array<{ value: ScoutSource; label: string; priority: string; needsUrl?: boolean }> = [
  { value: 'USDA_FARMERS_MARKET', label: 'USDA Farmers Markets (Directorio Maestro)', priority: 'P1' },
  { value: 'USDA_ON_FARM', label: 'USDA On-Farm Markets (Productores)', priority: 'P2' },
  { value: 'USDA_CSA', label: 'USDA CSA (Granjas Directas)', priority: 'P3' },
  { value: 'USDA_AGRITOURISM', label: 'USDA Agritourism', priority: 'P4' },
  { value: 'MANAGEMYMARKET', label: 'ManageMyMarket (URL de Vendors)', priority: 'P5', needsUrl: true },
  { value: 'MARKETSPREAD', label: 'Marketspread (URL de Mercado)', priority: 'P6', needsUrl: true },
  { value: 'CUSTOM_URL', label: 'URL de Mercado (/vendors)', priority: 'P7', needsUrl: true },
];

export default function ScoutPage() {
  const [source, setSource] = useState<ScoutSource>('USDA_FARMERS_MARKET');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [zip, setZip] = useState('');
  const [marketUrl, setMarketUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);
  const [markets, setMarkets] = useState<MarketRecord[]>([]);
  const [leads, setLeads] = useState<VendorLead[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | WebsiteStatus>('ALL');

  const selectedSource = SOURCES.find((s) => s.value === source);

  const filteredLeads = useMemo(() => {
    if (statusFilter === 'ALL') return leads;
    return leads.filter((l) => l.websiteStatus === statusFilter);
  }, [leads, statusFilter]);

  async function handleScout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMissingConfig([]);

    try {
      const res = await fetch('/api/scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          city: city.trim() || undefined,
          state: stateCode.trim() || undefined,
          zip: zip.trim() || undefined,
          marketUrl: marketUrl.trim() || undefined,
        }),
      });
      const data = (await res.json()) as ScoutResponse;
      if (!data.ok) {
        setError(data.error || 'Error desconocido al ejecutar el scraping.');
        setMissingConfig(data.missingConfig || []);
        setMarkets([]);
        setLeads([]);
      } else {
        setMarkets(data.markets || []);
        setLeads(data.leads || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de red al conectar con /api/scout');
    } finally {
      setLoading(false);
    }
  }

  function exportCsv() {
    if (filteredLeads.length === 0) return;
    const headers = [
      'Business Name',
      'Market',
      'City',
      'State',
      'Category',
      'Website Status',
      'Website URL',
      'Instagram',
      'Facebook',
      'Email',
      'Phone',
      'Source',
    ];
    const rows = filteredLeads.map((l) => [
      l.businessName,
      l.marketName,
      l.city,
      l.state,
      l.category,
      l.websiteStatus,
      l.websiteUrl,
      l.instagram,
      l.facebook,
      l.email,
      l.phone,
      l.source,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `storefinder-leads-${source.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 px-6 py-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              StoreFinder Scout Engine
            </span>
            <h1 className="text-3xl font-bold mt-2">Buscador de Negocios en Farmers Markets (USA)</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Inicio
            </Link>
            <Link
              href="/marca"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Manual de Marca
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleScout}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Fuente de Datos (Prioridad)
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as ScoutSource)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>
                    [{s.priority}] {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Ciudad (Opcional)
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ej: Austin"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Estado / ZIP
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  placeholder="TX"
                  className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="ZIP"
                  className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {selectedSource?.needsUrl && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                URL del Mercado / Directorio de Vendors
              </label>
              <input
                type="url"
                required
                value={marketUrl}
                onChange={(e) => setMarketUrl(e.target.value)}
                placeholder="https://www.managemymarket.com/..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm disabled:opacity-50"
            >
              {loading ? 'Escaneando...' : 'Ejecutar Scraping'}
            </button>

            {filteredLeads.length > 0 && (
              <div className="flex items-center gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | WebsiteStatus)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="ALL">Todos ({leads.length})</option>
                  <option value="NONE">Sin Website</option>
                  <option value="SOCIAL_ONLY">Solo Redes Sociales</option>
                  <option value="LINKTREE_ONLY">Solo Linktree</option>
                  <option value="HAS_WEBSITE">Con Website</option>
                </select>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="px-4 py-2 rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold text-sm hover:bg-emerald-50 dark:hover:bg-emerald-950"
                >
                  Exportar CSV ({filteredLeads.length})
                </button>
              </div>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-4 text-sm text-amber-900 dark:text-amber-200 space-y-2">
            <p className="font-semibold">No se pudo completar la consulta:</p>
            <p>{error}</p>
            {missingConfig.length > 0 && (
              <p className="text-xs font-mono bg-amber-100 dark:bg-amber-900/60 px-2 py-1 rounded inline-block">
                Variables requeridas: {missingConfig.join(', ')}
              </p>
            )}
          </div>
        )}

        {markets.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-bold">Mercados Encontrados ({markets.length})</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 dark:bg-slate-800 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Mercado</th>
                    <th className="px-4 py-3">Ciudad / Estado</th>
                    <th className="px-4 py-3">Website</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {markets.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-medium">{m.name}</td>
                      <td className="px-4 py-3">{[m.city, m.state, m.zip].filter(Boolean).join(', ')}</td>
                      <td className="px-4 py-3">
                        {m.website ? (
                          <a href={m.website} target="_blank" rel="noreferrer" className="text-emerald-600 underline">
                            {m.website}
                          </a>
                        ) : (
                          <span className="text-slate-400">Sin URL</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {filteredLeads.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-bold">Leads de Negocios ({filteredLeads.length})</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 dark:bg-slate-800 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Negocio</th>
                    <th className="px-4 py-3">Mercado / Ubicación</th>
                    <th className="px-4 py-3">Estado Web</th>
                    <th className="px-4 py-3">Redes / Contacto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredLeads.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 font-medium">{l.businessName}</td>
                      <td className="px-4 py-3">
                        <div>{l.marketName}</div>
                        <div className="text-xs text-slate-500">{[l.city, l.state].filter(Boolean).join(', ')}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-slate-100 dark:bg-slate-800">
                          {l.websiteStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 space-y-1 text-xs">
                        {l.instagram && <div>IG: {l.instagram}</div>}
                        {l.facebook && <div>FB: {l.facebook}</div>}
                        {l.email && <div>Email: {l.email}</div>}
                        {l.phone && <div>Tel: {l.phone}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
