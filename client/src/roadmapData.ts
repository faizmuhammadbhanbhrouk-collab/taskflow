// Learning Roadmap data, ported verbatim from Faiz's own TaskFlow Pro
// project roadmap.html (~/workspace/assignments-run/assignments-main/
// roadmap.html) — the full-page roadmap linked from the original portal's
// dashboard. 111 syllabus topic cards (HTML 19, CSS 32, JS 31, PHP 29),
// 27 project cards, the 5-stage Progressive Pathway (13 projects),
// 20 Learning Order steps and 8 timeline phases. The only changes from
// the original text: the notes banners' author credit now reads
// "Mentored by: Sir Mukesh" with "Developed by: Faiz Muhammad",
// per Faiz's instruction (2026-12-02);
// and the HTML section carries 10 extra
// cards (topics 10–19, the advanced half of the HTML notes PDF Faiz
// supplied — Semantic HTML5 through HTML Entities & Symbols), numbered
// as in that PDF, added at his request on 2026-12-02; and the CSS
// section is renumbered to his CSS notes PDF's own 32 topics (22 basic
// to intermediate + 10 advanced — CSS Grid through 3D Transform, tagged
// "Advance"), added at his request on 2026-12-02; and the JS
// section is renumbered to his JavaScript notes PDF's own 31 topics
// (21 basic + 10 advanced — Advanced Functions through jQuery Basics,
// tagged "Advance"), added at his request on 2026-12-02; and the PHP
// section is renumbered to start at 1 (Faiz, 2026-12-04: "roadmap ma
// php tab ma card number 1 sa start karo") — its 29 cards were
// numbered 67–95 (their place in the original combined list) and now
// run 01–29 / "1."–"29." in the same order, matching his PHP Notes
// PDF's own 29 topics 1–29.

export interface RoadmapCardData {
  num: string;
  tag: string;
  title: string;
  bullets: string[];
}

export interface RoadmapBannerData {
  gradient: string;
  border: string;
  shadow: string;
  eyebrowColor: string;
  title: string;
  desc: string;
  notesFile: string;
  readBg: string;
  readColor: string;
}

export interface SyllabusSectionData {
  id: string;
  color: string;
  bg: string;
  shadow: string;
  banner: RoadmapBannerData;
  cards: RoadmapCardData[];
}

export interface ProjectCardData {
  badge: string;
  icon: string;
  name: string;
  desc: string;
  cardBorder: string | null;
  badgeBg: string | null;
  badgeColor: string | null;
  path?: string;
}

export interface ProjectGroupData {
  headline: string;
  color: string;
  cards: ProjectCardData[];
}

export interface ProgressiveStageData {
  stage: string;
  title: string;
  color: string;
  cards: ProjectCardData[];
}

export interface FlowStepData {
  n: string;
  name: string;
  cardBorder: string | null;
  numBg: string | null;
  numColor: string | null;
}

export interface TimelineNodeData {
  title: string;
  count: string;
  nodeColor: string | null;
  border: string | null;
  countColor: string | null;
}

export type RoadmapTabId =
  | "html"
  | "css"
  | "js"
  | "php"
  | "projects"
  | "progressive"
  | "order";

export interface RoadmapTabData {
  id: RoadmapTabId;
  label: string;
  color: string;
  bg: string;
  shadow: string;
}

export const ROADMAP_TABS: RoadmapTabData[] = [
  { id: "html", label: "HTML", color: "#e34c26", bg: "rgba(227, 76, 38, 0.1)", shadow: "rgba(227, 76, 38, 0.2)" },
  { id: "css", label: "CSS", color: "#38bdf8", bg: "rgba(56, 189, 248, 0.1)", shadow: "rgba(56, 189, 248, 0.2)" },
  { id: "js", label: "JavaScript & DOM", color: "#f7df1e", bg: "rgba(247, 223, 30, 0.1)", shadow: "rgba(247, 223, 30, 0.2)" },
  { id: "php", label: "PHP Server-Side", color: "#818cf8", bg: "rgba(129, 140, 248, 0.1)", shadow: "rgba(129, 140, 248, 0.2)" },
  { id: "projects", label: "Projects", color: "#10b981", bg: "rgba(16, 185, 129, 0.1)", shadow: "rgba(16, 185, 129, 0.2)" },
  { id: "progressive", label: "🚀 Progressive Pathway", color: "#ec4899", bg: "rgba(236, 72, 153, 0.1)", shadow: "rgba(236, 72, 153, 0.2)" },
  { id: "order", label: "Learning Order", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)", shadow: "rgba(245, 158, 11, 0.2)" },
];

const SECTION_STYLE: Record<
  "html" | "css" | "js" | "php",
  { color: string; bg: string; shadow: string }
> = {
  html: { color: "#e34c26", bg: "rgba(227, 76, 38, 0.1)", shadow: "rgba(227, 76, 38, 0.15)" },
  css: { color: "#38bdf8", bg: "rgba(56, 189, 248, 0.1)", shadow: "rgba(56, 189, 248, 0.15)" },
  js: { color: "#f7df1e", bg: "rgba(247, 223, 30, 0.1)", shadow: "rgba(247, 223, 30, 0.15)" },
  php: { color: "#818cf8", bg: "rgba(129, 140, 248, 0.1)", shadow: "rgba(129, 140, 248, 0.15)" },
};

const HTML_BANNER: RoadmapBannerData = {
  "gradient": "linear-gradient(135deg, rgba(67, 20, 7, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)",
  "border": "rgba(227, 76, 38, 0.4)",
  "shadow": "rgba(227, 76, 38, 0.2)",
  "eyebrowColor": "#ff8a65",
  "title": "📘 Complete HTML5 Master Study Notes & Projects (PDF)",
  "desc": "Full 19-topic guide (9 basic + 10 advanced) + 5 real-world semantic projects with working code & tips.",
  "notesFile": "html_notes.html",
  "readBg": "linear-gradient(135deg, #e34c26, #f06529)",
  "readColor": "#ffffff"
};

