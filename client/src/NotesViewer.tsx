// Full-page viewer for the master notes PDFs Faiz supplied for the
// Learning Roadmap: the HTML notes (html-notes.pdf — "HTML Notes -
// Complete Ordered Notes", 35 pages, 19 topics), the CSS notes
// (css-notes.pdf — "CSS Notes - Complete Ordered Notes", 42 pages,
// 32 topics), the JavaScript notes (javascript-notes.pdf —
// "JavaScript Notes - Roman English", 33 pages, 31 topics) and the
// PHP notes (php-notes.pdf — "PHP Notes - 29 Topics (Roman English)",
// 109 pages, 29 topics). Each PDF is stored server-side as an owned
// blob; the matching get*Notes action returns its URL and the SDK
// PdfViewer renders it. The topic dropdown jumps to the page each
// topic starts on (start pages read from each PDF's own Contents /
// topic headings).

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PdfViewer } from "@hatch/space-sdk/pdf";
import { api } from "./api";

interface NotesTopic {
  n: number;
  title: string;
  page: number;
}

interface NotesSubjectConfig {
  heading: string;
  metaLine: string;
  queryKey: string;
  fetchNotes: () => Promise<{
    available: boolean;
    url: string | null;
    title: string;
    fileName: string;
    pages: number;
  }>;
  seedNotes: () => Promise<{ ok: true; seeded: boolean }>;
  downloadName: string;
  ariaLabel: string;
  pageAriaLabel: (p: number, total: number) => string;
  notSetText: string;
  topics: NotesTopic[];
}

const HTML_TOPICS: NotesTopic[] = [
  { n: 1, title: "HTML Structure", page: 3 },
  { n: 2, title: "Content Tags", page: 4 },
  { n: 3, title: "Text Formatting", page: 5 },
  { n: 4, title: "Links & Media", page: 6 },
  { n: 5, title: "Lists", page: 7 },
  { n: 6, title: "Tables", page: 8 },
  { n: 7, title: "Layout Elements", page: 10 },
  { n: 8, title: "Forms", page: 12 },
  { n: 9, title: "Input Types", page: 14 },
  { n: 10, title: "Semantic HTML5", page: 16 },
  { n: 11, title: "Audio & Video", page: 18 },
  { n: 12, title: "Meta Tags & SEO", page: 20 },
  { n: 13, title: "Responsive Images", page: 22 },
  { n: 14, title: "Form Validation", page: 24 },
  { n: 15, title: "Advanced Form Elements", page: 26 },
  { n: 16, title: "Details, Summary & Dialog", page: 28 },
  { n: 17, title: "SVG & Canvas", page: 30 },
  { n: 18, title: "Accessibility", page: 32 },
  { n: 19, title: "HTML Entities & Symbols", page: 34 },
];

const CSS_TOPICS: NotesTopic[] = [
  { n: 1, title: "CSS Introduction", page: 3 },
  { n: 2, title: "Colors & Backgrounds", page: 5 },
  { n: 3, title: "Borders", page: 6 },
  { n: 4, title: "Spacing", page: 8 },
  { n: 5, title: "Dimensions", page: 9 },
  { n: 6, title: "Box Model", page: 11 },
  { n: 7, title: "Outline", page: 12 },
  { n: 8, title: "Text Styling", page: 13 },
  { n: 9, title: "Fonts", page: 14 },
  { n: 10, title: "Icons", page: 15 },
  { n: 11, title: "Links Styling", page: 16 },
  { n: 12, title: "Lists Styling", page: 17 },
  { n: 13, title: "Table Styling", page: 18 },
  { n: 14, title: "Display Property", page: 20 },
  { n: 15, title: "Flexbox", page: 21 },
  { n: 16, title: "Positioning", page: 24 },
  { n: 17, title: "z-index", page: 25 },
  { n: 18, title: "Overflow", page: 26 },
  { n: 19, title: "Float", page: 27 },
  { n: 20, title: "CSS Transform (2D)", page: 28 },
  { n: 21, title: "Transition", page: 29 },
  { n: 22, title: "Animation", page: 30 },
  { n: 23, title: "CSS Grid", page: 32 },
  { n: 24, title: "Media Queries", page: 33 },
  { n: 25, title: "CSS Variables", page: 34 },
  { n: 26, title: "Pseudo-classes & Pseudo-elements", page: 35 },
  { n: 27, title: "CSS Specificity", page: 36 },
  { n: 28, title: "Gradients & Shadows", page: 37 },
  { n: 29, title: "CSS Units", page: 38 },
  { n: 30, title: "CSS Functions", page: 39 },
  { n: 31, title: "Filters & Clip-path", page: 40 },
  { n: 32, title: "3D Transform", page: 41 },
];

