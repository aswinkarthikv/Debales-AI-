import dns from 'node:dns';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

/**
 * `mongodb+srv://` needs a DNS SRV lookup. Some Windows / ISP resolvers return
 * `querySrv ECONNREFUSED`. Using public DNS for the process fixes most cases.
 * Set `MONGODB_USE_PUBLIC_DNS=0` to skip (e.g. corporate DNS only).
 */
function configureResolverForAtlas(uri: string) {
  if (!uri.startsWith('mongodb+srv://')) return;
  if (process.env.MONGODB_USE_PUBLIC_DNS === '0') return;
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    /* ignore */
  }
  if (typeof dns.setDefaultResultOrder === 'function') {
    dns.setDefaultResultOrder('ipv4first');
  }
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  autoSeedDone?: boolean;
};

let cached: MongooseCache = (global as unknown as { mongoose?: MongooseCache }).mongoose!;

if (!cached) {
  cached = { conn: null, promise: null };
  (global as unknown as { mongoose: MongooseCache }).mongoose = cached;
}

async function dbConnect() {
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  configureResolverForAtlas(MONGODB_URI);

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      // Prefer IPv4 — avoids some Windows / resolver setups where IPv6 or dual-stack breaks Atlas SRV lookups.
      family: 4 as const,
      serverSelectionTimeoutMS: 20_000,
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, opts).then((m) => m);
  }
  cached.conn = await cached.promise;

  if (process.env.AUTO_SEED === '1' && !cached.autoSeedDone) {
    cached.autoSeedDone = true;
    try {
      const { ensureSeededIfEmpty } = await import('@/lib/seed-data');
      await ensureSeededIfEmpty();
    } catch (e) {
      console.error('[db] AUTO_SEED failed (is MongoDB running?):', e);
    }
  }

  return cached.conn;
}

export default dbConnect;
