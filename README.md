# Bhalu Ratangarh Digital Village

**म्हारी माटी, म्हारो मान ❤️**  
**Our Village. Our Culture. Our Identity.**

Official digital village portal for **Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan, India** (PIN: 342025, LGD Code: 85233), designed with a traditional Rajasthani Folk Art theme (Mandana, Phad, Haveli architecture) and modern responsive web technology.

## Features
- **14 Dedicated Routes + Admin Portal**: `/`, `/about`, `/explore`, `/map`, `/shops`, `/temples`, `/areas`, `/institutions`, `/gallery`, `/videos`, `/contact`, `/community`, `/donate`, `/donate/status`, and `/directory/:slug`.
- **Village Development Donations (YOUPI PG + Supabase)**: Direct-to-bank UPI donations with server-side order creation, HMAC-SHA256 webhook verification (`/api/youpi-webhook`), bank reconciliation lifecycle (`PENDING` → `OBSERVED` → `PAID`), payment status page, admin reconciliation dashboard, and official receipts.
- **Interactive Village Map (`/map`)**: Real Leaflet + OpenStreetMap map anchored on Chamu Tehsil regional coordinates (`26.6507° N, 72.5614° E`), category filters, directory search, live OpenStreetMap Nominatim lookup, visitor geolocation, OSRM road route support, and Google Maps links.
- **Official Instagram Integration (`src/config/social.ts`)**: Linked directly to `@bhaluratanagarh_updates`.
- **Masonry Photo Gallery & Lightbox (`/gallery`)**: Category filters, keyboard navigation, and full-screen lightbox.
- **Village Videos (`/videos`)**: Supports direct MP4 playback or Instagram Reels links.
- **Community & Contact Forms (`/community`, `/contact`)**: Client validation, file type/size checks (JPG/PNG/WebP up to 5 MB), honeypot spam protection, and Supabase persistence.

## Development & Build
```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

### Frontend (Vite — Safe Public Keys Only)
- `VITE_SUPABASE_URL`: Your Supabase project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`): Supabase anon/publishable key.

### Server-Only (Vercel Serverless Functions — Never Prefix with `VITE_`)
- `SUPABASE_URL`: Your Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (used only in `/api/*`).
- `YOUPI_API_URL`: Base URL of your deployed YOUPI PG Payment API (e.g. `https://pay.yourdomain.com`).
- `YOUPI_MERCHANT_ID`: Your YOUPI PG merchant UUID.
- `YOUPI_MERCHANT_API_KEY`: Your YOUPI PG server-side merchant API key (`X-Merchant-Key`).
- `YOUPI_WEBHOOK_SECRET`: Secret used to verify `X-Gateway-Signature` and `X-Gateway-Signature-V2` HMAC-SHA256 webhooks.
- `SITE_URL`: Public HTTPS origin of this website (used to construct `returnUrl` for YOUPI PG).

## Supabase Migrations
Apply the migrations in `supabase/migrations/` in chronological order, including:
- `20261127180000_youpi_pg_donations.sql`: Safely migrates `public.donations`, adds `public.payment_transactions` and `public.webhook_deliveries`, enforces strict RLS, and updates `public.get_public_donation_summary()`.

## YOUPI PG Deployment & Webhook Setup
1. Host **YOUPI PG V2** (`https://github.com/youpi-pg/YouPI-PG`) on an always-on HTTPS host (e.g., Node.js 24+ behind Cloudflare Tunnel or NGINX) and keep `merchant-admin` (`6001`) and `control-center` (`8090`) private.
2. Configure your receiving UPI VPA and merchant display name in YOUPI PG Merchant Admin, and pair the Android SMS Observer or Gmail Observer.
3. Set `YOUPI_ALLOWED_RETURN_ORIGINS` and `YOUPI_ALLOWED_ORIGINS` on the YOUPI PG server to your exact website origin (e.g. `https://your-village-domain.vercel.app`).
4. Configure the YOUPI PG merchant webhook URL to `https://your-village-domain.vercel.app/api/youpi-webhook` with `YOUPI_WEBHOOK_SECRET`.

## Troubleshooting
- **Payment stuck in `OBSERVED`**: An SMS/email credit alert was detected, but bank reconciliation (`RECONCILED`) has not yet completed. Receipts and public totals only unlock after `RECONCILED`.
- **Webhook 401 Invalid Signature**: Verify `YOUPI_WEBHOOK_SECRET` matches the merchant webhook secret in YOUPI PG and that Vercel forwards the raw request body unmodified.
- **Return URL rejected**: Ensure `SITE_URL` matches `YOUPI_ALLOWED_RETURN_ORIGINS` on the YOUPI PG server.
