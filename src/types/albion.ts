export type RoleKey = 'tank' | 'healer' | 'support' | 'melee' | 'ranged' | 'scout';

export type EquipSlotKey =
  | 'mainHand'
  | 'offHand'
  | 'head'
  | 'armor'
  | 'shoes'
  | 'cape'
  | 'food'
  | 'potion';

export interface ItemSpells {
  q?: string;
  w?: string;
  active?: string;
  passive?: string;
}

export interface AlbionItem {
  id: string;
  name: string;
  tier?: string;
  isCustom?: boolean;
  spells?: ItemSpells;
}

export type BuildItems = Partial<Record<EquipSlotKey, AlbionItem | null>>;
export type BuildAlternatives = Partial<Record<EquipSlotKey, AlbionItem[]>>;

export interface PlayerSignup {
  ign: string;
  discord?: string | null;
  note?: string | null;
  pinHash?: string | null;
  claimTokenHash?: string | null;
  signedUpAt: string;
}

export interface SlotDoc {
  id: string;
  order: number;
  partyLabel: string;
  role: RoleKey;
  buildName: string;
  notes: string;
  minIp: string;
  isTwoHanded: boolean;
  items: BuildItems;
  alternatives?: BuildAlternatives | null;
  player: PlayerSignup | null;
  updatedAt: string;
}

export interface SheetDoc {
  id: string;
  title: string;
  contentType: string;
  massTimeUtc: string;
  location: string;
  minIp: string;
  regearPolicy: string;
  voiceChannel: string;
  isLocked: boolean;
  adminKeyHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateSlot {
  order: number;
  partyLabel: string;
  role: RoleKey;
  buildName: string;
  notes: string;
  minIp: string;
  isTwoHanded: boolean;
  items: BuildItems;
  alternatives?: BuildAlternatives | null;
}

export interface TemplateDoc {
  id: string;
  name: string;
  contentType: string;
  description: string;
  minIp: string;
  regearPolicy: string;
  location: string;
  isBuiltIn: boolean;
  slots: TemplateSlot[];
  createdAt: string;
}

export interface RoleMeta {
  key: RoleKey;
  label: string;
  shortLabel: string;
  color: string;
  badgeText: string;
  badgeBg: string;
  accentBar: string;
  rowTint: string;
  borderTint: string;
}

export const ROLE_ORDER: RoleKey[] = ['tank', 'healer', 'support', 'melee', 'ranged', 'scout'];

export const ROLE_META: Record<RoleKey, RoleMeta> = {
  tank: {
    key: 'tank',
    label: 'Tank / Engage',
    shortLabel: 'Tank',
    color: '#3b82f6',
    badgeText: 'text-blue-400',
    badgeBg: 'bg-blue-500/12',
    accentBar: 'bg-blue-500',
    rowTint: 'hover:bg-blue-500/[0.04]',
    borderTint: 'border-blue-500/30',
  },
  healer: {
    key: 'healer',
    label: 'Healer',
    shortLabel: 'Healer',
    color: '#22c55e',
    badgeText: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/12',
    accentBar: 'bg-emerald-500',
    rowTint: 'hover:bg-emerald-500/[0.04]',
    borderTint: 'border-emerald-500/30',
  },
  support: {
    key: 'support',
    label: 'Support / Pierce',
    shortLabel: 'Support',
    color: '#c084fc',
    badgeText: 'text-purple-300',
    badgeBg: 'bg-purple-500/12',
    accentBar: 'bg-purple-400',
    rowTint: 'hover:bg-purple-500/[0.04]',
    borderTint: 'border-purple-500/30',
  },
  melee: {
    key: 'melee',
    label: 'Melee DPS',
    shortLabel: 'Melee',
    color: '#ef4444',
    badgeText: 'text-red-400',
    badgeBg: 'bg-red-500/12',
    accentBar: 'bg-red-500',
    rowTint: 'hover:bg-red-500/[0.04]',
    borderTint: 'border-red-500/30',
  },
  ranged: {
    key: 'ranged',
    label: 'Ranged DPS',
    shortLabel: 'Ranged',
    color: '#f97316',
    badgeText: 'text-orange-400',
    badgeBg: 'bg-orange-500/12',
    accentBar: 'bg-orange-500',
    rowTint: 'hover:bg-orange-500/[0.04]',
    borderTint: 'border-orange-500/30',
  },
  scout: {
    key: 'scout',
    label: 'Scout / Flex',
    shortLabel: 'Scout',
    color: '#94a3b8',
    badgeText: 'text-slate-300',
    badgeBg: 'bg-slate-500/15',
    accentBar: 'bg-slate-400',
    rowTint: 'hover:bg-slate-500/[0.05]',
    borderTint: 'border-slate-500/30',
  },
};

export const EQUIP_SLOTS: { key: EquipSlotKey; label: string; short: string }[] = [
  { key: 'mainHand', label: 'Main Hand', short: 'Wep' },
  { key: 'offHand', label: 'Off-Hand', short: 'Off' },
  { key: 'head', label: 'Head', short: 'Head' },
  { key: 'armor', label: 'Armor', short: 'Chest' },
  { key: 'shoes', label: 'Shoes', short: 'Boots' },
  { key: 'cape', label: 'Cape', short: 'Cape' },
  { key: 'food', label: 'Food', short: 'Food' },
  { key: 'potion', label: 'Potion', short: 'Pot' },
];

export const CONTENT_TYPES = [
  'Roads Brawl',
  'Castle Timer',
  'Outpost Mass',
  'Small/Mid-Scale ZvZ',
  'Territory CTA',
  'Static / Ava Dive',
  'Ganking / Roam',
];
