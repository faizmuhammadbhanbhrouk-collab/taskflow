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
import { PasswordVisibilityButton } from "./PasswordToggle";
import { BackToTop } from "./BackToTop";
import { getDeviceId, getDeviceLabel } from "./device";
import stcLogo from "./assets/stc_logo.png";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type Students = ApiResponse<typeof api, "listStudents">;
type Student = Students["students"][number];


function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// The admin's own local day (YYYY-MM-DD) — per-user "aaj ka active
// time" is read against the same calendar day the students' browsers
// file their heartbeats under.
function localDay(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmtDay(day: string): string {
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Active time the way a person says it: "2h 05m", "45 min", "0 min".
function fmtDuration(totalSeconds: number): string {
  const totalMinutes = Math.round(totalSeconds / 60);
  if (totalMinutes <= 0) return totalSeconds > 0 ? "less than 1 min" : "0 min";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m} min`;
}

// Avatar colours for the students table, like the original admin's
// coloured initial circles — picked deterministically from the
// username so a student keeps the same colour on every visit.
const AVATAR_COLORS = [
  "#f59e0b",
  "#0ea5e9",
  "#10b981",
  "#a855f7",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
  "#ef4444",
];

function avatarColor(username: string): string {
  let h = 0;
  for (const ch of username.toLowerCase()) {
    h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return AVATAR_COLORS[h % AVATAR_COLORS.length] ?? "#0ea5e9";
}

// Account Role — the Register New Student form's dropdown, exactly as
// in the original portal's form Faiz screenshotted (2026-12-03):
// 👩‍🎓 Student Developer / Instructor / Mentor / 🛡️ Administrator.
// The stored value is the short key; the label is what the admin sees.
type StudentRole = "student" | "mentor" | "admin";
const ROLE_OPTIONS: { value: StudentRole; label: string }[] = [
  { value: "student", label: "👩‍🎓 Student Developer" },
  { value: "mentor", label: "🧑‍🏫 Instructor / Mentor" },
  { value: "admin", label: "🛡️ Administrator" },
];
function roleLabel(role: string): string {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? "👩‍🎓 Student Developer";
}
function roleBadgeStyle(role: string): {
  background: string;
  borderColor: string;
  color: string;
} {
  if (role === "admin")
    return {
      background: "rgba(245,158,11,0.12)",
      borderColor: "rgba(245,158,11,0.4)",
      color: "var(--warning)",
    };
  if (role === "mentor")
    return {
      background: "rgba(168,85,247,0.12)",
      borderColor: "rgba(168,85,247,0.4)",
      color: "var(--violet)",
    };
  return {
    background: "rgba(56,189,248,0.1)",
    borderColor: "rgba(56,189,248,0.35)",
    color: "var(--info)",
  };
}

// 🎲 AUTO GENERATE — a readable random password for a new account,
// like the original form's auto-generate button.
function generatePassword(): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  const buf = new Uint32Array(10);
  window.crypto.getRandomValues(buf);
  for (const n of buf) out += chars[n % chars.length];
  return out;
}

// Admin session, stored on this device only — the same pattern as the
// original TaskFlow Pro admin page (sirsuneel.netlify.app/admin): the
// admin login gate always comes first, and a saved session reopens the
// dashboard directly until Logout.
const ADMIN_SESSION_KEY = "stc-developers-admin-session";
// The admin credential itself is never in the client: the login form
// sends what was typed to the server's adminLogin action, which is
// the only place the expected password lives.

function readAdminSession(): string | null {
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      "username" in parsed &&
      typeof (parsed as { username: unknown }).username === "string"
    ) {
      return (parsed as { username: string }).username;
    }
    return null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Admin Login — a faithful copy of the original admin page's login */
/*  view: dark backdrop with soft sky/violet glows, centred card     */
/*  with the sky→violet top bar, shield badge, "Admin Control        */
/*  Center" heading, uppercase labels, the blue Unlock button and    */
/*  the "← Return to Student Portal" link. The dashboard itself      */
/*  never renders before this login succeeds.                        */
/* ------------------------------------------------------------------ */
function AdminLogin({
  onUnlock,
  onReturn,
}: {
  onUnlock: (username: string) => void;
  onReturn: () => void;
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
      api.adminLogin(args),
    onSuccess: (res) => {
      if (res.ok && res.username) {
        setError(null);
        onUnlock(res.username);
      } else {
        setError(
          "❌ Invalid username or password (Admin/Mentor access only).",
        );
      }
    },
    onError: () =>
      setError("⚠️ The login could not be checked — please try again."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter the admin username.");
      return;
    }
    if (!password) {
      setError("Please enter the admin password.");
      return;
    }
    loginMutation.mutate({
      username: username.trim(),
      password,
    });
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10 text-[var(--text)]"
      style={{
        backgroundColor: "var(--bg)",
        backgroundImage:
          "radial-gradient(at 0% 0%, rgba(56, 189, 248, 0.08) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(168, 85, 247, 0.08) 0px, transparent 50%)",
      }}
    >
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <div
        className="relative w-full max-w-[440px] overflow-hidden rounded-[20px] border border-[var(--border)] p-6 sm:p-10"
        style={{
          background: "var(--surface)",
          backdropFilter: "blur(20px)",
          boxShadow:
            "0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 30px rgba(56, 189, 248, 0.15)",
        }}
      >
        {/* Sky → violet top bar, like the original login card */}
        <span
          aria-hidden="true"
          className="absolute left-0 right-0 top-0 h-1"
          style={{
            background: "linear-gradient(90deg, #38bdf8, #a855f7)",
          }}
        />

        <div className="mb-8 text-center">
          <img
            src={stcLogo}
            alt="Super Sys-Tech Computers logo"
            className="mb-4 inline-block h-14 w-14 rounded-2xl bg-white object-contain p-1 shadow-[0_10px_25px_-5px_rgba(56,189,248,0.4)]"
          />
          <h2 className="text-2xl font-extrabold tracking-[-0.5px]">
            Admin Control Center
          </h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            STC Developers Management &amp; Student Registrar
          </p>
          <p className="mt-2 text-xs font-semibold text-[var(--dim)]">
            🎓 Mentored by: Sir Mukesh · Developed by: Faiz Muhammad
          </p>
        </div>

        <form onSubmit={submit}>
          <div className="mb-5">
            <label
              htmlFor="admin-username"
              className="mb-2 block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]"
            >
              Admin Username
            </label>
            <input
              {...FIELDS.adminLogin.username}
              id="admin-username"
              type="text"
              autoComplete="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
              required
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-[0.95rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
            />
          </div>
          <div className="mb-5">
            <label
              htmlFor="admin-password"
              className="mb-2 block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]"
            >
              Admin Password
            </label>
            <div className="relative">
              <input
                {...FIELDS.adminLogin.password}
                id="admin-password"
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 pr-12 text-[0.95rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
              />
              <PasswordVisibilityButton
                visible={passwordVisible}
                onToggle={() => setPasswordVisible((v) => !v)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="mt-2 w-full rounded-xl px-4 py-3 text-[0.92rem] font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #38bdf8, #2563eb)",
              boxShadow: "0 8px 20px rgba(56, 189, 248, 0.35)",
            }}
          >
            {loginMutation.isPending
              ? "🔐 Checking…"
              : "🔐 Unlock Admin Panel →"}
          </button>
        </form>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-[10px] border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-center text-[0.82rem] font-semibold text-[var(--danger)]"
          >
            {error}
          </p>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onReturn}
            className="inline-flex items-center gap-1.5 text-[0.82rem] text-[var(--dim)] transition hover:text-[var(--text)]"
          >
            ← Return to Student Portal
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Add / Edit Student — the registrar form, like the original       */
/*  admin page's Add/Edit Student modal: full name, username, the    */
/*  admin-assigned password, and an optional phone. In edit mode     */
/*  mode a blank password keeps the student's existing one. The add  */
/*  and edit forms are separate components because each input        */
/*  carries its own action's field limits.                           */
/* ------------------------------------------------------------------ */
const studentInputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-[0.95rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20";
const studentLabelClass =
  "mb-2 block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]";

function StudentFormShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 backdrop-blur-[6px] sm:items-center sm:p-4"
      role="dialog"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-t-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.6)] sm:rounded-[20px] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold text-white"
              style={{
                background: "linear-gradient(135deg, #a855f7, #7c3aed)",
                boxShadow: "0 6px 16px rgba(168,85,247,0.35)",
              }}
            >
              +
            </span>
            <span>
              <h3 className="text-xl font-extrabold leading-tight">{title}</h3>
              <p className="mt-0.5 text-sm text-[var(--dim)]">{subtitle}</p>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--dim)] transition hover:text-[var(--text)]"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function StudentFormButtons({
  pending,
  submitLabel,
  onClose,
}: {
  pending: boolean;
  submitLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="flex gap-2.5 pt-1">
      <button
        type="submit"
        disabled={pending}
        className="flex-1 rounded-xl px-4 py-3 text-[0.92rem] font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
        style={{
          background: "linear-gradient(135deg, #10b981, #059669)",
          boxShadow: "0 8px 20px rgba(16, 185, 129, 0.3)",
        }}
      >
        {pending ? "Saving…" : submitLabel}
      </button>
      <button
        type="button"
        onClick={onClose}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-[0.92rem] font-semibold text-[var(--dim)]"
      >
        Cancel
      </button>
    </div>
  );
}

function StudentFormError({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-[10px] border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-center text-[0.82rem] font-semibold text-[var(--danger)]"
    >
      {error}
    </p>
  );
}

function AddStudentForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<StudentRole>("student");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.addStudent({
        name: name.trim(),
        username: username.trim(),
        password,
        role,
        phone: phone.trim() ? phone.trim() : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      onSaved("✅ New student added");
    },
    onError: (e) =>
      setError(
        e instanceof Error ? e.message : "Could not save — please try again.",
      ),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the student's full name.");
      return;
    }
    if (!username.trim()) {
      setError("Please enter the student's username.");
      return;
    }
    if (!/^[a-z0-9_]+$/.test(username.trim())) {
      setError("Use only lowercase letters, numbers and underscores in the username.");
      return;
    }
    if (!password) {
      setError("Set a password for the new student — or press AUTO GENERATE.");
      return;
    }
    setError(null);
    saveMutation.mutate();
  }

  return (
    <StudentFormShell
      title="Register New Student"
      subtitle="Create a new student account in database"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="add-student-name" className={studentLabelClass}>
            Student Full Name
          </label>
          <input
            {...FIELDS.addStudent.name}
            id="add-student-name"
            type="text"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className={studentInputClass}
          />
        </div>
        <div>
          <label htmlFor="add-student-username" className={studentLabelClass}>
            Username <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            {...FIELDS.addStudent.username}
            id="add-student-username"
            type="text"
            autoComplete="off"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            placeholder="e.g. rahul123"
            aria-describedby="add-student-username-hint"
            className={studentInputClass}
          />
          <p id="add-student-username-hint" className="mt-1.5 text-xs text-[var(--dim)]">
            Only lowercase letters, numbers, and underscores.
          </p>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="add-student-password" className="block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]">
              Password <span className="text-[var(--danger)]">*</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setPassword(generatePassword());
                setShowPassword(true);
              }}
              className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold uppercase tracking-[0.4px] text-[var(--accent)] transition hover:text-[var(--info)]"
            >
              🎲 Auto Generate
            </button>
          </div>
          <div className="relative">
            <input
              {...FIELDS.addStudent.password}
              id="add-student-password"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter or generate password"
              className={`${studentInputClass} pr-12`}
            />
            <PasswordVisibilityButton
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="add-student-role" className={studentLabelClass}>
            Account Role
          </label>
          <select
            id="add-student-role"
            value={role}
            onChange={(e) => setRole(e.target.value as StudentRole)}
            className={`${studentInputClass} cursor-pointer appearance-none`}
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-student-phone" className={studentLabelClass}>
            Phone (optional)
          </label>
          <input
            {...FIELDS.addStudent.phone}
            id="add-student-phone"
            type="text"
            autoComplete="off"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03xx-xxxxxxx"
            className={studentInputClass}
          />
        </div>
        <StudentFormError error={error} />
        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-[0.92rem] font-bold text-[var(--text)] transition hover:bg-[var(--surface-alt)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="flex-1 rounded-xl px-4 py-3 text-[0.92rem] font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #38bdf8, #2563eb)",
              boxShadow: "0 8px 20px rgba(56, 189, 248, 0.35)",
            }}
          >
            {saveMutation.isPending ? "Saving…" : "➕ Register Student"}
          </button>
        </div>
      </form>
    </StudentFormShell>
  );
}

function EditStudentForm({
  student,
  onClose,
  onSaved,
}: {
  student: Student;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(student.name);
  const [username, setUsername] = useState(student.username);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<StudentRole>(student.role ?? "student");
  const [phone, setPhone] = useState(student.phone ?? "");
  const [error, setError] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.updateStudent({
        id: student.id,
        name: name.trim(),
        username: username.trim(),
        password: password ? password : undefined,
        role,
        phone: phone.trim() ? phone.trim() : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      onSaved("✏️ Student record updated");
    },
    onError: (e) =>
      setError(
        e instanceof Error ? e.message : "Could not save — please try again.",
      ),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the student's full name.");
      return;
    }
    if (!username.trim()) {
      setError("Please enter the student's username.");
      return;
    }
    setError(null);
    saveMutation.mutate();
  }

  return (
    <StudentFormShell
      title="Edit Student"
      subtitle={`Edit the record of ${student.name} — leave the password blank to keep the current one.`}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="edit-student-name" className={studentLabelClass}>
            Student Full Name
          </label>
          <input
            {...FIELDS.updateStudent.name}
            id="edit-student-name"
            type="text"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className={studentInputClass}
          />
        </div>
        <div>
          <label htmlFor="edit-student-username" className={studentLabelClass}>
            Username <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            {...FIELDS.updateStudent.username}
            id="edit-student-username"
            type="text"
            autoComplete="off"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            placeholder="e.g. rahul123"
            aria-describedby="edit-student-username-hint"
            className={studentInputClass}
          />
          <p id="edit-student-username-hint" className="mt-1.5 text-xs text-[var(--dim)]">
            Only lowercase letters, numbers, and underscores.
          </p>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="edit-student-password" className="block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]">
              Password (blank = keep current)
            </label>
            <button
              type="button"
              onClick={() => {
                setPassword(generatePassword());
                setShowPassword(true);
              }}
              className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold uppercase tracking-[0.4px] text-[var(--accent)] transition hover:text-[var(--info)]"
            >
              🎲 Auto Generate
            </button>
          </div>
          <div className="relative">
            <input
              {...FIELDS.updateStudent.password}
              id="edit-student-password"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••• (current password is saved)"
              className={`${studentInputClass} pr-12`}
            />
            <PasswordVisibilityButton
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="edit-student-role" className={studentLabelClass}>
            Account Role
          </label>
          <select
            id="edit-student-role"
            value={role}
            onChange={(e) => setRole(e.target.value as StudentRole)}
            className={`${studentInputClass} cursor-pointer appearance-none`}
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="edit-student-phone" className={studentLabelClass}>
            Phone (optional)
          </label>
          <input
            {...FIELDS.updateStudent.phone}
            id="edit-student-phone"
            type="text"
            autoComplete="off"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03xx-xxxxxxx"
            className={studentInputClass}
          />
        </div>
        <StudentFormError error={error} />
        <StudentFormButtons
          pending={saveMutation.isPending}
          submitLabel="💾 Save Changes"
          onClose={onClose}
        />
      </form>
    </StudentFormShell>
  );
}

/* ------------------------------------------------------------------ */
/*  User History — one login user's own record (Faiz: "admin ma      */
/*  login user ke history pata chala k user na kitna assignments     */
/*  keya han or din ma kitna time active rahata ha"): assignments    */
/*  is user ne kitne kiye (category-wise + recent events ke saath),  */
/*  aur roz kitna time active raha — aaj, pichhle 7 din, kul. Data   */
/*  server ke getUserHistory se aata hai: per-user progress aur      */
/*  heartbeat wali daily activity, jo is tracking ke baad se banti   */
/*  hai.                                                             */
/* ------------------------------------------------------------------ */
type UserHistory = ApiResponse<typeof api, "getUserHistory">;
type HistoryUser = UserHistory["users"][number];

function UserHistoryModal({
  user,
  onClose,
}: {
  user: HistoryUser;
  onClose: () => void;
}) {
  const maxDaily = Math.max(1, ...user.daily.map((d) => d.activeSeconds));
  const miniStats: { label: string; value: string; sub: string }[] = [
    {
      label: "✅ Assignments Done",
      value: `${user.assignmentsDone} / ${user.assignmentsTotal}`,
      sub: `${user.assignmentsPct}% complete — this user's own`,
    },
    {
      label: "⏱️ Active Today",
      value: fmtDuration(user.activeTodaySeconds),
      sub: "portal time for today",
    },
    {
      label: "📆 Active — Last 7 Days",
      value: fmtDuration(user.activeLast7DaysSeconds),
      sub: "total time over the last 7 days",
    },
    {
      label: "🕐 Total Active Time",
      value: fmtDuration(user.activeTotalSeconds),
      sub: `${user.loginCount} sign-ins in total`,
    },
  ];
  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 backdrop-blur-[6px] sm:items-center sm:p-4"
      role="dialog"
      aria-label={`History of ${user.name}`}
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-[560px] overflow-y-auto rounded-t-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.6)] sm:rounded-[20px] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold">📜 {user.name}</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              @{user.username}
              {user.registered ? "" : " · (no student record — open sign-in)"}
              {user.lastLoginAt
                ? ` · Last login: ${fmtDateTime(user.lastLoginAt)}`
                : " · Has not signed in yet"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user history"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--dim)] transition hover:text-[var(--text)]"
          >
            ✕
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          {miniStats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-3.5"
            >
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.4px] text-[var(--dim)]">
                {s.label}
              </p>
              <p className="mt-1 text-lg font-extrabold text-[var(--text)]">
                {s.value}
              </p>
              <p className="mt-0.5 text-[0.7rem] leading-snug text-[var(--dim)]">
                {s.sub}
              </p>
            </div>
          ))}
        </div>

        <h4 className="mb-2 text-sm font-bold text-[var(--text)]">
          📚 Category-wise Assignments ({user.assignmentsDone})
        </h4>
        {user.byCategory.length === 0 ? (
          <p className="mb-6 text-sm text-[var(--dim)]">
            This user has not completed any assignment yet — when
            they do, the count will appear here by category.
          </p>
        ) : (
          <ul className="mb-6 space-y-2.5">
            {user.byCategory.map((c) => (
              <li key={c.categoryId}>
                <div className="flex items-center justify-between gap-2 text-[0.82rem]">
                  <span className="font-semibold text-[var(--text)]">
                    {c.title}
                  </span>
                  <span className="font-bold text-[var(--info)]">
                    {c.done}/{c.total}
                  </span>
                </div>
                <div className="mt-1 h-[6px] overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#818cf8]"
                    style={{
                      width: `${c.total > 0 ? Math.round((c.done / c.total) * 100) : 0}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        <h4 className="mb-2 text-sm font-bold text-[var(--text)]">
          ⏱️ Daily Active Time
        </h4>
        {user.daily.length === 0 ? (
          <p className="mb-6 text-sm text-[var(--dim)]">
            No active time has been recorded for this user yet — time
            starts counting automatically while their dashboard stays open.
          </p>
        ) : (
          <ul className="mb-6 space-y-2">
            {user.daily.map((d) => (
              <li
                key={d.day}
                className="flex items-center gap-3 text-[0.82rem]"
              >
                <span className="w-[110px] shrink-0 font-semibold text-[var(--text)]">
                  {fmtDay(d.day)}
                </span>
                <span className="h-[6px] flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#10b981] to-[#34d399]"
                    style={{
                      width: `${Math.max(4, Math.round((d.activeSeconds / maxDaily) * 100))}%`,
                    }}
                  />
                </span>
                <span className="w-[76px] shrink-0 text-right font-bold text-[var(--success)]">
                  {fmtDuration(d.activeSeconds)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <h4 className="mb-2 text-sm font-bold text-[var(--text)]">
          📝 Recent Assignment History
        </h4>
        {user.recentTasks.length === 0 ? (
          <p className="mb-6 text-sm text-[var(--dim)]">
            No assignment events yet — when this user completes one, it
            will appear here with its name and time.
          </p>
        ) : (
          <ul className="mb-6 divide-y divide-[var(--border)]">
            {user.recentTasks.map((t, i) => (
              <li key={`${t.taskKey}-${t.at}-${i}`} className="py-2.5">
                <span className="block text-[0.88rem] font-semibold text-[var(--text)]">
                  {t.action === "completed" ? "✅" : "↩️"} {t.taskName}
                </span>
                <span className="block text-xs text-[var(--dim)]">
                  {t.categoryTitle ?? ""}
                  {t.categoryTitle ? " · " : ""}
                  {t.action === "completed"
                    ? "Completed"
                    : "Moved back to Pending"}{" "}
                  · {fmtDateTime(t.at)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <h4 className="mb-2 text-sm font-bold text-[var(--text)]">
          🕐 Recent Logins ({user.loginCount})
        </h4>
        {user.recentLogins.length === 0 ? (
          <p className="text-sm text-[var(--dim)]">
            No login record yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {user.recentLogins.map((l, i) => (
              <li
                key={`${l.at}-${i}`}
                className="py-2 text-[0.85rem] font-semibold text-[var(--dim)]"
              >
                {fmtDateTime(l.at)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/*  Admin Dashboard — unlocked only after the admin login above,     */
/*  laid out like the original admin page's post-login view          */
/*  (sirsuneel.netlify.app/admin): single-line, non-fixed navbar    */
/*  shield brand, "User Management & LMS Registrar" subtitle, a      */
/*  synced-status pill, Login Logs / Student Portal buttons, the     */
/*  amber admin pill and Logout; ONE tidy stats grid fed by the     */
/*  server's getAdminStats (registered students, the REAL all-time   */
/*  total logins, logins today / last 7 days, never-logged-in,       */
/*  per-user progress records, device locks, active time today —    */
/*  Faiz: "admin ma sub ho, jasa kitna user na login keya ha");      */
/*  then the full-width panel "👥 Registered Students" — with the   */
/*  original's header actions (Add New Student, Export / Restore     */
/*  JSON, Reset), a search + login-status filter toolbar and the     */
/*  students table (now with each student's own login count,         */
/*  assignments + active-time columns, a per-row History button      */
/*  opening the full history modal, and Active / never-logged-in     */
/*  status, plus Edit / Delete). The separate "🕐 Login Activity"    */
/*  and "📜 User History" boxes that used to sit under the table     */
/*  were removed as duplicates (Faiz, 2026-12-06: "admin ma jo box   */
/*  han wo extra hata do jo kam ka na ho or set karo"), and the       */
/*  header's Login Activity Logs button was removed too (Faiz,        */
/*  2026-12-07: "admin portal ma header sa Login Activity Logs hata   */
/*  ho") — each student's full history still opens from the table's   */
/*  History button. Faiz's standing                                  */
/*  instruction: the Admin Portal carries NO assignments —           */
/*  assignments live only on the student dashboard; this panel       */
/*  administers students and their records only. The original's      */
/*  Supabase engine is not copied: records live in this app's own    */
/*  database (the engine card honestly reads "App Database").        */
/*  Single-device locks ARE real here (Faiz, 2026-12-03: "🔒 Bound   */
/*  to System be karo"): the stats grid carries the original's       */
/*  System Device Locks card (N Bound / M Ready, from the server's   */
/*  getAdminStats), the students table has the Device / System Lock  */
/*  column (🔒 Bound to System with the bound device's label and     */
/*  date, 🔓 Ready to Bind, 🛡️ Admin (Any System) for admin-role     */
/*  accounts), the toolbar has the All Devices filter, and the       */
/*  header / row actions carry Reset All Locks and per-student       */
/*  Reset Lock — all wired to the server's lock state, which the     */
/*  student sign-in itself enforces. The admin can also bind by      */
/*  hand (Faiz: "admin us ko unlock or bind kar saka"): a Ready-to-  */
/*  Bind row carries a 🔒 Bind button that locks the account to      */
/*  THIS system (the browser the panel is open in) via the server's  */
/*  bindStudentDevice, and a bound row's button reads 🔓 Unlock.     */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/*  Supabase Setup — Faiz (2026-12-04): "ab supabase bana k bad ma    */
/*  bajo ga pher set kar na" — he will create a Supabase project and */
/*  send its details later, then it will be set. Faiz sent the       */
/*  details on 2026-12-07: they are saved on the server (the key is  */
/*  only ever shown as a masked preview), the connection is         */
/*  verified by the sync action, and registered student profiles    */
/*  sync into the project's stc_students table as a backup copy     */
/*  (the 🔄 Sync button below). The app's own database stays the     */
/*  working database. A publishable key cannot create the table,    */
/*  so when it is missing the panel shows the one-time setup SQL    */
/*  for the Supabase SQL Editor, with the honest sync status.       */
/*  Faiz (2026-12-07, with a screenshot of this panel): "admin ma ya */
/*  do box ma wo ek row banao Collapse ma ho taka acha laga" — the  */
/*  panel is collapsible (clicking its header opens/closes it;     */
/*  closed, only the title and the sync-status pill show, and it   */
/*  starts closed once profiles are synced), and the "Saved URL"   */
/*  box and the "Profile sync" box sit side by side in one row     */
/*  (stacked on phones) so the panel stays compact.                 */
/* ------------------------------------------------------------------ */
function SupabaseSetupPanel() {
  const queryClient = useQueryClient();
  const configQuery = useQuery({
    queryKey: ["supabaseConfig"],
    queryFn: () => api.getSupabaseConfig({}),
  });
  const [projectUrl, setProjectUrl] = useState("");
  const [anonKey, setAnonKey] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncSql, setSyncSql] = useState<string | null>(null);
  // Collapsible panel: null = automatic (starts closed once profiles
  // are synced, open while setup still needs attention); clicking the
  // header pins it open or closed.
  const [expandedOverride, setExpandedOverride] = useState<boolean | null>(
    null,
  );
  const prefilledRef = useRef(false);

  const syncMutation = useMutation({
    mutationFn: async () => await api.syncProfilesToSupabase({}),
    onSuccess: (data) => {
      setSyncMsg(data.message);
      setSyncSql(data.sql);
    },
    onError: (e) => {
      setSyncSql(null);
      setSyncMsg(
        e instanceof Error
          ? e.message
          : "The Supabase sync could not run — please try again.",
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["supabaseConfig"] }),
  });

  useEffect(() => {
    const url = configQuery.data?.projectUrl;
    if (url && !prefilledRef.current) {
      prefilledRef.current = true;
      setProjectUrl(url);
    }
  }, [configQuery.data?.projectUrl]);

  const saveMutation = useMutation({
    mutationFn: async () =>
      await api.saveSupabaseConfig({
        projectUrl: projectUrl.trim(),
        anonKey: anonKey.trim(),
      }),
    onSuccess: () => {
      setFormError(null);
      setAnonKey("");
      setSavedMsg(
        "Details saved — ready to connect. Send a message when your Supabase project is ready and the connection will be verified and switched on.",
      );
    },
    onError: (e) => {
      setSavedMsg(null);
      setFormError(
        e instanceof Error
          ? e.message
          : "The Supabase details could not be saved — please try again.",
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["supabaseConfig"] }),
  });

  const clearMutation = useMutation({
    mutationFn: async () => await api.clearSupabaseConfig({}),
    onSuccess: () => {
      setConfirmClear(false);
      setProjectUrl("");
      setAnonKey("");
      setSavedMsg(null);
      setFormError(null);
    },
    onError: () => setFormError("The saved details could not be removed — please try again."),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["supabaseConfig"] }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    if (!projectUrl.trim()) {
      setFormError("Please paste your Supabase Project URL first.");
      return;
    }
    if (!anonKey.trim()) {
      setFormError(
        configQuery.data?.hasAnonKey
          ? "Please paste the anon / publishable key again to save changes."
          : "Please paste your Supabase anon / publishable key.",
      );
      return;
    }
    setFormError(null);
    saveMutation.mutate();
  }

  const cfg = configQuery.data;
  const configured = Boolean(cfg?.configured);
  const expanded =
    expandedOverride ??
    !(configured && cfg?.lastSyncStatus === "synced");

  return (
    <section
      aria-label="Supabase setup"
      className="mb-8 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_15px_rgba(0,0,0,0.2)] sm:p-6"
    >
      {/* Collapsible header: the whole row is the toggle. Closed, only
          the title and the sync-status pill show. */}
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="supabase-setup-body"
        onClick={() => setExpandedOverride(!expanded)}
        className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#38bdf8]/40"
      >
        <span className="flex flex-wrap items-center gap-2 text-[1.1rem] font-bold">
          <span aria-hidden="true">🟢</span> Supabase Setup
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.78rem] font-bold"
            style={
              configured
                ? {
                    background: "rgba(56,189,248,0.12)",
                    borderColor: "rgba(56,189,248,0.4)",
                    color: "var(--info)",
                  }
                : {
                    background: "rgba(245,158,11,0.12)",
                    borderColor: "rgba(245,158,11,0.4)",
                    color: "var(--warning)",
                  }
            }
          >
            {configured
              ? cfg?.lastSyncStatus === "synced"
                ? "✓ Profiles synced to Supabase"
                : "✓ Details saved — ready to connect"
              : "Waiting for your Supabase project"}
          </span>
          <span
            aria-hidden="true"
            className={`text-[0.9rem] text-[var(--dim)] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </span>
      </button>

      {expanded && (
        <div id="supabase-setup-body" className="mt-4">
          <p className="mb-4 max-w-[720px] text-sm leading-relaxed text-[var(--dim)]">
            Create your Supabase project, then paste its details here — or
            send them in chat and they will be set for you. Student
            profiles (including the ones imported from your TaskFlow Pro
            backup, 7 Dec 2026) sync into the project&apos;s{" "}
            <strong className="text-[var(--text)]">stc_students</strong>{" "}
            table as a backup copy; this app&apos;s own database stays
            the main record for logins, progress and history.
          </p>

      <ol className="mb-5 grid gap-2 text-sm leading-relaxed text-[var(--dim)] sm:grid-cols-2">
        <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2.5">
          <strong className="text-[var(--text)]">1.</strong> Go to{" "}
          <a
            href="https://supabase.com"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[var(--accent)] underline"
          >
            supabase.com
          </a>{" "}
          and create a new project.
        </li>
        <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2.5">
          <strong className="text-[var(--text)]">2.</strong> Open Project
          Settings → API in that project.
        </li>
        <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2.5">
          <strong className="text-[var(--text)]">3.</strong> Copy the
          Project URL and the anon / publishable key.
        </li>
        <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2.5">
          <strong className="text-[var(--text)]">4.</strong> Paste both
          below and Save — or send them in chat.
        </li>
      </ol>

      {/* The two status boxes in one row (side by side on wider
          screens, stacked on phones). */}
      {cfg?.configured && (
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <p className="break-words rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-3 text-sm leading-relaxed text-[var(--dim)]">
            Saved URL:{" "}
            <strong className="break-all text-[var(--text)]">{cfg.projectUrl}</strong>
            {cfg.anonKeyPreview || cfg.updatedAt ? (
              <span className="mt-1.5 block">
                {cfg.anonKeyPreview ? (
                  <>
                    Key:{" "}
                    <strong className="text-[var(--text)]">{cfg.anonKeyPreview}</strong>
                  </>
                ) : null}
                {cfg.updatedAt ? (
                  <>
                    {cfg.anonKeyPreview ? " · " : ""}Saved{" "}
                    {fmtDateTime(cfg.updatedAt)}
                  </>
                ) : null}
              </span>
            ) : null}
          </p>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-3">
            <div className="flex flex-col items-start gap-3">
              <p className="min-w-0 text-sm leading-relaxed text-[var(--dim)]">
              <strong className="text-[var(--text)]">
                Profile sync (table: stc_students):
              </strong>{" "}
              Profiles sync without passwords — login passwords stay only
              in this app&apos;s database, never in Supabase.{" "}
              {cfg?.lastSyncStatus === "synced" ? (
                <>
                  ✓ {cfg.lastSyncCount ?? 0} profiles synced
                  {cfg.lastSyncAt
                    ? ` · ${fmtDateTime(cfg.lastSyncAt)}`
                    : ""}
                </>
              ) : cfg?.lastSyncStatus === "table-missing" ? (
                <>Table not created yet — run the setup SQL below once, then Sync.</>
              ) : cfg?.lastSyncStatus === "rls-denied" ? (
                <>Supabase refused the write — run the setup SQL below (it adds the table policies), then Sync.</>
              ) : cfg?.lastSyncStatus ? (
                <>Last attempt: {cfg.lastSyncStatus} — press Sync to try again.</>
              ) : (
                <>Not synced yet — press Sync to copy all registered student profiles to Supabase.</>
              )}
            </p>
            <button
              type="button"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-[0.85rem] font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #0284c7, #2563eb)",
                boxShadow: "0 6px 16px rgba(2,132,199,0.3)",
              }}
            >
              {syncMutation.isPending ? "Syncing…" : "🔄 Sync Profiles to Supabase"}
            </button>
          </div>
          {syncMsg && (
            <p className="mt-2 text-sm font-semibold text-[var(--success)]">
              {syncMsg}
            </p>
          )}
          {(syncSql ??
            (cfg?.lastSyncStatus === "table-missing" ||
            cfg?.lastSyncStatus === "rls-denied"
              ? cfg.createTableSql
              : null)) && (
            <div className="mt-3">
              <p className="text-sm leading-relaxed text-[var(--dim)]">
                <strong className="text-[var(--text)]">
                  One-time table setup:
                </strong>{" "}
                open your Supabase project → <strong className="text-[var(--text)]">SQL Editor</strong> →
                paste this SQL → <strong className="text-[var(--text)]">Run</strong> —
                then press <strong className="text-[var(--text)]">Sync Profiles to Supabase</strong> again.
                (A publishable key cannot create tables by itself, so this
                one step is done in the Supabase dashboard.)
              </p>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[var(--border)] bg-[var(--code-bg)] p-3 font-mono text-[0.72rem] leading-relaxed text-[var(--code-text)]">
                {syncSql ??
                  (cfg?.lastSyncStatus === "table-missing" ||
                  cfg?.lastSyncStatus === "rls-denied"
                    ? cfg.createTableSql
                    : "")}
              </pre>
            </div>
          )}
          </div>
        </div>
      )}

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label
            htmlFor="supabase-project-url"
            className="mb-2 block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]"
          >
            Supabase Project URL
          </label>
          <input
            {...FIELDS.saveSupabaseConfig.projectUrl}
            id="supabase-project-url"
            type="url"
            inputMode="url"
            autoComplete="off"
            value={projectUrl}
            onChange={(e) => setProjectUrl(e.target.value)}
            placeholder="https://your-project.supabase.co"
            className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-[0.95rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
          />
        </div>
        <div className="min-w-0">
          <label
            htmlFor="supabase-anon-key"
            className="mb-2 block text-[0.82rem] font-semibold uppercase tracking-[0.5px] text-[var(--dim)]"
          >
            Anon / Publishable Key
          </label>
          <input
            {...FIELDS.saveSupabaseConfig.anonKey}
            id="supabase-anon-key"
            type="text"
            autoComplete="off"
            value={anonKey}
            onChange={(e) => setAnonKey(e.target.value)}
            placeholder={
              cfg?.hasAnonKey
                ? `Saved (${cfg.anonKeyPreview ?? "key on file"}) — paste again to change`
                : "Paste the anon / publishable key"
            }
            className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 font-mono text-[0.85rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none focus:ring-[3px] focus:ring-[#38bdf8]/20"
          />
        </div>
        {formError && (
          <p role="alert" className="text-sm font-semibold text-[var(--danger)] sm:col-span-2">
            {formError}
          </p>
        )}
        {savedMsg && (
          <p className="text-sm font-semibold text-emerald-300 sm:col-span-2">
            {savedMsg}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={saveMutation.isPending || configQuery.isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-[0.9rem] font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #059669, #10b981)",
              boxShadow: "0 6px 16px rgba(16,185,129,0.3)",
            }}
          >
            {saveMutation.isPending ? "Saving…" : "Save Supabase Details"}
          </button>
          {configured &&
            (confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => clearMutation.mutate()}
                  disabled={clearMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#ef4444] px-3 py-2 text-[0.85rem] font-bold text-white disabled:opacity-60"
                >
                  Confirm — remove saved details?
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-[0.85rem] font-semibold text-[var(--dim)]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-[0.85rem] font-semibold text-[var(--dim)] transition hover:border-[#ef4444] hover:text-[var(--danger)]"
              >
                Remove Saved Details
              </button>
            ))}
        </div>
      </form>
        </div>
      )}
    </section>
  );
}

function AdminPanel({
  adminName,
  onLogout,
  onReturn,
  onOpenRoadmap,
}: {
  adminName: string;
  onLogout: () => void;
  onReturn: () => void;
  onOpenRoadmap?: () => void;
}) {
  const queryClient = useQueryClient();
  const studentsQuery = useQuery({
    queryKey: ["students"],
    queryFn: () => api.listStudents({}),
  });
  const logsQuery = useQuery({
    queryKey: ["loginLogs"],
    queryFn: () => api.listLoginLogs({ limit: 100 }),
  });
  const statsQuery = useQuery({
    queryKey: ["adminStats"],
    queryFn: () => api.getAdminStats({ today: localDay() }),
  });
  const historyQuery = useQuery({
    queryKey: ["userHistory"],
    queryFn: () => api.getUserHistory({ today: localDay() }),
  });

  const [studentModal, setStudentModal] = useState<
    { mode: "add" } | { mode: "edit"; student: Student } | null
  >(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [revealedPw, setRevealedPw] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmUnlockId, setConfirmUnlockId] = useState<number | null>(null);
  const [confirmBindId, setConfirmBindId] = useState<number | null>(null);
  const [confirmResetLocks, setConfirmResetLocks] = useState(false);
  const [confirmResetStudents, setConfirmResetStudents] = useState(false);
  const [historyUser, setHistoryUser] = useState<HistoryUser | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  const deleteStudentMutation = useMutation({
    mutationFn: (id: number) => api.deleteStudent({ id }),
    onSuccess: () => {
      setConfirmDeleteId(null);
      showToast("🗑️ Student record deleted");
    },
    onError: () => showToast("⚠️ The student could not be deleted — please try again"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      queryClient.invalidateQueries({ queryKey: ["loginLogs"] });
      queryClient.invalidateQueries({ queryKey: ["userHistory"] });
    },
  });

  const unlockStudentMutation = useMutation({
    mutationFn: (id: number) => api.resetStudentDeviceLock({ id }),
    onSuccess: () => {
      setConfirmUnlockId(null);
      showToast("🔓 Unlocked — the student will bind again to the device of their next sign-in");
    },
    onError: () => showToast("⚠️ Unlock failed — please try again"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });

  const advanceAccessMutation = useMutation({
    mutationFn: async (student: Student) =>
      api.setStudentAdvanceAccess({
        id: student.id,
        enabled: !student.advanceAccess,
      }),
    onSuccess: (_data, student) =>
      showToast(
        student.advanceAccess
          ? `⭐ Advance band kar diya — ${student.name} ko ab Advance section nahi dikhega`
          : `⭐ Advance on kar diya — ${student.name} ko ab Advance section dikhega`,
      ),
    onError: () => showToast("⚠️ Advance access change failed — please try again"),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["students"] }),
  });

  const bindStudentMutation = useMutation({
    mutationFn: async (student: Student) => {
      const deviceId = getDeviceId();
      return await api.bindStudentDevice({
        id: student.id,
        deviceId,
        deviceLabel: getDeviceLabel(),
      });
    },
    onSuccess: (_data, student) => {
      setConfirmBindId(null);
      showToast(
        `🔒 ${student.name} is now bound to this system (${getDeviceLabel()}) — they can sign in only from this system`,
      );
    },
    onError: () =>
      showToast("⚠️ Bind failed — please try again"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });

  const resetAllLocksMutation = useMutation({
    mutationFn: async () => await api.resetAllDeviceLocks({}),
    onSuccess: () => {
      setConfirmResetLocks(false);
      showToast("🔓 All device locks reset — every account will bind to its device on its next sign-in");
    },
    onError: () => showToast("⚠️ The device locks could not be reset — please try again"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });

  const resetStudentsMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      for (const id of ids) {
        await api.deleteStudent({ id });
      }
      return ids.length;
    },
    onSuccess: (n) => {
      setConfirmResetStudents(false);
      showToast(`⟳ Records of ${n} students reset`);
    },
    onError: () => showToast("⚠️ Reset failed — please try again"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      queryClient.invalidateQueries({ queryKey: ["loginLogs"] });
      queryClient.invalidateQueries({ queryKey: ["userHistory"] });
    },
  });

  const importStudentsMutation = useMutation({
    mutationFn: async (
      rows: {
        name: string;
        username: string;
        password: string;
        role?: StudentRole;
        phone?: string;
        course?: string;
      }[],
    ) => {
      let imported = 0;
      let skipped = 0;
      for (const row of rows) {
        try {
          await api.addStudent(row);
          imported += 1;
        } catch {
          skipped += 1;
        }
      }
      return { imported, skipped };
    },
    onSuccess: (res) => {
      setImportMsg(
        `Restore complete — ${res.imported} students imported` +
          (res.skipped > 0
            ? `, ${res.skipped} skipped (the username already existed).`
            : "."),
      );
      showToast("📤 Students restored");
    },
    onError: () => setImportMsg("This file could not be imported."),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });

  const studentList = studentsQuery.data?.students ?? [];
  const loginLogs = logsQuery.data?.logs ?? [];

  // Overview numbers come from the server's getAdminStats (real
  // all-time totals — the login list itself is capped for display, so
  // its length is never used as a total). The local fallback only
  // covers the brief moment before that query lands.
  const studentStats = useMemo(() => {
    const now = new Date();
    const fallback = {
      total: studentList.length,
      // Distinct users, like the server's Total Logins — one user
      // signing in repeatedly still counts once.
      totalLogins:
        logsQuery.data?.total ??
        new Set(loginLogs.map((l) => l.username.toLowerCase())).size,
      loginsToday: 0,
      loginsThisWeek: 0,
      active: studentList.filter((s) => s.lastLoginAt !== null).length,
      neverLoggedIn: studentList.filter((s) => s.lastLoginAt === null)
        .length,
      newThisMonth: studentList.filter((s) => {
        const d = new Date(s.createdAt);
        return (
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth()
        );
      }).length,
      assignmentsDoneByUsers: 0,
      activeTodaySeconds: 0,
      devicesBound: studentList.filter(
        (s) =>
          (s.role ?? "student") !== "admin" && !s.isExempt && s.deviceBound,
      ).length,
      devicesReady: studentList.filter(
        (s) =>
          (s.role ?? "student") !== "admin" &&
          !s.isExempt &&
          !s.deviceBound,
      ).length,
    };
    if (!statsQuery.data) return fallback;
    return {
      total: statsQuery.data.totalStudents,
      totalLogins: statsQuery.data.totalLogins,
      loginsToday: statsQuery.data.loginsToday,
      loginsThisWeek: statsQuery.data.loginsThisWeek,
      active: statsQuery.data.activeStudents,
      neverLoggedIn: statsQuery.data.neverLoggedIn,
      newThisMonth: statsQuery.data.newThisMonth,
      assignmentsDoneByUsers: statsQuery.data.assignmentsDoneByUsers,
      activeTodaySeconds: statsQuery.data.activeTodaySeconds,
      devicesBound: statsQuery.data.devicesBound,
      devicesReady: statsQuery.data.devicesReady,
    };
  }, [studentList, loginLogs, logsQuery.data, statsQuery.data]);

  // Per-user history lookup (assignments done + active time), keyed by
  // the lower-cased login username — the students table and the User
  // History section both read from this one query.
  const historyUsers = historyQuery.data?.users ?? [];
  const historyByUsername = useMemo(() => {
    const map = new Map<string, HistoryUser>();
    for (const u of historyUsers) map.set(u.username, u);
    return map;
  }, [historyUsers]);

  const courseOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of studentList) {
      if (s.course) set.add(s.course);
    }
    return [...set].sort();
  }, [studentList]);

  const roleCounts = useMemo(
    () => ({
      students: studentList.filter((s) => (s.role ?? "student") === "student").length,
      mentors: studentList.filter((s) => s.role === "mentor").length,
      admins: studentList.filter((s) => s.role === "admin").length,
    }),
    [studentList],
  );

  const sq = studentSearch.trim().toLowerCase();
  const visibleStudents = studentList.filter((s) => {
    if (courseFilter !== "all" && (s.course ?? "") !== courseFilter)
      return false;
    if (roleFilter !== "all" && (s.role ?? "student") !== roleFilter)
      return false;
    if (statusFilter === "active" && s.lastLoginAt === null) return false;
    if (statusFilter === "never" && s.lastLoginAt !== null) return false;
    if (deviceFilter === "bound" && !s.deviceBound) return false;
    if (deviceFilter === "ready" && s.deviceBound) return false;
    if (
      sq &&
      !`${s.name} ${s.username} ${s.phone ?? ""} ${s.course ?? ""}`
        .toLowerCase()
        .includes(sq)
    )
      return false;
    return true;
  });

  function exportStudents() {
    const payload = {
      app: "STC Developers",
      kind: "students",
      exportedAt: new Date().toISOString(),
      students: studentList.map((s) => ({
        name: s.name,
        username: s.username,
        password: s.password,
        role: s.role ?? "student",
        phone: s.phone,
        course: s.course,
        registeredAt: s.createdAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stc-developers-students.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Students backup downloaded");
  }

  function handleImportFile(file: File) {
    setImportMsg(null);
    file
      .text()
      .then((text) => {
        const parsed: unknown = JSON.parse(text);
        let raw: unknown[] = [];
        if (Array.isArray(parsed)) {
          raw = parsed;
        } else if (
          parsed &&
          typeof parsed === "object" &&
          "students" in parsed &&
          Array.isArray((parsed as { students: unknown }).students)
        ) {
          raw = (parsed as { students: unknown[] }).students;
        }
        const rows = raw
          .filter(
            (r): r is Record<string, unknown> =>
              !!r && typeof r === "object",
          )
          .map((r) => ({
            name: typeof r.name === "string" ? r.name : "",
            username: typeof r.username === "string" ? r.username : "",
            password: typeof r.password === "string" ? r.password : "",
            role:
              r.role === "mentor" || r.role === "admin" || r.role === "student"
                ? (r.role as StudentRole)
                : undefined,
            phone:
              typeof r.phone === "string" && r.phone ? r.phone : undefined,
            course:
              typeof r.course === "string" && r.course ? r.course : undefined,
          }))
          .filter((r) => r.name && r.username && r.password);
        if (rows.length === 0) {
          setImportMsg("No student record was found in this file.");
          return;
        }
        importStudentsMutation.mutate(rows);
      })
      .catch(() => setImportMsg("This file could not be read."));
  }

  const statsLoading = statsQuery.isPending || studentsQuery.isPending;
  const statCards: {
    icon: string;
    label: string;
    value: string;
    sub?: string;
    iconColor: string;
    iconBorder: string;
    iconBg: string;
    valueClass?: string;
  }[] = [
    {
      icon: "👥",
      label: "Registered Students",
      value: statsLoading ? "…" : String(studentStats.total),
      sub: "total registered users",
      iconColor: "#f59e0b",
      iconBorder: "rgba(245,158,11,0.3)",
      iconBg: "rgba(245,158,11,0.1)",
    },
    {
      icon: "📊",
      label: "Active Progress Records",
      value: statsLoading
        ? "…"
        : String(studentStats.assignmentsDoneByUsers),
      sub: "the students' own completion records",
      iconColor: "#38bdf8",
      iconBorder: "rgba(56,189,248,0.3)",
      iconBg: "rgba(56,189,248,0.1)",
    },
    {
      icon: "🔒",
      label: "System Device Locks",
      value: statsLoading
        ? "…"
        : `${studentStats.devicesBound} Bound / ${studentStats.devicesReady} Ready`,
      sub: "a bound account can sign in only from its own device",
      iconColor: "#f59e0b",
      iconBorder: "rgba(245,158,11,0.3)",
      iconBg: "rgba(245,158,11,0.1)",
      valueClass: "text-[1.15rem] leading-snug",
    },
    {
      icon: "🕐",
      label: "Total Logins",
      value: statsLoading ? "…" : String(studentStats.totalLogins),
      sub: "distinct users who signed in — one user counts once, however often they sign in",
      iconColor: "#38bdf8",
      iconBorder: "rgba(56,189,248,0.3)",
      iconBg: "rgba(56,189,248,0.1)",
    },
    {
      icon: "📆",
      label: "Logins Today",
      value: statsLoading ? "…" : String(studentStats.loginsToday),
      sub: `last 7 days: ${studentStats.loginsThisWeek}`,
      iconColor: "#818cf8",
      iconBorder: "rgba(129,140,248,0.3)",
      iconBg: "rgba(129,140,248,0.1)",
    },
    {
      icon: "⚪",
      label: "Never Logged In",
      value: statsLoading ? "…" : String(studentStats.neverLoggedIn),
      sub: "registered, but never signed in",
      iconColor: "#94a3b8",
      iconBorder: "rgba(148,163,184,0.3)",
      iconBg: "rgba(148,163,184,0.1)",
    },
    {
      icon: "⏱️",
      label: "Active Time Today",
      value: statsLoading
        ? "…"
        : fmtDuration(studentStats.activeTodaySeconds),
      sub: "all users' total active time today",
      iconColor: "#f59e0b",
      iconBorder: "rgba(245,158,11,0.3)",
      iconBg: "rgba(245,158,11,0.1)",
    },
  ];

  function renderStatCard(card: (typeof statCards)[number]) {
    return (
      <div
        key={card.label}
        className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_15px_rgba(0,0,0,0.2)] sm:gap-5 sm:p-6"
      >
        <span
          aria-hidden="true"
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] border text-[1.5rem]"
          style={{
            color: card.iconColor,
            borderColor: card.iconBorder,
            background: card.iconBg,
          }}
        >
          {card.icon}
        </span>
        <span className="min-w-0">
          <span className="mb-1 block text-[0.8rem] uppercase tracking-[0.5px] text-[var(--dim)]">
            {card.label}
          </span>
          <span
            className={`block break-words text-[1.6rem] font-extrabold leading-[1.05] ${card.valueClass ?? "text-[var(--text)]"}`}
          >
            {card.value}
          </span>
          {card.sub && (
            <span className="mt-1 block text-[0.7rem] leading-snug text-[var(--dim)]">
              {card.sub}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[3px]"
          style={{
            background: "linear-gradient(90deg, #38bdf8, transparent)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-[var(--text)]"
      style={{
        backgroundColor: "var(--bg)",
        backgroundImage:
          "radial-gradient(at 0% 0%, rgba(56, 189, 248, 0.08) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(168, 85, 247, 0.08) 0px, transparent 50%)",
      }}
    >
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      {/* ---------- Top navbar (original admin page) — single line,
          NOT fixed, and NO side-scroll (Faiz, 2026-12-05 single
          line + not fixed; 2026-12-07: header ek hi line mein
          poora fit ho, side-scroll khatam): brand and actions stay
          on one row that FITS the screen — on phones the logo/title
          shrink ("STC Admin"), the subtitle and the status/name
          pills hide, and the buttons go icon-only (labels return
          on lg); the bar scrolls away with the page. ---------- */}
      <nav
        className="border-b border-[var(--border)]"
        style={{
          background: "var(--header-bg)",
        }}
      >
        <div className="admin-nav mx-auto flex w-full max-w-[1400px] flex-nowrap items-center justify-between gap-1.5 px-2 py-2 sm:gap-3 sm:px-8 sm:py-2.5">
          <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-3">
            <img
              src={stcLogo}
              alt="Super Sys-Tech Computers logo"
              className="h-[26px] w-[26px] shrink-0 rounded-[8px] bg-white object-contain p-0.5 shadow-[0_4px_12px_rgba(14,165,233,0.35)] sm:h-[34px] sm:w-[34px] sm:rounded-[10px]"
            />
            <span className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="text-[0.82rem] font-extrabold leading-tight tracking-[-0.3px] sm:text-[1.05rem]">
                <span className="sm:hidden">STC Admin</span>
                <span className="hidden sm:inline">STC Developers Admin</span>
              </span>
              <span className="hidden text-[0.7rem] font-semibold uppercase tracking-[0.5px] text-[var(--warning)] xl:inline">
                User Management &amp; LMS Registrar
              </span>
            </span>
          </div>

          <div className="flex shrink-0 flex-nowrap items-center gap-1 sm:gap-2.5">
            <span
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-[5px] text-[0.75rem] font-semibold sm:inline-flex lg:px-3"
              style={{
                background: "rgba(16, 185, 129, 0.15)",
                color: "var(--success)",
                borderColor: "rgba(16, 185, 129, 0.3)",
              }}
              title="Student records are saved in this app's own database"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ background: "#34d399", boxShadow: "0 0 8px #34d399" }}
              />
              <span className="hidden lg:inline">Database Synced</span>
            </span>
            <button
              type="button"
              onClick={onReturn}
              aria-label="Student Portal"
              title="Student Portal"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#38bdf8] hover:bg-[#38bdf8]/15 hover:text-[var(--text)] lg:h-auto lg:w-auto lg:px-3.5 lg:py-1.5"
            >
              <span aria-hidden="true">📊</span>
              <span className="hidden lg:inline">Student Portal</span>
            </button>
            {onOpenRoadmap && (
              <button
                type="button"
                onClick={onOpenRoadmap}
                aria-label="Roadmap"
                title="Roadmap"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface-alt)] text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#38bdf8] hover:bg-[#38bdf8]/15 hover:text-[var(--text)] lg:h-auto lg:w-auto lg:px-3.5 lg:py-1.5"
              >
                <span aria-hidden="true">🗺️</span>
                <span className="hidden lg:inline">Roadmap</span>
              </button>
            )}
            <span
              className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-2 py-1 text-[0.82rem] font-bold sm:flex lg:px-3"
              style={{
                background: "rgba(245, 158, 11, 0.12)",
                borderColor: "rgba(245, 158, 11, 0.3)",
                color: "var(--warning)",
              }}
            >
              <span aria-hidden="true">👑</span>
              <span className="hidden lg:inline">{adminName}</span>
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ef4444] text-[0.82rem] font-bold text-white transition hover:bg-[#dc2626] lg:h-auto lg:w-auto lg:px-3.5 lg:py-1.5"
              title="Logout Admin"
            >
              <span aria-hidden="true">🚪</span>
              <span className="hidden lg:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-8 sm:py-8">
        {/* ---------- Stats grid — ONE tidy grid with only the
            useful boxes (Faiz, 2026-12-06: "admin ma jo box han wo
            extra hata do jo kam ka na ho or set karo"). Removed as
            extra / not useful: the "Curriculum Tasks" card (a fixed
            315 — assignments are not managed in Admin), the
            "Database Engine" card (a label, no number or action —
            the navbar's "Database Synced" pill already says it),
            "Active Students" (the same story as Total Logins) and
            "New This Month". What remains is one grid: Registered
            Students, Active Progress Records, System Device Locks,
            Total Logins, Logins Today, Never Logged In and Active
            Time Today. ---------- */}
        <section
          aria-label="Overview statistics"
          className="mb-8 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
        >
          {statCards.map(renderStatCard)}
        </section>

        <SupabaseSetupPanel />

        {/* ---------- Registered Students — the admin's one panel ---------- */}
        <section className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_15px_rgba(0,0,0,0.2)] sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)]/60 pb-4">
            <div className="min-w-0 flex-1 basis-[220px]">
              <h3 className="flex items-center gap-2 text-[1.1rem] font-bold">
                <span aria-hidden="true">👥</span> Registered Students ({" "}
                {roleCounts.students} Students • {roleCounts.mentors} Mentors
                {roleCounts.admins > 0 ? ` • ${roleCounts.admins} Admins` : ""} )
              </h3>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-[330px] sm:shrink-0">
              <button
                type="button"
                onClick={() => setStudentModal({ mode: "add" })}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-[0.9rem] font-bold text-white transition hover:-translate-y-0.5"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9, #2563eb)",
                  boxShadow: "0 6px 16px rgba(14, 165, 233, 0.35)",
                }}
              >
                ➕ Add New Student
              </button>
              <div className="flex flex-wrap items-center gap-2">
              {studentStats.devicesBound > 0 &&
                (confirmResetLocks ? (
                  <>
                    <button
                      type="button"
                      onClick={() => resetAllLocksMutation.mutate()}
                      disabled={resetAllLocksMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#f59e0b] px-3 py-1.5 text-[0.82rem] font-bold text-[#0f172a]"
                    >
                      Confirm — reset all {studentStats.devicesBound}
                      locks?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetLocks(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)]"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetLocks(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#f59e0b] hover:text-[var(--warning)]"
                    title="Reset every account's device lock — a new device binds on the next sign-in"
                  >
                    🔓 Reset All Locks
                  </button>
                ))}
              <button
                type="button"
                onClick={exportStudents}
                disabled={studentList.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#38bdf8] hover:text-[var(--text)] disabled:opacity-40"
                title="Export students backup"
              >
                📥 Export JSON
              </button>
              <label
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#38bdf8] hover:text-[var(--text)]"
                title="Restore students backup"
              >
                📤 Restore JSON
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  aria-label="Choose students backup file to restore"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {studentList.length > 0 &&
                (confirmResetStudents ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        resetStudentsMutation.mutate(
                          studentList.map((s) => s.id),
                        )
                      }
                      disabled={resetStudentsMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#ef4444] px-3 py-1.5 text-[0.82rem] font-bold text-white"
                    >
                      Confirm Reset — delete all {studentList.length}
                      students?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetStudents(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)]"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetStudents(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--dim)] transition hover:border-[#ef4444] hover:text-[var(--danger)]"
                    title="Delete all student records"
                  >
                    ⟳ Reset
                  </button>
                ))}
              </div>
            </div>
          </div>

          {importMsg && (
            <p className="mb-3 text-xs font-semibold text-emerald-300">
              {importMsg}
            </p>
          )}

          {/* ---------- Search + course filter toolbar ---------- */}
          <div className="mb-5 flex flex-wrap gap-2.5">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[200px]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <label htmlFor="admin-student-search" className="sr-only">
                Search students
              </label>
              <input
                id="admin-student-search"
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search student by name or username..."
                className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-alt)] py-2.5 pl-10 pr-3 text-[0.88rem] text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[#38bdf8] focus:outline-none"
              />
            </div>
            <label htmlFor="admin-course-filter" className="sr-only">
              Filter by course
            </label>
            <select
              id="admin-course-filter"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[0.88rem] text-[var(--text)] focus:border-[#38bdf8] focus:outline-none sm:w-auto sm:flex-none"
            >
              <option value="all">All Courses</option>
              {courseOptions.map((c) => (
                <option key={c} value={c}>
                  🎓 {c}
                </option>
              ))}
            </select>
            <label htmlFor="admin-role-filter" className="sr-only">
              Filter by account role
            </label>
            <select
              id="admin-role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[0.88rem] text-[var(--text)] focus:border-[#38bdf8] focus:outline-none sm:w-auto sm:flex-none"
            >
              <option value="all">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <label htmlFor="admin-status-filter" className="sr-only">
              Filter by login status
            </label>
            <select
              id="admin-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[0.88rem] text-[var(--text)] focus:border-[#38bdf8] focus:outline-none sm:w-auto sm:flex-none"
            >
              <option value="all">All Students</option>
              <option value="active">🟢 Signed in at least once</option>
              <option value="never">⚪ Never signed in</option>
            </select>
            <label htmlFor="admin-device-filter" className="sr-only">
              Filter by device lock
            </label>
            <select
              id="admin-device-filter"
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="w-full min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[0.88rem] text-[var(--text)] focus:border-[#38bdf8] focus:outline-none sm:w-auto sm:flex-none"
            >
              <option value="all">All Devices</option>
              <option value="bound">🔒 Bound to System</option>
              <option value="ready">🔓 Ready to Bind</option>
            </select>
          </div>

          {studentsQuery.isPending ? (
            <p className="py-10 text-center text-sm text-[var(--dim)]">
              👥 Loading the students record…
            </p>
          ) : studentsQuery.error || !studentsQuery.data ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[var(--danger)]">
                The students record could not be loaded.
              </p>
              <button
                type="button"
                onClick={() => studentsQuery.refetch()}
                className="mt-3 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-text)]"
              >
                Try again
              </button>
            </div>
          ) : studentList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] px-4 py-10 text-center">
              <p className="text-3xl" aria-hidden="true">
                👥
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
                No student is registered yet.{" "}
                <strong className="text-[var(--text)]">➕ Add New Student</strong> to add
                the first student — after that, only registered students
                will be able to sign in to the student portal with their
                username / password.
              </p>
            </div>
          ) : visibleStudents.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--dim)]">
              No student matches this search / filter.
            </p>
          ) : (
            <div className="max-w-full overflow-x-auto rounded-lg">
              <table className="w-full min-w-[1240px] border-collapse text-[0.88rem]">
                <thead>
                  <tr>
                    {[
                      "User / Student Name",
                      "Role",
                      "Password",
                      "Task Progress",
                      "Registered",
                      "Device / System Lock",
                      "Logins",
                      "Active Time",
                      "Status",
                      "Actions",
                    ].map((h, i, arr) => (
                      <th
                        key={h}
                        className={`bg-[var(--surface-alt)] px-3 py-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.4px] text-[var(--dim)] ${
                          i === arr.length - 1 ? "text-right" : "text-left"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((s) => {
                    const revealed = revealedPw.has(s.id);
                    return (
                      <tr
                        key={s.id}
                        className="border-t border-[var(--border)] transition hover:bg-[var(--surface-alt)]"
                      >
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[0.95rem] font-extrabold text-white"
                              style={{
                                background: avatarColor(s.username),
                              }}
                            >
                              {s.name.trim().charAt(0).toUpperCase() || "?"}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-semibold text-[var(--text)]">
                                {s.name}
                              </span>
                              <span className="block text-xs text-[var(--dim)]">
                                @{s.username}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span
                            className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold"
                            style={roleBadgeStyle(s.role ?? "student")}
                          >
                            {roleLabel(s.role ?? "student")}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] py-1 pl-3 pr-1.5">
                            <span className="font-mono text-[0.82rem] tracking-[2px] text-[var(--text)]">
                              {revealed ? s.password : "••••••••"}
                            </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedPw((prev) => {
                                const next = new Set(prev);
                                if (next.has(s.id)) next.delete(s.id);
                                else next.add(s.id);
                                return next;
                              })
                            }
                            aria-label={
                              revealed
                                ? `Hide password of ${s.name}`
                                : `Show password of ${s.name}`
                            }
                            aria-pressed={revealed}
                            className="rounded-md px-1.5 py-0.5 text-[0.8rem] text-[var(--dim)] transition hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
                          >
                            {revealed ? "🙈" : "👁️"}
                          </button>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {(() => {
                            const hu = historyByUsername.get(
                              s.username.toLowerCase(),
                            );
                            const done = hu?.assignmentsDone ?? 0;
                            const total = hu?.assignmentsTotal ?? 315;
                            const pct =
                              total > 0
                                ? Math.round((done / total) * 100)
                                : 0;
                            return (
                              <button
                                type="button"
                                onClick={() =>
                                  hu && setHistoryUser(hu)
                                }
                                disabled={!hu}
                                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold transition hover:brightness-125 disabled:opacity-50"
                                style={
                                  done > 0
                                    ? {
                                        background:
                                          "rgba(16,185,129,0.12)",
                                        borderColor:
                                          "rgba(16,185,129,0.35)",
                                        color: "var(--success)",
                                      }
                                    : {
                                        background:
                                          "rgba(56,189,248,0.1)",
                                        borderColor:
                                          "rgba(56,189,248,0.3)",
                                        color: "var(--info)",
                                      }
                                }
                                title={`${s.name} has completed ${done} of their own assignments — view the full history`}
                              >
                                {done}/{total} ({pct}%)
                              </button>
                            );
                          })()}
                          {s.importedCompleted !== null ? (
                            <span
                              className="mt-1 block text-[0.7rem] font-medium text-[var(--dim)]"
                              title="This profile's completed count and percentage in the TaskFlow Pro backup it was imported from (2026-12-07) — the backup carries counts only, so these are shown as imported numbers, not as STC assignment history"
                            >
                              TaskFlow: {s.importedCompleted} done ·{" "}
                              {s.importedPercentage ?? 0}%
                            </span>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span className="block font-semibold text-[var(--text)]">
                            {fmtDate(s.createdAt)}
                          </span>
                          <span className="block text-[0.7rem] text-[var(--dim)]">
                            Last:{" "}
                            {s.lastLoginAt
                              ? fmtDate(s.lastLoginAt)
                              : "—"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {(s.role ?? "student") === "admin" ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                background: "rgba(245,158,11,0.12)",
                                borderColor: "rgba(245,158,11,0.4)",
                                color: "var(--warning)",
                              }}
                              title="Admin accounts are never bound to a device — they can sign in from any system"
                            >
                              🛡️ Admin (Any System)
                            </span>
                          ) : s.isExempt ? (
                            <span>
                              <span
                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                                style={{
                                  background: "rgba(245,158,11,0.12)",
                                  borderColor: "rgba(245,158,11,0.4)",
                                  color: "var(--warning)",
                                }}
                                title="This account was exempt from the device lock in the TaskFlow backup it was imported from — it can sign in from any system"
                              >
                                🛡️ Exempt (Any System)
                              </span>
                              <span className="block text-[0.7rem] text-[var(--dim)]">
                                {s.deviceLabel ??
                                  "Multi-Device (Unrestricted)"}
                              </span>
                            </span>
                          ) : s.deviceBound ? (
                            <span>
                              <span
                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                                style={{
                                  background: "rgba(16,185,129,0.12)",
                                  borderColor: "rgba(16,185,129,0.35)",
                                  color: "var(--success)",
                                }}
                                title={`${s.name}'s account is bound to this device — only this device can sign in`}
                              >
                                🔒 Bound to System
                              </span>
                              <span className="block text-[0.7rem] text-[var(--dim)]">
                                {s.deviceLabel ?? "Bound device"}
                                {s.boundAt
                                  ? ` · ${fmtDate(s.boundAt)}`
                                  : ""}
                              </span>
                            </span>
                          ) : (
                            <span>
                              <span
                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                                style={{
                                  background: "rgba(56,189,248,0.1)",
                                  borderColor: "rgba(56,189,248,0.3)",
                                  color: "var(--info)",
                                }}
                                title="No device is bound yet — it will bind to the device of the first successful sign-in"
                              >
                                🔓 Ready to Bind
                              </span>
                              <span className="block text-[0.7rem] text-[var(--dim)]">
                                Unlocked (1st login)
                              </span>
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span
                            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                            style={
                              s.loginCount > 0
                                ? {
                                    background: "rgba(56,189,248,0.12)",
                                    borderColor: "rgba(56,189,248,0.35)",
                                    color: "var(--info)",
                                  }
                                : {
                                    background: "rgba(148,163,184,0.08)",
                                    borderColor: "rgba(148,163,184,0.25)",
                                    color: "var(--dim)",
                                  }
                            }
                            title={`${s.name} has signed in ${s.loginCount} times in total`}
                          >
                            🕐 {s.loginCount} sign-ins
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {(() => {
                            const hu = historyByUsername.get(
                              s.username.toLowerCase(),
                            );
                            return (
                              <span
                                className="text-[0.82rem] font-semibold text-[var(--text)]"
                                title="Today's active time · total active time"
                              >
                                ⏱️{" "}
                                {fmtDuration(hu?.activeTodaySeconds ?? 0)}
                                <span className="block text-[0.68rem] font-medium text-[var(--dim)]">
                                  total:{" "}
                                  {fmtDuration(
                                    hu?.activeTotalSeconds ?? 0,
                                  )}
                                </span>
                              </span>
                            );
                          })()}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {s.lastLoginAt ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                background: "rgba(16,185,129,0.12)",
                                borderColor: "rgba(16,185,129,0.35)",
                                color: "var(--success)",
                              }}
                            >
                              🟢 Active
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                background: "rgba(148,163,184,0.08)",
                                borderColor: "rgba(148,163,184,0.25)",
                                color: "var(--dim)",
                              }}
                            >
                              ⚪ Never signed in
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right">
                          {confirmDeleteId === s.id ? (
                            <>
                              <button
                                type="button"
                                disabled={deleteStudentMutation.isPending}
                                onClick={() =>
                                  deleteStudentMutation.mutate(s.id)
                                }
                                className="rounded-lg bg-[#ef4444] px-2.5 py-1 text-xs font-bold text-white"
                              >
                                Confirm Delete?
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="ml-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : confirmUnlockId === s.id ? (
                            <>
                              <button
                                type="button"
                                disabled={unlockStudentMutation.isPending}
                                onClick={() =>
                                  unlockStudentMutation.mutate(s.id)
                                }
                                className="rounded-lg bg-[#f59e0b] px-2.5 py-1 text-xs font-bold text-[#0f172a]"
                              >
                                Confirm Unlock?
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmUnlockId(null)}
                                className="ml-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : confirmBindId === s.id ? (
                            <>
                              <button
                                type="button"
                                disabled={bindStudentMutation.isPending}
                                onClick={() =>
                                  bindStudentMutation.mutate(s)
                                }
                                className="rounded-lg bg-[#10b981] px-2.5 py-1 text-xs font-bold text-white"
                              >
                                Confirm Bind — to this system?
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmBindId(null)}
                                className="ml-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1.5">
                              {s.deviceBound ? (
                                <button
                                  type="button"
                                  onClick={() => setConfirmUnlockId(s.id)}
                                  aria-label={`Unlock device lock of ${s.name}`}
                                  title="Unlock — the student will bind to a new device on their next sign-in"
                                  className="rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3 py-1.5 text-xs font-bold text-[var(--warning)] transition hover:bg-[#f59e0b]/25"
                                >
                                  🔓 Unlock
                                </button>
                              ) : (
                                (s.role ?? "student") !== "admin" &&
                                !s.isExempt && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmBindId(s.id)}
                                    aria-label={`Bind ${s.name} to this system`}
                                    title="Bind to this system — the student will then be able to sign in only from this system"
                                    className="rounded-lg border border-[#10b981]/40 bg-[#10b981]/10 px-3 py-1.5 text-xs font-bold text-[var(--success)] transition hover:bg-[#10b981]/25"
                                  >
                                    🔒 Bind
                                  </button>
                                )
                              )}
                              <button
                                type="button"
                                disabled={advanceAccessMutation.isPending}
                                onClick={() =>
                                  advanceAccessMutation.mutate(s)
                                }
                                aria-label={`Toggle Advance access for ${s.name}`}
                                title={
                                  s.advanceAccess
                                    ? "Advance ON hai — band karne ke liye dabao"
                                    : "Advance OFF hai — sirf selected students ko Advance dikhta hai, on karne ke liye dabao"
                                }
                                className="rounded-lg border px-3 py-1.5 text-xs font-bold transition"
                                style={
                                  s.advanceAccess
                                    ? {
                                        borderColor: "rgba(245,158,11,0.5)",
                                        background: "rgba(245,158,11,0.18)",
                                        color: "var(--warning)",
                                      }
                                    : {
                                        borderColor: "var(--border)",
                                        background: "var(--surface-alt)",
                                        color: "var(--dim)",
                                      }
                                }
                              >
                                {s.advanceAccess
                                  ? "⭐ Advance ON"
                                  : "☆ Advance OFF"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const hu = historyByUsername.get(
                                    s.username.toLowerCase(),
                                  );
                                  if (hu) setHistoryUser(hu);
                                }}
                                className="rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1.5 text-xs font-bold text-[var(--dim)] transition hover:border-[#10b981] hover:text-[var(--text)]"
                              >
                                📜 History
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setStudentModal({ mode: "edit", student: s })
                                }
                                aria-label={`Edit student ${s.name}`}
                                title="Edit student"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[0.85rem] transition hover:bg-[#38bdf8]/30"
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(s.id)}
                                aria-label={`Delete student ${s.name}`}
                                title="Delete student"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ef4444]/40 bg-[#ef4444]/15 text-[0.85rem] transition hover:bg-[#ef4444]/30"
                              >
                                🗑️
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ---------- Login Activity + User History boxes: REMOVED
            (Faiz, 2026-12-06: "admin ma jo box han wo extra hata do
            jo kam ka na ho or set karo"). Both were duplicate boxes:
            the Login Activity list repeated the login record, and
            the User History list repeated what
            the Registered Students table already shows per student
            (Assignments + Active Time columns and the per-row
            History button opening the same history modal). The
            header's Login Activity Logs button was later removed
            too (Faiz, 2026-12-07). ---------- */}

        {/* Footer — the credit line plus the Top button, which
            lives in the footer now (Faiz, 2026-12-05: "top wala
            btn footer ma ho na chaya"). */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pb-4 pt-5">
          <p className="text-[13px] text-[var(--dim)]">
            © 2026 <strong className="text-[var(--text)]">STC Developers</strong>{" "}
            — Admin Control Panel · Mentored by: Sir Mukesh · Developed by Faiz
            Muhammad
          </p>
          <BackToTop />
        </div>
      </main>

      {studentModal?.mode === "add" && (
        <AddStudentForm
          onClose={() => setStudentModal(null)}
          onSaved={(msg) => {
            setStudentModal(null);
            showToast(msg);
          }}
        />
      )}
      {studentModal?.mode === "edit" && (
        <EditStudentForm
          student={studentModal.student}
          onClose={() => setStudentModal(null)}
          onSaved={(msg) => {
            setStudentModal(null);
            showToast(msg);
          }}
        />
      )}
      {historyUser && (
        <UserHistoryModal
          user={historyUser}
          onClose={() => setHistoryUser(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[9999] -translate-x-1/2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Admin entry point — the login gate always comes first (Faiz:     */
/*  "admin dashboard jana sa phala login aya"). A saved admin        */
/*  session on this device reopens the dashboard directly, exactly   */
/*  like the original page's session check; Logout clears it and     */
/*  the login comes back.                                            */
/* ------------------------------------------------------------------ */
export function AdminDashboard({
  onBack,
  onOpenRoadmap,
}: {
  onBack: () => void;
  onOpenRoadmap?: () => void;
}) {
  const [adminName, setAdminName] = useState<string | null>(() =>
    readAdminSession(),
  );

  function unlock(username: string) {
    try {
      window.localStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ username, loggedAt: Date.now() }),
      );
    } catch {
      // storage unavailable — session lasts for this visit only
    }
    setAdminName(username);
  }

  function logout() {
    try {
      window.localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setAdminName(null);
  }

  if (!adminName) {
    return (
      <AdminLogin onUnlock={unlock} onReturn={onBack} />
    );
  }
  return (
    <AdminPanel
      adminName={adminName}
      onLogout={logout}
      onReturn={onBack}
      onOpenRoadmap={onOpenRoadmap}
    />
  );
}
