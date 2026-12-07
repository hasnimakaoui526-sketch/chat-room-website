# Project memory

## Product intent & audience

- Arabic-language chat rooms app, branded شات المحبة ("Chat Al-Mahabba"): users create/join rooms and chat in real time.
- Built with Vite + React; database realtime subscriptions for messages, room list, and presence.
- Two identity modes: guest (nickname only, saved in browser) and registered accounts (email + password).
- Entry screen offers: الدخول كزائر / تسجيل الدخول / إنشاء حساب.
- Registered users stay logged in across visits. "تغيير الاسم" also logs out of an account.
- Tagline: "حيث تلتقي القلوب في حوار راقٍ".

## Brand and design

- Arabic UI, fully RTL. Warm, elegant tone.
- Luxury dark theme with gold accents, heart icon, glowing borders and soft hover effects.
- Responsive on mobile and desktop; icons from lucide-react.

## Decisions and constraints

- Schema supports guests and registered users; auth options are implemented in UI/logic.
- Account creation requires nickname, email, and password (minimum 6 characters).
- Guest nickname is persisted in browser storage.
- Realtime via database subscriptions for messages, room creation, and presence.
- Path alias @/ maps to src/.

## Open questions

- No moderation, message deletion, or private rooms yet.
- Nickname uniqueness across users is unverified.
- Room persistence/empty-room cleanup behavior is undefined.
- Password reset and email verification are not implemented.