const PHP_TOPICS: NotesTopic[] = [
  { n: 1, title: "PHP Introduction, Server Execution & Tags", page: 3 },
  { n: 2, title: "Output Methods: echo, print, print_r & var_dump", page: 6 },
  { n: 3, title: "Variables, Variable Scope & Constants", page: 9 },
  { n: 4, title: "PHP Data Types & Explicit Type Casting", page: 12 },
  { n: 5, title: "Operators, Expressions & Comparison (== vs ===)", page: 15 },
  { n: 6, title: "Conditional Statements (if, if-else, if-elseif-else)", page: 19 },
  { n: 7, title: "Switch Statement vs Modern PHP 8 match Expression", page: 22 },
  { n: 8, title: "Loops in PHP: while, do-while, for & foreach", page: 25 },
  { n: 9, title: "Functions, Arguments & Type Hinting", page: 29 },
  { n: 10, title: "Arrays in Depth: Indexed, Associative & Multidimensional", page: 32 },
  { n: 11, title: "Essential Built-in Array Functions", page: 36 },
  { n: 12, title: "Core String Manipulation Functions", page: 40 },
  { n: 13, title: "Math Operations & Date/Time Management", page: 44 },
  { n: 14, title: "Superglobal Variables ($_SERVER, $_GET, $_POST, etc.)", page: 48 },
  { n: 15, title: "Secure Form Handling, Sanitization & Validation", page: 52 },
  { n: 16, title: "Sessions & Authentication (Login State Management)", page: 56 },
  { n: 17, title: "Cookies Management (setcookie, Expiration, Reading)", page: 60 },
  { n: 18, title: "File Uploading & Verification ($_FILES)", page: 64 },
  { n: 19, title: "File System Handling: Read, Write, Append", page: 67 },
  { n: 20, title: "Error Handling & Exceptions (try, catch, finally)", page: 71 },
  { n: 21, title: "OOP Fundamentals: Classes, Objects, Constructor & Destructor", page: 75 },
  { n: 22, title: "Advanced OOP: Inheritance & Method Overriding", page: 79 },
  { n: 23, title: "MySQL Database with PDO (Prepared Statements & CRUD)", page: 83 },
  { n: 24, title: "JSON Handling & Building RESTful APIs", page: 87 },
  { n: 25, title: "AJAX Asynchronous Communication with PHP Backend", page: 91 },
  { n: 26, title: "PDF Reporting in PHP (FPDF Library)", page: 95 },
  { n: 27, title: "Sending Email & PHP Built-in Modules (GD & CAPTCHA)", page: 99 },
  { n: 28, title: "Remote Web Hosting, cPanel & Production Deployment", page: 103 },
  { n: 29, title: "Online Blogging Application — Capstone Project (SRS)", page: 106 },
];

