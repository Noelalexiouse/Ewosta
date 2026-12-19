export type NavRoute = 'map' | 'scan' | 'impact' | 'portal';

export type UserRole = 'citizen' | 'partner';

export type PartnerTab = 'monitor' | 'analytics' | 'rewards' | 'directory';

export type BinStream = 'hazardous' | 'non-hazardous';

export type HubPickupStatus = 'needs-pickup' | 'scheduled' | 'healthy';

export type RewardCategory = 'Partner Voucher' | 'EV Credits' | 'Eco Swag';

export interface EvHub {
  id: string;
  name: string;
  area: string;
  address: string;
  operator: string;
  chargers: number;
  hours: string;
  mapX: number; // percentage coordinate for interactive map canvas (0-100)
  mapY: number; // percentage coordinate for interactive map canvas (0-100)
  redKg: number;
  redCapacityKg: number;
  greenKg: number;
  greenCapacityKg: number;
  batteriesKg: number;
  screensKg: number;
  cablesKg: number;
  peripheralsKg: number;
  status: HubPickupStatus;
  scheduledSlot?: string;
  lastCollectedAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  sponsor: string;
  category: RewardCategory;
  pointsCost: number;
  stockQty: number;
  description: string;
  imageUrl?: string;
  active: boolean;
  publishedAt: string;
  redeemedCount: number;
}

export interface RedemptionRecord {
  id: string;
  rewardId: string;
  title: string;
  category: RewardCategory;
  pointsCost: number;
  code: string;
  redeemedAt: string;
}

export interface DropOffRecord {
  id: string;
  hubId: string;
  hubName: string;
  itemName: string;
  subCategory: 'batteries' | 'screens' | 'cables' | 'peripherals';
  stream: BinStream;
  weightKg: number;
  pointsEarned: number;
  timestamp: string;
  photoLabel?: string;
}

export interface CollectionLog {
  id: string;
  hubId: string;
  hubName: string;
  area: string;
  redCollectedKg: number;
  greenCollectedKg: number;
  totalCollectedKg: number;
  collectedBy: string;
  manifestCode: string;
  timestamp: string;
}

export interface PartnerOrg {
  id: string;
  name: string;
  cpcbId: string;
  type: 'EPR Recycler' | 'EV Network Operator' | 'Corporate Sponsor';
  hubsCovered: number;
  contactEmail: string;
  specializations: string[];
  status: 'Certified' | 'Verification Pending';
  joinedAt: string;
}

export interface EwostaState {
  points: number;
  hubs: EvHub[];
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  dropOffs: DropOffRecord[];
  collectionLogs: CollectionLog[];
  partners: PartnerOrg[];
}
