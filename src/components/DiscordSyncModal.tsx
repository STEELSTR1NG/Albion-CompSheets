import { useEffect, useState } from 'react';
import { X, Send, RefreshCw, Unlink, Check, Copy, MessageSquare } from 'lucide-react';
import { SheetDoc, SlotDoc } from '../types/albion';
import {
  clearDiscordWebhookConfig,
  DISCORD_WEBHOOK_URL_RE,
  DiscordWebhookConfig,
  saveDiscordWebhookConfig,
  syncDiscordWebhook,
} from '../lib/discordWebhook';
import { formatDiscordMarkdown } from '../lib/discordExport';

interface DiscordSyncModalProps {
  open: boolean;
  sheet: SheetDoc;
  slots: SlotDoc[];
  shareUrl: string;
  config: DiscordWebhookConfig | null;
  onConfigChange: (next: DiscordWebhookConfig | null) => void;
  onClose: () => void;
  onNotify: (text: string, kind?: 'ok' | 'err') => void;
}

export function DiscordSyncModal({
  open,
  sheet,
  slots,
  shareUrl,
  config,
  onConfigChange,
  onClose,
  onNotify,
}: DiscordSyncModalProps) {
  const [webhookUrl, setWebhookUrl] = useState(config?.webhookUrl || '');
  const [autoSync, setAutoSync] = useState(config?.autoSync ?? true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [copiedMd, setCopiedMd] = useState(false);

  useEffect(() => {
    if (!open) return;
    setWebhookUrl(config?.webhookUrl || '');
    setAutoSync(config?.autoSync ?? true);
    setError('');
  }, [open, config]);

  if (!open) return null;

  const trimmedUrl = webhookUrl.trim();
  const isUrlValid = DISCORD_WEBHOOK_URL_RE.test(trimmedUrl);
  const isLinked = Boolean(config?.webhookUrl && config.messageId);

  const handleSyncNow = async (forceNewPost = false) => {
    if (!isUrlValid) {
      setError('Paste a valid Discord webhook URL starting with https://discord.com/api/webhooks/.');
      return;
    }

    setSyncing(true);
    setError('');
    try {
      const sameUrl = config?.webhookUrl === trimmedUrl;
      const result = await syncDiscordWebhook({
        webhookUrl: trimmedUrl,
        messageId: forceNewPost || !sameUrl ? undefined : config?.messageId,
        sheet,
        slots,
        shareUrl,
      });

      const nextConfig: DiscordWebhookConfig = {
        webhookUrl: trimmedUrl,
        messageId: result.messageId || undefined,
        autoSync,
        lastSyncedAt: new Date().toISOString(),
      };
      saveDiscordWebhookConfig(sheet.id, nextConfig);
      onConfigChange(nextConfig);
      onNotify(
        result.updated
          ? 'Discord embed updated with latest roster!'
          : 'Posted live roster embed to Discord!'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync with Discord.');
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleAutoSync = (checked: boolean) => {
    setAutoSync(checked);
    if (config && config.webhookUrl === trimmedUrl) {
      const next: DiscordWebhookConfig = { ...config, autoSync: checked };
      saveDiscordWebhookConfig(sheet.id, next);
      onConfigChange(next);
    }
  };

  const handleUnlink = () => {
    clearDiscordWebhookConfig(sheet.id);
    onConfigChange(null);
    setWebhookUrl('');
    setError('');
    onNotify('Discord webhook unlinked from this browser.');
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(formatDiscordMarkdown(sheet, slots, shareUrl));
      setCopiedMd(true);
      onNotify('Discord markdown copied!');
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      onNotify('Could not copy to clipboard.', 'err');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl bg-[#181b22] border border-[#2c3342] border-b-0 sm:border-b shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#252b38] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400 shrink-0" />
              Live Discord Webhook Embed
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Post a rich roster embed to a Discord channel and keep it updated in place.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-500/12 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Setup steps */}
          <div className="p-3 rounded-lg bg-[#12151c] border border-[#232836] text-xs text-slate-300 space-y-1.5">
            <div className="font-medium text-slate-100">How to get your Webhook URL:</div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400">
              <li>Open your Discord channel → <span className="text-slate-200">Edit Channel</span></li>
              <li>Go to <span className="text-slate-200">Integrations</span> → <span className="text-slate-200">Webhooks</span> → <span className="text-slate-200">New Webhook</span></li>
              <li>Click <span className="text-slate-200">Copy Webhook URL</span> and paste it below</li>
            </ol>
          </div>

          {/* Webhook URL input */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Discord Channel Webhook URL
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="w-full px-3 py-2.5 rounded-lg bg-[#11141a] border border-[#2a3140] text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/70"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Saved only in this browser so your webhook stays private.
            </p>
          </div>

          {/* Auto-sync toggle */}
          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#12151c] border border-[#232836] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => handleToggleAutoSync(e.target.checked)}
              className="mt-0.5 rounded border-[#343c4e] bg-[#11141a] accent-indigo-500"
            />
            <div className="text-xs">
              <div className="font-medium text-slate-200">Auto-update embed on changes</div>
              <div className="text-slate-400 mt-0.5">
                Automatically edits the posted Discord message when signups, builds, or event details change while this tab is open.
              </div>
            </div>
          </label>

          {/* Status line */}
          {isLinked && config?.lastSyncedAt && (
            <div className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
              <span>
                Linked · Last synced {new Date(config.lastSyncedAt).toLocaleTimeString()}
              </span>
              <button
                type="button"
                onClick={handleUnlink}
                className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 cursor-pointer shrink-0"
              >
                <Unlink className="w-3.5 h-3.5" />
                Unlink
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={syncing || !trimmedUrl}
              onClick={() => handleSyncNow(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
            >
              {syncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : isLinked && config?.webhookUrl === trimmedUrl ? (
                <RefreshCw className="w-3.5 h-3.5" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {syncing
                ? 'Syncing...'
                : isLinked && config?.webhookUrl === trimmedUrl
                ? 'Update Embed Now'
                : 'Post to Discord'}
            </button>

            {isLinked && config?.webhookUrl === trimmedUrl && (
              <button
                type="button"
                disabled={syncing}
                onClick={() => handleSyncNow(true)}
                className="px-3 py-2.5 rounded-lg text-xs font-medium bg-[#222733] hover:bg-[#2c3342] text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                Post New
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#252b38] bg-[#14171e] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {copiedMd ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            Copy plain Markdown
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
