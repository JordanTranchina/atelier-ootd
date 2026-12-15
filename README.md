# Atelier — OOTD Capsule Wardrobe (Vercel + Supabase)

Weather-aware men's daily outfit stylist built for **Pixel 10 Pro** (Android PWA) and **iPad** (responsive tablet lookbook), synced via **Supabase** and hosted on **Vercel**.

## Features
- **3 Daily OOTD Looks** per occasion (`Everyday`, `Work`, `Weekend`, `Night Out`), adapted to live **Open-Meteo** weather or manual override.
- **Lock + Smart Pseudo-Random Swap** on every clothing slot (`Layer`, `Top`, `Bottom`, `Shoes`, `Accessory`) plus **Shuffle Unlocked**.
- **Menswear Styling Engine**: scores color harmony, warmth/rain readiness, formality coherence, and avoids recently worn pieces.
- **Bulk Photo Upload**: auto-extracts dominant garment color + fast tap-to-tag chips; uploads directly to **Supabase Storage** when signed in (with local IndexedDB offline cache).
- **Cross-Device Sync**: sign in with an email magic link on both your Pixel 10 Pro and iPad to keep your closet, saved looks, and wear history in sync.

## Deploy in 3 Steps

### 1. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → URL Configuration**, add your Vercel URL to **Site URL** and **Redirect URLs**.
4. Copy your **Project URL** and **anon public key** from **Settings → API**.

### 2. Deploy to Vercel
```bash
npx vercel --prod
```
In your Vercel project's **Settings → Environment Variables**, add:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

*(Alternatively, you can paste them directly in the app's **Sync** sheet.)*

### 3. Install on Pixel 10 Pro & iPad
- **Pixel 10 Pro (Chrome):** Open your Vercel URL → tap the menu (`⋮`) → **Add to Home screen** / **Install app**.
- **iPad (Safari):** Open your Vercel URL → tap **Share** → **Add to Home Screen**.
