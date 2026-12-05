import { getBestApifyKey } from '@/lib/apifyRotation';
import type { ScoutSource, VendorLead } from './types';
import { classifyWebsite } from './usda';

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLinks(html: string): string[] {
  const links: string[] = [];
  const regex = /href\s*=\s*["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) links.push(match[1].trim());
  }
  return links;
}

function extractEmails(text: string): string {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : '';
}

function extractPhone(text: string): string {
  const match = text.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  return match ? match[0] : '';
}

export async function scrapeMarketVendors(params: {
  marketUrl: string;
  source: ScoutSource;
  city?: string;
  state?: string;
}): Promise<{ ok: boolean; leads?: VendorLead[]; error?: string }> {
  const targetUrl = params.marketUrl.trim();
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    return {
      ok: false,
      error: 'La URL del mercado debe comenzar con http:// o https://',
    };
  }

  let html = '';
  try {
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        ok: false,
        error: `No se pudo acceder a ${targetUrl} (HTTP ${res.status} ${res.statusText}).`,
      };
    }

    html = await res.text();
  } catch (err) {
    return {
      ok: false,
      error: `Error de red al consultar ${targetUrl}: ${err instanceof Error ? err.message : 'Error desconocido'}`,
    };
  }

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const marketName = titleMatch ? stripTags(titleMatch[1]).slice(0, 80) : targetUrl;

  // Extraer bloques candidatos de vendors (cards, filas de tabla, list items con enlaces o títulos)
  const blockRegex = /<(?:tr|li|article|div)[^>]*class=["'][^"']*(?:vendor|merchant|booth|stall|card|listing)[^"']*["'][^>]*>([\s\S]*?)<\/(?:tr|li|article|div)>/gi;
  const leads: VendorLead[] = [];
  const seenNames = new Set<string>();

  let blockMatch: RegExpExecArray | null;
  while ((blockMatch = blockRegex.exec(html)) !== null) {
    const blockHtml = blockMatch[1];
    const text = stripTags(blockHtml);
    if (!text || text.length < 3 || text.length > 500) continue;

    const headingMatch = blockHtml.match(/<(?:h[1-6]|strong|a)[^>]*>([\s\S]*?)<\/(?:h[1-6]|strong|a)>/i);
    const businessName = headingMatch ? stripTags(headingMatch[1]) : text.split(' ').slice(0, 5).join(' ');
    if (!businessName || businessName.length < 2 || seenNames.has(businessName.toLowerCase())) {
      continue;
    }
    seenNames.add(businessName.toLowerCase());

    const links = extractLinks(blockHtml);
    const instagram = links.find((l) => l.toLowerCase().includes('instagram.com')) || '';
    const facebook = links.find((l) => l.toLowerCase().includes('facebook.com')) || '';
    const externalWeb =
      links.find(
        (l) =>
          l.startsWith('http') &&
          !l.includes('managemymarket.com') &&
          !l.includes('marketspread.com') &&
          !l.includes('instagram.com') &&
          !l.includes('facebook.com')
      ) || '';

    const rawWeb = externalWeb || instagram || facebook;
    const websiteStatus = classifyWebsite(rawWeb);

    leads.push({
      id: `vendor-${leads.length + 1}`,
      businessName,
      marketName,
      city: params.city || '',
      state: params.state || '',
      category: '',
      websiteStatus,
      websiteUrl: websiteStatus === 'HAS_WEBSITE' ? externalWeb : '',
      instagram,
      facebook,
      email: extractEmails(text),
      phone: extractPhone(text),
      source: params.source,
      sourceUrl: targetUrl,
    });
  }

  if (leads.length === 0) {
    const token = await getBestApifyKey();
    if (token) {
      try {
        const apifyRes = await fetch(
          `https://api.apify.com/v2/acts/apify~web-scraper/run-sync-get-dataset-items?token=${token}&timeout=8`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              startUrls: [{ url: targetUrl }],
              maxPagesPerCrawl: 1,
              pageFunction: `async function pageFunction(context) {
                const { jQuery: $ } = context;
                const items = [];
                $('[class*="vendor"],[class*="merchant"],[class*="booth"],[class*="stall"],[class*="listing"]').each((_, el) => {
                  const name = $(el).find('h1,h2,h3,h4,strong,a').first().text().trim();
                  if (name && name.length > 1) {
                    const links = $(el).find('a').map((__, a) => $(a).attr('href')).get();
                    items.push({ name, links });
                  }
                });
                return items;
              }`,
            }),
          }
        );
        if (apifyRes.ok) {
          const apifyItems = (await apifyRes.json()) as Array<{ name?: string; links?: string[] }>;
          for (const item of apifyItems) {
            if (!item.name || seenNames.has(item.name.toLowerCase())) continue;
            seenNames.add(item.name.toLowerCase());
            const links = item.links || [];
            const instagram = links.find((l) => l.toLowerCase().includes('instagram.com')) || '';
            const facebook = links.find((l) => l.toLowerCase().includes('facebook.com')) || '';
            const externalWeb =
              links.find(
                (l) =>
                  l.startsWith('http') &&
                  !l.includes('managemymarket.com') &&
                  !l.includes('marketspread.com') &&
                  !l.includes('instagram.com') &&
                  !l.includes('facebook.com')
              ) || '';
            const rawWeb = externalWeb || instagram || facebook;
            const websiteStatus = classifyWebsite(rawWeb);
            leads.push({
              id: `apify-vendor-${leads.length + 1}`,
              businessName: item.name,
              marketName,
              city: params.city || '',
              state: params.state || '',
              category: '',
              websiteStatus,
              websiteUrl: websiteStatus === 'HAS_WEBSITE' ? externalWeb : '',
              instagram,
              facebook,
              email: '',
              phone: '',
              source: params.source,
              sourceUrl: targetUrl,
            });
          }
        }
      } catch {
        // Fallback silencioso
      }
    }
  }

  if (leads.length === 0) {
    return {
      ok: false,
      error: `Se descargó ${targetUrl}, pero no se detectaron bloques de vendedores con estructura estándar.`,
    };
  }

  return { ok: true, leads };
}
