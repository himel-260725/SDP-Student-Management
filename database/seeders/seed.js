import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, disconnectDatabase, isMongoConnected } from '../../backend/src/config/database.js';
import { ensureMongoSeeded } from '../../backend/src/services/dataService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') });

async function runSeed() {
  await connectDatabase();
  if (!isMongoConnected()) {
    console.log('[CUEC Seed] MongoDB daemon not running; in-memory seed data is active.');
    return;
  }
  await ensureMongoSeeded();
  console.log('[CUEC Seed] MongoDB database seeded successfully.');
  await disconnectDatabase();
}

runSeed().catch((err) => {
  console.error('[CUEC Seed] Error:', err);
  process.exit(1);
});
