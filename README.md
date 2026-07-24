# SchoolOS AI — MVP

A working, real-code MVP of the SchoolOS AI platform: Student, Parent, Teacher, and
Principal experiences on one shared data layer.

## Stack
- **Next.js 14** (App Router, TypeScript) — one deployable app, frontend + API routes together
- **SQLite via `node:sqlite`** (Node's built-in driver, zero native dependencies to install)
- **Tailwind CSS v4** styled to match the SchoolOS AI brand (blue -> purple gradient system)
- **jose** for signed session cookies, **bcryptjs** for password hashing

No external services, API keys, or paid infrastructure required to run this locally.

## What's included (MVP scope)
- Role-based login (Student / Parent / Teacher / Principal) with protected routes
- **Attendance**: teacher marks present/late/absent per day; student & parent see history + %
- **Homework**: teacher posts to their class; student & parent see it instantly
- **Digital Diary**: teacher logs notes/appreciation/complaints/behaviour; student & parent read them
- **Fees**: read-only view of term fees, due dates, and paid/due status
- **Timetable**: weekly class schedule
- **Principal Dashboard**: school-wide attendance %, fee collection %, staff/student counts, full roster

Not in this MVP (intentionally cut for the Aug 1 deadline -- see "Next" below):
AI Tutor, Career Guidance, Counselor Portal, Transport tracking, Library, HR/Payroll,
Sports module, Clubs, Growth Passport. The data model and design system are already
set up to extend into these cleanly.

## Getting a live URL (fastest path: Render, free tier)

Render runs your app as one persistent server (not serverless), so the SQLite file
stays intact for the life of the demo — no database migration needed to get something
live and clickable today.

1. **Push this code to a GitHub repo** (create an empty repo on github.com first, then):
   ```bash
   cd schoolos
   git init && git add . && git commit -m "SchoolOS AI MVP"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Go to **render.com** → sign up free → **New +** → **Web Service** → connect that GitHub repo.
3. Set:
   - **Build Command**: `npm install && npm run build && npm run seed`
   - **Start Command**: `npm start`
   - **Environment Variable**: `SESSION_SECRET` = any random long string
4. Click **Deploy**. In a couple of minutes you'll get a live URL like
   `https://schoolos-ai.onrender.com` — send that straight to your investor.

Note: Render's free tier spins the service down after ~15 min of inactivity and
restarts it (and reseeds) on the next visit — fine for an investor clicking a link,
just means the very first load after idle time takes ~30s to wake up.

### Alternative: Vercel (faster URL, but needs a database swap first)
Vercel is the fastest way to get a URL (`npx vercel --prod`, no GitHub required), but
it runs your code as serverless functions with no persistent local disk — the SQLite
file will not survive between requests reliably. Only use Vercel once `src/lib/db/client.ts`
is pointed at a hosted Postgres (see "Deploying" section below); until then, use Render.

## Run it locally

```bash
npm install
npm run seed   # creates data/schoolos.db with a demo school + 4 accounts
npm run dev    # http://localhost:3000
```

### Demo logins (password for all: `password123`)
| Role | Email |
|---|---|
| Student | aarav.mehta@dps-mumbai.edu |
| Parent | sanjay.mehta@gmail.com |
| Teacher | priya.iyer@dps-mumbai.edu |
| Principal | principal@dps-mumbai.edu |

To reset demo data: delete `data/schoolos.db` and run `npm run seed` again.

## Project structure
```
src/
  app/
    login/                 # login page
    student/ parent/ teacher/ principal/   # role dashboards
    api/                   # REST endpoints (auth, attendance, homework, diary, fees, timetable...)
  components/               # shared UI (AppShell, cards, chips)
  lib/
    auth.ts                # session cookies, password hashing
    queries.ts              # all role-specific SQL reads, in one place
    db/
      schema.sql            # table definitions
      client.ts             # node:sqlite connection + query helpers
      seed.ts                # demo data generator
  middleware.ts              # role-based route protection
```

## Deploying
This app needs a Node.js runtime (not a static host) because of `node:sqlite` and
API routes -- Vercel, Render, Railway, or a VPS all work. Two things to change before
a real deployment:

1. **Database**: SQLite is great for a pilot/demo but a single file won't survive most
   serverless platforms' ephemeral filesystems. For a real pilot school, swap
   `src/lib/db/client.ts` for a hosted Postgres (e.g. Neon, Supabase, or Render Postgres)
   -- the SQL in `queries.ts` is close to portable as-is, with placeholder syntax (`:name`)
   needing to move to `$1`-style if you use `pg` directly, or an ORM (Drizzle/Prisma) if
   you want type-safe migrations going forward. (Prisma/Drizzle-with-native-binaries
   couldn't be installed in this build sandbox due to network restrictions -- that
   restriction won't exist on your own machine or a normal CI/deploy pipeline.)
2. **`SESSION_SECRET`**: set a real random string as an env var in production
   (`.env.local` locally, or your host's env var settings) instead of the dev fallback
   in `src/lib/auth.ts`.

## Suggested build order for Aug 1
1. **(Done)** Auth, Attendance, Homework, Diary, Fees (read-only), Timetable, Principal overview
2. Leave requests (student/parent submit, teacher approves) -- same pattern as homework/diary
3. Fee payments (mock/stub a payment provider -- Razorpay test mode is fastest for an India pilot)
4. Notifications (start with in-app only; SMS/push can come after the pilot)
5. Swap SQLite -> hosted Postgres, deploy to Vercel/Render
6. Pilot with one real class at one school before wider rollout

## Design system reference
The full 56-screen visual design system (colors, components, screen mockups) lives in
your uploaded SCHOOL_OS_AI.pdf / HTML file -- use it as the source of truth for styling
every new screen as this MVP grows.
