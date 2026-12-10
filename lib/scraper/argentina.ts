import { getBestApifyKey } from '@/lib/apifyRotation';
import type { VendorLead } from './types';
import { classifyWebsite } from './usda';

const AR_QUERIES: Array<{ query: string; city: string; province: string }> = [
  { query: 'feria artesanal Palermo Buenos Aires', city: 'Palermo', province: 'CABA' },
  { query: 'feria de emprendedores Córdoba Argentina', city: 'Córdoba', province: 'Córdoba' },
  { query: 'feria artesanal Rosario Santa Fe', city: 'Rosario', province: 'Santa Fe' },
  { query: 'chocolatería artesanal Bariloche', city: 'Bariloche', province: 'Río Negro' },
  { query: 'productores locales Mendoza Argentina', city: 'Mendoza', province: 'Mendoza' },
  { query: 'panadería artesanal La Plata Buenos Aires', city: 'La Plata', province: 'Buenos Aires' },
  { query: 'feria emprendedores Mar del Plata', city: 'Mar del Plata', province: 'Buenos Aires' },
  { query: 'feria artesanal Salta Argentina', city: 'Salta', province: 'Salta' },
  { query: 'emprendimiento gastronómico Tucumán', city: 'San Miguel de Tucumán', province: 'Tucumán' },
  { query: 'feria productores Neuquén Argentina', city: 'Neuquén', province: 'Neuquén' },
];

export async function scoutArgentinaBatch(slot: number): Promise<{
  ok: boolean;
  scanned: { state: string; source: string };
  leads: VendorLead[];
  error?: string;
}> {
  const target = AR_QUERIES[slot % AR_QUERIES.length];
  const token = await getBestApifyKey();
  if (!token) {
    return {
      ok: false,
      scanned: { state: target.province, source: 'AR_GOOGLE_MAPS' },
      leads: [],
      error: 'No hay tokens de Apify con créditos disponibles para escanear Argentina.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?token=${token}&timeout=8`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchStringsArray: [target.query],
          maxCrawledPlacesPerSearch: 8,
          language: 'es',
        }),
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        scanned: { state: target.province, source: 'AR_GOOGLE_MAPS' },
        leads: [],
        error: `Apify Google Maps respondió ${res.status}`,
      };
    }

    const items = (await res.json()) as Array<{
      title?: string;
      website?: string;
      phone?: string;
      categoryName?: string;
      city?: string;
    }>;

    const leads: VendorLead[] = (items || [])
      .filter((item) => Boolean(item.title))
      .map((item, idx) => {
        const rawWeb = item.website || '';
        const status = classifyWebsite(rawWeb);
        return {
          id: `ar-gmaps-${slot}-${idx}`,
          businessName: item.title!,
          marketName: item.categoryName || 'Feria / Emprendimiento AR',
          city: item.city || target.city,
          state: target.province,
          category: item.categoryName || 'Emprendimiento Local',
          websiteStatus: status,
          websiteUrl: status === 'HAS_WEBSITE' ? rawWeb : '',
          instagram: rawWeb.includes('instagram.com') ? rawWeb : '',
          facebook: rawWeb.includes('facebook.com') ? rawWeb : '',
          email: '',
          phone: item.phone || '',
          source: 'CUSTOM_URL',
          sourceUrl: `apify:gmaps:${target.query}`,
        };
      });

    return {
      ok: true,
      scanned: { state: target.province, source: 'AR_GOOGLE_MAPS' },
      leads,
    };
  } catch (err) {
    return {
      ok: false,
      scanned: { state: target.province, source: 'AR_GOOGLE_MAPS' },
      leads: [],
      error: err instanceof Error ? err.message : 'Error consultando Apify para Argentina',
    };
  } finally {
    clearTimeout(timer);
  }
}
