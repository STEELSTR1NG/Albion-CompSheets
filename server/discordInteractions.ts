import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  collection,
  getDocs,
  runTransaction,
} from 'firebase/firestore';
import { Request, Response } from 'express';
import { ROLE_META, ROLE_ORDER, EQUIP_SLOTS, SheetDoc, SlotDoc } from '../src/types/albion.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.resolve(__dirname, '../firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const fbApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);

// Discord Interaction Types
const INTERACTION_PING = 1;
const INTERACTION_APPLICATION_COMMAND = 2;
const INTERACTION_MESSAGE_COMPONENT = 3;
const INTERACTION_MODAL_SUBMIT = 5;

// Discord Interaction Callback Types
const RESPONSE_PONG = 1;
const RESPONSE_CHANNEL_MESSAGE = 4;
const RESPONSE_UPDATE_MESSAGE = 7;
const RESPONSE_MODAL = 9;

// Discord Message Flags
const EPHEMERAL = 1 << 6;

// Discord Component Types
const COMPONENT_ACTION_ROW = 1;
const COMPONENT_BUTTON = 2;
const COMPONENT_STRING_SELECT = 3;
const COMPONENT_TEXT_INPUT = 4;

// Button Styles
const BTN_PRIMARY = 1;
const BTN_SECONDARY = 2;
const BTN_SUCCESS = 3;
const BTN_DANGER = 4;

const ROLE_EMOJI: Record<string, string> = {
  tank: '🔵',
  healer: '🟢',
  support: '🟣',
  melee: '🔴',
  ranged: '🟠',
  scout: '⚪',
};

function truncate(str: string, max: number): string {
  return str.length <= max ? str : `${str.slice(0, max - 1)}…`;
}

function getDiscordUserLabel(interaction: Record<string, any>): string {
  const user = interaction?.member?.user || interaction?.user;
  if (!user) return '';
  return String(user.username || user.global_name || '').slice(0, 50);
}

export function verifyDiscordSignature(
  rawBody: Buffer,
  signatureHex: string | undefined,
  timestamp: string | undefined,
  publicKeyHex: string | undefined
): boolean {
  if (!signatureHex || !timestamp || !publicKeyHex) return false;
  try {
    // Wrap raw 32-byte Ed25519 public key into DER SubjectPublicKeyInfo format
    const derPrefix = Buffer.from('302a300506032b6570032100', 'hex');
    const pubKeyDer = Buffer.concat([derPrefix, Buffer.from(publicKeyHex, 'hex')]);
    const keyObject = crypto.createPublicKey({ key: pubKeyDer, format: 'der', type: 'spki' });
    const message = Buffer.concat([Buffer.from(timestamp, 'utf-8'), rawBody]);
    const signature = Buffer.from(signatureHex, 'hex');
    return crypto.verify(null, message, keyObject, signature);
  } catch {
    return false;
  }
}

async function fetchSheetAndSlots(sheetId: string): Promise<{ sheet: SheetDoc; slots: SlotDoc[] } | null> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(sheetId)) return null;
  const sheetSnap = await getDoc(doc(db, 'sheets', sheetId));
  if (!sheetSnap.exists()) return null;
  const sheet = { id: sheetSnap.id, ...(sheetSnap.data() as Omit<SheetDoc, 'id'>) };

  const slotsSnap = await getDocs(collection(db, 'sheets', sheetId, 'slots'));
  const slots: SlotDoc[] = slotsSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<SlotDoc, 'id'>) }))
    .sort((a, b) => a.order - b.order);

  return { sheet, slots };
}

