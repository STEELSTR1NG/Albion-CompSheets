import { AlbionItem, EquipSlotKey, ItemSpells } from '../types/albion';

export interface SpellOption {
  num: string;
  name: string;
  icon: string;
}

export interface ItemSpellOptions {
  q?: SpellOption[];
  w?: SpellOption[];
  active?: SpellOption[];
  passive: SpellOption[];
}

export interface SpellCounts {
  q?: number;
  w?: number;
  active?: number;
  passive: number;
}

const SPELL_ICON_OVERRIDES: Record<string, string> = {
  'Splitting Slash': 'SPLITTINGSLASH',
  'Parry Strike': 'PARRY',
  'Dodge Roll': 'Dodge',
};

export function getSpellIconUrl(spellNameOrUrl: string, size = 64): string {
  if (!spellNameOrUrl) return '';
  if (/^https?:\/\//i.test(spellNameOrUrl)) {
    return spellNameOrUrl;
  }
  const key = SPELL_ICON_OVERRIDES[spellNameOrUrl] || spellNameOrUrl;
  return `https://render.albiononline.com/v1/spell/${encodeURIComponent(key)}.png?size=${size}&locale=en`;
}

function makeOpts(names: string[]): SpellOption[] {
  return names.map((name, i) => ({
    num: String(i + 1),
    name,
    icon: getSpellIconUrl(name),
  }));
}

/**
 * Returns the number of spell/passive choices available in Albion Online
 * for a given equipment slot and item identifier.
 */
export function getSpellCounts(slotKey: EquipSlotKey, item?: AlbionItem | null): SpellCounts {
  if (slotKey === 'mainHand') {
    const id = (item?.id || '').toUpperCase();
    const fiveW =
      id.includes('_AXE') ||
      id.includes('_HALBERD') ||
      id.includes('_SCYTHE') ||
      id.includes('_CLAYMORE') ||
      id.includes('_CLEAVER') ||
      id.includes('_SCIMITAR') ||
      id.includes('_SPEAR') ||
      id.includes('_HARPOON') ||
      id.includes('_TRIDENT') ||
      id.includes('_DAGGER') ||
      id.includes('_CLAW') ||
      id.includes('_RAPIER') ||
      id.includes('_SWORD');

    const isSword =
      id.includes('_SWORD') ||
      id.includes('_CLAYMORE') ||
      id.includes('_CLEAVER') ||
      id.includes('_SCIMITAR');

    return {
      q: isSword ? 2 : 3,
      w: isSword ? 6 : fiveW ? 5 : 4,
      passive: 4,
    };
  }

  if (slotKey === 'armor') {
    return { active: 3, passive: 4 };
  }

  return { active: 3, passive: 3 };
}

function getArmorMaterial(id: string): 'PLATE' | 'LEATHER' | 'CLOTH' {
  const up = id.toUpperCase();
  if (up.includes('_PLATE_')) return 'PLATE';
  if (up.includes('_LEATHER_')) return 'LEATHER';
  return 'CLOTH';
}

const HEAD_UNIQUE_SPELLS: Record<string, string> = {
  HEAD_PLATE_SET1: 'Block',
  HEAD_PLATE_SET2: 'Displacement Immunity',
  HEAD_PLATE_SET3: 'Emergency Shield',
  HEAD_PLATE_UNDEAD: 'Sacrifice',
  HEAD_PLATE_HELL: 'Hush',
  HEAD_PLATE_KEEPER: 'Electric Shock',
  HEAD_PLATE_AVALON: 'Purifying Smoke',
  HEAD_LEATHER_SET1: 'Cleanse',
  HEAD_LEATHER_SET2: 'Retaliate',
  HEAD_LEATHER_SET3: 'Meditation',
  HEAD_LEATHER_UNDEAD: 'Flash of Insight',
  HEAD_LEATHER_HELL: 'Smoke Bomb',
  HEAD_LEATHER_AVALON: 'Growing Rage',
  HEAD_LEATHER_ROYAL: 'Growing Rage',
  HEAD_CLOTH_SET1: 'Energy Shield',
  HEAD_CLOTH_SET2: 'Ice Block',
  HEAD_CLOTH_SET3: 'Poison',
  HEAD_CLOTH_ROYAL: 'Perpetual Energy',
  HEAD_CLOTH_HELL: 'Purge',
  HEAD_CLOTH_AVALON: 'Bop',
};

