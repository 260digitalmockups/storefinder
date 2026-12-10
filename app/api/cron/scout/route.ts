import { NextResponse } from 'next/server';
import { getAllLeads, isRedisConfigured, saveLeadsBatch } from '@/lib/redis';
import { scoutArgentinaBatch } from '@/lib/scraper/argentina';
import { scrapeMarketVendors } from '@/lib/scraper/directoryScraper';
import { enrichLead } from '@/lib/scraper/enricher';
import type { Region, ScoutSource, VendorLead } from '@/lib/scraper/types';
import { fetchUsdaDirectory } from '@/lib/scraper/usda';

const US_STATES = [
  'TX', 'CA', 'FL', 'NY', 'PA', 'OH', 'IL', 'GA', 'NC', 'MI',
  'VA', 'WA', 'OR', 'CO', 'AZ', 'TN', 'IN', 'MO', 'WI', 'MN',
  'MA', 'MD', 'NJ', 'SC', 'AL', 'LA', 'KY', 'OK', 'CT', 'IA',
];

const AUTO_SOURCES: Array<'USDA_FARMERS_MARKET' | 'USDA_ON_FARM' | 'USDA_CSA' | 'USDA_AGRITOURISM'> = [
  'USDA_FARMERS_MARKET',
  'USDA_ON_FARM',
  'USDA_CSA',
  'USDA_AGRITOURISM',
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const region: Region = searchParams.get('region') === 'AR' ? 'AR' : 'US';
    const slot = Math.floor(Date.now() / 30000);

    if (region === 'AR') {
      const arResult = await scoutArgentinaBatch(slot);
      let added = 0;
      if (arResult.ok && arResult.leads.length > 0) {
        const enriched = await Promise.all(arResult.leads.slice(0, 6).map(enrichLead));
        if (isRedisConfigured()) {
          added = await saveLeadsBatch(enriched, 'AR');
        } else {
          added = enriched.length;
        }
      }
      const allLeads = isRedisConfigured() ? await getAllLeads('AR') : arResult.leads;
      const readyLeads = allLeads.filter((l) => l.enriched);
      return NextResponse.json({
        ok: arResult.ok,
        scanned: arResult.scanned,
        added,
        totalLeads: readyLeads.length,
        leads: readyLeads,
        error: arResult.error,
      });
    }

    const totalCombos = US_STATES.length * AUTO_SOURCES.length;
    const idx = slot % totalCombos;
    const state = US_STATES[idx % US_STATES.length];
    const source = AUTO_SOURCES[Math.floor(idx / US_STATES.length)];

    const result = await fetchUsdaDirectory({ source, state });
    let added = 0;

    if (source === 'USDA_FARMERS_MARKET' && result.ok && result.markets && result.markets.length > 0) {
      const marketsWithWeb = result.markets.filter((m) => Boolean(m.website)).slice(0, 3);
      const extractedLeads: VendorLead[] = [];

      await Promise.all(
        marketsWithWeb.map(async (m) => {
          const url = m.website!;
          const detectedSource: ScoutSource = url.includes('managemymarket.com')
            ? 'MANAGEMYMARKET'
            : url.includes('marketspread.com')
              ? 'MARKETSPREAD'
              : 'CUSTOM_URL';
          const res = await scrapeMarketVendors({
            marketUrl: url,
            source: detectedSource,
            city: m.city,
            state: m.state,
          });
          if (res.ok && res.leads) {
            extractedLeads.push(...res.leads);
          }
        })
      );

      if (extractedLeads.length > 0) {
        const enriched = await Promise.all(extractedLeads.slice(0, 8).map(enrichLead));
        if (isRedisConfigured()) {
          added = await saveLeadsBatch(enriched);
        } else {
          added = enriched.length;
        }
      }
    } else if (result.ok && result.leads && result.leads.length > 0) {
      const enriched = await Promise.all(result.leads.slice(0, 8).map(enrichLead));
      if (isRedisConfigured()) {
        added = await saveLeadsBatch(enriched);
      } else {
        added = enriched.length;
      }
    }

    let allLeads = isRedisConfigured() ? await getAllLeads() : result.leads || [];
    const pendingOld = allLeads.filter((l) => !l.enriched).slice(0, 5);
    if (pendingOld.length > 0 && isRedisConfigured()) {
      const enrichedOld = await Promise.all(pendingOld.map(enrichLead));
      await saveLeadsBatch(enrichedOld);
      allLeads = await getAllLeads();
    }

    const readyLeads = allLeads.filter((l) => l.enriched);

    return NextResponse.json({
      ok: result.ok,
      scanned: { state, source },
      added,
      totalLeads: readyLeads.length,
      leads: readyLeads,
      error: result.error,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Error en Auto-Scout' },
      { status: 500 }
    );
  }
}
