import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, disconnectDatabase, isMongoConnected } from '../../backend/src/config/database.js';
import { UserModel } from '../../backend/src/models/User.js';
import { ClubModel } from '../../backend/src/models/Club.js';
import { EventModel } from '../../backend/src/models/Event.js';
import { AnnouncementModel } from '../../backend/src/models/Announcement.js';
import { GalleryItemModel } from '../../backend/src/models/GalleryItem.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') });

async function migrate() {
  await connectDatabase();
  if (!isMongoConnected()) {
    console.log('[CUEC Migrate] MongoDB not connected. Skipping index creation.');
    return;
  }

  await Promise.all([
    UserModel.createIndexes(),
    ClubModel.createIndexes(),
    EventModel.createIndexes(),
    AnnouncementModel.createIndexes(),
    GalleryItemModel.createIndexes()
  ]);

  console.log('[CUEC Migrate] MongoDB collection indexes verified.');
  await disconnectDatabase();
}

migrate().catch((err) => {
  console.error('[CUEC Migrate] Error:', err);
  process.exit(1);
});