function buildInteractiveCompMessage(sheet: SheetDoc, slots: SlotDoc[]) {
  const filledCount = slots.filter((s) => !!s.player).length;
  const isFull = slots.length > 0 && filledCount === slots.length;

  let timestampLine = 'No specific time';
  if (sheet.massTimeUtc) {
    const ms = Date.parse(sheet.massTimeUtc);
    if (!Number.isNaN(ms)) {
      const unix = Math.floor(ms / 1000);
      const utcText = new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
      timestampLine = `<t:${unix}:F> (<t:${unix}:R>) • \`${utcText}\``;
    }
  }

  const descriptionLines = [
    `**Mass Time:** ${timestampLine}`,
    `**Location:** ${sheet.location || 'TBD'} • **Voice:** ${sheet.voiceChannel || 'TBD'}`,
    `**Min IP:** ${sheet.minIp || 'Open IP'}`,
    `**Regear:** ${sheet.regearPolicy || 'None specified'}`,
    `**Roster:** \`${filledCount} / ${slots.length} Filled\`${sheet.isLocked ? ' • 🔒 Locked' : ''}`,
    '',
    'Use the buttons below to **sign up**, **inspect builds**, or **withdraw** directly in Discord.',
  ];

  const fields = [];
  for (const role of ROLE_ORDER) {
    const roleSlots = slots.filter((s) => s.role === role);
    if (roleSlots.length === 0) continue;

    const lines = roleSlots.map((slot) => {
      const ipTag = slot.minIp ? ` \`${slot.minIp}\`` : '';
      if (slot.player) {
        const discord = slot.player.discord ? ` (@${slot.player.discord})` : '';
        return `**${slot.partyLabel}** ${slot.buildName}${ipTag} — **${slot.player.ign}**${discord}`;
      }
      return `**${slot.partyLabel}** ${slot.buildName}${ipTag} — *OPEN*`;
    });

    const roleFilled = roleSlots.filter((s) => !!s.player).length;
    fields.push({
      name: `${ROLE_EMOJI[role] || '•'} ${ROLE_META[role].label} (${roleFilled}/${roleSlots.length})`,
      value: truncate(lines.join('\n'), 1024),
      inline: false,
    });
  }

  const color = sheet.isLocked ? 0x64748b : isFull ? 0x10b981 : 0xf59e0b;

  const components = [
    {
      type: COMPONENT_ACTION_ROW,
      components: [
        {
          type: COMPONENT_BUTTON,
          style: BTN_SUCCESS,
          label: 'Sign Up',
          custom_id: `comp:signup_btn:${sheet.id}`,
          disabled: sheet.isLocked || isFull,
        },
        {
          type: COMPONENT_BUTTON,
          style: BTN_PRIMARY,
          label: 'Inspect Build',
          custom_id: `comp:inspect_btn:${sheet.id}`,
        },
        {
          type: COMPONENT_BUTTON,
          style: BTN_DANGER,
          label: 'Withdraw',
          custom_id: `comp:withdraw_btn:${sheet.id}`,
        },
        {
          type: COMPONENT_BUTTON,
          style: BTN_SECONDARY,
          label: 'Refresh',
          custom_id: `comp:refresh_btn:${sheet.id}`,
        },
      ],
    },
  ];

  return {
    embeds: [
      {
        title: truncate(`⚔️ ${sheet.title} — ${sheet.contentType}`, 256),
        color,
        description: truncate(descriptionLines.join('\n'), 4096),
        fields: fields.slice(0, 25),
        footer: {
          text: `Sheet ID: ${sheet.id} • ${isFull ? 'Roster Full' : `${slots.length - filledCount} open`}`,
        },
        timestamp: new Date().toISOString(),
      },
    ],
    components,
  };
}

