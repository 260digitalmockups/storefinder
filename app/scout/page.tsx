'use client';

import React, { useEffect, useMemo, useState } from 'react';
import ArgentinaMap from '@/components/ArgentinaMap';
import UsaMap from '@/components/UsaMap';
import type { Region, VendorLead, WebsiteStatus } from '@/lib/scraper/types';

type ViewMode = 'TABLE' | 'SAVED' | 'CHARTS' | 'MAP';

function inferBusinessType(l: VendorLead): string {
  const text = `${l.businessName} ${l.description || ''} ${l.category || ''}`.toLowerCase();
  if (/(bakery|bread|cake|pie|cookie|chocolate|candy|taco|food|kitchen|catering|coffee|tea|jam|honey|sauce|salsa|tortilla|tamale|vietnam|bbq|cheese|dairy|ice cream|pastry)/.test(text)) {
    return 'Comida / Repostería';
  }
  if (/(craft|wood|art|candle|soap|pottery|leather|jewelry|textile|flower|floral|lavender|herb|nursery)/.test(text)) {
    return 'Artesanías / Makers';
  }
  if (l.source === 'USDA_CSA') return 'CSA';
  if (l.source === 'USDA_AGRITOURISM') return 'Agritourism';
  if (l.source === 'USDA_ON_FARM') return 'Granja / Productor';
  return 'Mercado / Vendors';
}

