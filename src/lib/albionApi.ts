import { AlbionItem, EquipSlotKey } from '../types/albion';

export interface CatalogItem extends AlbionItem {
  category: EquipSlotKey;
  twoHanded?: boolean;
  keywords?: string;
}

export function getAlbionIconUrl(identifier: string, quality = 1, size = 128): string {
  if (!identifier || identifier.startsWith('CUSTOM:')) return '';
  return `https://render.albiononline.com/v1/item/${encodeURIComponent(identifier)}.png?quality=${quality}&size=${size}`;
}

export const CURATED_ITEMS: CatalogItem[] = [
  // === MAIN HAND WEAPONS ===
  { id: 'T8_2H_MACE', name: 'Heavy Mace', category: 'mainHand', twoHanded: true, keywords: 'tank engage purge' },
  { id: 'T8_MAIN_MACE', name: 'Mace (1H)', category: 'mainHand', twoHanded: false, keywords: 'tank engage air compressor' },
  { id: 'T8_2H_MACE_MORGANA', name: 'Camlann Mace', category: 'mainHand', twoHanded: true, keywords: 'tank clump engage' },
  { id: 'T8_2H_FLAIL', name: 'Flail', category: 'mainHand', twoHanded: true, keywords: 'tank root clump' },
  { id: 'T8_2H_HAMMER_UNDEAD', name: 'Grovekeeper', category: 'mainHand', twoHanded: true, keywords: 'tank stun engage' },
  { id: 'T8_2H_HAMMER_AVALON', name: 'Hand of Justice', category: 'mainHand', twoHanded: true, keywords: 'tank hoj clump engage' },
  { id: 'T8_2H_TWINSCYTHE_HELL', name: 'Soulscythe', category: 'mainHand', twoHanded: true, keywords: 'tank knockup engage' },
  { id: 'T8_2H_ARCANESTAFF_HELL', name: 'Occult Staff', category: 'mainHand', twoHanded: true, keywords: 'support speed zone' },
  { id: 'T8_2H_ENIGMATICSTAFF', name: 'Enigmatic Staff', category: 'mainHand', twoHanded: true, keywords: 'support shield arcane' },
  { id: 'T8_2H_ARCANE_RINGPAIR_AVALON', name: 'Evensong', category: 'mainHand', twoHanded: true, keywords: 'support arcane' },
  { id: 'T8_MAIN_ARCANESTAFF', name: 'Arcane Staff (1H)', category: 'mainHand', twoHanded: false, keywords: 'support silence' },
  { id: 'T8_2H_ENIGMATICORB_MORGANA', name: 'Malevolent Locus', category: 'mainHand', twoHanded: true, keywords: 'support cleanse defensive' },
  { id: 'T8_MAIN_ARCANESTAFF_UNDEAD', name: 'Witchwork Staff', category: 'mainHand', twoHanded: false, keywords: 'support clump' },
  { id: 'T8_2H_IRONCLADEDSTAFF', name: 'Iron-clad Staff', category: 'mainHand', twoHanded: true, keywords: 'tank disruptor' },
  { id: 'T8_2H_COMBATSTAFF_MORGANA', name: 'Black Monk Stave', category: 'mainHand', twoHanded: true, keywords: 'support debuff bms' },
  { id: 'T8_2H_ROCKSTAFF_KEEPER', name: 'Bedrock Mace', category: 'mainHand', twoHanded: true, keywords: 'tank peel' },
  { id: 'T8_MAIN_HOLYSTAFF_AVALON', name: 'Hallowfall', category: 'mainHand', twoHanded: false, keywords: 'healer holy' },
  { id: 'T8_2H_HOLYSTAFF_UNDEAD', name: 'Lifetouch Staff', category: 'mainHand', twoHanded: false, keywords: 'healer holy' },
  { id: 'T8_2H_DIVINESTAFF', name: 'Divine Staff', category: 'mainHand', twoHanded: true, keywords: 'healer holy shield' },
  { id: 'T8_2H_HOLYSTAFF_HELL', name: 'Fallen Staff', category: 'mainHand', twoHanded: true, keywords: 'healer holy cleanse zvz' },
  { id: 'T8_2H_HOLYSTAFF_CRYSTAL', name: 'Exalted Staff', category: 'mainHand', twoHanded: true, keywords: 'healer' },
  { id: 'T8_2H_NATURESTAFF_KEEPER', name: 'Rampant Staff', category: 'mainHand', twoHanded: true, keywords: 'healer nature zvz' },
  { id: 'T8_2H_NATURESTAFF_HELL', name: 'Blight Staff', category: 'mainHand', twoHanded: true, keywords: 'healer nature brawl' },
  { id: 'T8_MAIN_NATURESTAFF_AVALON', name: 'Ironroot Staff', category: 'mainHand', twoHanded: false, keywords: 'healer nature link' },
  { id: 'T8_2H_WILDSTAFF', name: 'Wild Staff', category: 'mainHand', twoHanded: true, keywords: 'healer nature' },
  { id: 'T8_MAIN_CURSEDSTAFF_AVALON', name: 'Shadowcaller', category: 'mainHand', twoHanded: false, keywords: 'support pierce curse' },
  { id: 'T8_2H_SKULLORB_HELL', name: 'Cursed Skull', category: 'mainHand', twoHanded: true, keywords: 'dps ranged curse' },
  { id: 'T8_2H_CURSEDSTAFF_MORGANA', name: 'Damnation Staff', category: 'mainHand', twoHanded: true, keywords: 'support pierce curse' },
  { id: 'T8_2H_ICECRYSTAL_UNDEAD', name: 'Permafrost Prism', category: 'mainHand', twoHanded: true, keywords: 'ranged dps frost clap' },
  { id: 'T8_2H_FROSTSTAFF_CRYSTAL', name: 'Arctic Staff', category: 'mainHand', twoHanded: true, keywords: 'ranged dps frost' },
  { id: 'T8_MAIN_FROSTSTAFF_AVALON', name: 'Chillhowl', category: 'mainHand', twoHanded: false, keywords: 'ranged dps frost' },
  { id: 'T8_2H_GLACIALSTAFF', name: 'Glacial Staff', category: 'mainHand', twoHanded: true, keywords: 'ranged dps frost' },
  { id: 'T8_2H_FIRESTAFF_HELL', name: 'Brimstone Staff', category: 'mainHand', twoHanded: true, keywords: 'ranged dps fire zvz' },
  { id: 'T8_MAIN_FIRESTAFF_KEEPER', name: 'Wildfire Staff', category: 'mainHand', twoHanded: false, keywords: 'ranged dps fire' },
  { id: 'T8_2H_FIRE_RINGPAIR_AVALON', name: 'Dawnsong', category: 'mainHand', twoHanded: true, keywords: 'ranged dps fire' },
  { id: 'T8_2H_BOW_KEEPER', name: 'Wailing Bow', category: 'mainHand', twoHanded: true, keywords: 'ranged dps bow' },
  { id: 'T8_2H_BOW_HELL', name: 'Longbow', category: 'mainHand', twoHanded: true, keywords: 'ranged dps bow' },
  { id: 'T8_2H_LONGBOW_UNDEAD', name: 'Whispering Bow', category: 'mainHand', twoHanded: true, keywords: 'ranged dps bow' },
  { id: 'T8_2H_BOW_AVALON', name: 'Mistpiercer', category: 'mainHand', twoHanded: true, keywords: 'ranged dps bow zvz' },
  { id: 'T8_2H_CROSSBOWLARGE_MORGANA', name: 'Siegebow', category: 'mainHand', twoHanded: true, keywords: 'ranged dps crossbow' },
  { id: 'T8_2H_REPEATINGCROSSBOW_UNDEAD', name: 'Weeping Repeater', category: 'mainHand', twoHanded: true, keywords: 'ranged dps crossbow' },
  { id: 'T8_2H_CROSSBOW_CANNON_AVALON', name: 'Energy Shaper', category: 'mainHand', twoHanded: true, keywords: 'ranged dps crossbow' },
  { id: 'T8_2H_AXE_AVALON', name: 'Realmbreaker', category: 'mainHand', twoHanded: true, keywords: 'melee dps pierce axe' },
  { id: 'T8_2H_HALBERD_MORGANA', name: 'Carrioncaller', category: 'mainHand', twoHanded: true, keywords: 'melee dps axe' },
  { id: 'T8_2H_HALBERD', name: 'Halberd', category: 'mainHand', twoHanded: true, keywords: 'melee dps axe' },
  { id: 'T8_2H_SCYTHE_HELL', name: 'Infernal Scythe', category: 'mainHand', twoHanded: true, keywords: 'melee dps axe execute' },
  { id: 'T8_2H_DUALAXE_KEEPER', name: 'Bear Paws', category: 'mainHand', twoHanded: true, keywords: 'melee dps axe bleed' },
  { id: 'T8_2H_CLAYMORE', name: 'Claymore', category: 'mainHand', twoHanded: true, keywords: 'melee dps sword' },
  { id: 'T8_2H_DUALSCIMITAR_UNDEAD', name: 'Galatine Pair', category: 'mainHand', twoHanded: true, keywords: 'melee dps sword clap' },
  { id: 'T8_2H_CLAW_PAIR', name: 'Claws', category: 'mainHand', twoHanded: true, keywords: 'scout gank dagger' },
  { id: 'T8_MAIN_DAGGER_HELL', name: 'Demonfang', category: 'mainHand', twoHanded: false, keywords: 'melee dps dagger' },
  { id: 'T8_2H_DAGGER_KATAR_AVALON', name: 'Bridled Fury', category: 'mainHand', twoHanded: true, keywords: 'melee dps dagger clap' },
  { id: 'T8_MAIN_SPEAR_LANCE_AVALON', name: 'Daybreaker', category: 'mainHand', twoHanded: false, keywords: 'melee dps purge spear' },
  { id: 'T8_2H_SPEAR', name: 'Pike', category: 'mainHand', twoHanded: true, keywords: 'melee dps spear' },
  { id: 'T8_2H_HARPOON_HELL', name: 'Spirithunter', category: 'mainHand', twoHanded: true, keywords: 'support pierce spear' },
  { id: 'T8_2H_TRIDENT_UNDEAD', name: 'Trinity Spear', category: 'mainHand', twoHanded: true, keywords: 'support spear' },
  { id: 'T8_2H_GLOVES_HELL', name: 'Hellfire Hands', category: 'mainHand', twoHanded: true, keywords: 'melee dps gloves' },
  { id: 'T8_2H_KNUCKLES_AVALON', name: 'Fists of Avalon', category: 'mainHand', twoHanded: true, keywords: 'melee dps purge gloves' },
  { id: 'T8_2H_KNUCKLES_MORGANA', name: 'Ravenstrike Cestus', category: 'mainHand', twoHanded: true, keywords: 'melee dps gloves' },
  { id: 'T8_2H_KNUCKLES_KEEPER', name: 'Ursine Maulers', category: 'mainHand', twoHanded: true, keywords: 'melee dps gloves brawl' },
  { id: 'T8_2H_KNUCKLES_SET2', name: 'Spiked Gauntlets', category: 'mainHand', twoHanded: true, keywords: 'melee dps gloves zvz' },
  { id: 'T8_2H_CLEAVER_HELL', name: 'Carving Sword', category: 'mainHand', twoHanded: true, keywords: 'support melee pierce sword' },
  { id: 'T8_2H_SHAPESHIFTER_SET3', name: 'Primal Staff', category: 'mainHand', twoHanded: true, keywords: 'melee dps shapeshifter bear' },
  { id: 'T8_2H_SHAPESHIFTER_HELL', name: 'Hellspawn Staff', category: 'mainHand', twoHanded: true, keywords: 'melee dps shapeshifter' },
  { id: 'T8_2H_SHAPESHIFTER_MORGANA', name: 'Rootbound Staff', category: 'mainHand', twoHanded: true, keywords: 'support healer shapeshifter' },
  { id: 'T8_2H_SHAPESHIFTER_KEEPER', name: 'Earthrune Staff', category: 'mainHand', twoHanded: true, keywords: 'tank shapeshifter' },
  { id: 'T8_2H_DOUBLEBLADEDSTAFF', name: 'Double Bladed Staff', category: 'mainHand', twoHanded: true, keywords: 'scout catch stun' },
  { id: 'T8_2H_QUARTERSTAFF', name: 'Quarterstaff', category: 'mainHand', twoHanded: true, keywords: 'tank scout stun' },
  { id: 'T8_2H_TWINBLADED_UNDEAD', name: 'Soulscythe', category: 'mainHand', twoHanded: true, keywords: 'tank' },
  { id: 'T8_MAIN_SWORD_CRYSTAL', name: 'Infinity Blade', category: 'mainHand', twoHanded: false, keywords: 'melee dps sword' },
  { id: 'T8_2H_SCIMITAR_MORGANA', name: 'Clarent Blade', category: 'mainHand', twoHanded: false, keywords: 'melee dps sword' },
  { id: 'T8_MAIN_SPEAR_KEEPER', name: 'Heron Spear', category: 'mainHand', twoHanded: false, keywords: 'melee dps stun' },
  { id: 'T8_2H_WARGLOVES_CRYSTAL', name: 'Forcepulse Bracers', category: 'mainHand', twoHanded: true, keywords: 'melee dps gloves' },
  { id: 'T8_MAIN_RAPIER_MORGANA', name: 'Bloodletter', category: 'mainHand', twoHanded: false, keywords: 'scout execute dagger' },

  // === OFF-HANDS ===
  { id: 'T8_OFF_SHIELD', name: 'Shield', category: 'offHand', keywords: 'tank defense' },
  { id: 'T8_OFF_TOWERSHIELD_UNDEAD', name: 'Sarcophagus', category: 'offHand', keywords: 'tank defense' },
  { id: 'T8_OFF_SHIELD_AVALON', name: 'Astral Aegis', category: 'offHand', keywords: 'tank defense' },
  { id: 'T8_OFF_SPIKEDSHIELD_MORGANA', name: 'Facebreaker', category: 'offHand', keywords: 'melee brawl shield' },
  { id: 'T8_OFF_SHIELD_HELL', name: 'Caitiff Shield', category: 'offHand', keywords: 'tank cc' },
  { id: 'T8_OFF_HORN_KEEPER', name: 'Mistcaller', category: 'offHand', keywords: 'cdr healer tank support' },
  { id: 'T8_OFF_JESTERCANE_HELL', name: 'Leering Cane', category: 'offHand', keywords: 'tank cc duration' },
  { id: 'T8_OFF_TOTEM_KEEPER', name: 'Taproot', category: 'offHand', keywords: 'hp tank healer' },
  { id: 'T8_OFF_ORB_MORGANA', name: 'Eye of Secrets', category: 'offHand', keywords: 'energy healer' },
  { id: 'T8_OFF_DEMONSKULL_HELL', name: 'Muisak', category: 'offHand', keywords: 'dps damage' },
  { id: 'T8_OFF_BOOK', name: 'Tome of Spells', category: 'offHand', keywords: 'cast speed healer' },
  { id: 'T8_OFF_TALISMAN_AVALON', name: 'Celestial Censer', category: 'offHand', keywords: 'healer bonus' },
  { id: 'T8_OFF_TORCH', name: 'Torch', category: 'offHand', keywords: 'cdr attack speed' },
  { id: 'T8_OFF_LAMP_UNDEAD', name: 'Cryptcandle', category: 'offHand', keywords: 'dps damage' },

  // === HEAD ===
  { id: 'T8_HEAD_PLATE_SET2', name: 'Knight Helmet', category: 'head', keywords: 'displacement immunity zvz' },
  { id: 'T8_HEAD_PLATE_SET3', name: 'Guardian Helmet', category: 'head', keywords: 'shield cleanse bleed' },
  { id: 'T8_HEAD_PLATE_SET1', name: 'Soldier Helmet', category: 'head', keywords: 'block' },
  { id: 'T8_HEAD_PLATE_UNDEAD', name: 'Graveguard Helmet', category: 'head', keywords: 'healer heal sacrifice' },
  { id: 'T8_HEAD_PLATE_HELL', name: 'Demon Helmet', category: 'head', keywords: 'silence tank' },
  { id: 'T8_HEAD_PLATE_KEEPER', name: 'Judicator Helmet', category: 'head', keywords: 'stun tank' },
  { id: 'T8_HEAD_PLATE_AVALON', name: 'Helmet of Valor', category: 'head', keywords: 'purge cleanse' },
  { id: 'T8_HEAD_LEATHER_SET2', name: 'Hunter Hood', category: 'head', keywords: 'reflect retaliate' },
  { id: 'T8_HEAD_LEATHER_SET3', name: 'Assassin Hood', category: 'head', keywords: 'cdr meditation' },
  { id: 'T8_HEAD_LEATHER_SET1', name: 'Mercenary Hood', category: 'head', keywords: 'cleanse' },
  { id: 'T8_HEAD_LEATHER_UNDEAD', name: 'Specter Hood', category: 'head', keywords: 'reset armor' },
  { id: 'T8_HEAD_LEATHER_HELL', name: 'Hellion Hood', category: 'head', keywords: 'smoke silence' },
  { id: 'T8_HEAD_LEATHER_AVALON', name: 'Hood of Tenacity', category: 'head', keywords: 'anti-heal' },
  { id: 'T8_HEAD_CLOTH_SET2', name: 'Cleric Cowl', category: 'head', keywords: 'ice block immune' },
  { id: 'T8_HEAD_CLOTH_SET1', name: 'Scholar Cowl', category: 'head', keywords: 'mana energy' },
  { id: 'T8_HEAD_CLOTH_SET3', name: 'Mage Cowl', category: 'head', keywords: 'poison knockback' },
  { id: 'T8_HEAD_CLOTH_ROYAL', name: 'Royal Cowl', category: 'head', keywords: 'energy mana' },
  { id: 'T8_HEAD_CLOTH_HELL', name: 'Fiend Cowl', category: 'head', keywords: 'purge' },
  { id: 'T8_HEAD_CLOTH_AVALON', name: 'Cowl of Purity', category: 'head', keywords: 'knockback dps' },
  { id: 'T8_HEAD_LEATHER_ROYAL', name: 'Royal Hood', category: 'head', keywords: 'damage stack' },

  // === ARMOR ===
  { id: 'T8_ARMOR_PLATE_SET2', name: 'Knight Armor', category: 'armor', keywords: 'windwall tank' },
  { id: 'T8_ARMOR_PLATE_SET3', name: 'Guardian Armor', category: 'armor', keywords: 'tank aura slow' },
  { id: 'T8_ARMOR_PLATE_SET1', name: 'Soldier Armor', category: 'armor', keywords: 'fury dps' },
  { id: 'T8_ARMOR_PLATE_KEEPER', name: 'Judicator Armor', category: 'armor', keywords: 'tank support resist' },
  { id: 'T8_ARMOR_PLATE_HELL', name: 'Demon Armor', category: 'armor', keywords: 'support reflect tank' },
  { id: 'T8_ARMOR_PLATE_AVALON', name: 'Armor of Valor', category: 'armor', keywords: 'tank silence reflect' },
  { id: 'T8_ARMOR_PLATE_FEY', name: 'Duskweaver Armor', category: 'armor', keywords: 'tank engage' },
  { id: 'T8_ARMOR_LEATHER_HELL', name: 'Hellion Jacket', category: 'armor', keywords: 'melee lifesteal brawl' },
  { id: 'T8_ARMOR_LEATHER_MORGANA', name: 'Stalker Jacket', category: 'armor', keywords: 'melee electric dps' },
  { id: 'T8_ARMOR_LEATHER_SET3', name: 'Assassin Jacket', category: 'armor', keywords: 'invis ambush' },
  { id: 'T8_ARMOR_LEATHER_SET1', name: 'Mercenary Jacket', category: 'armor', keywords: 'lifesteal' },
  { id: 'T8_ARMOR_LEATHER_AVALON', name: 'Jacket of Tenacity', category: 'armor', keywords: 'resist damage' },
  { id: 'T8_ARMOR_LEATHER_ROYAL', name: 'Royal Jacket', category: 'armor', keywords: 'cdr support' },
  { id: 'T8_ARMOR_CLOTH_SET2', name: 'Cleric Robe', category: 'armor', keywords: 'everlasting spirit immune' },
  { id: 'T8_ARMOR_CLOTH_SET1', name: 'Scholar Robe', category: 'armor', keywords: 'cast speed' },
  { id: 'T8_ARMOR_CLOTH_SET3', name: 'Mage Robe', category: 'armor', keywords: 'purge shield dps' },
  { id: 'T8_ARMOR_CLOTH_ROYAL', name: 'Royal Robe', category: 'armor', keywords: 'damage pool dps' },
  { id: 'T8_ARMOR_CLOTH_HELL', name: 'Fiend Robe', category: 'armor', keywords: 'fear dps' },
  { id: 'T8_ARMOR_CLOTH_AVALON', name: 'Robe of Purity', category: 'armor', keywords: 'healer knockback' },
  { id: 'T8_ARMOR_CLOTH_FEY', name: 'Feyscale Robe', category: 'armor', keywords: 'dps flex' },

  // === SHOES ===
  { id: 'T8_SHOES_CLOTH_SET1', name: 'Scholar Sandals', category: 'shoes', keywords: 'mana run immune' },
  { id: 'T8_SHOES_CLOTH_SET2', name: 'Cleric Sandals', category: 'shoes', keywords: 'blink' },
  { id: 'T8_SHOES_CLOTH_SET3', name: 'Mage Sandals', category: 'shoes', keywords: 'delayed teleport' },
  { id: 'T8_SHOES_CLOTH_ROYAL', name: 'Royal Sandals', category: 'shoes', keywords: 'dps damage run' },
  { id: 'T8_SHOES_CLOTH_FEY', name: 'Feyscale Sandals', category: 'shoes', keywords: 'blink' },
  { id: 'T8_SHOES_LEATHER_SET2', name: 'Hunter Shoes', category: 'shoes', keywords: 'rush cc tank' },
  { id: 'T8_SHOES_LEATHER_SET3', name: 'Assassin Shoes', category: 'shoes', keywords: 'dodge roll' },
  { id: 'T8_SHOES_LEATHER_SET1', name: 'Mercenary Shoes', category: 'shoes', keywords: 'cleanse dash' },
  { id: 'T8_SHOES_LEATHER_UNDEAD', name: 'Specter Shoes', category: 'shoes', keywords: 'invis' },
  { id: 'T8_SHOES_LEATHER_HELL', name: 'Hellion Shoes', category: 'shoes', keywords: 'mark teleport' },
  { id: 'T8_SHOES_LEATHER_MORGANA', name: 'Stalker Shoes', category: 'shoes', keywords: 'dash damage' },
  { id: 'T8_SHOES_PLATE_SET2', name: 'Knight Boots', category: 'shoes', keywords: 'shield dash' },
  { id: 'T8_SHOES_PLATE_SET3', name: 'Guardian Boots', category: 'shoes', keywords: 'giant hp' },
  { id: 'T8_SHOES_PLATE_SET1', name: 'Soldier Boots', category: 'shoes', keywords: 'wanderlust' },
  { id: 'T8_SHOES_PLATE_KEEPER', name: 'Judicator Boots', category: 'shoes', keywords: 'jump tank' },
  { id: 'T8_SHOES_PLATE_UNDEAD', name: 'Graveguard Boots', category: 'shoes', keywords: 'cc immune run' },
  { id: 'T8_SHOES_PLATE_AVALON', name: 'Boots of Valor', category: 'shoes', keywords: 'cleanse dash' },

  // === CAPES ===
  { id: 'T8_CAPEITEM_FW_MARTLOCK', name: 'Martlock Cape', category: 'cape', keywords: 'defense tank healer' },
  { id: 'T8_CAPEITEM_FW_FORTSTERLING', name: 'Fort Sterling Cape', category: 'cape', keywords: 'cleanse cc' },
  { id: 'T8_CAPEITEM_FW_LYMHURST', name: 'Lymhurst Cape', category: 'cape', keywords: 'mana energy' },
  { id: 'T8_CAPEITEM_FW_THETFORD', name: 'Thetford Cape', category: 'cape', keywords: 'lightning dps' },
  { id: 'T8_CAPEITEM_FW_BRIDGEWATCH', name: 'Bridgewatch Cape', category: 'cape', keywords: 'sand slow' },
  { id: 'T8_CAPEITEM_FW_CAERLEON', name: 'Caerleon Cape', category: 'cape', keywords: 'double q' },
  { id: 'T8_CAPEITEM_UNDEAD', name: 'Undead Cape', category: 'cape', keywords: 'invis escape' },
  { id: 'T8_CAPEITEM_MORGANA', name: 'Morgana Cape', category: 'cape', keywords: 'cast speed' },
  { id: 'T8_CAPEITEM_DEMON', name: 'Demon Cape', category: 'cape', keywords: 'lava damage' },
  { id: 'T8_CAPEITEM_AVALON', name: 'Avalonian Cape', category: 'cape', keywords: 'dps pulse' },
  { id: 'T8_CAPEITEM_SMUGGLER', name: 'Smuggler Cape', category: 'cape', keywords: 'potion cd' },
  { id: 'T8_CAPE', name: 'Regular Cape', category: 'cape', keywords: 'basic' },

  // === FOOD ===
  { id: 'T8_MEAL_STEW', name: 'Beef Stew (T8)', category: 'food', keywords: 'damage dps' },
  { id: 'T8_MEAL_STEW_AVALON', name: 'Avalonian Beef Stew', category: 'food', keywords: 'damage dps ava' },
  { id: 'T7_MEAL_OMELETTE', name: 'Pork Omelette (T7)', category: 'food', keywords: 'cdr cast speed healer tank' },
  { id: 'T7_MEAL_OMELETTE_AVALON', name: 'Avalonian Pork Omelette', category: 'food', keywords: 'cdr cast speed ava' },
  { id: 'T8_MEAL_SANDWICH', name: 'Beef Sandwich (T8)', category: 'food', keywords: 'hp tank max health' },
  { id: 'T8_MEAL_ROAST', name: 'Roasted Snapper', category: 'food', keywords: 'lifesteal brawl' },
  { id: 'T7_MEAL_ROAST', name: 'Roasted Pork (T7)', category: 'food', keywords: 'lifesteal brawl' },
  { id: 'T8_MEAL_SALAD', name: 'Kraken Salad', category: 'food', keywords: 'craft' },
  { id: 'T8_MEAL_SOUP', name: 'Cabbage Soup', category: 'food', keywords: 'regen' },
  { id: 'T8_MEAL_PIE', name: 'Pork Pie', category: 'food', keywords: 'carry' },

  // === POTIONS ===
  { id: 'T7_POTION_STONESKIN', name: 'Resistance Potion (T7)', category: 'potion', keywords: 'resist tank zvz' },
  { id: 'T5_POTION_STONESKIN', name: 'Resistance Potion (T5)', category: 'potion', keywords: 'resist tank' },
  { id: 'T7_POTION_REVIVE', name: 'Gigantify Potion (T7)', category: 'potion', keywords: 'giga hp dps zvz' },
  { id: 'T5_POTION_REVIVE', name: 'Gigantify Potion (T5)', category: 'potion', keywords: 'giga hp' },
  { id: 'T6_POTION_HEAL', name: 'Healing Potion (T6)', category: 'potion', keywords: 'heal' },
  { id: 'T6_POTION_ENERGY', name: 'Energy Potion (T6)', category: 'potion', keywords: 'mana' },
  { id: 'T8_POTION_COOLDOWN', name: 'Poison Potion (T8)', category: 'potion', keywords: 'poison' },
  { id: 'T6_POTION_CLEANSE', name: 'Purifying Potion (T6)', category: 'potion', keywords: 'cleanse' },
  { id: 'T8_POTION_MOB_RESET', name: 'Invisibility Potion', category: 'potion', keywords: 'invis scout escape' },
  { id: 'T7_POTION_BERSERK', name: 'Acid Potion', category: 'potion', keywords: 'pierce' },
];

