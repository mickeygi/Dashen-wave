# Dashenwave (Phase 1 core)
```
npm install
npm run dev     # http://localhost:3000
```
Audio uses SoundHelix placeholder files; replace `src` in `lib/data.ts` with your own tracks.
Next steps are in PROJECT.md (database, auth, admin uploads, i18n, payments, video/HLS).

## Added in this version
Favorites (saved on the device), English/Amharic menu toggle, video pages, premium page (placeholder), admin upload form with rights validation (`/admin`, `/api/media`), and `prisma/schema.prisma`.
To connect the database: `npm i prisma @prisma/client`, copy `.env.example` to `.env.local`, then `npx prisma migrate dev`.
Deploy: push to GitHub and import into Vercel.