const HTML_CARDS: RoadmapCardData[] = [
  {
    "num": "01",
    "tag": "HTML",
    "title": "1. HTML Structure",
    "bullets": [
      "DOCTYPE",
      "html",
      "head",
      "body",
      "title"
    ]
  },
  {
    "num": "02",
    "tag": "HTML",
    "title": "2. Content Tags",
    "bullets": [
      "h1 to h6",
      "p",
      "br",
      "hr"
    ]
  },
  {
    "num": "03",
    "tag": "HTML",
    "title": "3. Text Formatting",
    "bullets": [
      "b",
      "i",
      "u",
      "mark",
      "del",
      "sub",
      "sup",
      "small"
    ]
  },
  {
    "num": "04",
    "tag": "HTML",
    "title": "4. Links & Media",
    "bullets": [
      "a",
      "img",
      "favicon (link)",
      "iframe"
    ]
  },
  {
    "num": "05",
    "tag": "HTML",
    "title": "5. Lists",
    "bullets": [
      "ul",
      "ol",
      "li"
    ]
  },
  {
    "num": "06",
    "tag": "HTML",
    "title": "6. Tables",
    "bullets": [
      "table",
      "tr",
      "th",
      "td",
      "colspan",
      "rowspan"
    ]
  },
  {
    "num": "07",
    "tag": "HTML",
    "title": "7. Layout Elements",
    "bullets": [
      "div",
      "span",
      "Block Elements",
      "Inline Elements",
      "class",
      "id"
    ]
  },
  {
    "num": "08",
    "tag": "HTML",
    "title": "8. Forms",
    "bullets": [
      "form",
      "label",
      "input",
      "textarea",
      "select",
      "option",
      "button"
    ]
  },
  {
    "num": "09",
    "tag": "HTML",
    "title": "9. Input Types",
    "bullets": [
      "text",
      "password",
      "email",
      "number",
      "tel",
      "url",
      "search",
      "date",
      "time",
      "color",
      "range",
      "file",
      "radio",
      "checkbox",
      "submit",
      "reset",
      "button",
      "hidden"
    ]
  },
  {
    "num": "10",
    "tag": "Advance",
    "title": "10. Semantic HTML5",
    "bullets": [
      "header",
      "nav",
      "main",
      "section",
      "article",
      "aside",
      "footer"
    ]
  },
  {
    "num": "11",
    "tag": "Advance",
    "title": "11. Audio & Video",
    "bullets": [
      "audio",
      "video",
      "source",
      "track"
    ]
  },
  {
    "num": "12",
    "tag": "Advance",
    "title": "12. Meta Tags & SEO",
    "bullets": [
      "viewport",
      "description",
      "Open Graph"
    ]
  },
  {
    "num": "13",
    "tag": "Advance",
    "title": "13. Responsive Images",
    "bullets": [
      "picture",
      "srcset",
      "sizes"
    ]
  },
  {
    "num": "14",
    "tag": "Advance",
    "title": "14. Form Validation",
    "bullets": [
      "required",
      "pattern",
      "minlength",
      "maxlength"
    ]
  },
  {
    "num": "15",
    "tag": "Advance",
    "title": "15. Advanced Form Elements",
    "bullets": [
      "datalist",
      "fieldset",
      "legend",
      "output"
    ]
  },
  {
    "num": "16",
    "tag": "Advance",
    "title": "16. Details, Summary & Dialog",
    "bullets": [
      "details",
      "summary",
      "dialog"
    ]
  },
  {
    "num": "17",
    "tag": "Advance",
    "title": "17. SVG & Canvas",
    "bullets": [
      "svg",
      "canvas"
    ]
  },
  {
    "num": "18",
    "tag": "Advance",
    "title": "18. Accessibility",
    "bullets": [
      "ARIA",
      "alt",
      "tabindex",
      "label"
    ]
  },
  {
    "num": "19",
    "tag": "Advance",
    "title": "19. HTML Entities & Symbols",
    "bullets": [
      "&copy;",
      "&nbsp;",
      "&lt;",
      "&gt;"
    ]
  }
];

const CSS_BANNER: RoadmapBannerData = {
  "gradient": "linear-gradient(135deg, rgba(14, 50, 95, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)",
  "border": "rgba(56, 189, 248, 0.4)",
  "shadow": "rgba(56, 189, 248, 0.2)",
  "eyebrowColor": "#38bdf8",
  "title": "📘 Complete CSS3 & Responsive Design Master Study Notes (PDF)",
  "desc": "Full 32-topic guide (22 basic to intermediate + 10 advanced) + 5 real-world projects.",
  "notesFile": "css_notes.html",
  "readBg": "linear-gradient(135deg, #0284c7, #38bdf8)",
  "readColor": "#ffffff"
};

const CSS_CARDS: RoadmapCardData[] = [
  {
    "num": "01",
    "tag": "CSS",
    "title": "1. CSS Introduction",
    "bullets": [
      "Inline CSS",
      "Internal CSS",
      "External CSS",
      "Selectors"
    ]
  },
  {
    "num": "02",
    "tag": "CSS",
    "title": "2. Colors & Backgrounds",
    "bullets": [
      "color",
      "background-color",
      "background-image",
      "opacity"
    ]
  },
  {
    "num": "03",
    "tag": "CSS",
    "title": "3. Borders",
    "bullets": [
      "border",
      "border-width",
      "border-style",
      "border-color",
      "border-radius"
    ]
  },
  {
    "num": "04",
    "tag": "CSS",
    "title": "4. Spacing",
    "bullets": [
      "margin",
      "padding"
    ]
  },
  {
    "num": "05",
    "tag": "CSS",
    "title": "5. Dimensions",
    "bullets": [
      "width",
      "height",
      "min-width",
      "max-width",
      "min-height",
      "max-height"
    ]
  },
  {
    "num": "06",
    "tag": "CSS",
    "title": "6. Box Model",
    "bullets": [
      "content",
      "padding",
      "border",
      "margin",
      "box-sizing"
    ]
  },
  {
    "num": "07",
    "tag": "CSS",
    "title": "7. Outline",
    "bullets": [
      "outline",
      "outline-width",
      "outline-style",
      "outline-color"
    ]
  },
  {
    "num": "08",
    "tag": "CSS",
    "title": "8. Text Styling",
    "bullets": [
      "text-align",
      "text-decoration",
      "text-transform",
      "line-height",
      "letter-spacing"
    ]
  },
  {
    "num": "09",
    "tag": "CSS",
    "title": "9. Fonts",
    "bullets": [
      "font-family",
      "font-size",
      "font-weight",
      "font-style"
    ]
  },
  {
    "num": "10",
    "tag": "CSS",
    "title": "10. Icons",
    "bullets": [
      "Font Awesome",
      "Bootstrap Icons"
    ]
  },
  {
    "num": "11",
    "tag": "CSS",
    "title": "11. Links Styling",
    "bullets": [
      ":link",
      ":visited",
      ":hover",
      ":active"
    ]
  },
  {
    "num": "12",
    "tag": "CSS",
    "title": "12. Lists Styling",
    "bullets": [
      "list-style-type",
      "list-style-position",
      "list-style-image"
    ]
  },
  {
    "num": "13",
    "tag": "CSS",
    "title": "13. Table Styling",
    "bullets": [
      "border-collapse",
      "border-spacing",
      "width",
      "height",
      "padding",
      "text-align",
      "background-color",
      "hover effects",
      "striped tables"
    ]
  },
  {
    "num": "14",
    "tag": "CSS",
    "title": "14. Display Property",
    "bullets": [
      "block",
      "inline",
      "inline-block",
      "none"
    ]
  },
  {
    "num": "15",
    "tag": "CSS",
    "title": "15. Flexbox",
    "bullets": [
      "display:flex",
      "flex-direction",
      "justify-content",
      "align-items",
      "align-content",
      "flex-wrap",
      "gap",
      "flex-grow",
      "flex-shrink",
      "flex-basis",
      "order",
      "align-self"
    ]
  },
  {
    "num": "16",
    "tag": "CSS",
    "title": "16. Positioning",
    "bullets": [
      "static",
      "relative",
      "absolute",
      "fixed",
      "sticky"
    ]
  },
  {
    "num": "17",
    "tag": "CSS",
    "title": "17. z-index",
    "bullets": [
      "Layer Management"
    ]
  },
  {
    "num": "18",
    "tag": "CSS",
    "title": "18. Overflow",
    "bullets": [
      "visible",
      "hidden",
      "scroll",
      "auto"
    ]
  },
  {
    "num": "19",
    "tag": "CSS",
    "title": "19. Float",
    "bullets": [
      "float:left",
      "float:right",
      "clear"
    ]
  },
  {
    "num": "20",
    "tag": "CSS",
    "title": "20. CSS Transform (2D)",
    "bullets": [
      "translate()",
      "rotate()",
      "scale()",
      "skew()"
    ]
  },
  {
    "num": "21",
    "tag": "CSS",
    "title": "21. Transition",
    "bullets": [
      "transition-property",
      "transition-duration",
      "transition-delay",
      "transition-timing-function"
    ]
  },
  {
    "num": "22",
    "tag": "CSS",
    "title": "22. Animation",
    "bullets": [
      "@keyframes",
      "animation-name",
      "animation-duration",
      "animation-delay",
      "animation-iteration-count",
      "animation-direction"
    ]
  },
  {
    "num": "23",
    "tag": "Advance",
    "title": "23. CSS Grid",
    "bullets": [
      "display: grid",
      "grid-template-columns",
      "grid-gap"
    ]
  },
  {
    "num": "24",
    "tag": "Advance",
    "title": "24. Media Queries",
    "bullets": [
      "Responsive Design",
      "mobile",
      "tablet",
      "desktop"
    ]
  },
  {
    "num": "25",
    "tag": "Advance",
    "title": "25. CSS Variables",
    "bullets": [
      ":root",
      "--main-color",
      "var()"
    ]
  },
  {
    "num": "26",
    "tag": "Advance",
    "title": "26. Pseudo-classes & Pseudo-elements",
    "bullets": [
      ":nth-child",
      ":first-child",
      ":not",
      "::before",
      "::after"
    ]
  },
  {
    "num": "27",
    "tag": "Advance",
    "title": "27. CSS Specificity",
    "bullets": [
      "which CSS rule wins",
      "!important"
    ]
  },
  {
    "num": "28",
    "tag": "Advance",
    "title": "28. Gradients & Shadows",
    "bullets": [
      "linear-gradient",
      "radial-gradient",
      "box-shadow",
      "text-shadow"
    ]
  },
  {
    "num": "29",
    "tag": "Advance",
    "title": "29. CSS Units",
    "bullets": [
      "px",
      "em",
      "rem",
      "%",
      "vh",
      "vw"
    ]
  },
  {
    "num": "30",
    "tag": "Advance",
    "title": "30. CSS Functions",
    "bullets": [
      "calc()",
      "min()",
      "max()",
      "clamp()"
    ]
  },
  {
    "num": "31",
    "tag": "Advance",
    "title": "31. Filters & Clip-path",
    "bullets": [
      "blur",
      "brightness",
      "grayscale",
      "clip-path"
    ]
  },
  {
    "num": "32",
    "tag": "Advance",
    "title": "32. 3D Transform",
    "bullets": [
      "rotateX",
      "rotateY",
      "perspective"
    ]
  }
];

