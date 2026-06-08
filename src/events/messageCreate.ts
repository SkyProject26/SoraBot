import { Message, PermissionFlagsBits, TextChannel } from 'discord.js';
import { getGuildSettings, updateUserStats } from '../database/cache';

// 【レベリング用】連投による不正なXP稼ぎを防ぐためのクールダウン管理用マップ（メモリ保存）
const xpCooldowns = new Map<string, number>();

export default {
  name: 'messageCreate',
  once: false,
  async execute(message: Message, client: any) {
    // Bot自身の発言、またはDM（ダイレクトメッセージ）は完全に無視する
    if (message.author.bot || !message.guild) return;

    const guildId = message.guild.id;
    const guildSettings = getGuildSettings(guildId);

    // =========================================================
    // 🔒 1. ロックダウン機能（管理者はスルー、一般ユーザーは弾く）
    // =========================================================
    if (guildSettings?.isLocked && !message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      try {
        await message.delete(); // メッセージを強制削除
        // ユーザーに警告（5秒後に自動消滅するメッセージ）
        const warn = await (message.channel as TextChannel).send(`⚠️ 現在このチャンネルはロックダウン中のため発言できません、${message.author}さん。`);
        setTimeout(() => warn.delete().catch(() => {}), 5000);
        return; // ロックダウンに引っかかったら以降の処理（自動返信やXP）はしない
      } catch (err) {
        console.error('[❌ Lockdown] Failed to delete message:', err);
      }
    }

    // =========================================================
    // 🤖 2. 自動返信システム（キーワード応答）
    // =========================================================
    if (guildSettings?.autoResponses && guildSettings.autoResponses.length > 0) {
      const content = message.content.toLowerCase();

      for (const autoResponse of guildSettings.autoResponses) {
        const trigger = autoResponse.trigger.toLowerCase();
        let shouldReply = false;

        if (autoResponse.matchType === 'exact') {
          // 完全一致
          if (content === trigger) {
            shouldReply = true;
          }
        } else if (autoResponse.matchType === 'partial') {
          // 部分一致
          if (content.includes(trigger)) {
            shouldReply = true;
          }
        }

        if (shouldReply) {
          await message.reply(autoResponse.reply);
          return; // 自動返信したら以降の処理（XP）はしない
        }
      }
    }

    // =========================================================
    // 📈 3. レベリングシステム（XP付与のトリガー）
    // =========================================================
    const userId = message.author.id;
    const now = Date.now();
    const cooldownTime = 60000; // クールダウン：1分間に1回だけXPが貰える（連投対策）

    const lastXpTime = xpCooldowns.get(userId) || 0;

    if (now - lastXpTime > cooldownTime) {
      xpCooldowns.set(userId, now);

      // 1回のチャットで15〜25のランダムなXPを付与
      const xpToAdd = Math.floor(Math.random() * 11) + 15;
      
      // 現在のユーザーステータスを取得
      const userStats = await updateUserStats(guildId, userId, { xp: xpToAdd });
      
      // ログ用にコンソールに出力（テスト用）
      console.log(`[📈 Leveling] ${message.author.tag} gained ${xpToAdd} XP.`);
    }
  },
};