import type { VendorLead } from './scraper/types';

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const LEADS_HASH_KEY = 'sf:leads';

export function isRedisConfigured(): boolean {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function redisCommand<T = unknown>(args: Array<string | number>): Promise<T> {
  if (!REDIS_URL || !REDIS_TOKEN) {
    throw new Error('Faltan KV_REST_API_URL / KV_REST_API_TOKEN en las variables de entorno.');
  }
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis error (${res.status} ${res.statusText})`);
  }
  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

/**
 * Guarda un lote completo de leads en 1 solo comando HSET (máxima eficiencia de allowance).
 */
export async function saveLeadsBatch(leads: VendorLead[]): Promise<number> {
  if (!isRedisConfigured() || leads.length === 0) return 0;
  const args: string[] = ['HSET', LEADS_HASH_KEY];
  for (const lead of leads) {
    const key = `${lead.source}:${lead.businessName.toLowerCase().trim()}:${lead.city.toLowerCase().trim()}`;
    args.push(key, JSON.stringify(lead));
  }
  await redisCommand<number>(args);
  return leads.length;
}

export function getLeadKey(lead: VendorLead): string {
  return `${lead.source}:${lead.businessName.toLowerCase().trim()}:${lead.city.toLowerCase().trim()}`;
}

/**
 * Actualiza los campos CRM de un lead en 1 solo comando HSET.
 */
export async function updateLeadCrm(
  lead: VendorLead
): Promise<boolean> {
  if (!isRedisConfigured()) return false;
  await redisCommand<number>(['HSET', LEADS_HASH_KEY, getLeadKey(lead), JSON.stringify(lead)]);
  return true;
}

/**
 * Lee todos los leads almacenados en 1 solo comando HGETALL.
 */
export async function getAllLeads(): Promise<VendorLead[]> {
  if (!isRedisConfigured()) return [];
  const raw = await redisCommand<string[] | null>(['HGETALL', LEADS_HASH_KEY]);
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const leads: VendorLead[] = [];
  for (let i = 1; i < raw.length; i += 2) {
    try {
      leads.push(JSON.parse(raw[i]) as VendorLead);
    } catch {
      // Ignorar entradas corruptas
    }
  }
  return leads;
}
