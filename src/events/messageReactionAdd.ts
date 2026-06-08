import { MessageReaction, User, EmbedBuilder, TextChannel } from 'discord.js';
import { getGuildSettings } from '../database/cache';

export default {
  name: 'messageReactionAdd',
  once: false,
  async execute(reaction: MessageReaction, user: User) {
    // 途中でメッセージが省略されている場合は完全なデータを取得
    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch (error) {
        console.error('[❌ Starboard] Failed to fetch reaction:', error);
        return;
      }
    }

    // ⭐リアクション、かつBot自身のメッセージでなければ処理
    if (reaction.emoji.name !== '⭐' || reaction.message.author?.bot) return;

    const guildId = reaction.message.guildId;
    if (!guildId) return;

    // Guard clause: starboard channel not set
    const guildSettings = getGuildSettings(guildId);
    if (!guildSettings?.starboardChannel) return;

    const starboardChannel = reaction.message.guild!.channels.cache.get(guildSettings.starboardChannel) as TextChannel;
    if (!starboardChannel) return;

    // ⭐が3個以上ついたら転送する（数字は自由に変えられます）
    const STAR_THRESHOLD = 3;
    if (reaction.count && reaction.count >= STAR_THRESHOLD) {
      
      // 既にスターボードに送信済みかチェック（二重送信防止のために簡易検索）
      const messages = await starboardChannel.messages.fetch({ limit: 50 });
      const alreadyStarred = messages.some(m => m.embeds[0]?.footer?.text.includes(reaction.message.id));
      if (alreadyStarred) return;

      // 綺麗な埋め込みメッセージを作成
      const starEmbed = new EmbedBuilder()
        .setAuthor({
          name: reaction.message.author?.tag || 'Unknown',
          iconURL: reaction.message.author?.displayAvatarURL()
        })
        .setDescription(reaction.message.content || '*画像またはメッセージ内容なし*')
        .setColor('#FFAC33') // スターの黄金色
        .setTimestamp(reaction.message.createdAt)
        .setFooter({ text: `ID: ${reaction.message.id} | ⭐ ${reaction.count}` });

      // メッセージに画像が添付されていたらEmbedに載せる
      if (reaction.message.attachments.size > 0) {
        const firstAttachment = reaction.message.attachments.first();
        if (firstAttachment?.url) starEmbed.setImage(firstAttachment.url);
      }

      // 転送！
      await starboardChannel.send({
        content: `⭐ **${reaction.count}** | ${reaction.message.channel}`,
        embeds: [starEmbed]
      });
    }
  },
};