const JS_BANNER: RoadmapBannerData = {
  "gradient": "linear-gradient(135deg, rgba(74, 53, 6, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)",
  "border": "rgba(245, 158, 11, 0.4)",
  "shadow": "rgba(245, 158, 11, 0.2)",
  "eyebrowColor": "#fbbf24",
  "title": "📘 Complete JavaScript ES6+ & DOM Master Study Notes (PDF)",
  "desc": "Full 31-topic guide (21 basic + 10 advanced) + 5 interactive projects.",
  "notesFile": "js_notes.html",
  "readBg": "linear-gradient(135deg, #d97706, #f59e0b)",
  "readColor": "#000000"
};

const JS_CARDS: RoadmapCardData[] = [
  {
    "num": "01",
    "tag": "JS",
    "title": "1. JavaScript Introduction",
    "bullets": [
      "What is JavaScript",
      "Adding JavaScript to HTML",
      "Internal JS",
      "External JS"
    ]
  },
  {
    "num": "02",
    "tag": "JS",
    "title": "2. Output Methods",
    "bullets": [
      "console.log()",
      "document.write()",
      "alert()",
      "prompt()"
    ]
  },
  {
    "num": "03",
    "tag": "JS",
    "title": "3. Variables",
    "bullets": [
      "var",
      "let",
      "const"
    ]
  },
  {
    "num": "04",
    "tag": "JS",
    "title": "4. Data Types",
    "bullets": [
      "String",
      "Number",
      "Boolean",
      "Undefined",
      "Null",
      "Object",
      "Array",
      "Primitive vs Reference Types"
    ]
  },
  {
    "num": "05",
    "tag": "JS",
    "title": "5. Operators",
    "bullets": [
      "Arithmetic Operators",
      "Assignment Operators",
      "Comparison Operators",
      "Logical Operators",
      "Ternary Operator"
    ]
  },
  {
    "num": "06",
    "tag": "JS",
    "title": "6. Conditions",
    "bullets": [
      "if",
      "else",
      "else if",
      "Nested if"
    ]
  },
  {
    "num": "07",
    "tag": "JS",
    "title": "7. Logical Conditions",
    "bullets": [
      "AND (&&)",
      "OR (||)",
      "NOT (!)"
    ]
  },
  {
    "num": "08",
    "tag": "JS",
    "title": "8. Switch Statement",
    "bullets": [
      "switch",
      "case",
      "break",
      "default"
    ]
  },
  {
    "num": "09",
    "tag": "JS",
    "title": "9. Loops",
    "bullets": [
      "for",
      "while",
      "do while",
      "for in",
      "for of"
    ]
  },
  {
    "num": "10",
    "tag": "JS",
    "title": "10. Functions",
    "bullets": [
      "Function Declaration",
      "Parameters",
      "Arguments",
      "Return Function",
      "Function Expressions",
      "Arrow Functions"
    ]
  },
  {
    "num": "11",
    "tag": "JS",
    "title": "11. Scope",
    "bullets": [
      "Global Scope",
      "Local Scope",
      "Block Scope"
    ]
  },
  {
    "num": "12",
    "tag": "JS",
    "title": "12. Objects",
    "bullets": [
      "Object Properties",
      "Object Methods"
    ]
  },
  {
    "num": "13",
    "tag": "JS",
    "title": "13. Arrays",
    "bullets": [
      "Creating Arrays",
      "Array Methods",
      "Looping Arrays"
    ]
  },
  {
    "num": "14",
    "tag": "JS",
    "title": "14. Dates",
    "bullets": [
      "Date Object",
      "Date Methods"
    ]
  },
  {
    "num": "15",
    "tag": "JS",
    "title": "15. Math Object",
    "bullets": [
      "Math.random()",
      "Math.floor()",
      "Math.ceil()",
      "Math.round()"
    ]
  },
  {
    "num": "16",
    "tag": "JS",
    "title": "16. Errors & Debugging",
    "bullets": [
      "Syntax Errors",
      "Runtime Errors",
      "try...catch",
      "Debugging Tools"
    ]
  },
  {
    "num": "17",
    "tag": "JS",
    "title": "17. JavaScript Style Guide",
    "bullets": [
      "Naming Conventions",
      "Code Formatting",
      "Best Practices",
      "References (MDN, W3Schools)"
    ]
  },
  {
    "num": "18",
    "tag": "JS",
    "title": "18. DOM Introduction",
    "bullets": [
      "What is DOM",
      "DOM Tree"
    ]
  },
  {
    "num": "19",
    "tag": "JS",
    "title": "19. DOM Selectors",
    "bullets": [
      "getElementById()",
      "getElementsByClassName()",
      "getElementsByTagName()",
      "querySelector()",
      "querySelectorAll()"
    ]
  },
  {
    "num": "20",
    "tag": "JS",
    "title": "20. DOM Manipulation",
    "bullets": [
      "innerHTML",
      "textContent",
      "style",
      "attributes"
    ]
  },
  {
    "num": "21",
    "tag": "JS",
    "title": "21. HTML Events",
    "bullets": [
      "onclick",
      "ondblclick",
      "onmouseover",
      "onmouseout",
      "onkeydown",
      "onkeyup",
      "onchange",
      "onsubmit"
    ]
  },
  {
    "num": "22",
    "tag": "Advance",
    "title": "22. Advanced Functions",
    "bullets": [
      "Callback Functions",
      "Higher Order Functions",
      "Closures"
    ]
  },
  {
    "num": "23",
    "tag": "Advance",
    "title": "23. Advanced Objects",
    "bullets": [
      "Object Methods",
      "Destructuring",
      "Spread Operator"
    ]
  },
  {
    "num": "24",
    "tag": "Advance",
    "title": "24. Classes",
    "bullets": [
      "class",
      "constructor",
      "inheritance"
    ]
  },
  {
    "num": "25",
    "tag": "Advance",
    "title": "25. Modules",
    "bullets": [
      "import",
      "export"
    ]
  },
  {
    "num": "26",
    "tag": "Advance",
    "title": "26. Typed Arrays",
    "bullets": [
      "Typed Array buffers",
      "Int8Array, Uint8Array etc."
    ]
  },
  {
    "num": "27",
    "tag": "Advance",
    "title": "27. DOM Navigation",
    "bullets": [
      "parentElement",
      "children",
      "nextElementSibling",
      "previousElementSibling"
    ]
  },
  {
    "num": "28",
    "tag": "Advance",
    "title": "28. Window Object",
    "bullets": [
      "window",
      "location",
      "history",
      "navigator"
    ]
  },
  {
    "num": "29",
    "tag": "Advance",
    "title": "29. JavaScript Web APIs",
    "bullets": [
      "Fetch API",
      "Local Storage",
      "Session Storage",
      "Geolocation API"
    ]
  },
  {
    "num": "30",
    "tag": "Advance",
    "title": "30. Async JavaScript",
    "bullets": [
      "setTimeout()",
      "setInterval()",
      "Promises",
      "async / await"
    ]
  },
  {
    "num": "31",
    "tag": "Advance",
    "title": "31. jQuery Basics",
    "bullets": [
      "Selectors",
      "Events",
      "Effects",
      "DOM Manipulation"
    ]
  }
];

