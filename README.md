# شات المحبة

Arabic RTL chat-room web app built with Vite, React, TypeScript, Tailwind CSS, and Supabase.

## Run locally

1. Install Node.js (version compatible with Vite 7).
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`.
4. Set the Supabase project URL and public anon/publishable key in `.env`.
5. Start development: `npm run dev`

## Supabase

The schema migration is in `supabase/migrations/`. Do not run it against an existing production database until you have confirmed the target Supabase project and made a database backup.

**Security warning:** the included migration defines public read/insert policies for rooms and messages and public read/insert/update policies for room_presence. Review and tighten these policies before using the app with real users or sensitive conversations.

## Environment variables

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never put a Supabase service-role key in frontend environment variables or commit secrets to this repository.
