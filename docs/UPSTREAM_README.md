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
Navigation: Home, Library (Watch, Listen, Read, Exclusives), Explore¶»§q«^