import { GuildMember, TextChannel } from 'discord.js';
import { getGuildSettings } from '../database/cache';

export default {
  name: 'guildMemberRemove',
  once: false,
  async execute(member: GuildMember) {
    const guildSettings = getGuildSettings(member.guild.id);
    
    // Guard clause: log channel not set
    if (!guildSettings?.logChannel) return;

    const channel = member.guild.channels.cache.get(guildSettings.logChannel) as TextChannel;
    if (!channel) return;

    // お見送りメッセージの送信
    await channel.send(`👋 **${member.user.tag}** さんがサーバーを退出しました。`);
  },
};
