// Full-page in-app viewer for one assignment file (Faiz: "assignment
// new tab ma na open ho, wahe open ho pher dakha ga" — the assignment
// opens right here in the app, not in a new browser tab).
//
// The file itself comes from the getTaskFile action, which returns the
// assignment's HTML with its own stylesheet, script and image files
// already inlined server-side, so it renders and runs exactly as
// authored. Page links inside the assignment keep working inside the
// viewer: a link to another bundled file swaps that file in (with a
// back stack), a link back to the portal's index.html returns to the
// dashboard, and a link to a file the project never contained shows a
// note instead of a dead page. The header carries the Complete/Done
// toggle, a Refresh button beside the source Download button (Faiz,
// 2026-12-07: "download wala btn ha us sath assignments reload ya
// refresh ka btn do har assignments ma"), so progress can be marked
// and the assignment reloaded without leaving the file.

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

// Resolves a relative reference (href) against the folder of the file
// that contains it, returning a bundled-file path or null when the
// reference escapes the project root. Mirrors the server-side helper
// in actions.ts.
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

export function AssignmentViewer({
  path,
  filePaths,
  taskKey,
  completed,
  onToggleComplete,
  onDownload,
  onBack,
}: {
  path: string;
  filePaths: string[];
  taskKey: string | null;
  completed: boolean;
  onToggleComplete: (completed: boolean) => void;
  onDownload: (path: string) => void;
  onBack: () => void;
}) {
  const [currentPath, setCurrentPath] = useState(path);
  const [history, setHistory] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  // Bumped by the Refresh button: remounting the iframe (its key
  // carries this) restarts the assignment from the top — animations,
  // scripts and any state the student changed inside it reset.
  const [reloadKey, setReloadKey] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const currentPathRef = useRef(path);
  currentPathRef.current = currentPath;

  const fileSet = useRef<Set<string>>(new Set(filePaths));
  fileSet.current = new Set(filePaths);

  const file = useQuery({
    queryKey: ["taskFile", currentPath],
    queryFn: () => api.getTaskFile({ path: currentPath }),
  });

  const html = file.data?.html;
  const fileName = currentPath.split("/").pop() ?? currentPath;

  function navigateTo(nextPath: string) {
    setHistory((h) => [...h, currentPathRef.current]);
    setNote(null);
    setCurrentPath(nextPath);
  }

  function goBackInViewer() {
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) {
        setNote(null);
        setCurrentPath(prev);
      }
      return h.slice(0, -1);
    });
  }

  // Reloads the open assignment: refetches its file from the server
  // and remounts the iframe so it starts fresh from the top.
  function refreshAssignment() {
    setNote(null);
    void file.refetch();
    setReloadKey((k) => k + 1);
  }

  // Intercepts page links inside the rendered assignment so sibling
  // pages open inside this viewer instead of navigating the iframe
  // (or a new tab) to a URL that does not exist here.
  function wireLinks() {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    doc.querySelectorAll("a[href]").forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || raw.startsWith("#") || isExternalRef(raw)) return;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const resolved = resolveRelativePath(currentPathRef.current, raw);
        if (resolved === "index.html") {
          onBack();
        } else if (resolved && fileSet.current.has(resolved)) {
          navigateTo(resolved);
        } else {
          setNote(
             `"${raw}" — this file does not exist in this assignment's project.`,
          );
        }
      });
    });
  }

  // Scroll back to the top of the viewer whenever a new file opens.
  useEffect(() => {
    frameRef.current?.scrollIntoView({ block: "start" });
  }, [currentPath]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* ---------- Viewer header ---------- */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          className="smart-btn"
          aria-label="Back to dashboard"
        >
          ← Dashboard
        </button>
        {history.length > 0 && (
          <button
            type="button"
            onClick={goBackInViewer}
            className="smart-btn"
            aria-label="Back to previous page in this assignment"
          >
            ← Previous File
          </button>
        )}
        <div className="order-4 min-w-[180px] flex-1 sm:order-none sm:min-w-0">
          <p className="truncate text-sm font-bold leading-tight">
            {fileName}
          </p>
          <p className="truncate text-[11px] text-[var(--dim)]">
            {currentPath}
          </p>
        </div>
        {taskKey && (
          <label className="order-3 flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--dim)] sm:order-none">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => onToggleComplete(e.target.checked)}
              aria-label="Mark this assignment as complete"
              className="h-5 w-5 shrink-0 accent-[#38bdf8]"
            />
            {completed ? "Done ✅" : "Complete"}
          </label>
        )}
        <button
          type="button"
          onClick={refreshAssignment}
          className="smart-btn order-1 ml-auto sm:order-none sm:ml-0"
          aria-label={`Refresh assignment ${fileName}`}
          title="Reload this assignment"
        >
          <span
            aria-hidden="true"
            className={file.isFetching ? "inline-block animate-spin" : undefined}
          >
            🔄
          </span>{" "}
          Refresh
        </button>
        <button
          type="button"
          onClick={() => onDownload(currentPath)}
          className="smart-btn order-2 sm:order-none"
          aria-label={`Download source file ${fileName}`}
        >
          ⬇ Download
        </button>
      </div>

      {/* ---------- Note bar (unresolvable in-assignment links) ---------- */}
      {note && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 border-b border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-[var(--warning)]"
        >
          <span>{note}</span>
          <button
            type="button"
            onClick={() => setNote(null)}
            aria-label="Dismiss message"
            className="text-lg leading-none text-[var(--warning)]"
          >
            ×
          </button>
        </div>
      )}

      {/* ---------- File body ---------- */}
      {file.isPending ? (
        <p className="px-4 py-16 text-center text-sm text-[var(--dim)]">
          Loading the assignment file…
        </p>
      ) : file.error || !html ? (
        <div className="px-4 py-16 text-center">
          <p className="mb-4 text-base">
            The assignment file could not be loaded.
          </p>
          <button
            type="button"
            onClick={() => file.refetch()}
            className="smart-btn smart-btn-primary"
          >
            Try again
          </button>
        </div>
      ) : (
        <iframe
          ref={frameRef}
          key={`${currentPath}:${reloadKey}`}
          srcDoc={html}
          onLoad={wireLinks}
          title={`Assignment file: ${fileName}`}
          className="w-full flex-1 border-0 bg-white"
        />
      )}
    </div>
  );
}
