# Sora Bot & Web Dashboard

A full-stack Discord Bot with real-time web dashboard management system.

## Features

- **Discord Bot**: Multi-functional bot with auto-reply, welcome messages, authentication, starboard, and more
- **Web Dashboard**: Real-time management interface with orange-themed modern design
- **Firebase Integration**: Real-time database synchronization between bot and web dashboard
- **OAuth2 Authentication**: Secure user verification with email and IP logging
- **Image Generation**: Canvas-based welcome images with custom backgrounds

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, Discord.js
- **Database**: Firebase Realtime Database
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Hosting**: Render.com (Docker), Firebase Hosting

## Prerequisites

- Node.js (v18 or higher)
- Discord Bot Token and Client ID/Secret
- Firebase Project with Realtime Database
- Firebase Service Account Key

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/SoraBot.git
cd SoraBot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Realtime Database
3. Go to Project Settings > Service Accounts
4. Generate a new private key
5. Rename the downloaded JSON file to `firebase-service-account.json` and place it in the project root
6. Copy your Firebase Database URL

### 4. Environment Variables

Create a `.env` file in the project root:

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
OAUTH_REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3000
```

### 5. Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application or select existing one
3. Enable the following intents:
   - Guild Members
   - Guild Messages
   - Message Content
   - Guild Message Reactions
4. Add OAuth2 redirect URL: `http://localhost:3000/auth/callback` (or your production URL)
5. Invite the bot to your server with required permissions

### 6. Build and Run

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

## Web Dashboard

Access the web dashboard at `http://localhost:3000` (or your production URL).

### Dashboard Features

- **Dashboard**: View server statistics
- **Auto Reply**: Configure automatic message responses with exact/partial matching
- **Welcome Settings**: Customize welcome messages with custom background images
- **Auth & Log**: Set up verification roles and logging channels
- **Ticket Settings**: Configure ticket system categories

### Firebase Configuration for Dashboard

Update the Firebase configuration in `public/script.js` with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

## Database Schema

The Firebase Realtime Database uses the following structure:

```
guilds/
  {guildId}/
    settings/
      isLocked: boolean
      verifyRole: string | null
      logChannel: string | null
      ticketCategory: string | null
      starboardChannel: string | null
      welcome/
        enabled: boolean
        channelId: string | null
        message: string
        backgroundUrl: string
      autoResponses/
        - trigger: string
          reply: string
          matchType: "exact" | "partial"
    users/
      {userId}/
        xp: number
        level: number
        tokens: number
        lastDaily: number
```

## Bot Commands

- `/verify` - Authenticate with Discord OAuth2
- `/help` - Display help information
- Additional commands can be added in `src/commands/`

## Deployment

### Render.com (Bot)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Firebase Hosting (Dashboard)

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Initialize Firebase Hosting: `firebase init hosting`
3. Set public directory to `public`
4. Deploy: `firebase deploy`

## Project Structure

```
SoraBot/
├── src/
│   ├── commands/       # Discord slash commands
│   ├── database/       # Firebase cache and types
│   ├── events/         # Discord event handlers
│   ├── utils/          # Utility functions
│   ├── server.ts       # Express server with OAuth2
│   └── index.ts        # Main entry point
├── public/             # Web dashboard files
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── firebase-service-account.json  # Firebase credentials (not in git)
├── .env                # Environment variables (not in git)
├── Dockerfile          # Docker configuration
└── package.json
```

## Security Notes

- Never commit `firebase-service-account.json` or `.env` to version control
- Use environment variables for sensitive data
- Keep your Discord bot token secure
- Regularly rotate API keys and tokens

## Troubleshooting

### TypeScript Errors

If you see TypeScript errors about `@types/express`, run:
```bash
npm install --save-dev @types/express
```

### Firebase Connection Issues

- Verify your Firebase service account key is valid
- Check that your Firebase Realtime Database rules allow read/write access
- Ensure `FIREBASE_DATABASE_URL` is correct in your `.env` file

### Discord Bot Not Responding

- Verify your bot token is correct
- Check that all required intents are enabled in Discord Developer Portal
- Ensure the bot has proper permissions in your server

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues and questions, please open an issue on GitHub.
