import { getBestApifyKey } from '@/lib/apifyRotation';
import type { VendorLead } from './types';

function extractMetaDescription(html: string): string {
  const match =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match ? match[1].replace(/\s+/g, ' ').trim().slice(0, 180) : '';
}

function extractFirstMatch(text: string, regex: RegExp): string {
  const m = text.match(regex);
  return m ? m[0].trim() : '';
}

async function lookupApifyGoogleMaps(lead: VendorLead): Promise<{ website?: string; phone?: string }> {
  const token = await getBestApifyKey();
  if (!token) return {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?token=${token}&timeout=8`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchStringsArray: [`${lead.businessName} ${lead.city} ${lead.state}`.trim()],
          maxCrawledPlacesPerSearch: 1,
          language: 'en',
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return {};
    const items = (await res.json()) as Array<{ website?: string; phone?: string }>;
    return {
      website: items?.[0]?.website || '',
      phone: items?.[0]?.phone || '',
    };
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

async function lookupApifyInstagramBio(lead: VendorLead): Promise<string> {
  const token = await getBestApifyKey();
  if (!token) return '';
  const query = lead.instagram
    ? lead.instagram.replace(/^https?:\/\/(?:www\.)?instagram\.com\//i, '').replace(/\/.*$/, '').replace(/^@/, '')
    : `${lead.businessName} ${lead.city}`.trim();
  if (!query) return '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/easy_scraper~instagram-profiles-finder/run-sync-get-dataset-items?token=${token}&timeout=8`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: [query],
          maxProfilesPerKeyword: 1,
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return '';
    const items = (await res.json()) as Array<{ externalUrl?: string; website?: string }>;
    return items?.[0]?.externalUrl || items?.[0]?.website || '';
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

async function lookupApifyFacebookBio(lead: VendorLead): Promise<string> {
  if (!lead.facebook) return '';
  const token = await getBestApifyKey();
  if (!token) return '';
  const fbUrl = lead.facebook.startsWith('http')
    ? lead.facebook
    : `https://www.facebook.com/${lead.facebook.replace(/^@/, '')}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/apify~facebook-pages-scraper/run-sync-get-dataset-items?token=${token}&timeout=8`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startUrls: [{ url: fbUrl }],
          maxPosts: 0,
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return '';
    const items = (await res.json()) as Array<{ website?: string; websites?: string[] }>;
    return items?.[0]?.website || items?.[0]?.websites?.[0] || '';
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

async function lookupGooglePlacesWebsite(lead: VendorLead): Promise<string> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.websiteUri',
      },
      body: JSON.stringify({
        textQuery: `${lead.businessName} ${lead.city} ${lead.state}`.trim(),
        maxResultCount: 1,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return '';
    const data = (await res.json()) as { places?: Array<{ websiteUri?: string }> };
    return data.places?.[0]?.websiteUri || '';
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

export async function enrichLead(lead: VendorLead): Promise<VendorLead> {
  if (lead.enriched) return lead;

  const targetUrl = lead.websiteUrl
    ? lead.websiteUrl.startsWith('http')
      ? lead.websiteUrl
      : `https://${lead.websiteUrl}`
    : '';

  if (!targetUrl) {
    const gmapsWeb = await lookupGooglePlacesWebsite(lead);
    if (gmapsWeb) {
      return {
        ...lead,
        websiteUrl: gmapsWeb,
        websiteStatus: 'HAS_WEBSITE',
        enriched: true,
      };
    }
    const apifyData = await lookupApifyGoogleMaps(lead);
    if (apifyData.website || apifyData.phone) {
      return {
        ...lead,
        websiteUrl: apifyData.website || lead.websiteUrl,
        websiteStatus: apifyData.website ? 'HAS_WEBSITE' : lead.websiteStatus,
        phone: lead.phone || apifyData.phone || '',
        enriched: true,
      };
    }
    const igBioWeb = await lookupApifyInstagramBio(lead);
    if (igBioWeb) {
      return {
        ...lead,
        websiteUrl: igBioWeb,
        websiteStatus: 'HAS_WEBSITE',
        enriched: true,
      };
    }
    const fbBioWeb = await lookupApifyFacebookBio(lead);
    if (fbBioWeb) {
      return {
        ...lead,
        websiteUrl: fbBioWeb,
        websiteStatus: 'HAS_WEBSITE',
        enriched: true,
      };
    }
    return {
      ...lead,
      enriched: true,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!res.ok) {
      return { ...lead, websiteStatus: 'BROKEN_WEBSITE', enriched: true };
    }

    const html = await res.text();
    const description = lead.description || extractMetaDescription(html);
    const email = lead.email || extractFirstMatch(html, /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phone = lead.phone || extractFirstMatch(html, /\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    const igMatch = html.match(/https?:\/\/(?:www\.)?instagram\.com\/[a-zA-Z0-9._-]+/i);
    const fbMatch = html.match(/https?:\/\/(?:www\.)?facebook\.com\/[a-zA-Z0-9._-]+/i);

    return {
      ...lead,
      description,
      email,
      phone,
      instagram: lead.instagram || (igMatch ? igMatch[0] : ''),
      facebook: lead.facebook || (fbMatch ? fbMatch[0] : ''),
      enriched: true,
    };
  } catch {
    return { ...lead, websiteStatus: 'BROKEN_WEBSITE', enriched: true };
  } finally {
    clearTimeout(timer);
  }
}
