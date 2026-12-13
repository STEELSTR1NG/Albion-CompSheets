import { SheetDoc, SlotDoc } from '../types/albion';
import { buildDiscordEmbedPayload } from './discordExport';

export interface DiscordWebhookConfig {
  webhookUrl: string;
  messageId?: string;
  autoSync: boolean;
  lastSyncedAt?: string;
}

const STORAGE_KEY = 'albion_compsheet_discord_webhooks_v1';

export const DISCORD_WEBHOOK_URL_RE =
  /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+$/;

function readAll(): Record<string, DiscordWebhookConfig> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getDiscordWebhookConfig(sheetId: string): DiscordWebhookConfig | null {
  const all = readAll();
  return all[sheetId] || null;
}

export function saveDiscordWebhookConfig(sheetId: string, config: DiscordWebhookConfig): void {
  try {
    const all = readAll();
    all[sheetId] = config;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function clearDiscordWebhookConfig(sheetId: string): void {
  try {
    const all = readAll();
    delete all[sheetId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export async function syncDiscordWebhook(params: {
  webhookUrl: string;
  messageId?: string;
  sheet: SheetDoc;
  slots: SlotDoc[];
  shareUrl: string;
}): Promise<{ messageId: string | null; updated: boolean }> {
  const cleanUrl = params.webhookUrl.trim();
  if (!DISCORD_WEBHOOK_URL_RE.test(cleanUrl)) {
    throw new Error('Please paste a valid Discord webhook URL (https://discord.com/api/webhooks/...).');
  }

  const payload = buildDiscordEmbedPayload(params.sheet, params.slots, params.shareUrl);

  const res = await fetch('/api/discord/webhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      webhookUrl: cleanUrl,
      messageId: params.messageId || null,
      payload,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    messageId?: string | null;
    updated?: boolean;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Discord sync failed (${res.status}).`);
  }

  return {
    messageId: data.messageId || params.messageId || null,
    updated: Boolean(data.updated),
  };
}
