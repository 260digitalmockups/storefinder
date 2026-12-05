import { NextResponse } from 'next/server';
import { getAllLeads, isRedisConfigured, saveLeadsBatch } from '@/lib/redis';
import { fetchUsdaDirectory } from '@/lib/scraper/usda';

const US_STATES = [
  'TX', 'CA', 'FL', 'NY', 'PA', 'OH', 'IL', 'GA', 'NC', 'MI',
  'VA', 'WA', 'OR', 'CO', 'AZ', 'TN', 'IN', 'MO', 'WI', 'MN',
  'MA', 'MD', 'NJ', 'SC', 'AL', 'LA', 'KY', 'OK', 'CT', 'IA',
];

const AUTO_SOURCES: Array<'USDA_ON_FARM' | 'USDA_CSA' | 'USDA_AGRITOURISM'> = [
  'USDA_ON_FARM',
  'USDA_CSA',
  'USDA_AGRITOURISM',
];

export async function GET() {
  try {
    // Seleccionar estado y fuente de forma determinista por minuto para no gastar comandos extra de cursor en Redis
    const slot = Math.floor(Date.now() / 15000);
    const totalCombos = US_STATES.length * AUTO_SOURCES.length;
    const idx = slot % totalCombos;
    const state = US_STATES[idx % US_STATES.length];
    const source = AUTO_SOURCES[Math.floor(idx / US_STATES.length)];

    const result = await fetchUsdaDirectory({ source, state });
    let added = 0;
    if (result.ok && result.leads && result.leads.length > 0) {
      if (isRedisConfigured()) {
        added = await saveLeadsBatch(result.leads);
      } else {
        added = result.leads.length;
      }
    }

    const allLeads = isRedisConfigured() ? await getAllLeads() : result.leads || [];

    return NextResponse.json({
      ok: result.ok,
      scanned: { state, source },
      added,
      totalLeads: allLeads.length,
      leads: allLeads,
      error: result.error,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Error en Auto-Scout' },
      { status: 500 }
    );
  }
}
