// Vercel Serverless API for CineVault Cloud Sync (Movies + Series via Upstash Redis / Vercel KV)
const KEY = "cinevault_data_v2";

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    "";
  return { url: url.replace(/\/+$/, ""), token };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const { url, token } = getRedisConfig();

  if (!url || !token) {
    return res.status(200).json({ cloud: false, movies: null, series: null });
  }

  try {
    if (req.method === "GET") {
      const r = await fetch(`${url}/get/${encodeURIComponent(KEY)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) {
        return res.status(502).json({ cloud: true, error: "Redis read failed" });
      }
      const data = await r.json();
      let payload = { movies: [], series: [] };
      if (data && typeof data.result === "string" && data.result.trim() !== "") {
        try {
          const parsed = JSON.parse(data.result);
          payload.movies = Array.isArray(parsed.movies) ? parsed.movies : [];
          payload.series = Array.isArray(parsed.series) ? parsed.series : [];
        } catch {}
      }
      return res.status(200).json({ cloud: true, ...payload });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const payload = {
        movies: Array.isArray(body?.movies) ? body.movies : [],
        series: Array.isArray(body?.series) ? body.series : [],
      };

      const r = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["SET", KEY, JSON.stringify(payload)]),
      });

      if (!r.ok) {
        return res.status(502).json({ cloud: true, error: "Redis write failed" });
      }
      return res.status(200).json({
        cloud: true,
        ok: true,
        moviesCount: payload.movies.length,
        seriesCount: payload.series.length,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ cloud: true, error: err?.message || "Server error" });
  }
}