const ARMOR_UNIQUE_SPELLS: Record<string, string> = {
  ARMOR_PLATE_SET1: 'Fury',
  ARMOR_PLATE_SET2: 'Windwall',
  ARMOR_PLATE_SET3: 'Enfeeble Aura',
  ARMOR_PLATE_KEEPER: 'Force Shield',
  ARMOR_PLATE_HELL: 'Reflective Aura',
  ARMOR_PLATE_AVALON: 'Rebuking Aura',
  ARMOR_PLATE_FEY: 'Webbing',
  ARMOR_LEATHER_SET1: 'Bloodlust',
  ARMOR_LEATHER_SET2: 'Inferno Shield',
  ARMOR_LEATHER_SET3: 'Ambush',
  ARMOR_LEATHER_HELL: 'Life Steal Aura',
  ARMOR_LEATHER_MORGANA: 'Electric Field',
  ARMOR_LEATHER_AVALON: 'Dynamic Defense',
  ARMOR_LEATHER_ROYAL: 'Royal Banner',
  ARMOR_CLOTH_SET1: 'Speed Caster',
  ARMOR_CLOTH_SET2: 'Everlasting Spirit',
  ARMOR_CLOTH_SET3: 'Purging Shield',
  ARMOR_CLOTH_ROYAL: 'Magic Circle',
  ARMOR_CLOTH_HELL: 'Fear Aura',
  ARMOR_CLOTH_AVALON: 'Circle of Inspiration',
  ARMOR_CLOTH_FEY: 'Wild Magic',
};

const SHOES_UNIQUE_SPELLS: Record<string, string> = {
  SHOES_PLATE_SET1: 'Wanderlust',
  SHOES_PLATE_SET2: 'Shield Charge',
  SHOES_PLATE_SET3: 'Giant',
  SHOES_PLATE_KEEPER: 'Jump',
  SHOES_PLATE_UNDEAD: 'Break Free',
  SHOES_PLATE_AVALON: 'Defenseless Rush',
  SHOES_LEATHER_SET1: 'Refreshing Sprint',
  SHOES_LEATHER_SET2: 'Rush',
  SHOES_LEATHER_SET3: 'Dodge',
  SHOES_LEATHER_UNDEAD: 'Invisible Walk',
  SHOES_LEATHER_HELL: 'Mark of Sacrifice',
  SHOES_LEATHER_MORGANA: 'Swift Cut',
  SHOES_CLOTH_SET1: 'Energetic Sprint',
  SHOES_CLOTH_SET2: 'Blink',
  SHOES_CLOTH_SET3: 'Delayed Teleport',
  SHOES_CLOTH_ROYAL: 'Defenseless Rush',
  SHOES_CLOTH_FEY: 'Feystep',
};

function stripTierId(id: string): string {
  return id.toUpperCase().replace(/^T[1-8]_/, '').replace(/@\d+$/, '');
}

/**
 * Returns instant built-in spell options with Albion Render Service icon URLs.
 */
