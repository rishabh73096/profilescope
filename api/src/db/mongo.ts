import { MongoClient, type Db } from "mongodb";
import { env } from "../config/env.js";

let clientPromise: Promise<MongoClient> | null = null;
let indexesEnsured = false;

async function ensureIndexes(db: Db): Promise<void> {
  if (indexesEnsured) return;
  await Promise.all([
    db.collection("users").createIndex({ emailLower: 1 }, { unique: true }),
    db.collection("users").createIndex({ id: 1 }, { unique: true }),
    db.collection("refresh_tokens").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("refresh_tokens").createIndex({ userId: 1 }),
    db
      .collection("password_reset_tokens")
      .createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("password_reset_tokens").createIndex({ userId: 1 }),
    db
      .collection("saved_profiles")
      .createIndex({ userId: 1, dedupeKey: 1 }, { unique: true }),
    db
      .collection("saved_profiles")
      .createIndex({ userId: 1, lastAnalyzedAt: -1 }),
    db.collection("saved_reports").createIndex({ userId: 1, createdAt: -1 }),
    db
      .collection("saved_comparisons")
      .createIndex({ userId: 1, createdAt: -1 }),
    db.collection("pdf_exports").createIndex({ userId: 1, createdAt: -1 }),
    db.collection("user_activity").createIndex({ userId: 1, createdAt: -1 }),
  ]);
  indexesEnsured = true;
}

export async function connectMongo(uri = env.mongodbUri): Promise<Db> {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  if (!clientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    clientPromise = client.connect().catch((err) => {
      clientPromise = null;
      throw err;
    });
  }
  const client = await clientPromise;
  const db = client.db("profilescope");
  await ensureIndexes(db);
  return db;
}

export async function closeMongo(): Promise<void> {
  if (clientPromise) {
    const client = await clientPromise;
    await client.close();
    clientPromise = null;
    indexesEnsured = false;
  }
}
