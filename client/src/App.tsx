import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();
import { JS_HINTS, JS_HINT_KEYS, hintKeyForTask } from "./hints";
import { Roadmap } from "./Roadmap";
import { NotesViewer } from "./NotesViewer";
import { AssignmentViewer } from "./AssignmentViewer";
import { AdminDashboard } from "./AdminDashboard";
import { PasswordVisibilityButton } from "./PasswordToggle";
import { BackToTop } from "./BackToTop";
import { getDeviceId, getDeviceLabel } from "./device";
import stcLogo from "./assets/stc_logo.png";

type Catalog = ApiResponse<typeof api, "getCatalog">;
type Category = Catalog["categories"][number];
type Task = Category["tasks"][number];

type Filter = "all" | "pending" | "completed";

const USERNAME_KEY = "stc-developers-username";
const LOGIN_USERNAME_KEY = "stc-developers-login-username";
const SESSION_KEY = "stc-developers-session-id";
const ADVANCE_KEY = "stc-developers-advance-access";

const NOTES = [
  {
    icon: "📘",
    title: "HTML5 Complete Master Notes & Projects",
    file: "html_notes.html",
  },
  {
    icon: "🎨",
    title: "CSS3 & Responsive Design Complete Master Notes & Projects",
    file: "css_notes.html",
  },
  {
    icon: "📙",
    title: "JavaScript ES6+ & DOM Complete Master Notes & Projects",
    file: "js_notes.html",
  },
  { icon: "🐘", title: "PHP & MySQL Complete Master Notes", file: "php_notes.html" },
  { icon: "🗺️", title: "Complete Web Development Roadmap", file: "roadmap.html" },
];

// Rank titles, exactly as the original portal's getRankTitle().
function rankTitle(pct: number): string {
  if (pct >= 100) return "👑 Master Architect";
  if (pct >= 75) return "🚀 Full-Stack Elite";
  if (pct >= 50) return "🔥 Backend & Web Pro";
  if (pct >= 25) return "⚡ Code Apprentice";
  if (pct >= 1) return "🌱 Junior Developer";
  return "🌱 Novice Explorer";
}

interface Badge {
  id: string;
  icon: string;
  name: string;
  desc: string;
  earned: boolean;
}

