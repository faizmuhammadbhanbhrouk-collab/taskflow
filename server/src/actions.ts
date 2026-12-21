// Actions for STC Developers.
//
// The catalog is Faiz's real assignment list from his own TaskFlow Pro
// project (data.json in the updated assignments-main project), bundled in
// catalog.ts — the same 243 tasks shown on the reference site,
// plus the 24 HTML ADVANCE assignments added from the HTML Notes'
// 10 advanced topics, the 24 CSS ADVANCE assignments added from
// the CSS Notes' 10 advanced topics, and the 24 JS ADVANCE
// assignments added from the JavaScript Notes' 10 advanced topics
// (315 total) (sirsuneel.netlify.app). Progress is the student's
// own state, persisted in task_progress and written only by
// checkbox toggles, a backup import, or a reset. The Admin Control
// Panel also keeps a student registrar (students table): the admin
// adds / edits / deletes student accounts there, and the student
// portal sign-in (studentLogin) is checked against those accounts —
// each successful sign-in (including the open sign-in before the
// first student exists) updates the student's lastLoginAt and adds
// a login_logs row — with one guard: a repeat sign-in by the same
// username within two minutes of the previous one is the SAME login
// episode (a double submit, a second tab, a bounce straight back to
// the login screen) and adds no second row, so one real login can
// never be counted as two (Faiz, 2026-12-03: the admin showed Total
// Logins 2 / "2 dafa" for a student whose two recorded sign-ins were
// 26 seconds apart in the same minute as his single Last Login).
// The admin reads those logs three ways: each
// student's own loginCount in listStudents, the all-time total in
// listLoginLogs, and the getAdminStats overview (total / today /
// last-7-days logins, active vs never-logged-in, new this month).
// Every headline login number counts DISTINCT USERS, not sign-in
// events (Faiz, 2026-12-03: "ek user 2 ya 4 bar same login kara to
// es ma 1 dakhaya or 2 user hon to 2 user dakhaya") — one user who
// signs in four times is 1 in Total Logins, two users are 2. Only
// the per-student "N dafa" detail keeps counting that student's own
// sign-ins.
// Single-device lock (Faiz, 2026-12-03: "🔒 Bound to System be
// karo", pointing at the original admin's System Device Locks card
// and Device / System Lock column): studentLogin now also receives
// the signing-in browser's device id + label. A registered account
// with no bound device binds itself to that device on its first
// successful sign-in ("Ready to Bind" → "Bound to System"); after
// that, a sign-in from a DIFFERENT device is rejected with mode
// "locked" (no login recorded, no session opened) until the admin
// resets that account's lock (resetStudentDeviceLock, or
// resetAllDeviceLocks for everyone at once) — the next sign-in then
// re-binds to the new device. The admin can also bind an account by
// hand (bindStudentDevice — Faiz, 2026-12-03: "user phala bind ho
// admin us ko unlock or bind kar saka"): the admin panel sends the
// device id + label of the system the account should be locked to
// (the browser the admin is using, e.g. the student's own lab
// system), and the account is bound to it at once. Accounts with the "admin" role are
// never bound or blocked ("Admin (Any System)"). The device id is a
// random id the browser generates once and keeps in its own local
// storage: it identifies the browser/device honestly, it is not a
// hardware fingerprint. getAdminStats reports devicesBound /
// devicesReady for the admin's System Device Locks card, and
// studentItem carries each account's lock state for the table's
// Device / System Lock column.
//
// Per-user history (Faiz: "admin ma login user ke history pata chala
// k user na kitna assignments keya han or din ma kitna time active
// rahata ha"): every studentLogin also opens a row in user_sessions;
// the signed-in dashboard heartbeats (heartbeatSession) while it is
// open, and each heartbeat adds its capped elapsed seconds to
// user_daily_activity for the student's own local day. setTaskProgress
// now also receives the acting student's login username: a completion
// is recorded in user_task_progress (that student's own count) and
// appended to task_history. getUserHistory rolls all of that up per
// user for the Admin Portal's User History view. The portal's shared
// task_progress is unchanged — completions made before this tracking
// existed stay unattributed rather than being guessed at.


import {
  defineAction,
  z,
  type ActionsModule,
  type Ctx,
} from "@hatch/space-sdk";
import { and, asc, desc, eq } from "drizzle-orm";
import { privileged } from "@space/privileged";
import * as schema from "./schema";
import { CATALOG, TOTAL_TASKS } from "./catalog";
import {
  TASK_FILE_PATHS,
  TASK_IMAGE_FILES,
  TASK_TEXT_FILES,
} from "./taskFiles";
import {
  HTML_ADVANCE_FILES,
  HTML_ADVANCE_PATHS,
} from "./htmlAdvanceFiles";
import {
  CSS_ADVANCE_FILES,
  CSS_ADVANCE_PATHS,
} from "./cssAdvanceFiles";
import {
  JS_ADVANCE_FILES,
  JS_ADVANCE_PATHS,
} from "./jsAdvanceFiles";

// Every viewable assignment file: the original project's bundle plus
// the 24 authored HTML ADVANCE files, the 24 authored CSS ADVANCE
// files and the 24 authored JS ADVANCE files (disjoint path sets).
const ALL_TEXT_FILES: Record<string, string> = {
  ...TASK_TEXT_FILES,
  ...HTML_ADVANCE_FILES,
  ...CSS_ADVANCE_FILES,
  ...JS_ADVANCE_FILES,
};
const ALL_FILE_PATHS: string[] = [
  ...TASK_FILE_PATHS,
  ...HTML_ADVANCE_PATHS,
  ...CSS_ADVANCE_PATHS,
  ...JS_ADVANCE_PATHS,
];
import { HTML_NOTES_PDF_BASE64 } from "./htmlNotesPdf";
import { CSS_NOTES_PDF_BASE64 } from "./cssNotesPdf";
import { JS_NOTES_PDF_BASE64 } from "./jsNotesPdf";
import { PHP_NOTES_PDF_BASE64 } from "./phpNotesPdf";

// The HTML master notes PDF Faiz supplied for the Learning Roadmap
// (35 pages, 19 topics), stored as an owned blob on first seed.
const HTML_NOTES_BLOB_KEY = "notes/html-notes.pdf";
const HTML_NOTES_META = {
  title: "HTML5 Complete Master Notes & Projects",
  fileName: "html-notes.pdf",
  pages: 35,
};

// The CSS master notes PDF Faiz supplied for the Learning Roadmap
// (42 pages, 32 topics), stored as an owned blob on first seed.
const CSS_NOTES_BLOB_KEY = "notes/css-notes.pdf";
const CSS_NOTES_META = {
  title: "CSS3 & Responsive Design Complete Master Notes & Projects",
  fileName: "css-notes.pdf",
  pages: 42,
};

// The JavaScript master notes PDF Faiz supplied for the Learning
// Roadmap (33 pages, 31 topics), stored as an owned blob on first seed.
const JS_NOTES_BLOB_KEY = "notes/js-notes.pdf";
const JS_NOTES_META = {
  title: "JavaScript ES6+ & DOM Complete Master Notes & Projects",
  fileName: "js-notes.pdf",
  pages: 33,
};

// The PHP master notes PDF Faiz supplied for the Learning Roadmap
// (php-notes.pdf — "PHP Notes - 29 Topics (Roman English)", 109 pages,
// 29 topics, topics 1–29 in the PDF's own Contents order), stored as
// an owned blob on first seed. Faiz chose this PDF (option b) over the
// 39-topic php_notes.html, so the Roadmap's existing 29 PHP cards stay
// as they are.
const PHP_NOTES_BLOB_KEY = "notes/php-notes.pdf";
const PHP_NOTES_META = {
  title: "PHP Notes - 29 Topics (Roman English)",
  fileName: "php-notes.pdf",
  pages: 109,
};

const VALID_KEYS = new Set(
  CATALOG.flatMap((c) => c.tasks.map((t) => t.key)),
);

// Catalog lookup for per-user history: task key → its display name and
// the category it belongs to, so a history row can name the assignment
// and getUserHistory can break a student's count down by category.
const TASK_INFO = new Map<
  string,
  { name: string; categoryId: string; categoryTitle: string }
>();
for (const cat of CATALOG) {
  for (const task of cat.tasks) {
    TASK_INFO.set(task.key, {
      name: task.name,
      categoryId: cat.id,
      categoryTitle: cat.title,
    });
  }
}

// The login username a per-user record is filed under: trimmed and
// lower-cased, so "Ali" and "ali" are the same student everywhere.
function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

const dayString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "day must be YYYY-MM-DD");

const catalogResponse = z.object({
  categories: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      icon: z.string(),
      tasks: z.array(
        z.object({
          key: z.string(),
          name: z.string(),
          path: z.string(),
          level: z.string().optional(),
          topic: z.string().optional(),
        }),
      ),
    }),
  ),
  total: z.number(),
  completedKeys: z.array(z.string()),
  // The requesting student's OWN completed task keys (from
  // user_task_progress), when a username is supplied — the student
  // dashboard's progress, rank and badges are computed from these, so
  // every student sees only their own progress (Faiz, 2026-12-04:
  // item 2 — "har student ki alag progress"). Without a username this
  // mirrors completedKeys.
  myCompletedKeys: z.array(z.string()),
  filePaths: z.array(z.string()),
});

const okResponse = z.object({ ok: z.literal(true) });

const taskFileResponse = z.object({
  path: z.string(),
  name: z.string(),
  html: z.string(),
});

const taskFileSourceResponse = z.object({
  name: z.string(),
  content: z.string(),
  mime: z.string(),
});

const seedNotesResponse = z.object({
  ok: z.literal(true),
  seeded: z.boolean(),
});

const adminLoginResponse = z.object({
  ok: z.boolean(),
  username: z.string().nullable(),
});

// One registered student, as the admin registrar shows it. Dates are
// ISO strings; lastLoginAt is null until the student first signs in.
// loginCount is how many times this student has signed in (counted
// from login_logs by username), so the admin can see at a glance who
// is active and who has never logged in.
const studentItem = z.object({
  id: z.number(),
  name: z.string(),
  username: z.string(),
  password: z.string(),
  role: z.enum(["student", "mentor", "admin"]),
  phone: z.string().nullable(),
  course: z.string().nullable(),
  createdAt: z.string(),
  lastLoginAt: z.string().nullable(),
  loginCount: z.number(),
  // Single-device lock state for the admin's Device / System Lock
  // column: deviceBound is false while the account is "Ready to
  // Bind" (no device bound yet); deviceLabel / boundAt describe the
  // bound device once it exists. Admin-role accounts never bind.
  deviceBound: z.boolean(),
  deviceLabel: z.string().nullable(),
  boundAt: z.string().nullable(),
  // TaskFlow Pro import provenance (Faiz, 2026-12-07): the completed
  // count / percentage this profile had in the TaskFlow backup, and
  // whether the backup marked the account exempt from the device
  // lock. importedCompleted / importedPercentage are null for
  // accounts created inside STC itself.
  importedCompleted: z.number().nullable(),
  importedPercentage: z.number().nullable(),
  isExempt: z.boolean(),
  advanceAccess: z.boolean(),
});