const PHP_BANNER: RoadmapBannerData = {
  "gradient": "linear-gradient(135deg, rgba(30, 27, 75, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)",
  "border": "rgba(129, 140, 248, 0.4)",
  "shadow": "rgba(99, 102, 241, 0.2)",
  "eyebrowColor": "#38bdf8",
  "title": "📘 Complete PHP & MySQL Master Study Notes (PDF)",
  "desc": "Full topic-wise guide with working code examples, expected output & interview tips.",
  "notesFile": "php_notes.html",
  "readBg": "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "readColor": "#ffffff"
};

const PHP_CARDS: RoadmapCardData[] = [
  {
    "num": "01",
    "tag": "PHP",
    "title": "1. PHP Introduction, Server Execution & Tags",
    "bullets": [
      "What is PHP (Hypertext Preprocessor) & Server-Side Execution",
      "PHP History (1995 to PHP 8.x) & Client-Server Request Cycle",
      "Standard Opening & Closing tags (&lt;?php ... ?&gt;), Short echo tag",
      "IDE vs Text Editors & The Defect Lifecycle (Error vs Defect vs Bug)",
      "Configuring XAMPP/WAMP htdocs, Apache web server & PHP CLI"
    ]
  },
  {
    "num": "02",
    "tag": "PHP",
    "title": "2. Output Methods: echo, print, print_r & var_dump",
    "bullets": [
      "echo statement (multiple parameters, faster, no return value)",
      "print statement (single parameter, returns 1)",
      "print_r() for human-readable array and object formatting",
      "var_dump() for deep type debugging (data types, lengths & values)",
      "Embedding dynamic PHP variables inside HTML tags"
    ]
  },
  {
    "num": "03",
    "tag": "PHP",
    "title": "3. Variables, Variable Scope & Constants",
    "bullets": [
      "Variable declaration syntax ($var), loosely typed rules",
      "Variable Scopes: local scope, global scope & global keyword",
      "Superglobal $GLOBALS array access across scopes",
      "static variables (retaining state between function calls)",
      "Constants: define() vs const & Magic Constants (__DIR__, __FILE__)"
    ]
  },
  {
    "num": "04",
    "tag": "PHP",
    "title": "4. PHP Data Types & Explicit Type Casting",
    "bullets": [
      "Scalar Types: String, Integer, Float, Boolean",
      "Compound Types: Array, Object",
      "Special Types: NULL, Resource (Database & File pointers)",
      "Type inspection: gettype(), is_int(), is_string(), is_array()",
      "Explicit Type Casting: (int), (float), (string), (bool), (array)"
    ]
  },
  {
    "num": "05",
    "tag": "PHP",
    "title": "5. Operators, Expressions & Comparison (== vs ===)",
    "bullets": [
      "Arithmetic Operators (+, -, *, /, %, ** exponentiation)",
      "Assignment & Combined Operators (=, +=, -=, *=, /=, .=)",
      "Comparison: Loose (==, !=) vs Strict type-safe (===, !==)",
      "Spaceship Operator (&lt;=&gt;) for 3-way sorting comparisons",
      "Logical Operators (&amp;&amp;, ||, !, and, or, xor)",
      "Ternary Operator ( ? : ) & Null Coalescing Operator ( ?? )"
    ]
  },
  {
    "num": "06",
    "tag": "PHP",
    "title": "6. Conditional Statements (if, if-else, if-elseif-else)",
    "bullets": [
      "Decision making flow & Boolean expressions",
      "if statement & if-else statement",
      "if-elseif-else multi-condition branching ladder",
      "Nested conditional statements & best practices",
      "Truthy and Falsy evaluations in PHP"
    ]
  },
  {
    "num": "07",
    "tag": "PHP",
    "title": "7. Switch Statement vs Modern PHP 8 match Expression",
    "bullets": [
      "switch statement syntax, case labels & default clause",
      "The break statement & intentional fall-through behavior",
      "Modern PHP 8 match expression: strict comparison & direct return",
      "Comparing switch vs match for cleaner backend code"
    ]
  },
  {
    "num": "08",
    "tag": "PHP",
    "title": "8. Loops in PHP: while, do-while, for & foreach",
    "bullets": [
      "while loop (entry-controlled iteration)",
      "do-while loop (guaranteed at least one execution)",
      "for loop (counter initialization, test condition, increment)",
      "foreach loop (array iteration with $key =&gt; $value)",
      "Loop control: break (single/multi-level) & continue",
      "The goto statement: syntax, jump labels & proper usage (STC Day-5)"
    ]
  },
  {
    "num": "09",
    "tag": "PHP",
    "title": "9. Functions, Arguments & Type Hinting",
    "bullets": [
      "Function declaration, naming & modular reusability",
      "Formal parameters vs actual arguments, Default values",
      "Passing arguments by value vs by reference (&amp;$var) (STC Functions Day-2)",
      "return statement, Return types & strict_types declaration",
      "Variable functions, Anonymous closures & Arrow functions (fn() =&gt;)"
    ]
  },
  {
    "num": "10",
    "tag": "PHP",
    "title": "10. Arrays in Depth: Indexed, Associative & Multidimensional",
    "bullets": [
      "What is an Array: Single variable holding collection of elements",
      "Indexed Arrays: numeric zero-based indices & element assignment",
      "Associative Arrays: custom key =&gt; value pairs",
      "Multidimensional Arrays: nested arrays, matrices & table grids",
      "Iterating multidimensional structures using nested foreach"
    ]
  },
  {
    "num": "11",
    "tag": "PHP",
    "title": "11. Essential Built-in Array Functions",
    "bullets": [
      "range() and list() array destructuring (STC Arrays Day-2)",
      "count(), in_array(), array_key_exists(), array_keys(), array_values()",
      "array_slice() and array_splice() for subsets and in-place replacement",
      "array_push(), array_pop(), array_shift(), array_unshift()",
      "Sorting: sort(), rsort(), asort(), ksort(), arsort(), krsort()",
      "array_walk(), array_map(), array_filter() functional transformations"
    ]
  },
  {
    "num": "12",
    "tag": "PHP",
    "title": "12. Core String Manipulation Functions",
    "bullets": [
      "4 String syntaxes: Single-quoted, Double-quoted, Heredoc, Nowdoc",
      "strlen(), str_word_count() length inspections",
      "strpos(), stripos(), strrpos() search with character offsets",
      "substr(), strstr(), str_replace(), str_ireplace() extraction & replacement",
      "trim(), ltrim(), rtrim(), stripslashes(), htmlspecialchars() cleaning",
      "explode(), implode(), strcmp(), strcasecmp() splitting & comparison",
      "STC special binary encoding: convert_uuencode() & convert_uudecode()"
    ]
  },
  {
    "num": "13",
    "tag": "PHP",
    "title": "13. Math Operations & Date/Time Management",
    "bullets": [
      "What is a UNIX Timestamp (seconds since Jan 1 1970 00:00:00 GMT)",
      "time(), microtime(), mktime(hour, min, sec, month, day, year)",
      "date() format specifiers (Y, m, d, H, i, s, l, F, A)",
      "strtotime() natural language parsing (\"+1 week\", \"next Monday\")",
      "checkdate(), getdate(), idate() calendar validation",
      "date_default_timezone_set(\"Asia/Karachi\") timezone management"
    ]
  },
  {
    "num": "14",
    "tag": "PHP",
    "title": "14. Superglobal Variables ($_SERVER, $_GET, $_POST, etc.)",
    "bullets": [
      "HTTP request lifecycle: Client browser to server execution",
      "GET method vs POST method (URLs, visibility, length limits & security)",
      "$_GET, $_POST, $_REQUEST, and $_SERVER superglobals",
      "Self-processing forms: action=\"&lt;?php echo $_SERVER['PHP_SELF']; ?&gt;\"",
      "Sticky forms: Retaining user input values upon failed validation"
    ]
  },
  {
    "num": "15",
    "tag": "PHP",
    "title": "15. Secure Form Handling, Sanitization & Validation",
    "bullets": [
      "Defensive programming & Input validation strategies",
      "Presence checks: isset() vs empty() vs strlen()",
      "XSS Prevention: htmlspecialchars() & htmlentities()",
      "filter_var() sanitization & validation (EMAIL, URL, INT)",
      "Handling Checkboxes (arrays name[]), Radio buttons & Select dropdowns",
      "CSRF (Cross-Site Request Forgery) protection concepts"
    ]
  },
  {
    "num": "16",
    "tag": "PHP",
    "title": "16. Sessions & Authentication (Login State Management)",
    "bullets": [
      "What is a Session: Server-side state tracking across stateless HTTP",
      "PHPSESSID cookie & server session file storage (sess_*)",
      "session_start() requirements: Must precede any output or whitespace",
      "Storing, reading & modifying session variables ($_SESSION['user'])",
      "Session timeout: session.gc_maxlifetime (default 1440s / 24 mins)",
      "unset($_SESSION['key']), session_unset(), session_destroy()",
      "Building Login/Logout authentication guards & protected dashboards"
    ]
  },
  {
    "num": "17",
    "tag": "PHP",
    "title": "17. Cookies Management (setcookie, Expiration, Reading)",
    "bullets": [
      "What is a Cookie: Client-side files stored by browser (4KB limit, per-domain)",
      "setcookie() 6 parameters: name, value, expire, path, domain, secure, httponly",
      "setrawcookie() without urlencoding & rawurlencode() handling (STC Cookie Day-1)",
      "Session cookies vs Persistent cookies (expiration timestamp)",
      "Deleting cookies: Setting expiration to past timestamp (time() - 3600 or 1)",
      "Setting cookies via HTTP header('Set-Cookie: ...') & JavaScript document.cookie",
      "STC Official Lab Assignment: AJAX-Based Live Email Box System"
    ]
  },
  {
    "num": "18",
    "tag": "PHP",
    "title": "18. File Uploading & Verification ($_FILES)",
    "bullets": [
      "HTML form requirements: method=\"POST\" enctype=\"multipart/form-data\"",
      "Structure of $_FILES array: name, type, tmp_name, error, size",
      "Upload error codes (UPLOAD_ERR_OK, UPLOAD_ERR_INI_SIZE, etc.)",
      "Security validations: file size limit, allowed MIME types & extension check",
      "Generating unique filenames (uniqid()) to prevent overwriting",
      "move_uploaded_file() function & target directory permissions"
    ]
  },
  {
    "num": "19",
    "tag": "PHP",
    "title": "19. File System Handling: Read, Write, Append",
    "bullets": [
      "File pointer operations with fopen(): Modes ('r', 'w', 'a', 'r+', 'w+', 'a+')",
      "Reading files: fread(), fgets() line-by-line, fgetc(), feof(), fclose()",
      "Writing & appending: fwrite(), fputs(), fclose()",
      "High-level helpers: file_get_contents(), file_put_contents(), readfile()",
      "File inspection: file_exists(), is_file(), is_dir(), filesize(), filemtime()",
      "Directory management: opendir(), readdir(), closedir(), mkdir(), rmdir(), scandir()"
    ]
  },
  {
    "num": "20",
    "tag": "PHP",
    "title": "20. Error Handling & Exceptions (try, catch, finally)",
    "bullets": [
      "The 4 Runtime Error Levels: Notices, Warnings, Fatal Errors, Parse Errors (STC)",
      "php.ini configuration: display_errors, error_reporting, log_errors, error_log",
      "Runtime configuration: error_reporting(E_ALL), ini_set('display_errors', 1)",
      "Custom error handlers with set_error_handler() & trigger_error()",
      "Object-Oriented Exception handling: try, catch, finally blocks",
      "throw new Exception() & building Custom Exception classes"
    ]
  },
  {
    "num": "21",
    "tag": "PHP",
    "title": "21. OOP Fundamentals: Classes, Objects, Constructor & Destructor",
    "bullets": [
      "Procedural programming vs Object-Oriented Programming (OOP)",
      "Defining Classes and instantiating Objects using new keyword",
      "Class Properties (variables) and Methods (functions)",
      "The $this pseudo-variable (referencing current object instance)",
      "Magic Constructor __construct() for automated initialization",
      "Magic Destructor __destruct() for automated cleanup",
      "Encapsulation & Access Modifiers: public, private, protected",
      "Getters and Setters methods for controlled property access"
    ]
  },
  {
    "num": "22",
    "tag": "PHP",
    "title": "22. Advanced OOP: Access Modifiers, Inheritance & Method Overriding",
    "bullets": [
      "Class Inheritance using extends keyword (Child extends Parent)",
      "Method Overriding (specializing parent behavior in child classes)",
      "Calling parent methods using parent:: construct",
      "Static properties and methods: static keyword & self:: operator",
      "Abstract Classes and Abstract Methods (enforcing blueprint implementation)",
      "Interfaces: interface & implements keywords for multi-contract polymorphism"
    ]
  },
  {
    "num": "23",
    "tag": "PHP",
    "title": "23. MySQL Database with PDO (Prepared Statements & CRUD)",
    "bullets": [
      "Connecting PHP to MySQL: mysqli extension vs PHP Data Objects (PDO)",
      "RDBMS, Primary/Foreign Keys, Joins (INNER, LEFT, RIGHT) & Normalization",
      "Executing queries, checking connections & error reporting",
      "Complete CRUD implementation (Create, Read, Update, Delete)",
      "SQL Injection vulnerability demonstration & prevention",
      "Prepared Statements: Parameterized queries, placeholders (?), bindParam(), execute()"
    ]
  },
  {
    "num": "24",
    "tag": "PHP",
    "title": "24. JSON Handling & Building RESTful APIs",
    "bullets": [
      "header('Content-Type: application/json')",
      "json_encode() array serialization & json_decode() parsing",
      "http_response_code() (200 OK, 400 Bad Request, 404 Not Found, 500 Error)",
      "file_get_contents('php://input') for reading raw JSON payloads",
      "Building RESTful API endpoints for mobile & frontend apps"
    ]
  },
  {
    "num": "25",
    "tag": "PHP",
    "title": "25. AJAX Asynchronous Communication with PHP Backend",
    "bullets": [
      "What is AJAX (Asynchronous JavaScript and XML) & Background communication",
      "Purpose of AJAX: Eliminating page reloads & conserving bandwidth",
      "Creating XMLHttpRequest & modern JavaScript fetch() API",
      "Sending GET/POST requests to PHP backend endpoints",
      "Processing JSON responses & dynamic DOM updating",
      "Real-world lab: Live search bar & instant username availability check"
    ]
  },
  {
    "num": "26",
    "tag": "PHP",
    "title": "26. PDF Reporting in PHP (FPDF Library)",
    "bullets": [
      "Why PDF Reporting: Immutable, saveable, downloadable, printable records",
      "Introduction to the FPDF Library (Open-source pure PHP class)",
      "Initializing FPDF: AddPage(), SetFont(), Cell(), MultiCell(), Ln()",
      "Positioning, margins, borders, alignments & colors",
      "Inserting graphics and logos: Image() function with coordinates & dimensions",
      "Custom Header() and Footer() methods with dynamic page numbering",
      "Generating dynamic printable PDF vouchers/marksheets from MySQL database"
    ]
  },
  {
    "num": "27",
    "tag": "PHP",
    "title": "27. Sending Email & PHP Built-in Modules (GD Library & CAPTCHA)",
    "bullets": [
      "The PHP mail() function syntax & parameters (to, subject, message, headers)",
      "Configuring SMTP and sendmail in php.ini for local XAMPP / live servers",
      "Formatting plain text emails vs Rich HTML emails with MIME headers",
      "Adding custom From, Reply-To, Cc, and Bcc headers",
      "PHP Extensions & Modules: The GD Library for dynamic image generation",
      "Creating dynamic CAPTCHA images with PHP GD to secure forms"
    ]
  },
  {
    "num": "28",
    "tag": "PHP",
    "title": "28. Remote Web Hosting, cPanel & Production Deployment",
    "bullets": [
      "Web Hosting fundamentals: Shared, VPS, Dedicated & Cloud Hosting",
      "Domain names, Domain Registration, DNS records & Nameservers",
      "cPanel (Control Panel) navigation, File Manager & Directory structure",
      "File Transfer Protocol (FTP): Connecting via FileZilla & transferring PHP files",
      "Remote Database Setup: Creating MySQL database, user & privileges in cPanel",
      "Exporting local database via phpMyAdmin and importing into remote host",
      "Configuring live production database connection strings & securing credentials"
    ]
  },
  {
    "num": "29",
    "tag": "PHP",
    "title": "29. Online Blogging Application (SRS Specification & System Architecture)",
    "bullets": [
      "STC Official Capstone Final Project SRS Document Breakdown",
      "System Architecture: Responsive UI (Bootstrap), PHP 8 OOP, MySQL RDBMS",
      "3-Tier User Roles: Public Visitor, Author Dashboard, Master Admin Portal",
      "Normalized 4-Table Database Design (users, categories, posts, comments)",
      "Featured image uploads, AJAX comment moderation & real-time search",
      "Exporting monthly performance analytics as PDF reports (FPDF)"
    ]
  }
];

