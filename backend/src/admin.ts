import { connectDatabase, User } from './database';

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run admin -- <registered-email>');
  const db = await connectDatabase();
  try {
    const result = await db.getRepository(User).update({ email }, { role: 'admin' });
    if (!result.affected) throw new Error('Register this user before assigning the admin role');
    console.log('Admin role assigned');
  } finally {
    await db.destroy();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
