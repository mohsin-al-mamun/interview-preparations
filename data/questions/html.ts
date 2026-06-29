import type { Question } from "./types";

export const htmlQuestions: Question[] = [

  // ── Semantic HTML ─────────────────────────────────────────────────────────

  {
    id: "H001",
    file: "html",
    tier: "surface",
    topic: "Semantic HTML",
    question: "What is semantic HTML and why does it matter?",
    answer: "Semantic HTML uses elements that convey meaning about their content — `<article>`, `<nav>`, `<header>`, `<main>`, `<footer>`, `<section>`, `<aside>` — rather than generic `<div>`/`<span>` containers. It matters for accessibility (screen readers understand the structure), SEO (search engines weight semantic landmarks), and maintainability (code is self-documenting).",
    quickAnswer: "Elements that describe their content's role. Better for accessibility, SEO, and readability than generic divs.",
    example: `<!-- Non-semantic -->
<div class="nav">...</div>
<div class="main">
  <div class="post">
    <div class="post-title">Hello</div>
  </div>
</div>

<!-- Semantic -->
<nav>...</nav>
<main>
  <article>
    <h1>Hello</h1>
  </article>
</main>`,
    output: `<!-- Screen reader announces: "navigation landmark", "main landmark", "article" -->
<!-- Search engines: nav = navigation, article = primary content -->
<!-- div: no special meaning, treated as anonymous container -->`,
    explanation: "The browser's accessibility tree is built from the DOM. Semantic elements map directly to ARIA roles (`<nav>` = role='navigation', `<main>` = role='main'). Screen readers use these landmarks to let users jump between page sections. Search engines use semantic structure to determine content hierarchy and relevance.",
    pitfall: "Overusing `<section>` for everything. `<section>` implies a thematic grouping with a heading — if you wouldn't put an `<h2>` in it, use `<div>`. `<article>` should be independently distributable (blog post, tweet, product card).",
    interviewerExpectation: {
      junior: "Name semantic elements and know they differ from divs.",
      mid: "Explain accessibility and SEO benefits, know when to use article vs section vs div.",
      senior: "Discuss ARIA roles, landmark regions, heading hierarchy, and how semantic HTML reduces the need for ARIA overrides.",
    },
    realWorldUse: "Every production page. Required for WCAG compliance. Next.js server-rendered pages where semantic structure aids Lighthouse scores.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["semantic", "accessibility", "SEO", "HTML5"],
    followUp: ["What's the difference between `<article>` and `<section>`?", "How does semantic HTML help screen readers?"],
    related: ["H002", "H003", "H011"],
  },

  {
    id: "H002",
    file: "html",
    tier: "surface",
    topic: "Semantic HTML",
    question: "What is the difference between `<article>`, `<section>`, and `<div>`?",
    answer: "`<article>` is for independently distributable content that makes sense on its own (blog post, product card, tweet). `<section>` is for thematic grouping within a document — it implies a heading and belongs to the document's outline. `<div>` has no semantic meaning — use it for layout containers when no semantic element fits. Rule of thumb: `<article>` ⊃ `<section>` ⊃ `<div>` in terms of implied meaning.",
    quickAnswer: "`<article>` = self-contained. `<section>` = thematic group with heading. `<div>` = no semantic meaning, layout only.",
    example: `<main>
  <section>
    <h2>Latest Posts</h2>

    <article>
      <h3>Understanding Closures</h3>
      <p>A closure is...</p>
      <footer>By Alice · Jan 2025</footer>
    </article>

    <article>
      <h3>CSS Grid Guide</h3>
      <p>Grid is...</p>
    </article>
  </section>

  <aside>
    <div class="ad-container"> <!-- no semantic role, just layout -->
      <img src="ad.png" alt="Ad" />
    </div>
  </aside>
</main>`,
    output: `<!-- <section> announces: "Latest Posts, section" -->
<!-- <article> announces: "Understanding Closures, article" -->
<!-- <div class="ad-container"> → no announcement, invisible to outline -->`,
    explanation: "`<article>` inside `<section>` is valid and common — a section groups articles. `<section>` inside `<article>` is also valid — an article can have sections. The document outline algorithm uses `<section>` boundaries to reset heading hierarchy. `<div>` and `<span>` exist specifically for when you need a hook for styling/JS without polluting the semantic structure.",
    pitfall: "Nesting `<section>` inside `<section>` without headings creates outline gaps. Every `<section>` should have a heading (`<h2>`–`<h6>`) that labels it. Without a heading, use `<div>`.",
    interviewerExpectation: {
      junior: "Know the three elements differ in semantic meaning.",
      mid: "Correctly nest article/section, know when div is appropriate.",
      senior: "Discuss document outline algorithm, heading hierarchy, and how these map to accessibility tree.",
    },
    realWorldUse: "Blog feeds, product listings, dashboards. Any component-based UI where content is independently meaningful.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["semantic", "article", "section", "div"],
    followUp: ["Can you put an `<article>` inside a `<section>`?", "What is the document outline?"],
    related: ["H001", "H003"],
  },

  {
    id: "H003",
    file: "html",
    tier: "surface",
    topic: "Semantic HTML",
    question: "What is the difference between `<b>`/`<i>` and `<strong>`/`<em>`?",
    answer: "`<strong>` marks content of strong importance (screen readers add emphasis in voice). `<em>` marks stressed emphasis that changes meaning. `<b>` is stylistic bold without importance (keywords, product names). `<i>` is stylistic italic without stress (technical terms, foreign phrases, thoughts). Both pairs render the same visually by default but differ in semantics and accessibility output.",
    quickAnswer: "`<strong>/<em>` = semantic importance/stress. `<b>/<i>` = visual style only, no semantic meaning.",
    example: `<!-- Strong importance: screen reader stresses this -->
<p>Warning: <strong>do not delete this file</strong>.</p>

<!-- Stylistic bold: keyword, no extra importance -->
<p>The CSS property <b>display</b> controls layout.</p>

<!-- Stress emphasis: changes sentence meaning -->
<p>I <em>never</em> said she stole it.</p>

<!-- Stylistic italic: technical term, no stress -->
<p>The Latin phrase <i>carpe diem</i> means seize the day.</p>`,
    output: `<!-- Screen reader: "Warning: [strong emphasis] do not delete this file" -->
<!-- <b>display</b> → "display" read normally, no change in prosody -->
<!-- <em>never</em> → prosodic stress on "never" -->`,
    explanation: "Screen readers like NVDA and VoiceOver alter speaking rate or pitch for `<strong>` and `<em>`. `<b>` and `<i>` have no prosodic effect — they're presentational. CSS can make any element bold or italic, but only `<strong>`/`<em>` carry the semantic weight that helps accessibility tools and search engines.",
    pitfall: "Using `<strong>` everywhere for visual boldness (SEO abuse) dilutes its meaning. If you just need bold text, use CSS `font-weight: bold` on a `<span>` rather than polluting the semantic structure.",
    interviewerExpectation: {
      junior: "Know both pairs exist and that strong/em have semantic weight.",
      mid: "Correctly choose between them, explain screen reader behavior.",
      senior: "Discuss WCAG 1.3.1 (Info and Relationships), how semantic markup conveys information not just visually.",
    },
    realWorldUse: "Warning messages, documentation, product listings with emphasized terms. Any text where distinction between visual and semantic emphasis matters.",
    estimatedTime: "1–2 min",
    interviewFrequency: "Medium",
    tags: ["strong", "em", "semantic", "accessibility"],
    followUp: ["Can you replace `<strong>` with CSS?", "How do screen readers handle `<strong>`?"],
    related: ["H001", "H011"],
  },

  // ── Document Structure ────────────────────────────────────────────────────

  {
    id: "H004",
    file: "html",
    tier: "surface",
    topic: "Document Structure",
    question: "What is the difference between `id` and `class` attributes?",
    answer: "`id` must be unique per page — only one element can have a given id. Used for fragment links (`#section`), JavaScript targeting (`getElementById`), and high-specificity CSS. `class` can be shared across multiple elements and an element can have multiple classes. Use `id` for unique landmarks/anchors, `class` for reusable styles and component patterns.",
    quickAnswer: "`id` = unique per page, high specificity. `class` = reusable, multiple elements, multiple per element.",
    example: `<!-- id: unique anchor + JS hook -->
<section id="contact">
  <h2>Contact</h2>
</section>
<a href="#contact">Jump to Contact</a>

<!-- class: reusable style + multiple per element -->
<button class="btn btn-primary">Save</button>
<button class="btn btn-danger">Delete</button>

// JS
document.getElementById('contact');       // unique
document.querySelectorAll('.btn');        // multiple`,
    output: `// getElementById returns one element or null
// querySelectorAll('.btn') returns NodeList of all matching elements
// #contact in CSS: specificity = 0-1-0-0 (beats class selectors)`,
    explanation: "`id` specificity (0-1-0-0) beats class (0-0-1-0), making `id` CSS selectors hard to override. This is why most CSS methodologies (BEM, utility-first) avoid `id` in stylesheets — keeping specificity flat makes overrides predictable. Fragment navigation (`href='#id'`) requires `id`, not `class`.",
    pitfall: "Duplicate `id` values are invalid HTML and break fragment navigation, `getElementById`, and ARIA `labelledby`/`describedby` references. Browsers don't error, but behavior is undefined — typically only the first element matches.",
    interviewerExpectation: {
      junior: "Know id is unique, class is reusable.",
      mid: "Explain specificity implications, when to use each.",
      senior: "Discuss CSS specificity cascade, ARIA relationships that depend on unique ids, accessibility tree impact.",
    },
    realWorldUse: "Fragment links in documentation. ARIA `aria-labelledby` and `aria-describedby` target ids. CSS modules/utility classes replace most id-based styling.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["id", "class", "specificity", "DOM"],
    followUp: ["What is CSS specificity?", "What happens if you have duplicate ids?"],
    related: ["H005"],
  },

  {
    id: "H005",
    file: "html",
    tier: "surface",
    topic: "Document Structure",
    question: "What are `data-*` attributes?",
    answer: "Custom HTML attributes prefixed with `data-` for storing private data on DOM elements. Accessible via JavaScript through `element.dataset` (camelCase) or `getAttribute('data-*')`. They don't affect rendering or browser behavior. Useful for passing configuration to JavaScript without cluttering `class`/`id` or using hidden inputs.",
    quickAnswer: "`data-*` = custom key/value storage on DOM elements. Accessed via `element.dataset.myKey`. No browser behavior, purely for JS/CSS.",
    example: `<button
  data-user-id="42"
  data-action="delete"
  data-confirm="true"
  class="btn-danger"
>
  Delete User
</button>

// JavaScript
const btn = document.querySelector('.btn-danger');
console.log(btn.dataset.userId);   // "42"  (camelCase, always string)
console.log(btn.dataset.action);   // "delete"
console.log(btn.dataset.confirm);  // "true"

// CSS attribute selector
[data-action="delete"] { color: red; }`,
    output: `// btn.dataset.userId  → "42"  (string, not number)
// btn.dataset.action  → "delete"
// getAttribute('data-user-id') → "42"  (same result, kebab-case)`,
    explanation: "`dataset` converts kebab-case attribute names to camelCase property names: `data-user-id` → `dataset.userId`. Values are always strings — parse numbers/booleans explicitly. CSS can read `data-*` values via attribute selectors, enabling state-driven styling without class toggling. They don't appear in `element.attributes` iteration as special — they're just attributes.",
    pitfall: "Don't use `data-*` for sensitive data — it's visible in DevTools and the DOM. Don't use it as a replacement for server-state or React state — it's a DOM-layer escape hatch, not a state management tool.",
    interviewerExpectation: {
      junior: "Know how to read/write `data-*` via `dataset`.",
      mid: "Know kebab↔camelCase conversion, use in event delegation pattern.",
      senior: "Discuss when `data-*` is appropriate vs React state, progressive enhancement patterns.",
    },
    realWorldUse: "Event delegation (reading action type from clicked element). Passing server-rendered config to client JS. CSS state hooks without class toggling.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["data-attributes", "dataset", "DOM", "custom-attributes"],
    followUp: ["What is the difference between `data-*` and custom properties in CSS?", "How do you set a `data-*` attribute in JavaScript?"],
    related: ["H004"],
  },

  {
    id: "H006",
    file: "html",
    tier: "surface",
    topic: "Document Structure",
    question: "What are void elements in HTML?",
    answer: "Void elements are HTML elements that cannot have children and must not have a closing tag. They have no content model — they're self-closing by definition. Examples: `<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`, `<area>`, `<base>`, `<col>`, `<embed>`, `<param>`, `<source>`, `<track>`, `<wbr>`.",
    quickAnswer: "Elements with no children and no closing tag: `<img>`, `<input>`, `<br>`, `<hr>`, `<meta>`, `<link>`.",
    example: `<!-- Correct — no closing tag -->
<img src="photo.jpg" alt="A photo" />
<input type="text" name="username" />
<br />
<hr />
<meta charset="UTF-8" />

<!-- Invalid — void element with closing tag -->
<img src="photo.jpg"></img>  <!-- Error -->
<br></br>                    <!-- Error -->

<!-- JSX requires self-closing slash (XML syntax) -->
<img src={src} alt={alt} />  // JSX — the / is required`,
    output: `<!-- In HTML5: <br> and <br /> are both valid -->
<!-- In XHTML/JSX: <br /> required (XML strict) -->
<!-- Browser: ignores </img>, treats it as text node bug -->`,
    explanation: "HTML5 parsers treat void elements as implicitly self-closing regardless of whether you write `<br>` or `<br />`. JSX (React) uses XML rules so the self-closing slash is required. The distinction matters when mixing HTML and JSX — HTML5 is lenient, JSX is strict.",
    pitfall: "Writing `<input></input>` is invalid HTML and will confuse parsers. Some linters flag it. In JSX, omitting the self-closing slash on a void element is a syntax error.",
    interviewerExpectation: {
      junior: "Name common void elements, know they have no closing tag.",
      mid: "Distinguish HTML5 vs JSX syntax rules.",
      senior: "Discuss HTML5 parsing algorithm, how browsers handle malformed markup.",
    },
    realWorldUse: "Every HTML page. Most common mistakes come from JSX newcomers writing `<input></input>`.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["void-elements", "self-closing", "HTML5", "JSX"],
    followUp: ["Why does React require self-closing tags?", "What happens if you add a closing tag to a void element?"],
    related: ["H007"],
  },

  // ── Script & Resource Loading ─────────────────────────────────────────────

  {
    id: "H007",
    file: "html",
    tier: "midground",
    topic: "Script & Resource Loading",
    question: "What is the difference between `defer` and `async` on `<script>`?",
    answer: "Both download the script in parallel (non-blocking). `defer`: executes after HTML parsing is complete, in document order. `async`: executes as soon as downloaded, interrupting parsing, in no guaranteed order. Use `defer` for scripts that depend on the DOM or on each other. Use `async` for independent third-party scripts (analytics, ads). Neither applies to inline scripts.",
    quickAnswer: "`defer` = parse, download parallel, execute after parse in order. `async` = download parallel, execute immediately when ready, unordered.",
    example: `<!-- Normal: blocks parsing while downloaded + executed -->
<script src="app.js"></script>

<!-- Defer: downloads parallel, executes after </html> in order -->
<script defer src="main.js"></script>
<script defer src="plugin.js"></script>
<!-- main.js always runs before plugin.js -->

<!-- Async: downloads parallel, executes when ready (unordered) -->
<script async src="analytics.js"></script>
<script async src="chat.js"></script>
<!-- Either could execute first -->`,
    output: `<!-- Timeline for defer:
  |--parse HTML--|--execute deferred scripts--|DOMContentLoaded
  download scripts ↑ in parallel

Timeline for async:
  |--parse HTML--| ... execute as downloaded, parse pauses -->`,
    explanation: "Without `defer`/`async`, the browser stops parsing HTML, downloads the script, executes it, then resumes — causing render-blocking. `defer` mimics putting `<script>` at the bottom of `<body>` but loads in parallel earlier. `async` is for truly independent scripts — order is non-deterministic. `DOMContentLoaded` waits for deferred scripts but not async scripts.",
    pitfall: "Using `async` for scripts that depend on each other (e.g., jQuery then a jQuery plugin) breaks things silently. `type=\"module\"` scripts are implicitly deferred — no need to add `defer`.",
    interviewerExpectation: {
      junior: "Know both prevent blocking, that defer preserves order.",
      mid: "Choose correctly for given scenario, explain DOMContentLoaded relationship.",
      senior: "Discuss critical render path, preload hints, module scripts, and waterfall optimization.",
    },
    realWorldUse: "Performance optimization. Next.js handles this automatically via Script component. Manual HTML pages need explicit `defer` for JS bundles.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["defer", "async", "script-loading", "performance", "render-blocking"],
    followUp: ["What is render-blocking JavaScript?", "Does `type='module'` need `defer`?"],
    related: ["H008", "H020"],
  },

  {
    id: "H008",
    file: "html",
    tier: "surface",
    topic: "Script & Resource Loading",
    question: "What is the `<meta>` viewport tag and why is it needed?",
    answer: "The viewport meta tag controls how the browser scales and sizes the page on mobile. Without it, mobile browsers render the page at desktop width (typically 980px) and zoom out. `<meta name='viewport' content='width=device-width, initial-scale=1'>` tells the browser to match the page width to the device's screen width and set initial zoom to 1.",
    quickAnswer: "Tells mobile browsers to use device width instead of 980px desktop default. Required for responsive design to work.",
    example: `<!-- In <head> -->
<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Without it: mobile renders page at 980px wide, zooms out -->
<!-- With it: mobile renders at device width (e.g. 375px for iPhone) -->

<!-- Common additions -->
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
<!-- Avoid maximum-scale=1 or user-scalable=no — breaks accessibility -->`,
    output: `<!-- Without viewport tag:
  iPhone 14 (390px physical): renders 980px wide page, zooms to 40%
  CSS breakpoints don't trigger, responsive layout broken

With viewport tag:
  iPhone 14: renders at 390px, breakpoints work correctly -->`,
    explanation: "Mobile browsers introduced the virtual viewport to handle non-mobile-optimized sites. The viewport meta tag opts the page into 'device-width' mode, making CSS `width: 100%` and media queries work against the physical screen width. `initial-scale=1` prevents automatic scaling on orientation change in some browsers.",
    pitfall: "`user-scalable=no` or `maximum-scale=1` prevents pinch-zoom, violating WCAG 1.4.4 (Resize Text). Never disable zoom — it's an accessibility violation.",
    interviewerExpectation: {
      junior: "Know the tag exists and what it does.",
      mid: "Explain the default 980px behavior without it, how it enables responsive CSS.",
      senior: "Discuss visual viewport vs layout viewport, zoom and accessibility considerations.",
    },
    realWorldUse: "Every responsive web page. Required by Google's mobile-first indexing. Missing it tanks Lighthouse mobile score.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["viewport", "meta", "responsive", "mobile"],
    followUp: ["What happens if you omit the viewport meta tag on mobile?", "Why is `user-scalable=no` an accessibility violation?"],
    related: ["H007"],
  },

  {
    id: "H009",
    file: "html",
    tier: "midground",
    topic: "Script & Resource Loading",
    question: "What is lazy loading and how does it work in HTML?",
    answer: "Lazy loading defers loading of off-screen resources until they're near the viewport. HTML supports native lazy loading via `loading='lazy'` on `<img>` and `<iframe>`. The browser only downloads the resource when it approaches the viewport (based on an internal threshold). Reduces initial page load and bandwidth for resources below the fold.",
    quickAnswer: "`loading='lazy'` on `<img>`/`<iframe>` — browser defers download until element approaches viewport.",
    example: `<!-- Eager (default): loaded immediately -->
<img src="hero.jpg" alt="Hero" />

<!-- Lazy: loaded when approaching viewport -->
<img src="photo.jpg" alt="Photo" loading="lazy" />

<!-- Always eager for LCP image (above fold) -->
<img src="hero.jpg" alt="Hero" loading="eager" fetchpriority="high" />

<!-- iframes too -->
<iframe src="map.html" loading="lazy" title="Map"></iframe>`,
    output: `<!-- hero.jpg: starts downloading immediately (in <head> or first paint)
photo.jpg: held until user scrolls near it
Result: faster initial load, less unused bandwidth -->`,
    explanation: "The browser maintains an internal threshold (typically 1200–1500px ahead of viewport) to start loading lazy images. Native lazy loading respects the user's data saver mode and connection speed. For the Largest Contentful Paint (LCP) element (above-the-fold hero image), always use `loading='eager'` + `fetchpriority='high'` to avoid performance regression.",
    pitfall: "Lazy loading the LCP image delays the most important metric. Never lazy-load above-the-fold images. Use `fetchpriority='high'` on the LCP image for faster discovery.",
    interviewerExpectation: {
      junior: "Know the `loading='lazy'` attribute exists.",
      mid: "Explain how it works, when not to use it (LCP image).",
      senior: "Discuss LCP impact, `fetchpriority`, intersection observer as JS fallback for older browsers.",
    },
    realWorldUse: "Product image grids, blog image feeds, any content below the fold. Next.js `<Image>` component uses lazy loading by default.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["lazy-loading", "performance", "img", "LCP"],
    followUp: ["What is the LCP metric?", "How did lazy loading work before `loading='lazy'`?"],
    related: ["H010", "H020"],
  },

  {
    id: "H010",
    file: "html",
    tier: "midground",
    topic: "Script & Resource Loading",
    question: "What is the `<picture>` element and what is `srcset`?",
    answer: "`<picture>` allows serving different images based on media conditions (screen size, DPR, format support). `srcset` on `<img>` provides multiple resolution variants so the browser picks the best one. `srcset` with `sizes` handles art direction for responsive images. `<picture>` with `<source type>` enables format negotiation (WebP for modern, JPEG fallback).",
    quickAnswer: "`<picture>` = conditional image sources (format/size). `srcset` = resolution variants for same image. Browser picks best match.",
    example: `<!-- srcset: resolution variants (browser picks based on DPR + width) -->
<img
  src="photo-400.jpg"
  srcset="photo-400.jpg 400w, photo-800.jpg 800w, photo-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="Photo"
/>

<!-- picture: format negotiation + art direction -->
<picture>
  <source media="(max-width: 600px)" srcset="photo-mobile.webp" type="image/webp" />
  <source media="(max-width: 600px)" srcset="photo-mobile.jpg" />
  <source srcset="photo-desktop.webp" type="image/webp" />
  <img src="photo-desktop.jpg" alt="Photo" />
</picture>`,
    output: `<!-- Browser on Retina phone (375px, 2x DPR):
  sizes → 100vw = 375px → needs 750px image
  srcset → picks photo-800.jpg (closest >= 750px)

Browser without WebP support:
  <source type="image/webp"> → skipped
  Falls back to <img src="photo-desktop.jpg"> -->`,
    explanation: "`sizes` tells the browser how wide the image will be rendered (before layout is computed). Without `sizes`, the browser assumes 100vw and picks the largest `srcset` candidate — wasteful. `<picture>` processes `<source>` elements in order and uses the first match. The `<img>` inside `<picture>` is required and acts as the fallback.",
    pitfall: "Without `sizes`, `srcset` alone doesn't help for responsive layouts — the browser can't determine which candidate to pick without knowing the rendered width.",
    interviewerExpectation: {
      junior: "Know `srcset` provides multiple resolution options.",
      mid: "Write a `<picture>` with format negotiation, explain `sizes`.",
      senior: "Discuss DPR, layout viewport, how Next.js `<Image>` handles all this automatically.",
    },
    realWorldUse: "Hero images, product photos. Next.js `<Image>` generates srcset automatically. Manual HTML pages need explicit `<picture>` for optimal delivery.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["picture", "srcset", "responsive-images", "performance", "WebP"],
    followUp: ["What is DPR (device pixel ratio)?", "What does `sizes` do in `srcset`?"],
    related: ["H009"],
  },

  // ── Forms ─────────────────────────────────────────────────────────────────

  {
    id: "H011",
    file: "html",
    tier: "surface",
    topic: "Forms",
    question: "How do HTML forms work? What are the key attributes?",
    answer: "Forms collect user input and submit it to a server. Key attributes: `action` (URL to submit to), `method` (GET or POST), `enctype` (encoding for file uploads). Input elements use `name` to identify their value in the submission payload. `required`, `type`, `pattern`, `min`/`max` enable native browser validation.",
    quickAnswer: "`action` = where to send. `method` = GET/POST. Each input's `name` = key in submitted data.",
    example: `<form action="/api/login" method="POST">
  <label for="email">Email</label>
  <input
    type="email"
    id="email"
    name="email"
    required
    autocomplete="email"
  />

  <label for="password">Password</label>
  <input
    type="password"
    id="password"
    name="password"
    required
    minlength="8"
  />

  <button type="submit">Log In</button>
</form>`,
    output: `<!-- GET: data appended to URL → /search?q=hello&page=1
     (bookmarkable, no side effects, limit ~2000 chars)

POST: data in request body → /api/login
     (not in URL, no length limit, for mutations)

FormData payload: { email: "a@b.com", password: "secret" } -->`,
    explanation: "GET is idempotent — safe for search, filtering, pagination. POST is for mutations — login, creating records. File uploads require `method='POST'` and `enctype='multipart/form-data'`. Without `name` on an input, its value is not included in the submission. `<label for='id'>` links the label to the input — clicking the label focuses/activates the input (accessibility + UX).",
    pitfall: "Missing `name` on inputs means they're invisible to the server. Missing `for`/`id` pairing on labels breaks click-to-focus and screen reader association. Never use GET for forms with sensitive data (passwords appear in URL, server logs, browser history).",
    interviewerExpectation: {
      junior: "Know action, method, name. Understand GET vs POST.",
      mid: "Explain label-input pairing, native validation attributes, enctype for file upload.",
      senior: "Discuss form accessibility (ARIA, fieldset/legend), validation UX, how React controlled forms differ from native HTML forms.",
    },
    realWorldUse: "Login, registration, search, checkout. React handles submission via `onSubmit` but HTML form attributes still control behavior when JavaScript is disabled.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["forms", "input", "method", "action", "validation"],
    followUp: ["What's the difference between GET and POST in forms?", "What is `enctype='multipart/form-data'`?"],
    related: ["H012", "H013"],
  },

  {
    id: "H012",
    file: "html",
    tier: "surface",
    topic: "Forms",
    question: "What are the common `<input>` types and what do they do?",
    answer: "HTML5 added many semantic input types beyond `text`. `type='email'` validates email format and shows email keyboard on mobile. `type='number'` shows numeric keyboard, enforces min/max/step. `type='date'` shows a date picker. `type='checkbox'` and `type='radio'` for boolean/single-select. `type='file'` for uploads. `type='hidden'` for invisible values. `type='password'` masks input. `type='range'` for sliders. `type='search'` with clear button.",
    quickAnswer: "Each type provides native UI, mobile keyboard, and validation: `email`, `number`, `date`, `checkbox`, `radio`, `file`, `password`, `range`, `hidden`.",
    example: `<input type="email" placeholder="user@example.com" />
<!-- Mobile: email keyboard with @. Validates email format on submit. -->

<input type="number" min="1" max="100" step="1" />
<!-- Numeric keyboard, up/down arrows, rejects non-numbers. -->

<input type="date" min="2025-01-01" />
<!-- Native date picker, value always YYYY-MM-DD regardless of locale. -->

<input type="checkbox" name="remember" value="yes" />
<!-- Checked state: name=remember, value=yes in payload.
     Unchecked: field absent from payload entirely. -->

<input type="file" accept="image/*" multiple />
<!-- File picker, filter to images, allow multiple selection. -->

<input type="hidden" name="csrf_token" value="abc123" />
<!-- Not visible, included in submission. -->`,
    output: `<!-- email on mobile → shows @ key, .com button
date value → always ISO 8601 "2025-06-15", never "June 15, 2025"
checkbox unchecked → key absent from FormData (not "false")
file → value is FileList, read via JavaScript -->`,
    explanation: "Semantic input types improve UX on mobile (appropriate keyboard) and enable browser-native validation without JavaScript. The `date` type normalizes values to ISO 8601 format server-side regardless of how the picker displays it. `checkbox` absence-when-unchecked is a common gotcha — server-side you check for the key's presence, not its value.",
    pitfall: "`type='number'` allows `e`, `+`, `-`, `.` characters. It's meant for quantities, not formatted numbers like credit cards or phone numbers — use `type='text'` with `inputmode='numeric'` + `pattern` for those.",
    interviewerExpectation: {
      junior: "Know common types and their default behavior.",
      mid: "Choose correct type for given input, explain mobile keyboard behavior.",
      senior: "Discuss `inputmode` attribute, when to use `type='text'` over `type='number'`, accessibility implications of each type.",
    },
    realWorldUse: "Every form. Choosing wrong type degrades mobile UX and breaks validation.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["input", "forms", "type", "validation", "mobile"],
    followUp: ["Why use `type='email'` instead of `type='text'`?", "What is the `inputmode` attribute?"],
    related: ["H011", "H013"],
  },

  {
    id: "H013",
    file: "html",
    tier: "midground",
    topic: "Forms",
    question: "What is the difference between `<button type='submit'>` and `<input type='submit'>`?",
    answer: "`<button>` can contain HTML content (icons, styled text, multiple elements). `<input type='submit'>` is a void element — only plain text via `value` attribute. Both submit the form when clicked. A `<button>` without `type` defaults to `type='submit'` inside a form, which surprises developers when a button inside a form triggers unintended submission.",
    quickAnswer: "`<button>` can have child HTML. `<input type='submit'>` is void, plain text only. Default button type inside form is `submit`.",
    example: `<!-- input: void, text only -->
<input type="submit" value="Save Changes" />

<!-- button: can contain any HTML -->
<button type="submit">
  <svg>...</svg>
  Save Changes
</button>

<!-- GOTCHA: button in form without type defaults to submit -->
<form>
  <input name="email" />
  <button>Show Password</button>  <!-- type="submit" by default! -->
  <button type="button">Show Password</button>  <!-- correct -->
  <button type="submit">Submit</button>
</form>`,
    output: `<!-- Click "Show Password" (no type) → form submits! Page reloads.
     Click "Show Password" (type="button") → only JS runs.
     type="reset" → clears all form fields. -->`,
    explanation: "The default `type='submit'` on buttons inside forms is the most common HTML gotcha. Every non-submit button inside a form must explicitly declare `type='button'`. `type='reset'` clears the form. `<button>` is preferred over `<input type='submit'>` in modern HTML because it supports icons and complex content.",
    pitfall: "Forgetting `type='button'` on utility buttons inside forms causes unexpected submissions. This is especially common in React where `onClick` is added but the button's default type is not overridden.",
    interviewerExpectation: {
      junior: "Know both submit forms, that `<button>` can have child HTML.",
      mid: "Know the default type gotcha, always specify `type='button'` for non-submit buttons.",
      senior: "Discuss form association, `form` attribute to associate buttons with forms outside the DOM.",
    },
    realWorldUse: "Every form with multiple buttons. Common React bug: accordion trigger or modal open button inside a form submits the form.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["button", "submit", "forms", "type"],
    followUp: ["What is the default `type` of a `<button>`?", "How does `type='reset'` work?"],
    related: ["H011", "H012"],
  },

  // ── Accessibility ─────────────────────────────────────────────────────────

  {
    id: "H014",
    file: "html",
    tier: "midground",
    topic: "Accessibility",
    question: "What is ARIA and when should you use it?",
    answer: "ARIA (Accessible Rich Internet Applications) is a set of HTML attributes that supplement the accessibility tree when native HTML semantics are insufficient. Key attributes: `role` (overrides element role), `aria-label` (accessible name), `aria-labelledby` (name from another element), `aria-describedby` (description), `aria-hidden` (remove from accessibility tree), `aria-expanded`/`aria-selected` (states). First rule of ARIA: don't use ARIA if native HTML can do it.",
    quickAnswer: "ARIA attributes add/fix accessibility semantics when HTML alone isn't enough. Use semantic HTML first — ARIA is the fallback.",
    example: `<!-- Prefer native HTML when possible -->
<button>Save</button>  <!-- naturally has role=button, focusable -->

<!-- ARIA for custom components without native equivalent -->
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-desc"
>
  <h2 id="modal-title">Confirm Delete</h2>
  <p id="modal-desc">This action cannot be undone.</p>
  <button>Cancel</button>
  <button>Delete</button>
</div>

<!-- aria-hidden: remove from accessibility tree -->
<svg aria-hidden="true" focusable="false">...</svg>

<!-- Icon-only button needs aria-label -->
<button aria-label="Close dialog">✕</button>`,
    output: `<!-- Screen reader on modal: "Confirm Delete, dialog. This action cannot be undone."
aria-hidden="true" → screen reader skips the SVG entirely
aria-label="Close dialog" → announced as "Close dialog, button" -->`,
    explanation: "The accessibility tree is a filtered version of the DOM used by screen readers. ARIA modifies this tree without affecting visual rendering. `aria-labelledby` is stronger than `aria-label` — it references visible text, which is more robust. `aria-hidden='true'` removes decorative elements (icons, duplicate text) from screen reader output without hiding them visually.",
    pitfall: "Using `role='button'` on a `<div>` instead of a real `<button>` — you still need to add `tabindex='0'`, `onkeydown` for Enter/Space, and you lose all native button behavior. 'No ARIA is better than bad ARIA.'",
    interviewerExpectation: {
      junior: "Know ARIA exists, what `aria-label` does.",
      mid: "Use ARIA correctly for custom components (modals, dropdowns), know aria-hidden.",
      senior: "Design ARIA patterns for complex widgets (combobox, tree, data grid), discuss ARIA live regions for dynamic content.",
    },
    realWorldUse: "Custom UI components: modals, dropdowns, tabs, accordions, tooltips. Any interaction pattern without a native HTML equivalent.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["ARIA", "accessibility", "a11y", "screen-reader"],
    followUp: ["What is the first rule of ARIA?", "What is `aria-live` and when would you use it?"],
    related: ["H001", "H015"],
  },

  {
    id: "H015",
    file: "html",
    tier: "surface",
    topic: "Accessibility",
    question: "What is the purpose of `alt` text on images?",
    answer: "`alt` text provides a textual alternative to an image for: screen readers (blind users), failed image loads (slow connection, broken URL), search engine indexing. An empty `alt=''` tells screen readers the image is decorative (skip it). Missing `alt` causes screen readers to announce the filename instead. Meaningful images need descriptive alt; decorative images need `alt=''`.",
    quickAnswer: "Describes image for screen readers, broken images, SEO. Empty `alt=''` = decorative (skip). Missing `alt` = screen reader reads filename.",
    example: `<!-- Meaningful: describes what the image conveys -->
<img src="team-photo.jpg" alt="The Dev Viva team at their 2025 offsite in Berlin" />

<!-- Decorative: visually redundant, skip it -->
<img src="decorative-divider.png" alt="" />

<!-- Icon with adjacent text: icon is redundant, hide it -->
<img src="icon-email.svg" alt="" />
<span>Email us</span>

<!-- Icon without adjacent text: needs alt -->
<img src="icon-email.svg" alt="Email" />
<a href="mailto:..."><img src="icon-email.svg" alt="Email Dev Viva" /></a>`,
    output: `<!-- Screen reader on meaningful: "The Dev Viva team at their 2025 offsite in Berlin, image" -->
<!-- Screen reader on alt="": skips the image entirely -->
<!-- Screen reader on missing alt: "team-photo.jpg, image" (unhelpful) -->`,
    explanation: "WCAG 1.1.1 (Non-text Content) requires every `<img>` to have an `alt` attribute. `alt=''` (empty string) is not the same as missing `alt` — empty explicitly says 'decorative, ignore'. Describe the *function* of images, not their appearance — for a chart, describe what the chart shows, not 'a bar chart with blue bars'.",
    pitfall: "Using `alt='image'`, `alt='photo'`, or `alt='logo'` — these add no information. Describe content. For logos: `alt='Dev Viva logo'` not `alt='logo'`.",
    interviewerExpectation: {
      junior: "Know alt text helps screen readers and broken images.",
      mid: "Distinguish meaningful vs decorative, write good alt text.",
      senior: "Discuss WCAG 1.1.1, complex image alternatives (data tables for charts), SVG accessibility.",
    },
    realWorldUse: "Every `<img>` in production. Next.js `<Image>` requires `alt` prop — correctly.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["alt", "accessibility", "images", "WCAG", "screen-reader"],
    followUp: ["What is the difference between `alt=''` and no `alt` attribute?", "How do you handle alt text for complex charts?"],
    related: ["H014"],
  },

  {
    id: "H016",
    file: "html",
    tier: "midground",
    topic: "Accessibility",
    question: "What is `tabindex` and how does keyboard navigation work in HTML?",
    answer: "`tabindex` controls whether an element is focusable and its position in the tab order. `tabindex='0'` adds element to natural tab order (after all native focusable elements in DOM order). `tabindex='-1'` makes element focusable via JavaScript (`element.focus()`) but skips it in Tab key navigation. Positive values (`tabindex='5'`) set explicit order but are considered an anti-pattern.",
    quickAnswer: "`tabindex='0'` = focusable in natural order. `tabindex='-1'` = focusable via JS only. Positive values = anti-pattern.",
    example: `<!-- Native focusable: <a>, <button>, <input>, <select>, <textarea> -->
<button>Naturally focusable</button>  <!-- no tabindex needed -->

<!-- Custom interactive element needs tabindex -->
<div
  role="button"
  tabindex="0"
  onclick="handleClick()"
  onkeydown="e.key === 'Enter' && handleClick()"
>
  Custom Button
</div>

<!-- Focus trap for modal: use tabindex="-1" on container -->
<div id="modal" tabindex="-1">
  <!-- programmatically focus on open: modal.focus() -->
</div>

<!-- Anti-pattern: skip nav via tabindex -->
<a tabindex="2" href="/">Skip</a>  <!-- breaks expected order -->`,
    output: `<!-- Tab key order: follows DOM order for tabindex=0 elements
tabindex="-1": Tab skips it, but JS can focus it
tabindex="1": goes BEFORE tabindex="0" elements — breaks DOM order expectations -->`,
    explanation: "The browser's default tab order follows DOM order for native focusable elements. `tabindex='0'` inserts custom elements into this natural flow. Positive tabindex creates a separate queue that's processed first — any element with `tabindex='1'` gets focus before all `tabindex='0'` elements, making the order fragile and hard to maintain as the DOM changes.",
    pitfall: "Never use positive tabindex values — they create a separate, DOM-independent focus order that becomes a maintenance nightmare. If your natural DOM order requires positive tabindex to work, reorder the DOM instead.",
    interviewerExpectation: {
      junior: "Know tabindex=0 makes custom elements focusable.",
      mid: "Use tabindex='-1' for focus traps, avoid positive values.",
      senior: "Implement focus management for modals (focus trap), roving tabindex for widget groups, skip links.",
    },
    realWorldUse: "Modal focus traps, custom dropdown menus, skip-to-content links, ARIA widget patterns (tabs, tree views).",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["tabindex", "keyboard-navigation", "focus", "accessibility"],
    followUp: ["How do you implement a focus trap?", "What is a skip link?"],
    related: ["H014", "H015"],
  },

  // ── Head & Meta ───────────────────────────────────────────────────────────

  {
    id: "H017",
    file: "html",
    tier: "surface",
    topic: "Head & Meta",
    question: "What meta tags matter for SEO and social sharing?",
    answer: "`<title>` is the most important SEO tag — the page title in search results. `<meta name='description'>` provides the search result snippet (150–160 chars). Open Graph tags (`og:title`, `og:description`, `og:image`) control how pages appear when shared on social media (Twitter/X, LinkedIn, Facebook). Twitter Card tags (`twitter:card`) customize Twitter previews. `<link rel='canonical'>` prevents duplicate content penalties.",
    quickAnswer: "SEO: `<title>`, `<meta name='description'>`. Social: Open Graph (`og:*`), Twitter Cards (`twitter:*`). Canonical: `<link rel='canonical'>`.",
    example: `<head>
  <title>JavaScript Closures Explained | Dev Viva</title>
  <meta name="description" content="Master JavaScript closures with examples, common pitfalls, and interview questions. 15-minute read." />
  <link rel="canonical" href="https://devviva.io/js/closures" />

  <!-- Open Graph (Facebook, LinkedIn, WhatsApp) -->
  <meta property="og:title" content="JavaScript Closures Explained" />
  <meta property="og:description" content="Master closures with examples and interview Q&A." />
  <meta property="og:image" content="https://devviva.io/og/closures.png" />
  <meta property="og:url" content="https://devviva.io/js/closures" />
  <meta property="og:type" content="article" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="JavaScript Closures Explained" />
</head>`,
    output: `<!-- Google SERP: title + description as snippet
LinkedIn share: og:image (1200×630px recommended) as preview card
Twitter: summary_large_image = large image above text
Canonical: tells Google which URL to index if page duplicated at multiple URLs -->`,
    explanation: "Search engines derive ranking signals from `<title>` and `<meta name='description'>`. Open Graph is a Facebook protocol now universal across social platforms — `og:image` should be 1200×630px. `<link rel='canonical'>` is critical for SPAs and CMS where the same content is accessible at multiple URLs (www vs non-www, trailing slash, pagination).",
    pitfall: "Omitting `og:image` results in social shares with no preview image — drastically lower click-through. Use absolute URLs, not relative, for all OG tags.",
    interviewerExpectation: {
      junior: "Know title and description affect SEO.",
      mid: "Write complete OG and Twitter Card tags, know canonical.",
      senior: "Discuss structured data (JSON-LD), dynamic OG images, Next.js Metadata API.",
    },
    realWorldUse: "Every public-facing page. Next.js `metadata` export handles this in App Router. Missing OG images hurt social media sharing engagement.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["SEO", "meta", "open-graph", "social-sharing", "canonical"],
    followUp: ["What is `<link rel='canonical'>`?", "How does Next.js handle meta tags?"],
    related: ["H008"],
  },

  {
    id: "H018",
    file: "html",
    tier: "surface",
    topic: "Head & Meta",
    question: "What is the difference between `<link>` and `@import` for CSS?",
    answer: "`<link rel='stylesheet'>` in `<head>` loads CSS in parallel with HTML parsing — non-blocking for the parser but does block rendering. `@import` inside a CSS file loads sequentially — the browser must download the first file, find the `@import`, then download the imported file. This creates a waterfall that delays rendering. `<link>` is always preferred for performance.",
    quickAnswer: "`<link>` = parallel download, preferred. `@import` = sequential waterfall, avoid for performance.",
    example: `<!-- Preferred: parallel download, faster -->
<link rel="stylesheet" href="main.css" />
<link rel="stylesheet" href="components.css" />

<!-- Avoid: creates a sequential waterfall -->
/* In main.css: */
@import url("variables.css");    /* must finish before rendering */
@import url("components.css");   /* yet another round trip */

/* @import IS valid in CSS for scoped contexts (not loading) */
@import url("print.css") print;  /* conditional, acceptable */`,
    output: `<!-- <link> timeline: HTML parse + CSS download → render
@import timeline: HTML → CSS1 download → parse @import → CSS2 download → render
Extra round trip = slower First Contentful Paint -->`,
    explanation: "CSS blocks rendering (the browser won't paint until all linked CSS is downloaded and parsed). `<link>` allows multiple stylesheets to download in parallel, minimizing the render-blocking window. `@import` inside CSS creates a dependency chain — the browser can't know about the imported file until it downloads the parent file. In bundled SPAs (webpack, Vite), `@import` in CSS modules is fine because the bundler concatenates everything at build time.",
    pitfall: "`@import` in production HTML stylesheets is a common performance anti-pattern. In bundled apps it's fine — the bundler resolves them at build time, not at runtime.",
    interviewerExpectation: {
      junior: "Know both load CSS, `<link>` is preferred.",
      mid: "Explain the waterfall effect of `@import`.",
      senior: "Discuss critical CSS, render-blocking, preload, and how bundlers eliminate the `@import` problem at build time.",
    },
    realWorldUse: "Performance audits. Common mistake in legacy codebases. Lighthouse flags render-blocking resources.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["link", "import", "CSS", "performance", "render-blocking"],
    followUp: ["What is render-blocking CSS?", "How is `@import` used safely in bundled projects?"],
    related: ["H007", "H020"],
  },

  // ── Browser Fundamentals ──────────────────────────────────────────────────

  {
    id: "H019",
    file: "html",
    tier: "midground",
    topic: "Browser Fundamentals",
    question: "What is the DOM and how does it relate to HTML?",
    answer: "The DOM (Document Object Model) is an in-memory tree representation of the HTML document, built by the browser's HTML parser. HTML is text; the DOM is a live object graph. JavaScript interacts with the DOM, not the HTML source. Changes to the DOM are reflected in the page but don't change the original HTML file. The DOM can differ from the HTML source (browser auto-corrects invalid HTML, JavaScript mutations, etc.).",
    quickAnswer: "DOM = browser's live object tree built from HTML. JS manipulates the DOM. HTML is the source text; DOM is the parsed result.",
    example: `<!-- HTML source -->
<ul>
  <li>One</li>
  <li>Two</li>
</ul>

// JavaScript accesses the DOM, not the HTML
const list = document.querySelector('ul');
const items = list.querySelectorAll('li');

// Mutate DOM (HTML source unchanged)
const newItem = document.createElement('li');
newItem.textContent = 'Three';
list.appendChild(newItem);

// DOM is now: ul > [li One, li Two, li Three]
// HTML file on disk: still only has One and Two`,
    output: `// document.body → HTMLBodyElement (DOM node, not text)
// innerHTML → serializes DOM back to HTML string
// React updates the DOM via a virtual DOM diff, not innerHTML`,
    explanation: "The browser parses HTML into the DOM tree. CSS is parsed into the CSSOM. These combine into the Render Tree. JavaScript reads/writes the DOM via the Web APIs. The DOM is authoritative — what you see in DevTools is the DOM, not the HTML source. React's reconciler works by diffing virtual DOM trees and applying minimal real DOM mutations.",
    pitfall: "Equating `innerHTML` (HTML string serialization of the DOM) with the DOM itself. They're different representations. Setting `innerHTML` with user input is an XSS vulnerability.",
    interviewerExpectation: {
      junior: "Know the DOM is built from HTML, JavaScript manipulates it.",
      mid: "Explain DOM vs HTML, virtual DOM concept.",
      senior: "Discuss DOM performance (layout thrashing, batch mutations, DocumentFragment), how React's reconciler minimizes DOM operations.",
    },
    realWorldUse: "Everything. React, Vue, Angular all abstract DOM manipulation. Understanding the DOM explains why React renders are batched and why direct DOM mutation in React is discouraged.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["DOM", "browser", "parsing", "JavaScript"],
    followUp: ["What is the difference between `innerHTML` and `textContent`?", "What is the virtual DOM?"],
    related: ["H020", "H021"],
  },

  {
    id: "H020",
    file: "html",
    tier: "midground",
    topic: "Browser Fundamentals",
    question: "What is the critical rendering path?",
    answer: "The critical rendering path is the sequence of steps the browser takes to convert HTML, CSS, and JavaScript into pixels on screen: Parse HTML → Build DOM → Parse CSS → Build CSSOM → Combine into Render Tree → Layout (calculate sizes/positions) → Paint (fill pixels) → Composite. JavaScript can block DOM construction; CSS blocks rendering. Optimizing the CRP means minimizing render-blocking resources.",
    quickAnswer: "HTML → DOM + CSS → CSSOM → Render Tree → Layout → Paint → Composite. JS/CSS can block this pipeline.",
    example: `<!-- Render-blocking CSS: browser waits before rendering -->
<link rel="stylesheet" href="styles.css" />

<!-- Render-blocking JS: browser stops parsing HTML -->
<script src="app.js"></script>

<!-- Optimization: preload critical CSS -->
<link rel="preload" href="critical.css" as="style" />
<link rel="stylesheet" href="critical.css" />

<!-- Non-blocking JS -->
<script defer src="app.js"></script>

<!-- Preconnect to external origins -->
<link rel="preconnect" href="https://fonts.googleapis.com" />`,
    output: `<!-- Without optimization: HTML parse → pause for CSS → pause for JS → render
With defer + preload: resources download in parallel, render starts earlier
Lighthouse "Eliminate render-blocking resources" = this exact issue -->`,
    explanation: "CSS is render-blocking because the browser needs the CSSOM to compute styles before painting. Inline critical CSS (above-the-fold styles directly in `<style>`) and load the rest asynchronously. JavaScript is parser-blocking without `defer`/`async` because JS can modify the DOM and read layout properties. The goal is to minimize the time to First Contentful Paint (FCP).",
    pitfall: "Inlining all CSS as 'critical' defeats caching — inline only what's needed for above-the-fold content. Large inline styles bloat HTML and don't cache separately.",
    interviewerExpectation: {
      junior: "Know CSS and JS can block rendering.",
      mid: "Explain DOM, CSSOM, Render Tree steps. Use defer/preload correctly.",
      senior: "Quantify impact via Lighthouse/CWV metrics, implement critical CSS inlining, resource hints (preload, prefetch, preconnect).",
    },
    realWorldUse: "Performance optimization. Next.js optimizes this automatically (automatic CSS chunking, script optimization). Manual HTML sites need explicit attention.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["critical-rendering-path", "performance", "DOM", "CSSOM", "render-blocking"],
    followUp: ["What is FCP (First Contentful Paint)?", "What does `rel='preload'` do?"],
    related: ["H007", "H009", "H019"],
  },

  {
    id: "H021",
    file: "html",
    tier: "midground",
    topic: "Browser Fundamentals",
    question: "What is event bubbling and capturing, and what is event delegation?",
    answer: "Events propagate in three phases: capture (document → target), at target, bubble (target → document). By default, handlers fire in the bubble phase. `addEventListener(event, handler, true)` fires in capture phase. Event delegation attaches a single listener to a parent to handle events from many children — more efficient than individual listeners, works for dynamically added elements.",
    quickAnswer: "Bubbling = event travels up DOM after firing. Delegation = one parent listener handles all child events via `event.target`. More efficient than per-child listeners.",
    example: `// Event bubbling: click <button> fires handlers up the tree
<div id="parent">
  <button id="child">Click me</button>
</div>

document.getElementById('parent').addEventListener('click', (e) => {
  console.log('parent fires too:', e.target.id); // "child"
});

// Event delegation: one listener on <ul> handles all <li> clicks
document.querySelector('ul').addEventListener('click', (e) => {
  if (e.target.matches('li')) {
    console.log('clicked:', e.target.textContent);
  }
});
// Works even for <li> added dynamically after the listener was attached

// Stop propagation
button.addEventListener('click', (e) => {
  e.stopPropagation(); // prevents parent handlers from firing
});`,
    output: `// Click <li> inside <ul>:
//   capture phase: document → html → body → ul → li
//   target: li handler fires
//   bubble phase: li → ul → body → html → document
// e.target = clicked element, e.currentTarget = element with handler`,
    explanation: "Delegation works because of bubbling — clicking a child triggers the parent's listener. `e.target` is the actual clicked element; `e.currentTarget` is the element with the listener. `e.stopPropagation()` halts the bubble; `e.preventDefault()` cancels the browser's default action (link navigation, form submission). React's synthetic event system uses delegation internally — all events are delegated to the root.",
    pitfall: "`stopPropagation()` can silently break parent components that listen for the same event. Prefer `preventDefault()` for disabling default behavior and avoid `stopPropagation()` unless truly necessary.",
    interviewerExpectation: {
      junior: "Know events bubble up the DOM.",
      mid: "Implement event delegation, distinguish `stopPropagation` vs `preventDefault`.",
      senior: "Discuss capture phase, React's synthetic event delegation, performance implications of many vs few listeners.",
    },
    realWorldUse: "Dynamic lists, virtual scroll, infinite scroll. React uses delegation internally. Native JS performance optimization for large lists.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["event-bubbling", "event-delegation", "DOM", "performance"],
    followUp: ["What is the difference between `e.target` and `e.currentTarget`?", "What does `stopPropagation` do vs `preventDefault`?"],
    related: ["H019"],
  },

  // ── HTML5 Features ────────────────────────────────────────────────────────

  {
    id: "H022",
    file: "html",
    tier: "surface",
    topic: "HTML5 Features",
    question: "What is the `<template>` element?",
    answer: "`<template>` holds HTML that is not rendered when the page loads. Its content is parsed and inert — scripts don't run, images don't load, styles don't apply. The content is accessed via `template.content` (a `DocumentFragment`) and cloned into the live DOM when needed. Used for Web Components and client-side templating without a framework.",
    quickAnswer: "`<template>` = inert HTML fragment, not rendered until cloned into DOM. Used in Web Components and vanilla JS templating.",
    example: `<template id="card-template">
  <div class="card">
    <h3 class="card-title"></h3>
    <p class="card-body"></p>
  </div>
</template>

// Clone and use
const template = document.getElementById('card-template');
const clone = template.content.cloneNode(true); // deep clone

clone.querySelector('.card-title').textContent = 'Hello';
clone.querySelector('.card-body').textContent = 'World';

document.body.appendChild(clone);
// Now the card appears in the DOM`,
    output: `<!-- template content: NOT in the DOM, NOT visible, scripts/images NOT loaded -->
<!-- template.content → DocumentFragment (detached tree) -->
<!-- After appendChild: card is live in DOM, visible, functional -->`,
    explanation: "`<template>` is superior to hidden `<div>` patterns because its content is completely inert. Images inside a `<template>` don't trigger network requests. Scripts don't execute. Styles don't apply. This allows defining reusable markup structures that only activate when explicitly cloned. React and framework JSX have largely replaced `<template>` in application code, but it's fundamental to Web Components.",
    pitfall: "Forgetting `cloneNode(true)` — using `template.content` directly appends the same fragment, which can only be appended once (it's moved, not copied).",
    interviewerExpectation: {
      junior: "Know `<template>` exists for inert reusable HTML.",
      mid: "Clone and populate template content correctly.",
      senior: "Use in Web Components with Shadow DOM, discuss vs JSX, lazy DOM construction patterns.",
    },
    realWorldUse: "Web Components. Vanilla JS apps without a framework. List item templates for performance-sensitive rendering.",
    estimatedTime: "2 min",
    interviewFrequency: "Low",
    tags: ["template", "DocumentFragment", "Web-Components", "HTML5"],
    followUp: ["What is a DocumentFragment?", "How do Web Components use `<template>`?"],
    related: ["H023"],
  },

  {
    id: "H023",
    file: "html",
    tier: "bedrock",
    topic: "HTML5 Features",
    question: "What is Shadow DOM?",
    answer: "Shadow DOM is a browser API for encapsulating a private DOM tree attached to an element, separate from the main document DOM. Styles inside Shadow DOM don't leak out, and document styles don't leak in (unless using CSS custom properties, which cross the shadow boundary). Used in Web Components to create self-contained UI elements. The browser uses Shadow DOM internally for `<video>`, `<input type='range'>`, `<details>` controls.",
    quickAnswer: "Shadow DOM = encapsulated DOM subtree. Styles isolated — don't leak in or out. Browser uses it for native controls (`<video>`, `<input>`).",
    example: `class MyCard extends HTMLElement {
  constructor() {
    super();
    // Attach shadow root (encapsulated DOM)
    const shadow = this.attachShadow({ mode: 'open' });

    shadow.innerHTML = \`
      <style>
        /* Scoped to this shadow root — won't affect document */
        p { color: red; font-weight: bold; }
      </style>
      <p>Shadow DOM content</p>
    \`;
  }
}
customElements.define('my-card', MyCard);

// In HTML:
// <my-card></my-card>
// <p>This paragraph is NOT red (styles don't leak out)</p>`,
    output: `// DevTools: <my-card> → #shadow-root (open)
//   <style>...</style>
//   <p>Shadow DOM content</p>  ← RED
// Document <p>: normal color (shadow styles don't escape)
// mode: 'open' → accessible via element.shadowRoot
// mode: 'closed' → element.shadowRoot returns null`,
    explanation: "The shadow boundary prevents CSS pollution — the core problem Shadow DOM solves. Custom properties (`--color: red`) DO cross the shadow boundary, enabling theming from outside. Slots (`<slot>`) allow the light DOM (document content) to be projected into the shadow tree, composing component structure with external content. This is how Web Components achieve composition similar to React `children`.",
    pitfall: "Shadow DOM event retargeting: events fired inside shadow DOM appear to come from the host element when observed outside. This can make debugging event flows confusing.",
    interviewerExpectation: {
      junior: "Not expected.",
      mid: "Know Shadow DOM provides style encapsulation, used by native browser controls.",
      senior: "Build Web Components with Shadow DOM, use slots for composition, CSS custom properties for theming.",
    },
    realWorldUse: "Web Component libraries (Lit). Native browser controls. Platform-level UI isolation where CSS frameworks would conflict.",
    estimatedTime: "4 min",
    interviewFrequency: "Low",
    tags: ["shadow-DOM", "Web-Components", "encapsulation", "CSS-isolation"],
    followUp: ["What is a `<slot>` element?", "How do CSS custom properties interact with Shadow DOM?"],
    related: ["H022"],
  },

  // ── Storage & APIs ────────────────────────────────────────────────────────

  {
    id: "H024",
    file: "html",
    tier: "midground",
    topic: "Storage & APIs",
    question: "What is the difference between `localStorage`, `sessionStorage`, and cookies?",
    answer: "`localStorage`: persists until explicitly cleared, ~5MB, same-origin only, synchronous API. `sessionStorage`: persists for the browser tab's lifetime (clears on tab close), same-origin + same-tab, ~5MB. Cookies: sent with every HTTP request (including cross-origin if configured), 4KB limit, can have expiry, HttpOnly (no JS access), Secure, SameSite flags. Cookies are for server communication; Web Storage is for client-side state only.",
    quickAnswer: "`localStorage` = persistent, ~5MB, JS only. `sessionStorage` = tab lifetime, ~5MB, JS only. Cookie = sent with requests, 4KB, server-accessible.",
    example: `// localStorage: survives browser restart
localStorage.setItem('theme', 'dark');
localStorage.getItem('theme'); // 'dark'
localStorage.removeItem('theme');

// sessionStorage: survives page refresh, not tab close
sessionStorage.setItem('cart-draft', JSON.stringify(cart));

// Cookies: set by server or JS, sent with requests
document.cookie = 'session=abc123; Secure; SameSite=Strict; Max-Age=3600';
// HttpOnly cookies: only settable by server, inaccessible to JS
// → protects session tokens from XSS`,
    output: `// localStorage.getItem('theme') → 'dark' (after browser restart)
// sessionStorage → cleared when tab closes
// Every fetch/XHR to same origin: Cookie header automatically included
// fetch('/api') → Cookie: session=abc123  (automatic)`,
    explanation: "Cookies are the only storage that participates in HTTP requests — they're how servers maintain session state. `HttpOnly` cookies cannot be read by JavaScript at all, making them immune to XSS attacks that steal tokens. Web Storage is pure client-side — the server never sees it. `SameSite=Strict` prevents CSRF by blocking cross-site cookie submission.",
    pitfall: "Storing JWT tokens in localStorage makes them vulnerable to XSS — any injected script can read them. Prefer `HttpOnly` cookies for auth tokens. `sessionStorage` is per-tab, not per-origin — opening a link in a new tab creates a new, empty sessionStorage.",
    interviewerExpectation: {
      junior: "Know the three options exist and basic differences.",
      mid: "Choose correctly for auth vs UI state, explain cookie security flags.",
      senior: "Design auth storage strategy, discuss XSS/CSRF tradeoffs, SameSite policy, cookie partitioning (CHIPS).",
    },
    realWorldUse: "Auth tokens (HttpOnly cookies), UI preferences (localStorage), multi-step form state (sessionStorage).",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["localStorage", "sessionStorage", "cookies", "storage", "security"],
    followUp: ["Why are HttpOnly cookies more secure than localStorage for tokens?", "What is SameSite cookie attribute?"],
    related: ["H025"],
  },

  {
    id: "H025",
    file: "html",
    tier: "midground",
    topic: "Storage & APIs",
    question: "What is the Intersection Observer API?",
    answer: "Intersection Observer asynchronously observes when a target element enters or exits the viewport (or another element). More performant than scroll event listeners — it runs off the main thread and batches callbacks. Used for: lazy loading, infinite scroll, analytics (visibility tracking), animations triggered on scroll.",
    quickAnswer: "Async API that fires a callback when element enters/exits viewport. Replaces scroll event listeners for visibility detection. Runs off main thread.",
    example: `// Lazy load images
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src; // load real src
        observer.unobserve(img);   // stop watching
      }
    });
  },
  {
    rootMargin: '200px', // start loading 200px before entering viewport
    threshold: 0,        // fire when any part is visible
  }
);

document.querySelectorAll('img[data-src]').forEach(img => {
  observer.observe(img);
});`,
    output: `// Entry when image enters viewport:
// entry.isIntersecting → true
// entry.intersectionRatio → 0 to 1 (what fraction is visible)
// entry.target → the img element
// Callback: batched, runs between frames, not on every scroll pixel`,
    explanation: "Scroll event listeners fire on every scroll frame (60+ times per second), blocking the main thread. IntersectionObserver callbacks are scheduled by the browser, coalesced, and don't block scrolling. The `rootMargin` option adds virtual margin around the viewport for pre-loading before an element is actually visible. `threshold: [0, 0.5, 1]` fires at 0%, 50%, and 100% visibility.",
    pitfall: "Forgetting to call `unobserve()` after the target has been handled causes memory leaks for long-lived observers watching many elements. Always disconnect or unobserve when done.",
    interviewerExpectation: {
      junior: "Know IntersectionObserver exists as an alternative to scroll listeners.",
      mid: "Implement lazy loading or scroll animation with it.",
      senior: "Discuss threshold options, rootMargin for prefetch tuning, performance comparison vs scroll listeners, use in virtual scroll.",
    },
    realWorldUse: "Lazy image loading, infinite scroll, scroll-triggered animations, ad impression tracking. Next.js `<Image>` uses IntersectionObserver internally for lazy loading.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["IntersectionObserver", "performance", "lazy-loading", "scroll"],
    followUp: ["Why is IntersectionObserver better than a scroll event listener?", "What does `rootMargin` do?"],
    related: ["H009", "H021"],
  },

  // ── Performance & Best Practices ──────────────────────────────────────────

  {
    id: "H026",
    file: "html",
    tier: "midground",
    topic: "Performance & Best Practices",
    question: "What is `rel='preload'`, `rel='prefetch'`, and `rel='preconnect'`?",
    answer: "`preload` fetches a resource needed for the current page as soon as possible (high priority). `prefetch` fetches a resource likely needed for future navigation (idle time, low priority). `preconnect` establishes a TCP/TLS connection to an origin early, reducing latency when the resource is requested. `dns-prefetch` only resolves DNS (lighter than preconnect).",
    quickAnswer: "`preload` = fetch now for current page. `prefetch` = fetch idle for next page. `preconnect` = open connection early to external origin.",
    example: `<head>
  <!-- Preload: critical font for current page — fetch immediately -->
  <link rel="preload" href="/fonts/spectral.woff2" as="font" type="font/woff2" crossorigin />

  <!-- Preload LCP image -->
  <link rel="preload" href="/hero.jpg" as="image" />

  <!-- Preconnect: establish connection to Google Fonts early -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

  <!-- Prefetch: likely next page resource -->
  <link rel="prefetch" href="/dashboard/bundle.js" as="script" />
</head>`,
    output: `<!-- preload: immediately starts fetching, browser won't delay it for lower-priority resources
preconnect: DNS resolve + TCP + TLS handshake completes before font request
prefetch: waits for browser idle, doesn't delay current page
Without preconnect: font request adds ~300ms for DNS+TCP+TLS -->`,
    explanation: "`preload` is for resources discovered late in the critical path — fonts in CSS, LCP images referenced in CSS. Without `preload`, the browser discovers these resources only after parsing CSS, adding a waterfall delay. `preconnect` amortizes connection overhead for third-party origins (CDNs, font providers, APIs). `prefetch` is speculative — the browser may ignore it under low memory or data saver mode.",
    pitfall: "Preloading too many resources wastes bandwidth and competes with critical resources. Only preload what's in the critical rendering path. Always include `as` attribute — without it, the resource is fetched twice.",
    interviewerExpectation: {
      junior: "Know these hints exist for performance.",
      mid: "Use preload for fonts and LCP image, preconnect for third-party origins.",
      senior: "Profile waterfall, identify preload opportunities, discuss priority hints, LCP optimization.",
    },
    realWorldUse: "Font loading optimization. LCP image preloading. Next.js handles many of these automatically. Manual optimization for static HTML sites.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["preload", "prefetch", "preconnect", "performance", "resource-hints"],
    followUp: ["What happens if you `preload` without the `as` attribute?", "What is the difference between `preconnect` and `dns-prefetch`?"],
    related: ["H007", "H020"],
  },

  {
    id: "H027",
    file: "html",
    tier: "surface",
    topic: "Performance & Best Practices",
    question: "What is the difference between `innerHTML` and `textContent`?",
    answer: "`innerHTML` reads/writes HTML markup — parsing HTML on write, serializing on read. `textContent` reads/writes plain text only — no parsing, faster, and safe from XSS injection. Use `textContent` for inserting user content. Use `innerHTML` only for trusted HTML strings. `innerText` is similar to `textContent` but triggers layout (slow) and respects CSS `visibility: hidden`.",
    quickAnswer: "`innerHTML` = HTML parsing, XSS risk with user input. `textContent` = plain text, safe, faster. Use `textContent` for user data.",
    example: `const el = document.getElementById('output');

// DANGEROUS — XSS if userInput contains <script>
el.innerHTML = userInput;
// If userInput = '<img src=x onerror="steal(document.cookie)">'
// → executes immediately!

// SAFE — renders as literal text
el.textContent = userInput;
// Same input → "<img src=x onerror=...>" shown as visible text

// Valid use of innerHTML: trusted HTML
el.innerHTML = '<strong>Welcome back,</strong> Alice!';

// textContent read: gets all text, strips tags
const text = el.textContent; // "Welcome back, Alice!"`,
    output: `// innerHTML read: "<strong>Welcome back,</strong> Alice!"
// textContent read: "Welcome back, Alice!"
// innerText read: "Welcome back, Alice!" (but triggers layout reflow)`,
    explanation: "`innerHTML` passes the string through the HTML parser, executing event handlers and active content. `textContent` inserts the string as a text node — HTML characters like `<`, `>`, `&` are automatically escaped and rendered as visible characters, not parsed. This makes `textContent` inherently XSS-safe. `innerText` differs from `textContent` in that it respects CSS (hidden elements excluded) and triggers layout, making it ~10× slower for bulk reads.",
    pitfall: "Using `innerHTML` with any user-supplied or external data is an XSS vulnerability. `DOMPurify` is the standard sanitizer if you must use `innerHTML` with untrusted content.",
    interviewerExpectation: {
      junior: "Know `innerHTML` handles HTML, `textContent` is plain text.",
      mid: "Identify XSS risk with `innerHTML`, use `textContent` for user data.",
      senior: "Discuss sanitization (DOMPurify), Content Security Policy as defense-in-depth, `innerText` vs `textContent` performance.",
    },
    realWorldUse: "Any place user content is displayed. React's `dangerouslySetInnerHTML` is the controlled version of `innerHTML` — its name is a warning.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["innerHTML", "textContent", "XSS", "security", "DOM"],
    followUp: ["What is XSS and how does `innerHTML` enable it?", "What is `DOMPurify`?"],
    related: ["H019", "H024"],
  },

  {
    id: "H028",
    file: "html",
    tier: "bedrock",
    topic: "Performance & Best Practices",
    question: "What is Content Security Policy (CSP)?",
    answer: "CSP is an HTTP response header (`Content-Security-Policy`) that tells the browser which sources are allowed to load resources (scripts, styles, images, fonts). It mitigates XSS by blocking inline scripts and untrusted external scripts. `default-src 'self'` allows only same-origin resources. `script-src 'nonce-random123'` allows specific inline scripts via a per-request nonce.",
    quickAnswer: "HTTP header that whitelists trusted resource sources. Blocks inline scripts and untrusted origins to mitigate XSS. Defense-in-depth after input sanitization.",
    example: `// HTTP response header:
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-abc123' https://cdn.example.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self' https://fonts.gstatic.com;
  frame-ancestors 'none';

// Inline script allowed via nonce:
<script nonce="abc123">
  // This executes — nonce matches header
</script>

<script>
  // BLOCKED — no nonce, not in whitelist
  alert('XSS attempt');
</script>`,
    output: `// Without CSP: <script>alert(1)</script> injected via XSS → executes
// With CSP script-src 'self': inline script blocked, logged to report-uri
// frame-ancestors 'none': page can't be iframed (clickjacking protection)`,
    explanation: "CSP is defense-in-depth — it doesn't prevent XSS vulnerabilities (still sanitize input) but limits their impact. Even if an attacker injects `<script>` content, CSP blocks execution if the script isn't from an approved source. Nonces are cryptographically random per-request values that allow specific inline scripts without enabling `'unsafe-inline'`. Next.js supports CSP nonces in App Router via middleware.",
    pitfall: "`'unsafe-inline'` in `script-src` defeats the entire purpose of CSP for script injection. Always use nonces or hashes instead. Report-only mode (`Content-Security-Policy-Report-Only`) lets you test CSP without blocking — deploy in report mode first.",
    interviewerExpectation: {
      junior: "Know CSP exists as a security header.",
      mid: "Read and write basic CSP directives, understand nonces.",
      senior: "Design CSP for Next.js app with third-party scripts, handle strict CSP with nonces via middleware, set up reporting.",
    },
    realWorldUse: "Security-conscious production apps. Required for certain compliance frameworks (PCI DSS). Next.js middleware can inject CSP nonces.",
    estimatedTime: "4–5 min",
    interviewFrequency: "Medium",
    tags: ["CSP", "security", "XSS", "headers", "nonce"],
    followUp: ["What does `'unsafe-inline'` in CSP mean?", "How does a CSP nonce work?"],
    related: ["H027", "H024"],
  },

  {
    id: "H029",
    file: "html",
    tier: "surface",
    topic: "Performance & Best Practices",
    question: "What is the `<head>` element and what goes inside it?",
    answer: "`<head>` is the document's metadata container — content not rendered on the page but consumed by browsers, search engines, and social platforms. Required: `<meta charset>` (character encoding), `<title>`. Common: `<meta name='viewport'>`, `<link rel='stylesheet'>`, `<link rel='icon'>`, `<script defer>`, OG meta tags, preload hints, canonical link.",
    quickAnswer: "Metadata container: charset, title, viewport, styles, scripts (deferred), SEO/OG meta, favicons, preloads.",
    example: `<head>
  <!-- Required -->
  <meta charset="UTF-8" />
  <title>Page Title | Site Name</title>

  <!-- Viewport (required for responsive) -->
  <meta name="viewport" content="width=device-width, initial-scale=1" />

  <!-- SEO -->
  <meta name="description" content="150-char description for search results." />
  <link rel="canonical" href="https://example.com/page" />

  <!-- Favicon -->
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

  <!-- Styles (render-blocking, must be in head) -->
  <link rel="stylesheet" href="/styles.css" />

  <!-- Preloads -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />

  <!-- Scripts (deferred, can be in head) -->
  <script defer src="/app.js"></script>
</head>`,
    output: `<!-- charset: must be first 1024 bytes of document to prevent charset sniffing attacks
title: shown in browser tab, search results, social shares
Styles in <head>: prevents Flash of Unstyled Content (FOUC)
Scripts with defer in <head>: start downloading early, execute after parse -->`,
    explanation: "`<meta charset='UTF-8'>` must appear before any non-ASCII characters in the document. `<title>` is the most weighted SEO signal on-page. The order in `<head>` matters for performance: charset and title first, then viewport, then preconnects, then styles, then deferred scripts. Putting CSS anywhere but `<head>` causes FOUC.",
    pitfall: "Omitting `charset` can cause character rendering bugs and browser-sniffing vulnerabilities. Omitting `viewport` breaks mobile layouts. Putting `<script>` without `defer`/`async` in `<head>` blocks all parsing.",
    interviewerExpectation: {
      junior: "Know what goes in `<head>` vs `<body>`.",
      mid: "Order elements for performance, include all required meta tags.",
      senior: "Discuss optimal resource loading order, preload/preconnect strategy, Next.js `<Head>` component behavior.",
    },
    realWorldUse: "Every HTML page. Next.js App Router uses `metadata` export to generate `<head>` content server-side.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["head", "meta", "title", "charset", "document-structure"],
    followUp: ["Why must `<meta charset>` come before other tags?", "What causes Flash of Unstyled Content (FOUC)?"],
    related: ["H008", "H017", "H007"],
  },

  {
    id: "H030",
    file: "html",
    tier: "midground",
    topic: "Performance & Best Practices",
    question: "What is CORS and how does it work?",
    answer: "CORS (Cross-Origin Resource Sharing) is a browser security mechanism that restricts HTTP requests to different origins (protocol + domain + port). Same-origin requests always succeed. Cross-origin requests require the server to include CORS headers (`Access-Control-Allow-Origin`, etc.). Simple requests (GET/POST with basic headers) send a preflight `OPTIONS` check first if they use custom headers or non-simple methods. CORS is enforced by browsers, not servers.",
    quickAnswer: "Browser policy blocking cross-origin requests unless the server explicitly allows them via `Access-Control-Allow-Origin` headers.",
    example: `// Same origin: fetch('/api/data') — no CORS needed
// Cross origin: fetch('https://api.example.com/data') — needs CORS

// Server response headers that enable CORS:
Access-Control-Allow-Origin: https://myapp.com
Access-Control-Allow-Methods: GET, POST, PUT
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true  // if sending cookies

// Preflight (OPTIONS) request for non-simple requests:
fetch('https://api.example.com/users', {
  method: 'DELETE',
  headers: { 'Authorization': 'Bearer token' },
});
// Browser first sends: OPTIONS /users with Origin header
// Server responds with Allow headers → browser proceeds with DELETE`,
    output: `// Without CORS headers: "CORS policy: No 'Access-Control-Allow-Origin' header"
// Access-Control-Allow-Origin: * → any origin (not compatible with credentials)
// Access-Control-Allow-Credentials: true requires specific origin, not *
// CORS is browser-only: curl/server-to-server ignores it entirely`,
    explanation: "The same-origin policy was introduced to prevent malicious sites from reading your banking data via JavaScript. CORS is the relaxation mechanism — servers explicitly opt in to cross-origin access. The `Origin` header is set by the browser automatically and cannot be overridden by JavaScript. Preflight requests add a round trip for 'non-simple' requests (custom headers, non-GET/POST, or non-standard content types).",
    pitfall: "`Access-Control-Allow-Origin: *` cannot be used with `Access-Control-Allow-Credentials: true` — credentials with wildcard is rejected by browsers. Credentials require a specific origin. Also: CORS errors are server configuration issues, not client bugs.",
    interviewerExpectation: {
      junior: "Know CORS exists and that it's a browser security mechanism.",
      mid: "Explain preflight, the headers involved, difference between simple and non-simple requests.",
      senior: "Configure CORS in Express/Next.js, debug CORS issues, explain same-origin policy history, design CORS policy for APIs.",
    },
    realWorldUse: "Any API consumed by a frontend on a different domain. Next.js API routes include CORS headers configuration. Authentication APIs with cookie credentials.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["CORS", "security", "HTTP", "browser", "same-origin-policy"],
    followUp: ["What is a preflight request?", "Why can't you use `*` with credentials?"],
    related: ["H024", "H028"],
  },

];
