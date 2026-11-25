# Bhalu Ratangarh Digital Village

**म्हारी माटी, म्हारो मान ❤️**  
**Our Village. Our Culture. Our Identity.**

Official digital village portal for **Bhalu Ratangarh, Chamu, Jodhpur, Rajasthan, India** (PIN: 342025, LGD Code: 85233), designed with a traditional Rajasthani Folk Art theme (Mandana, Phad, Haveli architecture) and modern responsive web technology.

## Features
- **12 Dedicated Pages + Individual Detail Routes**: `/`, `/about`, `/explore`, `/map`, `/shops`, `/temples`, `/areas`, `/institutions`, `/gallery`, `/videos`, `/contact`, `/community`, and `/directory/:slug`.
- **Interactive Village Map (`/map`)**: Real Leaflet + OpenStreetMap map anchored on Chamu Tehsil regional coordinates (`26.6507° N, 72.5614° E`), category filters, directory search, live OpenStreetMap Nominatim lookup, visitor geolocation, OSRM road route support, and Google Maps links. Unverified village coordinates remain honestly marked as *Pending Verification*.
- **Official Instagram Integration (`src/config/social.ts`)**: Linked directly to `@bhaluratanagarh_updates` (`https://www.instagram.com/bhaluratanagarh_updates/` and `https://ig.me/m/bhaluratanagarh_updates`).
- **Masonry Photo Gallery & Lightbox (`/gallery`)**: Category filters, keyboard navigation, and full-screen lightbox.
- **Village Videos (`/videos`)**: Supports direct MP4 playback or Instagram Reels links.
- **Community & Contact Forms (`/community`, `/contact`)**: Client validation, file type/size checks (JPG/PNG/WebP up to 5 MB), honeypot spam protection, and optional Supabase persistence (transparently runs in Demo Mode / local browser preview when credentials are absent).

## Uploading Your Own Photographs & Reference Assets
Drop authentic photographs into `public/assets/`:
- `public/assets/reference-design/instagram-profile-avatar.png`
- `public/assets/reference-design/instagram-profile-reference.png`
- `public/assets/village/`
- `public/assets/temples/`
- `public/assets/shops/`
- `public/assets/festivals/`
- `public/assets/gallery/`
- `public/assets/videos/`

File paths are centrally mapped in `src/config/assets.ts`, `src/config/social.ts`, `src/data/locations.ts`, `src/data/gallery.ts`, and `src/data/videos.ts`. Where photos have not yet been uploaded, bespoke Rajasthani folk-art SVG illustrations render automatically.

## Development & Build
```bash
npm install
npm run dev
npm run build
```

## Optional Backend (Supabase)
Copy `.env.example` to `.env` and configure:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```
Never expose a Supabase `service_role` key in frontend code.
