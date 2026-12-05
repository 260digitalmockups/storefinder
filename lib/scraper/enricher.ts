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

export async function enrichLead(lead: VendorLead): Promise<VendorLead> {
  if (lead.enriched) return lead;

  const targetUrl = lead.websiteUrl
    ? lead.websiteUrl.startsWith('http')
      ? lead.websiteUrl
      : `https://${lead.websiteUrl}`
    : '';

  if (!targetUrl) {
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
      return { ...lead, enriched: true };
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
    return { ...lead, enriched: true };
  } finally {
    clearTimeout(timer);
  }
}