export function getLocalSpellOptions(
  slotKey: EquipSlotKey,
  item?: AlbionItem | null
): ItemSpellOptions {
  const id = stripTierId(item?.id || '');
  const material = getArmorMaterial(id);

  if (slotKey === 'head') {
    const generic =
      material === 'PLATE'
        ? ['Stone Skin', 'Energy Regain']
        : material === 'LEATHER'
        ? ['Howl', 'Energy Regain']
        : ['Energy Regain', 'Knockback'];
    const unique = HEAD_UNIQUE_SPELLS[id] || 'Special';
    const passives =
      material === 'PLATE'
        ? ['Toughness', 'Authority', 'Tenacity']
        : material === 'LEATHER'
        ? ['Balanced Mind', 'Quick Thinker', 'Aggression']
        : ['Aggression', 'Efficiency', 'Balanced Mind'];
    return {
      active: makeOpts([generic[0], generic[1], unique]),
      passive: makeOpts(passives),
    };
  }

  if (slotKey === 'armor') {
    const generic =
      material === 'PLATE'
        ? ['Mend Wounds', 'Taunt']
        : material === 'LEATHER'
        ? ['Mend Wounds', 'Inferno Shield']
        : ['Frost Shield', 'Mend Wounds'];
    const unique = ARMOR_UNIQUE_SPELLS[id] || 'Special';
    const passives =
      material === 'PLATE'
        ? ['Toughness', 'Authority', 'Tenacity', 'Protective Instinct']
        : material === 'LEATHER'
        ? ['Balanced Mind', 'Quick Thinker', 'Aggression', 'Life Leech']
        : ['Aggression', 'Efficiency', 'Balanced Mind', 'Aggressive Caster'];
    return {
      active: makeOpts([generic[0], generic[1], unique]),
      passive: makeOpts(passives),
    };
  }

  if (slotKey === 'shoes') {
    const generic =
      material === 'PLATE'
        ? ['Dodge Roll', 'Rejuvenating Sprint']
        : material === 'LEATHER'
        ? ['Dodge Roll', 'Refreshing Sprint']
        : ['Dodge Roll', 'Energetic Sprint'];
    const unique = SHOES_UNIQUE_SPELLS[id] || 'Special';
    const passives =
      material === 'PLATE'
        ? ['Toughness', 'Authority', 'Courier']
        : material === 'LEATHER'
        ? ['Balanced Mind', 'Quick Thinker', 'Aggression']
        : ['Aggression', 'Efficiency', 'Aggressive Caster'];
    return {
      active: makeOpts([generic[0], generic[1], unique]),
      passive: makeOpts(passives),
    };
  }

  // Default weapon fallbacks (enriched asynchronously by OpenAlbion API v3)
  const counts = getSpellCounts('mainHand', item);
  const idUp = id;
  let qNames = ['Spell Q1', 'Spell Q2', 'Spell Q3'];
  let wNames = ['Spell W1', 'Spell W2', 'Spell W3', 'Spell W4'];
  let pNames = ['Passive 1', 'Passive 2', 'Passive 3', 'Passive 4'];

  if (idUp.includes('MACE') || idUp.includes('FLAIL')) {
    qNames = ['Defensive Slam', 'Threatening Smash', 'Sacred Ground'];
    wNames = ['Ground Shaker', 'Snare Charge', 'Guard Rune', 'Air Compressor'];
    pNames = ['Stunning Strike', 'Life Leech', 'Dreadladen Fighting', 'Energetic'];
  } else if (idUp.includes('HAMMER')) {
    qNames = ['Iron Breaker', 'Threatening Smash', 'Heavy Cleave'];
    wNames = ['Inertia Ring', 'Geyser', 'Tackle', 'Powerful Slam'];
    pNames = ['Stunning Strike', 'Life Leech', 'Dreadladen Fighting', 'Energetic'];
  } else if (idUp.includes('HOLYSTAFF') || idUp.includes('DIVINESTAFF')) {
    qNames = ['Generous Heal', 'Flash Heal', 'Holy Beam'];
    wNames = ['Holy Blessing', 'Holy Orb', 'Sacred Pulse', 'Reawaken'];
    pNames = ['Energy Regain', 'Adrenaline Driven Charity', 'Aggressive Caster', 'Energetic'];
  } else if (idUp.includes('NATURESTAFF') || idUp.includes('WILDSTAFF')) {
    qNames = ['Rejuvenation', 'Thorn Growth', 'Rejuvenating Flower'];
    wNames = ['Revitalize', 'Protection of Nature', 'Cleanse Heal', 'Bramble Seed'];
    pNames = ['Energetic', 'Adrenaline Driven Charity', 'Calm', 'Aggressive Caster'];
  } else if (idUp.includes('FROSTSTAFF') || idUp.includes('ICECRYSTAL') || idUp.includes('GLACIAL')) {
    qNames = ['Frost Bolt', 'Hoarfrost', 'Ice Shard'];
    wNames = ['Frost Nova', 'Frost Bomb', 'Glacial Obelisk', 'Frozen Surge'];
    pNames = ['Frost', 'Aggressive Caster', 'Energetic', 'Concentration'];
  } else if (idUp.includes('FIRESTAFF') || idUp.includes('FIRE_RINGPAIR')) {
    qNames = ['Fire Bolt', 'Burning Field', 'Searing Flame'];
    wNames = ['Wall of Flames', 'Fire Artillery', 'Flame Pillar', 'Firewall'];
    pNames = ['Burn', 'Aggressive Caster', 'Energetic', 'Concentration'];
  } else if (idUp.includes('AXE') || idUp.includes('HALBERD') || idUp.includes('SCYTHE')) {
    qNames = ['Rending Strike', 'Rending Spin', 'Rending Rage'];
    wNames = ['Adrenaline Boost', 'Internal Bleeding', 'Battle Rush', 'Raging Blades', 'Deadly Chop'];
    pNames = ['Deep Cuts', 'Life Leech', 'Energetic', 'Aggression'];
  } else if (idUp.includes('SWORD') || idUp.includes('CLAYMORE') || idUp.includes('CLEAVER') || idUp.includes('SCIMITAR')) {
    qNames = ['Heroic Strike', 'Heroic Cleave'];
    wNames = ['Blade Cyclone', 'Interrupt', 'Splitting Slash', 'Hamstring', 'Parry Strike', 'Iron Will'];
    pNames = ['Deep Cuts', 'Weakening', 'Heroic Fighting', 'Increased Defense'];
  } else if (idUp.includes('ARCANE') || idUp.includes('ENIGMATIC') || idUp.includes('LOCUS')) {
    qNames = ['Arcane Bolt', 'Chain Missile', 'Arcane Pulse'];
    wNames = ['Enigmatic Beam', 'Empowering Beam', 'Motivating Cleanse', 'Time Freeze'];
    pNames = ['Energetic', 'Aggressive Caster', 'Calm', 'Energy Drain'];
  } else if (idUp.includes('BOW') || idUp.includes('LONGBOW')) {
    qNames = ['Deadly Shot', 'Multishot', 'Poisoned Arrow'];
    wNames = ['Frost Shot', 'Ray of Light', 'Explosive Arrows', 'Speed Shot'];
    pNames = ['Slow Poison', 'Piercing Arrows', 'Energetic', 'Aggressive Caster'];
  } else if (idUp.includes('CROSSBOW')) {
    qNames = ['Auto Fire', 'Explosive Bolt', 'Calibrated Shot'];
    wNames = ['Sunder Shot', 'Noise Eraser', 'Caltrops', 'Knockback Shot'];
    pNames = ['Well-Prepared', 'Energetic', 'Furious', 'Aggressive Caster'];
  } else if (idUp.includes('SPEAR') || idUp.includes('HARPOON') || idUp.includes('TRIDENT')) {
    qNames = ['Lunging Strike', 'Spirit Spear', 'Reckless Charge'];
    wNames = ['Forest of Spears', 'Cripple', 'Impaler', 'Harpoon', 'Inner Focus'];
    pNames = ['Life Leech', 'Slow Poison', 'Aggressive Caster', 'Energetic'];
  } else if (idUp.includes('DAGGER') || idUp.includes('CLAW') || idUp.includes('RAPIER')) {
    qNames = ['Sunder Armor', 'Assassin Spirit', 'Deadly Swipe'];
    wNames = ['Dash', 'Throwing Blades', 'Forbidden Stab', 'Chain Slash', 'Shadow Edge'];
    pNames = ['Deep Cuts', 'Life Leech', 'Energetic', 'Aggression'];
  } else if (idUp.includes('KNUCKLES') || idUp.includes('GLOVES') || idUp.includes('WARGLOVES')) {
    qNames = ['Dragon Leap', 'Cross Step', 'Create Opening'];
    wNames = ['Kickback', 'Triple Kick', 'Devastating Combo', 'Counter'];
    pNames = ['Hard to Catch', 'Rushdown', 'Aggressive Rush', 'Energetic'];
  } else if (idUp.includes('CURSED') || idUp.includes('SKULL')) {
    qNames = ['Vile Curse', 'Cursed Sickle', 'Cursed Tar'];
    wNames = ['Armor Piercer', 'Desecrate', 'Grudge', 'Dark Matter'];
    pNames = ['Bane', 'Energetic', 'Aggressive Caster', 'Hit and Run'];
  } else if (idUp.includes('DOUBLEBLADED') || idUp.includes('QUARTERSTAFF') || idUp.includes('IRONCLADED')) {
    qNames = ['Concussive Blow', 'Cartwheel', 'Whirling Staff'];
    wNames = ['Heavy Cleave', 'Stun Run', 'Hurricane', 'Empowering Slam'];
    pNames = ['Stunning Strike', 'Life Leech', 'Energetic', 'Aggression'];
  } else if (idUp.includes('SHAPESHIFTER')) {
    qNames = ['Pulse Shock', 'Distortion', 'Tether'];
    wNames = ['Shifting Surge', 'Furious Leap', 'Dimensional Rift', 'Polymorph'];
    pNames = ['Shape Shift', 'Life Leech', 'Energetic', 'Aggressive Caster'];
  }

  // Ensure arrays match expected counts
  while (wNames.length < (counts.w || 4)) wNames.push(`Spell W${wNames.length + 1}`);
  while (pNames.length < counts.passive) pNames.push(`Passive ${pNames.length + 1}`);

  return {
    q: makeOpts(qNames.slice(0, counts.q || 3)),
    w: makeOpts(wNames.slice(0, counts.w || 4)),
    passive: makeOpts(pNames.slice(0, counts.passive)),
  };
}

