// The full Learning Roadmap page, mirroring the original portal's
// roadmap.html: gradient title, 7 tab switcher (HTML / CSS / JavaScript
// & DOM / PHP Server-Side / Projects / Progressive Pathway / Learning
// Order), a featured notes banner on each syllabus tab, numbered topic
// cards, project cards, the 5-stage Progressive Pathway and the
// Learning Order flow + timeline. Content lives in roadmap.ts, ported
// verbatim from Faiz's own roadmap.html.

import { useState, type CSSProperties } from "react";
import {
  FLOW_STEPS,
  FLOW_TITLE,
  PROGRESSIVE_HEADLINE,
  PROGRESSIVE_INTRO,
  PROGRESSIVE_STAGES,
  PROJECT_GROUPS,
  ROADMAP_TABS,
  SYLLABUS_SECTIONS,
  TIMELINE_NODES,
  type ProjectCardData,
  type RoadmapTabId,
  type SyllabusSectionData,
} from "./roadmapData";
import stcLogo from "./assets/stc_logo.png";
import { BackToTop } from "./BackToTop";

interface RoadmapProps {
  onBack: () => void;
  onOpenNotes: (sectionId: string) => void;
  onOpenTaskPath: (path: string) => void;
}

// The original banner's second button opens the notes page in print
// mode (?action=print). The notes pages are not hosted in this app, so
// the button downloads a printable HTML document of this section's
// roadmap topics instead — open it and print / save as PDF.
function downloadSectionPrint(section: SyllabusSectionData) {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const cards = section.cards
    .map(
      (c) => `      <section>
        <h2>${esc(c.tag)} — ${esc(c.title)}</h2>
        <ul>${c.bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </section>`,
    )
    .join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${esc(section.banner.title)} — STC Developers</title>
<style>
  body { font-family: Georgia, serif; color: #111; max-width: 760px; margin: 40px auto; padding: 0 20px; line-height: 1.55; }
  h1 { font-size: 1.6rem; margin-bottom: 4px; }
  .sub { color: #555; margin-bottom: 28px; }
  h2 { font-size: 1.1rem; margin: 22px 0 6px; }
  ul { margin: 0 0 10px 20px; padding: 0; }
  footer { margin-top: 36px; color: #555; font-size: 0.85rem; border-top: 1px solid #ccc; padding-top: 10px; }
  @media print { body { margin: 0 auto; } }
</style>
</head>
<body>
  <h1>${esc(section.banner.title)}</h1>
  <p class="sub">${esc(section.banner.desc)} 🎓 Mentored by: Sir Mukesh · Developed by: Faiz Muhammad.</p>
${cards}
  <footer>STC Developers — Learning Roadmap (${esc(section.id.toUpperCase())})</footer>
</body>
</html>`;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${section.id}-roadmap-topics.html`;
  a.click();
  URL.revokeObjectURL(url);
}

function NotesBanner({
  section,
  onOpenNotes,
}: {
  section: SyllabusSectionData;
  onOpenNotes: (sectionId: string) => void;
}) {
  const b = section.banner;
  return (
    <div
      className="rm-banner"
      style={{
        background: b.gradient,
        borderColor: b.border,
        boxShadow: `0 10px 30px ${b.shadow}`,
      }}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4 sm:gap-5">
        <img
          src={stcLogo}
          alt="Super Sys-Tech Logo"
          className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1 shadow-[0_4px_15px_rgba(0,0,0,0.25)] sm:h-[72px] sm:w-[72px]"
        />
        <div className="min-w-0 flex-1 basis-[200px]">
          <div
            className="mb-1 break-words text-[0.7rem] font-bold uppercase tracking-[1px] sm:text-[0.8rem]"
            style={{ color: b.eyebrowColor }}
          >
            Super Sys-Tech Computers Centre Umerkot • &quot;Struggle For
            Better Education&quot;
          </div>
          <h2 className="mb-1.5 break-words text-[1.2rem] font-extrabold leading-snug text-[#f8fafc] sm:text-[1.55rem]">
            {b.title}
          </h2>
          <div className="break-words text-[0.9rem] leading-relaxed text-[#94a3b8] sm:text-[0.95rem]">
            {b.desc}{" "}
            <strong className="text-[#f59e0b]">
              🎓 Mentored by: Sir Mukesh
            </strong>{" "}
            · Developed by: Faiz Muhammad.
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={() => onOpenNotes(section.id)}
          className="rm-banner-btn"
          style={{
            background: b.readBg,
            color: b.readColor,
            boxShadow: "0 4px 15px rgba(0,0,0,0.35)",
          }}
        >
          <span>📖 Read Live Notes</span>
        </button>
        <button
          type="button"
          onClick={() => downloadSectionPrint(section)}
          className="rm-banner-btn"
          style={{
            background: "linear-gradient(135deg, #059669, #10b981)",
            color: "#ffffff",
            boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
          }}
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
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>📥 Download / Print PDF</span>
        </button>
      </div>
    </div>
  );
}

function ProjectCard({
  card,
  onOpenTaskPath,
}: {
  card: ProjectCardData;
  onOpenTaskPath?: (path: string) => void;
}) {
  const inner = (
    <>
      <span
        className="rm-project-badge"
        style={{
          ...(card.badgeBg ? { background: card.badgeBg } : {}),
          ...(card.badgeColor ? { color: card.badgeColor } : {}),
        }}
      >
        {card.badge}
      </span>
      <span className="rm-project-icon" aria-hidden="true">
        {card.icon}
      </span>
      <h3 className="rm-project-name">{card.name}</h3>
      <p className="rm-project-desc text-[0.95rem] leading-relaxed">
        {card.desc}
      </p>
    </>
  );
  const style: CSSProperties = card.cardBorder
    ? { borderColor: card.cardBorder }
    : {};
  const path = card.path;
  if (path && onOpenTaskPath) {
    return (
      <button
        type="button"
        className="rm-project-card"
        style={style}
        onClick={() => onOpenTaskPath(path)}
        aria-label={`Open task ${card.name} on the dashboard`}
      >
        {inner}
      </button>
    );
  }
  return (
    <div className="rm-project-card" style={style}>
      {inner}
    </div>
  );
}

export function Roadmap({ onBack, onOpenNotes, onOpenTaskPath }: RoadmapProps) {
  const [tab, setTab] = useState<RoadmapTabId>("html");
  const syllabus = SYLLABUS_SECTIONS.find((s) => s.id === tab);

  return (
    <div className="rm-page">
      <div className="rm-container">
        <header className="mb-10 text-center">
          <div className="mb-6 text-left">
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
              Back to Dashboard
            </button>
          </div>
          <h1 className="rm-title">Full Stack Web Development Roadmap</h1>
          <p className="rm-subtitle">
            A clean and professional web development curriculum. Master
            Frontend (HTML, CSS, JS) and Server-Side Backend (PHP &amp;
            MySQL), step-by-step.
          </p>
        </header>

        <div className="rm-tabs" role="tablist" aria-label="Roadmap sections">
          {ROADMAP_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className="rm-tab-btn"
                style={
                  active
                    ? {
                        color: "#f8fafc",
                        borderColor: t.color,
                        background: t.bg,
                        boxShadow: `0 0 20px ${t.shadow}`,
                      }
                    : undefined
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {syllabus && (
          <section key={syllabus.id} className="rm-section" aria-label={`${syllabus.id} roadmap`}>
            <NotesBanner section={syllabus} onOpenNotes={onOpenNotes} />
            <div
              className="rm-syllabus-grid"
              style={
                {
                  "--rm-section-color": syllabus.color,
                  "--rm-section-bg": syllabus.bg,
                  "--rm-section-shadow": syllabus.shadow,
                } as CSSProperties
              }
            >
              {syllabus.cards.map((card) => (
                <div key={card.num} className="rm-card">
                  <div className="rm-card-num" aria-hidden="true">
                    {card.num}
                  </div>
                  <h2 className="rm-card-title">
                    <span className="rm-tag">{card.tag}</span> {card.title}
                  </h2>
                  <ul className="rm-bullet-list">
                    {card.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "projects" && (
          <section className="rm-section" aria-label="Roadmap projects">
            {PROJECT_GROUPS.map((group) => (
              <div key={group.headline}>
                <h2
                  className="rm-section-headline"
                  style={{ "--rm-headline-color": group.color } as CSSProperties}
                >
                  {group.headline}
                </h2>
                <div className="rm-projects-grid">
                  {group.cards.map((card) => (
                    <ProjectCard key={card.badge + card.name} card={card} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {tab === "progressive" && (
          <section className="rm-section" aria-label="Progressive pathway">
            <h2
              className="rm-section-headline"
              style={{ "--rm-headline-color": "#ec4899" } as CSSProperties}
            >
              {PROGRESSIVE_HEADLINE}
            </h2>
            <p className="rm-section-intro mb-[30px] text-[1.05rem] leading-relaxed text-[var(--dim)]">
              {PROGRESSIVE_INTRO}
            </p>
            {PROGRESSIVE_STAGES.map((stage) => (
              <div key={stage.stage}>
                <h3 className="rm-stage-title" style={{ color: stage.color }}>
                  <span
                    className="rm-stage-chip"
                    style={{
                      background: stage.cards[0]?.badgeBg ?? undefined,
                    }}
                  >
                    {stage.stage}
                  </span>{" "}
                  {stage.title}
                </h3>
                <div className="rm-projects-grid">
                  {stage.cards.map((card) => (
                    <ProjectCard
                      key={card.badge + card.name}
                      card={card}
                      onOpenTaskPath={onOpenTaskPath}
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {tab === "order" && (
          <section className="rm-section" aria-label="Learning order">
            <div className="rm-flow-container">
              <h2 className="rm-flow-title">{FLOW_TITLE}</h2>
              <div className="rm-flow-steps-grid">
                {FLOW_STEPS.map((step) => (
                  <div
                    key={step.n}
                    className="rm-flow-step-card"
                    style={
                      step.cardBorder
                        ? { borderColor: step.cardBorder }
                        : undefined
                    }
                  >
                    <span
                      className="rm-flow-step-num"
                      style={{
                        ...(step.numBg ? { background: step.numBg } : {}),
                        ...(step.numColor ? { color: step.numColor } : {}),
                      }}
                    >
                      {step.n}
                    </span>
                    <span className="rm-flow-step-name">{step.name}</span>
                  </div>
                ))}
              </div>
              <div className="rm-timeline-view">
                {TIMELINE_NODES.map((node) => (
                  <div
                    key={node.title}
                    className="rm-timeline-node"
                    style={
                      node.nodeColor
                        ? ({ "--rm-node-color": node.nodeColor } as CSSProperties)
                        : undefined
                    }
                  >
                    <div
                      className="rm-timeline-content"
                      style={
                        node.border ? { borderColor: node.border } : undefined
                      }
                    >
                      <span className="rm-step-title">{node.title}</span>
                      <span
                        className="rm-step-count"
                        style={
                          node.countColor
                            ? ({ "--rm-count-color": node.countColor } as CSSProperties)
                            : undefined
                        }
                      >
                        {node.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Footer — the Top button lives in the footer (Faiz,
            2026-12-05: "top wala btn footer ma ho na chaya"). */}
        <footer
          className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="rm-section-intro text-sm text-[var(--dim)]">
            STC Developers — Learning Roadmap · Mentored by: Sir Mukesh ·
            Developed by Faiz Muhammad
          </p>
          <BackToTop />
        </footer>
      </div>
    </div>
  );
}
