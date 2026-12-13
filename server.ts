import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { handleDiscordInteraction } from './server/discordInteractions.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DISCORD_WEBHOOK_RE =
  /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/(\d+)\/([A-Za-z0-9_-]+)$/;
const SNOWFLAKE_RE = /^\d{15,22}$/;

async function startServer() {
  const app = express();

  // Raw body is required for Discord Ed25519 signature verification
  app.post(
    '/api/discord/interactions',
    express.raw({ type: 'application/json', limit: '512kb' }),
    handleDiscordInteraction
  );

  app.use(express.json({ limit: '256kb' }));

  app.post('/api/discord/webhook', async (req, res) => {
    try {
      const { webhookUrl, messageId, payload } = req.body ?? {};

      if (typeof webhookUrl !== 'string' || !DISCORD_WEBHOOK_RE.test(webhookUrl.trim())) {
        res.status(400).json({ error: 'Invalid Discord webhook URL.' });
        return;
      }

      if (!payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Missing webhook payload.' });
        return;
      }

      const cleanUrl = webhookUrl.trim();
      const validMessageId =
        typeof messageId === 'string' && SNOWFLAKE_RE.test(messageId.trim())
          ? messageId.trim()
          : null;

      // Try updating the existing message first if we have its snowflake ID
      if (validMessageId) {
        const patchRes = await fetch(`${cleanUrl}/messages/${validMessageId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (patchRes.ok) {
          const data = (await patchRes.json().catch(() => ({}))) as { id?: string };
          res.json({
            ok: true,
            messageId: data.id || validMessageId,
            updated: true,
          });
          return;
        }

        // If message was deleted in Discord (404), fall through and post a new one
        if (patchRes.status !== 404) {
          const errText = await patchRes.text().catch(() => '');
          res.status(patchRes.status >= 400 && patchRes.status < 600 ? patchRes.status : 502).json({
            error: `Discord rejected the update (${patchRes.status}). ${errText.slice(0, 140)}`.trim(),
          });
          return;
        }
      }

      // Post a new webhook message and ask Discord to return the created message object
      const postRes = await fetch(`${cleanUrl}?wait=true`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!postRes.ok) {
        const errText = await postRes.text().catch(() => '');
        res.status(postRes.status >= 400 && postRes.status < 600 ? postRes.status : 502).json({
          error: `Discord rejected the post (${postRes.status}). ${errText.slice(0, 140)}`.trim(),
        });
        return;
      }

      const created = (await postRes.json().catch(() => ({}))) as { id?: string };
      res.json({
        ok: true,
        messageId: created.id || null,
        updated: false,
      });
    } catch (err) {
      console.error('Discord webhook proxy error:', err instanceof Error ? err.message : err);
      res.status(502).json({ error: 'Unable to reach Discord. Please try again.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
