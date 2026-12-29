# Technology decisions

Each choice lists the trade-offs. Items marked *verify* depend on current provider limits, which change; check the provider's pricing page before relying on them.

| Area | Choice | Alternatives considered | Why | Secrets or accounts needed |
| --- | --- | --- | --- | --- |
| Repository | One repository, one Next.js app | Separate frontend and backend repositories | Simpler versioning, local development and Vercel deployment. A separate service is justified only by separate scaling, ownership or a hard service boundary | GitHub account |
| Database | MongoDB Atlas with Mongoose | PostgreSQL with PostGIS (Neon, Supabase) | Matches the owner's stack, native `2dsphere` geospatial queries cover nearby search, flexible documents suit issues with history. Trade-off: relationships and integrity are enforced by the service layer, unique indexes and transactions rather than foreign keys | Atlas cluster, `MONGODB_URI` |
| Authentication | BetterAuth | Auth.js, Clerk | TypeScript-first, self-hosted data in the same database, cookie sessions plus a bearer plugin for a later mobile client. Uses its own MongoDB client for the auth collections (`user`, `session`, `account`, `verification`, `rateLimit`) next to Mongoose. Roles are kept on the application profile instead of the auth account | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` |
| Validation | Zod | Yup, Valibot | One schema shared by forms and API boundaries | none |
| File storage | Vercel Blob in production, local disk in development, behind one `ImageStorage` interface | Cloudinary, S3-compatible | Same platform as the deployment, one token to configure, and the local driver means the feature works with no account during development. Serverless request bodies are limited (*verify*), so the browser shrinks photos and the server caps them at 4 MB. Cloudinary would add image transformations; swapping needs one new driver | `BLOB_READ_WRITE_TOKEN` |
| Maps | Leaflet with react-leaflet and OpenStreetMap tiles | Mapbox, Google Maps | No API key or billing for the demo. OpenStreetMap's public tile servers have a usage policy, so a hosted tile provider is the upgrade for real traffic | none |
| Charts | Recharts | Chart.js | React components, easy to pair each chart with an accessible data table | none |
| Styling | Tailwind CSS v4 with design tokens | UI component library | Full control over the navy and teal brand and light/dark themes; small set of owned primitives | none |
| Theme | `next-themes`, class strategy, Light default plus Dark and System | Custom script | Avoids flash of the wrong theme; follows the advanced proposal (Light default) | none |
| Fonts | Inter for text, Plus Jakarta Sans for headings, via `next/font` | System fonts only | Readable body face with a distinctive heading face; self-hosted by Next.js with system fallbacks | none |
| Testing | Vitest for unit and integration tests; Playwright for end-to-end flows in Phase 10 | Jest | Fast, TypeScript-friendly | none |
| Hosting | Vercel (preview deployments from branches) | Netlify, self-hosting | First-class Next.js support | Vercel account |
| Email (optional) | Not planned for the core | Resend | In-app notifications are the core. Email is an optional later integration | API key if added |
