import { getBestApifyKey, markApifyKeyExhausted } from '@/lib/apifyRotation';
import { scrapeMarketVendors } from './directoryScraper';
import type { VendorLead } from './types';
import { classifyWebsite } from './usda';

const AR_GMAPS_QUERIES: Array<{ query: string; city: string; province: string }> = [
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

const AR_IG_KEYWORDS: Array<{ keyword: string; city: string; province: string }> = [
  { keyword: 'feria artesanal buenos aires', city: 'Buenos Aires', province: 'CABA' },
  { keyword: 'emprendimiento artesanal cordoba', city: 'Córdoba', province: 'Córdoba' },
  { keyword: 'feria emprendedores rosario', city: 'Rosario', province: 'Santa Fe' },
  { keyword: 'panaderia artesanal mendoza', city: 'Mendoza', province: 'Mendoza' },
];

const AR_DIRECTORIES: Array<{ url: string; city: string; province: string }> = [
  { url: 'https://www.sabelatierra.com/productores/', city: 'Buenos Aires', province: 'Buenos Aires' },
];

export async function scoutArgentinaBatch(slot: number): Promise<{
  ok: boolean;
  scanned: { state: string; source: string };
  leads: VendorLead[];
  error?: string;
}> {
  const mode = slot % 3;

  // Modo 1: Directorios públicos de ferias argentinas
  if (mode === 1) {
    const dir = AR_DIRECTORIES[slot % AR_DIRECTORIES.length];
    const res = await scrapeMarketVendors({
      marketUrl: dir.url,
      source: 'CUSTOM_URL',
      city: dir.city,
      state: dir.province,
    });
    return {
      ok: res.ok,
      scanned: { state: dir.province, source: 'AR_DIRECTORY' },
      leads: res.leads || [],
      error: res.error,
    };
  }

  const token = await getBestApifyKey();
  if (!token) {
    return {
      ok: false,
      scanned: { state: 'AR', source: 'APIFY' },
      leads: [],
      error: 'No hay tokens de Apify con créditos disponibles para escanear Argentina.',
    };
  }

  // Modo 2: Instagram Discovery en Argentina
  if (mode === 2) {
    const target = AR_IG_KEYWORDS[slot % AR_IG_KEYWORDS.length];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(
        `https://api.apify.com/v2/acts/easy_scraper~instagram-profiles-finder/run-sync-get-dataset-items?token=${token}&timeout=8`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            keywords: [target.keyword],
            maxProfilesPerKeyword: 8,
          }),
          signal: controller.signal,
        }
      );
      if (!res.ok) {
        if (res.status === 402 || res.status === 403 || res.status === 429) {
          markApifyKeyExhausted(token);
        }
        return {
          ok: false,
          scanned: { state: target.province, source: 'AR_INSTAGRAM' },
          leads: [],
          error: `Apify Instagram respondió ${res.status}`,
        };
      }
      const items = (await res.json()) as Array<{
        username?: string;
        fullName?: string;
        biography?: string;
        externalUrl?: string;
        url?: string;
      }>;
      const leads: VendorLead[] = (items || [])
        .filter((i) => Boolean(i.username || i.fullName))
        .map((i, idx) => {
          const rawWeb = i.externalUrl || '';
          const status = classifyWebsite(rawWeb);
          const igUrl = i.url || (i.username ? `https://instagram.com/${i.username}` : '');
          return {
            id: `ar-ig-${slot}-${idx}`,
            businessName: i.fullName || i.username || '',
            marketName: 'Instagram Emprendedores AR',
            city: target.city,
            state: target.province,
            category: 'Emprendimiento Local',
            description: i.biography ? i.biography.slice(0, 160) : undefined,
            websiteStatus: status,
            websiteUrl: status === 'HAS_WEBSITE' ? rawWeb : '',
            instagram: igUrl,
            facebook: '',
            email: '',
            phone: '',
            source: 'CUSTOM_URL',
            sourceUrl: `apify:ig:${target.keyword}`,
          };
        });
      return {
        ok: true,
        scanned: { state: target.province, source: 'AR_INSTAGRAM' },
        leads,
      };
    } catch (err) {
      return {
        ok: false,
        scanned: { state: target.province, source: 'AR_INSTAGRAM' },
        leads: [],
        error: err instanceof Error ? err.message : 'Error consultando Apify Instagram para Argentina',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  // Modo 0: Google Maps en Argentina
  const target = AR_GMAPS_QUERIES[slot % AR_GMAPS_QUERIES.length];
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
      if (res.status === 402 || res.status === 403 || res.status === 429) {
        markApifyKeyExhausted(token);
      }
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
