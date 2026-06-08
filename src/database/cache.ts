import admin from 'firebase-admin';
import { CacheData, GuildData, GuildSettings, UserStats } from './types';

// Initialize Firebase Admin
const serviceAccount = require('../../firebase-service-account.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });
}

const db = admin.database();

// Cache data structure
export const cache: CacheData = {
  guilds: {}
};

// Default guild settings
const defaultSettings: GuildSettings = {
  isLocked: false,
  verifyRole: null,
  logChannel: null,
  ticketCategory: null,
  starboardChannel: null,
  welcome: {
    enabled: false,
    channelId: null,
    message: 'Welcome to the server!',
    backgroundUrl: ''
  },
  autoResponses: []
};

// Initialize real-time monitoring for all guilds
export function initializeCache() {
  const guildsRef = db.ref('guilds');

  guildsRef.on('value', (snapshot) => {
    const data = snapshot.val();
    
    if (data) {
      // Update cache with Firebase data
      for (const guildId in data) {
        const guildData = data[guildId];
        
        // Ensure settings exist with defaults
        if (!guildData.settings) {
          guildData.settings = { ...defaultSettings };
        } else {
          // Merge with defaults to ensure all fields exist
          guildData.settings = {
            isLocked: guildData.settings.isLocked ?? defaultSettings.isLocked,
            verifyRole: guildData.settings.verifyRole ?? defaultSettings.verifyRole,
            logChannel: guildData.settings.logChannel ?? defaultSettings.logChannel,
            ticketCategory: guildData.settings.ticketCategory ?? defaultSettings.ticketCategory,
            starboardChannel: guildData.settings.starboardChannel ?? defaultSettings.starboardChannel,
            welcome: {
              enabled: guildData.settings.welcome?.enabled ?? defaultSettings.welcome.enabled,
              channelId: guildData.settings.welcome?.channelId ?? defaultSettings.welcome.channelId,
              message: guildData.settings.welcome?.message ?? defaultSettings.welcome.message,
              backgroundUrl: guildData.settings.welcome?.backgroundUrl ?? defaultSettings.welcome.backgroundUrl
            },
            autoResponses: guildData.settings.autoResponses ?? defaultSettings.autoResponses
          };
        }
        
        // Ensure users object exists
        if (!guildData.users) {
          guildData.users = {};
        }
        
        cache.guilds[guildId] = guildData;
      }
      
      console.log(`[Cache] Synced ${Object.keys(data).length} guilds from Firebase`);
    } else {
      // No guilds in database yet
      cache.guilds = {};
      console.log('[Cache] No guilds found in Firebase');
    }
  }, (error) => {
    console.error('[Cache] Firebase sync error:', error);
  });

  console.log('[Cache] Real-time monitoring initialized');
}

// Helper function to get guild settings
export function getGuildSettings(guildId: string): GuildSettings | null {
  return cache.guilds[guildId]?.settings || null;
}

// Helper function to get user stats
export function getUserStats(guildId: string, userId: string): UserStats | null {
  return cache.guilds[guildId]?.users?.[userId] || null;
}

// Helper function to update user stats in Firebase
export async function updateUserStats(guildId: string, userId: string, stats: Partial<UserStats>) {
  const userRef = db.ref(`guilds/${guildId}/users/${userId}`);
  await userRef.update(stats);
}

// Helper function to update guild settings in Firebase
export async function updateGuildSettings(guildId: string, settings: Partial<GuildSettings>) {
  const settingsRef = db.ref(`guilds/${guildId}/settings`);
  await settingsRef.update(settings);
}
