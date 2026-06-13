const axios = require('axios');
const { handleRateLimit } = require('./errorHandling');

const API_BASE_URL = 'https://discord.com/api/v9';
const MAX_RETRY_COUNT = 5;

async function updateUsername(token, password, newUsername, webhookUrl, tokenType = 'token', retryCount = 0) {
  const url = `${API_BASE_URL}/users/@me`;

  const payload = {
    username: newUsername,
    password: password
  };

  const authorizationHeader = tokenType === 'bot'
    ? `Bot ${token}`
    : tokenType === 'bearer'
      ? `Bearer ${token}`
      : token;

  try {
    const response = await axios.patch(url, payload, {
      headers: {
        Authorization: authorizationHeader,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 200) {
      await sendWebhookNotification(webhookUrl, 'Success', newUsername);
      return Promise.resolve();
    }

    await sendWebhookNotification(webhookUrl, 'Failure', newUsername);
    return Promise.reject(new Error(`Failed to change username. Status code: ${response.status}`));
  } catch (error) {
    if (error.response && error.response.status === 429) {
      if (retryCount >= MAX_RETRY_COUNT) {
        await sendWebhookNotification(webhookUrl, 'Failure', newUsername);
        return Promise.reject(new Error('Rate limit retry limit reached.')); 
      }

      await handleRateLimit(error.response);
      return updateUsername(token, password, newUsername, webhookUrl, tokenType, retryCount + 1);
    }

    const errorMessage = error.response
      ? `Failed to change username. Status code: ${error.response.status}. ${JSON.stringify(error.response.data)}`
      : `An error occurred while updating username: ${error.message}`;

    await sendWebhookNotification(webhookUrl, 'Failure', newUsername);
    return Promise.reject(new Error(errorMessage));
  }
}

async function sendWebhookNotification(webhookUrl, status, username) {
  if (!webhookUrl || webhookUrl === 'https://your-webhook-url') {
    console.warn('Webhook URL is not configured or is the placeholder value. Skipping webhook notification.');
    return;
  }

  const message = status === 'Success'
    ? `Username change successful: ${username}`
    : `Username change failed: ${username}`;

  const payload = {
    content: message
  };

  try {
    await axios.post(webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('Webhook notification sent successfully.');
  } catch (error) {
    console.error('Failed to send webhook notification:', error.message);
  }
}

module.exports = {
  updateUsername
};
