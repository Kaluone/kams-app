# KAMS — KaluAdmin Management System

Mfumo wa usimamizi wa ofisi kwa matumizi ya ndani ya ofisi za Frank Felix Kalungura
(AutoRevenue Labs, Kasulu Prime Supermarket). _Internal office tool — single tenant._

Lugha: **Kiswahili + English** (kitufe cha kubadili) · Mandhari: **Light / Dark mode**

## Moduli

- **Barua (Correspondence)** — barua zinazoingia/kutoka, ref no otomatiki, hali, hati
- **Wageni (Visitors)** — usajili, check-in/out, historia
- **Mikutano (Meetings)** — ratiba, washiriki, kumbukumbu (AI), vitendo
- **Mali za Ofisi (Assets)** — usajili, serial/QR + kuchapisha lebo, matengenezo
- **Stationery** — hisa, miamala (in/out), barcode + lebo, tahadhari za chini
- **Maombi ya Ndani (Requests)** — mtiririko wa idhini
- **Hifadhi ya Nyaraka (Documents)** — upakiaji, tags, bulk upload, import Excel
- **Ripoti (Reports)** — muhtasari wa wiki/mwezi + export PDF/Excel
- **AI Assistant** — barua, kumbukumbu, tafsiri (kupitia Supabase Edge Function)
- **Scanner** — QR/barcode kwa kamera; kutengeneza & kuchapisha lebo za bidhaa

## Tech Stack

Vite + React 18 + TypeScript · Tailwind CSS + Radix UI · Supabase (Auth/DB/Storage) ·
Zustand · TanStack Query · React Router v6 · React Hook Form + Zod · Upstash Redis (caching) ·
Anthropic (via Edge Function) · html5-qrcode · qrcode · SheetJS · @react-pdf/renderer

## Usanidi wa Ndani (Local setup)

```bash
npm install
cp .env.example .env.local   # kisha jaza thamani zako
npm run dev
```

### Environment variables (`.env.local`)

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable/anon key>
VITE_UPSTASH_REDIS_URL=...        # optional (caching)
VITE_UPSTASH_REDIS_TOKEN=...      # optional
VITE_APP_NAME=KAMS
VITE_APP_ENV=production
```

> Ufunguo wa Anthropic **si** variable ya client — ni Supabase secret (angalia hapa chini).

## Supabase

1. **Database:** Kwenye Supabase SQL Editor, endesha `supabase/all_migrations.sql` (nzima).
2. **Mtumiaji wa kwanza:** Authentication → Add user (washa Auto Confirm), kisha:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'yourname@example.com';
   ```
3. **AI Edge Function** (hiari — kwa AI Assistant):
   ```bash
   supabase link --project-ref <project-ref>
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
   supabase functions deploy anthropic-proxy
   ```

## Deployment (Netlify)

1. Push repo hii kwenye GitHub.
2. Netlify → **Add new site → Import from GitHub** → chagua repo.
3. Build settings zinasomwa kutoka `netlify.toml` (command: `npm run build`, publish: `dist`).
4. **Site settings → Environment variables:** ongeza `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   (na Upstash kama unatumia caching).
5. Deploy. Kila push kwenye `main` itajenga upya kiotomatiki.

## Scripts

```bash
npm run dev       # dev server
npm run build     # type-check + production build → dist/
npm run preview   # kagua build ya production
```
