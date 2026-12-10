import { NextResponse } from 'next/server';
import { getAllLeads, isRedisConfigured, saveLeadsBatch, updateLeadCrm } from '@/lib/redis';
import { scrapeMarketVendors } from '@/lib/scraper/directoryScraper';
import type { Region, ScoutRequest, ScoutResponse } from '@/lib/scraper/types';
import { fetchUsdaDirectory } from '@/lib/scraper/usda';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const region: Region = searchParams.get('region') === 'AR' ? 'AR' : 'US';
    if (!isRedisConfigured()) {
      return NextResponse.json({ ok: true, leads: [], redisConfigured: false });
    }
    const allLeads = await getAllLeads(region);
    const leads = allLeads.filter((l) => l.enriched);
    return NextResponse.json({ ok: true, leads, redisConfigured: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Error leyendo Redis' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ScoutRequest;
    const { source, city, state, zip, marketUrl } = body;

    if (!source) {
      return NextResponse.json<ScoutResponse>(
        { ok: false, source: 'USDA_FARMERS_MARKET', error: 'Debes especificar una fuente (source).' },
        { status: 400 }
      );
    }

    if (
      source === 'USDA_FARMERS_MARKET' ||
      source === 'USDA_ON_FARM' ||
      source === 'USDA_CSA' ||
      source === 'USDA_AGRITOURISM'
    ) {
      const result = await fetchUsdaDirectory({ source, city, state, zip });
      if (result.ok && result.leads && result.leads.length > 0) {
        await saveLeadsBatch(result.leads);
      }
      return NextResponse.json<ScoutResponse>({
        ok: result.ok,
        source,
        markets: result.markets,
        leads: result.leads,
        error: result.error,
        missingConfig: result.missingConfig,
      });
    }

    if (!marketUrl) {
      return NextResponse.json<ScoutResponse>(
        { ok: false, source, error: 'Debes proporcionar marketUrl para scrapear vendedores.' },
        { status: 400 }
      );
    }

    const scrapeResult = await scrapeMarketVendors({
      marketUrl,
      source,
      city,
      state,
    });

    if (scrapeResult.ok && scrapeResult.leads && scrapeResult.leads.length > 0) {
      await saveLeadsBatch(scrapeResult.leads);
    }

    return NextResponse.json<ScoutResponse>({
      ok: scrapeResult.ok,
      source,
      leads: scrapeResult.leads,
      error: scrapeResult.error,
    });
  } catch (err) {
    return NextResponse.json<ScoutResponse>(
      {
        ok: false,
        source: 'USDA_FARMERS_MARKET',
        error: err instanceof Error ? err.message : 'Error interno en /api/scout',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { lead?: import('@/lib/scraper/types').VendorLead; region?: Region };
    if (!body?.lead) {
      return NextResponse.json({ ok: false, error: 'Falta el objeto lead.' }, { status: 400 });
    }
    const saved = await updateLeadCrm(body.lead, body.region === 'AR' ? 'AR' : 'US');
    return NextResponse.json({ ok: true, saved });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Error actualizando CRM en Redis' },
      { status: 500 }
    );
  }
}
