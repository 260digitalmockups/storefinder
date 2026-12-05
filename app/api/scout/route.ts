import { NextResponse } from 'next/server';
import { scrapeMarketVendors } from '@/lib/scraper/directoryScraper';
import type { ScoutRequest, ScoutResponse } from '@/lib/scraper/types';
import { fetchUsdaDirectory } from '@/lib/scraper/usda';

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
