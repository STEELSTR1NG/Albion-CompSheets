import { ROLE_META, ROLE_ORDER, SheetDoc, SlotDoc } from '../types/albion';

export function formatDiscordMarkdown(
  sheet: SheetDoc,
  slots: SlotDoc[],
  shareUrl: string
): string {
  const filledCount = slots.filter((s) => !!s.player).length;
  const openSlots = slots.filter((s) => !s.player);

  let timestampLine = 'TBD';
  if (sheet.massTimeUtc) {
    const ms = Date.parse(sheet.massTimeUtc);
    if (!Number.isNaN(ms)) {
      const unix = Math.floor(ms / 1000);
      const utcText = new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
      timestampLine = `<t:${unix}:F> (<t:${unix}:R>) • \`${utcText}\``;
    }
  }

  const lines: string[] = [
    `# ⚔️ ${sheet.title} — ${sheet.contentType}`,
    `**Mass Time:** ${timestampLine}`,
    `**Location:** ${sheet.location || 'TBD'}`,
    `**Min IP:** ${sheet.minIp || 'No minimum'}`,
    `**Regear:** ${sheet.regearPolicy || 'None'}`,
    `**Voice:** ${sheet.voiceChannel || 'TBD'}`,
    `**Roster:** \`${filledCount} / ${slots.length} Filled\`${sheet.isLocked ? ' • 🔒 Signups Locked' : ''}`,
    '',
  ];

  const roleEmoji: Record<string, string> = {
    tank: '🔵',
    healer: '🟢',
    support: '🟣',
    melee: '🔴',
    ranged: '🟠',
    scout: '⚪',
  };

  for (const role of ROLE_ORDER) {
    const roleSlots = slots.filter((s) => s.role === role);
    if (roleSlots.length === 0) continue;
    lines.push(`### ${roleEmoji[role] || '•'} ${ROLE_META[role].label}`);
    for (const slot of roleSlots) {
      const ipTag = slot.minIp ? ` (${slot.minIp})` : '';
      if (slot.player) {
        const discord = slot.player.discord ? ` (${slot.player.discord})` : '';
        lines.push(`- **${slot.partyLabel}** ${slot.buildName}${ipTag} — **${slot.player.ign}**${discord}`);
      } else {
        lines.push(`- **${slot.partyLabel}** ${slot.buildName}${ipTag} — *OPEN*`);
      }
    }
    lines.push('');
  }

  if (openSlots.length > 0) {
    lines.push(`**Open Slots (${openSlots.length}):** ${openSlots.map((s) => s.partyLabel).join(', ')}`);
  } else {
    lines.push('**Roster is full! Be on standby in voice.**');
  }

  lines.push('');
  lines.push(`👉 **Sign up here:** ${shareUrl}`);

  return lines.join('\n');
}

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordWebhookPayload {
  username: string;
  embeds: Array<{
    title: string;
    url: string;
    color: number;
    description: string;
    fields: DiscordEmbedField[];
    footer: { text: string };
    timestamp: string;
  }>;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export function buildDiscordEmbedPayload(
  sheet: SheetDoc,
  slots: SlotDoc[],
  shareUrl: string
): DiscordWebhookPayload {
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
    `👉 **[Open Comp & Sign Up Here](${shareUrl})**`,
  ];

  const roleEmoji: Record<string, string> = {
    tank: '🔵',
    healer: '🟢',
    support: '🟣',
    melee: '🔴',
    ranged: '🟠',
    scout: '⚪',
  };

  const fields: DiscordEmbedField[] = [];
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
      name: `${roleEmoji[role] || '•'} ${ROLE_META[role].label} (${roleFilled}/${roleSlots.length})`,
      value: truncate(lines.join('\n'), 1024),
      inline: false,
    });
  }

  const color = sheet.isLocked ? 0x64748b : isFull ? 0x10b981 : 0xf59e0b;

  return {
    username: 'Albion CompSheet',
    embeds: [
      {
        title: truncate(`⚔️ ${sheet.title} — ${sheet.contentType}`, 256),
        url: shareUrl,
        color,
        description: truncate(descriptionLines.join('\n'), 4096),
        fields: fields.slice(0, 25),
        footer: {
          text: `Albion CompSheet • ${isFull ? 'Roster Full' : `${slots.length - filledCount} open slot(s)`}`,
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

