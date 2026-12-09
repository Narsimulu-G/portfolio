import { MongoClient } from "mongodb";
import { DEFAULT_CONTENT } from "../lib/defaults.ts";

const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error("Missing MONGODB_URI environment variable. Add it to .env.local first.");
  process.exit(1);
}

const client = new MongoClient(uri, {
  connectTimeoutMS: 8000,
  serverSelectionTimeoutMS: 8000,
});

try {
  await client.connect();
  const db = client.db();
  const col = db.collection<{ _id: string; data: unknown; updatedAt: Date }>("content");

  let inserted = 0;
  let skipped = 0;

  for (const [key, data] of Object.entries(DEFAULT_CONTENT)) {
    const res = await col.updateOne(
      { _id: key },
      { $setOnInsert: { _id: key, data, updatedAt: new Date() } },
      { upsert: true },
    );
    if (res.upsertedCount > 0) {
      inserted += 1;
    } else {
      skipped += 1;
    }
  }

  console.log(`Seed complete: ${inserted} inserted, ${skipped} existing kept untouched.`);
} finally {
  await client.close();
}