// Cache for OpenAlbion API results
const openAlbionCache = new Map<string, CatalogItem[]>();

function mapSlotToOpenAlbionCategory(slot: EquipSlotKey): string {
  switch (slot) {
    case 'mainHand':
      return 'weapons';
    case 'offHand':
    case 'cape':
      return 'accessories';
    case 'head':
    case 'armor':
    case 'shoes':
      return 'armors';
    case 'food':
    case 'potion':
      return 'consumables';
  }
}

const EQUIPMENT_SLOTS = new Set<EquipSlotKey>([
  'mainHand',
  'offHand',
  'head',
  'armor',
  'shoes',
  'cape',
]);

const TIER_NAME_PREFIX_RE =
  /^(?:Beginner's|Novice's|Journeyman's|Adept's|Expert's|Master's|Grandmaster's|Elder's)\s+/i;

function normalizeEquipmentId(identifier: string): { id: string; baseKey: string } {
  // Remove enchantment suffix (@1, @2, @3, @4)
  const withoutEnchant = identifier.replace(/@\d+$/i, '');
  // Extract base key without leading T1_..T8_
  const baseKey = withoutEnchant.replace(/^T[1-8]_/i, '');
  // Always use T8_ identifier for equipment images
  const t8Id = /^T[1-8]_/i.test(withoutEnchant)
    ? withoutEnchant.replace(/^T[1-8]_/i, 'T8_')
    : withoutEnchant;
  return { id: t8Id, baseKey };
}

