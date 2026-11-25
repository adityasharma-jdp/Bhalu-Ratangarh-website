# Bhalu Ratangarh Digital Village — Functionality Audit

**Verification Environment:**
- Automated DOM, routing, form, map, gallery lightbox, and link integrity tests via **Vitest 5.1.2 + React Testing Library + JSDOM** (`npm test` -> `src/test/audit.test.tsx`: **9/9 tests passed**).
- TypeScript strict compilation and production bundle build (`npm run build` -> `tsc -b && vite build`: **0 errors, built in 6.95s**).
- Static dead-link audit (`Select-String` across `src/` for `href="#"`, `href=""`: **0 occurrences**).
- *Note on Live Chrome Browser Inspection:* Live Chrome DevTools connection (`browser` subagent) could not connect because Chrome remote debugging (`DevToolsActivePort`) was not active on this machine. Interactive DOM behavior was verified via JSDOM/React Testing Library instead.

---

## Feature Audit Table

| Feature | Expected Behavior | Test Result | Status |
| :--- | :--- | :--- | :--- |
| Desktop & Mobile Navigation | All 9 primary links (`/`, `/about`, `/explore`, `/map`, `/shops`, `/temples`, `/gallery`, `/videos`, `/contact`), mobile menu drawer toggle (`aria-expanded`), and Instagram CTA work without dead links | Verified in `audit.test.tsx`; drawer toggles cleanly and zero anchors have `#` or empty `href` | **Pass** |
| Homepage Hero & 5 CTAs | Displays `BHALU RATANGARH`, `म्हारी माटी, म्हारो मान ❤️`, Rajasthani village landscape SVG, and working links for Explore, Videos, Map, Instagram Follow, and Instagram DM | Verified all 5 CTA `href` destinations in `audit.test.tsx` | **Pass** |
| Instagram Integration (`@bhaluratanagarh_updates`) | Centralized in `src/config/social.ts`; renders profile branding, bio, Reels cards, and 5 CTA buttons pointing to `https://www.instagram.com/bhaluratanagarh_updates/` and `https://ig.me/m/bhaluratanagarh_updates` without fake follower counts | Verified exact `href` attributes and rendered profile metadata in `audit.test.tsx` | **Pass** |
| Directory Pages (`/explore`, `/shops`, `/temples`, `/areas`, `/institutions`) | Search input, category filtering, provisional/pending verification badges, and administrative notice on `/areas` | Verified search (`Majisa`), category filter (`Temples`), and Areas filter (`Officially Recognized (1)`) in `audit.test.tsx` | **Pass** |
| Directory Detail Pages (`/directory/:slug`) | Individual detail view with address, verification status, Google Maps link, share button, and community correction link | Verified `/directory/majisa-kirana-store` renders heading and Google Maps URL | **Pass** |
| Interactive Village Map (`/map`) | Real Leaflet + OpenStreetMap map centered on verified Chamu regional reference (`26.6507, 72.5614`), sidebar filters, search, Nominatim lookup button, My Location button, and pending GPS status | Verified `.leaflet-container` renders, `Shops` filter + item click displays `Exact GPS Coordinates Pending Verification` | **Pass (JSDOM)** *(Tile rendering & live OSM/OSRM network calls require live browser)* |
| Photo Gallery & Lightbox (`/gallery`) | Masonry layout, category filters, full-screen lightbox with Previous/Next/Close controls | Verified `Temples` filter, lightbox dialog open (`1 of 3`), Next (`2 of 3`), Previous (`1 of 3`), and Close | **Pass** |
| Village Videos (`/videos`) | Displays village video cards, category filters, and working `WATCH ON INSTAGRAM` / `FOLLOW OUR PAGE` links | Verified `Local Events` filter and Instagram links in `audit.test.tsx` | **Pass** |
| Community & Contact Forms (`/community`, `/contact`) | Client validation, file type/size validation (`.txt` rejected), honeypot spam protection, and transparent Demo Mode notice when Supabase keys are absent | Verified empty-form error, `.txt` file rejection, and valid submission Demo Mode confirmation in `audit.test.tsx` | **Pass** |
| Back-to-Top & Breadcrumbs | Back-to-top button scrolls smoothly to top; breadcrumbs render on all inner pages | Verified `window.scrollTo({ top: 0, behavior: 'smooth' })` spy call in `audit.test.tsx` | **Pass** |
| SEO & Production Bundle | Unique page titles, `robots.txt`, `sitemap.xml`, lazy-loaded routes, and zero TypeScript errors | Verified `tsc -b && vite build` succeeds cleanly in 6.95s | **Pass** |

---

## External Configurations & Assets Needed

1. **Uploaded Photographs & Instagram Reference Screenshot (`public/assets/`):**
   - No pre-existing image assets were present in the workspace. Handcrafted Rajasthani folk-art SVG illustrations render automatically as fallbacks.
   - Upload authentic village photos into `public/assets/village/`, `public/assets/temples/`, `public/assets/shops/`, `public/assets/festivals/`, `public/assets/gallery/`, `public/assets/videos/`, and `public/assets/reference-design/`.
2. **Supabase Backend Credentials (`.env`):**
   - Remote persistence for Community & Contact forms requires setting `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`) and a `community_submissions` table in Supabase.
   - Until configured, forms transparently run in **Demo Mode (Local Browser Preview)** and never pretend remote server storage.
3. **Exact GPS Coordinates for Individual Landmarks (`src/data/locations.ts`):**
   - To uphold strict coordinate integrity, unverified shop/temple/area coordinates remain `null` (`coordinateVerified: false`) until verified via on-site GPS or community contribution.
