# 🎬 CineVault — Personal Movie Watchlist & Cinema Player

A clean, dark-cinema movie watchlist with a built-in full-screen player and automatic exact-second resume.

## Features
- **Watchlist + Link Manager:** Save movie name, link, and optional tag/note. Filter by **All**, **Continue Watching**, **To Watch**, and **Watched ✓**.
- **Full Cinema Player:**
  - Direct Video (`.mp4`, `.mkv`, `.webm`, `.mov`, `.m3u8` HLS via `hls.js`) with **automatic exact-second resume**, playback speed (`0.75x–2x`), keyboard shortcuts (`Space`, `←/→`, `F`, `M`), and **`.srt` / `.vtt` subtitle loader**.
  - **YouTube** links with automatic resume via YouTube IFrame API.
  - **Google Drive & Embed links** with auto-preview conversion + built-in **Watch Timer** & manual timestamp bookmark.
  - **1-Click Player Switch (`⇄ Switch Player`)** if a direct video link doesn't end in `.mp4`.
- **Zero-Config Local + Free Cloud Database on Vercel:** Works immediately using `localStorage`, and automatically upgrades to **Cloud Sync** across PC & phone the moment you connect free **Upstash Redis** in Vercel!

---

## Deploy to Vercel + Free Cloud Database (2 Minutes)

1. Push the `CineVault` folder to a GitHub repository (or deploy directly via Vercel CLI: `npx vercel`).
2. Import the repository on [vercel.com](https://vercel.com) and click **Deploy** (Framework Preset: **Other**, no build command needed).
3. **Add Free Cloud Database (so PC + Phone stay synced):**
   - Open your Vercel project → **Storage** tab → **Browse Marketplace** → select **Upstash Redis** (Free tier, no credit card needed).
   - Click **Create** and connect it to your project — Vercel automatically adds `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` / `KV_REST_API_TOKEN`).
   - Redeploy once → top-right badge automatically turns **`☁️ Cloud Synced`**!
