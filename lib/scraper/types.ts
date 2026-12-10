export type Region = 'US' | 'AR';

export type WebsiteStatus =
  | 'NONE'
  | 'SOCIAL_ONLY'
  | 'LINKTREE_ONLY'
  | 'BROKEN_WEBSITE'
  | 'HAS_WEBSITE';

export type ScoutSource =
  | 'USDA_FARMERS_MARKET'
  | 'USDA_ON_FARM'
  | 'USDA_CSA'
  | 'USDA_AGRITOURISM'
  | 'MANAGEMYMARKET'
  | 'MARKETSPREAD'
  | 'CUSTOM_URL';

export interface MarketRecord {
  id: string;
  name: string;
  city: string;
  state: string;
  zip?: string;
  address?: string;
  website?: string;
  source: ScoutSource;
}

export interface VendorLead {
  id: string;
  businessName: string;
  marketName: string;
  city: string;
  state: string;
  category: string;
  websiteStatus: WebsiteStatus;
  websiteUrl: string;
  instagram: string;
  facebook: string;
  email: string;
  phone: string;
  source: ScoutSource;
  sourceUrl: string;
  description?: string;
  enriched?: boolean;
  notes?: string;
  contacted?: boolean;
  closedBusiness?: boolean;
  notInterested?: boolean;
  favorite?: boolean;
}

export interface ScoutRequest {
  source: ScoutSource;
  city?: string;
  state?: string;
  zip?: string;
  marketUrl?: string;
}

export interface ScoutResponse {
  ok: boolean;
  source: ScoutSource;
  markets?: MarketRecord[];
  leads?: VendorLead[];
  error?: string;
  missingConfig?: string[];
}