// The original portal's six achievements and their unlock rules.
function computeBadges(
  completedByCat: Record<string, number>,
  totalsByCat: Record<string, number>,
  completed: number,
): Badge[] {
  const catPct = (id: string) => {
    const total = totalsByCat[id] ?? 0;
    return total > 0 ? Math.round(((completedByCat[id] ?? 0) / total) * 100) : 0;
  };
  return [
    {
      id: "first_step",
      icon: "🎯",
      name: "First Step",
      desc: "Complete your very first assignment",
      earned: completed >= 1,
    },
    {
      id: "html_builder",
      icon: "📄",
      name: "HTML Architect",
      desc: "Complete at least 25 HTML + CSS assignments",
      // Counts the Simple HTML + CSS categories together — they were
      // one HTML list before the split.
      earned:
        (completedByCat["html"] ?? 0) + (completedByCat["css"] ?? 0) >= 25,
    },
    {
      id: "js_ninja",
      icon: "⚡",
      name: "JavaScript Ninja",
      desc: "Complete at least 10 JavaScript tasks",
      earned: (completedByCat["js"] ?? 0) >= 10,
    },
    {
      id: "php_artisan",
      icon: "🐘",
      name: "PHP Backend Artisan",
      desc: "Complete at least 10 PHP server tasks",
      earned: (completedByCat["php"] ?? 0) >= 10,
    },
    {
      id: "mysql_master",
      icon: "🗄️",
      name: "Database Specialist",
      desc: "Complete all MySQL assignments",
      earned: (totalsByCat["mysql"] ?? 0) > 0 && catPct("mysql") === 100,
    },
    {
      id: "fullstack_champ",
      icon: "🚀",
      name: "Full-Stack Prodigy",
      desc: "Complete all Progressive Pathway Projects",
      earned: (totalsByCat["progressive"] ?? 0) > 0 && catPct("progressive") === 100,
    },
  ];
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Renders hint text, turning `backtick` spans into <code> like the
// original hint modal's formatted clues.
function RichText({ text }: { text: string }): ReactNode {
  const parts = text.split("`");
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="rounded px-1 py-0.5 font-mono text-[0.92em]"
        style={{ background: "var(--code-bg)", color: "var(--code-text)" }}
      >
        {part}
      </code>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180 text-[var(--accent)]" : "text-[var(--dim)]"}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Sign-in screen — SIMPLE by Faiz's word: the card carries only    */
/*  the STC logo + name, Username, Password and a "Login" button —   */
/*  no portal kicker, no instructions paragraph, no quote, no        */
/*  example placeholders. There is NO Signup link or form (Faiz,     */
/*  2026-12-08: "or signup be hata es ke zarorat nahe ha") — new      */
/*  students are created only by the Admin via Add New Student.      */
/*  There is also NO Admin button on this form (Faiz, 2026-12-08:    */
/*  "Form ma Admin portal wala btn hata do ... admin url ma /admin   */
/*  likha to admin site aya") — so no student/user can head for the  */
/*  Admin Portal from here. The Admin Portal opens only when /admin  */
/*  is in the URL (see isAdminUrl at the root), and it still gates   */
/*  on its own admin login, whose credential is checked only by the  */
/*  server.                                                          */
/*  Sign-in is checked by the server's studentLogin action against   */
/*  the students the admin registered in the Admin Control Panel: a  */
/*  registered student signs in with the username / password the     */
/*  admin assigned (and the login is recorded in the student's       */
/*  record). Until the admin registers the first student, the portal */
/*  keeps its original open sign-in — any name signs in locally, and */
/*  progress itself is saved by the portal.                          */
/*  The sign-in also carries this browser's device id (getDeviceId): */
/*  the server binds the account to this device on its first         */
/*  successful sign-in ("Bound to System") and afterwards refuses a  */
/*  sign-in from a different device (mode "locked") until the admin  */
/*  resets the account's device lock in the Admin Control Panel.     */
/* ------------------------------------------------------------------ */
function LoginScreen({
  onLogin,
}: {
  onLogin: (
    name: string,
    loginUsername: string,
    sessionId: number | null,
    advanceAccess: boolean,
  ) => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Hide/show eye icon on the password field (Faiz, 2026-12-07:
  // "forms ma hide show icon do") — the password stays hidden until
  // the eye icon inside the field is tapped.
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: (args: { username: string; password: string }) =>
      api.studentLogin({
        ...args,
        deviceId: getDeviceId(),
        deviceLabel: getDeviceLabel(),
      }),
    onSuccess: (res) => {
      if (res.ok) {
        setError(null);
        onLogin(
          res.name ?? username.trim(),
          res.username ?? username.trim(),
          res.sessionId,
          res.advanceAccess,
        );
      } else if (res.mode === "locked") {
        setError(
          "🔒 This account is bound to another device. Ask the admin to reset the device lock.",
        );
      } else {
        setError("❌ Invalid username or password.");
      }
    },
    onError: () => setError("⚠️ Login failed — please try again."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim()) {
      setError("Enter your username.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    loginMutation.mutate({ username: username.trim(), password });
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10 text-[var(--text)]"
      style={{
        background: "var(--login-bg)",
      }}
    >
      <div
        className="w-full max-w-[400px] rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10"
        style={{
          boxShadow:
            "0 20px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(56, 189, 248, 0.3)",
        }}
      >
        <h1 className="flex items-center justify-center gap-2.5 text-[26px] font-extrabold leading-tight sm:text-[32px]">
          <img
            src={stcLogo}
            alt="Super Sys-Tech Computers logo"
            className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
          />
          <span className="brand-gradient-text">STC Developers</span>
        </h1>

        <form onSubmit={submit} className="mt-7 space-y-5">
        <div>
          <label
            htmlFor="login-username"
            className="mb-2 block text-sm text-[var(--dim)]"
          >
            Username
          </label>
          <input
            {...FIELDS.studentLogin.username}
            id="login-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-base text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
          />
        </div>
        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-sm text-[var(--dim)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              {...FIELDS.studentLogin.password}
              id="login-password"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 pr-12 text-base text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
            />
            <PasswordVisibilityButton
              visible={passwordVisible}
              onToggle={() => setPasswordVisible((v) => !v)}
            />
          </div>
        </div>
        {error && (
          <p
            role="alert"
            className="text-center text-sm text-[var(--danger)]"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--on-accent)] transition hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60"
        >
          {loginMutation.isPending ? "Checking…" : "Login"}
        </button>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Notes & Roadmap modal — the HTML, CSS, JavaScript and PHP notes   */
/*  entries open the in-app viewer for the PDFs Faiz supplied. The     */
/*  roadmap entry opens the full roadmap page built into this app.    */
/* ------------------------------------------------------------------ */
function NotesModal({
  onClose,
  onOpenRoadmap,
  onOpenHtmlNotes,
  onOpenCssNotes,
  onOpenJsNotes,
  onOpenPhpNotes,
}: {
  onClose: () => void;
  onOpenRoadmap?: () => void;
  onOpenHtmlNotes?: () => void;
  onOpenCssNotes?: () => void;
  onOpenJsNotes?: () => void;
  onOpenPhpNotes?: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[8px]"
      role="dialog"
      aria-label="Notes and roadmap"
      onClick={onClose}
    >
      <div
        className="fade-in-content max-h-[88vh] w-full max-w-[520px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            📚 Notes &amp; Roadmap
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notes and roadmap"
            className="text-2xl leading-none text-[var(--dim)] hover:text-[var(--text)]"
          >
            ×
          </button>
        </div>
        <p className="mb-4 text-sm text-[var(--dim)]">
          The HTML, CSS, JavaScript and PHP notes are set in this app —
          open one below to read it or download the PDF. The Learning
          Roadmap opens in full inside this app.
        </p>
        <ul className="flex flex-col gap-2">
          {NOTES.map((n) =>
            n.file === "html_notes.html" && onOpenHtmlNotes ? (
              <li key={n.file}>
                <button
                  type="button"
                  onClick={onOpenHtmlNotes}
                  className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-alt)] px-4 py-3 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-sm font-semibold">
                    {n.icon} {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                    📖 Read the notes — 19 topics, 35 pages →
                  </span>
                </button>
              </li>
            ) : n.file === "css_notes.html" && onOpenCssNotes ? (
              <li key={n.file}>
                <button
                  type="button"
                  onClick={onOpenCssNotes}
                  className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-alt)] px-4 py-3 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-sm font-semibold">
                    {n.icon} {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                    📖 Read the notes — 32 topics, 42 pages →
                  </span>
                </button>
              </li>
            ) : n.file === "js_notes.html" && onOpenJsNotes ? (
              <li key={n.file}>
                <button
                  type="button"
                  onClick={onOpenJsNotes}
                  className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-alt)] px-4 py-3 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-sm font-semibold">
                    {n.icon} {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                    📖 Read the notes — 31 topics, 33 pages →
                  </span>
                </button>
              </li>
            ) : n.file === "php_notes.html" && onOpenPhpNotes ? (
              <li key={n.file}>
                <button
                  type="button"
                  onClick={onOpenPhpNotes}
                  className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-alt)] px-4 py-3 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-sm font-semibold">
                    {n.icon} {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                    📖 Read the notes — 29 topics, 109 pages →
                  </span>
                </button>
              </li>
            ) : n.file === "roadmap.html" && onOpenRoadmap ? (
              <li key={n.file}>
                <button
                  type="button"
                  onClick={onOpenRoadmap}
                  className="w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-alt)] px-4 py-3 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-sm font-semibold">
                    {n.icon} {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                    🗺️ Open the Roadmap →
                  </span>
                </button>
              </li>
            ) : (
              <li
                key={n.file}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3"
              >
                <span className="block text-sm font-semibold">
                  {n.icon} {n.title}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--dim)]">
                  {n.file}
                </span>
              </li>
            ),
          )}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard — mirrors the original portal: unified header (not     */
/*  stats bar, search & filter toolbar, category accordions and the   */
/*  premium multi-column footer.                                      */
/* ------------------------------------------------------------------ */
// The signed-in student's own local day (YYYY-MM-DD) — heartbeat
// active time is filed under the student's own calendar day, so the
// admin's "din ma kitna time active raha" matches the student's clock.
function localDay(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function Dashboard({
  username,
  loginUsername,
  sessionId,
  onLogout,
  roadmapRequest,
  onRoadmapRequestDone,
}: {
  username: string;
  loginUsername: string;
  sessionId: number | null;
  onLogout: () => void;
  roadmapRequest: boolean;
  onRoadmapRequestDone: () => void;
}) {
  const queryClient = useQueryClient();
  const catalog = useQuery({
    queryKey: ["catalog", loginUsername],
    queryFn: () =>
      api.getCatalog({
        username: loginUsername ? loginUsername : undefined,
      }),
  });

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // Assignments view — Faiz: "assignments ma List Grid ka option do".
  // The student's choice is remembered on this device.
  const [taskView, setTaskView] = useState<"list" | "grid">(() => {
    try {
      return window.localStorage.getItem("stc-task-view") === "list"
        ? "list"
        : "grid";
    } catch {
      return "grid";
    }
  });

  function changeTaskView(v: "list" | "grid") {
    setTaskView(v);
    try {
      window.localStorage.setItem("stc-task-view", v);
    } catch {
      // storage unavailable — choice lasts for this session only
    }
  }
  const [openCats, setOpenCats] = useState<Set<string>>(new Set(["progressive"]));
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [showBadges, setShowBadges] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  // Change-my-password form (Profile & Security modal) — the student
  // changes their own portal password here (item 3). Each field has
  // its own hide/show eye icon, like every other form.
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwCurrentVisible, setPwCurrentVisible] = useState(false);
  const [pwNewVisible, setPwNewVisible] = useState(false);
  const [pwConfirmVisible, setPwConfirmVisible] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [showHtmlNotes, setShowHtmlNotes] = useState(false);
  const [showCssNotes, setShowCssNotes] = useState(false);
  const [showJsNotes, setShowJsNotes] = useState(false);
  const [showPhpNotes, setShowPhpNotes] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [viewerTask, setViewerTask] = useState<{
    key: string | null;
    path: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  // The Admin page's "Roadmap" button closes the admin and asks this
  // dashboard to open its roadmap (the admin page replaces this
  // dashboard while it is open, so the request is a flag the App
  // holds until this dashboard has consumed it).
  useEffect(() => {
    if (roadmapRequest) {
      setShowRoadmap(true);
      onRoadmapRequestDone();
    }
  }, [roadmapRequest, onRoadmapRequestDone]);

  // Ctrl+K focuses search, like the original dashboard.
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Active-time heartbeat: while this dashboard is open AND visible,
  // it tells the server every ~45 seconds that this student is still
  // active, so the admin can see in the User History how long each
  // login user stays active per day. Silent by design — a failed beat
  // just means that stretch is not counted.
  const heartbeatMutation = useMutation({
    mutationFn: (args: {
      sessionId: number;
      username: string;
      day: string;
    }) => api.heartbeatSession(args),
  });
  useEffect(() => {
    if (!sessionId || !loginUsername) return;
    const beat = () => {
      if (document.visibilityState !== "visible") return;
      heartbeatMutation.mutate({
        sessionId,
        username: loginUsername,
        day: localDay(),
      });
    };
    beat();
    const id = window.setInterval(beat, 45000);
    return () => window.clearInterval(id);
    // heartbeatMutation is stable across renders for this purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, loginUsername]);

  // Focus timer (25-minute Pomodoro, in the header like the original)
  const [timerSecs, setTimerSecs] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSecs((v) => {
        if (v <= 1) {
          setTimerRunning(false);
          showToast("⏰ Focus session complete — great work!");
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const toggleMutation = useMutation({
    // The acting student's login username goes along so the server
    // also records the completion in THAT student's own history —
    // the admin's User History counts assignments per login user.
    mutationFn: (args: { taskKey: string; completed: boolean }) =>
      api.setTaskProgress({
        ...args,
        username: loginUsername ? loginUsername : undefined,
      }),
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: ["catalog"] });
      const prev = queryClient.getQueryData<Catalog>([
        "catalog",
        loginUsername,
      ]);
      if (prev) {
        const set = new Set(prev.myCompletedKeys);
        if (args.completed) set.add(args.taskKey);
        else set.delete(args.taskKey);
        const shared = new Set(prev.completedKeys);
        if (args.completed) shared.add(args.taskKey);
        queryClient.setQueryData<Catalog>(["catalog", loginUsername], {
          ...prev,
          myCompletedKeys: [...set],
          completedKeys: [...shared],
        });
      }
      return { prev };
    },
    onSuccess: () => showToast("✅ Progress synced"),
    onError: (_e, _args, context) => {
      if (context?.prev)
        queryClient.setQueryData(["catalog", loginUsername], context.prev);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["catalog"] }),
  });

  // Per-card download of the task's source file, like the original
  // portal's card download button.
  const downloadMutation = useMutation({
    mutationFn: (path: string) => api.getTaskFileSource({ path }),
    onSuccess: (res) => {
      const blob = new Blob([res.content], { type: res.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.name;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`📥 ${res.name} downloaded`);
    },
  });

  const resetMutation = useMutation({
    mutationFn: () =>
      api.resetProgress({
        username: loginUsername ? loginUsername : undefined,
      }),
    onSuccess: () => {
      setConfirmReset(false);
      showToast("⟳ Progress reset — fresh start!");
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
    },
  });

  const importMutation = useMutation({
    mutationFn: (keys: string[]) =>
      api.importProgress({
        completedKeys: keys,
        username: loginUsername ? loginUsername : undefined,
      }),
    onSuccess: (res) => {
      setImportMsg(`Backup restored — ${res.imported} completed tasks imported.`);
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
    },
    onError: () => setImportMsg("That file could not be imported."),
  });

  const changePasswordMutation = useMutation({
    mutationFn: () =>
      api.changeStudentPassword({
        username: loginUsername,
        currentPassword: pwCurrent,
        newPassword: pwNew,
      }),
    onSuccess: () => {
      setPwCurrent("");
      setPwNew("");
      setPwConfirm("");
      setPwError(null);
      setPwMsg(
        "✅ Password changed — from now on, sign in with your new password.",
      );
    },
    onError: (e) => {
      setPwMsg(null);
      setPwError(
        e instanceof Error
          ? e.message
          : "The password could not be changed — please try again.",
      );
    },
  });

  function submitPasswordChange(e: FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (!pwCurrent) {
      setPwError("Please enter your current password.");
      return;
    }
    if (pwNew.length < 4) {
      setPwError("The new password must be at least 4 characters long.");
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwError("The new password and its confirmation do not match.");
      return;
    }
    setPwError(null);
    changePasswordMutation.mutate();
  }

  const data = catalog.data;
  // Per-student progress (Faiz, 2026-12-04, item 2): the dashboard's
  // progress, rank, badges and filters all read THIS student's own
  // completed keys — one student completing a task no longer marks it
  // complete for everyone. The shared completedKeys are only the
  // fallback for a sign-in with no login username.
  const completedSet = useMemo(
    () =>
      new Set(
        loginUsername
          ? (data?.myCompletedKeys ?? [])
          : (data?.completedKeys ?? []),
      ),
    [data, loginUsername],
  );

  // Advance section: only admin-selected students see it (Sir
  // Mukesh, 2026-12-21). The flag arrives with the login response.
  const advanceAccess = (() => {
    try {
      return window.localStorage.getItem(ADVANCE_KEY) === "1";
    } catch {
      return false;
    }
  })();
  const isAdvanceKey = (key: string) =>
    key.startsWith("html_adv_") ||
    key.startsWith("css_adv_") ||
    key.startsWith("js_adv_");

  const stats = useMemo(() => {
    const completedByCat: Record<string, number> = {};
    const totalsByCat: Record<string, number> = {};
    let completed = 0;
    let advanceTotal = 0;
    for (const cat of data?.categories ?? []) {
      const tasks = advanceAccess
        ? cat.tasks
        : cat.tasks.filter((t) => !isAdvanceKey(t.key));
      advanceTotal += cat.tasks.length - tasks.length;
      totalsByCat[cat.id] = tasks.length;
      const n = tasks.filter((t) => completedSet.has(t.key)).length;
      completedByCat[cat.id] = n;
      completed += n;
    }
    const total = (data?.total ?? 0) - advanceTotal;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completedByCat, totalsByCat, completed, total, pct };
  }, [data, completedSet, advanceAccess]);

  const badges = useMemo(
    () => computeBadges(stats.completedByCat, stats.totalsByCat, stats.completed),
    [stats],
  );
  const earnedBadges = badges.filter((b) => b.earned).length;
  const pendingCount = stats.total - stats.completed;

  const streakText =
    stats.pct >= 100
      ? "🏆 Mastered! All assignments complete."
      : stats.completed > 0
        ? `🔥 ${stats.completed} assignments mastered! Keep going!`
        : "🔥 Start your learning streak today!";

  function toggleCat(id: string) {
    setOpenCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAll(open: boolean) {
    if (!data) return;
    setOpenCats(open ? new Set(data.categories.map((c) => c.id)) : new Set());
  }

  function scrollToId(id: string) {
    window.setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function continueLearning() {
    if (!data) return;
    for (const cat of data.categories) {
      const next = cat.tasks.find((t) => !completedSet.has(t.key));
      if (next) {
        setFilter("all");
        setQuery("");
        setOpenCats((prev) => new Set(prev).add(cat.id));
        setHighlightKey(next.key);
        scrollToId(`task-${next.key}`);
        window.setTimeout(() => setHighlightKey(null), 4800);
        return;
      }
    }
    showToast("🎉 All assignments are complete!");
  }

  function openCategory(id: string) {
    setOpenCats((prev) => new Set(prev).add(id));
    scrollToId(`cat-${id}`);
  }

  function openRoadmap() {
    setShowRoadmap(true);
    window.scrollTo({ top: 0 });
  }

  // Opens a task's real assignment file right here in the app, in the
  // full-page viewer (Faiz: "assignment new tab ma na open ho, wahe
  // open ho pher dakha ga" — no new browser tab).
  function openTaskFile(path: string) {
    if (!data) return;
    for (const cat of data.categories) {
      const task = cat.tasks.find((t) => t.path === path);
      if (task) {
        setViewerTask({ key: task.key, path: task.path });
        return;
      }
    }
    setViewerTask({ key: null, path });
  }

  // Roadmap Progressive Pathway cards link to the matching dashboard
  // task (same file path as the original roadmap.html anchors).
  function openRoadmapTask(path: string) {
    if (!data) return;
    for (const cat of data.categories) {
      const task = cat.tasks.find((t) => t.path === path);
      if (task) {
        setShowRoadmap(false);
        setFilter("all");
        setQuery("");
        setOpenCats((prev) => new Set(prev).add(cat.id));
        setHighlightKey(task.key);
        scrollToId(`task-${task.key}`);
        window.setTimeout(() => setHighlightKey(null), 4800);
        return;
      }
    }
    setShowRoadmap(false);
  }

  function exportBackup() {
    const payload = {
      app: "STC Developers",
      exportedAt: new Date().toISOString(),
      completedKeys: [...completedSet],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stc-developers-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    setShowBackup(false);
    showToast("📥 Backup file downloaded");
  }

  function handleImportFile(file: File) {
    setImportMsg(null);
    file
      .text()
      .then((text) => {
        const parsed: unknown = JSON.parse(text);
        let keys: string[] = [];
        if (Array.isArray(parsed)) {
          keys = parsed.filter((x): x is string => typeof x === "string");
        } else if (
          parsed &&
          typeof parsed === "object" &&
          "completedKeys" in parsed &&
          Array.isArray((parsed as { completedKeys: unknown }).completedKeys)
        ) {
          keys = (
            parsed as { completedKeys: unknown[] }
          ).completedKeys.filter(
            (x): x is string => typeof x === "string",
          );
        } else if (parsed && typeof parsed === "object") {
          // TaskFlow-style backups store progress as { taskId: true }
          keys = Object.entries(parsed)
            .filter(([, v]) => v === true)
            .map(([k]) => k);
        }
        if (keys.length === 0) {
          setImportMsg("No completed tasks found in that file.");
          return;
        }
        importMutation.mutate(keys);
      })
      .catch(() => setImportMsg("That file could not be read."));
  }

  function openHint(key: string) {
    setCopied(false);
    setHintKey(key);
  }

  function copyHintCode(code: string) {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  }

  const searching = query.trim().length > 0;

  // The ADVANCE assignments Faiz asked for after the basic tasks of
  // the Simple HTML, CSS and JavaScript categories: built from each
  // Notes' 10 advanced topics, marked in the catalog with level
  // "ADVANCE" (keys html_adv_* / css_adv_* / js_adv_*).
  const isAdvanceTask = (t: Task) =>
    t.level === "ADVANCE" ||
    t.key.startsWith("html_adv_") ||
    t.key.startsWith("css_adv_") ||
    t.key.startsWith("js_adv_");

  // Separator-line copy for the categories that carry an ADVANCE
  // section (Faiz: "Assignments sa aga hr line lagao").
  const ADVANCE_DIVIDERS: Record<
    string,
    { heading: string; topics: string }
  > = {
    html: {
      heading: "Assignments from the HTML Notes' 10 Advanced Topics",
      topics:
        "Semantic HTML5 · Audio & Video · Meta Tags & SEO · Responsive Images · Form Validation · Advanced Form Elements · Details, Summary & Dialog · SVG & Canvas · Accessibility · HTML Entities & Symbols",
    },
    css: {
      heading: "Assignments from the CSS Notes' 10 Advanced Topics",
      topics:
        "CSS Grid · Media Queries · CSS Variables · Pseudo-classes & Pseudo-elements · CSS Specificity · Gradients & Shadows · CSS Units · CSS Functions · Filters & Clip-path · 3D Transform",
    },
    js: {
      heading: "Assignments from the JS Notes' 10 Advanced Topics",
      topics:
        "Advanced Functions · Advanced Objects · Classes · Modules · Typed Arrays · DOM Navigation · Window Object · Web APIs · Async JavaScript · jQuery Basics",
    },
  };

  function visibleTasks(cat: Category): Task[] {
    const q = query.trim().toLowerCase();
    return cat.tasks.filter((t) => {
      if (!advanceAccess && isAdvanceTask(t)) return false;
      const done = completedSet.has(t.key);
      if (filter === "pending" && done) return false;
      if (filter === "completed" && !done) return false;
      if (q && !`${t.name} ${t.path}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  if (catalog.isPending) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <main className="px-4 py-16 text-center">
          <p className="text-4xl">📚</p>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Loading your assignments…
          </p>
        </main>
      </div>
    );
  }

  if (catalog.error || !data) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <main className="px-4 py-16 text-center">
          <p className="text-base text-[var(--text)]">
            Assignments could not be loaded.
          </p>
          <button
            type="button"
            onClick={() => catalog.refetch()}
            className="smart-btn smart-btn-primary mt-4"
          >
            Try again
          </button>
        </main>
      </div>
    );
  }

  const hint = hintKey ? JS_HINTS[hintKey] : undefined;

  if (showRoadmap) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <Roadmap
          onBack={() => setShowRoadmap(false)}
          onOpenNotes={(sectionId) =>
            sectionId === "html"
              ? setShowHtmlNotes(true)
              : sectionId === "css"
                ? setShowCssNotes(true)
                : sectionId === "js"
                  ? setShowJsNotes(true)
                  : sectionId === "php"
                    ? setShowPhpNotes(true)
                    : setShowNotes(true)
          }
          onOpenTaskPath={openRoadmapTask}
        />
        {showNotes && (
          <NotesModal
            onClose={() => setShowNotes(false)}
            onOpenRoadmap={() => setShowNotes(false)}
            onOpenHtmlNotes={() => {
              setShowNotes(false);
              setShowHtmlNotes(true);
            }}
            onOpenCssNotes={() => {
              setShowNotes(false);
              setShowCssNotes(true);
            }}
            onOpenJsNotes={() => {
              setShowNotes(false);
              setShowJsNotes(true);
            }}
            onOpenPhpNotes={() => {
              setShowNotes(false);
              setShowPhpNotes(true);
            }}
          />
        )}
        {showHtmlNotes && (
          <NotesViewer onBack={() => setShowHtmlNotes(false)} />
        )}
        {showCssNotes && (
          <NotesViewer
            subject="css"
            onBack={() => setShowCssNotes(false)}
          />
        )}
        {showJsNotes && (
          <NotesViewer subject="js" onBack={() => setShowJsNotes(false)} />
        )}
        {showPhpNotes && (
          <NotesViewer subject="php" onBack={() => setShowPhpNotes(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      {/* ---------- Unified header (original portal) — NOT fixed:
          Faiz, 2026-12-05: "student portal ma header fixed na karo",
          so the header scrolls away with the page. ---------- */}
      <header
        className="border-b border-[var(--border)]/60 shadow-[0_4px_25px_rgba(0,0,0,0.18)]"
        style={{ background: "var(--header-bg)" }}
      >
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <img
              src={stcLogo}
              alt="Super Sys-Tech Computers logo"
              className="h-9 w-9 shrink-0 rounded-[10px] bg-white object-contain p-0.5 shadow-[0_4px_14px_rgba(56,189,248,0.35)]"
            />
            <span className="flex flex-col justify-center">
              <span className="text-[17px] font-extrabold leading-[1.1] tracking-[-0.3px] text-[var(--text)]">
                STC Developers
              </span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
                <span aria-hidden="true">🎓</span> Mentored by: Sir Mukesh
              </span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--dim)]">
                Developed by: Faiz Muhammad
              </span>
            </span>
          </div>

          {/* Header controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Focus timer widget */}
            <span className="header-chip" aria-label="Focus timer">
              <span aria-hidden="true">⏱️</span>
              <span className="font-mono text-[13px] font-bold tracking-[0.5px] text-[var(--accent)]">
                {formatClock(timerSecs)}
              </span>
              <button
                type="button"
                className="timer-btn"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? "Pause focus timer" : "Start focus timer"}
              >
                {timerRunning ? "⏸" : "▶"}
              </button>
              <button
                type="button"
                className="timer-btn"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSecs(25 * 60);
                }}
                aria-label="Reset focus timer"
              >
                ↺
              </button>
            </span>

            {/* Achievements */}
            <button
              type="button"
              className="header-chip"
              onClick={() => setShowBadges(true)}
              aria-label="View milestones and badges"
            >
              🏅{" "}
              <span className="font-bold text-[var(--warning-strong)]">
                {earnedBadges}/6
              </span>
            </button>

            {/* Rank badge */}
            <span className="rank-badge">{rankTitle(stats.pct)}</span>

            {/* User profile pill */}
            <button
              type="button"
              className="header-chip !pl-1"
              onClick={() => setShowProfile(true)}
              aria-label="View profile"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#facc15] to-[#f97316] text-xs font-extrabold text-[#0f172a]">
                {username.charAt(0).toUpperCase()}
              </span>
              <span className="text-[13px] font-bold">{username}</span>
              <span className="text-[11px] text-[var(--accent)]">⚙️</span>
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-red-500/35 bg-red-500/10 px-3 text-[13px] font-semibold text-[var(--danger)] transition hover:bg-[#ef4444] hover:text-[var(--text)]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-3.5 w-3.5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        {/* ---------- Stats bar ---------- */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--surface)] px-4 py-4 sm:px-6">
          <div>
            <p className="text-lg">📈 Overall Progress</p>
            <p className="text-2xl font-bold text-[var(--accent)]">
              {stats.pct}%
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p>
              <span className="text-lg font-bold text-[var(--accent)]">
                {stats.completed}
              </span>{" "}
              /{" "}
              <span className="font-semibold">{stats.total}</span> tasks
              completed
            </p>
            <p className="text-[13px] text-[var(--dim)]">{streakText}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openRoadmap}
              className="smart-btn"
              style={{
                background:
                  "linear-gradient(135deg, rgba(56,189,248,0.2), rgba(168,85,247,0.25))",
                borderColor: "rgba(56,189,248,0.45)",
                color: "var(--accent)",
              }}
            >
              🗺️ Learning Roadmap
            </button>
            <button
              type="button"
              onClick={continueLearning}
              className="smart-btn smart-btn-primary"
            >
              🎯 Continue Learning →
            </button>
            <button
              type="button"
              onClick={() => {
                setShowBackup(true);
                setImportMsg(null);
              }}
              className="smart-btn"
            >
              💾 Backup &amp; Restore
            </button>
            {confirmReset ? (
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => resetMutation.mutate()}
                  disabled={resetMutation.isPending}
                  className="smart-btn"
                  style={{
                    background: "#ef4444",
                    borderColor: "#ef4444",
                    color: "#fff",
                  }}
                >
                  Confirm Reset?
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="smart-btn"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-5 py-2 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--danger)] hover:text-[var(--danger)]"
              >
                ⟳ Reset
              </button>
            )}
          </div>
        </section>

        {/* ---------- Search & filter toolbar ---------- */}
        <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 shadow-[0_10px_25px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:p-5">
          <div className="relative flex items-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[var(--dim)]"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <label htmlFor="task-search" className="sr-only">
              Search assignments
            </label>
            <input
              id="task-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks, topics, keywords (e.g. calculator, even odd, css, pdo, loops)..."
              className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] py-3 pl-11 pr-3 text-[15px] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none focus:ring-[3px] focus:ring-[var(--accent)]/25 sm:pr-20"
            />
            <kbd className="pointer-events-none absolute right-3 hidden rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--dim)] sm:block">
              Ctrl + K
            </kbd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter tasks by status"
            >
              <span className="mr-1 text-[13px] text-[var(--dim)]">Status:</span>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`filter-pill ${filter === "all" ? "active" : ""}`}
              >
                All Tasks ({stats.total})
              </button>
              <button
                type="button"
                onClick={() => setFilter("pending")}
                className={`filter-pill ${filter === "pending" ? "active" : ""}`}
              >
                ⏳ Pending ({pendingCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter("completed")}
                className={`filter-pill ${filter === "completed" ? "active" : ""}`}
              >
                ✅ Completed ({stats.completed})
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <div
                className="flex gap-2"
                role="group"
                aria-label="Assignments view — list or grid"
              >
                <button
                  type="button"
                  onClick={() => changeTaskView("list")}
                  aria-pressed={taskView === "list"}
                  className="accordion-toggle-btn"
                  style={
                    taskView === "list"
                      ? {
                          background: "var(--accent)",
                          borderColor: "var(--accent)",
                          color: "var(--accent-text)",
                          fontWeight: 700,
                        }
                      : undefined
                  }
                >
                  ☰ List
                </button>
                <button
                  type="button"
                  onClick={() => changeTaskView("grid")}
                  aria-pressed={taskView === "grid"}
                  className="accordion-toggle-btn"
                  style={
                    taskView === "grid"
                      ? {
                          background: "var(--accent)",
                          borderColor: "var(--accent)",
                          color: "var(--accent-text)",
                          fontWeight: 700,
                        }
                      : undefined
                  }
                >
                  ▦ Grid
                </button>
              </div>
              <button
                type="button"
                onClick={() => expandAll(true)}
                className="accordion-toggle-btn"
              >
                ▼ Expand All
              </button>
              <button
                type="button"
                onClick={() => expandAll(false)}
                className="accordion-toggle-btn"
              >
                ▲ Collapse All
              </button>
            </div>
          </div>
        </section>

        {/* ---------- Category accordions ---------- */}
        <div className="mt-6">
          {data.categories.map((cat) => {
            const tasks = visibleTasks(cat);
            const done = stats.completedByCat[cat.id] ?? 0;
            const total = cat.tasks.length;
            const catPct = total > 0 ? Math.round((done / total) * 100) : 0;
            const isOpen = searching
              ? tasks.length > 0
              : openCats.has(cat.id);
            return (
              <section
                key={cat.id}
                id={`cat-${cat.id}`}
                className={`mb-5 scroll-mt-28 overflow-hidden rounded-2xl border backdrop-blur-[10px] transition-all ${
                  isOpen
                    ? "border-[var(--accent)]/45 bg-[var(--surface)]/70 shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
                    : "border-[var(--border)]"
                }`}
                style={isOpen ? undefined : { background: "var(--surface-trans)" }}
              >
                <button
                  type="button"
                  onClick={() => toggleCat(cat.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-[var(--border)]/30 sm:px-6"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-bold leading-snug text-[var(--text)] sm:text-xl">
                      {cat.icon} {cat.title}
                    </span>
                    <span className="mt-1.5 block h-[5px] w-[180px] max-w-full overflow-hidden rounded-full bg-[var(--border)]">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#818cf8] transition-all duration-500"
                        style={{ width: `${catPct}%` }}
                      />
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-[13px] text-[var(--dim)]">
                      {done}/{total}
                    </span>
                    {cat.id === "progressive" ? (
                      <span className="rounded-full bg-gradient-to-br from-[#ec4899] to-[#a855f7] px-3 py-1 text-sm font-bold text-white">
                        {catPct}%
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--surface)] px-3 py-1 text-sm">
                        {catPct}%
                      </span>
                    )}
                    <ChevronIcon open={isOpen} />
                  </span>
                </button>

                {isOpen && (
                  <div className="fade-in-content px-4 pb-6 sm:px-6">
                    {cat.id === "js" && (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/70 px-3.5 py-2.5">
                        <p className="flex items-center gap-2 text-sm text-[var(--dim)]">
                          <span className="text-lg">💡</span>
                          <span>
                            Need help with any JS task? Click{" "}
                            <strong>💡 Hint</strong> on any card or view the
                            master guide!
                          </span>
                        </p>
                        <span className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openHint("task1")}
                            className="smart-btn"
                            style={{
                              background: "rgba(245, 158, 11, 0.15)",
                              borderColor: "rgba(245, 158, 11, 0.4)",
                              color: "var(--warning)",
                            }}
                          >
                            💡 JS Hints &amp; Logic Guide
                          </button>
                          <button
                            type="button"
                            onClick={() => openHint("roadmap_assignments")}
                            className="smart-btn"
                            style={{
                              background: "rgba(56, 189, 248, 0.12)",
                              borderColor: "rgba(56, 189, 248, 0.3)",
                              color: "var(--accent)",
                            }}
                          >
                            🗺️ Open Full Roadmap
                          </button>
                        </span>
                      </div>
                    )}

                    {tasks.length === 0 ? (
                      <p className="py-6 text-center text-sm text-[#64748b]">
                        No matching tasks in this category
                      </p>
                    ) : (
                      <ul
                        className={
                          taskView === "grid"
                            ? "grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-4"
                            : "flex flex-col gap-2.5"
                        }
                      >
                        {tasks.flatMap((task, idx) => {
                          const isDone = completedSet.has(task.key);
                          // In the Simple HTML, CSS and JavaScript
                          // categories, the first ADVANCE task is
                          // preceded by the separator line Faiz asked
                          // for ("Assignments sa aga hr line lagao") —
                          // the basic tasks stay above it, untouched.
                          const dividerCopy = ADVANCE_DIVIDERS[cat.id];
                          const showAdvanceDivider =
                            dividerCopy !== undefined &&
                            isAdvanceTask(task) &&
                            (idx === 0 || !isAdvanceTask(tasks[idx - 1]!));
                          const advanceDivider = showAdvanceDivider ? (
                            <li
                              key={`${cat.id}-advance-divider`}
                              className="col-span-full list-none py-1"
                            >
                              <div
                                className="flex items-center gap-3"
                                role="separator"
                                aria-label="Advance assignments start here"
                              >
                                <span className="h-0.5 flex-1 rounded bg-gradient-to-r from-transparent to-amber-500/70" />
                                <span className="rounded-full border border-amber-500/60 bg-amber-500/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--warning)]">
                                  ⭐ Advance
                                </span>
                                <span className="h-0.5 flex-1 rounded bg-gradient-to-l from-transparent to-amber-500/70" />
                              </div>
                              <p className="mt-2 text-center text-[13px] font-semibold text-[var(--text)]">
                                {dividerCopy.heading}{" "}
                                <span className="text-[var(--warning)]">
                                  (
                                  {
                                    cat.tasks.filter(isAdvanceTask)
                                      .length
                                  }
                                  )
                                </span>
                              </p>
                              <p className="mt-0.5 text-center text-xs text-[var(--dim)]">
                                {dividerCopy.topics}
                              </p>
                            </li>
                          ) : null;
                          const card = (
                            <li
                              key={task.key}
                              id={`task-${task.key}`}
                              className={`flex scroll-mt-40 items-center justify-between gap-2 rounded-xl border p-4 transition hover:-translate-y-0.5 ${
                                isDone
                                  ? "border-emerald-500/40 bg-emerald-500/[0.08]"
                                  : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-alt)]"
                              } ${highlightKey === task.key ? "task-highlight" : ""}`}
                            >
                              <button
                                type="button"
                                onClick={() => openTaskFile(task.path)}
                                title={`Open assignment file: ${task.path}`}
                                aria-label={`Open assignment file: ${task.name}`}
                                className={`task-link min-w-0 flex-1 text-left ${
                                  isDone ? "font-semibold text-[var(--success)]" : ""
                                }`}
                              >
                                <span className="block">{task.name}</span>
                                {isAdvanceTask(task) && (
                                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded border border-amber-500/50 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[var(--warning)]">
                                      Advance
                                    </span>
                                    {task.topic && (
                                      <span className="text-[11px] font-medium text-[var(--dim)]">
                                        {task.topic}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </button>
                              <span className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    downloadMutation.mutate(task.path)
                                  }
                                  disabled={downloadMutation.isPending}
                                  title="Download Source File"
                                  aria-label={`Download source file for ${task.name}`}
                                  className="flex items-center text-[#64748b] transition hover:text-[var(--accent)] disabled:opacity-50"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line
                                      x1="12"
                                      y1="15"
                                      x2="12"
                                      y2="3"
                                    ></line>
                                  </svg>
                                </button>
                                {cat.id === "js" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openHint(hintKeyForTask(task.path))
                                    }
                                    aria-label={`Show hint for ${task.name}`}
                                    className="flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-1 text-xs font-bold text-[var(--warning)] transition hover:border-[var(--warning)] hover:bg-amber-500/30"
                                  >
                                    💡 Hint
                                  </button>
                                )}
                                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--dim)]">
                                  <input
                                    type="checkbox"
                                    checked={isDone}
                                    onChange={(e) =>
                                      toggleMutation.mutate({
                                        taskKey: task.key,
                                        completed: e.target.checked,
                                      })
                                    }
                                    aria-label={`Mark ${task.name} as complete`}
                                    className="h-5 w-5 shrink-0 accent-[#38bdf8]"
                                  />
                                  {isDone ? "Done ✅" : "Complete"}
                                </label>
                              </span>
                            </li>
                          );
                          return advanceDivider
                            ? [advanceDivider, card]
                            : [card];
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </section>
            );
          })}
          {searching &&
            data.categories.every((c) => visibleTasks(c).length === 0) && (
              <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-center text-sm text-[var(--dim)]">
                No assignment found for “{query.trim()}”.
              </p>
            )}
        </div>
      </main>

      {/* ---------- Premium multi-column footer (original portal) ---------- */}
      <footer
        className="mt-16 border-t border-[var(--border)] pb-6 pt-14"
        style={{
          background: "var(--footer-bg)",
        }}
      >
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6">
          <div className="mb-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1.2fr_1.4fr]">
            {/* Brand & mission */}
            <div>
              <h3 className="mb-3 flex items-center gap-2.5 text-xl font-extrabold text-[var(--text)]">
                <img
                  src={stcLogo}
                  alt="Super Sys-Tech Computers logo"
                  className="h-8 w-8 shrink-0 rounded-md bg-white object-contain p-0.5"
                />{" "}
                STC Developers
              </h3>
              <p className="mb-5 text-sm leading-relaxed text-[var(--dim)]">
                A comprehensive interactive web development platform and
                assignment tracking system engineered for modern full-stack
                development students.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3.5 py-1.5 text-[13px] font-semibold text-[var(--accent)]">
                  <span aria-hidden="true">🎓</span> Mentored by:{" "}
                  <strong>Sir Mukesh</strong>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--text)]">
                  Developed by: <strong>Faiz Muhammad</strong>
                </span>
              </div>
            </div>

            {/* Learning tracks */}
            <nav aria-label="Learning tracks">
              <h4 className="relative mb-5 pb-2 text-base font-bold text-[var(--text)] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-[30px] after:rounded after:bg-gradient-to-r after:from-[#38bdf8] after:to-[#a855f7]">
                Learning Tracks
              </h4>
              <ul className="flex flex-col gap-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={openRoadmap}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    🗺️ Learning Roadmap
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      openCategory("js");
                      openHint("roadmap_assignments");
                    }}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    ⚡ JavaScript Masterclass
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCategory("php")}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    🐘 PHP Backend Engine
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      expandAll(true);
                      scrollToId("cat-progressive");
                    }}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    🚀 Progressive Pathway
                  </button>
                </li>
              </ul>
            </nav>

            {/* Productivity tools */}
            <nav aria-label="Productivity tools">
              <h4 className="relative mb-5 pb-2 text-base font-bold text-[var(--text)] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-[30px] after:rounded after:bg-gradient-to-r after:from-[#38bdf8] after:to-[#a855f7]">
                Productivity Tools
              </h4>
              <ul className="flex flex-col gap-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={continueLearning}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    🎯 Next Incomplete Task
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowBadges(true)}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    🏅 Achievement Badges
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBackup(true);
                      setImportMsg(null);
                    }}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    💾 Backup &amp; Restore
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-[var(--dim)] transition hover:text-[var(--accent)]"
                  >
                    ⏱️ Focus Pomodoro Timer
                  </button>
                </li>
              </ul>
            </nav>

            {/* Platform status */}
            <div>
              <h4 className="relative mb-5 pb-2 text-base font-bold text-[var(--text)] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-[30px] after:rounded after:bg-gradient-to-r after:from-[#38bdf8] after:to-[#a855f7]">
                Platform Status
              </h4>
              <div className="space-y-2 text-[13px]">
                {[
                  ["Total Assignments", `${stats.total} Active`],
                  ["Tasks Completed", `${stats.completed} / ${stats.total}`],
                  ["Overall Progress", `${stats.pct}%`],
                  ["Progress Storage", "Saved in this app"],
                ].map(([label, value]) => (
                  <p
                    key={label}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-2"
                  >
                    <span className="text-[var(--dim)]">{label}</span>
                    <span className="font-semibold text-[var(--text)]">{value}</span>
                  </p>
                ))}
                <p className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)]/60 px-3 py-2">
                  <span className="text-[var(--dim)]">Server Health</span>
                  <span className="font-semibold text-[var(--success)]">
                    ● Online &amp; Synced
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Footer bottom bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-[13px] text-[var(--dim)]">
            <p>
              © 2026 <strong className="text-[var(--text)]">STC Developers</strong>{" "}
              — Crafted with precision for ambitious developers. · Mentored by:
              Sir Mukesh · Developed by Faiz Muhammad
            </p>
            <span className="flex items-center gap-4">
              <span className="text-[#64748b]">Persistent Cross-Device Ready</span>
              {/* The Top button lives in the footer (Faiz,
                  2026-12-05: "top wala btn footer ma ho na chaya"). */}
              <BackToTop />
            </span>
          </div>
        </div>
      </footer>

      {/* ---------- Achievements modal ---------- */}
      {showBadges && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[8px]"
          role="dialog"
          aria-label="Student milestones and badges"
          onClick={() => setShowBadges(false)}
        >
          <div
            className="fade-in-content max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                🏅 Student Milestones &amp; Badges
              </h3>
              <button
                type="button"
                onClick={() => setShowBadges(false)}
                aria-label="Close badges"
                className="text-2xl leading-none text-[var(--dim)] hover:text-[var(--text)]"
              >
                ×
              </button>
            </div>
            <p className="mb-5 text-sm text-[var(--dim)]">
              Complete tasks across web technologies to unlock developer
              badges!
            </p>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {badges.map((b) => (
                <li
                  key={b.id}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 transition ${
                    b.earned
                      ? "border-amber-500/50 bg-amber-500/[0.08]"
                      : "border-[var(--border)] bg-[var(--surface-alt)] opacity-45"
                  }`}
                >
                  <span className="text-[29px]">{b.icon}</span>
                  <span>
                    <span
                      className={`block text-sm font-bold ${b.earned ? "text-[var(--warning-strong)]" : "text-[var(--dim)]"}`}
                    >
                      {b.name} {b.earned ? "✅" : "🔒"}
                    </span>
                    <span className="block text-xs text-[var(--dim)]">
                      {b.desc}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ---------- Backup & restore modal ---------- */}
      {showBackup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[8px]"
          role="dialog"
          aria-label="Progress backup and restore"
          onClick={() => setShowBackup(false)}
        >
          <div
            className="fade-in-content max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                💾 Progress Backup &amp; Restore
              </h3>
              <button
                type="button"
                onClick={() => setShowBackup(false)}
                aria-label="Close backup and restore"
                className="text-2xl leading-none text-[var(--dim)] hover:text-[var(--text)]"
              >
                ×
              </button>
            </div>
            <p className="mb-6 text-sm text-[var(--dim)]">
              Export your completed assignments record to take to another
              device, or restore a previously saved backup file.
            </p>
            <div className="flex flex-col gap-3.5">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="text-xl">📥</span>
                  <div>
                    <h4 className="text-[15px] font-bold text-[var(--text)]">
                      Export Progress (JSON)
                    </h4>
                    <p className="text-xs text-[var(--dim)]">
                      Download a backup file of all your completed tasks.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportBackup}
                  className="smart-btn smart-btn-primary mt-1.5 w-full justify-center"
                >
                  📥 Download Backup File
                </button>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="text-xl">📤</span>
                  <div>
                    <h4 className="text-[15px] font-bold text-[var(--text)]">
                      Restore from Backup (JSON)
                    </h4>
                    <p className="text-xs text-[var(--dim)]">
                      Upload your previously saved JSON file to restore
                      progress.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => importRef.current?.click()}
                  className="smart-btn mt-1.5 w-full justify-center"
                  style={{
                    background: "rgba(56, 189, 248, 0.15)",
                    borderColor: "var(--accent)",
                    color: "var(--accent)",
                  }}
                >
                  📤 Upload &amp; Restore File
                </button>
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  aria-label="Choose backup file to restore"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFile(f);
                    e.target.value = "";
                  }}
                />
                {importMsg && (
                  <p className="mt-2 text-xs font-semibold text-[#0e9f6e]">{importMsg}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Profile modal ---------- */}
      {showProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[8px]"
          role="dialog"
          aria-label="Student profile"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="fade-in-content w-full max-w-[440px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                👤 Student Profile &amp; Security
              </h3>
              <button
                type="button"
                onClick={() => setShowProfile(false)}
                aria-label="Close profile"
                className="text-2xl leading-none text-[var(--dim)] hover:text-[var(--text)]"
              >
                ×
              </button>
            </div>
            <div className="mb-3.5 flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2">
              <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-gradient-to-br from-[#facc15] to-[#f97316] text-lg font-extrabold text-[#0f172a]">
                {username.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="text-[15px] font-bold text-[var(--text)]">
                  @{username}
                </p>
                <p className="text-xs text-[var(--dim)]">
                  {stats.completed} / {stats.total} tasks completed (
                  {stats.pct}%) · {rankTitle(stats.pct)}
                </p>
              </div>
            </div>
            <h4 className="mb-2.5 flex items-center gap-1.5 text-sm font-bold uppercase tracking-[0.5px] text-[var(--accent)]">
              🔑 Change Account Password
            </h4>
            <p className="mb-3 text-sm leading-relaxed text-[var(--dim)]">
              You can change your own portal password here — type your
              current password, then your new one. From your next sign-in,
              only the new password will work.
            </p>
            <form onSubmit={submitPasswordChange} className="space-y-3">
              <div>
                <label
                  htmlFor="pw-current"
                  className="mb-1.5 block text-sm text-[var(--dim)]"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    {...FIELDS.changeStudentPassword.currentPassword}
                    id="pw-current"
                    type={pwCurrentVisible ? "text" : "password"}
                    autoComplete="current-password"
                    value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 pr-12 text-base text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none focus:ring-[3px] focus:ring-[var(--accent)]/20"
                  />
                  <PasswordVisibilityButton
                    visible={pwCurrentVisible}
                    onToggle={() => setPwCurrentVisible((v) => !v)}
                    label="current password"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="pw-new"
                  className="mb-1.5 block text-sm text-[var(--dim)]"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    {...FIELDS.changeStudentPassword.newPassword}
                    id="pw-new"
                    type={pwNewVisible ? "text" : "password"}
                    autoComplete="new-password"
                    value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)}
                    placeholder="Enter new password (at least 4 characters)"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 pr-12 text-base text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none focus:ring-[3px] focus:ring-[var(--accent)]/20"
                  />
                  <PasswordVisibilityButton
                    visible={pwNewVisible}
                    onToggle={() => setPwNewVisible((v) => !v)}
                    label="new password"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="pw-confirm"
                  className="mb-1.5 block text-sm text-[var(--dim)]"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="pw-confirm"
                    type={pwConfirmVisible ? "text" : "password"}
                    autoComplete="new-password"
                    value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)}
                    placeholder="Type the new password again"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 pr-12 text-base text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none focus:ring-[3px] focus:ring-[var(--accent)]/20"
                  />
                  <PasswordVisibilityButton
                    visible={pwConfirmVisible}
                    onToggle={() => setPwConfirmVisible((v) => !v)}
                    label="confirm password"
                  />
                </div>
              </div>
              {pwError && (
                <p role="alert" className="text-sm font-semibold text-[var(--danger)]">
                  {pwError}
                </p>
              )}
              {pwMsg && (
                <p role="status" className="text-sm font-semibold text-[#0e9f6e]">
                  {pwMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                className="smart-btn smart-btn-primary w-full justify-center"
              >
                {changePasswordMutation.isPending
                  ? "Changing…"
                  : "🔑 Change Password"}
              </button>
            </form>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowProfile(false)}
                className="smart-btn flex-1 justify-center"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="smart-btn flex-1 justify-center"
                style={{
                  background: "rgba(239, 68, 68, 0.12)",
                  borderColor: "rgba(239, 68, 68, 0.35)",
                  color: "var(--danger)",
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Notes & roadmap modal ---------- */}
      {showNotes && (
        <NotesModal
          onClose={() => setShowNotes(false)}
          onOpenRoadmap={() => {
            setShowNotes(false);
            openRoadmap();
          }}
          onOpenHtmlNotes={() => {
            setShowNotes(false);
            setShowHtmlNotes(true);
          }}
          onOpenCssNotes={() => {
            setShowNotes(false);
            setShowCssNotes(true);
          }}
          onOpenJsNotes={() => {
            setShowNotes(false);
            setShowJsNotes(true);
          }}
          onOpenPhpNotes={() => {
            setShowNotes(false);
            setShowPhpNotes(true);
          }}
        />
      )}

      {/* ---------- HTML notes viewer ---------- */}
      {showHtmlNotes && (
        <NotesViewer onBack={() => setShowHtmlNotes(false)} />
      )}

      {/* ---------- CSS notes viewer ---------- */}
      {showCssNotes && (
        <NotesViewer subject="css" onBack={() => setShowCssNotes(false)} />
      )}

      {/* ---------- JavaScript notes viewer ---------- */}
      {showJsNotes && (
        <NotesViewer subject="js" onBack={() => setShowJsNotes(false)} />
      )}

      {/* ---------- PHP notes viewer ---------- */}
      {showPhpNotes && (
        <NotesViewer subject="php" onBack={() => setShowPhpNotes(false)} />
      )}

      {/* ---------- Assignment file viewer (in-app, no new tab) ---------- */}
      {viewerTask && (
        <AssignmentViewer
          path={viewerTask.path}
          filePaths={data.filePaths}
          taskKey={viewerTask.key}
          completed={
            viewerTask.key ? completedSet.has(viewerTask.key) : false
          }
          onToggleComplete={(completed) => {
            if (viewerTask.key) {
              toggleMutation.mutate({
                taskKey: viewerTask.key,
                completed,
              });
            }
          }}
          onDownload={(p) => downloadMutation.mutate(p)}
          onBack={() => setViewerTask(null)}
        />
      )}

      {/* ---------- JavaScript hint modal (original portal) ---------- */}
      {hintKey && hint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[8px]"
          role="dialog"
          aria-label="JavaScript task hint"
          onClick={() => setHintKey(null)}
        >
          <div
            className="fade-in-content flex max-h-[88vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-alt)] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[26px]">💡</span>
                <div>
                  <h3 className="text-lg font-bold leading-tight text-[var(--text)]">
                    {hint.title}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-[0.5px] text-[var(--warning)]">
                    {hint.badge}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHintKey(null)}
                aria-label="Close hint"
                className="text-2xl leading-none text-[var(--dim)] hover:text-[var(--text)]"
              >
                ×
              </button>
            </div>

            <div className="flex flex-col gap-3.5 overflow-y-auto px-6 py-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  htmlFor="hint-task-select"
                  className="text-sm font-semibold text-[var(--dim)]"
                >
                  Select JS Task:
                </label>
                <select
                  id="hint-task-select"
                  value={hintKey}
                  onChange={(e) => openHint(e.target.value)}
                  className="w-full min-w-0 flex-1 cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:min-w-[220px]"
                >
                  {JS_HINT_KEYS.map((k) => {
                    const h = JS_HINTS[k];
                    return h ? (
                      <option key={k} value={k}>
                        {h.title} ({h.badge})
                      </option>
                    ) : null;
                  })}
                </select>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/60 p-3.5">
                <p className="mb-1.5 text-[13px] font-bold uppercase tracking-[0.5px] text-[var(--accent)]">
                  🎯 Task Objective
                </p>
                <p className="text-sm leading-relaxed text-[var(--dim)]">
                  <RichText text={hint.objective} />
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3.5">
                <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.5px] text-[var(--warning)]">
                  🧠 Step-by-Step Approach (Logic)
                </p>
                <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-[var(--text)]">
                  {hint.steps.map((s, i) => (
                    <li key={i}>
                      <RichText text={s} />
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-[#1e293b] bg-[#020617] p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[13px] font-bold uppercase tracking-[0.5px] text-[#a855f7]">
                    💻 Code Syntax Hint &amp; Template
                  </p>
                  <button
                    type="button"
                    onClick={() => copyHintCode(hint.code)}
                    className="smart-btn !min-h-0 px-2.5 py-1 text-xs"
                    style={{
                      background: "rgba(56, 189, 248, 0.15)",
                      borderColor: "rgba(56, 189, 248, 0.3)",
                      color: "var(--accent)",
                    }}
                  >
                    {copied ? "✅ Copied!" : "📋 Copy Code"}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-[#090d16] p-3 font-mono text-[13px] leading-relaxed text-[#38bdf8]">
                  {hint.code}
                </pre>
              </div>

              <div className="rounded-md border-l-[3px] border-[var(--accent)] bg-[var(--accent)]/[0.08] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--dim)]">
                💡 <strong className="text-[var(--text)]">Pro Tip:</strong>{" "}
                <RichText text={hint.tip} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border)] bg-[var(--surface-alt)] px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  const p = hint.path;
                  setHintKey(null);
                  openTaskFile(p);
                }}
                className="smart-btn smart-btn-primary"
                style={{ fontSize: "0.85rem", padding: "8px 16px" }}
              >
                🚀 Open Task File
              </button>
              <button
                type="button"
                onClick={() => setHintKey(null)}
                className="smart-btn"
                style={{ fontSize: "0.85rem", padding: "8px 16px" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Sync toast ---------- */}
      {toast && (
        <div
          role="status"
          className="sync-toast fixed bottom-5 right-5 z-[60] rounded-full bg-[#10b981] px-[18px] py-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Root: local sign-in gate in front of the dashboard. The portal    */
/*  has ONE theme — Light only (Faiz, 2026-12-07: "light dark theme   */
/*  wala btn hata ho srif light theme rakho") — pinned on the          */
/*  document root below; there is no theme button anywhere.            */
/* ------------------------------------------------------------------ */
// The Admin Portal has no button anywhere on the student side
// (Faiz, 2026-12-08: "Form ma Admin portal wala btn hata do ...
// admin url ma /admin likha to admin site aya"). It opens only
// when the URL itself ends in /admin — like the original's
// separate /admin page. A #admin / #/admin fragment is accepted
// too, for plain-browser links where the path cannot be edited;
// either way the panel still gates on its own admin login.
function isAdminUrl(): boolean {
  try {
    const path = window.location.pathname.replace(/\/+$/, "");
    if (path === "/admin" || path.endsWith("/admin")) return true;
    return window.location.hash.replace(/^#\/?/, "") === "admin";
  } catch {
    return false;
  }
}

export function App() {
  const [adminOpen, setAdminOpen] = useState<boolean>(() => isAdminUrl());
  const [roadmapRequest, setRoadmapRequest] = useState(false);

  useEffect(() => {
    function onUrlChange() {
      setAdminOpen(isAdminUrl());
    }
    window.addEventListener("hashchange", onUrlChange);
    window.addEventListener("popstate", onUrlChange);
    return () => {
      window.removeEventListener("hashchange", onUrlChange);
      window.removeEventListener("popstate", onUrlChange);
    };
  }, []);

  function closeAdmin() {
    setAdminOpen(false);
    try {
      // Leave the /admin address behind too, so the student portal
      // the admin returns to does not reopen the panel on refresh.
      const path = window.location.pathname.replace(/\/admin\/?$/, "/");
      if (path !== window.location.pathname || window.location.hash) {
        window.history.replaceState(
          null,
          "",
          path + window.location.search,
        );
      }
    } catch {
      // address stays — the panel is closed either way
    }
  }
  const [username, setUsername] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(USERNAME_KEY);
    } catch {
      return null;
    }
  });
  // The login username (what the student typed / the registered
  // account's username) and the activity session this sign-in opened —
  // the dashboard's per-user history and heartbeat are filed under
  // these, while `username` above stays the display name.
  const [loginUsername, setLoginUsername] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(LOGIN_USERNAME_KEY) ??
        window.localStorage.getItem(USERNAME_KEY) ??
        ""
      );
    } catch {
      return "";
    }
  });
  const [sessionId, setSessionId] = useState<number | null>(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      const n = raw ? Number(raw) : NaN;
      return Number.isFinite(n) && n > 0 ? n : null;
    } catch {
      return null;
    }
  });
  // Light theme only — pin it on the root (index.html already ships
  // data-theme="light", so there is no dark flash) and clear any
  // Dark choice saved by the old toggle, so a device that had Dark
  // selected comes back Light and stays Light.
  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    try {
      window.localStorage.removeItem("stc-developers-theme");
    } catch {
      // storage unavailable — Light is pinned either way
    }
  }, []);

  function login(
    name: string,
    loginName: string,
    newSessionId: number | null,
    advanceAccess: boolean,
  ) {
    try {
      window.localStorage.setItem(USERNAME_KEY, name);
      window.localStorage.setItem(LOGIN_USERNAME_KEY, loginName);
      window.localStorage.setItem(ADVANCE_KEY, advanceAccess ? "1" : "0");
      if (newSessionId) {
        window.localStorage.setItem(SESSION_KEY, String(newSessionId));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // storage unavailable — session-only sign-in still works
    }
    setUsername(name);
    setLoginUsername(loginName);
    setSessionId(newSessionId);
  }

  function logout() {
    // Close the activity session so the admin's active-time record
    // ends at Logout (fire-and-forget — local sign-out never waits).
    if (sessionId) {
      api.endSession({ sessionId }).catch(() => undefined);
    }
    try {
      window.localStorage.removeItem(USERNAME_KEY);
      window.localStorage.removeItem(LOGIN_USERNAME_KEY);
      window.localStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem(ADVANCE_KEY);
    } catch {
      // ignore
    }
    setUsername(null);
    setLoginUsername("");
    setSessionId(null);
  }

  if (adminOpen) {
    return (
      <AdminDashboard
        onBack={closeAdmin}
        onOpenRoadmap={() => {
          closeAdmin();
          setRoadmapRequest(true);
        }}
      />
    );
  }
  if (!username) {
    return (
      <LoginScreen onLogin={login} />
    );
  }
  return (
    <Dashboard
      username={username}
      loginUsername={loginUsername}
      sessionId={sessionId}
      onLogout={logout}
      roadmapRequest={roadmapRequest}
      onRoadmapRequestDone={() => setRoadmapRequest(false)}
    />
  );
}
