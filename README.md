# The Menorah prototype
Mobile-first Next.js App Router demonstration; no credentials, network backend, or payments. The published app icon is sourced directly from the Menorah Google Play listing at build time. Theme, contact and logo are in config/brand.ts. All personal data is fictional and stored locally, except the public app support contact. Roles are sessionStorage demo switches, **not security**. No real audio communication. LocalStorage persists records; IndexedDB saves audio and PDFs; BroadcastChannel syncs changes within an origin/browser. 
## Run
npm install
npm run typecheck
npm run lint
npm run build
npm start
## Deploy
Import this folder into GitHub and import the repo into Vercel as Next.js, leave environment variables empty. Builds generate the Bible dataset, original placeholder WAV and original PDFs via scripts/assets.mjs. Source ZIP is regenerated on build.
## Bible sources
https://github.com/aaranda14/bible_databases (Scrollmapper derivative, public domain versions) and https://github.com/scrollmapper/bible_databases (KJV). WEB annotations retained as supplied. KJV public domain outside UK. 
Demo calls and live rooms emulate UI only. All actual giving is prohibited in the prototype. A production launch requires Supabase authentication, row level security and server-authorized operations, LiveKit, Paystack server verification and webhooks, consent, monitoring and Web Push.

## Menorah 2.0
Navigation: Home, Library (Watch, Listen, Read, Exclusives), Explore, Give and Profile. Watch links directly to the supplied EMI Global YouTube channel. The demo adds personal check-ins, journaling, scripture memory, quizzes, challenges, question submissions and role-switched responses, illustrative branch updates, birthday flyer PNG export, gallery albums, a mock store, local event pass codes, service requests, outreach and playlists.
The demo's "private" content is only locally stored, not encrypted or server-authorized. Do not use real confidential information. No real products, event admission, volunteer applications, pastoral care, giving or worship audio are delivered. Real branch data and brand design files are needed before production. Event check-in uses a demo text code rather than QR. Photos are compressed locally; keep the demo gallery small. Low-data mode hides new gallery/hero image previews. Quiz and streak records are personal, not real multi-user rankings.
To run browser tests locally, install Playwright Chromium with npx playwright install chromium, build, start the server, then npm test -- http://localhost:3000. A custom Chromium executable can be passed as the second argument.

## Menorah 3.0
Brand updated to forest green and electric lime. The Watch catalogue in `lib/emi-catalogue.ts` is a point-in-time snapshot of the public EMI Global channel (17 December 2026): 69 regular videos, 491 livestream archives and 26 Shorts. Search, categories, bookmarks and pagination use the typed service; playback uses YouTube's embedded player with a direct link fallback. It does not automatically index new uploads; a production YouTube Data API integration or maintenance process is required. Video streaming needs an internet connection and can be restricted by YouTube. No secret or API key is required for the prototype. Photo assets under public/art are original generated imagery, not photos of actual EMI members, and are compressed WebP files. Additional tests: `node tests/watch.mjs http://localhost:3000`.