// In-memory cache for OpenAlbion weapon numeric IDs and live spell icons
let weaponIdMapCache: Map<string, number> | null = null;
const weaponSpellsCache = new Map<string, ItemSpellOptions>();

async function getWeaponNumericId(identifier: string): Promise<number | null> {
  const baseKey = stripTierId(identifier);
  if (!weaponIdMapCache) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('https://api.openalbion.com/api/v3/weapons', {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        const data = Array.isArray(json?.data) ? json.data : [];
        const map = new Map<string, number>();
        for (const entry of data as { id?: number; identifier?: string }[]) {
          if (entry?.id && entry?.identifier) {
            const key = stripTierId(entry.identifier);
            if (!map.has(key) || entry.identifier.startsWith('T8_')) {
              map.set(key, entry.id);
            }
          }
        }
        weaponIdMapCache = map;
      }
    } catch {
      return null;
    }
  }
  return weaponIdMapCache?.get(baseKey) ?? null;
}

/**
 * Fetches live weapon spells + icon URLs from OpenAlbion API v3, falling back cleanly
 * to local options so icons and numbers are always available immediately.
 */
export async function fetchWeaponSpellOptions(item: AlbionItem): Promise<ItemSpellOptions> {
  const baseKey = stripTierId(item.id);
  const cached = weaponSpellsCache.get(baseKey);
  if (cached) return cached;

  const fallback = getLocalSpellOptions('mainHand', item);
  try {
    const weaponId = await getWeaponNumericId(item.id);
    if (!weaponId) return fallback;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://api.openalbion.com/api/v3/spells/weapon/${weaponId}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return fallback;

    const json = await res.json();
    const groups = Array.isArray(json?.data) ? json.data : [];

    const qOpts: SpellOption[] = [];
    const wOpts: SpellOption[] = [];
    const pOpts: SpellOption[] = [];

    for (const grp of groups as {
      slot?: string;
      spells?: { name?: string; icon?: string }[];
    }[]) {
      const slotName = (grp.slot || '').toLowerCase();
      const spells = Array.isArray(grp.spells) ? grp.spells : [];
      spells.forEach((sp) => {
        if (!sp?.name) return;
        const iconUrl = sp.icon || getSpellIconUrl(sp.name);
        if (slotName.includes('first') || slotName.includes('1st') || slotName === 'q') {
          qOpts.push({ num: String(qOpts.length + 1), name: sp.name, icon: iconUrl });
        } else if (slotName.includes('second') || slotName.includes('2nd') || slotName === 'w') {
          wOpts.push({ num: String(wOpts.length + 1), name: sp.name, icon: iconUrl });
        } else if (
          slotName.includes('passive') ||
          slotName.includes('fourth') ||
          slotName.includes('4th')
        ) {
          pOpts.push({ num: String(pOpts.length + 1), name: sp.name, icon: iconUrl });
        }
      });
    }

    // Never return fewer options than our known local fallback list
    const result: ItemSpellOptions = {
      q: qOpts.length >= (fallback.q?.length || 0) ? qOpts : fallback.q,
      w: wOpts.length >= (fallback.w?.length || 0) ? wOpts : fallback.w,
      passive: pOpts.length >= fallback.passive.length ? pOpts : fallback.passive,
    };
    weaponSpellsCache.set(baseKey, result);
    return result;
  } catch {
    return fallback;
  }
}

