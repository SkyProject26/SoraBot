import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getGuildSettings } from '../../database/cache';

export default {
  data: new SlashCommandBuilder()
    .setName('verify')
    .setDescription('認証を行い、サーバーの機能をアンロックします'),
  async execute(interaction: ChatInputCommandInteraction) {
    const guildId = interaction.guildId;
    if (!guildId) {
      await interaction.reply({ content: 'このコマンドはサーバー内でのみ使用できます。', ephemeral: true });
      return;
    }

    const guildSettings = getGuildSettings(guildId);

    // Guard clause: verify role not set
    if (!guildSettings?.verifyRole) {
      await interaction.reply({ content: '認証ロールが設定されていません。管理者にお問い合わせください。', ephemeral: true });
      return;
    }

    // Generate OAuth2 URL
    const clientId = process.env.DISCORD_CLIENT_ID;
    const redirectUri = process.env.OAUTH_REDIRECT_URI || 'http://localhost:3000/auth/callback';
    const state = Buffer.from(JSON.stringify({ guildId, userId: interaction.user.id })).toString('base64');

    const authUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=identify%20email&state=${state}`;

    const embed = new EmbedBuilder()
      .setColor(0xFF6B00)
      .setTitle('🔐 サーバー認証')
      .setDescription('認証を完了するには、以下のボタンをクリックしてDiscordアカウントでログインしてください。')
      .addFields(
        { name: '📧 メールアドレス', value: '認証にはメールアドレスの確認が必要です。', inline: true },
        { name: '🔒 セキュリティ', value: 'あなたの情報は安全に管理されます。', inline: true }
      )
      .setTimestamp();

    await interaction.reply({
      content: authUrl,
      embeds: [embed],
      ephemeral: true
    });
  },
};
