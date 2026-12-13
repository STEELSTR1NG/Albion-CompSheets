import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { generateId, sha256Hex } from './crypto';
import { BUILT_IN_TEMPLATES } from './templates';
import {
  AlbionItem,
  BuildAlternatives,
  BuildItems,
  PlayerSignup,
  RoleKey,
  SheetDoc,
  SlotDoc,
  TemplateDoc,
  TemplateSlot,
} from '../types/albion';

function sanitizeItems(items: BuildItems | undefined): BuildItems {
  const clean: BuildItems = {};
  const keys = ['mainHand', 'offHand', 'head', 'armor', 'shoes', 'cape', 'food', 'potion'] as const;
  for (const key of keys) {
    const val = items?.[key];
    if (!val || !val.name?.trim()) {
      clean[key] = null;
    } else {
      const entry: {
        id: string;
        name: string;
        tier?: string;
        isCustom?: boolean;
        spells?: { q?: string; w?: string; active?: string; passive?: string };
      } = {
        id: (val.id || `CUSTOM:${val.name.trim()}`).slice(0, 120),
        name: val.name.trim().slice(0, 120),
      };
      if (val.tier) entry.tier = val.tier.slice(0, 20);
      if (val.isCustom) entry.isCustom = true;
      if (val.spells) {
        const sp: { q?: string; w?: string; active?: string; passive?: string } = {};
        if (val.spells.q?.trim()) sp.q = val.spells.q.trim().slice(0, 60);
        if (val.spells.w?.trim()) sp.w = val.spells.w.trim().slice(0, 60);
        if (val.spells.active?.trim()) sp.active = val.spells.active.trim().slice(0, 60);
        if (val.spells.passive?.trim()) sp.passive = val.spells.passive.trim().slice(0, 60);
        if (Object.keys(sp).length > 0) entry.spells = sp;
      }
      clean[key] = entry;
    }
  }
  return clean;
}

function sanitizeAlternatives(
  alts: BuildAlternatives | null | undefined
): BuildAlternatives | null {
  if (!alts) return null;
  const clean: BuildAlternatives = {};
  const keys = ['mainHand', 'offHand', 'head', 'armor', 'shoes', 'cape', 'food', 'potion'] as const;
  let hasAny = false;
  for (const key of keys) {
    const list = alts[key];
    if (!Array.isArray(list) || list.length === 0) continue;
    const cleanedList: AlbionItem[] = [];
    for (const val of list.slice(0, 6)) {
      if (!val || !val.name?.trim()) continue;
      const entry: AlbionItem = {
        id: (val.id || `CUSTOM:${val.name.trim()}`).slice(0, 120),
        name: val.name.trim().slice(0, 120),
      };
      if (val.tier) entry.tier = val.tier.slice(0, 20);
      if (val.isCustom) entry.isCustom = true;
      cleanedList.push(entry);
    }
    if (cleanedList.length > 0) {
      clean[key] = cleanedList;
      hasAny = true;
    }
  }
  return hasAny ? clean : null;
}

