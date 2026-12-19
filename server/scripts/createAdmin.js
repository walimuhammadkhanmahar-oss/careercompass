import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Administrator } from '../src/models/Administrator.js';
import { hashPassword } from '../src/services/authService.js';

dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = (process.env.SEED_ADMIN_EMAIL || process.argv[2] || '').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || process.argv[3] || '';
  const name = process.env.SEED_ADMIN_NAME || process.argv[4] || 'Site Administrator';

  if (!uri) {
    throw new Error('MONGODB_URI is required in server/.env');
  }
  if (!email || !password || password.length < 8) {
    throw new Error('Provide email and password (min 8 chars) via SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD or CLI args.');
  }

  await connectDatabase(uri);
  const existing = await Administrator.findOne({ email });
  const passwordHash = await hashPassword(password);

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.isActive = true;
    await existing.save();
    console.log(`Updated administrator credentials for: ${email}`);
  } else {
    await Administrator.create({
      name,
      email,
      passwordHash,
      role: 'administrator',
      isActive: true,
    });
    console.log(`Created administrator account: ${email}`);
  }

  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error('createAdmin failed:', err.message);
  await disconnectDatabase();
  process.exit(1);
});
