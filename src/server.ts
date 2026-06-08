import express from 'express';
import { Client, EmbedBuilder, TextChannel } from 'discord.js';
import { getGuildSettings } from './database/cache';
import path from 'path';

const router = express.Router();

export function setupAuthRoutes(app: express.Application, client: Client) {
  // Serve static files from public directory
  app.use(express.static(path.join(__dirname, '../public')));

  // OAuth2 callback endpoint
  app.get('/auth/callback', async (req, res) => {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.status(400).send('Invalid request');
    }

    try {
      // Decode state parameter
      let stateData: { guildId: string; userId: string };
      try {
        stateData = JSON.parse(Buffer.from(state as string, 'base64').toString());
      } catch (err) {
        return res.status(400).send('Invalid state parameter');
      }

      const { guildId, userId } = stateData;
      const guildSettings = getGuildSettings(guildId);

      if (!guildSettings?.verifyRole || !guildSettings.logChannel) {
        return res.status(500).send('Server not properly configured');
      }

      // Exchange code for access token
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID!,
          client_secret: process.env.DISCORD_CLIENT_SECRET!,
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: process.env.OAUTH_REDIRECT_URI || 'http://localhost:3000/auth/callback',
        }),
      });

      const tokenData = await tokenResponse.json();

      if (tokenData.error) {
        console.error('[OAuth] Token exchange error:', tokenData.error);
        return res.status(500).send('Authentication failed');
      }

      // Get user info with email
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const userData = await userResponse.json();

      // Get IP address
      const ipAddress = req.ip || req.connection.remoteAddress || 'Unknown';

      // Log to Discord channel
      const logChannel = client.guilds.cache.get(guildId)?.channels.cache.get(guildSettings.logChannel) as TextChannel;
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setColor(0xFF6B00)
          .setTitle('🔐 ユーザー認証完了')
          .addFields(
            { name: '👤 ユーザー名', value: userData.username || 'Unknown', inline: true },
            { name: '🆔 Discord ID', value: userData.id || 'Unknown', inline: true },
            { name: '📧 メールアドレス', value: userData.email || 'Not verified', inline: true },
            { name: '🌐 IPアドレス', value: ipAddress, inline: true },
            { name: '⏰ 認証日時', value: new Date().toLocaleString('ja-JP'), inline: true }
          )
          .setTimestamp();

        await logChannel.send({ embeds: [logEmbed] });
      }

      // Assign verify role to user
      try {
        const guild = client.guilds.cache.get(guildId);
        if (guild) {
          const member = await guild.members.fetch(userId);
          await member.roles.add(guildSettings.verifyRole);
        }
      } catch (err) {
        console.error('[OAuth] Failed to assign role:', err);
      }

      // Send success response
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>認証完了</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #FF6B00, #FFA500);
            }
            .container {
              background: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            h1 { color: #FF6B00; }
            p { color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✅ 認証完了</h1>
            <p>認証が正常に完了しました。Discordに戻ってください。</p>
          </div>
        </body>
        </html>
      `);

    } catch (error) {
      console.error('[OAuth] Callback error:', error);
      res.status(500).send('Authentication failed');
    }
  });

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
}
