import { Client, GatewayIntentBits, Collection, Partials } from 'discord.js';
import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { initializeCache } from './database/cache';
import { setupAuthRoutes } from './server';

// .envファイルの読み込み
dotenv.config();

// Discord Clientの初期化（全機能を動かすための権限を設定）
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// コマンドを保管するためのコレクションをクライアントに持たせる
(client as any).commands = new Collection();

// =========================================================
// 🚀 1. Render.com用の簡易Webサーバー（常時起動対策）
// =========================================================
const app = express();
setupAuthRoutes(app, client);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[System] Web server is listening on port ${PORT}`);
});

// =========================================================
// 📁 2. イベントハンドラー（eventsフォルダの中身を自動読み込み）
// =========================================================
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js') || file.endsWith('.ts'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  // 動的インポート。TypeScriptビルド後でも動くようにする
  const event = require(filePath).default || require(filePath);
  
  // ファイル名から拡張子を抜いたものをイベント名にする（例: ready.ts -> ready）
  const eventName = file.split('.')[0];
  
  if (event.once) {
    client.once(eventName, (...args) => event.execute(...args, client));
  } else {
    client.on(eventName, (...args) => event.execute(...args, client));
  }
}
console.log(`[System] Loaded ${eventFiles.length} events.`);

// =========================================================
// 📁 3. コマンドハンドラー（commandsフォルダの中身を自動読み込み）
// =========================================================
const commandsPath = path.join(__dirname, 'commands');

const loadCommands = (dir: string) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      loadCommands(filePath); // サブフォルダがあれば中に入る（再帰処理）
    } else if (file.endsWith('.js') || file.endsWith('.ts')) {
      const command = require(filePath).default || require(filePath);
      if ('data' in command && 'execute' in command) {
        (client as any).commands.set(command.data.name, command);
      }
    }
  }
};

loadCommands(commandsPath);
console.log(`[System] Loaded commands mapping.`);

// =========================================================
// 🔑 4. Discordへのログイン
// =========================================================
client.login(process.env.DISCORD_TOKEN);