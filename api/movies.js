import { MongoClient } from "mongodb";

const DB_NAME = "cinevault";
const COLLECTION = "vault";
const DOC_ID = "main";

// Reuse MongoClient across Vercel serverless warm invocations
let cachedClient = globalThis._cinevaultMongoClient || null;

async function getCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (!cachedClient) {
    cachedClient = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    await cachedClient.connect();
    globalThis._cinevaultMongoClient = cachedClient;
  }
  return cachedClient.db(DB_NAME).collection(COLLECTION);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!process.env.MONGODB_URI) {
    return res.status(200).json({ cloud: false, movies: null, series: null });
  }

  try {
    const col = await getCollection();

    if (req.method === "GET") {
      const doc = await col.findOne({ _id: DOC_ID });
      return res.status(200).json({
        cloud: true,
        movies: Array.isArray(doc?.movies) ? doc.movies : [],
        series: Array.isArray(doc?.series) ? doc.series : [],
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const movies = Array.isArray(body?.movies) ? body.movies : [];
      const series = Array.isArray(body?.series) ? body.series : [];

      await col.updateOne(
        { _id: DOC_ID },
        { $set: { movies, series, updatedAt: new Date() } },
        { upsert: true }
      );

      return res.status(200).json({
        cloud: true,
        ok: true,
        moviesCount: movies.length,
        seriesCount: series.length,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    // Reset cached client on connection error so next request reconnects cleanly
    cachedClient = null;
    globalThis._cinevaultMongoClient = null;
    return res.status(500).json({
      cloud: true,
      error: err?.message || "MongoDB connection failed",
    });
  }
}
