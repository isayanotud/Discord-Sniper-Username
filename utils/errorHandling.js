const { delay } = require('./utils');

async function handleRateLimit(response) {
    const retryAfterHeader = response.headers && (response.headers['retry-after'] || response.headers['Retry-After'] || response.headers['retry-After']);
    const retryAfter = parseFloat(retryAfterHeader) || 1;

    console.log(`Ratelimited...\nRetrying after ${retryAfter} second(s)`);
    await delay(retryAfter * 1000);
}

module.exports = { handleRateLimit };
