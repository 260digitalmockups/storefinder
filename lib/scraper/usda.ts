import type { MarketRecord, ScoutSource, VendorLead, WebsiteStatus } from './types';

const USDA_ENDPOINTS: Record<
  'USDA_FARMERS_MARKET' | 'USDA_ON_FARM' | 'USDA_CSA' | 'USDA_AGRITOURISM',
  string
> = {
  USDA_FARMERS_MARKET: 'https://www.usdalocalfoodportal.com/api/farmersmarket/',
  USDA_ON_FARM: 'https://www.usdalocalfoodportal.com/api/onfarmmarket/',
  USDA_CSA: 'https://www.usdalocalfoodportal.com/api/csa/',
  USDA_AGRITOURISM: 'https://www.usdalocalfoodportal.com/api/agritourism/',
};

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'ymail.com', 'aol.com', 'hotmail.com', 'outlook.com',
  'live.com', 'icloud.com', 'me.com', 'att.net', 'bellsouth.net', 'prodigy.net',
  'comcast.net', 'verizon.net', 'earthlink.net', 'sbcglobal.net', 'cox.net', 'msn.com',
]);

async function validateWebsiteUrl(domain: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const url = `https://${domain}`;
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
    });
    if (res.ok) return url;
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function classifyWebsite(url?: string | null): WebsiteStatus {
  if (!url || !url.trim()) return 'NONE';
  const lower = url.toLowerCase().trim();
  if (
    lower.includes('linktr.ee') ||
    lower.includes('bio.link') ||
    lower.includes('beacons.ai') ||
    lower.includes('campsite.bio')
  ) {
    return 'LINKTREE_ONLY';
  }
  if (
    lower.includes('instagram.com') ||
    lower.includes('facebook.com') ||
    lower.includes('fb.com') ||
    lower.includes('tiktok.com') ||
    lower.includes('wa.me') ||
    lower.includes('api.whatsapp.com')
  ) {
    return 'SOCIAL_ONLY';
  }
  return 'HAS_WEBSITE';
}

export async function fetchUsdaDirectory(params: {
  source: 'USDA_FARMERS_MARKET' | 'USDA_ON_FARM' | 'USDA_CSA' | 'USDA_AGRITOURISM';
  city?: string;
  state?: string;
  zip?: string;
}): Promise<{
  ok: boolean;
  markets?: MarketRecord[];
  leads?: VendorLead[];
  error?: string;
  missingConfig?: string[];
}> {
  const apiKey = process.env.USDA_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error:
        'Falta configurar USDA_API_KEY en las variables de entorno (.env.local) para consultar la API oficial del USDA Local Food Portal.',
      missingConfig: ['USDA_API_KEY'],
    };
  }

  const baseUrl = USDA_ENDPOINTS[params.source];
  const query = new URLSearchParams({ apikey: apiKey });
  if (params.state) query.set('state', params.state.trim());
  if (params.city) query.set('city', params.city.trim());
  if (params.zip) query.set('zip', params.zip.trim());

  const url = `${baseUrl}?${query.toString()}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    return {
      ok: false,
      error: `Error al consultar USDA API (${res.status} ${res.statusText}). Verifica tu USDA_API_KEY o los parámetros.`,
    };
  }

  const json = (await res.json()) as { data?: Array<Record<string, string>> };
  const rows = Array.isArray(json?.data) ? json.data : [];

  if (params.source === 'USDA_FARMERS_MARKET') {
    const markets: MarketRecord[] = rows.map((row, idx) => ({
      id: row.listing_id || `usda-fm-${idx}`,
      name: row.listing_name || '',
      city: row.location_city || params.city || '',
      state: row.location_state || params.state || '',
      zip: row.location_zipcode || '',
      address: row.location_address || '',
      website: row.media_website || '',
      source: params.source,
    }));
    return { ok: true, markets };
  }

  const leads: VendorLead[] = await Promise.all(
    rows.map(async (row, idx) => {
      const rawWeb = row.media_website || '';
      let status = classifyWebsite(rawWeb);
      let websiteUrl = status === 'HAS_WEBSITE' ? rawWeb : '';
      const email = row.contact_email || '';

      if (status === 'NONE' && email.includes('@')) {
        const domain = email.split('@')[1]?.toLowerCase().trim();
        if (domain && !FREE_EMAIL_DOMAINS.has(domain)) {
          const validUrl = await validateWebsiteUrl(domain);
          if (validUrl) {
            websiteUrl = validUrl;
            status = 'HAS_WEBSITE';
          }
        }
      }

      return {
        id: row.listing_id || `usda-lead-${idx}`,
        businessName: row.listing_name || '',
        marketName: params.source.replace('USDA_', '').replace('_', ' '),
        city: row.location_city || params.city || '',
        state: row.location_state || params.state || '',
        category: row.listing_type || 'Local Producer',
        websiteStatus: status,
        websiteUrl,
        instagram: row.media_instagram || (rawWeb.includes('instagram.com') ? rawWeb : ''),
        facebook: row.media_facebook || (rawWeb.includes('facebook.com') ? rawWeb : ''),
        email,
        phone: row.contact_phone || '',
        source: params.source as ScoutSource,
        sourceUrl: url,
      };
    })
  );

  return { ok: true, leads };
}