function formatBuildInspectEmbed(sheet: SheetDoc, slot: SlotDoc) {
  const fields = EQUIP_SLOTS.map(({ key, label }) => {
    const disabled = key === 'offHand' && slot.isTwoHanded;
    const item = disabled ? null : slot.items?.[key];
    let val = disabled ? '2H Weapon (None)' : item ? item.name : 'Flexible / Open';
    if (!disabled && item?.spells) {
      const spellParts = [
        item.spells.q,
        item.spells.w,
        item.spells.active,
        item.spells.passive,
      ].filter(Boolean);
      if (spellParts.length > 0) {
        val += `\n*Spells:* ${spellParts.join(' · ')}`;
      }
    }
    return { name: label, value: truncate(val, 256), inline: true };
  });

  if (slot.notes) {
    fields.push({ name: 'Required Abilities / Notes', value: truncate(slot.notes, 1024), inline: false });
  }

  fields.push({
    name: 'Assigned Player',
    value: slot.player
      ? `**${slot.player.ign}**${slot.player.discord ? ` (@${slot.player.discord})` : ''}`
      : '*OPEN — click Sign Up on the roster!*',
    inline: false,
  });

  return {
    title: truncate(`${slot.partyLabel} · ${slot.buildName}`, 256),
    description: `${ROLE_META[slot.role].label} • Min IP: **${slot.minIp || sheet.minIp || 'Open IP'}**`,
    color: parseInt(ROLE_META[slot.role].color.replace('#', ''), 16) || 0xf59e0b,
    fields,
  };
}

