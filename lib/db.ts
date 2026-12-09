import { MongoClient, type Collection, type Db } from "mongodb";
import type { PortfolioContent, SectionKey } from "./schemas";

export interface ContentDocument<K extends SectionKey = SectionKey> {
  _id: K;
  data: PortfolioContent[K];
  updatedAt: Date;
}

export interface MessageDocument {
  _id?: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  try {
    if (!globalThis.__mongoClientPromise) {
      const client = new MongoClient(uri, {
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
      });
      globalThis.__mongoClientPromise = client.connect();
    }
    const client = await globalThis.__mongoClientPromise;
    return client.db();
  } catch {
    globalThis.__mongoClientPromise = undefined;
    return null;
  }
}

export function getContentCollection(db: Db): Collection<ContentDocument> {
  return db.collection<ContentDocument>("content");
}

export function getMessagesCollection(db: Db): Collection<MessageDocument> {
  return db.collection<MessageDocument>("messages");
}