// Result of the one-time TaskFlow Pro profile import: how many
// profiles were newly registered, how many were skipped because a
// student with that username already exists in STC (existing records
// are never overwritten), and how many profiles the backup carried.
const importTaskflowResponse = z.object({
  ok: z.literal(true),
  imported: z.number(),
  skipped: z.number(),
  total: z.number(),
});

const listStudentsResponse = z.object({
  students: z.array(studentItem),
});

const studentSavedResponse = z.object({
  ok: z.literal(true),
  student: studentItem,
});

// mode "student": a registered student matched. mode "open": no
// student has been registered yet, so the portal keeps its original
// open sign-in (any name) until the admin registers the first student.
// mode "invalid": students exist but the credentials did not match.
// mode "locked": the credentials matched, but the account is bound
// to a different device (single-device lock) — the sign-in is refused
// until the admin resets that account's device lock.
const studentLoginResponse = z.object({
  ok: z.boolean(),
  mode: z.enum(["student", "open", "invalid", "locked"]),
  name: z.string().nullable(),
  username: z.string().nullable(),
  // The user_sessions row this sign-in opened; the dashboard sends it
  // back with each heartbeat so the admin can see how long the user
  // stays active. Null when the sign-in was rejected.
  sessionId: z.number().nullable(),
  // Advance (Python) portal: true only for admin-selected students
  // (and admin-role accounts). False on rejected/open sign-ins.
  advanceAccess: z.boolean(),
});

const loginLogsResponse = z.object({
  logs: z.array(
    z.object({
      id: z.number(),
      username: z.string(),
      name: z.string(),
      at: z.string(),
    }),
  ),
  // How many DISTINCT users have ever signed in — NOT logs.length
  // and NOT the raw sign-in count: one user signing in repeatedly
  // still counts once (see the header note).
  total: z.number(),
});

// Everything the admin dashboard's overview needs in one read: how
// many students there are, how many distinct users have ever signed
// in (totalLogins — repeat sign-ins by the same user count once),
// how many distinct users signed in today / in the last 7 days, how
// many students are active vs have never logged in, and how many are
// new this month.
// assignmentsDoneByUsers is the sum of the per-user completion counts
// (user_task_progress) and activeTodaySeconds the sum of every user's
// tracked active time on the admin's own local day — both counted only
// since per-user tracking began.
const adminStatsResponse = z.object({
  totalStudents: z.number(),
  totalLogins: z.number(),
  loginsToday: z.number(),
  loginsThisWeek: z.number(),
  activeStudents: z.number(),
  neverLoggedIn: z.number(),
  newThisMonth: z.number(),
  assignmentsDoneByUsers: z.number(),
  activeTodaySeconds: z.number(),
  // Single-device locks, for the admin's System Device Locks card:
  // how many non-admin accounts are bound to a device, and how many
  // are still "Ready to Bind" (no device bound yet).
  devicesBound: z.number(),
  devicesReady: z.number(),
});

const heartbeatResponse = z.object({
  ok: z.literal(true),
  todayActiveSeconds: z.number(),
  totalActiveSeconds: z.number(),
});

const supabaseConfigResponse = z.object({
  configured: z.boolean(),
  projectUrl: z.string().nullable(),
  hasAnonKey: z.boolean(),
  anonKeyPreview: z.string().nullable(),
  updatedAt: z.string().nullable(),
  // Last profile-sync outcome (see syncProfilesToSupabase): when it
  // ran, how many profiles it upserted into Supabase, and its status
  // ("synced" / "table-missing" / "rls-denied" / "unreachable" /
  // "error" / "not-configured"). Null until the first sync attempt.
  lastSyncAt: z.string().nullable(),
  lastSyncCount: z.number().nullable(),
  lastSyncStatus: z.string().nullable(),
  // The one-time SQL Faiz pastes into his Supabase project's SQL
  // Editor to create the stc_students table the sync writes to (a
  // publishable/anon key cannot create tables by itself).
  createTableSql: z.string(),
});

// Result of one profile sync to Supabase. The key is never included.
const supabaseSyncResponse = z.object({
  ok: z.literal(true),
  configured: z.boolean(),
  reachable: z.boolean(),
  status: z.enum([
    "synced",
    "table-missing",
    "rls-denied",
    "not-configured",
    "unreachable",
    "error",
  ]),
  synced: z.number(),
  totalStudents: z.number(),
  message: z.string(),
  sql: z.string().nullable(),
});

// Result of the combined one-time setup (save Faiz's Supabase
// details + import the TaskFlow profiles + sync them to Supabase).
const setupTaskflowSupabaseResponse = z.object({
  ok: z.literal(true),
  imported: z.number(),
  skipped: z.number(),
  total: z.number(),
  sync: supabaseSyncResponse,
});

// One user's full history for the Admin Portal's User History view:
// how many assignments THAT user has completed (with a per-category
// breakdown and the most recent assignment events), how many times
// they have signed in, and how long they stay active — today, over
// the last 7 days, in total, and day by day.
const userHistoryItem = z.object({
  username: z.string(),
  name: z.string(),
  registered: z.boolean(),
  assignmentsDone: z.number(),
  assignmentsTotal: z.number(),
  assignmentsPct: z.number(),
  byCategory: z.array(
    z.object({
      categoryId: z.string(),
      title: z.string(),
      done: z.number(),
      total: z.number(),
    }),
  ),
  recentTasks: z.array(
    z.object({
      taskKey: z.string(),
      taskName: z.string(),
      categoryTitle: z.string().nullable(),
      action: z.enum(["completed", "pending"]),
      at: z.string(),
    }),
  ),
  loginCount: z.number(),
  lastLoginAt: z.string().nullable(),
  activeTodaySeconds: z.number(),
  activeLast7DaysSeconds: z.number(),
  activeTotalSeconds: z.number(),
  daily: z.array(
    z.object({ day: z.string(), activeSeconds: z.number() }),
  ),
  recentLogins: z.array(z.object({ at: z.string() })),
});

const userHistoryResponse = z.object({
  users: z.array(userHistoryItem),
  // The portal-wide shared progress, for context in the admin view:
  // completions from before per-user tracking are in here but are not
  // attributed to any one student.
  sharedCompleted: z.number(),
  totalTasks: z.number(),
});

type StudentRow = typeof schema.students.$inferSelect;

function toStudentItem(
  row: StudentRow,
  loginCount = 0,
): z.infer<typeof studentItem> {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    password: row.password,
    role: row.role ?? "student",
    phone: row.phone,
    course: row.course,
    createdAt: row.createdAt.toISOString(),
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
    loginCount,
    deviceBound: row.boundDeviceId !== null,
    deviceLabel: row.boundDeviceLabel,
    boundAt: row.boundAt ? row.boundAt.toISOString() : null,
    importedCompleted: row.importedCompleted ?? null,
    importedPercentage: row.importedPercentage ?? null,
    isExempt: (row.isExempt ?? 0) === 1,
    advanceAccess: (row.advanceAccess ?? 0) === 1 || row.role === "admin",
  };
}

// Counts sign-ins per username (case-insensitive) from the login log.
function countLoginsByUsername(
  logs: { username: string }[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const log of logs) {
    const key = log.username.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

// The admin gate's credential lives only on the server: the client
// sends what was typed to the adminLogin action and never sees the
// expected value. It matches the reference admin page's own admin
// account (username "admin"); the password is held here, server-side
// only, and is never shipped to the browser or printed on any page.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const htmlNotesResponse = z.object({
  available: z.boolean(),
  url: z.string().nullable(),
  title: z.string(),
  fileName: z.string(),
  pages: z.number(),
});

// Resolves a relative reference (src/href) against the folder of the
// file that contains it, returning a bundled-file path or null when the
// reference escapes the project root.
function resolveRelativePath(fromPath: string, rel: string): string | null {
  const clean = rel.split("#")[0]?.split("?")[0] ?? "";
  if (!clean) return null;
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    // Keep the raw reference when it is not valid URI encoding.
  }
  const parts = fromPath.split("/").slice(0, -1);
  for (const seg of decoded.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      if (parts.length === 0) return null;
      parts.pop();
    } else {
      parts.push(seg);
    }
  }
  return parts.join("/");
}

function isExternalRef(ref: string): boolean {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref);
}

