import type { Question } from "./types";

export const browserQuestions: Question[] = [

  // ── Event Loop & Concurrency ──────────────────────────────────────────────

  {
    id: "B001",
    file: "browser",
    tier: "surface",
    topic: "Event Loop",
    question: "What is the JavaScript event loop?",
    answer: "JavaScript is single-threaded — one call stack, one thing at a time. The event loop is the mechanism that lets it handle async work. It continuously checks: if the call stack is empty, pull the next task from the task queue and push it. Async callbacks (setTimeout, I/O) go through Web APIs → callback queue → event loop → call stack. This is why JS can be non-blocking despite being single-threaded.",
    quickAnswer: "Single-threaded JS handles async via event loop: call stack empty → pull next task from queue. Web APIs handle waiting; callbacks queue up.",
    example: `console.log('1');           // call stack

setTimeout(() => {
  console.log('2');          // Web API → task queue
}, 0);

Promise.resolve().then(() => {
  console.log('3');          // microtask queue
});

console.log('4');           // call stack

// Output: 1, 4, 3, 2`,
    output: `// 1 → synchronous, runs immediately
// 4 → synchronous, runs immediately
// 3 → microtask (Promise), drains before task queue
// 2 → macrotask (setTimeout), runs after microtasks clear`,
    explanation: "The call stack executes synchronous code. When it encounters async work (setTimeout, fetch), it delegates to Web APIs (browser-managed). When the Web API finishes, the callback goes to the task queue (macrotask). Promises go to the microtask queue. After each task, the event loop drains all microtasks before picking the next macrotask. This is why Promise `.then()` always runs before setTimeout even with 0ms delay.",
    pitfall: "`setTimeout(fn, 0)` does NOT run immediately — it runs after the current call stack AND all queued microtasks clear. A Promise chain resolving inside a loop can block the event loop if it never yields to the task queue.",
    interviewerExpectation: {
      junior: "Describe the event loop in terms of call stack and callback queue.",
      mid: "Explain microtask vs macrotask priority, predict output of mixed async code.",
      senior: "Discuss `queueMicrotask()`, `requestAnimationFrame` timing (between tasks before paint), starvation via microtask loops.",
    },
    realWorldUse: "Foundation for all async JavaScript. Explains why React batches state updates, why Next.js server can handle many requests, and why `async/await` works.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["event-loop", "call-stack", "async", "concurrency", "single-threaded"],
    followUp: ["What is the difference between microtasks and macrotasks?", "What does `queueMicrotask()` do?"],
    related: ["B002", "B003"],
  },

  {
    id: "B002",
    file: "browser",
    tier: "midground",
    topic: "Event Loop",
    question: "What is the difference between microtasks and macrotasks?",
    answer: "Macrotasks (tasks): `setTimeout`, `setInterval`, `setImmediate`, I/O callbacks, UI events. Microtasks: `Promise.then/catch/finally`, `queueMicrotask()`, `MutationObserver`. After each macrotask completes, the browser drains the entire microtask queue before picking the next macrotask or rendering. Microtasks can create new microtasks — the queue keeps draining until empty.",
    quickAnswer: "Macrotasks: `setTimeout`, events, I/O. Microtasks: Promises, `queueMicrotask`. After each task → drain ALL microtasks → render → next task.",
    example: `setTimeout(() => console.log('macro 1'), 0);
setTimeout(() => console.log('macro 2'), 0);

Promise.resolve()
  .then(() => {
    console.log('micro 1');
    return Promise.resolve();
  })
  .then(() => console.log('micro 2'));

queueMicrotask(() => console.log('micro 3'));

// Output:
// micro 1
// micro 2
// micro 3
// macro 1
// macro 2`,
    output: `// After call stack clears:
// → microtask queue drains: micro 1, micro 2 (chained), micro 3
// → render opportunity (if any)
// → next macrotask: macro 1
// → microtask queue (empty)
// → next macrotask: macro 2`,
    explanation: "The microtask checkpoint runs after every task and after every microtask — meaning microtasks spawning microtasks will run to completion before any macrotask. This makes Promises predictably higher priority. `MutationObserver` is also a microtask — DOM mutation callbacks run before the next paint. `requestAnimationFrame` is neither — it runs before paint but after tasks/microtasks.",
    pitfall: "An infinite microtask loop (`.then` that always queues a new `.then`) starves the event loop entirely — no macrotasks, no rendering, browser freezes. Unlike `setInterval`, microtasks don't yield.",
    interviewerExpectation: {
      junior: "Know Promises are microtasks, `setTimeout` is a macrotask.",
      mid: "Predict output of mixed Promise/setTimeout code, explain drain order.",
      senior: "Discuss `MutationObserver` timing, `requestAnimationFrame` in the rendering pipeline, Node.js `process.nextTick` vs `setImmediate`.",
    },
    realWorldUse: "Debugging async execution order. React's `flushSync` vs batched state updates. Node.js I/O scheduling.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["microtask", "macrotask", "event-loop", "Promise", "setTimeout"],
    followUp: ["What happens if a microtask queues another microtask infinitely?", "Where does `requestAnimationFrame` fit in the event loop?"],
    related: ["B001", "B003"],
  },

  {
    id: "B003",
    file: "browser",
    tier: "midground",
    topic: "Event Loop",
    question: "What are Web Workers and when would you use them?",
    answer: "Web Workers run JavaScript on a separate thread, off the main thread. They have no access to the DOM but can run CPU-intensive code without blocking UI rendering. Communication via `postMessage` / `onmessage` — messages are serialized (structured clone). Types: Dedicated Workers (one page), Shared Workers (multiple pages), Service Workers (proxy/cache layer).",
    quickAnswer: "Web Workers = separate JS thread, no DOM access. Runs CPU work without blocking UI. Communicate via `postMessage`.",
    example: `// main.js
const worker = new Worker('worker.js');

worker.postMessage({ data: largeArray });  // serialized and sent

worker.onmessage = (e) => {
  console.log('result:', e.data);          // result from worker thread
};

// worker.js (runs on separate thread)
self.onmessage = (e) => {
  const result = heavyComputation(e.data.data); // doesn't block main thread
  self.postMessage(result);
};

// Transferable objects: zero-copy for ArrayBuffer
const buffer = new ArrayBuffer(1024 * 1024);
worker.postMessage({ buffer }, [buffer]); // transferred, not cloned
// buffer is now empty in main thread`,
    output: `// Without worker: heavyComputation blocks UI → jank, frozen scroll
// With worker: UI stays responsive while worker crunches numbers
// postMessage: structured clone = deep copy (arrays, objects, TypedArrays)
// Transferable: ArrayBuffer ownership transfers, no copy`,
    explanation: "The main thread handles rendering, user input, and JS execution — blocking it causes jank. Workers offload CPU-heavy tasks: image processing, cryptography, data parsing, physics simulations. `postMessage` serializes data via the structured clone algorithm (can handle complex objects, unlike JSON.stringify). Transferable objects (`ArrayBuffer`, `ImageBitmap`) move ownership to the worker — zero-copy, suitable for large data.",
    pitfall: "Workers can't access the DOM, `window`, or `document`. They have their own global scope (`self`). Spawning too many workers has overhead — they're threads, not free. Use a worker pool for repeated tasks.",
    interviewerExpectation: {
      junior: "Know Web Workers run on a separate thread and can't touch the DOM.",
      mid: "Implement a worker with `postMessage`, explain why transferables are faster.",
      senior: "Design a worker pool, use `SharedArrayBuffer` + `Atomics` for shared memory, discuss Comlink library for RPC-style worker communication.",
    },
    realWorldUse: "Image/video processing (Figma, Photoshop web), heavy data transforms, real-time data parsing. Vite and webpack use workers for build steps.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["Web-Workers", "threads", "postMessage", "concurrency", "off-main-thread"],
    followUp: ["What is a Shared Worker vs Dedicated Worker?", "What is a Transferable Object?"],
    related: ["B001", "B004"],
  },

  // ── HTTP & Networking ─────────────────────────────────────────────────────

  {
    id: "B004",
    file: "browser",
    tier: "surface",
    topic: "HTTP & Networking",
    question: "What are HTTP methods and what does each do?",
    answer: "GET: retrieve resource, idempotent, no body. POST: create resource, not idempotent, has body. PUT: replace entire resource, idempotent. PATCH: partial update, not necessarily idempotent. DELETE: remove resource, idempotent. HEAD: like GET but response has no body — used for metadata checks. OPTIONS: preflight for CORS, describes allowed methods.",
    quickAnswer: "GET=read, POST=create, PUT=replace, PATCH=update, DELETE=remove. Idempotent = same result on repeat calls.",
    example: `// GET: fetch resource (no body)
fetch('/api/users/1')                           // GET by default

// POST: create (body required)
fetch('/api/users', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Alice' }),
})

// PUT: full replace
fetch('/api/users/1', {
  method: 'PUT',
  body: JSON.stringify({ name: 'Alice', age: 30 }), // must send all fields
})

// PATCH: partial update
fetch('/api/users/1', {
  method: 'PATCH',
  body: JSON.stringify({ age: 31 }),  // only changed fields
})

// DELETE
fetch('/api/users/1', { method: 'DELETE' })`,
    output: `// Idempotent: GET /users/1 called 10 times → same result
// Non-idempotent: POST /users called 10 times → 10 new users
// Safe: GET, HEAD (no side effects)
// Unsafe: POST, PUT, PATCH, DELETE (cause state changes)`,
    explanation: "Idempotency matters for retry logic — if a PUT or DELETE request times out, it's safe to retry because the result is the same. POST is not idempotent — retrying may create duplicates (use idempotency keys for payments). REST conventions: plural nouns (`/users`), nested for ownership (`/users/1/posts`), methods map to CRUD. GraphQL uses POST for all operations — method semantics don't apply.",
    pitfall: "PUT must send the complete resource — omitting a field effectively deletes it. Use PATCH for partial updates. GET requests must never have side effects — caches and browsers may replay them.",
    interviewerExpectation: {
      junior: "Name methods and what each does.",
      mid: "Explain idempotency and safety, when to use PUT vs PATCH.",
      senior: "Design RESTful API, discuss idempotency keys for POST, HTTP method override headers, method tunneling.",
    },
    realWorldUse: "Every API. Next.js Route Handlers export `GET`, `POST`, etc. as named functions — method mapping is explicit.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["HTTP", "methods", "REST", "idempotent", "GET", "POST"],
    followUp: ["What is the difference between PUT and PATCH?", "What does idempotent mean?"],
    related: ["B005", "B006"],
  },

  {
    id: "B005",
    file: "browser",
    tier: "surface",
    topic: "HTTP & Networking",
    question: "What do HTTP status codes mean?",
    answer: "1xx: informational (100 Continue). 2xx: success — 200 OK, 201 Created, 204 No Content. 3xx: redirect — 301 Moved Permanently, 302 Found (temp), 304 Not Modified (cache valid). 4xx: client error — 400 Bad Request, 401 Unauthorized (not authenticated), 403 Forbidden (authenticated but no permission), 404 Not Found, 409 Conflict, 422 Unprocessable Entity. 5xx: server error — 500 Internal Server Error, 503 Service Unavailable.",
    quickAnswer: "2xx=success, 3xx=redirect, 4xx=client error, 5xx=server error. 401=not logged in, 403=logged in but no permission.",
    example: `// Common patterns
200 OK              // GET successful, body present
201 Created         // POST successful, resource created
204 No Content      // DELETE/PUT successful, no body

301 Moved Permanently  // SEO-safe redirect, browser caches it
302 Found              // Temp redirect (login → redirect after auth)
304 Not Modified       // Cache valid, no body sent

400 Bad Request        // Malformed request (validation error)
401 Unauthorized       // Missing/invalid auth token
403 Forbidden          // Auth valid but lacks permission
404 Not Found          // Resource doesn't exist
409 Conflict           // Duplicate resource (email already exists)
429 Too Many Requests  // Rate limited

500 Internal Server Error  // Unhandled exception
503 Service Unavailable    // Server down / overloaded`,
    output: `// 401 vs 403: both block access but different reason
// 401 → "Who are you? Log in first"
// 403 → "I know who you are. You can't do this."
// 304: server sends no body → browser uses cached version`,
    explanation: "The 401/403 distinction matters for UI: 401 → redirect to login, 403 → show 'Access Denied'. 204 should have no body — sending a body with 204 is invalid. 422 is preferred over 400 for validation errors in REST APIs (request was well-formed, but semantically invalid). 308 Permanent Redirect preserves the HTTP method (unlike 301 which converts to GET). Next.js uses `redirect()` for 302 and `permanentRedirect()` for 308.",
    pitfall: "Using 200 for all responses (including errors) with an `{ success: false }` body — makes error handling in clients impossible without inspecting the body. Always use correct status codes.",
    interviewerExpectation: {
      junior: "Know the 5 classes and common codes.",
      mid: "Distinguish 401 vs 403, 301 vs 302, 400 vs 422.",
      senior: "Choose codes for API design, discuss 304 caching flow, idempotency with 201 vs 200, REST vs GraphQL status code conventions.",
    },
    realWorldUse: "Every API. Next.js middleware and Route Handlers return status codes. Frontend error handling branches on status code.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Very High",
    tags: ["HTTP", "status-codes", "4xx", "5xx", "REST"],
    followUp: ["What is the difference between 401 and 403?", "When should you return 422 vs 400?"],
    related: ["B004", "B006"],
  },

  {
    id: "B006",
    file: "browser",
    tier: "midground",
    topic: "HTTP & Networking",
    question: "How does HTTP caching work? What are the key headers?",
    answer: "`Cache-Control` is the primary caching directive: `max-age=N` (cache for N seconds), `no-cache` (revalidate before using), `no-store` (never cache), `public`/`private` (shared vs browser-only), `s-maxage` (CDN override). `ETag` + `If-None-Match` for content-based revalidation. `Last-Modified` + `If-Modified-Since` for time-based. On match: server returns 304 Not Modified, browser uses cached copy.",
    quickAnswer: "`Cache-Control: max-age=N` = cache N seconds. `no-cache` = always revalidate. `no-store` = never cache. ETag enables conditional requests → 304.",
    example: `// Server response headers
Cache-Control: public, max-age=31536000, immutable
// CDN + browser caches for 1 year. "immutable" = don't revalidate.
// Use for content-hashed assets (bundle.a1b2c3.js)

Cache-Control: no-cache
// Must revalidate with server before using cached copy
// Use for HTML pages that must show fresh data

Cache-Control: no-store
// Never cache at all — sensitive data (banking, auth pages)

ETag: "abc123"
// Subsequent request:
If-None-Match: "abc123"
// Server: content unchanged → 304 Not Modified (no body)
// Server: content changed → 200 OK (new body + new ETag)

// Stale-while-revalidate
Cache-Control: max-age=60, stale-while-revalidate=300
// Serve from cache for 60s. Between 60–300s: serve stale + revalidate in background.`,
    output: `// max-age=31536000 + immutable: 1 year cache, never checked again
// no-cache: fast (304 skip download) but always a round trip
// no-store: always full request, no storage
// 304: headers only, no body → saves bandwidth`,
    explanation: "The canonical caching strategy: HTML with `no-cache` (always fresh structure), static assets (JS/CSS/images) with long `max-age` + content hash in filename (cache busting via new filename). Next.js does this automatically — `_next/static/` assets get `max-age=31536000, immutable`. `stale-while-revalidate` enables background refresh without making users wait for fresh content — popularized by SWR and Next.js data fetching.",
    pitfall: "`no-cache` does NOT mean 'don't cache' — it means 'cache but always revalidate'. Use `no-store` if you truly don't want caching. Sending `Cache-Control: max-age=0` is effectively the same as `no-cache`.",
    interviewerExpectation: {
      junior: "Know Cache-Control exists, what max-age and no-store do.",
      mid: "Design caching strategy for HTML vs static assets, explain ETag flow.",
      senior: "Tune `stale-while-revalidate`, CDN purge strategies, Vary header for content negotiation caching, cache poisoning risks.",
    },
    realWorldUse: "Performance optimization. Next.js App Router `revalidate` export maps to cache headers. CDN cache strategy directly affects TTFB and cost.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["HTTP-caching", "Cache-Control", "ETag", "304", "performance"],
    followUp: ["What is the difference between `no-cache` and `no-store`?", "How does `stale-while-revalidate` work?"],
    related: ["B005", "B007"],
  },

  {
    id: "B007",
    file: "browser",
    tier: "surface",
    topic: "HTTP & Networking",
    question: "What is the difference between HTTP/1.1, HTTP/2, and HTTP/3?",
    answer: "HTTP/1.1: one request per TCP connection (unless keep-alive), head-of-line blocking, text-based. HTTP/2: multiplexing multiple requests over one TCP connection, binary protocol, header compression (HPACK), server push. HTTP/3: HTTP/2 semantics over QUIC (UDP-based), eliminates TCP head-of-line blocking, faster connection setup, better on lossy networks (mobile).",
    quickAnswer: "HTTP/1.1 = one at a time per connection. HTTP/2 = multiplexed over one TCP (no blocking). HTTP/3 = same but over QUIC/UDP, faster mobile.",
    example: `// HTTP/1.1 problem: 6 connections max, requests queue
GET /script.js    ← must wait for previous request
GET /style.css    ← must wait
GET /image.jpg    ← must wait

// HTTP/2: all over one TCP connection, no waiting
GET /script.js  ─┐
GET /style.css  ─┤  ← same connection, parallel
GET /image.jpg  ─┘

// Server Push (HTTP/2): server proactively sends assets
// Client: GET /page.html
// Server: here's page.html AND script.js AND style.css
//         (before client knows it needs them)

// HTTP/3: QUIC eliminates TCP head-of-line blocking
// One lost packet in HTTP/2 TCP = ALL streams blocked
// One lost packet in HTTP/3 QUIC = only that stream blocked`,
    output: `// HTTP/2 adoption: >65% of web traffic (2024)
// HTTP/3 adoption: >30%, Cloudflare + CDNs default to HTTP/3
// Next.js on Vercel: HTTP/2 default, HTTP/3 on supporting edge nodes`,
    explanation: "HTTP/1.1's head-of-line blocking drove the 'spriting, bundling, domain sharding' era — workarounds no longer needed with HTTP/2. HTTP/2 server push was rarely used correctly (pushed things browser already cached) and HTTP/3 removed it. QUIC runs over UDP, establishing connections with fewer round trips (0-RTT on reconnect). This matters most for users on mobile with packet loss.",
    pitfall: "HTTP/2 multiplexing reduces the value of JS bundle splitting in some cases — many small files are fine over HTTP/2. But bundling still helps due to parse/execute overhead, so don't over-split.",
    interviewerExpectation: {
      junior: "Know HTTP/2 enables parallel requests over one connection.",
      mid: "Explain head-of-line blocking, why HTTP/2 reduced the need for bundling.",
      senior: "Discuss QUIC, 0-RTT, HTTP/3 deployment, how CDNs negotiate versions, impact on Next.js loading strategy.",
    },
    realWorldUse: "Performance optimization decisions (how aggressively to bundle, how many domains to use). Vercel, Cloudflare deploy HTTP/3 by default.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["HTTP2", "HTTP3", "QUIC", "multiplexing", "performance", "networking"],
    followUp: ["What is head-of-line blocking?", "What is QUIC and why does HTTP/3 use UDP?"],
    related: ["B004", "B006"],
  },

  // ── Browser Rendering ─────────────────────────────────────────────────────

  {
    id: "B008",
    file: "browser",
    tier: "midground",
    topic: "Browser Rendering",
    question: "How does the browser render a webpage from URL to pixels?",
    answer: "1) DNS lookup → IP. 2) TCP + TLS handshake. 3) HTTP request → HTML response. 4) Parse HTML → DOM. 5) Parse CSS → CSSOM. 6) Combine → Render Tree (visible nodes only). 7) Layout (compute positions/sizes). 8) Paint (rasterize layers). 9) Composite (GPU merges layers → pixels). JS can block parsing (unless `defer`/`async`). CSS blocks rendering. Images/fonts load asynchronously.",
    quickAnswer: "DNS → TCP/TLS → HTML → DOM + CSSOM → Render Tree → Layout → Paint → Composite. JS blocks parsing, CSS blocks rendering.",
    example: `// Navigation timeline
performance.getEntriesByType('navigation')[0]

// Key metrics exposed:
{
  domainLookupStart: 10,    // DNS start
  domainLookupEnd: 45,      // DNS done
  connectStart: 45,         // TCP start
  secureConnectionStart: 60, // TLS start
  connectEnd: 120,          // connected
  requestStart: 121,        // first byte request sent
  responseStart: 310,       // TTFB - first byte received
  responseEnd: 450,         // full response
  domContentLoadedEventEnd: 520, // DOM parsed + deferred scripts done
  loadEventEnd: 890,        // all resources loaded
}`,
    output: `// TTFB (responseStart): network + server processing time
// FCP (First Contentful Paint): first text/image rendered
// LCP (Largest Contentful Paint): largest element painted
// CLS (Cumulative Layout Shift): total unexpected layout shifts
// INP (Interaction to Next Paint): replaced FID as responsiveness metric`,
    explanation: "Each step has optimization opportunities: DNS prefetch cuts DNS time, TLS session resumption cuts handshake, HTTP/2 cuts connection overhead, server-side rendering sends useful HTML immediately, preloading cuts resource discovery time, `defer` cuts parser blocking, critical CSS inlining cuts render blocking. The browser pipelines where it can — HTML parsing happens as the response streams in, not after it's fully received.",
    pitfall: "Misidentifying the bottleneck. Slow TTFB = server issue (database, cold start). Fast TTFB but slow LCP = render-blocking resources or large images. Measure before optimizing.",
    interviewerExpectation: {
      junior: "Describe the steps at a high level.",
      mid: "Name where JS and CSS can block, relate to FCP/LCP metrics.",
      senior: "Optimize each step (preconnect, critical CSS, streaming SSR, image optimization), interpret `performance.getEntriesByType('navigation')`.",
    },
    realWorldUse: "Performance debugging. Next.js optimizes the render pipeline (server streaming, automatic image optimization, font inlining).",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["browser-rendering", "critical-rendering-path", "DNS", "TCP", "TTFB", "LCP"],
    followUp: ["What is TTFB?", "What is the Largest Contentful Paint (LCP)?"],
    related: ["B009", "B010"],
  },

  {
    id: "B009",
    file: "browser",
    tier: "surface",
    topic: "Browser Rendering",
    question: "What are Core Web Vitals?",
    answer: "Core Web Vitals are Google's metrics for page experience, used in search ranking. LCP (Largest Contentful Paint): loading — time until largest image/text block renders. INP (Interaction to Next Paint): responsiveness — 75th percentile interaction delay. CLS (Cumulative Layout Shift): visual stability — unexpected layout shifts. Good thresholds: LCP < 2.5s, INP < 200ms, CLS < 0.1.",
    quickAnswer: "LCP < 2.5s (loading). INP < 200ms (responsiveness). CLS < 0.1 (stability). Google ranking signals. Measure with Lighthouse or `web-vitals` library.",
    example: `import { onLCP, onINP, onCLS } from 'web-vitals';

// Measure and report
onLCP((metric) => {
  console.log('LCP:', metric.value); // ms
  // metric.rating: 'good' | 'needs-improvement' | 'poor'
});

onCLS((metric) => {
  console.log('CLS:', metric.value); // score (no units)
});

onINP((metric) => {
  console.log('INP:', metric.value); // ms, worst interaction p75
});

// LCP common culprits:
// - Large unoptimized hero image
// - Render-blocking CSS/JS
// - Slow server (high TTFB)

// CLS common culprits:
// - Images without width/height attributes (shifts on load)
// - Dynamic content injected above existing content
// - Web fonts causing FOUT/FOIT`,
    output: `// LCP element: largest text block or image above the fold
// CLS: score = impact_fraction × distance_fraction per shift, sum all
// INP: 98th percentile (or p75) of all interaction durations during visit
// FID (First Input Delay) → replaced by INP in March 2024`,
    explanation: "CLS is uniquely non-obvious — it penalizes layout shifts, not just content that loads late. Always set explicit `width` and `height` on images and `<iframe>` so the browser reserves space before loading. `aspect-ratio` CSS also works. Dynamic content (ads, banners) injected above existing content causes CLS — use reserved space or insert at bottom only. INP replaced FID in 2024 because FID only measured first interaction; INP measures all interactions throughout the visit.",
    pitfall: "Images without explicit dimensions are a top CLS cause — the browser doesn't know how tall they'll be until loaded, causing everything below to jump. Always set `width`/`height` or CSS `aspect-ratio`.",
    interviewerExpectation: {
      junior: "Name the three metrics and what they measure.",
      mid: "Know the good thresholds, common causes of poor scores.",
      senior: "Audit and improve CWV: LCP via preload+image optimization, CLS via dimension reservation, INP via long-task breaking with `scheduler.yield()`.",
    },
    realWorldUse: "Next.js `<Image>` automatically handles LCP and CLS for images. Lighthouse and Google Search Console report CWV scores.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["Core-Web-Vitals", "LCP", "CLS", "INP", "performance", "SEO"],
    followUp: ["What replaced FID in Core Web Vitals?", "How do you fix a poor CLS score?"],
    related: ["B008", "B010"],
  },

  {
    id: "B010",
    file: "browser",
    tier: "midground",
    topic: "Browser Rendering",
    question: "What is reflow (layout) and repaint, and how do you avoid them?",
    answer: "Reflow (layout): browser recalculates element sizes and positions — triggered by geometry changes (width, height, padding, position, font-size, adding/removing elements). Repaint: browser re-fills pixels — triggered by visual changes that don't affect geometry (color, background, box-shadow). Reflow always triggers repaint. Reading layout properties (offsetWidth, getBoundingClientRect) forces synchronous reflow. Avoid layout thrashing — the loop of read/write/read/write.",
    quickAnswer: "Reflow = geometry recalc (expensive). Repaint = pixel refill (cheaper). Reading layout props forces sync reflow. Batch DOM writes, read all at once.",
    example: `// Layout thrashing: read-write-read-write forces multiple reflows
const boxes = document.querySelectorAll('.box');
boxes.forEach(box => {
  const width = box.offsetWidth;          // FORCES REFLOW
  box.style.width = (width * 2) + 'px';  // INVALIDATES LAYOUT
  // next iteration: offsetWidth forces reflow again → thrashing
});

// Fix: batch reads, then batch writes
const widths = Array.from(boxes).map(b => b.offsetWidth); // all reads
boxes.forEach((box, i) => {
  box.style.width = (widths[i] * 2) + 'px'; // all writes
});

// Better: use requestAnimationFrame or CSS transitions
// Best: use transform (compositor-only, no reflow, no repaint)
boxes.forEach(box => {
  box.style.transform = 'scaleX(2)'; // no reflow, no repaint
});`,
    output: `// Layout-triggering reads: offsetWidth/Height, clientWidth/Height,
// scrollTop, getBoundingClientRect(), getComputedStyle()
// All force synchronous layout flush before returning value
// FastDOM library batches reads/writes to prevent thrashing`,
    explanation: "Browsers batch DOM mutations and delay layout recalculation until needed. Forcing a layout read after a write flushes the pending mutations synchronously — if inside a loop, this creates a 'layout thrashing' pattern where every iteration triggers a full reflow. Modern frameworks (React) mitigate this via virtual DOM and batched updates. `ResizeObserver` is the async alternative to reading dimensions — its callback fires after layout, preventing thrashing.",
    pitfall: "Using `getComputedStyle()` inside an animation loop forces reflow on every frame. Store the value outside the loop or use CSS variables instead.",
    interviewerExpectation: {
      junior: "Know reflow is expensive and triggered by geometry changes.",
      mid: "Identify layout thrashing, fix by batching reads/writes.",
      senior: "Use `will-change`, `contain: strict`, `ResizeObserver` for async reads, discuss React's batching as an implicit protection.",
    },
    realWorldUse: "Performance debugging in complex UIs. React's virtual DOM exists partly to minimize raw DOM mutations. FastDOM library used in performance-critical vanilla JS.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["reflow", "repaint", "layout-thrashing", "performance", "DOM"],
    followUp: ["What properties trigger reflow?", "What is FastDOM?"],
    related: ["B008", "B009"],
  },

  // ── Service Workers ───────────────────────────────────────────────────────

  {
    id: "B011",
    file: "browser",
    tier: "midground",
    topic: "Service Workers",
    question: "What is a Service Worker and what can it do?",
    answer: "A Service Worker is a script that runs in the background, separate from the web page — a programmable network proxy. Capabilities: intercept and respond to network requests, cache assets for offline support, enable push notifications, enable background sync. It runs on a separate thread (no DOM access), survives page close, requires HTTPS. Lifecycle: register → install → activate → fetch events.",
    quickAnswer: "Service Worker = background script between page and network. Intercepts requests, enables offline caching, push notifications. Requires HTTPS.",
    example: `// Registration (in main page)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// sw.js — install: cache core assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('v1').then(cache =>
      cache.addAll(['/index.html', '/app.js', '/style.css'])
    )
  );
});

// sw.js — fetch: cache-first strategy
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      return cached || fetch(e.request).then(response => {
        const clone = response.clone();
        caches.open('v1').then(c => c.put(e.request, clone));
        return response;
      });
    })
  );
});`,
    output: `// Strategies: cache-first (offline), network-first (fresh data),
// stale-while-revalidate (fast + fresh), network-only, cache-only
// Workbox (Google) abstracts these strategies
// Next.js: @ducanh2912/next-pwa wraps Workbox for App Router`,
    explanation: "Service Workers enable Progressive Web Apps (PWAs) — apps that work offline and install on the home screen. The install event is the ideal time to precache core assets. The fetch event intercepts every network request — you choose the strategy per resource type: static assets use cache-first, API calls use network-first or stale-while-revalidate. After registration, the Service Worker doesn't control the page until the user navigates again (or `clients.claim()` is called).",
    pitfall: "Service Workers are sticky — a registered SW continues serving cached responses even after a buggy deployment. Always version your cache (`caches.open('v2')`) and delete old caches in the `activate` event. Not doing this causes users to get stale assets indefinitely.",
    interviewerExpectation: {
      junior: "Know Service Workers enable offline capability and run in the background.",
      mid: "Implement install + fetch lifecycle, explain caching strategies.",
      senior: "Design a multi-strategy SW (cache-first for assets, stale-while-revalidate for API), handle cache versioning and cleanup, discuss Background Sync API.",
    },
    realWorldUse: "PWAs, offline-first apps, pre-caching for instant subsequent loads. Workbox is the standard abstraction. Next.js PWA plugins use it.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["service-worker", "offline", "PWA", "caching", "fetch-interceptor"],
    followUp: ["What is the difference between a Service Worker and a Web Worker?", "What is Workbox?"],
    related: ["B003", "B006"],
  },

  // ── Security ──────────────────────────────────────────────────────────────

  {
    id: "B012",
    file: "browser",
    tier: "midground",
    topic: "Security",
    question: "What is Cross-Site Scripting (XSS) and how do you prevent it?",
    answer: "XSS is an attack where malicious scripts are injected into a trusted website and executed in victims' browsers. Three types: Stored (saved in DB, served to all users), Reflected (in URL parameter, executed on load), DOM-based (manipulates DOM client-side). Prevention: escape output, use `textContent` not `innerHTML` for user data, CSP headers, HttpOnly cookies, validate input server-side.",
    quickAnswer: "XSS = injected scripts execute in browser. Prevent: escape output, `textContent` not `innerHTML`, CSP headers, HttpOnly cookies.",
    example: `// Vulnerable: innerHTML with user data
element.innerHTML = userInput;
// If userInput = '<script>steal(document.cookie)</script>' → executes

// Safe: textContent escapes HTML
element.textContent = userInput;
// Renders '<script>steal(...)</script>' as visible text, not executed

// Safe: React JSX auto-escapes (default)
<div>{userInput}</div>  // safe — React escapes

// Dangerous: React escape hatch
<div dangerouslySetInnerHTML={{ __html: userInput }} />  // XSS risk

// Server-side: sanitize with DOMPurify before storing/rendering HTML
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userInput);
element.innerHTML = clean;  // now safe

// CSP header blocks inline script execution
Content-Security-Policy: script-src 'self' 'nonce-abc123'`,
    output: `// Stored XSS: attacker posts comment with <script> → all users affected
// Reflected XSS: link with ?name=<script> → victim clicks → executes
// DOM XSS: client-side reads location.hash and sets innerHTML → executes
// CSP: last-defense fallback even if output escaping missed a path`,
    explanation: "React's JSX auto-escaping makes stored/reflected XSS much harder for React apps. The escape hatch `dangerouslySetInnerHTML` bypasses this — its name is intentional. Template literals in JS (`\`Hello ${name}\``) do not escape HTML — don't use them to build HTML strings. `HttpOnly` cookies prevent token theft via XSS — if an attacker runs `document.cookie`, HttpOnly cookies are invisible to JS.",
    pitfall: "Thinking frameworks prevent all XSS. React escapes JSX expressions but: `dangerouslySetInnerHTML` is unsafe, `href={userUrl}` can have `javascript:` URLs, `eval(userCode)` executes arbitrary code. Defense-in-depth: escape + CSP + HttpOnly cookies.",
    interviewerExpectation: {
      junior: "Know XSS is injected script execution, that `textContent` is safe.",
      mid: "Identify vulnerable code, explain React's auto-escaping and its limits.",
      senior: "Design XSS defense: input validation, output encoding, CSP with nonces, HttpOnly cookies, sanitization libraries.",
    },
    realWorldUse: "Every web app with user-generated content. OWASP Top 10 #3. Security audits check for innerHTML usage, dangerouslySetInnerHTML, and CSP headers.",
    estimatedTime: "3–4 min",
    interviewFrequency: "Very High",
    tags: ["XSS", "security", "innerHTML", "CSP", "injection"],
    followUp: ["What is the difference between stored and reflected XSS?", "How does CSP mitigate XSS?"],
    related: ["B013", "B006"],
  },

  {
    id: "B013",
    file: "browser",
    tier: "midground",
    topic: "Security",
    question: "What is CSRF and how do you prevent it?",
    answer: "CSRF (Cross-Site Request Forgery) tricks authenticated users into making unintended requests to sites they're logged into. Attacker's site sends a form POST to bank.com — the browser automatically includes the bank.com cookie. Prevention: CSRF tokens (server generates unique per-request token, client must send it back), `SameSite` cookie attribute (`Strict` or `Lax`), `Origin`/`Referer` header checks.",
    quickAnswer: "CSRF = attacker tricks browser to send authenticated requests. Prevent: `SameSite=Strict` cookie, CSRF tokens in forms/headers.",
    example: `// Attack: victim visits evil.com which has:
<form action="https://bank.com/transfer" method="POST">
  <input name="amount" value="10000" />
  <input name="to" value="attacker-account" />
</form>
<script>document.forms[0].submit()</script>
// Browser sends POST with bank.com cookies — CSRF!

// Prevention 1: SameSite cookie (most effective modern defense)
Set-Cookie: session=abc; SameSite=Strict; Secure; HttpOnly
// SameSite=Strict: cookie NOT sent on cross-site requests
// SameSite=Lax: sent on top-level navigations (GET), not form POST

// Prevention 2: CSRF token in form/header
// Server generates unique token per session
<input type="hidden" name="csrf_token" value="randomToken123" />
// Server validates token matches session → rejects if missing/wrong

// Prevention 3: Custom header (same-origin only can set it)
fetch('/api/transfer', {
  method: 'POST',
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
  // Attacker's form can't set custom headers
})`,
    output: `// SameSite=Strict: no cookie on any cross-site request (forms, images, links)
// SameSite=Lax: cookie sent on top-level navigation GET (link click) only
// SameSite=None: must pair with Secure — cookies sent cross-site (third-party)
// Modern recommendation: SameSite=Lax or Strict replaces most CSRF tokens`,
    explanation: "CSRF exploits the browser's automatic cookie attachment to requests. The `SameSite` attribute is the modern primary defense — `Lax` is Chrome's default for cookies without `SameSite` set. CSRF tokens remain important for older browsers and defense-in-depth. Note: CSRF attacks only send requests with cookies — they can't read responses (due to same-origin policy). XSS can bypass CSRF protections by reading the token from the page.",
    pitfall: "CSRF tokens stored in cookies provide no protection — the attacker's form submission will include the CSRF cookie too. The token must be in a custom header or hidden form field that cross-origin requests can't set.",
    interviewerExpectation: {
      junior: "Describe what CSRF is — attacker tricks browser to send auth'd request.",
      mid: "Explain SameSite cookie, CSRF token pattern.",
      senior: "Design defense in depth: SameSite + token + Origin check, distinguish from XSS interactions, discuss double-submit cookie pattern.",
    },
    realWorldUse: "All authenticated web apps with state-changing forms. Next.js Server Actions handle CSRF automatically. Express/Rails/Django include CSRF middleware.",
    estimatedTime: "3–4 min",
    interviewFrequency: "High",
    tags: ["CSRF", "security", "SameSite", "cookies", "tokens"],
    followUp: ["What is the difference between CSRF and XSS?", "What does `SameSite=Lax` do?"],
    related: ["B012", "B006"],
  },

  // ── fetch & Networking APIs ───────────────────────────────────────────────

  {
    id: "B014",
    file: "browser",
    tier: "surface",
    topic: "Fetch API",
    question: "How does the Fetch API work and how does it differ from XMLHttpRequest?",
    answer: "Fetch is a Promise-based HTTP API replacing `XMLHttpRequest`. Key differences: Fetch returns a Promise (no callbacks), uses `Response` object (body is a stream, not auto-parsed), never rejects on HTTP errors (4xx/5xx — must check `response.ok`), doesn't send cookies by default (need `credentials: 'include'`). XHR: callback-based, auto-parses based on `responseType`, sends cookies by default, has upload progress events.",
    quickAnswer: "Fetch = Promise-based, readable streams, no auto-parse. XHR = callback-based, auto-parse, cookies by default. Fetch won't reject on 4xx — check `response.ok`.",
    example: `// Fetch — correct error handling
async function getData(url) {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',           // send cookies
    headers: { 'Accept': 'application/json' },
    signal: AbortController.signal,   // cancel support
  });

  if (!response.ok) {                  // 4xx/5xx won't throw!
    throw new Error(\`HTTP \${response.status}\`);
  }

  return response.json();             // parse body (streams it)
}

// vs XHR (old way)
const xhr = new XMLHttpRequest();
xhr.open('GET', url);
xhr.responseType = 'json';
xhr.onload = () => {
  if (xhr.status === 200) callback(xhr.response);
};
xhr.onerror = () => callback(new Error('Network error'));
xhr.send();`,
    output: `// fetch('/bad-url') → Promise rejects (network failure)
// fetch('/api/error') returning 500 → Promise RESOLVES (response.ok = false)
// response.json() → Promise<T>, parses JSON body
// response.text() → Promise<string>
// response.blob() → Promise<Blob> (for files/images)`,
    explanation: "Fetch's most surprising behavior: it only rejects on network errors (DNS failure, no internet), not on HTTP error responses. A 404 or 500 response resolves the Promise — you must check `response.ok` or `response.status`. The body is a ReadableStream — you can only consume it once. `response.json()` and `response.text()` both return Promises. `AbortController` cancels in-flight requests — essential for cleanup in React `useEffect`.",
    pitfall: "Not checking `response.ok` means silent failures — your code receives `undefined` after calling `.json()` on an error HTML response (which fails to parse as JSON). Always check `response.ok` before consuming the body.",
    interviewerExpectation: {
      junior: "Know Fetch is Promise-based, must parse body separately.",
      mid: "Handle errors correctly, add credentials, cancel with AbortController.",
      senior: "Stream response body for large data, implement retry logic, use Fetch in Next.js server components with extended cache options.",
    },
    realWorldUse: "Every data request. Next.js extends the native `fetch` with cache/revalidate options. React Query/SWR wrap fetch with caching and error handling.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["Fetch", "XMLHttpRequest", "Promise", "HTTP", "AbortController"],
    followUp: ["Why doesn't `fetch` reject on a 404 response?", "How do you cancel a fetch request?"],
    related: ["B004", "B005"],
  },

  {
    id: "B015",
    file: "browser",
    tier: "midground",
    topic: "Fetch API",
    question: "What is `AbortController` and when do you use it?",
    answer: "`AbortController` is a browser API for cancelling fetch requests, event listeners, and async operations. It has an `abort()` method and a `signal` property. The signal is passed to `fetch()` — when `abort()` is called, the fetch rejects with an `AbortError`. Critical for React `useEffect` cleanup: cancel in-flight requests when component unmounts to prevent state updates on unmounted components.",
    quickAnswer: "`AbortController` cancels fetch in flight. Pass `signal` to fetch, call `abort()` to cancel. Essential for React useEffect cleanup.",
    example: `// React: cancel fetch on unmount
useEffect(() => {
  const controller = new AbortController();

  async function loadData() {
    try {
      const response = await fetch('/api/data', {
        signal: controller.signal,  // link to controller
      });
      if (response.ok) {
        const data = await response.json();
        setData(data);
      }
    } catch (err) {
      if (err.name === 'AbortError') return; // cancelled, ignore
      setError(err);
    }
  }

  loadData();

  return () => controller.abort(); // cleanup on unmount
}, []);

// Cancel after timeout
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000); // 5s timeout
const res = await fetch(url, { signal: controller.signal });`,
    output: `// Component unmounts while fetch in progress:
// → controller.abort() called in cleanup
// → fetch rejects with AbortError
// → catch block checks err.name === 'AbortError' → returns
// → no setState on unmounted component → no warning`,
    explanation: "`AbortController` solves the classic 'can't perform state update on unmounted component' React warning. Without it, a slow fetch completing after navigation causes errors or stale state updates. The `signal` can be shared across multiple `fetch` calls — one `abort()` cancels all of them. `AbortSignal.timeout(ms)` is a newer convenience API that creates an auto-cancelling signal without needing an explicit controller.",
    pitfall: "Forgetting to check `err.name === 'AbortError'` in the catch block means treating normal cleanup as an error. AbortError should be silently ignored — it's intentional.",
    interviewerExpectation: {
      junior: "Know AbortController cancels fetch requests.",
      mid: "Use it in React useEffect cleanup correctly.",
      senior: "Cancel multiple parallel fetches with one signal, use `AbortSignal.timeout()`, discuss `AbortSignal.any()` for combining signals.",
    },
    realWorldUse: "Every useEffect with fetch. React Query handles this automatically. Essential for search-as-you-type, route transitions with in-flight requests.",
    estimatedTime: "2–3 min",
    interviewFrequency: "High",
    tags: ["AbortController", "fetch", "cleanup", "React", "useEffect"],
    followUp: ["How do you add a timeout to a fetch request?", "What is `AbortSignal.timeout()`?"],
    related: ["B014"],
  },

  {
    id: "B016",
    file: "browser",
    tier: "midground",
    topic: "Web APIs",
    question: "What are WebSockets and when do you use them over HTTP?",
    answer: "WebSockets provide a persistent, full-duplex communication channel over a single TCP connection. Unlike HTTP (request/response), WebSockets allow the server to push data to the client at any time. Use when: real-time bi-directional data needed (chat, live scores, collaborative editing, trading dashboards). Use HTTP when: data only needed on-demand, or Server-Sent Events sufficient (server push only).",
    quickAnswer: "WebSockets = persistent connection, bi-directional. Server can push anytime. Use for real-time: chat, live data, collaboration. HTTP = request/response only.",
    example: `// Client
const ws = new WebSocket('wss://api.example.com/live');

ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'subscribe', channel: 'prices' }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  updateUI(data);
};

ws.onerror = (error) => console.error('WS error:', error);
ws.onclose = (event) => {
  // event.code: 1000 = normal, 1006 = abnormal
  if (event.code !== 1000) reconnect();
};

// Server (Node.js with ws library)
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({ type: 'connected' }));
  socket.on('message', (data) => {
    // broadcast to all clients
    wss.clients.forEach(client => client.send(data));
  });
});`,
    output: `// HTTP: client asks → server answers → connection closes
// WebSocket: handshake via HTTP upgrade → persistent TCP → both sides push
// ws:// = unencrypted, wss:// = TLS (required in production)
// Heartbeat: ping/pong every N seconds to detect dead connections`,
    explanation: "WebSocket starts with an HTTP handshake (`Upgrade: websocket` header), then the connection is 'upgraded' to the WebSocket protocol. After that, frames flow freely in both directions. Server-Sent Events (SSE) is a lighter alternative when only server-to-client push is needed (no client-to-server messages needed after setup) — it's HTTP-based, easier to deploy through proxies, and automatically reconnects. Use SSE for live feeds/notifications; WebSocket for interactive real-time apps.",
    pitfall: "WebSocket connections don't automatically reconnect on drop — implement exponential backoff retry logic. Many proxies/firewalls close idle connections — implement heartbeat ping/pong.",
    interviewerExpectation: {
      junior: "Know WebSockets enable real-time bidirectional communication.",
      mid: "Implement basic WS client with reconnect, distinguish WS vs SSE vs polling.",
      senior: "Design scalable WS with pub/sub (Redis), horizontal scaling with sticky sessions or message broker, discuss Socket.io as abstraction.",
    },
    realWorldUse: "Chat apps, live dashboards, collaborative tools (Figma, Notion), multiplayer games, live trading. Socket.io abstracts WS with fallbacks.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["WebSocket", "real-time", "SSE", "bidirectional", "networking"],
    followUp: ["What is the difference between WebSockets and Server-Sent Events?", "How do you scale WebSockets horizontally?"],
    related: ["B004", "B014"],
  },

  // ── Storage ───────────────────────────────────────────────────────────────

  {
    id: "B017",
    file: "browser",
    tier: "midground",
    topic: "Storage APIs",
    question: "What is IndexedDB and when would you use it over localStorage?",
    answer: "IndexedDB is a browser database for structured data — supports indexes, transactions, cursors. Stores JS objects, files, Blobs, `ArrayBuffer`. Async (doesn't block main thread). No size limit beyond disk space (compared to localStorage's ~5MB). Use when: need to store large amounts of data, need queries/indexes, storing files offline, need async non-blocking storage.",
    quickAnswer: "IndexedDB = browser NoSQL DB. Async, handles large data, indexes, transactions. localStorage = sync, 5MB, strings only. Use IndexedDB for large/complex offline data.",
    example: `// Modern API via idb library (wraps IndexedDB in Promises)
import { openDB } from 'idb';

const db = await openDB('my-store', 1, {
  upgrade(db) {
    const store = db.createObjectStore('articles', { keyPath: 'id' });
    store.createIndex('by-date', 'publishedAt'); // queryable
  },
});

// Write
await db.put('articles', {
  id: 'abc',
  title: 'Closures',
  publishedAt: new Date(),
  content: '...',  // can store large content
});

// Read
const article = await db.get('articles', 'abc');

// Query via index
const recent = await db.getAllFromIndex(
  'articles', 'by-date',
  IDBKeyRange.lowerBound(new Date(Date.now() - 7 * 86400000))
);`,
    output: `// localStorage: synchronous, blocks main thread, 5MB limit, strings only
// IndexedDB: async, non-blocking, gigabytes, structured data, queryable
// sessionStorage: same as localStorage but tab-scoped
// Cache API (Service Worker): HTTP response objects, for caching network requests`,
    explanation: "Raw IndexedDB API is notoriously verbose — the `idb` library by Jake Archibald wraps it in a clean Promise API. IndexedDB is the right choice for offline-first apps (PWAs), apps that store user-generated content locally, or any data that exceeds localStorage's 5MB limit. The Cache API (distinct from IndexedDB) is specifically for caching network responses in Service Workers — wrong to use it for application data.",
    pitfall: "IndexedDB transactions auto-commit when no further requests are made. Don't use `await` in the middle of a transaction without using the `idb` library — the transaction will commit before the awaited Promise resolves.",
    interviewerExpectation: {
      junior: "Know IndexedDB exists for large data, that localStorage has a 5MB limit.",
      mid: "Implement basic CRUD with `idb`, explain async vs sync difference.",
      senior: "Design offline-first data sync strategy (IndexedDB + background sync), discuss storage quotas (`navigator.storage.estimate()`), eviction policies.",
    },
    realWorldUse: "PWAs with offline data, draft/autosave features, client-side search indexes, Figma offline canvas storage.",
    estimatedTime: "3 min",
    interviewFrequency: "Low",
    tags: ["IndexedDB", "storage", "offline", "PWA", "database"],
    followUp: ["What is the difference between IndexedDB and the Cache API?", "What is `navigator.storage.estimate()`?"],
    related: ["B011", "B006"],
  },

  // ── URL & Navigation ──────────────────────────────────────────────────────

  {
    id: "B018",
    file: "browser",
    tier: "surface",
    topic: "URL & Navigation",
    question: "What is the difference between `window.location` and the `History API`?",
    answer: "`window.location` gives the current URL and can navigate (`.href = url` causes full page load, `.replace(url)` navigates without adding to history, `.reload()` refreshes). The History API (`pushState`, `replaceState`, `popstate` event) allows SPAs to change the URL without a page load, enabling client-side routing. `pushState` adds to history; `replaceState` replaces current entry.",
    quickAnswer: "`location.href = url` = full page load. `history.pushState(state, '', url)` = URL changes, no reload, SPA routing. `popstate` fires on back/forward.",
    example: `// Full page navigation
window.location.href = '/new-page';      // navigates (full load)
window.location.replace('/login');       // no history entry added
window.location.reload();               // refresh

// History API: SPA routing (no page load)
history.pushState({ page: 'about' }, '', '/about');  // URL changes silently
history.replaceState({}, '', '/home');               // replaces current
history.back();                                      // go back
history.go(-2);                                      // go 2 steps back

// Listen for back/forward button
window.addEventListener('popstate', (event) => {
  console.log('navigated to:', location.pathname);
  console.log('state:', event.state);  // from pushState
  renderPage(location.pathname);       // update UI
});

// Modern: Navigation API (Chrome 102+)
navigation.navigate('/dashboard', { state: { from: 'home' } });`,
    output: `// pushState: no network request, URL changes, history entry added
// popstate: fires when user clicks back/forward, NOT when pushState is called
// React Router, Next.js router use pushState/replaceState internally
// location.hash = '#section' → doesn't trigger page load, no popstate`,
    explanation: "SPAs like React apps use the History API to simulate navigation. React Router calls `history.pushState` on `<Link>` clicks, updates the URL, and re-renders the matching component — no network request. The `popstate` event fires on back/forward button — the SPA must listen and re-render accordingly. `location.hash` changes trigger `hashchange` events (not `popstate`) and don't require server routing support — the old SPA approach before History API.",
    pitfall: "`pushState` does NOT fire `popstate` — it only fires on browser back/forward. SPAs must handle the current URL on initial load (React Router's `BrowserRouter` does this automatically).",
    interviewerExpectation: {
      junior: "Know `location.href` causes full load, History API doesn't.",
      mid: "Implement basic client-side routing with `pushState` + `popstate`.",
      senior: "Discuss how React Router/Next.js Router use History API, scroll restoration, shallow routing in Next.js.",
    },
    realWorldUse: "Every SPA uses History API. Next.js `useRouter().push('/path')` calls `history.pushState` internally. Hash routing is the fallback when server doesn't support SPA routing.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["History-API", "pushState", "SPA", "routing", "popstate"],
    followUp: ["Why does React Router need a server fallback config?", "What is the Navigation API?"],
    related: ["B019"],
  },

  // ── Observers & Timing APIs ───────────────────────────────────────────────

  {
    id: "B019",
    file: "browser",
    tier: "midground",
    topic: "Browser APIs",
    question: "What is `requestAnimationFrame` and why should you use it for animations?",
    answer: "`requestAnimationFrame` (rAF) schedules a callback to run just before the browser's next repaint, synchronized to the display refresh rate (typically 60Hz = every 16.67ms). It automatically pauses in background tabs, prevents tearing, and aligns with the browser's paint cycle. Use for manual DOM animations instead of `setTimeout` (which fires regardless of display sync, causing jank).",
    quickAnswer: "`requestAnimationFrame` = callback before next browser paint, synced to display rate. Pauses in background tabs. Always use over `setTimeout` for animations.",
    example: `// BAD: setTimeout-based animation (not synced to display)
function animateBad() {
  element.style.left = (parseFloat(element.style.left) + 1) + 'px';
  setTimeout(animateBad, 16);  // ~60fps but NOT synced, causes tearing
}

// GOOD: rAF-based animation
let startTime = null;
function animate(timestamp) {
  if (!startTime) startTime = timestamp;
  const progress = (timestamp - startTime) / 1000; // seconds elapsed

  element.style.transform = \`translateX(\${progress * 100}px)\`;

  if (progress < 2) {  // 2 second animation
    requestAnimationFrame(animate);
  }
}
requestAnimationFrame(animate);

// Cancel animation
const id = requestAnimationFrame(animate);
cancelAnimationFrame(id);`,
    output: `// rAF callback receives DOMHighResTimeStamp (ms since page load)
// Synced to monitor: 60Hz → every ~16.67ms, 120Hz → every ~8.33ms
// Background tab: browser throttles/pauses rAF → saves battery
// CSS animations/transitions: already use rAF internally`,
    explanation: "`requestAnimationFrame` slots your callback into the browser's rendering pipeline — specifically, after the event loop task and microtasks, but before Style, Layout, Paint, and Composite stages. Using the `timestamp` argument (not `Date.now()`) makes the animation framerate-independent — it advances based on actual time elapsed, not number of frames. CSS transitions/animations use the same mechanism — only use rAF when CSS can't accomplish the animation.",
    pitfall: "Reading layout properties (offsetWidth) inside a rAF callback still forces synchronous layout if you previously wrote to the DOM in the same frame. Use rAF for writes only; read before the frame starts.",
    interviewerExpectation: {
      junior: "Know rAF syncs to display, is better than setTimeout for animation.",
      mid: "Use the timestamp for framerate-independent animation, cancel correctly.",
      senior: "Discuss the rendering pipeline slot, double-buffering with rAF, `scheduler.postTask()` for more granular scheduling.",
    },
    realWorldUse: "Scroll animations, canvas drawing, game loops, custom animation libraries (GSAP uses rAF internally). React's animation libraries use rAF.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["requestAnimationFrame", "animation", "performance", "rendering", "60fps"],
    followUp: ["What is the difference between `requestAnimationFrame` and `setTimeout(fn, 16)`?", "What is `scheduler.postTask()`?"],
    related: ["B001", "B002", "B010"],
  },

  {
    id: "B020",
    file: "browser",
    tier: "midground",
    topic: "Browser APIs",
    question: "What is the `MutationObserver` API?",
    answer: "`MutationObserver` watches for DOM changes — attribute changes, child node additions/removals, text content changes. Asynchronous — callbacks are microtasks, batched after the current task. Replaced the deprecated `DOMSubtreeModified` event and `MutationEvent`. Use when: need to react to DOM changes you don't control (third-party scripts, CMS content, browser extensions).",
    quickAnswer: "`MutationObserver` watches DOM for changes (additions, attributes, text). Async + batched as microtask. Replacement for removed mutation events.",
    example: `// Watch for child additions/removals
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach(node => {
        console.log('added:', node);
      });
    }
    if (mutation.type === 'attributes') {
      console.log('attr changed:', mutation.attributeName,
        mutation.target.getAttribute(mutation.attributeName));
    }
  });
});

observer.observe(document.body, {
  childList: true,          // watch child additions/removals
  subtree: true,            // watch all descendants
  attributes: true,         // watch attribute changes
  attributeFilter: ['class', 'data-state'], // specific attributes only
  characterData: true,      // watch text node changes
});

// Stop watching
observer.disconnect();`,
    output: `// MutationRecord has: type, target, addedNodes, removedNodes,
// attributeName, oldValue, nextSibling, previousSibling
// Batched: multiple rapid mutations → single callback with array of records
// Callback timing: after current microtask queue drains (before next task)`,
    explanation: "`MutationObserver` is a microtask — its callback runs before the next macrotask (setTimeout), allowing you to react to DOM changes before the browser's next task. This makes it useful for accessibility tools (detecting new content for screen reader announcements) and analytics (tracking dynamically added elements). React doesn't use `MutationObserver` internally — it controls its own DOM updates. `ResizeObserver` is the related API for watching size changes.",
    pitfall: "Observing `subtree: true` on large DOM trees is expensive — each change requires checking all descendants. Be specific with `attributeFilter` to reduce overhead.",
    interviewerExpectation: {
      junior: "Know MutationObserver watches DOM changes.",
      mid: "Configure observation options, disconnect when done.",
      senior: "Compare with IntersectionObserver/ResizeObserver, discuss use in polyfills, accessibility tools, headless browser scraping.",
    },
    realWorldUse: "Component libraries detecting external DOM changes. Accessibility overlays. Analytics tracking. Playwright/Puppeteer use it internally.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Low",
    tags: ["MutationObserver", "DOM", "async", "microtask", "browser-APIs"],
    followUp: ["What is the difference between MutationObserver and IntersectionObserver?", "When would you use MutationObserver over a React ref?"],
    related: ["B001", "B019"],
  },

  // ── HTTPS & TLS ───────────────────────────────────────────────────────────

  {
    id: "B021",
    file: "browser",
    tier: "surface",
    topic: "HTTPS & TLS",
    question: "What is HTTPS and how does TLS work?",
    answer: "HTTPS = HTTP over TLS. TLS provides: encryption (data unreadable in transit), authentication (certificate proves server identity), integrity (tampering detected). TLS handshake: client sends capabilities → server sends certificate + public key → client verifies cert with CA → key exchange → symmetric session key established → encrypted communication begins. HTTPS is mandatory for Service Workers, geolocation, camera/mic, and many browser APIs.",
    quickAnswer: "HTTPS = encrypted HTTP. TLS handshake exchanges keys, then symmetric encryption. Certificate proves server identity via CA chain. Required for modern browser APIs.",
    example: `// TLS handshake (simplified TLS 1.3)
// 1. Client → Server: ClientHello (supported cipher suites, random)
// 2. Server → Client: ServerHello + Certificate + key share
// 3. Client: verify certificate chain → trusted CA → correct domain
// 4. Both: derive session keys from key exchange
// 5. Encrypted communication begins

// Certificate chain verification
// website cert → signed by intermediate CA → signed by root CA
// Browser has root CA store → verifies full chain

// Let's Encrypt: free auto-renewed certificates
// Vercel/Cloudflare: automatic TLS cert provisioning

// HTTP Strict Transport Security
Strict-Transport-Security: max-age=31536000; includeSubDomains
// Browser: always use HTTPS for this domain, for 1 year
// Prevents SSL stripping attacks

// Mixed content: HTTPS page loading HTTP resource
// → browser blocks it (active content: scripts, XHR)
// → warns about it (passive content: images) — being phased out`,
    output: `// TLS 1.3: single round trip for full handshake (vs 2 in TLS 1.2)
// 0-RTT: reuse session data, skip handshake entirely for repeat visits
// Certificate pinning: lock to specific cert (not common in web, used in mobile)
// OCSP stapling: server proves cert not revoked without browser checking CRL`,
    explanation: "TLS 1.3 (2018) simplified and accelerated the handshake. Certificate chains work via trust delegation — browsers trust a small set of root CAs, which sign intermediate CAs, which sign website certs. Let's Encrypt automated cert issuance, making HTTPS universal. HSTS (`Strict-Transport-Security`) tells browsers to always use HTTPS — even if the user types `http://` — and is preloadable into browser bundles.",
    pitfall: "Mixed content — an HTTPS page loading HTTP scripts or XHR — is blocked by browsers. All resources on an HTTPS page must also be HTTPS. Images loading over HTTP trigger a warning and will eventually be blocked.",
    interviewerExpectation: {
      junior: "Know HTTPS encrypts traffic, requires a certificate.",
      mid: "Explain certificate chain, TLS handshake phases, HSTS.",
      senior: "Discuss TLS 1.3 improvements, OCSP stapling, certificate transparency logs, Let's Encrypt ACME protocol.",
    },
    realWorldUse: "Every production deployment. Vercel, Cloudflare provision TLS automatically. Next.js apps require HTTPS for Service Workers and many browser APIs.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["HTTPS", "TLS", "SSL", "encryption", "certificate", "security"],
    followUp: ["What is HSTS?", "What is a certificate authority (CA)?"],
    related: ["B012", "B013"],
  },

  // ── Performance APIs ──────────────────────────────────────────────────────

  {
    id: "B022",
    file: "browser",
    tier: "midground",
    topic: "Performance APIs",
    question: "What is the Performance API and how do you measure page timing?",
    answer: "The Performance API provides high-resolution timestamps and navigation/resource timing data. `performance.now()` for precise elapsed time. `performance.getEntriesByType()` for navigation, resource, paint, and long-task timing. `PerformanceObserver` for real-time monitoring. Used by Core Web Vitals libraries to measure LCP, INP, CLS.",
    quickAnswer: "`performance.now()` = high-res timer. `getEntriesByType('navigation')` = page load timing. `PerformanceObserver` = real-time monitoring for CWV.",
    example: `// Precise timing
const start = performance.now();
doExpensiveWork();
console.log('took:', performance.now() - start, 'ms');

// Navigation timing
const nav = performance.getEntriesByType('navigation')[0];
console.log('TTFB:', nav.responseStart - nav.requestStart);
console.log('DOM ready:', nav.domContentLoadedEventEnd);
console.log('Full load:', nav.loadEventEnd);

// Long task detection (> 50ms = long task, causes jank)
const observer = new PerformanceObserver((list) => {
  list.getEntries().forEach(entry => {
    console.log('Long task detected:', entry.duration, 'ms');
    console.log('Source:', entry.attribution);
  });
});
observer.observe({ entryTypes: ['longtask'] });

// Mark and measure custom segments
performance.mark('fetchStart');
await fetch('/api/data');
performance.mark('fetchEnd');
performance.measure('fetchDuration', 'fetchStart', 'fetchEnd');`,
    output: `// performance.now(): fractional ms, not wall clock time
// Long task: > 50ms synchronous JS blocks main thread → jank
// PerformanceObserver: async, doesn't block the thing you're measuring
// Visible in DevTools Performance tab as "Long Tasks" bar`,
    explanation: "`performance.now()` is more precise than `Date.now()` (which is ms-resolution and can drift). Long tasks (>50ms) are the primary cause of INP issues — any JS that runs for more than 50ms without yielding blocks user interactions. The `web-vitals` library uses `PerformanceObserver` internally to measure LCP, INP, and CLS. `performance.mark()` and `measure()` show up in DevTools Performance traces — useful for pinpointing bottlenecks.",
    pitfall: "`Date.now()` is not suitable for measuring code performance — it's wall clock time, rounded to 1ms, and can jump due to NTP corrections. Always use `performance.now()` for timing measurements.",
    interviewerExpectation: {
      junior: "Know `performance.now()` exists for accurate timing.",
      mid: "Read navigation timing entries, detect long tasks.",
      senior: "Build a performance monitoring pipeline, use `PerformanceObserver` for real user monitoring (RUM), send metrics to analytics.",
    },
    realWorldUse: "Real User Monitoring (RUM). Datadog, Sentry, LogRocket use `PerformanceObserver` for field metrics. `web-vitals` npm package is the standard for CWV measurement.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["Performance-API", "PerformanceObserver", "longtask", "timing", "RUM"],
    followUp: ["What is a long task in the browser?", "How does `web-vitals` library measure LCP?"],
    related: ["B008", "B009", "B001"],
  },

  // ── DNS & Network ─────────────────────────────────────────────────────────

  {
    id: "B023",
    file: "browser",
    tier: "surface",
    topic: "HTTP & Networking",
    question: "What happens when you type a URL in the browser and hit Enter?",
    answer: "1) Browser cache check (is it cached?). 2) DNS resolution (domain → IP: browser cache → OS cache → recursive resolver → root/TLD/authoritative nameserver). 3) TCP connection (3-way handshake: SYN → SYN-ACK → ACK). 4) TLS handshake (for HTTPS). 5) HTTP request sent. 6) Server processes, sends response. 7) Browser parses HTML, discovers resources, fetches them. 8) Renders page (DOM + CSSOM → render → paint → composite).",
    quickAnswer: "Cache check → DNS → TCP → TLS → HTTP request → response → parse HTML → render. Each step is an optimization target.",
    example: `// DNS resolution chain
browser asks OS resolver
→ OS checks /etc/hosts + local cache
→ asks configured DNS server (ISP or 8.8.8.8)
→ recursive resolver checks its cache
→ queries root nameserver (.)
→ queries TLD nameserver (.com)
→ queries authoritative nameserver (example.com NS records)
→ returns A record: 93.184.216.34

// TCP 3-way handshake
Client → Server: SYN (sequence number)
Server → Client: SYN-ACK (acknowledges + own sequence)
Client → Server: ACK (connection established)
// Total: 1 round trip before any data flows

// TLS 1.3 on top: ~1 additional round trip
// Result: 2 RTTs before first byte of HTTP response
// HTTP/3 + QUIC: can be 0-RTT on reconnect`,
    output: `// Typical time breakdown (first visit):
// DNS: 10–100ms (slow: 200ms+)
// TCP handshake: 0.5–2× RTT
// TLS handshake: ~1 RTT (TLS 1.3), 2 RTT (TLS 1.2)
// TTFB: DNS + TCP + TLS + server processing
// Preconnect hint eliminates DNS+TCP+TLS from critical path`,
    explanation: "This is the canonical interview question — interviewers probe depth at each layer. DNS TTL (Time-To-Live) determines how long the IP is cached. Low TTL enables faster failover but more DNS queries. TCP slow start limits initial throughput. CDNs help by placing servers geographically close (low RTT) and keeping warm TCP connections. Preconnect hints (`<link rel='preconnect'>`) do DNS + TCP + TLS before the resource is even discovered.",
    pitfall: "DNS is often overlooked as a bottleneck. A 200ms DNS lookup adds 200ms to every cold visit. `dns-prefetch` resolves DNS speculatively for third-party origins your page will use.",
    interviewerExpectation: {
      junior: "Describe the steps at a high level.",
      mid: "Detail DNS resolution, TCP handshake, TLS, explain where latency comes from.",
      senior: "Optimize each step (preconnect, CDN, HTTP/3, streaming SSR), discuss BGP routing, Anycast DNS, connection coalescing.",
    },
    realWorldUse: "The most common systems design interview opener. Understanding this guides CDN selection, caching strategy, and front-end performance optimization.",
    estimatedTime: "4–5 min",
    interviewFrequency: "Very High",
    tags: ["DNS", "TCP", "TLS", "HTTP", "browser", "URL-to-pixels"],
    followUp: ["What is DNS TTL?", "What is a CDN and how does it reduce latency?"],
    related: ["B007", "B008", "B021"],
  },

  // ── Progressive Enhancement ───────────────────────────────────────────────

  {
    id: "B024",
    file: "browser",
    tier: "midground",
    topic: "Progressive Enhancement",
    question: "What is progressive enhancement and why does it matter?",
    answer: "Progressive enhancement builds in layers: semantic HTML as baseline (works everywhere), CSS for visual enhancement, JavaScript for interactive enhancement. Each layer works without the next. Contrast with graceful degradation: start with full experience, reduce for older environments. Progressive enhancement ensures content is accessible to slow connections, JS-blocked users, assistive technologies, and bots.",
    quickAnswer: "Build in layers: HTML works alone → CSS improves it → JS enhances it. Each layer optional. Works on slow networks, no-JS, screen readers, bots.",
    example: `<!-- Layer 1: works without CSS or JS -->
<form action="/search" method="GET">
  <input type="search" name="q" placeholder="Search..." />
  <button type="submit">Search</button>
</form>
<!-- Submits to server, returns results — no JS needed -->

<!-- Layer 2: CSS enhances visuals -->
<style>
  .search-input { /* styled nicely */ }
  .search-btn { /* styled button */ }
</style>

<!-- Layer 3: JS enhances with live results -->
<script>
  const input = document.querySelector('input[type="search"]');
  input.addEventListener('input', debounce(async (e) => {
    const results = await fetch(\`/api/search?q=\${e.target.value}\`);
    renderDropdown(results);  // enhancement: live dropdown
  }, 300));
</script>`,
    output: `// No JS: form submits → server returns results page → works
// JS blocked by corp firewall: same as above
// JS enabled: live autocomplete dropdown → better UX
// Screen reader: semantic HTML works without JS interaction`,
    explanation: "Next.js App Router embraces progressive enhancement via Server Actions — forms submit without JS and enhance with client-side when JS is available. React's `<form action={serverAction}>` pattern makes forms work even if the JS bundle hasn't loaded or fails. This is critical for resilience: core functionality (checkout, login, search) must work even during JS errors or slow network conditions.",
    pitfall: "Building features that only work with JS — an entire checkout flow that requires JS means a JS error at checkout = revenue loss. Core paths should work with HTML forms and server roundtrips.",
    interviewerExpectation: {
      junior: "Understand PE concept, distinguish from graceful degradation.",
      mid: "Design a feature with PE in mind, know when JS is truly required.",
      senior: "Discuss how Next.js Server Actions, Remix actions, and server-side rendering embody PE, measure JS bundle impact on UX.",
    },
    realWorldUse: "E-commerce checkout resilience, login forms, critical user flows. Lighthouse and accessibility audits check for JS-dependent content.",
    estimatedTime: "2–3 min",
    interviewFrequency: "Medium",
    tags: ["progressive-enhancement", "accessibility", "resilience", "Server-Actions", "forms"],
    followUp: ["What is the difference between progressive enhancement and graceful degradation?", "How do Next.js Server Actions support progressive enhancement?"],
    related: ["B023", "B012"],
  },

  // ── Same-Origin Policy ────────────────────────────────────────────────────

  {
    id: "B025",
    file: "browser",
    tier: "midground",
    topic: "Security",
    question: "What is the same-origin policy and what does it restrict?",
    answer: "The same-origin policy (SOP) prevents scripts from one origin from reading data from another origin. Origin = protocol + domain + port. SOP restricts: reading responses from cross-origin `fetch`/XHR (without CORS), accessing `iframe` content from a different origin, reading cookies/localStorage of other origins. SOP does NOT restrict: embedding cross-origin images/scripts/CSS via HTML tags (only reading their content is blocked).",
    quickAnswer: "SOP blocks JS from reading cross-origin responses. Same = protocol + domain + port. Allows embedding (images, scripts) but not reading their data.",
    example: `// Same origin: protocol + domain + port must all match
// https://example.com:443 is the origin

// SAME ORIGIN (all OK):
fetch('https://example.com/api/data')         // same everything
fetch('/api/data')                            // relative URL

// CROSS ORIGIN (blocked by SOP without CORS):
fetch('https://other.com/api')                // different domain
fetch('http://example.com/api')               // different protocol
fetch('https://example.com:8080/api')         // different port

// SOP allows loading, not reading:
<img src="https://other.com/image.jpg" />    // OK: loads, renders
<script src="https://cdn.com/lib.js"></script>  // OK: loads, executes
// But: fetch('https://other.com/image.jpg').then(r => r.blob()) → BLOCKED

// Bypassed legitimately by:
// CORS headers on server
// JSONP (old, use CORS instead)
// postMessage for iframes (controlled)`,
    output: `// https://example.com vs https://sub.example.com: DIFFERENT origin (subdomain)
// https://example.com vs https://EXAMPLE.COM: SAME (case-insensitive domain)
// document.domain trick: deprecated and removed from modern browsers
// CORS doesn't bypass SOP — it extends what's allowed via server opt-in`,
    explanation: "SOP was introduced to prevent malicious sites from stealing authenticated data from other sites using the user's session. Without SOP, a malicious site could `fetch('https://bank.com/account')` with the user's cookies and read the balance. SOP ensures that even though the request is sent (with cookies), the browser prevents the JS from reading the response. CORS is the server's mechanism to explicitly allow cross-origin reads.",
    pitfall: "SOP restricts READING responses, not SENDING requests. A cross-origin POST (CSRF) still sends the request and mutates state — SOP just prevents reading the response. This is why CSRF defense is separate from CORS.",
    interviewerExpectation: {
      junior: "Know SOP prevents reading cross-origin data, what 'origin' means.",
      mid: "Distinguish what SOP allows (embedding) vs blocks (reading), relate to CORS and CSRF.",
      senior: "Explain how SOP and CORS interact, document.domain deprecation, sandboxed iframes, Cross-Origin Isolation (COOP + COEP).",
    },
    realWorldUse: "Foundation of web security. Every API that serves browser clients must understand SOP and CORS. Security audits verify no unauthorized cross-origin data access.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["same-origin-policy", "SOP", "CORS", "security", "browser"],
    followUp: ["Why does SOP allow loading cross-origin images but not reading them?", "What is Cross-Origin Isolation?"],
    related: ["B012", "B013"],
  },

  // ── Lazy & Suspense ───────────────────────────────────────────────────────

  {
    id: "B026",
    file: "browser",
    tier: "midground",
    topic: "Resource Loading",
    question: "What is code splitting and lazy loading for JavaScript?",
    answer: "Code splitting divides the JS bundle into smaller chunks that load on demand. Instead of shipping all JS upfront, users download only what's needed for the current page/interaction. Browser loads additional chunks asynchronously when needed. In React: `React.lazy` + `Suspense` for component-level splitting. In Next.js: automatic per-route splitting + `dynamic()` for additional splits.",
    quickAnswer: "Code splitting = ship JS in chunks, load on demand. `React.lazy` + `Suspense` for components. Next.js splits per route automatically.",
    example: `// React.lazy: component-level code splitting
import { lazy, Suspense } from 'react';

const HeavyChart = lazy(() => import('./HeavyChart')); // split point

function Dashboard() {
  return (
    <Suspense fallback={<Skeleton />}>
      <HeavyChart data={data} />  {/* loads chunk when rendered */}
    </Suspense>
  );
}

// Next.js: automatic per-route + manual with dynamic()
import dynamic from 'next/dynamic';

const Modal = dynamic(() => import('./Modal'), {
  loading: () => <Spinner />,  // shown while chunk downloads
  ssr: false,                  // skip server rendering (browser-only libs)
});

// Preload on hover (anticipate click)
const preload = () => import('./Modal'); // triggers download
<button onMouseEnter={preload} onClick={openModal}>Open</button>`,
    output: `// Without splitting: app.js = 1MB → user downloads everything on first load
// With splitting: app.js = 150KB + modal.js = 200KB (loaded on demand)
// Result: 150KB initial → faster FCP, 350KB total for users who open modal
// Webpack/Vite: dynamic import() = automatic split point`,
    explanation: "Every `import()` (dynamic import) is a split point — bundlers (webpack, Vite) create a separate chunk file. The browser downloads that chunk the first time it's needed. `React.lazy` wraps the import and integrates with Suspense for the loading state. Route-based splitting (Next.js default) is the most impactful split — page-specific code isn't shipped for pages the user hasn't visited. Component-level splits are for truly heavy components (rich text editors, complex charts, maps).",
    pitfall: "Over-splitting creates too many small chunks — each requires a network request. Aim for chunks > 20–30KB. Route-level splitting is almost always the right granularity; component-level only for components that are consistently heavy and conditionally rendered.",
    interviewerExpectation: {
      junior: "Know code splitting sends less JS initially.",
      mid: "Implement `React.lazy` + `Suspense`, use Next.js `dynamic()`.",
      senior: "Analyze bundle with webpack-bundle-analyzer, design split strategy, preload on hover, discuss module federation for micro-frontends.",
    },
    realWorldUse: "Every production React app. Next.js does route splitting automatically. Manually split heavy libraries (Monaco editor, Mapbox, Chart.js).",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["code-splitting", "lazy-loading", "React.lazy", "dynamic-import", "performance"],
    followUp: ["What is the difference between `React.lazy` and Next.js `dynamic()`?", "How do you analyze bundle size?"],
    related: ["B008", "B009"],
  },

  // ── Cookies & Auth ────────────────────────────────────────────────────────

  {
    id: "B027",
    file: "browser",
    tier: "midground",
    topic: "Authentication",
    question: "What is the difference between session-based and token-based authentication?",
    answer: "Session-based: server stores session data (DB or Redis), sends session ID in cookie to client. Every request: server looks up session ID → gets user data. Stateful. Token-based (JWT): server creates signed token with user data embedded. Client stores token, sends in `Authorization` header. Server verifies signature — no DB lookup. Stateless. JWT tradeoff: can't invalidate without token store; sessions can be deleted instantly.",
    quickAnswer: "Session = server stores state, client has ID cookie. JWT = self-contained signed token, server verifies signature. Session = revocable. JWT = stateless but hard to revoke.",
    example: `// Session-based flow
// Login: POST /login → server creates session → Set-Cookie: session_id=abc
// Request: Cookie: session_id=abc → server looks up session → user data
// Logout: DELETE /session → server removes from DB → immediate invalidation

// JWT flow
// Login: POST /login → server creates JWT → returns { token: "eyJ..." }
// Request: Authorization: Bearer eyJ... → server verifies signature → user data from token
// Logout: ??? → client deletes token, but server can't invalidate old token

// JWT structure: header.payload.signature (base64url encoded)
// Payload contains: { sub: "user_id", role: "admin", exp: 1719792000 }

// Hybrid (recommended): JWT in HttpOnly cookie
// - HttpOnly: XSS can't steal token
// - Short-lived JWT (15min) + refresh token (7 days)
// - Refresh token revocation via DB = can invalidate sessions
// - Stateless auth for most requests

// Next.js Auth.js: handles sessions with JWTs in HttpOnly cookies by default`,
    output: `// Session: DB lookup every request (latency, but fully revocable)
// JWT: no DB lookup (fast, scales horizontally, but not revocable until expiry)
// JWT in localStorage: XSS risk (avoid)
// JWT in HttpOnly cookie: XSS-safe + auto-sent + needs CSRF protection
// Refresh token rotation: each use issues new refresh token (detect theft)`,
    explanation: "The 'JWT vs Sessions' debate centers on revocability. Pure JWT systems can't immediately revoke a compromised token (must wait for expiry). Solutions: short-lived JWTs (15 min) + refresh token rotation with a store (best of both worlds), or a blocklist for compromised tokens. Auth.js (formerly NextAuth) uses JWTs in HttpOnly cookies — getting the benefits of JWT statelessness while preventing XSS token theft.",
    pitfall: "Storing JWTs in localStorage: XSS can steal them. Using long-lived JWTs: can't revoke on logout or compromise. Using JWTs for session data that changes often (role changes): old tokens stay valid.",
    interviewerExpectation: {
      junior: "Know both approaches exist, that JWT is stateless.",
      mid: "Explain token storage tradeoffs (localStorage vs cookie), refresh token pattern.",
      senior: "Design auth system with rotation, revocation, CSRF protection, rate limiting on token endpoint.",
    },
    realWorldUse: "Every authenticated app. Next.js Auth.js, Supabase, Clerk use JWT in HttpOnly cookies. Understanding this informs every security architecture decision.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["authentication", "JWT", "session", "cookies", "security", "stateless"],
    followUp: ["Why are JWTs hard to revoke?", "What is refresh token rotation?"],
    related: ["B013", "B012", "B021"],
  },

  // ── API Design ────────────────────────────────────────────────────────────

  {
    id: "B028",
    file: "browser",
    tier: "midground",
    topic: "API Design",
    question: "What is REST vs GraphQL vs tRPC?",
    answer: "REST: resource-based URLs, HTTP methods for CRUD, multiple endpoints, server defines shape. Underfetching (need multiple requests) and overfetching (extra fields) are common problems. GraphQL: single endpoint, client defines exactly what data it needs, strongly typed schema, solves under/overfetching. tRPC: type-safe RPC for TypeScript full-stack, no codegen, functions are the API, no schema definition language.",
    quickAnswer: "REST = resource URLs, HTTP verbs. GraphQL = single endpoint, client picks fields. tRPC = type-safe TS functions, no schema file. Each solves different pain points.",
    example: `// REST: multiple round trips to build a user page
GET /users/1           → { id, name, email }
GET /users/1/posts     → [{ id, title }]
GET /users/1/followers → [{ id, name }]
// 3 requests, overfetch (extra fields), underfetch (need 3 trips)

// GraphQL: one request, exactly what you need
query {
  user(id: "1") {
    name
    posts { title }
    followers { name }
  }
}
// 1 request, no extra fields, no multiple round trips

// tRPC: type-safe function calls (TypeScript server + client)
// server/router.ts
const router = t.router({
  getUser: t.procedure.input(z.string()).query(({ input }) => {
    return db.user.findUnique({ where: { id: input } });
  }),
});

// client — fully typed, no codegen
const user = await trpc.getUser.query('1');
// user type inferred from server return type automatically`,
    output: `// REST: simple, universal, works with any client, stateless
// GraphQL: reduces round trips, self-documenting, tooling overhead
// tRPC: zero overhead for TypeScript monorepos, breaks on non-TS clients
// Next.js Route Handlers: REST. t3-stack: tRPC. Vercel: both`,
    explanation: "REST's constraints (stateless, uniform interface) make it universally accessible. GraphQL's flexibility shifts power to the client — good for complex UIs with variable data needs, but adds server complexity (N+1 problem, caching is harder). tRPC is TypeScript-first — the server function types flow to the client with no manual type maintenance or codegen, making it ideal for Next.js full-stack apps. It doesn't work with non-TypeScript clients.",
    pitfall: "GraphQL doesn't automatically solve N+1 queries — if `user.posts` triggers a DB query per user in a list, you get N+1. Requires DataLoader (batching) or proper ORM includes. REST can have the same problem but it's more explicit.",
    interviewerExpectation: {
      junior: "Know REST uses multiple endpoints, GraphQL uses one.",
      mid: "Explain under/overfetching, when to choose each.",
      senior: "Design API for given use case, discuss N+1, caching strategies per approach, schema federation (GraphQL), how tRPC fits Next.js architecture.",
    },
    realWorldUse: "Next.js Route Handlers for REST. tRPC in T3 stack. GitHub/Shopify use GraphQL for public APIs. Most internal APIs at scale use REST.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["REST", "GraphQL", "tRPC", "API", "architecture"],
    followUp: ["What is the N+1 problem in GraphQL?", "What is DataLoader?"],
    related: ["B004", "B005", "B014"],
  },

  // ── Modern Web APIs ───────────────────────────────────────────────────────

  {
    id: "B029",
    file: "browser",
    tier: "midground",
    topic: "Browser APIs",
    question: "What are Server-Sent Events (SSE) and how do they compare to WebSockets?",
    answer: "SSE (EventSource API) is a browser API for receiving server-to-client event streams over HTTP. Unidirectional (server → client only). HTTP-based — works through proxies/firewalls, auto-reconnects, supports event IDs for resumption. WebSockets: bidirectional, separate protocol, need WebSocket server. Use SSE for: live feeds, notifications, progress updates. Use WebSockets for: chat, collaborative editing, gaming.",
    quickAnswer: "SSE = HTTP-based server push, unidirectional, auto-reconnect. WebSocket = bidirectional, separate protocol. SSE simpler, WebSocket more powerful.",
    example: `// Server (Node.js / Next.js Route Handler)
// app/api/events/route.ts
export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      let count = 0;
      const interval = setInterval(() => {
        const data = \`data: \${JSON.stringify({ count: count++ })}\n\n\`;
        controller.enqueue(new TextEncoder().encode(data));
      }, 1000);

      // cleanup
      return () => clearInterval(interval);
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

// Client
const eventSource = new EventSource('/api/events');
eventSource.onmessage = (e) => {
  const data = JSON.parse(e.data);
  updateUI(data);
};
eventSource.onerror = () => eventSource.close();`,
    output: `// SSE wire format:
// data: {"count": 1}\n\n   ← double newline ends event
// id: 42\n\n               ← client sends Last-Event-ID on reconnect
// event: progress\n\n      ← named events (use addEventListener('progress'))
// retry: 3000\n\n          ← tells client how long to wait before reconnect`,
    explanation: "SSE's killer feature is auto-reconnection with `Last-Event-ID` — if the connection drops, the browser reconnects and sends the last event ID it received, allowing the server to replay missed events. ChatGPT's streaming responses use SSE (or a similar streaming HTTP approach). Next.js App Router supports streaming SSE natively via `ReadableStream` in Route Handlers. SSE requires HTTP/1.1+ — some HTTP/2 proxies may multiplex multiple SSE streams efficiently.",
    pitfall: "Browsers limit the number of concurrent EventSource connections to the same origin to 6 (HTTP/1.1). With HTTP/2, this limit is effectively removed due to multiplexing.",
    interviewerExpectation: {
      junior: "Know SSE enables server-to-client streaming, simpler than WebSockets.",
      mid: "Implement SSE in Next.js Route Handler, explain reconnection behavior.",
      senior: "Design a real-time notification system with SSE, discuss backpressure, fan-out with Redis pub/sub, compare with WebSocket for different load patterns.",
    },
    realWorldUse: "AI chat streaming (OpenAI API streams via SSE). GitHub live updates. Progress indicators for long jobs. Next.js `experimental_ppr` uses streaming for partial prerendering.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["SSE", "EventSource", "streaming", "real-time", "HTTP"],
    followUp: ["How does `Last-Event-ID` enable resumable SSE?", "How does ChatGPT use SSE for streaming responses?"],
    related: ["B016", "B004"],
  },

  {
    id: "B030",
    file: "browser",
    tier: "surface",
    topic: "Browser APIs",
    question: "What is the `Clipboard API` and how do you implement copy-to-clipboard?",
    answer: "`navigator.clipboard` is the modern async Clipboard API for reading/writing clipboard content. `writeText(str)` copies text, `readText()` reads (requires user permission). Must be called from a user gesture (click handler) and requires HTTPS. The legacy approach used `document.execCommand('copy')` on a selected element — now deprecated but still works as a fallback.",
    quickAnswer: "`navigator.clipboard.writeText(text)` copies to clipboard. Async, requires user gesture + HTTPS. Fallback: `execCommand('copy')` for older browsers.",
    example: `// Modern: Clipboard API
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied!');
  } catch (err) {
    // Fallback for older browsers or insecure contexts
    fallbackCopy(text);
  }
}

// Fallback: execCommand (deprecated but widely supported)
function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

// React hook
function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const copy = async (text) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return { copy, copied };
}`,
    output: `// Must be called inside user event handler (click, keydown)
// Not in setTimeout, useEffect, or arbitrary async context
// HTTPS required (localhost is exempt)
// readText() requires additional "clipboard-read" permission prompt`,
    explanation: "The Clipboard API requires a user activation (click, key press) because clipboard access is a security concern — arbitrary reads would allow pages to steal sensitive clipboard contents. The `navigator.clipboard.read()` API can read arbitrary clipboard content (images, rich text) but requires explicit user permission via the Permissions API. For most use cases (code copy, share link), `writeText()` with a click handler is sufficient.",
    pitfall: "Calling `navigator.clipboard.writeText()` in a `useEffect`, `setTimeout`, or any context without a user gesture throws a NotAllowedError — even on HTTPS. Must be directly in a click/keyboard event handler.",
    interviewerExpectation: {
      junior: "Know `navigator.clipboard.writeText()` is the modern way.",
      mid: "Implement with fallback, handle the user gesture requirement.",
      senior: "Discuss Permissions API for clipboard-read, rich text via ClipboardItem, security model.",
    },
    realWorldUse: "Code snippet copy buttons, share link copy, invite code copy. Every developer tool UI implements this.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["Clipboard-API", "browser-APIs", "UX", "security", "user-gesture"],
    followUp: ["Why does the Clipboard API require HTTPS?", "How do you copy rich text (not just plain text) to clipboard?"],
    related: ["B012"],
  },

];