export function hasAnySpell(spells?: ItemSpells | null): boolean {
  if (!spells) return false;
  return Boolean(spells.q || spells.w || spells.active || spells.passive);
}

/**
 * Formats spell selections concisely, e.g. "Q2 · W3 · P1" or "R3 · P2".
 */
export function formatSpellsInline(slotKey: EquipSlotKey, spells?: ItemSpells | null): string {
  if (!spells) return '';
  const parts: string[] = [];
  if (slotKey === 'mainHand') {
    if (spells.q) parts.push(/^\d+$/.test(spells.q) ? `Q${spells.q}` : `Q: ${spells.q}`);
    if (spells.w) parts.push(/^\d+$/.test(spells.w) ? `W${spells.w}` : `W: ${spells.w}`);
    if (spells.passive)
      parts.push(/^\d+$/.test(spells.passive) ? `P${spells.passive}` : `P: ${spells.passive}`);
  } else {
    const keyLabel =
      slotKey === 'head' ? 'D' : slotKey === 'armor' ? 'R' : slotKey === 'shoes' ? 'F' : 'S';
    if (spells.active)
      parts.push(
        /^\d+$/.test(spells.active) ? `${keyLabel}${spells.active}` : `${keyLabel}: ${spells.active}`
      );
    if (spells.passive)
      parts.push(/^\d+$/.test(spells.passive) ? `P${spells.passive}` : `P: ${spells.passive}`);
  }
  return parts.join(' · ');
}

export const SPELL_CAPABLE_SLOTS = new Set<EquipSlotKey>(['mainHand', 'head', 'armor', 'shoes']);
