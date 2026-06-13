const { generateRandomName } = require('./utils/nameGenerator');
const { updateUsername } = require('./utils/apiService');
const config = require('./config.json');

// Destructure values from the config object
const { webhookUrl, token, tokenType = 'token', password } = config;

if (!token || token === 'Your_Token') {
    console.error('Missing or invalid token in config.json. Please set a valid Discord token.');
    process.exit(1);
}

if (!password || password === 'Your_Password') {
    console.error('Missing or invalid password in config.json. Please set a valid Discord password.');
    process.exit(1);
}

if (!webhookUrl || webhookUrl === 'https://your-webhook-url') {
    console.warn('Webhook URL is not configured or is the placeholder value. Notifications will be skipped or may fail.');
}

// Generate a random 3-letter name
const randomName = generateRandomName();

// Update the Discord username
updateUsername(token, password, randomName, webhookUrl, tokenType)
    .then(() => {
        console.log(`Username successfully changed to ${randomName}.`);
    })
    .catch(error => {
        console.error('An unexpected error occurred:', error.message);
    });
