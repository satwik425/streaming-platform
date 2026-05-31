const { Queue } = require('bullmq');
const redis = require('./src/config/redis');

async function clear() {
  const q = new Queue('uploadQueue', { connection: redis });
  await q.obliterate({ force: true });
  console.log('✅ Queue cleared');
  process.exit(0);
}
clear();