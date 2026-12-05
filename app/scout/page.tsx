'use client';

import React, { useMemo, useState } from 'react';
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
  const [extractingUrl, setExtractingUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);
  const [markets, setMarkets] = useState<MarketRecord[]>([]);
  const [leads, setLeads] = useState<VendorLead[]>([]);

  // Filtros por columna
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | WebsiteStatus>('ALL');
  const [contactFilter, setContactFilter] = useState<'ALL' | 'HAS_IG' | 'HAS_FB' | 'HAS_EMAIL' | 'HAS_PHONE'>('ALL');
  const [locationFilter, setLocationFilter] = useState('');

  const selectedSource = SOURCES.find((s) => s.value === source);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (statusFilter !== 'ALL' && l.websiteStatus !== statusFilter) return false;
      if (contactFilter === 'HAS_IG' && !l.instagram) return false;
      if (contactFilter === 'HAS_FB' && !l.facebook) return false;
      if (contactFilter === 'HAS_EMAIL' && !l.email) return false;
      if (contactFilter === 'HAS_PHONE' && !l.phone) return false;
      if (locationFilter.trim()) {
        const loc = `${l.city} ${l.state}`.toLowerCase();
        if (!loc.includes(locationFilter.toLowerCase().trim())) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hay = `${l.businessName} ${l.marketName} ${l.category} ${l.email} ${l.instagram}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, statusFilter, contactFilter, locationFilter, searchQuery]);

  const stats = useMemo(() => {
    const noWeb = leads.filter((l) => l.websiteStatus === 'NONE' || l.websiteStatus === 'SOCIAL_ONLY' || l.websiteStatus === 'LINKTREE_ONLY').length;
    const withIg = leads.filter((l) => Boolean(l.instagram)).length;
    const withEmail = leads.filter((l) => Boolean(l.email)).length;
    return { total: leads.length, noWeb, withIg, withEmail };
  }, [leads]);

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
      } else {
        if (data.markets) setMarkets(data.markets);
        if (data.leads) setLeads(data.leads);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de red al conectar con /api/scout');
    } finally {
      setLoading(false);
    }
  }

  async function extractVendorsFromMarket(m: MarketRecord) {
    if (!m.website) return;
    setExtractingUrl(m.website);
    setError(null);
    const detectedSource: ScoutSource = m.website.includes('managemymarket.com')
      ? 'MANAGEMYMARKET'
      : m.website.includes('marketspread.com')
        ? 'MARKETSPREAD'
        : 'CUSTOM_URL';

    try {
      const res = await fetch('/api/scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: detectedSource,
          marketUrl: m.website,
          city: m.city,
          state: m.state,
        }),
      });
      const data = (await res.json()) as ScoutResponse;
      if (!data.ok) {
        setError(data.error || `No se pudieron extraer vendedores de ${m.website}`);
      } else if (data.leads && data.leads.length > 0) {
        setLeads((prev) => [...prev, ...data.leads!]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de red al extraer vendedores');
    } finally {
      setExtractingUrl(null);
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
    <div className="sf-container">
      <div style={{ marginBottom: 24 }}>
        <span className="sf-badge">StoreFinder Scout Engine</span>
        <h1 className="sf-h1" style={{ fontSize: '2rem', marginBottom: 8 }}>
          Buscador de Negocios en Farmers Markets (USA)
        </h1>
      </div>

      <form onSubmit={handleScout} className="sf-card">
        <div className="sf-form-grid">
          <div>
            <label className="sf-label">Fuente de Datos (Prioridad)</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as ScoutSource)}
              className="sf-select"
            >
              {SOURCES.map((s) => (
                <option key={s.value} value={s.value}>
                  [{s.priority}] {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="sf-label">Ciudad (Opcional)</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ej: Austin"
              className="sf-input"
            />
          </div>

          <div>
            <label className="sf-label">Estado (Ej: TX)</label>
            <input
              type="text"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              placeholder="TX"
              className="sf-input"
            />
          </div>

          <div>
            <label className="sf-label">ZIP (Opcional)</label>
            <input
              type="text"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              placeholder="78701"
              className="sf-input"
            />
          </div>
        </div>

        {selectedSource?.needsUrl && (
          <div style={{ marginBottom: 20 }}>
            <label className="sf-label">URL del Mercado / Directorio de Vendors</label>
            <input
              type="url"
              required
              value={marketUrl}
              onChange={(e) => setMarketUrl(e.target.value)}
              placeholder="https://www.managemymarket.com/..."
              className="sf-input"
            />
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
          <button type="submit" disabled={loading} className="sf-btn sf-btn-primary">
            {loading ? 'Escaneando...' : 'Ejecutar Scraping'}
          </button>

          {filteredLeads.length > 0 && (
            <button type="button" onClick={exportCsv} className="sf-btn sf-btn-secondary">
              Exportar CSV ({filteredLeads.length})
            </button>
          )}
        </div>
      </form>

      {error && (
        <div className="sf-alert">
          <strong>No se pudo completar la consulta:</strong>
          <p style={{ marginTop: 4 }}>{error}</p>
          {missingConfig.length > 0 && (
            <p style={{ marginTop: 6, fontFamily: 'monospace', fontSize: '0.8rem' }}>
              Variables requeridas: {missingConfig.join(', ')}
            </p>
          )}
        </div>
      )}

      {markets.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 12 }}>
            Mercados Encontrados ({markets.length})
          </h2>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Mercado</th>
                  <th>Ciudad / Estado</th>
                  <th>Website</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td>{[m.city, m.state, m.zip].filter(Boolean).join(', ')}</td>
                    <td>
                      {m.website ? (
                        <a
                          href={m.website}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--sf-primary)', textDecoration: 'underline' }}
                        >
                          {m.website}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--sf-text-muted)' }}>Sin URL</span>
                      )}
                    </td>
                    <td>
                      {m.website && (
                        <button
                          type="button"
                          disabled={extractingUrl === m.website}
                          onClick={() => extractVendorsFromMarket(m)}
                          className="sf-btn sf-btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        >
                          {extractingUrl === m.website ? 'Extrayendo...' : 'Extraer Vendors'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {leads.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div className="sf-form-grid" style={{ marginBottom: 16 }}>
            <div className="sf-card" style={{ padding: 16 }}>
              <div className="sf-label">Total Leads</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.total}</div>
            </div>
            <div className="sf-card" style={{ padding: 16 }}>
              <div className="sf-label">Sin Website Propia</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--sf-primary)' }}>{stats.noWeb}</div>
            </div>
            <div className="sf-card" style={{ padding: 16 }}>
              <div className="sf-label">Con Instagram</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.withIg}</div>
            </div>
            <div className="sf-card" style={{ padding: 16 }}>
              <div className="sf-label">Con Email</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.withEmail}</div>
            </div>
          </div>

          <div className="sf-card" style={{ padding: 16, marginBottom: 16 }}>
            <div className="sf-form-grid" style={{ marginBottom: 0 }}>
              <div>
                <label className="sf-label">Buscar (Negocio / Mercado)</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar por texto..."
                  className="sf-input"
                />
              </div>
              <div>
                <label className="sf-label">Filtrar por Ubicación</label>
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="Ciudad o Estado..."
                  className="sf-input"
                />
              </div>
              <div>
                <label className="sf-label">Estado Website</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | WebsiteStatus)}
                  className="sf-select"
                >
                  <option value="ALL">Todos ({leads.length})</option>
                  <option value="NONE">Sin Website</option>
                  <option value="SOCIAL_ONLY">Solo Redes Sociales</option>
                  <option value="LINKTREE_ONLY">Solo Linktree</option>
                  <option value="HAS_WEBSITE">Con Website</option>
                </select>
              </div>
              <div>
                <label className="sf-label">Canal de Contacto</label>
                <select
                  value={contactFilter}
                  onChange={(e) =>
                    setContactFilter(
                      e.target.value as 'ALL' | 'HAS_IG' | 'HAS_FB' | 'HAS_EMAIL' | 'HAS_PHONE'
                    )
                  }
                  className="sf-select"
                >
                  <option value="ALL">Cualquier contacto</option>
                  <option value="HAS_IG">Con Instagram</option>
                  <option value="HAS_FB">Con Facebook</option>
                  <option value="HAS_EMAIL">Con Email</option>
                  <option value="HAS_PHONE">Con Teléfono</option>
                </select>
              </div>
            </div>
          </div>

          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Negocio</th>
                  <th>Mercado / Ubicación</th>
                  <th>Estado Web</th>
                  <th>Redes Sociales</th>
                  <th>Email / Teléfono</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600 }}>{l.businessName}</td>
                    <td>
                      <div>{l.marketName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--sf-text-muted)' }}>
                        {[l.city, l.state].filter(Boolean).join(', ')}
                      </div>
                    </td>
                    <td>
                      <span className="sf-badge" style={{ marginBottom: 0 }}>
                        {l.websiteStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {l.instagram && <div>IG: {l.instagram}</div>}
                      {l.facebook && <div>FB: {l.facebook}</div>}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {l.email && <div>{l.email}</div>}
                      {l.phone && <div>{l.phone}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