function matchesSlotIdentifier(identifier: string, slot: EquipSlotKey): boolean {
  const baseKey = identifier.replace(/@\d+$/i, '').replace(/^T[1-8]_/i, '');
  switch (slot) {
    case 'mainHand':
      return /^(MAIN_|2H_)/i.test(baseKey);
    case 'offHand':
      return /^OFF_/i.test(baseKey);
    case 'head':
      return /^HEAD_/i.test(baseKey);
    case 'armor':
      return /^ARMOR_/i.test(baseKey);
    case 'shoes':
      return /^SHOES_/i.test(baseKey);
    case 'cape':
      return /^CAPE/i.test(baseKey);
    case 'food':
      return /^MEAL_/i.test(baseKey);
    case 'potion':
      return /^POTION_/i.test(baseKey);
  }
}

function stripTierPrefix(name: string): string {
  return name.replace(TIER_NAME_PREFIX_RE, '').trim();
}

export async function searchAlbionItems(
  query: string,
  slot: EquipSlotKey
): Promise<CatalogItem[]> {
  const q = query.trim().toLowerCase();
  const isEquipment = EQUIPMENT_SLOTS.has(slot);

  // Instant curated matches (already single T8 entries for equipment)
  const curatedMatches = CURATED_ITEMS.filter((item) => {
    if (item.category !== slot) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      (item.keywords && item.keywords.toLowerCase().includes(q))
    );
  });

  if (q.length < 2) {
    return curatedMatches.slice(0, 24);
  }

  // Try OpenAlbion API v3 live fetch (non-blocking fallback)
  const apiCat = mapSlotToOpenAlbionCategory(slot);
  const cacheKey = `${apiCat}:${slot}`;
  let remoteItems = openAlbionCache.get(cacheKey);

  if (!remoteItems) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`https://api.openalbion.com/api/v3/${apiCat}`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        const data = Array.isArray(json?.data) ? json.data : [];

        if (isEquipment) {
          const deduped = new Map<string, CatalogItem>();
          for (const entry of data as { identifier?: string; name?: string }[]) {
            if (!entry?.identifier || !entry?.name) continue;
            if (!matchesSlotIdentifier(entry.identifier, slot)) continue;
            const { id, baseKey } = normalizeEquipmentId(entry.identifier);
            if (!deduped.has(baseKey)) {
              deduped.set(baseKey, {
                id,
                name: stripTierPrefix(entry.name),
                category: slot,
              });
            }
          }
          remoteItems = Array.from(deduped.values());
        } else {
          const mapped: CatalogItem[] = data
            .filter(
              (entry: { identifier?: string; name?: string }) =>
                entry?.identifier && entry?.name && matchesSlotIdentifier(entry.identifier, slot)
            )
            .map((entry: { identifier: string; name: string; tier?: string }) => ({
              id: entry.identifier,
              name: entry.name,
              tier: entry.tier ? `T${entry.tier}` : undefined,
              category: slot,
            }));
          remoteItems = mapped;
        }

        if (remoteItems) {
          openAlbionCache.set(cacheKey, remoteItems);
        }
      }
    } catch {
      // Gracefully fall back to curated catalog if OpenAlbion is unreachable or rate-limited
    }
  }

  if (!remoteItems || remoteItems.length === 0) {
    return curatedMatches.slice(0, 30);
  }

  const seenKeys = new Set<string>(
    curatedMatches.map((i) => (isEquipment ? normalizeEquipmentId(i.id).baseKey : i.id))
  );
  const remoteMatches = remoteItems.filter((item) => {
    const key = isEquipment ? normalizeEquipmentId(item.id).baseKey : item.id;
    if (seenKeys.has(key)) return false;
    const matches = item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    if (matches) seenKeys.add(key);
    return matches;
  });

  return [...curatedMatches, ...remoteMatches].slice(0, 36);
}