export const SYLLABUS_SECTIONS: SyllabusSectionData[] = [
  { id: "html", ...SECTION_STYLE.html, banner: HTML_BANNER, cards: HTML_CARDS },
  { id: "css", ...SECTION_STYLE.css, banner: CSS_BANNER, cards: CSS_CARDS },
  { id: "js", ...SECTION_STYLE.js, banner: JS_BANNER, cards: JS_CARDS },
  { id: "php", ...SECTION_STYLE.php, banner: PHP_BANNER, cards: PHP_CARDS },
];

export const PROJECT_GROUPS: ProjectGroupData[] = [
  {
    "headline": "HTML & CSS Projects",
    "cards": [
      {
        "badge": "Project 1",
        "icon": "👤",
        "name": "Personal Profile Page",
        "desc": "Build a page showcasing your introduction, hobbies, skills, and contact form.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 2",
        "icon": "🍔",
        "name": "Restaurant Menu",
        "desc": "Create a styled food menu card dashboard layout with images, descriptions, and pricing.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 3",
        "icon": "📊",
        "name": "Product Table",
        "desc": "Organize data with rowspans, colspans, custom borders, and alternate zebra-striping.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 4",
        "icon": "🔑",
        "name": "Login Form",
        "desc": "Create a secure-looking, styled login box interface with validated email/password inputs.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 5",
        "icon": "📝",
        "name": "Registration Form",
        "desc": "Build a detailed form containing checkboxes, radio buttons, dropdown selectors, and textareas.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 6",
        "icon": "📁",
        "name": "Portfolio Website",
        "desc": "Assemble your work, qualifications, projects, and styling skills into a single complete portal.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 7",
        "icon": "🚀",
        "name": "Landing Page",
        "desc": "Design a modern sales or product landing page showcasing features, testimonials, and a CTA.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      },
      {
        "badge": "Project 8",
        "icon": "📱",
        "name": "Responsive Website",
        "desc": "Make a multi-device layout that responds perfectly to mobile, tablet, and desktop viewports.",
        "cardBorder": null,
        "badgeBg": null,
        "badgeColor": null
      }
    ],
    "color": "#e34c26"
  },
  {
    "headline": "JavaScript Projects",
    "cards": [
      {
        "badge": "Project 1",
        "icon": "🧮",
        "name": "Calculator",
        "desc": "Design a fully functional arithmetic calculator with screen outputs and key triggers.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 2",
        "icon": "⏰",
        "name": "Digital Clock",
        "desc": "Build an active clock tracking hours, minutes, and seconds using Date intervals.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 3",
        "icon": "🔢",
        "name": "Counter App",
        "desc": "Create a numeric tracker dashboard supporting increments, decrements, and reset handlers.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 4",
        "icon": "📝",
        "name": "To-Do List",
        "desc": "Build an interactive task planner supporting add, delete, and checkmark toggles.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 5",
        "icon": "✅",
        "name": "Form Validation",
        "desc": "Check email patterns, password constraints, and display immediate visual errors.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 6",
        "icon": "❓",
        "name": "Quiz App",
        "desc": "Build an interactive multiple choice quiz featuring timer limits and scoreboard logs.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 7",
        "icon": "🌦️",
        "name": "Weather App",
        "desc": "Connect with external weather REST APIs using fetch to render city temperatures.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 8",
        "icon": "🗒️",
        "name": "Notes App",
        "desc": "Design a memo board using LocalStorage to persist note cards across refreshes.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 9",
        "icon": "💵",
        "name": "Expense Tracker",
        "desc": "Track budgets, list logs of transactions, and compute total savings dynamically.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      },
      {
        "badge": "Project 10",
        "icon": "🛒",
        "name": "E-Commerce Cart",
        "desc": "Create a product selector that inserts items into an active checkout order list.",
        "cardBorder": "rgba(247,223,30,0.15)",
        "badgeBg": "rgba(247,223,30,0.1)",
        "badgeColor": "var(--js-color)"
      }
    ],
    "color": "#f7df1e"
  },
  {
    "headline": "PHP Server-Side & Database Projects",
    "cards": [
      {
        "badge": "PHP 1",
        "icon": "✉️",
        "name": "Secure Contact Form Mailer",
        "desc": "POST processing, email sanitization, filter validation, and dynamic feedback messaging.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 2",
        "icon": "🔐",
        "name": "Auth & Session System",
        "desc": "Password hashing (Bcrypt), session management, user roles, and protected route access.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 3",
        "icon": "📁",
        "name": "Student Portal & File Vault",
        "desc": "Multi-file uploads, mime verification, file system reading/writing, and avatar management.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 4",
        "icon": "📝",
        "name": "Blog & Article CMS",
        "desc": "Publishing workflow, dynamic URL slug routing, category filters, and comments system.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 5",
        "icon": "⚡",
        "name": "RESTful JSON API Backend",
        "desc": "REST API endpoints, HTTP status codes, JSON responses, and frontend fetch integration.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 6",
        "icon": "🗄️",
        "name": "MySQL PDO Store Management",
        "desc": "Full relational database CRUD, PDO prepared statements, transactions, and search queries.",
        "cardBorder": "rgba(129,140,248,0.2)",
        "badgeBg": "rgba(129,140,248,0.15)",
        "badgeColor": "var(--php-color)"
      },
      {
        "badge": "PHP 7 • CAPSTONE",
        "icon": "📰",
        "name": "Online Blogging Application (SRS)",
        "desc": "STC official final project SRS: User authentication, roles, post CRUD, categories, AJAX comments & admin dashboard.",
        "cardBorder": "rgba(129,140,248,0.3); background: rgba(99, 102, 241, 0.05);",
        "badgeBg": "rgba(99,102,241,0.2)",
        "badgeColor": "#a5b4fc"
      },
      {
        "badge": "PHP 8 • LAB",
        "icon": "📬",
        "name": "AJAX Live Email Box System",
        "desc": "STC Cookies & AJAX assignment: Persistent cookie auth, dynamic compose, inbox, sent, drafts & trash without page reloads.",
        "cardBorder": "rgba(129,140,248,0.3); background: rgba(99, 102, 241, 0.05);",
        "badgeBg": "rgba(99,102,241,0.2)",
        "badgeColor": "#a5b4fc"
      },
      {
        "badge": "PHP 9 • REPORTING",
        "icon": "📄",
        "name": "Dynamic FPDF Report Engine",
        "desc": "STC PDF Reporting module: Custom headers/footers, logo watermarks, and auto-generated printable invoices/marksheets.",
        "cardBorder": "rgba(129,140,248,0.3); background: rgba(99, 102, 241, 0.05);",
        "badgeBg": "rgba(99,102,241,0.2)",
        "badgeColor": "#a5b4fc"
      }
    ],
    "color": "#818cf8"
  }
];

export const PROGRESSIVE_HEADLINE = "5-Stage Progressive Full-Stack Projects Pathway";
export const PROGRESSIVE_INTRO = "A step-by-step cumulative project pipeline. Each level builds directly upon the skills mastered in previous stages—from Pure HTML structure to complete MySQL Full-Stack Web Applications.";
export const PROGRESSIVE_STAGES: ProgressiveStageData[] = [
  {
    "color": "#e34c26",
    "stage": "STAGE 1",
    "title": "🟢 Pure HTML Projects (Structure & Semantics)",
    "cards": [
      {
        "path": "Practical Assignments/p1_html_resume.html",
        "cardBorder": "rgba(227, 76, 38, 0.3);",
        "badgeBg": "rgba(227, 76, 38, 0.15)",
        "badgeColor": "#e34c26",
        "badge": "Level 1.1",
        "icon": "📄",
        "name": "Personal Resume Page",
        "desc": "Headings, paragraph hierarchy, semantic tags, unordered & ordered lists, contact links."
      },
      {
        "path": "Practical Assignments/p1_html_form.html",
        "cardBorder": "rgba(227, 76, 38, 0.3);",
        "badgeBg": "rgba(227, 76, 38, 0.15)",
        "badgeColor": "#e34c26",
        "badge": "Level 1.2",
        "icon": "📝",
        "name": "Student Admission Form",
        "desc": "HTML input controls, radio buttons, checkboxes, fieldsets, legends, and required validation."
      },
      {
        "path": "Practical Assignments/p1_html_table.html",
        "cardBorder": "rgba(227, 76, 38, 0.3);",
        "badgeBg": "rgba(227, 76, 38, 0.15)",
        "badgeColor": "#e34c26",
        "badge": "Level 1.3",
        "icon": "📊",
        "name": "Timetable & Fee Structure",
        "desc": "Structured tables, colspans, rowspans, headers, footers, captions, and row alignment."
      }
    ]
  },
  {
    "color": "#38bdf8",
    "stage": "STAGE 2",
    "title": "🔵 HTML + CSS Projects (Styling, Layouts & Responsiveness)",
    "cards": [
      {
        "path": "Practical Assignments/p2_css_landing.html",
        "cardBorder": "rgba(56, 189, 248, 0.3);",
        "badgeBg": "rgba(56, 189, 248, 0.15)",
        "badgeColor": "#38bdf8",
        "badge": "Level 2.1",
        "icon": "🚀",
        "name": "Product Showcase Landing",
        "desc": "Flexbox navbar, linear CSS gradients, CTA buttons, typography, and card hover effects."
      },
      {
        "path": "Practical Assignments/p2_css_portfolio.html",
        "cardBorder": "rgba(56, 189, 248, 0.3);",
        "badgeBg": "rgba(56, 189, 248, 0.15)",
        "badgeColor": "#38bdf8",
        "badge": "Level 2.2",
        "icon": "🏢",
        "name": "Multi-Page Portfolio",
        "desc": "CSS Grid layouts, root variables, theme tokens, glassmorphism UI backdrop filters."
      },
      {
        "path": "Practical Assignments/p2_css_responsive.html",
        "cardBorder": "rgba(56, 189, 248, 0.3);",
        "badgeBg": "rgba(56, 189, 248, 0.15)",
        "badgeColor": "#38bdf8",
        "badge": "Level 2.3",
        "icon": "📱",
        "name": "Responsive Web Layout",
        "desc": "Mobile-first media queries, breakpoints (320px/768px/1024px), fluid images & navigation."
      }
    ]
  },
  {
    "color": "#f59e0b",
    "stage": "STAGE 3",
    "title": "🟡 HTML + CSS + JavaScript Projects (Client-Side Logic & DOM)",
    "cards": [
      {
        "path": "Practical Assignments/p3_js_quiz.html",
        "cardBorder": "rgba(245, 158, 11, 0.3);",
        "badgeBg": "rgba(245, 158, 11, 0.15)",
        "badgeColor": "#f59e0b",
        "badge": "Level 3.1",
        "icon": "❓",
        "name": "Interactive Quiz App",
        "desc": "Dynamic DOM updates, JS objects array, event listeners, timer countdowns, grade output."
      },
      {
        "path": "Practical Assignments/p3_js_todo.html",
        "cardBorder": "rgba(245, 158, 11, 0.3);",
        "badgeBg": "rgba(245, 158, 11, 0.15)",
        "badgeColor": "#f59e0b",
        "badge": "Level 3.2",
        "icon": "📋",
        "name": "Task & Habit Planner",
        "desc": "LocalStorage persistence, array methods, task filtering (All/Active/Done), state sync."
      },
      {
        "path": "Practical Assignments/p3_js_weather_api.html",
        "cardBorder": "rgba(245, 158, 11, 0.3);",
        "badgeBg": "rgba(245, 158, 11, 0.15)",
        "badgeColor": "#f59e0b",
        "badge": "Level 3.3",
        "icon": "🌦️",
        "name": "Weather REST API App",
        "desc": "Async/await, fetch(), REST API endpoints parsing, error handling, dynamic UI rendering."
      }
    ]
  },
  {
    "color": "#f97316",
    "stage": "STAGE 4",
    "title": "🟠 HTML + CSS + JS + PHP Projects (Server-Side Logic)",
    "cards": [
      {
        "path": "Practical Assignments/p4_php_portal.html",
        "cardBorder": "rgba(249, 115, 22, 0.3);",
        "badgeBg": "rgba(249, 115, 22, 0.15)",
        "badgeColor": "#f97316",
        "badge": "Level 4.1",
        "icon": "📤",
        "name": "Student Portal & File Upload",
        "desc": "PHP GET/POST processing, $_FILES file uploading, sanitization, server-side validation."
      },
      {
        "path": "Practical Assignments/p4_php_auth.html",
        "cardBorder": "rgba(249, 115, 22, 0.3);",
        "badgeBg": "rgba(249, 115, 22, 0.15)",
        "badgeColor": "#f97316",
        "badge": "Level 4.2",
        "icon": "🔐",
        "name": "Auth & Session System",
        "desc": "PHP sessions ($_SESSION), password_hash, protected user routes, login & logout flow."
      }
    ]
  },
  {
    "color": "#10b981",
    "stage": "STAGE 5",
    "title": "🔴 HTML + CSS + JS + PHP + MySQL Projects (Full-Stack Applications)",
    "cards": [
      {
        "path": "Practical Assignments/p5_fullstack_sms.html",
        "cardBorder": "rgba(16, 185, 129, 0.3);",
        "badgeBg": "rgba(16, 185, 129, 0.15)",
        "badgeColor": "#10b981",
        "badge": "Level 5.1",
        "icon": "🎓",
        "name": "Student Management System",
        "desc": "MySQL relational DB, PHP PDO prepared statements, full CRUD operations, AJAX UI updates."
      },
      {
        "path": "Practical Assignments/p5_fullstack_ecommerce.html",
        "cardBorder": "rgba(16, 185, 129, 0.3);",
        "badgeBg": "rgba(16, 185, 129, 0.15)",
        "badgeColor": "#10b981",
        "badge": "Level 5.2",
        "icon": "🛒",
        "name": "Full E-Commerce Store & Admin",
        "desc": "Dynamic shop catalog, shopping cart, checkout billing, order management & admin panel."
      }
    ]
  }
];

export const FLOW_TITLE = "Complete Frontend Roadmap Pipeline";
export const FLOW_STEPS: FlowStepData[] = [
  {
    "n": "1",
    "name": "HTML",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "2",
    "name": "CSS Basics",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "3",
    "name": "Box Model",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "4",
    "name": "Display",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "5",
    "name": "Flexbox",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "6",
    "name": "Positioning",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "7",
    "name": "Animation",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "8",
    "name": "Responsive Design",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "9",
    "name": "CSS Grid",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "10",
    "name": "Advanced CSS",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "11",
    "name": "JavaScript Basics",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "12",
    "name": "DOM",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "13",
    "name": "Advanced JavaScript",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "14",
    "name": "Web APIs",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "15",
    "name": "jQuery",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "16",
    "name": "Frontend Projects",
    "cardBorder": null,
    "numBg": null,
    "numColor": null
  },
  {
    "n": "17",
    "name": "PHP Basics & Superglobals",
    "cardBorder": "#818cf8",
    "numBg": "rgba(129,140,248,0.15)",
    "numColor": "#818cf8"
  },
  {
    "n": "18",
    "name": "PHP OOP & Authentication",
    "cardBorder": "#818cf8",
    "numBg": "rgba(129,140,248,0.15)",
    "numColor": "#818cf8"
  },
  {
    "n": "19",
    "name": "MySQL Database & PDO CRUD",
    "cardBorder": "#818cf8",
    "numBg": "rgba(129,140,248,0.15)",
    "numColor": "#818cf8"
  },
  {
    "n": "20",
    "name": "Full-Stack Web (React / Next.js / Laravel)",
    "cardBorder": "#a855f7",
    "numBg": "rgba(168,85,247,0.15)",
    "numColor": "#a855f7"
  }
];
export const TIMELINE_NODES: TimelineNodeData[] = [
  {
    "title": "Phase 1: Basic Page Structuring",
    "count": "HTML (Step 1)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 2: Styling & Core Layouts",
    "count": "CSS Basics, Box Model, Display, Flexbox, Positioning, Animation (Steps 2-7)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 3: Advanced Responsive Systems",
    "count": "Responsive Design, CSS Grid, Advanced CSS (Steps 8-10)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 4: Logical Interactivity & DOM",
    "count": "JavaScript Basics, DOM (Steps 11-12)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 5: Modern Engine Logic & Web Integrations",
    "count": "Advanced JS, Web APIs, jQuery (Steps 13-15)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 6: Frontend Experience",
    "count": "Practice Projects (Step 16)",
    "nodeColor": null,
    "border": null,
    "countColor": null
  },
  {
    "title": "Phase 7: Server-Side Backend & Database",
    "count": "PHP, Sessions, OOP, MySQL PDO (Steps 17-19)",
    "nodeColor": "#818cf8",
    "border": "rgba(129,140,248,0.25)",
    "countColor": "#818cf8"
  },
  {
    "title": "Phase 8: Full-Stack Industry Frameworks",
    "count": "React, Next.js & Laravel (Step 20)",
    "nodeColor": "#a855f7",
    "border": "rgba(168,85,247,0.2)",
    "countColor": "#a855f7"
  }
];
