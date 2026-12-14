import { MongoClient } from "mongodb";

const DB_NAME = "cinevault";
const COLLECTION = "vault";
const DOC_ID = "main";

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

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!process.env.MONGODB_URI) {
    return res.status(200).json({
      cloud: false,
      reason: "MONGODB_URI environment variable is not set in Vercel",
      movies: null,
      series: null,
    });
  }

  try {
    const col = await getCollection();

    if (req.method === "GET") {
      const doc = await col.findOne({ _id: DOC_ID });
      return res.status(200).json({
        cloud: true,
        movies: Array.isArray(doc?.movies) ? doc.movies : [],
        series: Array.isArray(doc?.series) ? doc.series : [],
        updatedAt: doc?.updatedAt || null,
      });
    }

    if (req.method === "POST") {
      const body = await readJsonBody(req);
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
    cachedClient = null;
    globalThis._cinevaultMongoClient = null;
    return res.status(500).json({
      cloud: true,
      error: err?.message || "MongoDB connection failed",
    });
  }
}
