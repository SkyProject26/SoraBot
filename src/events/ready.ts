
import { Client, REST, Routes } from 'discord.js';
import { initializeCache } from '../database/cache';

export default {
  name: 'ready',
  once: true, // 起動時に1回だけ実行するフラグ
  async execute(client: Client) {
    console.log(`[🟢 Online] Logged in as ${client.user?.tag}!`);

    // Initialize Firebase cache
    initializeCache();

    // Botのアクティビティ（ステータス）を設定
    client.user?.setActivity({
      name: '🌤️ SoraBot | /help',
    });

    // =========================================================
    // 📡 スラッシュコマンドをDiscordに一括登録する処理
    // =========================================================
    const commands: any[] = [];
    const clientCommands = (client as any).commands;

    // 読み込まれているコマンドのデータを配列に集める
    clientCommands.forEach((command: any) => {
      commands.push(command.data.toJSON());
    });

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);

    try {
      console.log(`[System] Started refreshing ${commands.length} application (/) commands.`);

      // 全てのサーバー（グローバル）にコマンドを瞬時に登録する
      await rest.put(
        Routes.applicationCommands(client.user!.id),
        { body: commands }
      );

      console.log(`[System] Successfully reloaded application (/) commands.`);
    } catch (error) {
      console.error(`[❌ Error] Failed to register commands:`, error);
    }
  },
};