import { GuildMember, AttachmentBuilder, TextChannel } from 'discord.js';
import { createCanvas, loadImage } from 'canvas';
import { getGuildSettings } from '../database/cache';

export default {
  name: 'guildMemberAdd',
  once: false,
  async execute(member: GuildMember) {
    const guildId = member.guild.id;
    const guildSettings = getGuildSettings(guildId);

    // Guard clause: welcome feature not enabled or no channel set
    if (!guildSettings?.welcome?.enabled || !guildSettings.welcome.channelId) return;

    const channel = member.guild.channels.cache.get(guildSettings.welcome.channelId) as TextChannel;
    if (!channel) return;

    try {
      // 🎨 Canvasでウェルカム画像を爆速生成 (横700x縦250)
      const canvas = createCanvas(700, 250);
      const ctx = canvas.getContext('2d');

      // 背景画像をロード（設定されている場合）
      if (guildSettings.welcome.backgroundUrl) {
        try {
          const background = await loadImage(guildSettings.welcome.backgroundUrl);
          ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
        } catch (err) {
          console.error('[❌ Welcome Image] Failed to load background image, using gradient fallback:', err);
          // 背景画像の読み込みに失敗した場合はグラデーションを使用
          const gradient = ctx.createLinearGradient(0, 0, 700, 0);
          gradient.addColorStop(0, '#2193b0');
          gradient.addColorStop(1, '#6dd5ed');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      } else {
        // 背景画像が設定されていない場合はグラデーションを使用
        const gradient = ctx.createLinearGradient(0, 0, 700, 0);
        gradient.addColorStop(0, '#2193b0');
        gradient.addColorStop(1, '#6dd5ed');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // 枠線や装飾
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

      // テキスト描画（ウェルカムメッセージ）
      ctx.font = 'bold 35px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('WELCOME TO THE SERVER!', 420, 110);

      ctx.font = '28px sans-serif';
      ctx.fillText(`${member.user.username} さん`, 420, 160);

      // 👤 ユーザーのアイコンを丸型に切り抜いて合成
      ctx.beginPath();
      ctx.arc(150, 125, 70, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.clip();

      const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 256 });
      const avatar = await loadImage(avatarURL);
      ctx.drawImage(avatar, 80, 55, 140, 140);

      // 画像をDiscordの添付ファイル形式に変換
      const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'welcome.png' });

      // メッセージを送信（カスタムメッセージまたはデフォルト）
      const welcomeMessage = guildSettings.welcome.message || `🎉 ${member} さん、**${member.guild.name}** へようこそ！楽しんでいってくださいね！`;
      await channel.send({
        content: welcomeMessage.replace('{user}', member.toString()).replace('{server}', member.guild.name),
        files: [attachment]
      });

    } catch (error) {
      console.error('[❌ Welcome Image] Failed to generate image:', error);
      // 画像生成に失敗しても文字だけは送る防衛策
      const welcomeMessage = guildSettings?.welcome?.message || `🎉 ${member} さん、**${member.guild.name}** へようこそ！`;
      channel.send(welcomeMessage.replace('{user}', member.toString()).replace('{server}', member.guild.name)).catch(() => {});
    }
  },
};