export default function ScoutPage() {
  const [region, setRegion] = useState<Region>('US');
  const [leads, setLeads] = useState<VendorLead[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('TABLE');
  const [statusText, setStatusText] = useState('Conectando con base de datos...');
  const [error, setError] = useState<string | null>(null);

  // Filtros por columna
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | WebsiteStatus>('ALL');
  const [contactFilter, setContactFilter] = useState<'ALL' | 'HAS_IG' | 'HAS_FB' | 'HAS_EMAIL' | 'HAS_PHONE'>('ALL');
  const [locationFilter, setLocationFilter] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  useEffect(() => {
    let active = true;
    setLeads([]);
    setStatusText(`Conectando con base de datos (${region})...`);

    // 1. Carga inmediata desde Redis
    fetch(`/api/scout?region=${region}`)
      .then((r) => r.json())
      .then((d: { ok?: boolean; leads?: VendorLead[] }) => {
        if (!active) return;
        if (d.ok && Array.isArray(d.leads)) {
          setLeads(d.leads);
          setStatusText(`Auto-Scout (${region}) activo • ${d.leads.length} negocios cargados`);
        }
      })
      .catch(() => {});

    // 2. Auto-Scout continuo en segundo plano cada 30s
    const runTick = () => {
      fetch(`/api/cron/scout?region=${region}`)
        .then((r) => r.json())
        .then((d: { ok?: boolean; scanned?: { state: string; source: string }; leads?: VendorLead[]; error?: string }) => {
          if (!active) return;
          if (d.scanned) {
            setStatusText(`Auto-Scout (${region}) activo • Último escaneo: ${d.scanned.state} (${d.scanned.source})`);
          }
          if (d.ok && Array.isArray(d.leads)) {
            setLeads(d.leads);
            setError(null);
          } else if (d.error) {
            setError(d.error);
          }
        })
        .catch(() => {});
    };

    runTick();
    const timer = setInterval(runTick, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [region]);

  const businessTypes = useMemo(() => {
    const set = new Set<string>();
    for (const l of leads) {
      set.add(inferBusinessType(l));
    }
    return Array.from(set).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (viewMode === 'SAVED' && !l.favorite) return false;
      if (typeFilter !== 'ALL' && inferBusinessType(l) !== typeFilter) return false;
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
        const hay = `${l.businessName} ${l.marketName} ${l.category} ${l.email} ${l.instagram} ${l.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, statusFilter, contactFilter, locationFilter, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [typeFilter, statusFilter, contactFilter, locationFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const paginatedLeads = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLeads.slice(start, start + PAGE_SIZE);
  }, [filteredLeads, page, totalPages]);

  const stats = useMemo(() => {
    const none = leads.filter((l) => l.websiteStatus === 'NONE').length;
    const social = leads.filter((l) => l.websiteStatus === 'SOCIAL_ONLY').length;
    const linktree = leads.filter((l) => l.websiteStatus === 'LINKTREE_ONLY').length;
    const broken = leads.filter((l) => l.websiteStatus === 'BROKEN_WEBSITE').length;
    const hasWeb = leads.filter((l) => l.websiteStatus === 'HAS_WEBSITE').length;
    const contacted = leads.filter((l) => l.contacted).length;
    const withIg = leads.filter((l) => Boolean(l.instagram)).length;
    return { total: leads.length, noWeb: none + social + linktree + broken, none, social, linktree, broken, hasWeb, contacted, withIg };
  }, [leads]);

  const byState = useMemo(() => {
    const map = new Map<string, { state: string; total: number; noWeb: number }>();
    for (const l of leads) {
      const st = (l.state || 'N/A').toUpperCase();
      const prev = map.get(st) || { state: st, total: 0, noWeb: 0 };
      prev.total += 1;
      if (l.websiteStatus !== 'HAS_WEBSITE') prev.noWeb += 1;
      map.set(st, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [leads]);

  async function saveCrmField(lead: VendorLead, patch: Partial<VendorLead>) {
    const updated = { ...lead, ...patch };
    setLeads((prev) => prev.map((item) => (item.id === lead.id && item.businessName === lead.businessName ? updated : item)));
    try {
      await fetch('/api/scout', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead: updated, region }),
      });
    } catch {
      // Silencioso
    }
  }

  function exportCsv() {
    if (filteredLeads.length === 0) return;
    const headers = [
      'Business Name', 'Market', 'City', 'State', 'Website Status',
      'Instagram', 'Facebook', 'Email', 'Phone',
      'Contacted', 'Closed Business', 'Not Interested', 'Notes',
    ];
    const rows = filteredLeads.map((l) => [
      l.businessName, l.marketName, l.city, l.state, l.websiteStatus,
      l.instagram, l.facebook, l.email, l.phone,
      l.contacted ? 'YES' : 'NO', l.closedBusiness ? 'YES' : 'NO', l.notInterested ? 'YES' : 'NO', l.notes || '',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'storefinder-crm-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="sf-container">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}>
        <div>
          <span className="sf-badge">{statusText}</span>
          <h1 className="sf-h1" style={{ fontSize: '2rem', marginBottom: 0 }}>
            Base de Datos de Negocios ({region === 'AR' ? 'Argentina' : 'USA'})
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setRegion('US')} className={`sf-btn ${region === 'US' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            USA
          </button>
          <button type="button" onClick={() => setRegion('AR')} className={`sf-btn ${region === 'AR' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            Argentina
          </button>
          <button type="button" onClick={() => setViewMode('TABLE')} className={`sf-btn ${viewMode === 'TABLE' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            Tabla CRM
          </button>
          <button type="button" onClick={() => setViewMode('SAVED')} className={`sf-btn ${viewMode === 'SAVED' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            Favoritos ({leads.filter((l) => l.favorite).length})
          </button>
          <button type="button" onClick={() => setViewMode('CHARTS')} className={`sf-btn ${viewMode === 'CHARTS' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            Gráficos 3D
          </button>
          <button type="button" onClick={() => setViewMode('MAP')} className={`sf-btn ${viewMode === 'MAP' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}>
            Mapa {region === 'AR' ? 'Argentina' : 'USA'}
          </button>
          {filteredLeads.length > 0 && (
            <button type="button" onClick={exportCsv} className="sf-btn sf-btn-secondary">
              Exportar CSV ({filteredLeads.length})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="sf-alert" style={{ marginBottom: 20 }}>
          <strong>Aviso de Auto-Scout:</strong> {error}
        </div>
      )}

      <div className="sf-form-grid" style={{ marginBottom: 20 }}>
        <div className="sf-card" style={{ padding: 18, boxShadow: '0 10px 25px rgba(5,150,105,0.08)' }}>
          <div className="sf-label">Total Leads</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.total}</div>
        </div>
        <div className="sf-card" style={{ padding: 18, boxShadow: '0 10px 25px rgba(5,150,105,0.12)' }}>
          <div className="sf-label">Sin Website Propia</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sf-primary)' }}>{stats.noWeb}</div>
        </div>
        <div className="sf-card" style={{ padding: 18, boxShadow: '0 10px 25px rgba(15,23,42,0.06)' }}>
          <div className="sf-label">Contactados</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.contacted}</div>
        </div>
        <div className="sf-card" style={{ padding: 18, boxShadow: '0 10px 25px rgba(15,23,42,0.06)' }}>
          <div className="sf-label">Con Instagram</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.withIg}</div>
        </div>
      </div>

      {viewMode === 'CHARTS' && (
        <div className="sf-form-grid">
          <div className="sf-card" style={{ boxShadow: '0 14px 30px rgba(15,23,42,0.08)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>Distribución por Estado Web</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
              <svg width="160" height="160" viewBox="0 0 42 42">
                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e2e8f0" strokeWidth="6" />
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  stroke="#059669"
                  strokeWidth="6"
                  strokeDasharray={`${stats.total ? (stats.noWeb / stats.total) * 100 : 0} ${stats.total ? 100 - (stats.noWeb / stats.total) * 100 : 100}`}
                  strokeDashoffset="25"
                />
                <text x="21" y="22.5" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#0f172a">
                  {stats.total ? Math.round((stats.noWeb / stats.total) * 100) : 0}%
                </text>
              </svg>
              <div style={{ fontSize: '0.85rem', display: 'grid', gap: 6 }}>
                <div>Sin Website: <strong>{stats.none}</strong></div>
                <div>Solo Redes: <strong>{stats.social}</strong></div>
                <div>Solo Linktree: <strong>{stats.linktree}</strong></div>
                <div>Con Website: <strong>{stats.hasWeb}</strong></div>
              </div>
            </div>
          </div>

          <div className="sf-card" style={{ boxShadow: '0 14px 30px rgba(15,23,42,0.08)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>Top Estados (Leads)</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {byState.slice(0, 6).map((item) => (
                <div key={item.state}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                    <strong>{item.state}</strong>
                    <span>{item.total} ({item.noWeb} sin web)</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, backgroundColor: 'var(--sf-surface-muted)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${stats.total ? Math.max(8, (item.total / stats.total) * 100) : 0}%`,
                        background: 'linear-gradient(90deg, #059669, #34d399)',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'MAP' && (
        <div className="sf-card" style={{ boxShadow: '0 14px 30px rgba(15,23,42,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Mapa Geográfico de Oportunidades (USA)</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--sf-text-muted)' }}>
              Formato: Total (Sin Website) • Haz clic en un estado para filtrar
            </span>
          </div>
          {region === 'AR' ? (
            <ArgentinaMap
              byState={byState}
              onSelectState={(st) => {
                setLocationFilter(st === 'N/A' ? '' : st);
                setViewMode('TABLE');
              }}
            />
          ) : (
            <UsaMap
              byState={byState}
              onSelectState={(st) => {
                setLocationFilter(st === 'N/A' ? '' : st);
                setViewMode('TABLE');
              }}
            />
          )}
        </div>
      )}

      {(viewMode === 'TABLE' || viewMode === 'SAVED') && (
        <>
          <div className="sf-card" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
              <div>
                <label className="sf-label">Buscar (Negocio / Notas)</label>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Filtrar por texto..." className="sf-input" />
              </div>
              <div>
                <label className="sf-label">Filtrar por Ubicación</label>
                <input type="text" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} placeholder="Ciudad o Estado..." className="sf-input" />
              </div>
              <div>
                <label className="sf-label">Tipo de Negocio</label>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="sf-select">
                  <option value="ALL">Todos los tipos</option>
                  {businessTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="sf-label">Estado Website</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'ALL' | WebsiteStatus)} className="sf-select">
                  <option value="ALL">Todos ({leads.length})</option>
                  <option value="NONE">Sin Website</option>
                  <option value="BROKEN_WEBSITE">Web Caída / Rota</option>
                  <option value="SOCIAL_ONLY">Solo Redes Sociales</option>
                  <option value="LINKTREE_ONLY">Solo Linktree</option>
                  <option value="HAS_WEBSITE">Con Website</option>
                </select>
              </div>
              <div>
                <label className="sf-label">Canal de Contacto</label>
                <select
                  value={contactFilter}
                  onChange={(e) => setContactFilter(e.target.value as 'ALL' | 'HAS_IG' | 'HAS_FB' | 'HAS_EMAIL' | 'HAS_PHONE')}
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
                  <th style={{ width: '18%', maxWidth: 220 }}>Negocio</th>
                  <th>Mercado / Ubicación</th>
                  <th style={{ display: 'none' }}>Estado Web</th>
                  <th>Contacto</th>
                  <th>Estado CRM</th>
                  <th>Notas de Venta</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLeads.map((l) => (
                  <tr key={`${l.id}-${l.businessName}`}>
                    <td style={{ fontWeight: 600, maxWidth: 220 }}>
                      <div>{l.businessName}</div>
                      {l.description && (
                        <div style={{ fontSize: '0.74rem', fontWeight: 400, color: 'var(--sf-text-muted)', marginTop: 4 }}>
                          {l.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{l.marketName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--sf-text-muted)' }}>
                        {[l.city, l.state].filter(Boolean).join(', ')}
                      </div>
                    </td>
                    <td style={{ display: 'none' }}>
                      <span className="sf-badge" style={{ marginBottom: 0 }}>
                        {l.websiteStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', wordBreak: 'break-word', maxWidth: 260 }}>
                      <div style={{ display: 'grid', gap: 4 }}>
                        {l.websiteUrl && (
                          <div>
                            <strong>Web: </strong>
                            <a href={l.websiteUrl.startsWith('http') ? l.websiteUrl : `https://${l.websiteUrl}`} target="_blank" rel="noreferrer" style={{ color: 'var(--sf-primary)', textDecoration: 'underline' }}>
                              {l.websiteUrl}
                            </a>
                          </div>
                        )}
                        {l.instagram && (
                          <div>
                            <strong>IG: </strong>
                            <a href={l.instagram.startsWith('http') ? l.instagram : `https://instagram.com/${l.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer" style={{ color: 'var(--sf-primary)', textDecoration: 'underline' }}>
                              {l.instagram}
                            </a>
                          </div>
                        )}
                        {l.facebook && (
                          <div>
                            <strong>FB: </strong>
                            <a href={l.facebook.startsWith('http') ? l.facebook : `https://facebook.com/${l.facebook}`} target="_blank" rel="noreferrer" style={{ color: 'var(--sf-primary)', textDecoration: 'underline' }}>
                              {l.facebook}
                            </a>
                          </div>
                        )}
                        {l.email && <div>{l.email}</div>}
                        {l.phone && <div style={{ color: 'var(--sf-text-muted)' }}>{l.phone}</div>}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <input type="checkbox" checked={Boolean(l.contacted)} onChange={(e) => saveCrmField(l, { contacted: e.target.checked })} />
                        Contactado
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <input type="checkbox" checked={Boolean(l.closedBusiness)} onChange={(e) => saveCrmField(l, { closedBusiness: e.target.checked })} />
                        No existe
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <input type="checkbox" checked={Boolean(l.notInterested)} onChange={(e) => saveCrmField(l, { notInterested: e.target.checked })} />
                        No interesado
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input type="checkbox" checked={Boolean(l.favorite)} onChange={(e) => saveCrmField(l, { favorite: e.target.checked })} />
                        Favorito
                      </label>
                    </td>
                    <td style={{ width: 150, minWidth: 140, maxWidth: 160 }}>
                      <textarea
                        defaultValue={l.notes || ''}
                        placeholder="Agregar nota..."
                        rows={3}
                        onBlur={(e) => {
                          if (e.target.value !== (l.notes || '')) {
                            saveCrmField(l, { notes: e.target.value });
                          }
                        }}
                        className="sf-input"
                        style={{ padding: '6px 8px', fontSize: '0.78rem', minHeight: 72, width: '100%', resize: 'vertical' }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--sf-text-muted)' }}>
                Página {Math.min(page, totalPages)} de {totalPages} ({filteredLeads.length} resultados)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="sf-btn sf-btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="sf-btn sf-btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