// Removes the floating "Download File" button from an assignment
// (Faiz, 2026-12-07, screenshot with the bottom-right button circled:
// "es ma mana assignments ma jo mark keya ha wo haya do har
// assignments ma sa"). Almost every bundled assignment file embeds
// that same snippet — a fixed bottom-right
// #assignment-download-btn-container div plus its
// downloadCurrentAssignmentFile script — and the JS tasks'
// task-hint-helper.js injects its own copy next to the Hint button.
// All of it goes; the viewer's own header ⬇ Download and 🔄 Refresh
// buttons are the download/reload controls now. Applied both to the
// viewer HTML and to the downloaded source, so the button is gone
// from every assignment either way.
function stripFloatingDownloadButton(html: string): string {
  return html
    .replace(
      /(?:<!-- Floating Download Button -->\s*)?<div id="assignment-download-btn-container"[\s\S]*?<\/div>\s*<script>[\s\S]*?function downloadCurrentAssignmentFile\(\)[\s\S]*?<\/script>/g,
      "",
    )
    .replace(/<div id="assignment-download-btn-container"[\s\S]*?<\/div>/g, "")
    .replace(/\/\* Floating Download Button \*\/\s*/g, "")
    .replace(/#assignment-download-btn-container[^{]*\{[^}]*\}/g, "")
    .replace(
      /\/\/ Download Button[\s\S]*?downloadBtn\.onclick = downloadCurrentAssignmentFile;/,
      "",
    )
    .replace("container.appendChild(downloadBtn);", "");
}

// Prepares an assignment HTML file for the viewer: references to files
// that live next to it in the original project (its stylesheet, the JS
// hint helper script, its photos) are inlined, so the page renders and
// runs exactly as it did on the original site. References to files the
// project never contained are left untouched, as on the original.
function inlineLocalReferences(fromPath: string, html: string): string {
  let out = stripFloatingDownloadButton(html).replace(
    /<script\b[^>]*?\bsrc\s*=\s*(["'])(.*?)\1[^>]*?>([\s\S]*?)<\/script>/gi,
    (match, _q: string, src: string) => {
      if (isExternalRef(src)) return match;
      const resolved = resolveRelativePath(fromPath, src);
      const code = resolved ? ALL_TEXT_FILES[resolved] : undefined;
      if (!resolved || code === undefined) return match;
      return `<script>\n${patchInlinedScript(resolved, fromPath, code)}\n</script>`;
    },
  );
  out = out.replace(/<link\b[^>]*>/gi, (match) => {
    if (!/rel\s*=\s*(["'])stylesheet\1/i.test(match)) return match;
    const hrefMatch = match.match(/href\s*=\s*(["'])(.*?)\1/i);
    const href = hrefMatch?.[2];
    if (!href || isExternalRef(href)) return match;
    const resolved = resolveRelativePath(fromPath, href);
    const css = resolved ? ALL_TEXT_FILES[resolved] : undefined;
    if (css === undefined) return match;
    return `<style>\n${css}\n</style>`;
  });
  out = out.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*(["']))(.*?)(\2)/gi,
    (match, prefix: string, _q: string, src: string, suffix: string) => {
      if (isExternalRef(src)) return match;
      const resolved = resolveRelativePath(fromPath, src);
      const dataUri = resolved ? TASK_IMAGE_FILES[resolved] : undefined;
      if (dataUri === undefined) return match;
      return `${prefix}${dataUri}${suffix}`;
    },
  );
  return out;
}

// The JS tasks' shared hint helper (task-hint-helper.js) works out
// which task it is on from the page URL. In the viewer the page has no
// URL of its own, so when the helper is inlined its pathname read is
// pointed at the file it was inlined into, and the floating hint shows
// this task's own hint. The helper also injects its own floating
// "Download File" button next to the Hint button — that is stripped
// here (the Hint button stays), like the static snippet in
// stripFloatingDownloadButton.
function patchInlinedScript(
  scriptPath: string,
  fromPath: string,
  code: string,
): string {
  let out = code.replace(/<\/script/gi, "<\\/script");
  if (scriptPath.split("/").pop() === "task-hint-helper.js") {
    out = stripFloatingDownloadButton(out).replace(
      "window.location.pathname",
      JSON.stringify(`/${fromPath}`),
    );
  }
  return out;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// The Programming assignments are plain-text files; the original portal
// serves them as raw text, so the viewer wraps them in a minimal
// reading page with the same content.
function wrapTextFile(name: string, content: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(name)}</title>
<style>
  body { margin: 0; background: #0f172a; color: #e2e8f0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  main { max-width: 900px; margin: 0 auto; padding: 24px 18px 48px; }
  h1 { font-size: 1rem; color: #38bdf8; margin: 0 0 16px; word-break: break-word; }
  pre { white-space: pre-wrap; word-break: break-word; font-size: 0.9rem; line-height: 1.65; margin: 0; }
</style>
</head>
<body>
<main>
<h1>${escapeHtml(name)}</h1>
<pre>${escapeHtml(content)}</pre>
</main>
</body>
</html>`;
}

// ---- TaskFlow Pro backup import + Supabase sync (Faiz, 2026-12-07) ----

// One profile from Faiz's TaskFlow Pro backup
// (taskflow_admin_database_backup_2026-12-07.json), exactly as the
// backup carries it.
const taskflowUserSchema = z.object({
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(200),
  name: z.string().trim().min(1).max(120),
  role: z.enum(["admin", "instructor", "student"]),
  createdAt: z.string().max(40),
  lastLogin: z.string().max(60).nullable(),
  completedCount: z.number().int().min(0).max(100000),
  percentage: z.number().int().min(0).max(100),
  deviceId: z.string().max(120).nullable(),
  deviceInfo: z.string().max(200).nullable(),
  deviceLockedAt: z.string().max(60).nullable(),
  isLocked: z.boolean(),
  isExempt: z.boolean(),
});

type TaskflowUser = z.infer<typeof taskflowUserSchema>;

// Registers TaskFlow backup profiles in the students table, merging
// by username: a username that already exists in STC (case-insensitive)
// is SKIPPED and never overwritten. Shared by the importTaskflowProfiles
// action and the combined setupTaskflowSupabase action.
async function importTaskflowUsers(
  ctx: Ctx,
  users: TaskflowUser[],
): Promise<{ imported: number; skipped: number; total: number }> {
  const db = ctx.db<typeof schema>();
  const existing = await db.select().from(schema.students);
  const taken = new Set(existing.map((s) => s.username.toLowerCase()));
  // A backup date is either a plain day ("2026-08-24") or a full
  // ISO timestamp; anything unparseable falls back instead of
  // failing the whole import.
  const parseWhen = (value: string | null, fallback: Date): Date => {
    if (!value) return fallback;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? fallback : d;
  };
  let imported = 0;
  let skipped = 0;
  for (const u of users) {
    const key = u.username.toLowerCase();
    if (taken.has(key)) {
      skipped += 1;
      continue;
    }
    taken.add(key);
    const createdAt = parseWhen(u.createdAt, new Date());
    // The device lock is preserved exactly as the backup states
    // it: only a locked account with a device id gets bound
    // fields (locked to THAT device, like TaskFlow had it — the
    // admin can Reset Lock in the panel). Exempt accounts are
    // never bound; their deviceInfo ("Multi-Device
    // (Unrestricted)") is kept as the label for display.
    const bound = u.isLocked && !u.isExempt && u.deviceId !== null;
    await db.insert(schema.students).values({
      name: u.name,
      username: u.username,
      password: u.password,
      role:
        u.role === "instructor"
          ? "mentor"
          : u.role === "admin"
            ? "admin"
            : "student",
      phone: null,
      course: null,
      createdAt,
      lastLoginAt: u.lastLogin ? parseWhen(u.lastLogin, createdAt) : null,
      boundDeviceId: bound ? u.deviceId : null,
      boundDeviceLabel: bound
        ? u.deviceInfo
        : u.isExempt
          ? u.deviceInfo
          : null,
      boundAt: bound ? parseWhen(u.deviceLockedAt, createdAt) : null,
      importedCompleted: u.completedCount,
      importedPercentage: u.percentage,
      isExempt: u.isExempt ? 1 : 0,
    });
    imported += 1;
  }
  return { imported, skipped, total: users.length };
}

// The table the profiles sync into, in Faiz's Supabase project. A
// publishable/anon key cannot create tables, so Faiz pastes this
// SQL once into his Supabase SQL Editor (the Admin panel shows it
// whenever the table is missing). PASSWORDS ARE NEVER SYNCED: the
// publishable key is a public, client-distributable key, so any
// column readable through it is effectively public — credentials
// stay only in the app's own database, and the sync carries just
// the profile fields (name, role, dates, progress counts, device
// lock state). The policies let the project's publishable key read
// and upsert THIS table only, and the app database stays the
// working record; Supabase is a synced backup copy of the profiles.
const SUPABASE_STUDENTS_TABLE = "stc_students";
const SUPABASE_STUDENTS_SQL = `create table if not exists public.stc_students (
  username text primary key,
  name text not null,
  role text not null default 'student',
  created_at timestamptz,
  last_login_at timestamptz,
  completed_count integer not null default 0,
  percentage integer not null default 0,
  device_id text,
  device_info text,
  device_locked_at timestamptz,
  is_locked boolean not null default false,
  is_exempt boolean not null default false,
  synced_at timestamptz not null default now()
);
alter table public.stc_students enable row level security;
drop policy if exists "stc_students anon read" on public.stc_students;
create policy "stc_students anon read" on public.stc_students
  for select to anon using (true);
drop policy if exists "stc_students anon insert" on public.stc_students;
create policy "stc_students anon insert" on public.stc_students
  for insert to anon with check (true);
drop policy if exists "stc_students anon update" on public.stc_students;
create policy "stc_students anon update" on public.stc_students
  for update to anon using (true) with check (true);`;

// Upserts every registered student into the Supabase project's
// stc_students table, using the saved Project URL + publishable key.
// The key is read from the saved config on the server and is never
// returned. Every outcome is recorded on the supabase_config row
// (lastSyncAt / lastSyncCount / lastSyncStatus) for the Admin panel.
async function syncStudentsToSupabase(
  ctx: Ctx,
): Promise<z.infer<typeof supabaseSyncResponse>> {
  const db = ctx.db<typeof schema>();
  const cfgRows = await db.select().from(schema.supabaseConfig);
  const cfg = cfgRows[0];
  const students = await db.select().from(schema.students);
  const record = async (
    status: z.infer<typeof supabaseSyncResponse>["status"],
    synced: number,
  ): Promise<void> => {
    if (!cfg) return;
    await db
      .update(schema.supabaseConfig)
      .set({ lastSyncAt: new Date(), lastSyncCount: synced, lastSyncStatus: status })
      .where(eq(schema.supabaseConfig.id, cfg.id));
  };
  const done = async (
    partial: Omit<z.infer<typeof supabaseSyncResponse>, "ok" | "sql"> & {
      sql?: string | null;
    },
  ): Promise<z.infer<typeof supabaseSyncResponse>> => {
    await record(partial.status, partial.synced);
    ctx.invalidateQueries();
    return { ok: true as const, sql: null, ...partial };
  };
  if (!cfg || !cfg.projectUrl || !cfg.anonKey) {
    return done({
      configured: false,
      reachable: false,
      status: "not-configured",
      synced: 0,
      totalStudents: students.length,
      message:
        "No Supabase details are saved yet — save the Project URL and anon key in the Supabase Setup panel first.",
      sql: SUPABASE_STUDENTS_SQL,
    });
  }
  const base = cfg.projectUrl.replace(/\/+$/, "");
  const key = cfg.anonKey;
  const authHeaders = { apikey: key, Authorization: `Bearer ${key}` };
  // 1) Is the project reachable and the key accepted at all?
  let reachable = false;
  try {
    const health = await fetch(`${base}/auth/v1/health`, {
      headers: { apikey: key },
    });
    reachable = health.ok;
  } catch {
    reachable = false;
  }
  if (!reachable) {
    return done({
      configured: true,
      reachable: false,
      status: "unreachable",
      synced: 0,
      totalStudents: students.length,
      message:
        "The Supabase project could not be reached with the saved details — check the Project URL and anon key in the Supabase Setup panel.",
    });
  }
  // 2) Does the stc_students table exist yet? (404 / PGRST205 = no.)
  let tableMissing = false;
  let probeFailed = false;
  try {
    const probe = await fetch(
      `${base}/rest/v1/${SUPABASE_STUDENTS_TABLE}?select=username&limit=1`,
      { headers: authHeaders },
    );
    if (probe.status === 404) {
      tableMissing = true;
    } else if (!probe.ok) {
      probeFailed = true;
    }
  } catch {
    probeFailed = true;
  }
  if (tableMissing) {
    return done({
      configured: true,
      reachable: true,
      status: "table-missing",
      synced: 0,
      totalStudents: students.length,
      message:
        "Connected to Supabase, but the stc_students table does not exist yet. Paste the setup SQL into your Supabase project's SQL Editor and run it once, then press Sync again.",
      sql: SUPABASE_STUDENTS_SQL,
    });
  }
  if (probeFailed) {
    return done({
      configured: true,
      reachable: true,
      status: "error",
      synced: 0,
      totalStudents: students.length,
      message:
        "Supabase answered the table check with an error — the saved key may have been rejected. Re-save the Project URL and anon key, then try again.",
    });
  }
  // 3) Upsert every registered student, keyed by username.
  const perUserRows = await db.select().from(schema.userTaskProgress);
  const ownCounts = new Map<string, number>();
  for (const r of perUserRows) {
    const k = r.username.toLowerCase();
    ownCounts.set(k, (ownCounts.get(k) ?? 0) + 1);
  }
  const nowIso = new Date().toISOString();
  const payload = students.map((s) => {
    const completed =
      s.importedCompleted ?? ownCounts.get(s.username.toLowerCase()) ?? 0;
    const percentage =
      s.importedPercentage ??
      (TOTAL_TASKS > 0 ? Math.round((completed / TOTAL_TASKS) * 100) : 0);
    return {
      username: s.username,
      name: s.name,
      // No password field on purpose: credentials never leave the
      // app database (see the note above SUPABASE_STUDENTS_SQL).
      role: s.role ?? "student",
      created_at: s.createdAt.toISOString(),
      last_login_at: s.lastLoginAt ? s.lastLoginAt.toISOString() : null,
      completed_count: completed,
      percentage,
      device_id: s.boundDeviceId,
      device_info: s.boundDeviceLabel,
      device_locked_at: s.boundAt ? s.boundAt.toISOString() : null,
      is_locked: s.boundDeviceId !== null,
      is_exempt: s.isExempt === 1,
      synced_at: nowIso,
    };
  });
  // The upsert POST runs in the privileged host handler, not here:
  // actions sit behind the platform egress proxy, which covers
  // simple GET reads (the health check and table probe above) but
  // resets non-GET writes — that was the "HTTP network error"
  // (ECONNRESET) Faiz hit on 2026-12-07 with a correct table, URL
  // and key. See server/src/privileged.ts.
  let upsertStatus = 0;
  let upsertDetail = "";
  try {
    const result = await ctx.executePrivileged(
      privileged.upsertSupabaseStudents,
      { baseUrl: base, apiKey: key, rowsJson: JSON.stringify(payload) },
    );
    upsertStatus = result.status;
    upsertDetail = result.detail.replaceAll(key, "[key]").slice(0, 200);
  } catch (err) {
    upsertStatus = 0;
    // Surface the underlying failure (never the key) so a failed
    // write is diagnosable instead of a bare "network error".
    upsertDetail = (
      err instanceof Error ? err.message : String(err)
    )
      .replaceAll(key, "[key]")
      .slice(0, 200);
  }
  if (upsertStatus >= 200 && upsertStatus < 300) {
    return done({
      configured: true,
      reachable: true,
      status: "synced",
      synced: payload.length,
      totalStudents: students.length,
      message: `Synced ${payload.length} student profiles to Supabase (table: stc_students).`,
    });
  }
  if (upsertStatus === 401 || upsertStatus === 403) {
    return done({
      configured: true,
      reachable: true,
      status: "rls-denied",
      synced: 0,
      totalStudents: students.length,
      message:
        "Supabase refused the write — the stc_students table's policies do not allow the publishable key to write yet. Run the setup SQL (it adds the policies), then press Sync again.",
      sql: SUPABASE_STUDENTS_SQL,
    });
  }
  return done({
    configured: true,
    reachable: true,
    status: "error",
    synced: 0,
    totalStudents: students.length,
    message: `The Supabase sync failed (HTTP ${upsertStatus || "network error"}). ${upsertDetail}`.trim(),
  });
}

export const Actions = {
  adminLogin: defineAction({
    description:
      "Checks the admin username and password for the Admin Control Panel login gate, server-side; returns ok=true only for the admin account.",
    request: z.object({
      username: z.string().min(1).max(60),
      password: z.string().min(1).max(200),
    }),
    response: adminLoginResponse,
    handler: async (_ctx, args): Promise<z.infer<typeof adminLoginResponse>> => {
      const u = args.username.trim().toLowerCase();
      if (u === ADMIN_USERNAME && args.password === ADMIN_PASSWORD) {
        return { ok: true, username: u };
      }
      return { ok: false, username: null };
    },
  }),

  listStudents: defineAction({
    description:
      "Returns every student registered in the Admin Control Panel's student registrar, oldest first, with the password the admin assigned, registration date, last sign-in time and how many times each student has signed in.",
    request: z.object({}),
    response: listStudentsResponse,
    handler: async (ctx): Promise<z.infer<typeof listStudentsResponse>> => {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.students)
        .orderBy(asc(schema.students.id));
      const logs = await db
        .select({ username: schema.loginLogs.username })
        .from(schema.loginLogs);
      const counts = countLoginsByUsername(logs);
      return {
        students: rows.map((r) =>
          toStudentItem(r, counts.get(r.username.toLowerCase()) ?? 0),
        ),
      };
    },
  }),

  getAdminStats: defineAction({
    description:
      "Returns the Admin Control Panel's overview numbers: total registered students, how many distinct users have ever signed in (Total Logins — one user signing in repeatedly counts once), distinct users signed in today and in the last 7 days, active vs never-logged-in students, students registered this month, the summed per-user assignment completions, today's summed per-user active time, and the single-device lock counts (accounts bound to a device vs still ready to bind).",
    request: z.object({ today: dayString.optional() }),
    response: adminStatsResponse,
    handler: async (ctx, args): Promise<z.infer<typeof adminStatsResponse>> => {
      const db = ctx.db<typeof schema>();
      const students = await db.select().from(schema.students);
      const logs = await db.select().from(schema.loginLogs);
      const perUserDone = await db
        .select({ taskKey: schema.userTaskProgress.taskKey })
        .from(schema.userTaskProgress);
      const daily = await db.select().from(schema.userDailyActivity);
      const now = new Date();
      const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      );
      const weekAgo = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);
      const active = students.filter((s) => s.lastLoginAt !== null).length;
      // Login headline numbers count distinct users (lower-cased
      // login username), never raw sign-in events — see header note.
      const distinctUsers = (rows: typeof logs) =>
        new Set(rows.map((l) => l.username.toLowerCase())).size;
      return {
        totalStudents: students.length,
        totalLogins: distinctUsers(logs),
        loginsToday: distinctUsers(
          logs.filter((l) => l.at >= startOfToday),
        ),
        loginsThisWeek: distinctUsers(logs.filter((l) => l.at >= weekAgo)),
        activeStudents: active,
        neverLoggedIn: students.length - active,
        newThisMonth: students.filter(
          (s) =>
            s.createdAt.getFullYear() === now.getFullYear() &&
            s.createdAt.getMonth() === now.getMonth(),
        ).length,
        assignmentsDoneByUsers: perUserDone.length,
        activeTodaySeconds: args.today
          ? daily
              .filter((d) => d.day === args.today)
              .reduce((sum, d) => sum + d.activeSeconds, 0)
          : 0,
        // Exempt accounts (TaskFlow import) are "Multi-Device
        // (Unrestricted)" like admin-role ones: they count as
        // neither bound nor ready-to-bind.
        devicesBound: students.filter(
          (s) =>
            s.role !== "admin" &&
            s.isExempt !== 1 &&
            s.boundDeviceId !== null,
        ).length,
        devicesReady: students.filter(
          (s) =>
            s.role !== "admin" &&
            s.isExempt !== 1 &&
            s.boundDeviceId === null,
        ).length,
      };
    },
  }),

  addStudent: defineAction({
    description:
      "Registers a new student from the Admin Control Panel (full name, unique username, admin-assigned password, account role — student / mentor / admin from the Register New Student form's Account Role dropdown — and an optional phone) and returns the saved record.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      username: z.string().trim().min(1).max(40),
      password: z.string().min(1).max(100),
      role: z.enum(["student", "mentor", "admin"]).optional(),
      phone: z.string().trim().max(30).optional(),
      course: z.string().trim().max(80).optional(),
    }),
    response: studentSavedResponse,
    handler: async (ctx, args): Promise<z.infer<typeof studentSavedResponse>> => {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.students);
      const wanted = args.username.toLowerCase();
      if (existing.some((s) => s.username.toLowerCase() === wanted)) {
        throw new Error(
          "This username is already taken by another student — please choose a different username.",
        );
      }
      const inserted = await db
        .insert(schema.students)
        .values({
          name: args.name,
          username: args.username,
          password: args.password,
          role: args.role ?? "student",
          phone: args.phone ? args.phone : null,
          course: args.course ? args.course : null,
        })
        .returning();
      const row = inserted[0];
      if (!row) throw new Error("The student could not be saved.");
      ctx.invalidateQueries();
      return { ok: true as const, student: toStudentItem(row) };
    },
  }),

  seedMentorSirMukesh: defineAction({
    description:
      "One-time seed Faiz asked for (2026-12-03): registers Sir Mukesh — the portal's mentor — in the students table with the Instructor / Mentor account role, so the Admin panel's Registered Students header counts 1 Mentor. The record's password is a random value generated on the server at seed time (no usable credential ships in source); the admin can read it in the students table or replace it via Edit Student. Idempotent: if a record with username \"mukesh\" already exists (or Faiz edited/renamed it), nothing is inserted or changed.",
    request: z.object({}),
    response: seedNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof seedNotesResponse>> => {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.students);
      if (existing.some((s) => s.username.toLowerCase() === "mukesh")) {
        return { ok: true as const, seeded: false };
      }
      await db.insert(schema.students).values({
        name: "Sir Mukesh",
        username: "mukesh",
        password: `mentor-${crypto.randomUUID()}`,
        role: "mentor",
        phone: null,
        course: null,
      });
      ctx.invalidateQueries();
      return { ok: true as const, seeded: true };
    },
  }),

  importTaskflowProfiles: defineAction({
    description:
      "One-time import Faiz asked for (2026-12-07: \"yah profiles bnane hn or supabase m store krne hn\") of the 67 user profiles from his TaskFlow Pro backup (taskflow_admin_database_backup_2026-12-07.json) into Registered Students. Each profile is registered with the SAME username/password as the backup so the user can sign in with them, with the backup's role (admin stays admin, instructor becomes STC's mentor role, student stays student), name, created date, last login, completed count/percentage (kept as imported numbers — the backup has counts, not which assignments were done, so no per-task progress is invented), device lock (deviceId / deviceInfo / deviceLockedAt, only when the backup says the account is locked) and exempt status preserved. MERGE RULE: a username that already exists in STC (case-insensitive) is SKIPPED and its record is never overwritten — existing STC students and the separate STC admin portal login (admin/admin123, which is not a students-table record) are untouched. Idempotent: running it again imports nothing new. The profiles live in the app's own database; setupTaskflowSupabase / syncProfilesToSupabase copy them into Faiz's Supabase project as a synced backup.",
    request: z.object({
      users: z.array(taskflowUserSchema).min(1).max(500),
    }),
    response: importTaskflowResponse,
    handler: async (
      ctx,
      args,
    ): Promise<z.infer<typeof importTaskflowResponse>> => {
      const result = await importTaskflowUsers(ctx, args.users);
      ctx.invalidateQueries();
      return { ok: true as const, ...result };
    },
  }),

  updateStudent: defineAction({
    description:
      "Edits one registered student's record from the Admin Control Panel (including the account role); a blank password keeps the student's existing password.",
    request: z.object({
      id: z.number().int().positive(),
      name: z.string().trim().min(1).max(80),
      username: z.string().trim().min(1).max(40),
      password: z.string().max(100).optional(),
      role: z.enum(["student", "mentor", "admin"]).optional(),
      phone: z.string().trim().max(30).optional(),
      course: z.string().trim().max(80).optional(),
    }),
    response: studentSavedResponse,
    handler: async (ctx, args): Promise<z.infer<typeof studentSavedResponse>> => {
      const db = ctx.db<typeof schema>();
      const all = await db.select().from(schema.students);
      const current = all.find((s) => s.id === args.id);
      if (!current) throw new Error("This student record was not found.");
      const wanted = args.username.toLowerCase();
      if (
        all.some(
          (s) => s.id !== args.id && s.username.toLowerCase() === wanted,
        )
      ) {
        throw new Error(
          "This username is already taken by another student — please choose a different username.",
        );
      }
      const updated = await db
        .update(schema.students)
        .set({
          name: args.name,
          username: args.username,
          password: args.password ? args.password : current.password,
          role: args.role ?? current.role ?? "student",
          phone: args.phone ? args.phone : null,
          // The Course field left the forms (Faiz, 2026-12-05: only
          // one course — Web Development — so the option was removed);
          // an edit that omits course keeps the stored value instead
          // of wiping it.
          course:
            args.course === undefined
              ? current.course
              : args.course
                ? args.course
                : null,
        })
        .where(eq(schema.students.id, args.id))
        .returning();
      const row = updated[0];
      if (!row) throw new Error("The student could not be saved.");
      const logs = await db
        .select({ username: schema.loginLogs.username })
        .from(schema.loginLogs);
      const counts = countLoginsByUsername(logs);
      ctx.invalidateQueries();
      return {
        ok: true as const,
        student: toStudentItem(
          row,
          counts.get(row.username.toLowerCase()) ?? 0,
        ),
      };
    },
  }),

  setStudentAdvanceAccess: defineAction({
    description:
      "Admin selects which students may see the Advance (Python) section (Sir Mukesh, 2026-12-21). Turning it on for a student lets that student open the Advance portal; everyone else never sees it. Default off for every student.",
    request: z.object({
      id: z.number().int().positive(),
      enabled: z.boolean(),
    }),
    response: studentSavedResponse,
    handler: async (ctx, args): Promise<z.infer<typeof studentSavedResponse>> => {
      const db = ctx.db<typeof schema>();
      const updated = await db
        .update(schema.students)
        .set({ advanceAccess: args.enabled ? 1 : 0 })
        .where(eq(schema.students.id, args.id))
        .returning();
      const row = updated[0];
      if (!row) throw new Error("This student record was not found.");
      ctx.invalidateQueries();
      return { ok: true as const, student: toStudentItem(row) };
    },
  }),

  changeStudentPassword: defineAction({
    description:
      "Lets a signed-in student change their own portal password from the student dashboard's Profile & Security view (Faiz, 2026-12-04: item 3 — \"student apna password khud change kar sake\"). The current password must match the registered record; the new password then replaces it, and the student signs in with the new password from then on (the admin sees the updated password in the students table, as with any admin-assigned password). Open sign-ins (no registered student record) have no account password to change and are rejected.",
    request: z.object({
      username: z.string().trim().min(1).max(60),
      currentPassword: z.string().min(1).max(200),
      newPassword: z
        .string()
        .min(4, "The new password must be at least 4 characters long.")
        .max(100),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const wanted = normalizeUsername(args.username);
      const all = await db.select().from(schema.students);
      const match = all.find(
        (s) => normalizeUsername(s.username) === wanted,
      );
      if (!match) {
        throw new Error("This student account was not found.");
      }
      if (match.password !== args.currentPassword) {
        throw new Error("The current password is incorrect.");
      }
      if (args.newPassword === args.currentPassword) {
        throw new Error(
          "The new password must be different from the current password.",
        );
      }
      await db
        .update(schema.students)
        .set({ password: args.newPassword })
        .where(eq(schema.students.id, match.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteStudent: defineAction({
    description:
      "Removes one registered student from the Admin Control Panel's registrar. The shared assignment progress is not touched.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.students)
        .where(eq(schema.students.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  resetStudentDeviceLock: defineAction({
    description:
      "Clears one registered student's single-device lock in the Admin Control Panel: the account goes back to \"Ready to Bind\" and binds itself to the device of its next successful portal sign-in. Nothing else about the record changes.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.students)
        .set({
          boundDeviceId: null,
          boundDeviceLabel: null,
          boundAt: null,
        })
        .where(eq(schema.students.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  bindStudentDevice: defineAction({
    description:
      "Binds one registered student to a device by the admin's own hand in the Admin Control Panel (Faiz: \"user phala bind ho admin us ko unlock or bind kar saka\"): the admin passes the device id + label of the system the account should be locked to — in practice the browser the admin is using right now, e.g. the student's own lab system with the admin panel open on it — and from then on that account signs in only from that device, exactly as if it had bound itself there on its first sign-in. Admin-role accounts are never bound and are skipped. An already-bound account is re-bound to the given device.",
    request: z.object({
      id: z.number().int().positive(),
      deviceId: z.string().trim().min(1).max(80),
      deviceLabel: z.string().trim().max(120).optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.students)
        .where(eq(schema.students.id, args.id));
      const student = rows[0];
      if (student && student.role !== "admin" && student.isExempt !== 1) {
        await db
          .update(schema.students)
          .set({
            boundDeviceId: args.deviceId,
            boundDeviceLabel: args.deviceLabel ? args.deviceLabel : null,
            boundAt: new Date(),
          })
          .where(eq(schema.students.id, args.id));
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  resetAllDeviceLocks: defineAction({
    description:
      "Clears the single-device lock of every registered student in the Admin Control Panel (the original admin's Reset All Locks): every account goes back to \"Ready to Bind\" and re-binds on its next successful portal sign-in. Student records themselves are not touched.",
    request: z.object({}),
    response: okResponse,
    handler: async (ctx): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.update(schema.students).set({
        boundDeviceId: null,
        boundDeviceLabel: null,
        boundAt: null,
      });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  studentLogin: defineAction({
    description:
      "Checks the student portal sign-in against the registered students: a matching username/password signs that student in (recording the login and opening an activity session), no registered students yet keeps the portal's open sign-in, and a mismatch is rejected. New students are created only by the admin (Add New Student) — there is no self-signup. A repeat sign-in by the same username within two minutes of the previous one is the same login episode and is not recorded a second time, so the admin's login counts always match the sign-ins that really happened. Single-device lock: an unbound account binds itself to the signing-in browser's device id on success; a bound account signing in from a different device is refused with mode \"locked\" until the admin resets its lock. Admin-role accounts are never bound or blocked.",
    request: z.object({
      username: z.string().trim().min(1).max(60),
      password: z.string().min(1).max(200),
      // The signing-in browser's device id + human-readable label,
      // for the single-device lock. Optional so older clients still
      // sign in (they simply never bind or get blocked).
      deviceId: z.string().trim().max(80).optional(),
      deviceLabel: z.string().trim().max(120).optional(),
    }),
    response: studentLoginResponse,
    handler: async (ctx, args): Promise<z.infer<typeof studentLoginResponse>> => {
      const db = ctx.db<typeof schema>();
      // One login episode = one row in the login log. If this same
      // username already has a sign-in recorded in the last two
      // minutes, a repeat (double submit, a second tab signing in, a
      // bounce straight back to the login screen) is that same login:
      // it still signs in and opens its session below, but it adds no
      // second row — otherwise the admin's Total Logins and the
      // student's own "N dafa" count show 2 for what was really one
      // login (Faiz, 2026-12-03: "uper student login 2 da raha ha
      // neecha 1 ha ya set karo" — the two recorded sign-ins were 26
      // seconds apart, inside the single minute his Last Login
      // showed). A sign-in two or more minutes after the previous
      // one counts as a new login, as before.
      const LOGIN_EPISODE_MS = 2 * 60 * 1000;
      const recordLogin = async (
        username: string,
        name: string,
        at: Date,
      ): Promise<void> => {
        const key = username.toLowerCase();
        const logs = await db
          .select({
            username: schema.loginLogs.username,
            at: schema.loginLogs.at,
          })
          .from(schema.loginLogs)
          .orderBy(desc(schema.loginLogs.id));
        const last = logs.find((l) => l.username.toLowerCase() === key);
        if (last && at.getTime() - last.at.getTime() < LOGIN_EPISODE_MS) {
          return;
        }
        await db.insert(schema.loginLogs).values({ username, name, at });
      };
      const all = await db.select().from(schema.students);
      if (all.length === 0) {
        // Open sign-in (no students registered yet) is still a login:
        // record it too, so the admin's login counts show every
        // sign-in that ever happened on the portal — and open its
        // activity session like any other sign-in.
        const now = new Date();
        await recordLogin(args.username, args.username, now);
        const session = await db
          .insert(schema.userSessions)
          .values({
            username: normalizeUsername(args.username),
            name: args.username,
            startedAt: now,
            lastSeenAt: now,
          })
          .returning();
        ctx.invalidateQueries();
        return {
          ok: true,
          mode: "open" as const,
          name: args.username,
          username: args.username,
          sessionId: session[0]?.id ?? null,
          advanceAccess: false,
        };
      }
      const wanted = args.username.toLowerCase();
      const match = all.find(
        (s) =>
          s.username.toLowerCase() === wanted && s.password === args.password,
      );
      if (!match) {
        return {
          ok: false,
          mode: "invalid" as const,
          name: null,
          username: null,
          sessionId: null,
          advanceAccess: false,
        };
      }
      const now = new Date();
      // Single-device lock. Admin-role accounts sign in from any
      // system and never bind; exempt accounts (the TaskFlow
      // import's isExempt — "Multi-Device (Unrestricted)") are the
      // same. Any other account: if it is already
      // bound and this sign-in carries a DIFFERENT device id, refuse
      // it (mode "locked") — nothing is recorded and no session
      // opens, exactly like the original portal's device lock. If it
      // is not bound yet and this sign-in carries a device id, bind
      // it now: this device becomes the account's one system.
      if (match.role !== "admin" && match.isExempt !== 1) {
        if (
          match.boundDeviceId !== null &&
          args.deviceId &&
          args.deviceId !== match.boundDeviceId
        ) {
          return {
            ok: false,
            mode: "locked" as const,
            name: null,
            username: null,
            sessionId: null,
            advanceAccess: false,
          };
        }
        if (match.boundDeviceId === null && args.deviceId) {
          await db
            .update(schema.students)
            .set({
              boundDeviceId: args.deviceId,
              boundDeviceLabel: args.deviceLabel
                ? args.deviceLabel
                : null,
              boundAt: now,
            })
            .where(eq(schema.students.id, match.id));
        }
      }
      await db
        .update(schema.students)
        .set({ lastLoginAt: now })
        .where(eq(schema.students.id, match.id));
      await recordLogin(match.username, match.name, now);
      const session = await db
        .insert(schema.userSessions)
        .values({
          username: normalizeUsername(match.username),
          name: match.name,
          startedAt: now,
          lastSeenAt: now,
        })
        .returning();
      ctx.invalidateQueries();
      return {
        ok: true,
        mode: "student" as const,
        name: match.name,
        username: match.username,
        sessionId: session[0]?.id ?? null,
        advanceAccess:
          (match.advanceAccess ?? 0) === 1 || match.role === "admin",
      };
    },
  }),

  heartbeatSession: defineAction({
    description:
      "Records that a signed-in student's dashboard is still open: moves the session's last-seen time forward and adds the elapsed seconds (capped per heartbeat) to that student's active time for their own local day, returning today's and the all-time active totals.",
    request: z.object({
      sessionId: z.number().int().positive(),
      username: z.string().trim().min(1).max(60),
      day: dayString,
    }),
    response: heartbeatResponse,
    handler: async (ctx, args): Promise<z.infer<typeof heartbeatResponse>> => {
      const db = ctx.db<typeof schema>();
      const username = normalizeUsername(args.username);
      const sessions = await db
        .select()
        .from(schema.userSessions)
        .where(eq(schema.userSessions.id, args.sessionId));
      const session = sessions[0];
      const now = new Date();
      if (session && session.username === username && !session.endedAt) {
        // Cap one heartbeat's credit at 120 seconds: the dashboard
        // beats every ~45s while visible, so a hidden tab, a sleeping
        // laptop or a long gap between beats can never inflate the
        // day's active time.
        const elapsed = Math.max(
          0,
          Math.min(
            120,
            Math.floor((now.getTime() - session.lastSeenAt.getTime()) / 1000),
          ),
        );
        if (elapsed > 0) {
          const existing = await db
            .select()
            .from(schema.userDailyActivity)
            .where(
              and(
                eq(schema.userDailyActivity.username, username),
                eq(schema.userDailyActivity.day, args.day),
              ),
            );
          if (existing[0]) {
            await db
              .update(schema.userDailyActivity)
              .set({
                activeSeconds: existing[0].activeSeconds + elapsed,
              })
              .where(
                and(
                  eq(schema.userDailyActivity.username, username),
                  eq(schema.userDailyActivity.day, args.day),
                ),
              );
          } else {
            await db.insert(schema.userDailyActivity).values({
              username,
              day: args.day,
              activeSeconds: elapsed,
            });
          }
        }
        await db
          .update(schema.userSessions)
          .set({ lastSeenAt: now })
          .where(eq(schema.userSessions.id, args.sessionId));
      }
      const daily = await db
        .select()
        .from(schema.userDailyActivity)
        .where(eq(schema.userDailyActivity.username, username));
      return {
        ok: true as const,
        todayActiveSeconds:
          daily.find((d) => d.day === args.day)?.activeSeconds ?? 0,
        totalActiveSeconds: daily.reduce((sum, d) => sum + d.activeSeconds, 0),
      };
    },
  }),

  endSession: defineAction({
    description:
      "Closes a student's activity session on Logout, stamping its end time; the active seconds up to the last heartbeat are already recorded.",
    request: z.object({ sessionId: z.number().int().positive() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.userSessions)
        .set({ endedAt: new Date() })
        .where(eq(schema.userSessions.id, args.sessionId));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  getUserHistory: defineAction({
    description:
      "Returns the Admin Portal's per-user history: for every registered student (and any login name with recorded activity), how many assignments that user has completed with a per-category breakdown and recent assignment events, their sign-in count, and their tracked active time today, over the last 7 days, in total and day by day.",
    request: z.object({ today: dayString }),
    response: userHistoryResponse,
    handler: async (ctx, args): Promise<z.infer<typeof userHistoryResponse>> => {
      const db = ctx.db<typeof schema>();
      const students = await db
        .select()
        .from(schema.students)
        .orderBy(asc(schema.students.id));
      const logs = await db
        .select()
        .from(schema.loginLogs)
        .orderBy(desc(schema.loginLogs.id));
      const progress = await db.select().from(schema.userTaskProgress);
      const history = await db
        .select()
        .from(schema.taskHistory)
        .orderBy(desc(schema.taskHistory.id))
        .limit(1000);
      const daily = await db.select().from(schema.userDailyActivity);
      const shared = await db
        .select({ taskKey: schema.taskProgress.taskKey })
        .from(schema.taskProgress);

      // The seven-day window ending on the admin's own today.
      const [y = 1970, m = 1, d = 1] = args.today.split("-").map(Number);
      const weekStart = new Date(y, m - 1, d - 6);
      const weekStartDay = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, "0")}-${String(weekStart.getDate()).padStart(2, "0")}`;

      const names = new Map<string, string>();
      const registered = new Set<string>();
      for (const s of students) {
        const key = normalizeUsername(s.username);
        names.set(key, s.name);
        registered.add(key);
      }
      for (const log of logs) {
        const key = normalizeUsername(log.username);
        if (!names.has(key)) names.set(key, log.name);
      }
      const usernames = new Set<string>(names.keys());
      for (const row of progress) usernames.add(row.username);
      for (const row of daily) usernames.add(row.username);
      for (const row of history) usernames.add(row.username);

      const users: z.infer<typeof userHistoryItem>[] = [...usernames].map(
        (username) => {
          const doneKeys = progress
            .filter((p) => p.username === username)
            .map((p) => p.taskKey)
            .filter((k) => VALID_KEYS.has(k));
          const doneSet = new Set(doneKeys);
          const byCategory = CATALOG.map((cat) => ({
            categoryId: cat.id,
            title: cat.title,
            done: cat.tasks.filter((t) => doneSet.has(t.key)).length,
            total: cat.tasks.length,
          })).filter((c) => c.done > 0);
          const userLogs = logs.filter(
            (l) => normalizeUsername(l.username) === username,
          );
          const userDaily = daily
            .filter((r) => r.username === username)
            .sort((a, b) => (a.day < b.day ? 1 : -1));
          const studentRow = students.find(
            (s) => normalizeUsername(s.username) === username,
          );
          return {
            username,
            name: names.get(username) ?? username,
            registered: registered.has(username),
            assignmentsDone: doneSet.size,
            assignmentsTotal: TOTAL_TASKS,
            assignmentsPct:
              TOTAL_TASKS > 0
                ? Math.round((doneSet.size / TOTAL_TASKS) * 100)
                : 0,
            byCategory,
            recentTasks: history
              .filter((h) => h.username === username)
              .slice(0, 10)
              .map((h) => ({
                taskKey: h.taskKey,
                taskName: h.taskName,
                categoryTitle: h.categoryTitle,
                action: h.action,
                at: h.at.toISOString(),
              })),
            loginCount: userLogs.length,
            lastLoginAt: studentRow?.lastLoginAt
              ? studentRow.lastLoginAt.toISOString()
              : userLogs[0]
                ? userLogs[0].at.toISOString()
                : null,
            activeTodaySeconds:
              userDaily.find((r) => r.day === args.today)?.activeSeconds ?? 0,
            activeLast7DaysSeconds: userDaily
              .filter((r) => r.day >= weekStartDay && r.day <= args.today)
              .reduce((sum, r) => sum + r.activeSeconds, 0),
            activeTotalSeconds: userDaily.reduce(
              (sum, r) => sum + r.activeSeconds,
              0,
            ),
            daily: userDaily.slice(0, 7).map((r) => ({
              day: r.day,
              activeSeconds: r.activeSeconds,
            })),
            recentLogins: userLogs.slice(0, 10).map((l) => ({
              at: l.at.toISOString(),
            })),
          };
        },
      );
      // Most assignments first, then most recently active — the
      // students the admin most likely wants to check float to the top.
      users.sort(
        (a, b) =>
          b.assignmentsDone - a.assignmentsDone ||
          b.activeTotalSeconds - a.activeTotalSeconds ||
          a.name.localeCompare(b.name),
      );
      return { users, sharedCompleted: shared.length, totalTasks: TOTAL_TASKS };
    },
  }),

  listLoginLogs: defineAction({
    description:
      "Returns the most recent successful student sign-ins (name, username, time) for the Admin Control Panel's Login Activity view, plus how many distinct users have ever signed in (repeat sign-ins by one user count once).",
    request: z.object({
      limit: z.number().int().min(1).max(500).optional(),
    }),
    response: loginLogsResponse,
    handler: async (ctx, args): Promise<z.infer<typeof loginLogsResponse>> => {
      const db = ctx.db<typeof schema>();
      const all = await db
        .select({ username: schema.loginLogs.username })
        .from(schema.loginLogs);
      const rows = await db
        .select()
        .from(schema.loginLogs)
        .orderBy(desc(schema.loginLogs.id))
        .limit(args.limit ?? 100);
      return {
        logs: rows.map((r) => ({
          id: r.id,
          username: r.username,
          name: r.name,
          at: r.at.toISOString(),
        })),
        total: new Set(all.map((r) => r.username.toLowerCase())).size,
      };
    },
  }),

  getCatalog: defineAction({
    description:
      "Returns the STC Developers assignment catalog (315 tasks in 9 categories — the original 243 plus 24 HTML ADVANCE, 24 CSS ADVANCE and 24 JS ADVANCE assignments) plus the keys of tasks already marked completed. When the signed-in student's username is supplied, myCompletedKeys carries THAT student's own completed keys, so each student's dashboard progress is separate; completedKeys remains the portal's shared progress for context.",
    request: z.object({
      username: z.string().trim().max(60).optional(),
    }),
    response: catalogResponse,
    handler: async (ctx, args): Promise<z.infer<typeof catalogResponse>> => {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.taskProgress)
        .where(eq(schema.taskProgress.completed, 1));
      const completedKeys = rows
        .map((r) => r.taskKey)
        .filter((k) => VALID_KEYS.has(k));
      let myCompletedKeys = completedKeys;
      if (args.username) {
        const mine = await db
          .select()
          .from(schema.userTaskProgress)
          .where(
            eq(
              schema.userTaskProgress.username,
              normalizeUsername(args.username),
            ),
          );
        myCompletedKeys = mine
          .map((r) => r.taskKey)
          .filter((k) => VALID_KEYS.has(k));
      }
      return {
        categories: CATALOG,
        total: TOTAL_TASKS,
        completedKeys,
        myCompletedKeys,
        filePaths: ALL_FILE_PATHS,
      };
    },
  }),

  getTaskFile: defineAction({
    description:
      "Returns one bundled assignment file prepared for the in-app viewer: HTML with its own stylesheet, script and image files inlined, or a plain-text file wrapped in a simple reading page.",
    request: z.object({ path: z.string().min(1).max(300) }),
    response: taskFileResponse,
    handler: async (_ctx, args): Promise<z.infer<typeof taskFileResponse>> => {
      const content = ALL_TEXT_FILES[args.path];
      if (content === undefined) {
        throw new Error(`Assignment file not found: ${args.path}`);
      }
      const name = args.path.split("/").pop() ?? args.path;
      const html = args.path.toLowerCase().endsWith(".txt")
        ? wrapTextFile(name, content)
        : inlineLocalReferences(args.path, content);
      return { path: args.path, name, html };
    },
  }),

  getTaskFileSource: defineAction({
    description:
      "Returns the raw source of one bundled assignment file so the browser can download it, like the original portal's per-card download button.",
    request: z.object({ path: z.string().min(1).max(300) }),
    response: taskFileSourceResponse,
    handler: async (
      _ctx,
      args,
    ): Promise<z.infer<typeof taskFileSourceResponse>> => {
      const content = ALL_TEXT_FILES[args.path];
      if (content === undefined) {
        throw new Error(`Assignment file not found: ${args.path}`);
      }
      const name = args.path.split("/").pop() ?? args.path;
      return {
        name,
        // The downloaded file carries no floating "Download File"
        // button either (see stripFloatingDownloadButton).
        content: stripFloatingDownloadButton(content),
        mime: args.path.toLowerCase().endsWith(".txt")
          ? "text/plain;charset=utf-8"
          : "text/html;charset=utf-8",
      };
    },
  }),

  seedHtmlNotes: defineAction({
    description:
      "Stores Faiz's supplied HTML notes PDF (35 pages) as an owned blob if it is not stored yet, so the roadmap's notes viewer can serve it.",
    request: z.object({}),
    response: seedNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof seedNotesResponse>> => {
      const existing = await ctx.blobs.head(HTML_NOTES_BLOB_KEY);
      if (existing) return { ok: true as const, seeded: false };
      const bytes = Buffer.from(HTML_NOTES_PDF_BASE64, "base64");
      await ctx.blobs.put(HTML_NOTES_BLOB_KEY, bytes, {
        contentType: "application/pdf",
      });
      return { ok: true as const, seeded: true };
    },
  }),

  getHtmlNotes: defineAction({
    description:
      "Returns the stored HTML notes PDF's URL and metadata for the Learning Roadmap notes viewer, or available=false when it has not been seeded yet.",
    request: z.object({}),
    response: htmlNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof htmlNotesResponse>> => {
      const head = await ctx.blobs.head(HTML_NOTES_BLOB_KEY);
      if (!head) {
        return { available: false, url: null, ...HTML_NOTES_META };
      }
      const url = await ctx.blobs.getUrl(HTML_NOTES_BLOB_KEY);
      return { available: true, url, ...HTML_NOTES_META };
    },
  }),

  seedCssNotes: defineAction({
    description:
      "Stores Faiz's supplied CSS notes PDF (42 pages) as an owned blob if it is not stored yet, so the roadmap's notes viewer can serve it.",
    request: z.object({}),
    response: seedNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof seedNotesResponse>> => {
      const existing = await ctx.blobs.head(CSS_NOTES_BLOB_KEY);
      if (existing) return { ok: true as const, seeded: false };
      const bytes = Buffer.from(CSS_NOTES_PDF_BASE64, "base64");
      await ctx.blobs.put(CSS_NOTES_BLOB_KEY, bytes, {
        contentType: "application/pdf",
      });
      return { ok: true as const, seeded: true };
    },
  }),

  getCssNotes: defineAction({
    description:
      "Returns the stored CSS notes PDF's URL and metadata for the Learning Roadmap notes viewer, or available=false when it has not been seeded yet.",
    request: z.object({}),
    response: htmlNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof htmlNotesResponse>> => {
      const head = await ctx.blobs.head(CSS_NOTES_BLOB_KEY);
      if (!head) {
        return { available: false, url: null, ...CSS_NOTES_META };
      }
      const url = await ctx.blobs.getUrl(CSS_NOTES_BLOB_KEY);
      return { available: true, url, ...CSS_NOTES_META };
    },
  }),

  seedJsNotes: defineAction({
    description:
      "Stores Faiz's supplied JavaScript notes PDF (33 pages) as an owned blob if it is not stored yet, so the roadmap's notes viewer can serve it.",
    request: z.object({}),
    response: seedNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof seedNotesResponse>> => {
      const existing = await ctx.blobs.head(JS_NOTES_BLOB_KEY);
      if (existing) return { ok: true as const, seeded: false };
      const bytes = Buffer.from(JS_NOTES_PDF_BASE64, "base64");
      await ctx.blobs.put(JS_NOTES_BLOB_KEY, bytes, {
        contentType: "application/pdf",
      });
      return { ok: true as const, seeded: true };
    },
  }),

  getJsNotes: defineAction({
    description:
      "Returns the stored JavaScript notes PDF's URL and metadata for the Learning Roadmap notes viewer, or available=false when it has not been seeded yet.",
    request: z.object({}),
    response: htmlNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof htmlNotesResponse>> => {
      const head = await ctx.blobs.head(JS_NOTES_BLOB_KEY);
      if (!head) {
        return { available: false, url: null, ...JS_NOTES_META };
      }
      const url = await ctx.blobs.getUrl(JS_NOTES_BLOB_KEY);
      return { available: true, url, ...JS_NOTES_META };
    },
  }),

  seedPhpNotes: defineAction({
    description:
      "Stores Faiz's supplied PHP notes PDF (109 pages, 29 topics) as an owned blob if it is not stored yet, so the roadmap's notes viewer can serve it.",
    request: z.object({}),
    response: seedNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof seedNotesResponse>> => {
      const existing = await ctx.blobs.head(PHP_NOTES_BLOB_KEY);
      if (existing) return { ok: true as const, seeded: false };
      const bytes = Buffer.from(PHP_NOTES_PDF_BASE64, "base64");
      await ctx.blobs.put(PHP_NOTES_BLOB_KEY, bytes, {
        contentType: "application/pdf",
      });
      return { ok: true as const, seeded: true };
    },
  }),

  getPhpNotes: defineAction({
    description:
      "Returns the stored PHP notes PDF's URL and metadata for the Learning Roadmap notes viewer, or available=false when it has not been seeded yet.",
    request: z.object({}),
    response: htmlNotesResponse,
    handler: async (ctx): Promise<z.infer<typeof htmlNotesResponse>> => {
      const head = await ctx.blobs.head(PHP_NOTES_BLOB_KEY);
      if (!head) {
        return { available: false, url: null, ...PHP_NOTES_META };
      }
      const url = await ctx.blobs.getUrl(PHP_NOTES_BLOB_KEY);
      return { available: true, url, ...PHP_NOTES_META };
    },
  }),

  setTaskProgress: defineAction({
    description:
      "Marks one catalog task completed or pending and persists the change; when the acting student's login username is supplied, the change is also recorded in that student's own per-user progress and assignment history for the admin's User History view.",
    request: z.object({
      taskKey: z.string().min(1),
      completed: z.boolean(),
      username: z.string().trim().max(60).optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      if (!VALID_KEYS.has(args.taskKey)) {
        throw new Error(`Unknown task key: ${args.taskKey}`);
      }
      const db = ctx.db<typeof schema>();
      if (args.completed) {
        await db
          .insert(schema.taskProgress)
          .values({
            taskKey: args.taskKey,
            completed: 1,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: schema.taskProgress.taskKey,
            set: { completed: 1, updatedAt: new Date() },
          });
      } else {
        await db
          .delete(schema.taskProgress)
          .where(eq(schema.taskProgress.taskKey, args.taskKey));
      }
      // Per-user record: only a real change of THIS student's own
      // state writes a history row, so re-toggling the same state
      // never inflates the student's count or history.
      const actor = args.username ? normalizeUsername(args.username) : "";
      if (actor) {
        const info = TASK_INFO.get(args.taskKey);
        const mine = await db
          .select()
          .from(schema.userTaskProgress)
          .where(
            and(
              eq(schema.userTaskProgress.username, actor),
              eq(schema.userTaskProgress.taskKey, args.taskKey),
            ),
          );
        const alreadyMine = mine.length > 0;
        if (args.completed && !alreadyMine) {
          await db.insert(schema.userTaskProgress).values({
            username: actor,
            taskKey: args.taskKey,
            completedAt: new Date(),
          });
          await db.insert(schema.taskHistory).values({
            username: actor,
            taskKey: args.taskKey,
            taskName: info?.name ?? args.taskKey,
            categoryTitle: info?.categoryTitle ?? null,
            action: "completed",
            at: new Date(),
          });
        } else if (!args.completed && alreadyMine) {
          await db
            .delete(schema.userTaskProgress)
            .where(
              and(
                eq(schema.userTaskProgress.username, actor),
                eq(schema.userTaskProgress.taskKey, args.taskKey),
              ),
            );
          await db.insert(schema.taskHistory).values({
            username: actor,
            taskKey: args.taskKey,
            taskName: info?.name ?? args.taskKey,
            categoryTitle: info?.categoryTitle ?? null,
            action: "pending",
            at: new Date(),
          });
        }
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  resetProgress: defineAction({
    description:
      "Resets completed-task progress back to zero. When the acting student's username is supplied, only THAT student's own progress is reset (their per-user completions are cleared, and the shared store drops only the tasks no other student has completed); without a username, all progress is cleared, including every per-user completion count (the assignment history log itself is kept).",
    request: z.object({
      username: z.string().trim().max(60).optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      if (args.username) {
        const actor = normalizeUsername(args.username);
        const mine = await db
          .select()
          .from(schema.userTaskProgress)
          .where(eq(schema.userTaskProgress.username, actor));
        await db
          .delete(schema.userTaskProgress)
          .where(eq(schema.userTaskProgress.username, actor));
        // The shared store keeps a task only while at least one
        // student still has it completed.
        const remaining = await db
          .select({ taskKey: schema.userTaskProgress.taskKey })
          .from(schema.userTaskProgress);
        const stillDone = new Set(remaining.map((r) => r.taskKey));
        for (const row of mine) {
          if (!stillDone.has(row.taskKey)) {
            await db
              .delete(schema.taskProgress)
              .where(eq(schema.taskProgress.taskKey, row.taskKey));
          }
        }
      } else {
        await db.delete(schema.taskProgress);
        await db.delete(schema.userTaskProgress);
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  importProgress: defineAction({
    description:
      "Restores progress from an uploaded backup file's completed task keys. When the acting student's username is supplied, the backup replaces only THAT student's own progress (and merges those keys into the shared store); without a username it replaces all progress, and the per-user completion counts are cleared rather than guessed, because a backup carries no per-user attribution.",
    request: z.object({
      completedKeys: z.array(z.string()).max(500),
      username: z.string().trim().max(60).optional(),
    }),
    response: z.object({ ok: z.literal(true), imported: z.number() }),
    handler: async (ctx, args) => {
      const keys = [...new Set(args.completedKeys)].filter((k) =>
        VALID_KEYS.has(k),
      );
      const db = ctx.db<typeof schema>();
      const now = new Date();
      if (args.username) {
        const actor = normalizeUsername(args.username);
        await db
          .delete(schema.userTaskProgress)
          .where(eq(schema.userTaskProgress.username, actor));
        if (keys.length > 0) {
          await db.insert(schema.userTaskProgress).values(
            keys.map((k) => ({
              username: actor,
              taskKey: k,
              completedAt: now,
            })),
          );
          const shared = await db
            .select({ taskKey: schema.taskProgress.taskKey })
            .from(schema.taskProgress);
          const sharedSet = new Set(shared.map((r) => r.taskKey));
          const missing = keys.filter((k) => !sharedSet.has(k));
          if (missing.length > 0) {
            await db.insert(schema.taskProgress).values(
              missing.map((k) => ({
                taskKey: k,
                completed: 1,
                updatedAt: now,
              })),
            );
          }
        }
      } else {
        await db.delete(schema.taskProgress);
        await db.delete(schema.userTaskProgress);
        if (keys.length > 0) {
          await db.insert(schema.taskProgress).values(
            keys.map((k) => ({ taskKey: k, completed: 1, updatedAt: now })),
          );
        }
      }
      ctx.invalidateQueries();
      return { ok: true as const, imported: keys.length };
    },
  }),

  getSupabaseConfig: defineAction({
    description:
      "Returns the Supabase setup state for the Admin Portal's Supabase Setup panel: whether a Project URL + anon key have been saved yet, the saved URL, a masked preview of the key (the full key is never returned), when it was saved, the last profile-sync outcome, and the one-time SQL that creates the stc_students table in the Supabase project. The app database stays the working database; Supabase holds a synced backup copy of the registrar.",
    request: z.object({}),
    response: supabaseConfigResponse,
    handler: async (ctx): Promise<z.infer<typeof supabaseConfigResponse>> => {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.supabaseConfig);
      const row = rows[0];
      if (!row || !row.projectUrl) {
        return {
          configured: false,
          projectUrl: null,
          hasAnonKey: false,
          anonKeyPreview: null,
          updatedAt: null,
          lastSyncAt: null,
          lastSyncCount: null,
          lastSyncStatus: null,
          createTableSql: SUPABASE_STUDENTS_SQL,
        };
      }
      const key = row.anonKey ?? "";
      return {
        configured: Boolean(row.projectUrl && key),
        projectUrl: row.projectUrl,
        hasAnonKey: Boolean(key),
        anonKeyPreview: key
          ? `${key.slice(0, 8)}…${key.slice(-4)}`
          : null,
        updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
        lastSyncAt: row.lastSyncAt ? row.lastSyncAt.toISOString() : null,
        lastSyncCount: row.lastSyncCount ?? null,
        lastSyncStatus: row.lastSyncStatus ?? null,
        createTableSql: SUPABASE_STUDENTS_SQL,
      };
    },
  }),

  saveSupabaseConfig: defineAction({
    description:
      "Saves the Supabase Project URL and anon / publishable key the admin pastes in the Admin Portal's Supabase Setup panel (Faiz will create the Supabase project and send / paste its details). The details are stored ready for the connection step; this does not by itself switch the database engine or sync any data.",
    request: z.object({
      projectUrl: z
        .string()
        .trim()
        .min(12, "Please paste the full Supabase Project URL.")
        .max(300),
      anonKey: z
        .string()
        .trim()
        .min(10, "Please paste the full anon / publishable key.")
        .max(600),
    }),
    response: supabaseConfigResponse,
    handler: async (ctx, args): Promise<z.infer<typeof supabaseConfigResponse>> => {
      let parsed: URL;
      try {
        parsed = new URL(args.projectUrl);
      } catch {
        throw new Error(
          "That Project URL is not a valid URL — copy it exactly from Supabase: Project Settings → API → Project URL.",
        );
      }
      if (parsed.protocol !== "https:") {
        throw new Error("The Supabase Project URL must start with https://");
      }
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db.select().from(schema.supabaseConfig);
      if (existing[0]) {
        await db
          .update(schema.supabaseConfig)
          .set({
            projectUrl: args.projectUrl,
            anonKey: args.anonKey,
            updatedAt: now,
          })
          .where(eq(schema.supabaseConfig.id, existing[0].id));
      } else {
        await db.insert(schema.supabaseConfig).values({
          id: 1,
          projectUrl: args.projectUrl,
          anonKey: args.anonKey,
          updatedAt: now,
        });
      }
      ctx.invalidateQueries();
      const prev = existing[0];
      return {
        configured: true,
        projectUrl: args.projectUrl,
        hasAnonKey: true,
        anonKeyPreview: `${args.anonKey.slice(0, 8)}…${args.anonKey.slice(-4)}`,
        updatedAt: now.toISOString(),
        lastSyncAt: prev?.lastSyncAt
          ? prev.lastSyncAt.toISOString()
          : null,
        lastSyncCount: prev?.lastSyncCount ?? null,
        lastSyncStatus: prev?.lastSyncStatus ?? null,
        createTableSql: SUPABASE_STUDENTS_SQL,
      };
    },
  }),

  clearSupabaseConfig: defineAction({
    description:
      "Removes the saved Supabase Project URL and anon key from the Admin Portal's Supabase Setup panel, returning it to the not-saved state. No student, progress or login data is touched.",
    request: z.object({}),
    response: okResponse,
    handler: async (ctx): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.supabaseConfig);
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  syncProfilesToSupabase: defineAction({
    description:
      "Syncs every registered student profile from the app database into Faiz's Supabase project (table stc_students, upserted by username) using the Project URL + publishable key saved in the Supabase Setup panel — the Admin panel's Sync button. Passwords are NEVER synced: the publishable key is public by design, so credentials stay only in the app database and the sync carries profile fields only (name, role, dates, progress counts, device-lock state). Verifies the project is reachable first; if the table does not exist yet it returns the one-time setup SQL for the Supabase SQL Editor instead of pretending the sync happened. The result is recorded as the panel's last-sync status. The key is read server-side from the saved config and never returned.",
    request: z.object({}),
    response: supabaseSyncResponse,
    privileged: [privileged.upsertSupabaseStudents],
    handler: async (ctx): Promise<z.infer<typeof supabaseSyncResponse>> => {
      return syncStudentsToSupabase(ctx);
    },
  }),

  setupTaskflowSupabase: defineAction({
    description:
      "One-time combined setup Faiz asked for (2026-12-07: he sent his Supabase Project URL + publishable key and asked for the TaskFlow profiles to be stored/synced in Supabase too): (1) saves the Supabase Project URL + anon/publishable key exactly like saveSupabaseConfig (the key is stored server-side only and never returned or shown in full — only its masked preview exists in responses), (2) imports the 67 TaskFlow Pro backup profiles into Registered Students with the usual merge rule (existing usernames skipped, never overwritten; the STC admin portal login admin/admin123 is separate and untouched), and (3) syncs every registered student profile into the Supabase project's stc_students table. If that table does not exist yet, the sync part honestly reports \"table-missing\" with the setup SQL — Faiz runs that SQL once in the Supabase SQL Editor and then the panel's Sync button completes the sync.",
    request: z.object({
      projectUrl: z
        .string()
        .trim()
        .min(12, "Please paste the full Supabase Project URL.")
        .max(300),
      anonKey: z
        .string()
        .trim()
        .min(10, "Please paste the full anon / publishable key.")
        .max(600),
      users: z.array(taskflowUserSchema).min(1).max(500),
    }),
    response: setupTaskflowSupabaseResponse,
    privileged: [privileged.upsertSupabaseStudents],
    handler: async (
      ctx,
      args,
    ): Promise<z.infer<typeof setupTaskflowSupabaseResponse>> => {
      let parsed: URL;
      try {
        parsed = new URL(args.projectUrl);
      } catch {
        throw new Error(
          "That Project URL is not a valid URL — copy it exactly from Supabase: Project Settings → API → Project URL.",
        );
      }
      if (parsed.protocol !== "https:") {
        throw new Error("The Supabase Project URL must start with https://");
      }
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db.select().from(schema.supabaseConfig);
      if (existing[0]) {
        await db
          .update(schema.supabaseConfig)
          .set({
            projectUrl: args.projectUrl,
            anonKey: args.anonKey,
            updatedAt: now,
          })
          .where(eq(schema.supabaseConfig.id, existing[0].id));
      } else {
        await db.insert(schema.supabaseConfig).values({
          id: 1,
          projectUrl: args.projectUrl,
          anonKey: args.anonKey,
          updatedAt: now,
        });
      }
      const imported = await importTaskflowUsers(ctx, args.users);
      const sync = await syncStudentsToSupabase(ctx);
      ctx.invalidateQueries();
      return { ok: true as const, ...imported, sync };
    },
  }),
} satisfies ActionsModule;