### Refined Menorah 3.0 experience
The original forest green (#112519), electric lime (#CCFA35), metallic gold (#E8B54D) and golden emblem are retained. The first-run welcome uses a reduced-motion-aware falling-tile animation. The Home page prioritizes today's rhythm, an editorial devotional, shortcuts, a weekly podium, programs and live-room information instead of Latest Teaching. The floating navigation, shared surfaces and control styles are unified.
 
### Leaderboard and progress
Demo peer names, ranks and movement are fictional; personal activity is local to this browser. Members may opt in or leave. Each distinct eligible activity per day earns 10 XP, with weekly/monthly and activity views. Participation does not measure spiritual maturity; financial giving contributes no XP. Quiz results, completion, best scores, devotional bookmarks and rhythm streaks persist locally.

### Original artwork
Reusable compressed WebP art is stored under public/art. The newly generated visual directions were: (gift) warm Ghanaian woman praying beside an open Bible in dawn light, tranquil cinematic editorial photography; (hope) peaceful green mountain landscape with sunrise and golden light, editorial devotional atmosphere; (care) warm authentic Ghanaian fellowship and quiet connection, cinematic warm light; (games) sculptural metallic gold trophy beside an open Bible, tasteful green and cream product-illustration palette. All are original theme assets rather than photos of actual ministry members. Devotional art is selected by theme, not generated at runtime.

### Prototype limitations
Demo member/admin access is not authenticated; production signup, Google/Apple, private authorization and account synchronization require Supabase and OAuth. Real-time prayer rooms/podcasts and giving remain simulated. Audio downloads preserve the existing demo audio; devotional read-aloud relies on device speech synthesis where supported. Watch history records opened videos, not confirmed playback timestamps; embedded player availability is controlled by YouTube. The catalogue is a snapshot, not an automatic synchronization.

### Verification
TypeScript, ESLint, Next.js production build and browser tests passed locally. Responsive test checks no horizontal overflow at 360, 375, 390, 412, 430, 768 and 1280 px across Home, Leaderboard, Devotional, Games, Watch, Explore, Giving and Profile. Tested feature regressions including demo admin publishing, moderation, audio continuity/offline storage, prayer approvals, messages, mock giving, Bible reader, events, gallery and other existing modules. Run with a local production server:
  node tests/smoke.mjs http://localhost:3000 /path/to/chromium
  node tests/extensions.mjs http://localhost:3000 /path/to/chromium
  node tests/watch.mjs http://localhost:3000 /path/to/chromium
  node tests/leaderboard.mjs http://localhost:3000 /path/to/chromium
  node tests/responsive.mjs http://localhost:3000 /path/to/chromium

### Artwork refinement
Five supplied spiritual illustrations are incorporated as resized WebP assets with responsive focal positioning: `shepherd.webp` (Psalm 23 and the Home devotional), `invitation.webp` (love, service and open hands), `healing.webp` (peace and mercy), `divine-help.webp` (hope, storms, growth and the Spiritual Journey banner), and `courage.webp` (Bible Games and courage-themed readings). Original supplied images were retained separately from the transformed app assets. Existing low-data preferences and offline caching remain supported. Run `node tests/artwork.mjs http://localhost:3000 /path/to/chromium` to check artwork loading, navigation, and responsive layout.


### Watch, Explore, Bible and Giving refinement
Watch now has per-video locally saved sermon notes, accessible from Profile → Notes & reflections. The in-app broadcast player accepts validated YouTube watch/live links or IDs; leader/admin demo roles can set a local broadcast. It embeds available streams but does not automatically discover live broadcasts or sync a broadcast setting across devices. No real live event status is assumed.
Explore has image-led primary cards, category filtering and grouped feature tiles; all existing routes are retained. The Bible reader has continuous selectable verses, compact book/chapter/verse navigation, search, version and text settings, optional translation notes, a device read-aloud control and locally remembered passage. Bible plan, highlights, notes and bookmarks remain intact. Giving uses a fund selector, native amount entry, quick amounts, payment method and frequency switches, receipt and history; all payments remain simulations.
New tests: `node tests/refinement.mjs http://localhost:3000 /path/to/chromium`.

### Daily release and automatic live discovery
Devotionals are filtered by UTC/Ghana calendar date, ordered newest first, and cannot be opened before publication. Previous goes to older readings; Next is available only when catching up. Scripture references open the chapter/verse in the Bible reader.

The optional server-only `YOUTUBE_API_KEY` environment variable enables automatic detection of embeddable public live broadcasts from @emi.global (optional explicit `YOUTUBE_CHANNEL_ID`). Enable YouTube Data API v3 in Google Cloud and restrict the key to that API. No key is exposed to the browser. The server caches live discovery for 15 minutes to limit default API quota consumption, then verifies the current video status; the app checks once per minute while running and on focus. Permission-based device alerts can appear while the app remains active. Closed-app background notifications need a separate push backend and subscription management. Without a key the app explicitly reports that automatic detection is unconfigured; manual embedded live links remain available. No automatic catalogue refresh is claimed.

### Live podcast gifts and offerings
Explore → Live podcasts includes a clearly labelled live simulation, a local elapsed timer, scripted fictional chat, optional device-narrated sample audio (no real stream), and a token wallet. A $15 demo pack provides 100 tokens; each gift has a fixed token cost. Gift recognition is addressed to a selected speaker, while all eventual offering proceeds belong to the ministry. No individual payout, token cash value, payment processor, purchase or money movement is implemented. Demo transactions and room gifts persist locally and share the app's browser-level sync. Wallet balance derives from the transaction ledger; spending requires room participation, an active recipient and adequate funds. Production requires server-authoritative transactional accounting, verified payments, platform store rules and ministry receipt/reconciliation procedures; this browser demo is not financial accounting. Test with `node tests/podcast-gifts.mjs http://localhost:3000 /path/to/chromium`.

## Improvements brought over from the working app (29 December 2026)
The working app (menorahwp) is where the design moved forward, so these layouts now match it. The styles are at the end of `app/globals.css`, under "FROM THE WORKING APP".
- **Phone held sideways**: a narrow menu on the left with the podcast button in the middle, and two columns on Library, Podcast and Give. The welcome page fits without scrolling.
- **Live podcast held sideways and on tablets**: people or video on the left, chat and all buttons in one panel on the right. Upright, video still fills the screen with the chat over it.
- **Go live**: its own page with a picture, title, programme, camera or voice only, and who can join. The room has one line with the timer, sound meter, recording and listeners.
- **Host tools in the live**: grouped under More: co-hosts (up to 3), 16 sound effects, voice settings, background that stays for the next live. The sound effects really play; the voice settings are for show here and work in the working app.
- **Members in the live**: message box, floating hearts, gifts and call in one row.
- **Header**: "Welcome home" on Home, "Shalom, name" everywhere else, one dark rounded bar.
- **Home**: devotional, one-line rhythm (ticks are on the journey page), Explore, souls won, then programmes. Removed: the podcast shortcut and Prayer circle.
- **Give**: nine purposes with the icon beside the word, then the amount and payment method. Test mode only, as before.
- **Welcome**: no Skip and no "No account required". "Community" is now "Chats".
- **Chats**: a chat button floats over every page and can be dragged; groups and people are listed apart; a conversation fills the screen with its own bar, search, emoji answers and slide to reply.
- **View once photos**: tap "View once" before sending. In the working app the server enforces this (migration `20261229030000_view_once.sql`); here it is only shown.
- **Library, Listen**: Podcasts, Recordings, Playlists and Downloads, with topics.
- **Bible**: "Read aloud" and "About" are two buttons, so the chapter starts straight away.
- **Events** are one line each, **Testimonies** filter with buttons, and Fasting is not in the daily rhythm unless a member adds it.

Only in the working app so far: 300 game levels, group games, more Bible translations, stickers and GIF packs, chat backgrounds and offline episodes.