const JS_TOPICS: NotesTopic[] = [
  { n: 1, title: "JavaScript Introduction", page: 3 },
  { n: 2, title: "Output Methods", page: 4 },
  { n: 3, title: "Variables", page: 5 },
  { n: 4, title: "Data Types", page: 6 },
  { n: 5, title: "Operators", page: 7 },
  { n: 6, title: "Conditions", page: 8 },
  { n: 7, title: "Logical Conditions", page: 9 },
  { n: 8, title: "Switch Statement", page: 10 },
  { n: 9, title: "Loops", page: 11 },
  { n: 10, title: "Functions", page: 12 },
  { n: 11, title: "Scope", page: 13 },
  { n: 12, title: "Objects", page: 14 },
  { n: 13, title: "Arrays", page: 15 },
  { n: 14, title: "Dates", page: 16 },
  { n: 15, title: "Math Object", page: 17 },
  { n: 16, title: "Errors and Debugging", page: 18 },
  { n: 17, title: "JavaScript Style Guide", page: 19 },
  { n: 18, title: "DOM Introduction", page: 20 },
  { n: 19, title: "DOM Selectors", page: 21 },
  { n: 20, title: "DOM Manipulation", page: 22 },
  { n: 21, title: "HTML Events", page: 23 },
  { n: 22, title: "Advanced Functions", page: 24 },
  { n: 23, title: "Advanced Objects", page: 25 },
  { n: 24, title: "Classes", page: 26 },
  { n: 25, title: "Modules", page: 27 },
  { n: 26, title: "Typed Arrays", page: 28 },
  { n: 27, title: "DOM Navigation", page: 29 },
  { n: 28, title: "Window Object", page: 30 },
  { n: 29, title: "JavaScript Web APIs", page: 31 },
  { n: 30, title: "Async JavaScript", page: 32 },
  { n: 31, title: "jQuery Basics", page: 33 },
];

const SUBJECTS: Record<"html" | "css" | "js" | "php", NotesSubjectConfig> = {
  html: {
    heading: "📘 HTML Notes",
    metaLine: "HTML5 Complete Master Notes & Projects • 19 topics • 35 pages",
    queryKey: "htmlNotes",
    fetchNotes: () => api.getHtmlNotes({}),
    seedNotes: () => api.seedHtmlNotes({}),
    downloadName: "html-notes.pdf",
    ariaLabel: "HTML notes PDF",
    pageAriaLabel: (p, total) => `HTML notes, page ${p} of ${total}`,
    notSetText: "The HTML notes are not set up in this app yet.",
    topics: HTML_TOPICS,
  },
  css: {
    heading: "🎨 CSS Notes",
    metaLine:
      "CSS3 & Responsive Design Complete Master Notes & Projects • 32 topics • 42 pages",
    queryKey: "cssNotes",
    fetchNotes: () => api.getCssNotes({}),
    seedNotes: () => api.seedCssNotes({}),
    downloadName: "css-notes.pdf",
    ariaLabel: "CSS notes PDF",
    pageAriaLabel: (p, total) => `CSS notes, page ${p} of ${total}`,
    notSetText: "The CSS notes are not set up in this app yet.",
    topics: CSS_TOPICS,
  },
  js: {
    heading: "📙 JavaScript Notes",
    metaLine:
      "JavaScript ES6+ & DOM Complete Master Notes & Projects • 31 topics • 33 pages",
    queryKey: "jsNotes",
    fetchNotes: () => api.getJsNotes({}),
    seedNotes: () => api.seedJsNotes({}),
    downloadName: "js-notes.pdf",
    ariaLabel: "JavaScript notes PDF",
    pageAriaLabel: (p, total) => `JavaScript notes, page ${p} of ${total}`,
    notSetText: "The JavaScript notes are not set up in this app yet.",
    topics: JS_TOPICS,
  },
  php: {
    heading: "🐘 PHP Notes",
    metaLine:
      "PHP & MySQL Complete Master Notes • 29 topics • 109 pages",
    queryKey: "phpNotes",
    fetchNotes: () => api.getPhpNotes({}),
    seedNotes: () => api.seedPhpNotes({}),
    downloadName: "php-notes.pdf",
    ariaLabel: "PHP notes PDF",
    pageAriaLabel: (p, total) => `PHP notes, page ${p} of ${total}`,
    notSetText: "The PHP notes are not set up in this app yet.",
    topics: PHP_TOPICS,
  },
};

