import dotenv from 'dotenv';

dotenv.config();

const appId = process.env.DISCORD_APPLICATION_ID;
const botToken = process.env.DISCORD_BOT_TOKEN;

if (!appId || !botToken) {
  console.error('Missing DISCORD_APPLICATION_ID or DISCORD_BOT_TOKEN in environment.');
  process.exit(1);
}

const commands = [
  {
    name: 'comp',
    description: 'Post an interactive Albion CompSheet roster with Sign Up, Inspect, and Withdraw buttons.',
    options: [
      {
        name: 'sheet',
        description: 'The Sheet ID from your comp sheet',
        type: 3, // STRING
        required: true,
      },
    ],
  },
];

async function main() {
  const res = await fetch(`https://discord.com/api/v10/applications/${appId}/commands`, {
    method: 'PUT',
    headers: {
      Authorization: `Bot ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`Failed to register commands (${res.status}): ${text}`);
    process.exit(1);
  }

  console.log('Successfully registered /comp slash command with Discord!');
}

main();