export async function createSheetFromTemplate(
  template?: TemplateDoc,
  overrides?: Partial<Pick<SheetDoc, 'title' | 'contentType' | 'massTimeUtc' | 'location' | 'minIp' | 'regearPolicy' | 'voiceChannel'>>
): Promise<{ sheetId: string; adminKey: string; sheet: SheetDoc }> {
  const sheetId = generateId(10);
  const adminKey = generateId(24);
  const adminKeyHash = await sha256Hex(adminKey);
  const now = new Date().toISOString();

  // Default mass time: next full UTC hour + 1 hour
  const defaultMass = new Date(Date.now() + 2 * 60 * 60 * 1000);
  defaultMass.setUTCMinutes(0, 0, 0);

  const sheet: SheetDoc = {
    id: sheetId,
    title: (overrides?.title || template?.name || 'New Mid-Scale Comp').slice(0, 120),
    contentType: (overrides?.contentType || template?.contentType || 'Roads Brawl').slice(0, 60),
    massTimeUtc: (overrides?.massTimeUtc ?? defaultMass.toISOString()).slice(0, 40),
    location: (overrides?.location ?? template?.location ?? 'Brecilien Portal').slice(0, 120),
    minIp: (overrides?.minIp ?? template?.minIp ?? '1350 IP / T8 Equiv').slice(0, 60),
    regearPolicy: (
      overrides?.regearPolicy ??
      template?.regearPolicy ??
      'T7 equiv regear (cape & consumables excluded).'
    ).slice(0, 240),
    voiceChannel: (overrides?.voiceChannel ?? 'Main Comms — Party 1').slice(0, 120),
    isLocked: false,
    adminKeyHash,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const { id: _ignoreId, ...sheetPayload } = sheet;
    await setDoc(doc(db, 'sheets', sheetId), sheetPayload);

    const batch = writeBatch(db);

    const starterSlots: TemplateSlot[] = template?.slots?.length
      ? template.slots
      : [
          {
            order: 0,
            partyLabel: 'P1-1',
            role: 'tank',
            buildName: 'Main Engage — Heavy Mace',
            notes: 'Call clumps & purge defensive buffs.',
            minIp: '',
            isTwoHanded: true,
            items: {
              mainHand: { id: 'T8_2H_MACE', name: 'Heavy Mace' },
              offHand: null,
              head: { id: 'T8_HEAD_PLATE_SET2', name: 'Knight Helmet' },
              armor: { id: 'T8_ARMOR_PLATE_SET2', name: 'Knight Armor' },
              shoes: { id: 'T8_SHOES_LEATHER_SET2', name: 'Hunter Shoes' },
              cape: { id: 'T8_CAPEITEM_FW_MARTLOCK', name: 'Martlock Cape' },
              food: { id: 'T7_MEAL_OMELETTE', name: 'Pork Omelette (T7)' },
              potion: { id: 'T7_POTION_STONESKIN', name: 'Resistance Potion (T7)' },
            },
          },
          {
            order: 1,
            partyLabel: 'P1-2',
            role: 'healer',
            buildName: 'Main Healer — Hallowfall',
            notes: 'Keep frontline alive and rotate E into clump.',
            minIp: '',
            isTwoHanded: false,
            items: {
              mainHand: { id: 'T8_MAIN_HOLYSTAFF_AVALON', name: 'Hallowfall' },
              offHand: { id: 'T8_OFF_HORN_KEEPER', name: 'Mistcaller' },
              head: { id: 'T8_HEAD_PLATE_UNDEAD', name: 'Graveguard Helmet' },
              armor: { id: 'T8_ARMOR_CLOTH_SET2', name: 'Cleric Robe' },
              shoes: { id: 'T8_SHOES_CLOTH_SET1', name: 'Scholar Sandals' },
              cape: { id: 'T8_CAPEITEM_FW_LYMHURST', name: 'Lymhurst Cape' },
              food: { id: 'T7_MEAL_OMELETTE', name: 'Pork Omelette (T7)' },
              potion: { id: 'T7_POTION_REVIVE', name: 'Gigantify Potion (T7)' },
            },
          },
        ];

    starterSlots.forEach((s, idx) => {
      const slotId = `s_${generateId(8)}`;
      batch.set(doc(db, 'sheets', sheetId, 'slots', slotId), {
        order: typeof s.order === 'number' ? s.order : idx,
        partyLabel: (s.partyLabel || `P1-${idx + 1}`).slice(0, 16),
        role: s.role,
        buildName: (s.buildName || 'Flex Build').slice(0, 100),
        notes: (s.notes || '').slice(0, 300),
        minIp: (s.minIp || '').slice(0, 40),
        isTwoHanded: Boolean(s.isTwoHanded),
        items: sanitizeItems(s.items),
        alternatives: sanitizeAlternatives(s.alternatives),
        player: null,
        updatedAt: now,
      });
    });

    await batch.commit();
    return { sheetId, adminKey, sheet };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sheets/${sheetId}`);
  }
}

export function subscribeSheet(
  sheetId: string,
  onData: (sheet: SheetDoc | null) => void,
  onError: (err: Error) => void
): () => void {
  const path = `sheets/${sheetId}`;
  return onSnapshot(
    doc(db, 'sheets', sheetId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ id: snap.id, ...(snap.data() as Omit<SheetDoc, 'id'>) });
    },
    (error) => {
      console.error('Sheet snapshot error:', error);
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  );
}

export function subscribeSlots(
  sheetId: string,
  onData: (slots: SlotDoc[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(collection(db, 'sheets', sheetId, 'slots'), orderBy('order', 'asc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: SlotDoc[] = snap.docs.map((d) => {
        const data = d.data() as Omit<SlotDoc, 'id'>;
        return {
          id: d.id,
          ...data,
          player: data.player ?? null,
        };
      });
      onData(list);
    },
    (error) => {
      console.error('Slots snapshot error:', error);
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  );
}

export async function updateSheetFields(
  sheetId: string,
  updates: Partial<
    Pick<
      SheetDoc,
      'title' | 'contentType' | 'massTimeUtc' | 'location' | 'minIp' | 'regearPolicy' | 'voiceChannel' | 'isLocked'
    >
  >
): Promise<void> {
  const path = `sheets/${sheetId}`;
  try {
    const clean: Record<string, string | boolean> = {
      updatedAt: new Date().toISOString(),
    };
    if (updates.title !== undefined) clean.title = (updates.title.trim() || 'Untitled Comp').slice(0, 120);
    if (updates.contentType !== undefined) clean.contentType = (updates.contentType.trim() || 'Roads Brawl').slice(0, 60);
    if (updates.massTimeUtc !== undefined) clean.massTimeUtc = updates.massTimeUtc.slice(0, 40);
    if (updates.location !== undefined) clean.location = updates.location.trim().slice(0, 120);
    if (updates.minIp !== undefined) clean.minIp = updates.minIp.trim().slice(0, 60);
    if (updates.regearPolicy !== undefined) clean.regearPolicy = updates.regearPolicy.trim().slice(0, 240);
    if (updates.voiceChannel !== undefined) clean.voiceChannel = updates.voiceChannel.trim().slice(0, 120);
    if (updates.isLocked !== undefined) clean.isLocked = Boolean(updates.isLocked);

    await updateDoc(doc(db, 'sheets', sheetId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addSlot(
  sheetId: string,
  slotData: {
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
): Promise<string> {
  const slotId = `s_${generateId(8)}`;
  const path = `sheets/${sheetId}/slots/${slotId}`;
  try {
    await setDoc(doc(db, 'sheets', sheetId, 'slots', slotId), {
      order: slotData.order,
      partyLabel: (slotData.partyLabel.trim() || 'P1-1').slice(0, 16),
      role: slotData.role,
      buildName: (slotData.buildName.trim() || 'New Build').slice(0, 100),
      notes: (slotData.notes || '').trim().slice(0, 300),
      minIp: (slotData.minIp || '').trim().slice(0, 40),
      isTwoHanded: Boolean(slotData.isTwoHanded),
      items: sanitizeItems(slotData.items),
      alternatives: sanitizeAlternatives(slotData.alternatives),
      player: null,
      updatedAt: new Date().toISOString(),
    });
    return slotId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSlotBuild(
  sheetId: string,
  slotId: string,
  updates: {
    partyLabel?: string;
    role?: RoleKey;
    buildName?: string;
    notes?: string;
    minIp?: string;
    isTwoHanded?: boolean;
    items?: BuildItems;
    alternatives?: BuildAlternatives | null;
    player?: PlayerSignup | null;
  }
): Promise<void> {
  const path = `sheets/${sheetId}/slots/${slotId}`;
  try {
    const clean: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (updates.partyLabel !== undefined) clean.partyLabel = (updates.partyLabel.trim() || 'P1-1').slice(0, 16);
    if (updates.role !== undefined) clean.role = updates.role;
    if (updates.buildName !== undefined) clean.buildName = (updates.buildName.trim() || 'Build').slice(0, 100);
    if (updates.notes !== undefined) clean.notes = updates.notes.trim().slice(0, 300);
    if (updates.minIp !== undefined) clean.minIp = updates.minIp.trim().slice(0, 40);
    if (updates.isTwoHanded !== undefined) clean.isTwoHanded = Boolean(updates.isTwoHanded);
    if (updates.items !== undefined) clean.items = sanitizeItems(updates.items);
    if (updates.alternatives !== undefined) clean.alternatives = sanitizeAlternatives(updates.alternatives);
    if (updates.player !== undefined) clean.player = updates.player;

    await updateDoc(doc(db, 'sheets', sheetId, 'slots', slotId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSlot(sheetId: string, slotId: string): Promise<void> {
  const path = `sheets/${sheetId}/slots/${slotId}`;
  try {
    await deleteDoc(doc(db, 'sheets', sheetId, 'slots', slotId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reorderSlots(sheetId: string, orderedSlots: SlotDoc[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    orderedSlots.forEach((slot, idx) => {
      batch.update(doc(db, 'sheets', sheetId, 'slots', slot.id), {
        order: idx,
        updatedAt: now,
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `sheets/${sheetId}/slots`);
  }
}

/**
 * Atomic transaction: prevents two players from claiming the same slot simultaneously.
 */
export async function claimSlotAtomic(
  sheetId: string,
  slotId: string,
  payload: {
    ign: string;
    discord?: string;
    note?: string;
    pin?: string;
    claimToken: string;
  }
): Promise<void> {
  const sheetRef = doc(db, 'sheets', sheetId);
  const slotRef = doc(db, 'sheets', sheetId, 'slots', slotId);

  const claimTokenHash = await sha256Hex(payload.claimToken);
  const pinHash = payload.pin?.trim() ? await sha256Hex(payload.pin.trim()) : null;

  await runTransaction(db, async (tx) => {
    const sheetSnap = await tx.get(sheetRef);
    if (!sheetSnap.exists()) {
      throw new Error('This composition sheet no longer exists.');
    }
    const sheetData = sheetSnap.data() as SheetDoc;
    if (sheetData.isLocked) {
      throw new Error('Signups are currently locked by the shotcaller.');
    }

    const slotSnap = await tx.get(slotRef);
    if (!slotSnap.exists()) {
      throw new Error('This slot was removed by the shotcaller.');
    }
    const slotData = slotSnap.data() as SlotDoc;
    if (slotData.player && slotData.player.ign) {
      throw new Error(`This slot was just claimed by ${slotData.player.ign}. Pick another open slot.`);
    }

    const player: PlayerSignup = {
      ign: payload.ign.trim().slice(0, 40),
      discord: payload.discord?.trim() ? payload.discord.trim().slice(0, 50) : null,
      note: payload.note?.trim() ? payload.note.trim().slice(0, 160) : null,
      pinHash,
      claimTokenHash,
      signedUpAt: new Date().toISOString(),
    };

    tx.update(slotRef, {
      player,
      updatedAt: new Date().toISOString(),
    });
  });
}

/**
 * Atomic withdraw verifying either creator admin override, local claimToken, or 4-digit edit PIN.
 */
export async function withdrawSlotAtomic(
  sheetId: string,
  slotId: string,
  auth: {
    isAdmin?: boolean;
    claimToken?: string | null;
    pin?: string | null;
  }
): Promise<void> {
  const slotRef = doc(db, 'sheets', sheetId, 'slots', slotId);
  const claimTokenHash = auth.claimToken ? await sha256Hex(auth.claimToken) : null;
  const pinHash = auth.pin?.trim() ? await sha256Hex(auth.pin.trim()) : null;

  await runTransaction(db, async (tx) => {
    const slotSnap = await tx.get(slotRef);
    if (!slotSnap.exists()) return;
    const slotData = slotSnap.data() as SlotDoc;
    if (!slotData.player) return;

    if (!auth.isAdmin) {
      const tokenMatch =
        claimTokenHash && slotData.player.claimTokenHash && claimTokenHash === slotData.player.claimTokenHash;
      const pinMatch =
        pinHash && slotData.player.pinHash && pinHash === slotData.player.pinHash;

      if (!tokenMatch && !pinMatch) {
        throw new Error('Incorrect PIN or browser session. Ask the shotcaller to remove you.');
      }
    }

    tx.update(slotRef, {
      player: null,
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function adminAssignPlayer(
  sheetId: string,
  slotId: string,
  ign: string,
  discord?: string,
  note?: string
): Promise<void> {
  const player: PlayerSignup = {
    ign: ign.trim().slice(0, 40),
    discord: discord?.trim() ? discord.trim().slice(0, 50) : null,
    note: note?.trim() ? note.trim().slice(0, 160) : null,
    pinHash: null,
    claimTokenHash: null,
    signedUpAt: new Date().toISOString(),
  };
  await updateSlotBuild(sheetId, slotId, { player });
}

export async function loadAllTemplates(): Promise<TemplateDoc[]> {
  try {
    const q = query(collection(db, 'templates'), limit(30));
    const snap = await getDocs(q);
    const custom: TemplateDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TemplateDoc, 'id'>),
    }));
    return [...BUILT_IN_TEMPLATES, ...custom];
  } catch (error) {
    console.warn('Could not load custom templates, using built-in templates.', error);
    return [...BUILT_IN_TEMPLATES];
  }
}

export async function saveAsTemplate(
  sheet: SheetDoc,
  slots: SlotDoc[],
  name: string,
  description: string
): Promise<TemplateDoc> {
  const templateId = `tpl_${generateId(10)}`;
  const now = new Date().toISOString();

  const templateSlots: TemplateSlot[] = slots.slice(0, 30).map((s, idx) => ({
    order: idx,
    partyLabel: s.partyLabel.slice(0, 16),
    role: s.role,
    buildName: s.buildName.slice(0, 100),
    notes: s.notes.slice(0, 300),
    minIp: s.minIp.slice(0, 40),
    isTwoHanded: Boolean(s.isTwoHanded),
    items: sanitizeItems(s.items),
    alternatives: sanitizeAlternatives(s.alternatives),
  }));

  const payload: Omit<TemplateDoc, 'id'> = {
    name: name.trim().slice(0, 100),
    contentType: sheet.contentType.slice(0, 60),
    description: description.trim().slice(0, 240),
    minIp: sheet.minIp.slice(0, 60),
    regearPolicy: sheet.regearPolicy.slice(0, 240),
    location: sheet.location.slice(0, 120),
    isBuiltIn: false,
    slots: templateSlots,
    createdAt: now,
  };

  try {
    await setDoc(doc(db, 'templates', templateId), payload);
    return { id: templateId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `templates/${templateId}`);
  }
}

export async function deleteCustomTemplate(templateId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'templates', templateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `templates/${templateId}`);
  }
}

export async function applyTemplateToSheet(
  sheetId: string,
  existingSlots: SlotDoc[],
  template: TemplateDoc
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = new Date().toISOString();

    for (const s of existingSlots) {
      batch.delete(doc(db, 'sheets', sheetId, 'slots', s.id));
    }

    template.slots.slice(0, 30).forEach((s, idx) => {
      const slotId = `s_${generateId(8)}`;
      batch.set(doc(db, 'sheets', sheetId, 'slots', slotId), {
        order: idx,
        partyLabel: (s.partyLabel || `P1-${idx + 1}`).slice(0, 16),
        role: s.role,
        buildName: (s.buildName || 'Build').slice(0, 100),
        notes: (s.notes || '').slice(0, 300),
        minIp: (s.minIp || '').slice(0, 40),
        isTwoHanded: Boolean(s.isTwoHanded),
        items: sanitizeItems(s.items),
        alternatives: sanitizeAlternatives(s.alternatives),
        player: null,
        updatedAt: now,
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sheets/${sheetId}/slots`);
  }
}
