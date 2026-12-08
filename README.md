# STC Developers (TaskFlow)

**Mentored by: Sir Mukesh · Developed by: Faiz Muhammad**

Student portal with 315 assignments, a full Learning Roadmap and an Admin Portal — a replica of TaskFlow Pro, built as a full-stack web app.

## Features

- **Student Portal** — login, dashboard with overall progress, rank and badges, 25-min Focus Timer, Ctrl+K search, Pending/Completed filters, Backup & Restore (JSON)
- **315 assignments in 9 categories** — Simple HTML (58), CSS (147), JavaScript (52), Progressive (13), PHP (28), MySQL (2), Programming (8), Practical (7). Assignments open in an in-app viewer with Download, Refresh and Complete/Done
- **Learning Roadmap** — 7 tabs (HTML, CSS, JavaScript & DOM, PHP Server-Side, Projects, Progressive Pathway, Learning Order) with notes PDFs: HTML 19 topics, CSS 32, JavaScript 31, PHP 29
- **Admin Portal** — login gate, Registered Students (add/edit/delete, roles, device locks), login counts (distinct users), per-student history, Supabase sync
- **Device lock** — a student account binds to its first login device; other devices are refused until Admin unlocks it
- **Light theme only, English only**

## Admin login

Admin Portal is reached only by opening `/admin` in the URL. Default admin login:

- Username: `admin`
- Password: `admin123`

Change the default password in `server/src/actions.ts` after your first login.

## Tech

- Bun + TypeScript, React 19, Tailwind CSS 4, Drizzle ORM + SQLite
- `client/` — React frontend · `server/` — server actions · `drizzle/` — database migrations

## Run

```bash
bun install
bun run build
```

> This project was built for the Muse hosted runtime (`@hatch/space-sdk` is a local file dependency), so a plain local clone needs that SDK to run as-is.

## Notes

- Student data (logins, progress, history) lives in the app database (`app.db`, not in this repo). Student passwords are never synced to Supabase — only profile fields.
- The STC logo file (`client/src/assets/stc_logo.png`) is not included in this repo; add it back there for the logo and favicon to show.
- Supabase sync is optional: set the Project URL + anon key in the Admin Portal's Supabase Setup panel, run the setup SQL for the `stc_students` table once, then press Sync.
