// Firebase Configuration - Replace with your actual config
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "YOUR_API_KEY",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
    databaseURL: process.env.FIREBASE_DATABASE_URL || "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
    projectId: process.env.FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
    appId: process.env.FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Global variables
let selectedGuildId = null;
let currentSettings = null;

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    showGuildModal();
});

// Navigation setup
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.dataset.section;

            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Show corresponding section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === sectionId) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// Show guild selection modal
function showGuildModal() {
    const modal = document.getElementById('guild-modal');
    const guildList = document.getElementById('guild-list');

    // Get user's guilds from Discord API (this would need OAuth2 implementation)
    // For now, we'll use a placeholder
    guildList.innerHTML = `
        <div class="guild-item" onclick="selectGuild('GUILD_ID_1')">
            <img src="https://via.placeholder.com/48" alt="Server Icon">
            <div class="guild-item-info">
                <h4>Test Server 1</h4>
                <p>ID: GUILD_ID_1</p>
            </div>
        </div>
        <div class="guild-item" onclick="selectGuild('GUILD_ID_2')">
            <img src="https://via.placeholder.com/48" alt="Server Icon">
            <div class="guild-item-info">
                <h4>Test Server 2</h4>
                <p>ID: GUILD_ID_2</p>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// Select a guild and load its settings
function selectGuild(guildId) {
    selectedGuildId = guildId;
    const modal = document.getElementById('guild-modal');
    modal.classList.remove('active');

    // Load guild settings from Firebase
    loadGuildSettings(guildId);
}

// Load guild settings from Firebase
function loadGuildSettings(guildId) {
    const guildRef = database.ref(`guilds/${guildId}`);

    guildRef.once('value', (snapshot) => {
        const data = snapshot.val();
        
        if (data && data.settings) {
            currentSettings = data.settings;
            populateFormFields(currentSettings);
        } else {
            // Initialize with default settings
            currentSettings = {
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
            populateFormFields(currentSettings);
        }

        // Load auto responses
        renderAutoResponses();
    });
}

// Populate form fields with current settings
function populateFormFields(settings) {
    // Welcome settings
    document.getElementById('welcome-enabled').checked = settings.welcome?.enabled || false;
    document.getElementById('welcome-channel').value = settings.welcome?.channelId || '';
    document.getElementById('welcome-message').value = settings.welcome?.message || '';
    document.getElementById('welcome-background').value = settings.welcome?.backgroundUrl || '';

    // Auth settings
    document.getElementById('verify-role').value = settings.verifyRole || '';
    document.getElementById('log-channel').value = settings.logChannel || '';

    // Ticket settings
    document.getElementById('ticket-category').value = settings.ticketCategory || '';
}

// Render auto responses list
function renderAutoResponses() {
    const container = document.getElementById('auto-responses-list');
    container.innerHTML = '';

    if (!currentSettings.autoResponses || currentSettings.autoResponses.length === 0) {
        container.innerHTML = '<p style="color: var(--gray-600);">自動返信ルールがありません</p>';
        return;
    }

    currentSettings.autoResponses.forEach((response, index) => {
        const item = document.createElement('div');
        item.className = 'auto-response-item';
        item.innerHTML = `
            <div class="auto-response-item-header">
                <h4>ルール #${index + 1}</h4>
                <button class="btn btn-danger" onclick="removeAutoResponse(${index})">削除</button>
            </div>
            <div class="form-group">
                <label>トリガー</label>
                <input type="text" value="${response.trigger}" onchange="updateAutoResponse(${index}, 'trigger', this.value)">
            </div>
            <div class="form-group">
                <label>返信メッセージ</label>
                <input type="text" value="${response.reply}" onchange="updateAutoResponse(${index}, 'reply', this.value)">
            </div>
            <div class="form-group">
                <label>マッチタイプ</label>
                <select onchange="updateAutoResponse(${index}, 'matchType', this.value)">
                    <option value="exact" ${response.matchType === 'exact' ? 'selected' : ''}>完全一致</option>
                    <option value="partial" ${response.matchType === 'partial' ? 'selected' : ''}>部分一致</option>
                </select>
            </div>
        `;
        container.appendChild(item);
    });
}

// Add new auto response
function addAutoResponse() {
    if (!currentSettings.autoResponses) {
        currentSettings.autoResponses = [];
    }

    currentSettings.autoResponses.push({
        trigger: '',
        reply: '',
        matchType: 'exact'
    });

    renderAutoResponses();
}

// Update auto response
function updateAutoResponse(index, field, value) {
    if (currentSettings.autoResponses && currentSettings.autoResponses[index]) {
        currentSettings.autoResponses[index][field] = value;
    }
}

// Remove auto response
function removeAutoResponse(index) {
    if (currentSettings.autoResponses) {
        currentSettings.autoResponses.splice(index, 1);
        renderAutoResponses();
    }
}

// Save settings to Firebase
function saveSettings() {
    if (!selectedGuildId) {
        alert('サーバーを選択してください');
        return;
    }

    // Gather form data
    const settings = {
        isLocked: currentSettings.isLocked || false,
        verifyRole: document.getElementById('verify-role').value || null,
        logChannel: document.getElementById('log-channel').value || null,
        ticketCategory: document.getElementById('ticket-category').value || null,
        starboardChannel: currentSettings.starboardChannel || null,
        welcome: {
            enabled: document.getElementById('welcome-enabled').checked,
            channelId: document.getElementById('welcome-channel').value || null,
            message: document.getElementById('welcome-message').value || 'Welcome to the server!',
            backgroundUrl: document.getElementById('welcome-background').value || ''
        },
        autoResponses: currentSettings.autoResponses || []
    };

    // Save to Firebase
    const guildRef = database.ref(`guilds/${selectedGuildId}/settings`);
    guildRef.set(settings)
        .then(() => {
            currentSettings = settings;
            alert('設定を保存しました！');
        })
        .catch((error) => {
            console.error('Error saving settings:', error);
            alert('設定の保存に失敗しました');
        });
}

// Listen for real-time updates from Firebase
function setupRealtimeListener(guildId) {
    const guildRef = database.ref(`guilds/${guildId}`);

    guildRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data && data.settings) {
            currentSettings = data.settings;
            populateFormFields(currentSettings);
            renderAutoResponses();
        }
    });
}