export async function handleDiscordInteraction(req: Request, res: Response): Promise<void> {
  const publicKey = process.env.DISCORD_PUBLIC_KEY;
  if (!publicKey) {
    res.status(503).json({
      error: 'DISCORD_PUBLIC_KEY is not configured on the server.',
    });
    return;
  }

  const rawBody = req.body as Buffer;
  const sig = req.header('X-Signature-Ed25519');
  const ts = req.header('X-Signature-Timestamp');

  if (!Buffer.isBuffer(rawBody) || !verifyDiscordSignature(rawBody, sig, ts, publicKey)) {
    res.status(401).send('Invalid request signature');
    return;
  }

  let interaction: Record<string, any>;
  try {
    interaction = JSON.parse(rawBody.toString('utf-8'));
  } catch {
    res.status(400).send('Invalid JSON');
    return;
  }

  // 1. PING handshake required by Discord Developer Portal
  if (interaction.type === INTERACTION_PING) {
    res.json({ type: RESPONSE_PONG });
    return;
  }

  try {
    // 2. Slash Command: /comp sheet:<sheetId>
    if (interaction.type === INTERACTION_APPLICATION_COMMAND) {
      const cmdName = interaction.data?.name;
      if (cmdName !== 'comp') {
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: { content: 'Unknown command.', flags: EPHEMERAL },
        });
        return;
      }

      const sheetOpt = interaction.data?.options?.find((o: any) => o.name === 'sheet');
      const sheetId = String(sheetOpt?.value || '').trim();
      if (!sheetId) {
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: 'Provide a Sheet ID, e.g. `/comp sheet:YOUR_SHEET_ID`.',
            flags: EPHEMERAL,
          },
        });
        return;
      }

      const found = await fetchSheetAndSlots(sheetId);
      if (!found) {
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: { content: `Composition sheet \`${sheetId}\` was not found.`, flags: EPHEMERAL },
        });
        return;
      }

      res.json({
        type: RESPONSE_CHANNEL_MESSAGE,
        data: buildInteractiveCompMessage(found.sheet, found.slots),
      });
      return;
    }

    // 3. Button / Select Menu interactions
    if (interaction.type === INTERACTION_MESSAGE_COMPONENT) {
      const customId = String(interaction.data?.custom_id || '');
      const parts = customId.split(':');
      const action = parts[1];
      const sheetId = parts[2];

      if (!sheetId) {
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: { content: 'Invalid button reference.', flags: EPHEMERAL },
        });
        return;
      }

      const found = await fetchSheetAndSlots(sheetId);
      if (!found) {
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: { content: 'This composition sheet no longer exists.', flags: EPHEMERAL },
        });
        return;
      }

      // Refresh main roster embed in place
      if (action === 'refresh_btn') {
        res.json({
          type: RESPONSE_UPDATE_MESSAGE,
          data: buildInteractiveCompMessage(found.sheet, found.slots),
        });
        return;
      }

      // Sign Up button -> show ephemeral select menu of open slots
      if (action === 'signup_btn') {
        if (found.sheet.isLocked) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: { content: '🔒 Signups are currently locked by the shotcaller.', flags: EPHEMERAL },
          });
          return;
        }
        const openSlots = found.slots.filter((s) => !s.player).slice(0, 25);
        if (openSlots.length === 0) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: { content: 'All slots are currently filled!', flags: EPHEMERAL },
          });
          return;
        }
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: 'Pick an open slot to claim:',
            flags: EPHEMERAL,
            components: [
              {
                type: COMPONENT_ACTION_ROW,
                components: [
                  {
                    type: COMPONENT_STRING_SELECT,
                    custom_id: `comp:signup_pick:${sheetId}`,
                    placeholder: 'Select a slot...',
                    options: openSlots.map((s) => ({
                      label: truncate(`${s.partyLabel} — ${s.buildName}`, 100),
                      description: truncate(
                        `${ROLE_META[s.role].label}${s.minIp ? ` · ${s.minIp}` : ''}`,
                        100
                      ),
                      value: s.id,
                    })),
                  },
                ],
              },
            ],
          },
        });
        return;
      }

      // Slot picked for signup -> open Discord Modal asking for IGN & optional note
      if (action === 'signup_pick') {
        const slotId = String(interaction.data?.values?.[0] || '');
        const slot = found.slots.find((s) => s.id === slotId);
        if (!slot) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: { content: 'Slot not found.', flags: EPHEMERAL },
          });
          return;
        }
        res.json({
          type: RESPONSE_MODAL,
          data: {
            title: truncate(`Sign Up: ${slot.partyLabel} ${slot.buildName}`, 45),
            custom_id: `comp:signup_modal:${sheetId}:${slot.id}`,
            components: [
              {
                type: COMPONENT_ACTION_ROW,
                components: [
                  {
                    type: COMPONENT_TEXT_INPUT,
                    custom_id: 'ign',
                    label: 'In-Game Name (IGN)',
                    style: 1,
                    required: true,
                    max_length: 40,
                    placeholder: 'Your Albion character name',
                  },
                ],
              },
              {
                type: COMPONENT_ACTION_ROW,
                components: [
                  {
                    type: COMPONENT_TEXT_INPUT,
                    custom_id: 'note',
                    label: 'Optional Note (IP / swaps)',
                    style: 1,
                    required: false,
                    max_length: 120,
                    placeholder: 'e.g. 1420 IP, have Knight Armor swap',
                  },
                ],
              },
            ],
          },
        });
        return;
      }

      // Inspect button -> select menu of all slots
      if (action === 'inspect_btn') {
        const opts = found.slots.slice(0, 25);
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: 'Select a slot to inspect its full 8-slot build, spells, and notes:',
            flags: EPHEMERAL,
            components: [
              {
                type: COMPONENT_ACTION_ROW,
                components: [
                  {
                    type: COMPONENT_STRING_SELECT,
                    custom_id: `comp:inspect_pick:${sheetId}`,
                    placeholder: 'Choose a build to inspect...',
                    options: opts.map((s) => ({
                      label: truncate(`${s.partyLabel} — ${s.buildName}`, 100),
                      description: truncate(
                        s.player ? `Claimed by ${s.player.ign}` : 'OPEN',
                        100
                      ),
                      value: s.id,
                    })),
                  },
                ],
              },
            ],
          },
        });
        return;
      }

      // Inspect picked -> ephemeral detailed build embed
      if (action === 'inspect_pick') {
        const slotId = String(interaction.data?.values?.[0] || '');
        const slot = found.slots.find((s) => s.id === slotId);
        if (!slot) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: { content: 'Slot not found.', flags: EPHEMERAL },
          });
          return;
        }
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            embeds: [formatBuildInspectEmbed(found.sheet, slot)],
            flags: EPHEMERAL,
          },
        });
        return;
      }

      // Withdraw button -> list slots claimed by this Discord user
      if (action === 'withdraw_btn') {
        const discordHandle = getDiscordUserLabel(interaction).toLowerCase();
        const mySlots = found.slots.filter(
          (s) => s.player?.discord && s.player.discord.toLowerCase() === discordHandle
        );
        if (mySlots.length === 0) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: {
              content: 'No slots found under your Discord username on this roster.',
              flags: EPHEMERAL,
            },
          });
          return;
        }
        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: 'Select a slot to withdraw from:',
            flags: EPHEMERAL,
            components: [
              {
                type: COMPONENT_ACTION_ROW,
                components: [
                  {
                    type: COMPONENT_STRING_SELECT,
                    custom_id: `comp:withdraw_pick:${sheetId}`,
                    placeholder: 'Select your slot...',
                    options: mySlots.slice(0, 25).map((s) => ({
                      label: truncate(`${s.partyLabel} — ${s.buildName}`, 100),
                      description: `Signed up as ${s.player?.ign || ''}`,
                      value: s.id,
                    })),
                  },
                ],
              },
            ],
          },
        });
        return;
      }

      // Withdraw picked -> atomically clear player in Firestore
      if (action === 'withdraw_pick') {
        const slotId = String(interaction.data?.values?.[0] || '');
        const discordHandle = getDiscordUserLabel(interaction).toLowerCase();
        const slotRef = doc(db, 'sheets', sheetId, 'slots', slotId);

        const label = await runTransaction(db, async (tx) => {
          const snap = await tx.get(slotRef);
          if (!snap.exists()) throw new Error('Slot not found.');
          const data = snap.data() as Omit<SlotDoc, 'id'>;
          if (!data.player || data.player.discord?.toLowerCase() !== discordHandle) {
            throw new Error('You can only withdraw from a slot claimed by your Discord account.');
          }
          tx.update(slotRef, { player: null, updatedAt: new Date().toISOString() });
          return `${data.partyLabel} (${data.buildName})`;
        });

        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: `Withdrew from **${label}**. Click **Refresh** on the roster message to update it.`,
            flags: EPHEMERAL,
          },
        });
        return;
      }
    }

    // 4. Modal Submit: atomic signup in Firestore
    if (interaction.type === INTERACTION_MODAL_SUBMIT) {
      const customId = String(interaction.data?.custom_id || '');
      const parts = customId.split(':');
      if (parts[1] === 'signup_modal' && parts[2] && parts[3]) {
        const sheetId = parts[2];
        const slotId = parts[3];
        const rows = interaction.data?.components || [];
        let ign = '';
        let note = '';
        for (const row of rows) {
          for (const comp of row.components || []) {
            if (comp.custom_id === 'ign') ign = String(comp.value || '').trim().slice(0, 40);
            if (comp.custom_id === 'note') note = String(comp.value || '').trim().slice(0, 160);
          }
        }
        if (!ign) {
          res.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: { content: 'In-Game Name is required.', flags: EPHEMERAL },
          });
          return;
        }

        const discordHandle = getDiscordUserLabel(interaction);
        const slotRef = doc(db, 'sheets', sheetId, 'slots', slotId);

        const label = await runTransaction(db, async (tx) => {
          const snap = await tx.get(slotRef);
          if (!snap.exists()) throw new Error('Slot not found.');
          const data = snap.data() as Omit<SlotDoc, 'id'>;
          if (data.player) throw new Error(`Already claimed by ${data.player.ign}.`);
          const now = new Date().toISOString();
          tx.update(slotRef, {
            player: {
              ign,
              ...(discordHandle ? { discord: discordHandle } : {}),
              ...(note ? { note } : {}),
              signedUpAt: now,
            },
            updatedAt: now,
          });
          return `${data.partyLabel} (${data.buildName})`;
        });

        res.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            content: `✅ Signed up for **${label}** as **${ign}**! Click **Refresh** on the roster message to see it live.`,
            flags: EPHEMERAL,
          },
        });
        return;
      }
    }

    res.json({
      type: RESPONSE_CHANNEL_MESSAGE,
      data: { content: 'Unsupported interaction.', flags: EPHEMERAL },
    });
  } catch (err) {
    res.json({
      type: RESPONSE_CHANNEL_MESSAGE,
      data: {
        content: err instanceof Error ? `⚠️ ${err.message}` : '⚠️ Something went wrong.',
        flags: EPHEMERAL,
      },
    });
  }
}