export function NotesViewer({
  subject = "html",
  onBack,
}: {
  subject?: "html" | "css" | "js" | "php";
  onBack: () => void;
}) {
  const config = SUBJECTS[subject];
  const queryClient = useQueryClient();
  const notes = useQuery({
    queryKey: [config.queryKey],
    queryFn: config.fetchNotes,
  });
  const seed = useMutation({
    mutationFn: async () => await config.seedNotes(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [config.queryKey] }),
    onError: () =>
      queryClient.invalidateQueries({ queryKey: [config.queryKey] }),
  });
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState("");

  const data = notes.data;
  const url = data?.available ? data.url : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto w-full max-w-[900px] px-4 pb-10 pt-5 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onBack} className="rm-back-btn">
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
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-lg font-extrabold leading-tight">
              {config.heading}
            </h1>
            <p className="text-xs text-[var(--dim)]">{config.metaLine}</p>
          </div>
          {url && (
            <a
              href={url}
              download={config.downloadName}
              className="rm-banner-btn"
              style={{
                background: "linear-gradient(135deg, #059669, #10b981)",
                color: "#ffffff",
                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
                textDecoration: "none",
              }}
            >
              ⬇ PDF Download
            </a>
          )}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <label
            htmlFor={`notes-topic-select-${subject}`}
            className="text-sm font-semibold text-[var(--dim)]"
          >
            Go to topic:
          </label>
          <select
            id={`notes-topic-select-${subject}`}
            value={topic}
            onChange={(e) => {
              const value = e.target.value;
              setTopic(value);
              const found = config.topics.find((t) => String(t.n) === value);
              if (found) setPage(found.page);
            }}
            className="min-h-[40px] w-full min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)] sm:w-auto sm:flex-none sm:min-w-[300px]"
          >
            <option value="">Choose a topic — it jumps to its page</option>
            {config.topics.map((t) => (
              <option key={t.n} value={String(t.n)}>
                {t.n}. {t.title} (Page {t.page})
              </option>
            ))}
          </select>
        </div>

        {notes.isLoading && (
          <p className="py-16 text-center text-[var(--dim)]">
            Loading the notes…
          </p>
        )}

        {notes.error && (
          <div className="py-16 text-center">
            <p className="mb-4 text-[var(--text)]">The notes could not be loaded.</p>
            <button
              type="button"
              onClick={() => notes.refetch()}
              className="smart-btn smart-btn-primary"
            >
              Try again
            </button>
          </div>
        )}

        {data && !data.available && (
          <div className="py-16 text-center">
            <p className="mb-4 text-[var(--text)]">{config.notSetText}</p>
            <button
              type="button"
              onClick={() => seed.mutate()}
              disabled={seed.isPending}
              className="smart-btn smart-btn-primary"
            >
              {seed.isPending ? "Setting up…" : "Set Up the Notes"}
            </button>
            {seed.isError && (
              <p className="mt-3 text-sm text-[var(--danger)]">
                The notes could not be set up — please try again.
              </p>
            )}
          </div>
        )}

        {url && (
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-2xl">
            <PdfViewer
              key={`${url}-${page}`}
              src={url}
              initialPage={page}
              ariaLabel={config.ariaLabel}
              labels={{
                loading: "Loading the notes…",
                loadError:
                  "The PDF could not be opened. Please try the Download button above.",
                pageError: "This page could not be rendered.",
                previousPage: "← Previous",
                nextPage: "Next →",
                pageIndicator: (p, total) => `Page ${p} / ${total}`,
                navigationAriaLabel: "Change notes pages",
                pageAriaLabel: config.pageAriaLabel,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
