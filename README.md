# 🎬 CineVault — Personal Movie & Series Watchlist + Cinema Player

- **Movies Tab:** Add movies with links, exact-second Auto-Resume, Dual/Multi Audio (`🔊 Audio` + external audio sync), `.srt`/`.vtt` subtitles, Double-Click ±10s seek. Watched movies auto-delete cleanly (with Undo).
- **Series Tab:** Separate Series Cards with episode progress (`Watched`, `Left`, `%`), per-episode auto-resume, `⏭ Next Ep` inside player.
- **MongoDB Atlas Cloud Sync on Vercel:** Syncs Movies & Series across PC & phone via `/api/movies`.

## Vercel + MongoDB Setup (2 Steps)
1. In **Vercel Dashboard → Project → Settings → Environment Variables**, add:
   - Name: `MONGODB_URI`
   - Value: your MongoDB Atlas connection string (`mongodb+srv://...`)
2. In **MongoDB Atlas → Network Access**, make sure **`0.0.0.0/0`** (Allow Access from Anywhere) is enabled so Vercel serverless functions can connect.
3. Click **Redeploy** in Vercel → top-right badge will turn **`☁️ MongoDB Synced`**!
