export interface AutoResponse {
  trigger: string;
  reply: string;
  matchType: 'exact' | 'partial';
}

export interface WelcomeSettings {
  enabled: boolean;
  channelId: string | null;
  message: string;
  backgroundUrl: string;
}

export interface GuildSettings {
  isLocked: boolean;
  verifyRole: string | null;
  logChannel: string | null;
  ticketCategory: string | null;
  starboardChannel: string | null;
  welcome: WelcomeSettings;
  autoResponses: AutoResponse[];
}

export interface UserStats {
  xp: number;
  level: number;
  tokens: number;
  lastDaily: number;
}

export interface GuildData {
  settings: GuildSettings;
  users: Record<string, UserStats>;
}

export interface CacheData {
  guilds: Record<string, GuildData>;
}
