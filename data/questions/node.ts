import type { Question } from "./types";

export const nodeQuestions: Question[] = [

  // ── Event Loop & Async ────────────────────────────────────────────────────

  {
    id: "N001",
    file: "node",
    tier: "surface",
    topic: "Event Loop",
    question: "How does Node.js handle concurrency if it's single-threaded?",
    answer: "Node.js uses a single-threaded event loop backed by libuv, a C library that offloads I/O operations (file system, network, DNS) to the OS kernel or a thread pool. The JS thread never blocks — it delegates work and registers callbacks. When the OS signals completion, the callback enters the event queue and the event loop picks it up. This is why Node can serve thousands of simultaneous connections without spawning threads per request.",
    quickAnswer: "Single JS thread delegates I/O to libuv (OS + thread pool). Callbacks queue up; event loop processes them when stack empty. Never blocks the JS thread.",
    example: `const fs = require('fs');

// Non-blocking — JS thread doesn't wait
fs.readFile('./large.json', 'utf8', (err, data) => {
  if (err) throw err;
  console.log('File read, length:', data.length);
});

console.log('This runs before the file is done reading');`,
    output: `// This runs before the file is done reading
// File read, length: 142857`,
    explanation: "libuv maintains a thread pool (default 4 threads) for operations the OS can't do asynchronously (e.g., some file system calls, crypto, DNS lookups). Network I/O uses OS async APIs (epoll on Linux, kqueue on macOS, IOCP on Windows) — no thread pool needed. The JS event loop has 6 phases: timers → pending callbacks → idle/prepare → poll → check → close callbacks. Most I/O callbacks land in the poll phase.",
    pitfall: "CPU-intensive work (heavy computation, image processing, crypto) DOES block the event loop because it runs on the JS thread. Offload to Worker Threads or a child process. Also, libuv's thread pool is shared — if you exhaust it (e.g., 4 concurrent fs.readFile on a busy server), subsequent I/O queues up.",
    interviewerExpectation: {
      junior: "Explain that Node is non-blocking because it uses callbacks/promises for I/O, not because it has multiple threads.",
      mid: "Describe the event loop phases, libuv's role, and the thread pool. Know when to use Worker Threads vs cluster.",
      senior: "Discuss UV_THREADPOOL_SIZE tuning, epoll vs IOCP, blocking vs non-blocking operations in libuv, and how to profile event loop lag.",
    },
    realWorldUse: "Foundation for every Node.js server architecture decision. Explains why a single misconfigured crypto call can degrade an entire API, and why `cluster` or Worker Threads exist.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["event-loop", "libuv", "concurrency", "non-blocking", "thread-pool"],
    followUp: [
      "What is UV_THREADPOOL_SIZE and when would you increase it?",
      "How do you detect event loop lag?",
      "What's the difference between the poll phase and the check phase?",
    ],
    related: ["N015", "N016", "N023"],
  },

  {
    id: "N002",
    file: "node",
    tier: "surface",
    topic: "Modules",
    question: "What's the difference between CommonJS (`require`) and ES Modules (`import`)?",
    answer: "CommonJS (CJS) is Node's original module system: `require()` is synchronous, loads at runtime, and returns a cached copy. ES Modules (ESM) use `import/export`, are async-capable, statically analyzable (enabling tree-shaking), and are the official JavaScript standard. In Node, CJS files use `.js` or `.cjs` extension; ESM uses `.mjs` or `\"type\": \"module\"` in package.json. The key behavioral difference: CJS binds values at load time (copied), ESM binds live references (live bindings).",
    quickAnswer: "CJS: `require()`, synchronous, runtime resolution, `.js`/`.cjs`. ESM: `import`, static, live bindings, `.mjs` or `\"type\":\"module\"`. ESM is the standard; CJS is Node legacy.",
    example: `// CommonJS
const { readFile } = require('fs');
module.exports = { greet: () => 'hello' };

// ESM
import { readFile } from 'fs';
export const greet = () => 'hello';

// package.json to use ESM by default
// { "type": "module" }

// Interop: import CJS from ESM (works, default export only)
import myLib from './legacy-cjs.js';   // gets module.exports

// Interop: require ESM from CJS (doesn't work — must use dynamic import)
const esm = await import('./modern.mjs');`,
    output: `// No runtime output — module system behavior
// CJS: require() executes immediately, returns exports object
// ESM: imports are hoisted and resolved before code runs`,
    explanation: "Static analysis is ESM's biggest advantage — bundlers (webpack, Rollup, esbuild) can dead-code-eliminate unused exports. CJS `require()` can be inside conditionals or loops, so bundlers can't statically determine what's imported. Live bindings mean if an ESM module changes an exported value, importers see the new value — useful for module-level counters/state. CJS gives you a snapshot at import time.",
    pitfall: "You cannot `require()` an ESM module. The error is `require() of ES Module ... not supported`. You must use `await import()`. Many popular npm packages (chalk v5, node-fetch v3) went ESM-only, breaking CJS projects. Check a package's `exports` field in package.json for dual-mode packages.",
    interviewerExpectation: {
      junior: "Know that Node has two module systems and the basic syntax difference.",
      mid: "Explain static vs dynamic, live bindings, and the interop limitations. Know how `package.json` `type` field works.",
      senior: "Discuss dual CJS/ESM package authoring with `exports` field, `.d.ts` generation, conditional exports, and ESM's impact on tree-shaking in bundled apps.",
    },
    realWorldUse: "Critical when building npm packages (dual-mode support), using modern libraries (ESM-only), or migrating legacy CJS codebases. Next.js, Vite, and most modern tooling default to ESM.",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["modules", "commonjs", "esm", "require", "import", "package"],
    followUp: [
      "How do you publish a package that works in both CJS and ESM environments?",
      "What is the `exports` field in package.json?",
      "Why can't you use `require()` on an ESM module?",
    ],
    related: ["N003", "N028"],
  },

  {
    id: "N003",
    file: "node",
    tier: "surface",
    topic: "Modules",
    question: "What is module caching in Node.js and how does `require()` behave on repeated calls?",
    answer: "Node.js caches every module after the first `require()` call. The resolved file path is the cache key. Subsequent `require()` calls for the same file return the cached exports object — the module code does NOT re-execute. The cache lives in `require.cache`. This means module-level state (variables, connections, singletons) is shared across all files that require the same module.",
    quickAnswer: "`require()` executes module once, caches result. Repeated requires return same object. Module-level code runs only once. Cache key = resolved file path.",
    example: `// counter.js
let count = 0;
module.exports = { increment: () => ++count, get: () => count };

// a.js
const counter = require('./counter');
counter.increment();
console.log(counter.get()); // 1

// b.js
const counter = require('./counter');
console.log(counter.get()); // 1 — same instance!

// Inspect / clear cache
console.log(require.cache[require.resolve('./counter')]);
delete require.cache[require.resolve('./counter')]; // force reload`,
    output: `// a.js: 1
// b.js: 1 (shared state — same cached module instance)`,
    explanation: "Caching enables the singleton pattern in Node — database connections, config objects, logger instances are all naturally singletons because the module that creates them is only executed once. The cache key is the absolute resolved path, so `require('./utils')` and `require('../src/utils')` pointing to the same file share one cache entry. Circular dependencies are handled by returning a partially-constructed exports object for the circular import.",
    pitfall: "In tests, module caching can cause state leakage between test files if the module holds mutable state. Use `jest.resetModules()` or `jest.isolateModules()` to clear the cache before each test. Also, if you have two versions of the same package installed at different depths in `node_modules`, they'll have different cache keys and create separate instances — a common cause of React version conflicts.",
    interviewerExpectation: {
      junior: "Know that modules are cached and re-requiring doesn't re-execute the code.",
      mid: "Explain how caching enables singletons, how to clear the cache, and how circular deps work.",
      senior: "Discuss cache invalidation strategies in testing, multiple package version isolation, and ESM's different caching semantics (no cache clearing mechanism).",
    },
    realWorldUse: "Database connection pools, config loaders, logger singletons all rely on module caching. Understanding this prevents subtle bugs where test state bleeds between suites.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["modules", "require", "caching", "singleton", "circular-deps"],
    followUp: [
      "How do circular dependencies behave in Node.js?",
      "How do you test a module with side effects if it's cached?",
      "Does ESM have the same caching behavior?",
    ],
    related: ["N002", "N028"],
  },

  {
    id: "N004",
    file: "node",
    tier: "surface",
    topic: "Process & Environment",
    question: "How do you manage environment variables in Node.js?",
    answer: "`process.env` is a plain object containing all environment variables set before Node starts. You set variables via the shell (`PORT=3000 node server.js`), a `.env` file loaded with `dotenv`, or the OS environment. In Node 20.6+, `--env-file=.env` is built-in. Best practice: never commit `.env` files, validate env vars at startup, and use a schema validator like `zod` to catch misconfiguration early.",
    quickAnswer: "`process.env.VAR_NAME` reads env vars. Use `dotenv` (or Node 20.6+ `--env-file`) to load `.env`. Validate at startup, never commit secrets.",
    example: `// .env file
// PORT=3000
// DATABASE_URL=postgres://localhost/mydb
// NODE_ENV=production

// Method 1: dotenv package
import 'dotenv/config'; // load .env into process.env

// Method 2: Node 20.6+ built-in
// node --env-file=.env server.js

// Access
const port = parseInt(process.env.PORT ?? '3000', 10);
const dbUrl = process.env.DATABASE_URL;

if (!dbUrl) throw new Error('DATABASE_URL is required');

// Zod validation at startup (best practice)
import { z } from 'zod';
const env = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
}).parse(process.env);`,
    output: `// If DATABASE_URL missing:
// Error: DATABASE_URL is required
// or ZodError: invalid_type at DATABASE_URL`,
    explanation: "`process.env` values are always strings — `process.env.PORT` is `'3000'`, not `3000`. You must parse numbers explicitly. `dotenv` reads a `.env` file and injects into `process.env` before your app code runs. The `--env-file` flag in Node 20.6+ does this natively. Different environments (dev, staging, prod) should have different `.env` files (or secrets managers like AWS Secrets Manager, Vault).",
    pitfall: "Never use `process.env.NODE_ENV === 'production'` to gate security-critical logic — it's too easy to misconfigure. Validate at startup instead of checking throughout the code. Also, `process.env` is mutable — test code can accidentally mutate it and affect subsequent tests if not cleaned up.",
    interviewerExpectation: {
      junior: "Know `process.env`, `dotenv`, and that env vars are strings.",
      mid: "Discuss validation at startup, `.env` vs system env, and secrets management patterns.",
      senior: "Compare secrets managers (AWS SSM, Vault, Doppler), runtime secret injection, and 12-factor app principles for config.",
    },
    realWorldUse: "Every production Node app. Config management, database URLs, API keys, feature flags — all flow through env vars. Proper handling is table-stakes for any backend role.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["process.env", "dotenv", "configuration", "environment", "secrets"],
    followUp: [
      "How do you handle secrets in production vs development?",
      "What's the 12-factor app approach to configuration?",
      "How do you validate env vars at startup?",
    ],
    related: ["N027"],
  },

  {
    id: "N005",
    file: "node",
    tier: "surface",
    topic: "EventEmitter",
    question: "What is `EventEmitter` in Node.js and when do you use it?",
    answer: "`EventEmitter` is Node's built-in pub/sub mechanism. Objects that extend `EventEmitter` can emit named events and register listeners via `.on()`, `.once()`, and `.emit()`. It's the backbone of Node's I/O APIs — streams, HTTP servers, child processes all extend `EventEmitter`. You use it when you need a callback-free way to broadcast events from an object, especially for one-to-many communication.",
    quickAnswer: "Node's built-in pub/sub. `.emit('event', data)` fires, `.on('event', cb)` listens. Streams, http.Server, etc. all extend it. Use for one-to-many async notifications.",
    example: `import { EventEmitter } from 'events';

class DataPipeline extends EventEmitter {
  process(data: string[]) {
    for (const item of data) {
      this.emit('item', item);
    }
    this.emit('done', data.length);
  }
}

const pipeline = new DataPipeline();

pipeline.on('item', (item) => console.log('Processing:', item));
pipeline.once('done', (count) => console.log(\`Done: \${count} items\`));

pipeline.process(['a', 'b', 'c']);`,
    output: `// Processing: a
// Processing: b
// Processing: c
// Done: 3 items`,
    explanation: "`.on()` registers a persistent listener (fires every emit). `.once()` fires only once then removes itself. `.off()` / `.removeListener()` removes a listener. EventEmitter is synchronous — listeners execute in registration order, synchronously when `.emit()` is called. This is unlike browser's `addEventListener` which can be async. Default max listeners is 10 (to warn about memory leaks) — change with `.setMaxListeners(n)`.",
    pitfall: "EventEmitter is synchronous — a slow listener blocks the entire emit. If a listener throws, it propagates to the emitter's call site (or crashes if no `'error'` listener). Always attach an `'error'` event listener: unhandled `'error'` events crash the process. Memory leaks: each `.on()` call retains a reference — remove listeners when done.",
    interviewerExpectation: {
      junior: "Know the API: `.on()`, `.emit()`, `.once()`, `.off()`. Know what it's used for.",
      mid: "Explain synchronous execution, the `'error'` event convention, and max listeners warning.",
      senior: "Discuss memory leak patterns (dangling listeners), custom EventEmitter architectures, and when to use EventEmitter vs Streams vs reactive patterns (RxJS).",
    },
    realWorldUse: "HTTP servers (`server.on('request', ...)`), streams, custom pub/sub inside a service layer, logging pipelines, and inter-component communication in larger Node apps.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["eventemitter", "events", "pub-sub", "streams", "listeners"],
    followUp: [
      "What happens if you emit an 'error' event with no listener?",
      "How do you prevent memory leaks with EventEmitter?",
      "What's the difference between EventEmitter and Node Streams?",
    ],
    related: ["N006", "N025"],
  },

  {
    id: "N006",
    file: "node",
    tier: "surface",
    topic: "Streams",
    question: "What are Node.js Streams and why are they important for large data?",
    answer: "Streams are EventEmitter-based objects for handling data in chunks instead of loading everything into memory. There are four types: Readable (data source), Writable (data sink), Duplex (both), and Transform (duplex that modifies data). Streams are critical for processing files, HTTP requests/responses, and any large data — they let you start processing before all data arrives and avoid blowing the heap.",
    quickAnswer: "Chunks-based data processing. 4 types: Readable, Writable, Duplex, Transform. Avoid loading large files/responses into memory. `.pipe()` chains them.",
    example: `import { createReadStream, createWriteStream } from 'fs';
import { createGzip } from 'zlib';

// Compress a large file without loading it all into memory
createReadStream('./large.log')
  .pipe(createGzip())
  .pipe(createWriteStream('./large.log.gz'))
  .on('finish', () => console.log('Compressed'));

// HTTP response is a readable stream
import http from 'http';
http.get('http://example.com', (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk); // bad for large responses
  res.on('end', () => console.log(body.length));
});

// Modern: stream pipeline (handles errors + cleanup)
import { pipeline } from 'stream/promises';
await pipeline(
  createReadStream('./large.log'),
  createGzip(),
  createWriteStream('./large.log.gz')
);`,
    output: `// Compressed
// (no OOM error even for GB-sized files)`,
    explanation: "Without streams, `fs.readFile` loads the entire file into a Buffer in memory. A 1 GB file needs 1 GB of RAM. With streams, each chunk is processed and released. `.pipe()` handles data flow automatically, including pausing the readable when the writable is overwhelmed (backpressure). `stream/promises.pipeline` is the modern way — it cleans up all streams on error, preventing resource leaks that `.pipe()` doesn't handle.",
    pitfall: "`.pipe()` does not forward errors — if the source stream errors, the destination is not automatically closed. Always use `stream/promises.pipeline` in production. Also, concatenating chunks with `+=` (string concat in `'data'` event) works for small data but defeats the purpose — use `stream.pipeline` into a `WritableStream` or collect chunks into an array and `Buffer.concat(chunks)` at the end.",
    interviewerExpectation: {
      junior: "Know the four stream types, that streams avoid loading data into memory, and basic `.pipe()` usage.",
      mid: "Explain backpressure, `pipeline` vs `pipe`, and how HTTP req/res are streams.",
      senior: "Implement custom Transform streams, discuss object mode, high-water mark tuning, and integrate streams with async iterators (`for await ... of`).",
    },
    realWorldUse: "File uploads/downloads, HTTP proxying, log processing, CSV/JSON ETL pipelines, compression, encryption. Any production file handling should use streams.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["streams", "readable", "writable", "pipe", "pipeline", "backpressure", "memory"],
    followUp: [
      "What is backpressure and how does Node handle it?",
      "When would you use a Transform stream?",
      "How do async iterators work with streams?",
    ],
    related: ["N005", "N018", "N029"],
  },

  {
    id: "N007",
    file: "node",
    tier: "surface",
    topic: "Buffer",
    question: "What is a `Buffer` in Node.js and when do you use it?",
    answer: "A `Buffer` is a fixed-size allocation of raw memory outside V8's heap, used to handle binary data (files, network packets, crypto output, images). Unlike strings, Buffers hold raw bytes. Node uses Buffers because JavaScript strings are UTF-16 encoded and can't efficiently represent arbitrary binary data. Buffers are used by the `fs`, `crypto`, `net`, and `stream` modules internally.",
    quickAnswer: "Fixed raw memory block for binary data. Used by fs, crypto, net. Created with `Buffer.from()`, `Buffer.alloc()`. Convert to string with `.toString('utf8'|'hex'|'base64')`.",
    example: `// Create
const buf1 = Buffer.from('hello', 'utf8');
const buf2 = Buffer.from([0x48, 0x65, 0x6c, 0x6c, 0x6f]);
const buf3 = Buffer.alloc(10);      // zero-filled, safe
const buf4 = Buffer.allocUnsafe(10); // uninitialized, faster but may contain old data

// Read / write
buf3.writeUInt32BE(42, 0);
console.log(buf3.readUInt32BE(0)); // 42

// Convert
console.log(buf1.toString('utf8'));   // 'hello'
console.log(buf1.toString('hex'));    // '68656c6c6f'
console.log(buf1.toString('base64')); // 'aGVsbG8='

// Compare and concat
const combined = Buffer.concat([buf1, buf2]);
console.log(combined.length); // 10`,
    output: `// 42
// hello
// 68656c6c6f
// aGVsbG8=
// 10`,
    explanation: "Buffers live outside V8's garbage-collected heap, which means they don't pressure GC but also aren't automatically freed — they're freed when the Buffer object is GC'd. `Buffer.alloc()` is safe (zero-fills memory so old process data isn't exposed). `Buffer.allocUnsafe()` is faster but may contain garbage bytes — never use it for user-facing output without filling. Encoding options: `'utf8'`, `'latin1'`, `'hex'`, `'base64'`, `'base64url'`, `'binary'`.",
    pitfall: "`new Buffer()` is deprecated and removed — it was unsafe (exposed uninitialized memory). Always use `Buffer.from()`, `Buffer.alloc()`, or `Buffer.allocUnsafe()`. Also, comparing Buffers with `===` compares references not contents — use `Buffer.compare()` or `.equals()`. Timing-safe comparison for secrets: use `crypto.timingSafeEqual()`.",
    interviewerExpectation: {
      junior: "Know Buffer exists for binary data, and the three creation methods.",
      mid: "Explain `alloc` vs `allocUnsafe`, encoding conversions, and when streams return Buffers vs strings.",
      senior: "Discuss timing-safe comparison for crypto, Buffer pooling internals, and performance implications of excessive Buffer creation in hot paths.",
    },
    realWorldUse: "File I/O, crypto (hashing, encryption output), network protocols, image processing, base64 encoding for API responses, JWT payload handling.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["buffer", "binary", "encoding", "crypto", "memory"],
    followUp: [
      "How does Buffer relate to TypedArrays (Uint8Array)?",
      "How do you safely compare two Buffers containing secrets?",
      "Why is `new Buffer()` deprecated?",
    ],
    related: ["N006"],
  },

  {
    id: "N008",
    file: "node",
    tier: "surface",
    topic: "File System",
    question: "When should you use synchronous vs asynchronous `fs` methods?",
    answer: "Async `fs` methods (callbacks, promises via `fs/promises`, streams) are correct for servers — they don't block the event loop. Sync methods (`fs.readFileSync`, `fs.writeFileSync`) block the thread until completion, acceptable only in: startup scripts, CLI tools, config loading before the server starts, or build scripts where blocking is fine. In an HTTP handler, synchronous `fs` blocks every other concurrent request.",
    quickAnswer: "Async (`fs/promises`) for server handlers — never block event loop. Sync OK only at startup (config load, CLI). Never use sync in a request handler.",
    example: `import { readFile, writeFile } from 'fs/promises';
import { readFileSync } from 'fs';

// ✅ Server handler — async
app.get('/file', async (req, res) => {
  try {
    const data = await readFile('./data.json', 'utf8');
    res.json(JSON.parse(data));
  } catch {
    res.status(500).send('Error');
  }
});

// ✅ Startup — sync is fine here
const config = JSON.parse(readFileSync('./config.json', 'utf8'));
console.log('Config loaded:', config.port);

// ✅ Streams for large files
import { createReadStream } from 'fs';
app.get('/download', (req, res) => {
  createReadStream('./large.zip').pipe(res);
});`,
    output: `// Config loaded: 3000
// (no event loop blocking for request handlers)`,
    explanation: "`fs/promises` (Node 14+) provides `readFile`, `writeFile`, `mkdir`, `stat`, `readdir`, etc. as Promise-based APIs — cleaner than callback-style `fs.readFile(path, cb)`. For files over a few MB, don't use `readFile` at all — use `createReadStream()` to avoid loading the entire file into memory. Watching files: `fs.watch()` (fast, uses OS events) vs `fs.watchFile()` (polls, slower but consistent behavior).",
    pitfall: "Using `readFileSync` in a route handler is a common Node.js performance antipattern. It can cut throughput by 10–100x under concurrent load. Also, `fs.exists()` is deprecated — use `fs.access()` or a try/catch on `stat()` instead. Don't check-then-act (TOCTOU race): instead, just try the operation and handle errors.",
    interviewerExpectation: {
      junior: "Know sync blocks the event loop; async doesn't. Know `fs/promises` exists.",
      mid: "Explain when sync is acceptable, choose between readFile and streams based on size, and handle `fs/promises` errors properly.",
      senior: "Discuss TOCTOU race conditions, `fs.watch` vs `fs.watchFile` internals, and `opendir` + `readdir` for efficient directory traversal at scale.",
    },
    realWorldUse: "File uploads, config loading, static file serving, log rotation, build tools. Every Node server touches the file system; knowing when to use which API directly affects performance.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["fs", "file-system", "async", "sync", "streams", "promises"],
    followUp: [
      "How do you safely write a file atomically (prevent partial writes)?",
      "What's the difference between `fs.watch` and `fs.watchFile`?",
      "How do you recursively read a directory in Node?",
    ],
    related: ["N001", "N006"],
  },

  {
    id: "N009",
    file: "node",
    tier: "surface",
    topic: "HTTP Module",
    question: "How do you create an HTTP server in Node.js without a framework?",
    answer: "Node's built-in `http` module provides `http.createServer(callback)`. The callback receives `IncomingMessage` (request) and `ServerResponse` (response) objects. The request body is a Readable stream — you must consume it manually. This is raw and verbose, which is why frameworks like Express/Fastify exist, but understanding the base layer explains what frameworks abstract.",
    quickAnswer: "`http.createServer((req, res) => { ... })`. req = readable stream + headers/method/url. res = writable stream, call `res.end()`. Body must be consumed manually.",
    example: `import http from 'http';

const server = http.createServer(async (req, res) => {
  // Read body
  const body = await new Promise<string>((resolve) => {
    let data = '';
    req.on('data', chunk => data += chunk);
    req.on('end', () => resolve(data));
  });

  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/echo') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(body); // echo back
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(3000, () => console.log('Server on :3000'));`,
    output: `// Server on :3000
// GET /health → {"status":"ok"}
// POST /echo → echoes request body`,
    explanation: "Everything in Express is built on top of `http.IncomingMessage` and `http.ServerResponse`. Express adds: routing (method + path matching), middleware chain, body parsing (json/urlencoded), and convenience methods (`res.json()`, `req.params`). The request body being a stream means you can't do `req.body` without first collecting all chunks — that's exactly what `express.json()` middleware does. `res.end()` must always be called or the connection hangs.",
    pitfall: "Forgetting to call `res.end()` leaves the connection open forever (client hangs). Not consuming the request body (reading it) also stalls the connection. Using `http` directly in production without a framework means you're reimplementing routing, error handling, and body parsing — use Express/Fastify unless there's a specific reason.",
    interviewerExpectation: {
      junior: "Know `http.createServer` and that req/res are streams.",
      mid: "Explain what frameworks abstract, how body parsing works at the stream level, and how `writeHead` vs `setHeader`/`statusCode` differ.",
      senior: "Discuss keep-alive connections, `http.Agent`, connection pooling, HTTP/2 (`http2` module), and when to use `https.createServer` directly.",
    },
    realWorldUse: "Teaches what Express/Fastify/Koa are built on. Also relevant for writing lightweight HTTP tools, health check endpoints, or understanding middleware internals.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["http", "server", "request", "response", "streams", "express"],
    followUp: [
      "How does Express's `app.use()` middleware chain work at the HTTP level?",
      "What's the difference between `http` and `https` modules?",
      "How does keep-alive affect Node's HTTP server performance?",
    ],
    related: ["N011", "N012"],
  },

  {
    id: "N010",
    file: "node",
    tier: "surface",
    topic: "Error Handling",
    question: "What is the error-first callback convention in Node.js?",
    answer: "Error-first (or Node-style) callbacks always take `(err, result)` as their signature. The first argument is either an Error object if something went wrong, or `null`/`undefined` if successful. Before using the result, you check `if (err)`. This was Node's original async error-passing mechanism before Promises. Modern Node code uses async/await with try/catch, but error-first callbacks appear throughout legacy code and core APIs.",
    quickAnswer: "Callback signature: `(err, result)`. Check `if (err)` first. `err` is Error object on failure, `null` on success. Legacy pattern — modern code uses async/await.",
    example: `import { readFile } from 'fs';

// Error-first callback
readFile('./data.json', 'utf8', (err, data) => {
  if (err) {
    console.error('Failed to read:', err.message);
    return; // IMPORTANT: return to stop execution
  }
  console.log('Data:', data.length, 'chars');
});

// Promisify error-first callback
import { promisify } from 'util';
const readFileAsync = promisify(readFile);

// Or use fs/promises directly
import { readFile as readFilePromise } from 'fs/promises';

async function load() {
  try {
    const data = await readFilePromise('./data.json', 'utf8');
    console.log('Data:', data.length, 'chars');
  } catch (err) {
    console.error('Failed:', (err as Error).message);
  }
}`,
    output: `// Success: Data: 1024 chars
// Failure: Failed to read: ENOENT: no such file or directory`,
    explanation: "`util.promisify()` converts any error-first callback API into a Promise-returning function. This is how the `fs/promises` module works internally. The convention exists because JavaScript had no Promises until ES6 — callbacks were the only way to signal async completion. Always `return` after handling the error branch in callbacks to prevent the success path from running with a null/undefined result.",
    pitfall: "Not returning after `if (err)` is a classic bug — code continues with `undefined` data. Also, never throw inside a callback — thrown errors in async callbacks become uncaught exceptions and crash the process (in older Node) or emit `'uncaughtException'`. Always pass errors back via the callback or reject a Promise.",
    interviewerExpectation: {
      junior: "Know the `(err, result)` pattern and to check `err` first.",
      mid: "Explain `util.promisify`, when callbacks appear in Node core, and how to convert callback APIs to Promises.",
      senior: "Discuss callback hell and why Promises/async-await were introduced, and how error domains (deprecated) attempted to solve async error handling before Promises.",
    },
    realWorldUse: "Every Node core API pre-dates Promises. Any legacy codebase, older npm packages, or raw `http`/`fs`/`crypto` callbacks use this pattern.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["callbacks", "error-handling", "error-first", "promisify", "async"],
    followUp: [
      "How do you convert a callback API to a Promise using `util.promisify`?",
      "What happens if you throw inside a callback?",
      "How does `async_hooks` relate to async error tracking?",
    ],
    related: ["N013", "N014"],
  },

  // ── Middleware & Express ───────────────────────────────────────────────────

  {
    id: "N011",
    file: "node",
    tier: "midground",
    topic: "Express Middleware",
    question: "How does Express middleware work and what is the `next()` function?",
    answer: "Express middleware is a function with signature `(req, res, next)`. The `next()` function passes control to the next middleware in the chain. Each middleware can read/modify `req`/`res`, call `next()` to continue, call `next(err)` to skip to error-handling middleware, or respond directly with `res.send()`/`res.json()`. Middleware runs in registration order — order matters.",
    quickAnswer: "Middleware: `(req, res, next)`. Call `next()` to continue chain. Call `next(err)` to jump to error handler. Respond to short-circuit. Runs in order of `app.use()` calls.",
    example: `import express from 'express';
const app = express();

// 1. Request logger
app.use((req, res, next) => {
  console.log(\`\${req.method} \${req.url}\`);
  next(); // must call next or chain halts
});

// 2. Auth middleware
app.use('/api', (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = verifyToken(token); // attach to req
  next();
});

// 3. Route handler
app.get('/api/profile', (req, res) => {
  res.json(req.user); // set by auth middleware above
});

// 4. Error-handling middleware (4 arguments!)
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});`,
    output: `// GET /api/profile
// 401 if no Authorization header
// 200 with user profile if valid token`,
    explanation: "Middleware is the Express superpower — it enables composition of cross-cutting concerns. Built-in middleware: `express.json()` (body parsing), `express.static()` (file serving), `express.urlencoded()`. Third-party: `cors`, `helmet`, `morgan`, `compression`. Error-handling middleware must have exactly 4 parameters — Express checks the arity. If you call `next(err)`, Express skips all regular middleware and jumps to the first 4-arity middleware.",
    pitfall: "Forgetting to call `next()` silently hangs the request — no response, no error, client waits forever. Adding middleware after routes means it won't run for those routes (order matters). Error middleware with only 3 params is treated as regular middleware — the `err` parameter must be the first of exactly 4.",
    interviewerExpectation: {
      junior: "Know middleware signature, what `next()` does, and that order matters.",
      mid: "Explain error middleware (4 args), route-level vs app-level middleware, and `router.use()` scoping.",
      senior: "Discuss middleware composition patterns, performance implications of middleware ordering (auth before expensive ops), and how Koa's async middleware model differs.",
    },
    realWorldUse: "Every Express app uses middleware for logging, auth, body parsing, CORS, rate limiting, compression. Understanding it deeply lets you build and debug complex middleware stacks.",
    estimatedTime: "3 min",
    interviewFrequency: "Very High",
    tags: ["express", "middleware", "next", "error-handling", "request-response"],
    followUp: [
      "How does Koa middleware differ from Express middleware?",
      "How do you share data between middleware functions?",
      "What's the difference between `app.use()` and `router.use()`?",
    ],
    related: ["N009", "N012", "N013"],
  },

  {
    id: "N012",
    file: "node",
    tier: "midground",
    topic: "REST API Design",
    question: "How do you structure a production-ready REST API in Express?",
    answer: "Production Express APIs use: `Router` to split routes by resource, controllers to handle request/response, services for business logic, separation from data access (repositories/models), error-handling middleware, validation middleware (zod/joi), async wrapper to catch thrown errors, environment-based config, and structured logging. The key is clear separation of concerns so each layer is testable independently.",
    quickAnswer: "Routes → Controllers → Services → Data layer. Separate concerns. Centralized error handler. Async wrapper for thrown errors. Validate input early. Never put business logic in route handlers.",
    example: `// routes/users.ts
import { Router } from 'express';
import { getUser, createUser } from '../controllers/users';
import { validateBody } from '../middleware/validate';
import { createUserSchema } from '../schemas/user';

const router = Router();
router.get('/:id', asyncWrap(getUser));
router.post('/', validateBody(createUserSchema), asyncWrap(createUser));
export default router;

// controllers/users.ts
export const getUser = async (req: Request, res: Response) => {
  const user = await userService.findById(req.params.id);
  if (!user) throw new NotFoundError('User not found');
  res.json(user);
};

// utils/asyncWrap.ts — catches thrown errors from async handlers
export const asyncWrap = (fn: RequestHandler): RequestHandler =>
  (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// app.ts
app.use('/api/users', usersRouter);
app.use(errorHandler); // must be last`,
    output: `// GET /api/users/123 → { id: 123, name: "Alice" }
// GET /api/users/999 → 404 { error: "User not found" }
// POST /api/users (invalid body) → 400 { error: "Validation failed" }`,
    explanation: "Express async handlers don't catch thrown errors automatically — you need an `asyncWrap` (or use `express-async-errors` package). The service layer is where business logic lives, keeping controllers thin. Validation middleware (using zod/joi) rejects bad input before it reaches the controller. Custom Error classes (NotFoundError extends Error) let the error handler return appropriate status codes based on error type.",
    pitfall: "Putting database queries directly in route handlers makes routes untestable and unmaintainable. Not wrapping async handlers means unhandled promise rejections. Using `try/catch` in every handler instead of a central error handler leads to inconsistent error responses and code duplication.",
    interviewerExpectation: {
      junior: "Know basic Express routing and that business logic shouldn't be in route handlers.",
      mid: "Structure a multi-file Express app with proper separation of concerns, async error handling, and validation.",
      senior: "Discuss testing strategies (unit test services, integration test routes), OpenAPI spec generation, versioning strategies, and performance (route caching, ETags, compression).",
    },
    realWorldUse: "Every production Node API. This structure scales from 10 to 10,000 routes and is what backend Node roles expect candidates to understand.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["express", "rest-api", "architecture", "routing", "controllers", "services"],
    followUp: [
      "How do you version a REST API in Express?",
      "How do you test Express routes with supertest?",
      "When would you choose Fastify over Express?",
    ],
    related: ["N011", "N013", "N021"],
  },

  {
    id: "N013",
    file: "node",
    tier: "midground",
    topic: "Error Handling",
    question: "How do you handle errors properly in async Node.js code?",
    answer: "Async errors propagate via rejected Promises. Use `try/catch` inside `async` functions. In Express, wrap async handlers with a helper that calls `next(err)` on rejection, then use a central error-handling middleware (4-arity) to format responses. For domain errors (not found, unauthorized), throw custom Error subclasses with status codes. Never swallow errors with empty catch blocks.",
    quickAnswer: "`try/catch` in async functions. Wrap Express handlers to forward rejection to `next(err)`. Central error middleware handles formatting. Custom Error classes for different status codes.",
    example: `// Custom error classes
class AppError extends Error {
  constructor(public message: string, public statusCode: number) {
    super(message);
    this.name = this.constructor.name;
  }
}
class NotFoundError extends AppError {
  constructor(msg = 'Not found') { super(msg, 404); }
}
class ValidationError extends AppError {
  constructor(msg: string) { super(msg, 400); }
}

// Async handler
const getUser = async (req: Request, res: Response) => {
  const user = await db.users.findById(req.params.id);
  if (!user) throw new NotFoundError();
  res.json(user);
};

// asyncWrap — forward async errors to next()
const asyncWrap = (fn: RequestHandler): RequestHandler =>
  (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Central error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  const status = err instanceof AppError ? err.statusCode : 500;
  const message = status === 500 ? 'Internal Server Error' : err.message;
  if (status === 500) console.error(err); // only log unexpected errors
  res.status(status).json({ error: message });
});`,
    output: `// GET /users/999 → 404 { "error": "Not found" }
// GET /users/abc → 400 { "error": "Invalid ID" }
// DB crash → 500 { "error": "Internal Server Error" } + server logs real error`,
    explanation: "The pattern has three parts: 1) Domain errors expressed as custom Error subclasses with status codes — they're expected and should return clean messages. 2) Unexpected errors (DB crash, null reference) — return 500 and log the full error server-side but don't leak internals to clients. 3) Central error middleware — single place to format all error responses, ensuring consistency. Without `asyncWrap`, an `async` function that throws gives you an unhandled Promise rejection (crash in older Node, warning in modern).",
    pitfall: "Leaking stack traces or DB errors to clients is a security issue — never send `err.stack` in production responses. Empty catch blocks (`catch {}`) silently swallow errors — use `catch (err) { logger.error(err); throw err; }` if you need to log before re-throwing. Also, `process.on('unhandledRejection')` is a last-resort safety net, not a normal error handling strategy.",
    interviewerExpectation: {
      junior: "Use try/catch in async functions and forward to `next(err)` in Express.",
      mid: "Build the full pattern: custom errors, asyncWrap, central handler, security-aware responses.",
      senior: "Add request correlation IDs to logs, structured logging (pino/winston), error monitoring (Sentry), and distinguish operational vs programmer errors.",
    },
    realWorldUse: "Every production API. Proper error handling is what separates production-grade code from prototypes — it affects security, debuggability, and user experience.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["error-handling", "async", "express", "custom-errors", "try-catch", "middleware"],
    followUp: [
      "What's the difference between operational errors and programmer errors?",
      "How do you add request tracing/correlation IDs to error logs?",
      "How does Fastify's error handling differ from Express?",
    ],
    related: ["N010", "N011", "N014"],
  },

  {
    id: "N014",
    file: "node",
    tier: "midground",
    topic: "Process Error Events",
    question: "What are `uncaughtException` and `unhandledRejection` and how should you handle them?",
    answer: "`uncaughtException` fires when a thrown error propagates out of all handlers to the top of the call stack. `unhandledRejection` fires when a Promise rejects with no `.catch()` handler. Both represent bugs — unhandled errors in places your code didn't expect. The recommended pattern: log the error, optionally notify Sentry/error tracker, then exit the process. Running with a process manager (PM2, Kubernetes) that restarts on crash is safer than continuing in an unknown state.",
    quickAnswer: "`uncaughtException` = thrown error with no handler. `unhandledRejection` = rejected Promise with no `.catch()`. Both = crash the process after logging. Don't try to recover — restart via PM2/k8s.",
    example: `process.on('uncaughtException', (err, origin) => {
  // Log synchronously (logger.error might be async)
  console.error('UNCAUGHT EXCEPTION:', err);
  console.error('Origin:', origin);
  // Notify error tracking
  Sentry.captureException(err);
  // Exit — state is undefined, don't try to recover
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION at:', promise);
  console.error('Reason:', reason);
  Sentry.captureException(reason);
  process.exit(1);
});

// In Node 15+, unhandledRejection crashes by default
// process.exitCode is a softer alternative to process.exit()

// Better: fix the root cause
async function riskyOperation() {
  // Don't do this:
  Promise.resolve().then(() => { throw new Error('lost'); }); // no await!
  // Do this:
  await Promise.resolve().then(() => { throw new Error('caught'); });
}`,
    output: `// UNHANDLED REJECTION at: Promise { <rejected> Error: lost }
// Reason: Error: lost
// (process exits with code 1)`,
    explanation: "Before Node 15, unhandled rejections printed a warning but didn't crash. Node 15+ crashes by default (matching `uncaughtException` behavior). This change forced proper async error handling. The `--unhandled-rejections=throw` flag controls this. Using `process.exit(1)` in these handlers is deliberate — continuing in an unknown state risks data corruption, serving wrong responses, or other subtle failures. PM2's `--restart-delay` or Kubernetes pod restart handles recovery.",
    pitfall: "Doing complex async work inside `uncaughtException` handler is dangerous — the handler must be synchronous or use synchronous logging only. The process state is undefined; any async operation might not complete. Also, `domain` (an older attempt to handle async errors) is deprecated — don't use it.",
    interviewerExpectation: {
      junior: "Know these events exist and that they signal unhandled errors.",
      mid: "Explain the exit strategy, why continuing is dangerous, and how Node 15 changed the default behavior.",
      senior: "Discuss health check probes in k8s catching crash loops, structured error reporting, async_hooks for tracking promise chains, and graceful shutdown before exit.",
    },
    realWorldUse: "Every production Node app needs these handlers as a last line of defense. They catch bugs that slipped through — especially async code where a missing `await` drops a rejection.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["uncaughtException", "unhandledRejection", "process", "error-handling", "crash"],
    followUp: [
      "Why is it dangerous to continue running after `uncaughtException`?",
      "How did Node 15 change unhandled rejection behavior?",
      "What's the relationship between `async_hooks` and tracking unhandled rejections?",
    ],
    related: ["N010", "N013", "N027"],
  },

  {
    id: "N015",
    file: "node",
    tier: "midground",
    topic: "Cluster & Scaling",
    question: "What is the Node.js `cluster` module and how does it scale a server?",
    answer: "The `cluster` module forks multiple worker processes that share the same TCP port. The master process spawns `os.cpus().length` workers, each running the same server code. The OS distributes incoming connections across workers (round-robin on Linux, first-available on Windows). This bypasses Node's single-threaded limitation for CPU-bound work and increases throughput by utilizing all cores.",
    quickAnswer: "Forks N worker processes (one per CPU core), all sharing one port. Master manages workers, workers handle requests. Multiplies throughput by core count. Alternative: PM2 cluster mode.",
    example: `import cluster from 'cluster';
import http from 'http';
import os from 'os';

if (cluster.isPrimary) {
  const numCPUs = os.cpus().length;
  console.log(\`Primary \${process.pid} starting \${numCPUs} workers\`);

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code) => {
    console.log(\`Worker \${worker.process.pid} died (code \${code}), restarting...\`);
    cluster.fork(); // auto-restart dead workers
  });
} else {
  // Worker — each runs an independent server
  http.createServer((req, res) => {
    res.writeHead(200);
    res.end(\`Handled by worker \${process.pid}\`);
  }).listen(3000);

  console.log(\`Worker \${process.pid} started\`);
}`,
    output: `// Primary 1234 starting 8 workers
// Worker 1235 started ... Worker 1242 started
// GET / → "Handled by worker 1237" (varies)`,
    explanation: "Each worker is a separate Node.js process with its own V8 heap, memory, and event loop. They don't share memory (unlike threads) — inter-worker communication is via IPC (`worker.send()`). The cluster module doesn't help with CPU-intensive tasks in a single request — for that, use Worker Threads. Cluster helps when you have many concurrent I/O-bound requests. PM2's `--instances max` does the same thing with process management baked in.",
    pitfall: "Stateful in-memory storage (sessions, caches) can't be shared across cluster workers. Each worker has its own copy. Use Redis or a database for shared state. Also, cluster doesn't help if bottleneck is a single slow DB query — profile first.",
    interviewerExpectation: {
      junior: "Know cluster exists and why (use all CPU cores).",
      mid: "Explain worker processes, shared port, IPC, and why in-memory state breaks with cluster.",
      senior: "Compare cluster vs Worker Threads vs PM2 vs container orchestration (k8s horizontal scaling). Discuss sticky sessions and when load balancing needs session affinity.",
    },
    realWorldUse: "Single-server Node.js apps that need to utilize all CPU cores. Modern production often uses container orchestration instead, but cluster is still relevant for VPS deployments.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["cluster", "scaling", "workers", "multi-core", "processes", "pm2"],
    followUp: [
      "How do you share state between cluster workers?",
      "When would you use Worker Threads instead of cluster?",
      "How does PM2's cluster mode differ from the built-in cluster module?",
    ],
    related: ["N001", "N016"],
  },

  {
    id: "N016",
    file: "node",
    tier: "midground",
    topic: "Worker Threads",
    question: "What are Worker Threads in Node.js and when should you use them?",
    answer: "Worker Threads (`worker_threads` module) run JavaScript in separate threads within the same process. Unlike cluster workers, they share memory via `SharedArrayBuffer` and communicate via `postMessage`. Use them for CPU-intensive work (image processing, heavy crypto, ML inference, JSON parsing of huge payloads) that would otherwise block the main event loop. Not for I/O — that's already non-blocking.",
    quickAnswer: "Threads (not processes) for CPU-heavy work. Share memory via `SharedArrayBuffer`, communicate via `postMessage`. Use for: image processing, heavy crypto, data transformations. NOT for I/O.",
    example: `// main.ts
import { Worker } from 'worker_threads';

function runWorker(data: number[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js', { workerData: data });
    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(\`Worker exited with code \${code}\`));
    });
  });
}

// Offload CPU work
const sum = await runWorker([1, 2, 3, 4, 5]);
console.log('Sum:', sum);

// worker.js
import { parentPort, workerData } from 'worker_threads';
// CPU-intensive computation
const result = (workerData as number[]).reduce((a, b) => a + b, 0);
parentPort!.postMessage(result);`,
    output: `// Sum: 15
// (main thread event loop unblocked during computation)`,
    explanation: "Worker threads have their own V8 instance and event loop but share the process memory space (unlike cluster which creates separate processes). `SharedArrayBuffer` + `Atomics` enable shared memory with synchronization primitives. Worker threads are ideal for: CPU-bound work, parallel data processing, preventing event loop blocking. Spawning workers has overhead — use a thread pool (like `piscina` library) instead of spawning per-request.",
    pitfall: "Most Node.js objects are NOT transferable to workers — you can't pass a database connection or stream. You can transfer `ArrayBuffer` (zero-copy), `SharedArrayBuffer`, and serialize-able data. Don't spawn a new worker per request — the overhead dominates. Use a worker pool (piscina) for high-volume workloads.",
    interviewerExpectation: {
      junior: "Know Worker Threads exist for CPU work, not I/O.",
      mid: "Explain message passing, transferable objects, and the thread pool pattern with piscina.",
      senior: "Discuss `SharedArrayBuffer` + `Atomics` for lock-free data structures, Atomics.wait/notify for synchronization, and when Worker Threads vs child_process vs cluster is the right choice.",
    },
    realWorldUse: "Image/video processing APIs, ML model inference, heavy cryptography (bcrypt at high work factors), large JSON parsing, any synchronous computation that takes >10ms.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["worker-threads", "cpu", "concurrency", "shared-memory", "piscina"],
    followUp: [
      "What's the difference between Worker Threads and the cluster module?",
      "How do you implement a worker pool?",
      "What data can you transfer between threads with zero copy?",
    ],
    related: ["N001", "N015"],
  },

  {
    id: "N017",
    file: "node",
    tier: "midground",
    topic: "libuv Thread Pool",
    question: "What operations use libuv's thread pool and why does it matter?",
    answer: "libuv's thread pool (default 4 threads) handles operations that don't have async OS-level support: `fs` operations (most), DNS lookups (`dns.lookup`), crypto (`crypto.pbkdf2`, `crypto.scrypt`, `crypto.randomBytes`), and `zlib`. Network I/O (TCP, UDP, HTTP) goes directly to the OS event queue — no thread pool needed. If you exhaust the 4 threads with slow operations, subsequent thread-pool tasks queue up — causing hidden latency.",
    quickAnswer: "Thread pool (4 default): `fs`, `dns.lookup`, `crypto.pbkdf2`/`scrypt`, `zlib`. Not for network I/O (OS handles that). Exhaust 4 threads → queued latency. Set UV_THREADPOOL_SIZE to increase.",
    example: `// These use the thread pool (one of 4 slots each):
import { readFile } from 'fs/promises';
import { pbkdf2 } from 'crypto';
import { promisify } from 'util';
const pbkdf2Async = promisify(pbkdf2);

// 4 concurrent bcrypt-equivalent ops = pool full
// 5th request waits for a slot
const concurrent = Array.from({ length: 8 }, () =>
  pbkdf2Async('password', 'salt', 100000, 32, 'sha256')
);
// Thread pool: first 4 start immediately
// Next 4 wait for a free thread

// Increase pool size (must set before Node starts, or at startup)
// UV_THREADPOOL_SIZE=16 node server.js
process.env.UV_THREADPOOL_SIZE = '16'; // less reliable after startup

// dns.lookup uses thread pool — use dns.resolve instead for high volume
import dns from 'dns';
dns.lookup('example.com', cb);    // thread pool
dns.resolve4('example.com', cb);  // async OS (no thread pool)`,
    output: `// 4 pbkdf2 start immediately
// 4 more wait ~2s for a free slot
// Total: ~4s instead of ~2s if pool had 8 slots`,
    explanation: "The default pool size of 4 was chosen for typical hardware in 2012. Modern servers have 16-128 cores. If your API calls `crypto.scrypt` for every login, 5 concurrent logins will queue 1 login. Under load, this becomes significant latency. `UV_THREADPOOL_SIZE` max is 1024. For `dns.lookup` at scale: switch to `dns.resolve*` methods which use the async DNS resolver (no thread pool). For crypto: tune the pool size or offload to a dedicated service.",
    pitfall: "`UV_THREADPOOL_SIZE` as an environment variable must be set before Node starts. Setting it with `process.env.UV_THREADPOOL_SIZE = '16'` inside a running Node app is not guaranteed to work (libuv reads it once at startup). Set it via the OS environment or use `--env-file`.",
    interviewerExpectation: {
      junior: "Know the thread pool exists and what it handles.",
      mid: "Explain the 4-thread default, which operations use it, and how to tune it.",
      senior: "Diagnose thread pool starvation using clinic.js or async_hooks, tune pool size based on workload, and use `dns.resolve` to bypass the pool for DNS.",
    },
    realWorldUse: "Critical for auth services doing bcrypt/scrypt, file-heavy APIs, or any high-concurrency workload using crypto. Thread pool starvation is a subtle performance bug that only appears under load.",
    estimatedTime: "3 min",
    interviewFrequency: "Low",
    tags: ["libuv", "thread-pool", "crypto", "dns", "fs", "performance", "UV_THREADPOOL_SIZE"],
    followUp: [
      "How do you detect thread pool starvation?",
      "Why does `dns.lookup` use the thread pool but `dns.resolve` doesn't?",
      "What's the maximum value for UV_THREADPOOL_SIZE?",
    ],
    related: ["N001", "N015", "N016"],
  },

  {
    id: "N018",
    file: "node",
    tier: "midground",
    topic: "Streams",
    question: "What is backpressure in Node.js streams and how does it work?",
    answer: "Backpressure is when a writable stream can't consume data as fast as the readable produces it. Without backpressure handling, data piles up in memory, causing OOM crashes. Node handles it via a `highWaterMark` (buffer threshold): when the writable's buffer is full, `.write()` returns `false`, signaling the readable to pause. When the buffer drains, the writable emits `'drain'`, and the readable resumes. `.pipe()` and `stream/promises.pipeline` handle this automatically.",
    quickAnswer: "Backpressure = readable faster than writable. Writable `.write()` returns `false` → readable pauses. `'drain'` event → resume. `.pipe()` and `pipeline()` handle it automatically.",
    example: `import { createReadStream, createWriteStream } from 'fs';

// ✅ pipe() handles backpressure automatically
createReadStream('./large.file').pipe(createWriteStream('./output.file'));

// Manual backpressure (for custom streams)
const readable = createReadStream('./large.file');
const writable = createWriteStream('./output.file');

readable.on('data', (chunk) => {
  const canContinue = writable.write(chunk);
  if (!canContinue) {
    readable.pause();  // stop reading until writable drains
    writable.once('drain', () => readable.resume());
  }
});

readable.on('end', () => writable.end());

// ✅ Modern: async iteration (backpressure automatic)
import { createReadStream } from 'fs';
const source = createReadStream('./large.file');
for await (const chunk of source) {
  await processChunk(chunk); // naturally handles backpressure
}`,
    output: `// No OOM, even for GB-size files
// Memory usage stays bounded (≈ highWaterMark per stream)`,
    explanation: "`highWaterMark` defaults to 16KB for byte streams and 16 objects for object-mode streams. When buffered data exceeds `highWaterMark`, the stream goes into 'paused' mode. The `'drain'` event fires when the buffer goes below the threshold. Without backpressure: imagine reading 10 GB/s from a fast SSD into a slow network socket — the entire file would buffer in memory before any bytes reach the wire. With backpressure, only ~16KB sits in memory at a time.",
    pitfall: "The most common backpressure mistake: ignoring the return value of `.write()` and not pausing the source. Another: using `'data'` event without pausing in a tight loop — this puts the readable in flowing mode with no backpressure. `highWaterMark` is a threshold, not a hard limit — Buffers can temporarily exceed it.",
    interviewerExpectation: {
      junior: "Know backpressure exists and that `.pipe()` handles it.",
      mid: "Explain the highWaterMark, `.write()` return value, pause/resume, and `'drain'` event.",
      senior: "Implement custom readable/writable with proper backpressure, tune highWaterMark for throughput vs memory, and use async iteration for controlled consumption.",
    },
    realWorldUse: "File upload/download APIs, HTTP proxy servers, ETL pipelines, any data processing where producer and consumer have different speeds. Incorrect handling = OOM crashes under load.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["streams", "backpressure", "highWaterMark", "pipe", "pipeline", "memory"],
    followUp: [
      "How does `highWaterMark` affect memory usage?",
      "What happens if you never pause a readable stream?",
      "How do async iterators handle backpressure for streams?",
    ],
    related: ["N006", "N029"],
  },

  {
    id: "N019",
    file: "node",
    tier: "midground",
    topic: "Memory Management",
    question: "What are common causes of memory leaks in Node.js and how do you detect them?",
    answer: "Common Node memory leaks: (1) Global variables accumulating data, (2) EventEmitter listeners never removed, (3) Closures retaining large objects, (4) Cache growing unbounded, (5) Timers (`setInterval`) keeping references alive, (6) Circular references preventing GC (less common since V8 uses mark-and-sweep). Detection: heap snapshot comparison via `--inspect`, `v8.writeHeapSnapshot()`, or tools like clinic.js, memwatch-next.",
    quickAnswer: "Leaks: event listeners not removed, unbounded caches/arrays, setInterval keeping refs, global state growth. Detect: heap snapshots (`--inspect` + Chrome DevTools), clinic.js, `process.memoryUsage()`.",
    example: `// ❌ Leak 1: EventEmitter listener never removed
class Service extends EventEmitter {}
const service = new Service();
// Called repeatedly — adds new listener each time, old ones never GC'd
function setupHandler() {
  service.on('data', (d) => processData(d));
}

// ✅ Fix: remove listener when done
const handler = (d: unknown) => processData(d);
service.on('data', handler);
cleanup(() => service.off('data', handler));

// ❌ Leak 2: Unbounded cache
const cache = new Map<string, unknown>();
app.get('/data/:id', async (req, res) => {
  cache.set(req.params.id, await fetchData(req.params.id)); // grows forever
  res.json(cache.get(req.params.id));
});

// ✅ Fix: LRU cache with size limit
import { LRUCache } from 'lru-cache';
const cache = new LRUCache({ max: 500, ttl: 1000 * 60 * 5 });

// Detect: monitor heap
setInterval(() => {
  const { heapUsed } = process.memoryUsage();
  console.log('Heap:', Math.round(heapUsed / 1024 / 1024), 'MB');
}, 5000);`,
    output: `// Heap: 45 MB
// Heap: 47 MB
// Heap: 92 MB  ← growing = possible leak
// Heap: 94 MB`,
    explanation: "V8 uses generational GC (young gen + old gen). Most objects are short-lived (young gen). Long-lived objects (module-level maps, caches) go to old gen. A leak is when old gen grows indefinitely. `process.memoryUsage()` gives: `heapTotal` (allocated), `heapUsed` (in use), `external` (Buffer/C++ memory), `rss` (total process). Heap snapshot comparison in Chrome DevTools shows what objects accumulated between snapshots — find the growing class.",
    pitfall: "Memory that appears to be a leak might just be V8 not GC-ing immediately (lazy GC). Run `global.gc()` (requires `--expose-gc` flag) to force GC before comparing. Also, `rss` can appear high due to OS memory page caching — look at `heapUsed` trend over time, not a single snapshot.",
    interviewerExpectation: {
      junior: "List common leak causes (event listeners, global state, timers).",
      mid: "Use `--inspect` and Chrome DevTools to take heap snapshots, compare them, and identify the leaking class.",
      senior: "Analyze retainer trees in heap snapshots, use `WeakRef`/`WeakMap`/`FinalizationRegistry` appropriately, and profile with clinic.js in production-like conditions.",
    },
    realWorldUse: "Long-running Node servers (APIs, WebSocket servers) accumulate leaks over days/weeks. Without detection, restarts become necessary. Proper memory management is required for 24/7 uptime.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["memory-leak", "heap", "gc", "event-listeners", "cache", "profiling"],
    followUp: [
      "How do you take a heap snapshot in production?",
      "What is a retainer tree and how do you read it?",
      "When should you use `WeakMap` instead of `Map`?",
    ],
    related: ["N005", "N025"],
  },

  {
    id: "N020",
    file: "node",
    tier: "midground",
    topic: "Security",
    question: "What are the most important security measures for a production Node.js API?",
    answer: "Essential Node API security: (1) `helmet` — sets secure HTTP headers, (2) Rate limiting — prevent brute force and DDoS, (3) Input validation — reject malformed data early, (4) SQL/NoSQL injection prevention — parameterized queries / ODM sanitization, (5) Authentication — JWT or session cookies with proper secrets, (6) CORS — whitelist only known origins, (7) Avoid `eval()` and `child_process.exec()` with user input, (8) Keep dependencies updated, (9) HTTPS only, (10) Never log secrets.",
    quickAnswer: "helmet + rate limiting + input validation + parameterized queries + JWT/session + CORS whitelist + no eval/exec with user input + HTTPS + dependency audit.",
    example: `import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

const app = express();

// 1. Helmet — secure HTTP headers
app.use(helmet());

// 2. Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// Stricter for auth endpoints
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });
app.use('/api/auth', authLimiter);

// 3. Input validation
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

app.post('/api/auth/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json(result.error);
  // ... proceed with validated data
});

// 4. CORS — whitelist only
import cors from 'cors';
app.use(cors({ origin: ['https://myapp.com', 'https://www.myapp.com'] }));

// ❌ Never do this:
// app.get('/run', (req, res) => eval(req.query.code)); // RCE
// const { exec } = require('child_process');
// exec(\`ls \${req.params.dir}\`); // command injection`,
    output: `// POST /api/auth/login with invalid email
// → 400 { "error": "Invalid email format" }
// 6th login attempt in 15 min
// → 429 Too Many Requests`,
    explanation: "`helmet` sets: `Content-Security-Policy`, `X-Frame-Options`, `X-XSS-Protection`, `Strict-Transport-Security`, `X-Content-Type-Options`, and others. Rate limiting prevents credential stuffing and brute force. SQL injection is prevented by parameterized queries (never string concat with user input). Command injection is prevented by never passing user data to `exec()` — use `execFile()` with separate arguments array if you must. Dependency vulnerabilities: `npm audit` weekly, automate with Dependabot.",
    pitfall: "CORS misconfiguration is a common vulnerability: `origin: '*'` with credentials enabled is invalid (browser blocks it), but some configs allow all origins with credentials in production. Also, rate limiting in-process doesn't help if you have multiple instances — use Redis-backed rate limiting (redis-rate-limiter, express-rate-limit with redis store).",
    interviewerExpectation: {
      junior: "Know helmet, HTTPS, and that user input must be validated.",
      mid: "Implement rate limiting, input validation with zod, CORS whitelist, and JWT auth correctly.",
      senior: "Discuss OWASP Top 10 in Node context, rate limiting with Redis across instances, secrets rotation, dependency supply chain security, and security headers tuning.",
    },
    realWorldUse: "Every production API. Security is non-negotiable — a single misconfiguration can expose user data or allow remote code execution.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["security", "helmet", "rate-limiting", "cors", "injection", "authentication", "owasp"],
    followUp: [
      "How do you prevent NoSQL injection in MongoDB?",
      "How does CSRF protection work in a REST API?",
      "How do you store secrets securely in production?",
    ],
    related: ["N021", "N012"],
  },

  {
    id: "N021",
    file: "node",
    tier: "midground",
    topic: "Authentication",
    question: "How do you implement JWT authentication in a Node.js API?",
    answer: "JWT authentication flow: (1) User logs in with credentials, (2) Server verifies credentials and signs a JWT (`jsonwebtoken.sign()`) with a secret, (3) Client stores JWT and sends it in `Authorization: Bearer <token>` header, (4) Server middleware verifies the token (`jsonwebtoken.verify()`), extracts the payload, and attaches user to `req`. Access tokens should be short-lived (15min); refresh tokens longer (7d) and stored in HttpOnly cookies.",
    quickAnswer: "Login → verify creds → sign JWT with secret → client sends as Bearer header → middleware verifies on every request. Short-lived access token (15min) + refresh token in HttpOnly cookie.",
    example: `import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

// Sign tokens
function createTokens(userId: string) {
  const access = jwt.sign({ sub: userId }, ACCESS_SECRET, { expiresIn: '15m' });
  const refresh = jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: '7d' });
  return { access, refresh };
}

// Auth middleware
function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token' });
  }
  try {
    const payload = jwt.verify(header.slice(7), ACCESS_SECRET) as { sub: string };
    req.userId = payload.sub;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: 'Token expired' });
    }
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Login route
app.post('/auth/login', async (req, res) => {
  const user = await verifyCredentials(req.body.email, req.body.password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const { access, refresh } = createTokens(user.id);
  res.cookie('refreshToken', refresh, { httpOnly: true, secure: true, sameSite: 'strict' });
  res.json({ accessToken: access });
});`,
    output: `// POST /auth/login → { accessToken: "eyJhbGc..." }
// GET /api/profile (with Bearer token) → user data
// GET /api/profile (expired token) → 401 { "error": "Token expired" }`,
    explanation: "JWT payload is base64-encoded, NOT encrypted — never put secrets in it. `jwt.verify()` checks the signature and expiry. Store refresh tokens in HttpOnly cookies (XSS-safe) and access tokens in memory (not localStorage, which is XSS-accessible). Implement a refresh endpoint that takes the refresh cookie, verifies it, and issues a new access token. Token revocation: keep a blacklist in Redis (or use short expiry + refresh). Rotate signing secrets periodically.",
    pitfall: "Using `jwt.decode()` instead of `jwt.verify()` doesn't validate the signature — it trusts any token. Storing JWTs in localStorage exposes them to XSS. Using `algorithm: 'none'` (no signature) is a critical vulnerability. Always specify `{ algorithms: ['HS256'] }` in verify to prevent algorithm confusion attacks.",
    interviewerExpectation: {
      junior: "Know the login → sign → verify flow and that Bearer tokens go in the Authorization header.",
      mid: "Implement access + refresh token rotation, HttpOnly cookie for refresh, and proper error handling for expired vs invalid tokens.",
      senior: "Compare JWT vs opaque tokens (session IDs), token revocation strategies, algorithm confusion attacks, and RS256 (asymmetric) vs HS256 (shared secret) for microservices.",
    },
    realWorldUse: "Every authenticated API. JWT is the most common auth mechanism for SPAs and mobile apps communicating with Node APIs.",
    estimatedTime: "4 min",
    interviewFrequency: "Very High",
    tags: ["jwt", "authentication", "authorization", "express", "security", "cookies"],
    followUp: [
      "How do you revoke a JWT before it expires?",
      "What's the difference between HS256 and RS256?",
      "Why store the refresh token in an HttpOnly cookie instead of localStorage?",
    ],
    related: ["N020", "N012"],
  },

  {
    id: "N022",
    file: "node",
    tier: "midground",
    topic: "Database Integration",
    question: "How does connection pooling work in Node.js database clients?",
    answer: "A connection pool maintains a set of open database connections that are reused across requests. Without pooling, every query opens a new connection (expensive: TCP handshake + auth + setup) and closes it after. With pooling, connections are borrowed, used, and returned. Pool size (typically 5–20) should match the DB's max_connections divided by number of app instances. Knex, Prisma, pg, and Sequelize all support pooling.",
    quickAnswer: "Pool = pre-opened connections reused across requests. Avoid connection overhead per query. Configure: min pool, max pool, idle timeout. Max connections / app instances = pool size per instance.",
    example: `import { Pool } from 'pg';

// Single pool for the entire app (module-level — cached by require)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,          // max open connections
  min: 2,           // keep 2 warm
  idleTimeoutMillis: 30_000,   // release idle connections after 30s
  connectionTimeoutMillis: 2_000, // fail fast if can't get connection
});

// Use the pool — automatically acquires and releases
export async function getUser(id: string) {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0];
}

// With Prisma (pool managed automatically)
import { PrismaClient } from '@prisma/client';
// One instance per app (module caching ensures this)
export const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

// Cleanup on shutdown
process.on('SIGTERM', async () => {
  await pool.end();
  await prisma.$disconnect();
});`,
    output: `// Request 1: borrows connection, runs query, returns to pool
// Request 2: reuses same connection (no TCP handshake)
// 11th concurrent request: waits up to 2s for a free slot or fails`,
    explanation: "Without pooling, 100 concurrent requests = 100 new TCP connections to Postgres. Each costs ~10ms handshake + auth. With a pool of 10, the first 10 requests run immediately, the rest queue. The queue timeout (`connectionTimeoutMillis`) prevents indefinite blocking. Module-level singleton is crucial — the `PrismaClient` or `Pool` must not be re-instantiated per request (a common mistake in serverless environments). For serverless (Lambda, Vercel), use `pg-bouncer` or `Prisma Accelerate` which pool at the proxy level.",
    pitfall: "Creating `new PrismaClient()` per request (common mistake in Next.js API routes) creates a new connection pool every invocation, rapidly exhausting DB max_connections. The fix: export a singleton with module-level caching. In development with hot-reload, the singleton may be re-created — use `global` to persist across HMR.",
    interviewerExpectation: {
      junior: "Know connection pooling exists and why it's important.",
      mid: "Configure pool size correctly, explain the module-singleton pattern, and handle pool errors.",
      senior: "Tune pool size based on load and DB limits, implement health checks, explain serverless connection challenges and solutions (PgBouncer, Neon, Prisma Accelerate).",
    },
    realWorldUse: "Every Node app with a database. Incorrect pooling configuration is a top cause of database outages under load ('FATAL: remaining connection slots are reserved').",
    estimatedTime: "3 min",
    interviewFrequency: "High",
    tags: ["database", "connection-pool", "postgres", "prisma", "performance", "serverless"],
    followUp: [
      "How do you handle the Prisma singleton in Next.js development with hot reload?",
      "What is PgBouncer and when would you use it?",
      "How do you size a connection pool for a given workload?",
    ],
    related: ["N012", "N027"],
  },

  // ── Deep / Bedrock ────────────────────────────────────────────────────────

  {
    id: "N023",
    file: "node",
    tier: "bedrock",
    topic: "Event Loop",
    question: "What is the difference between `process.nextTick()`, `setImmediate()`, and `Promise.then()`?",
    answer: "`process.nextTick()` fires at the end of the current operation, before the event loop continues — even before I/O and timers. Promises (microtasks) also run before the next event loop tick. `setImmediate()` runs in the check phase of the event loop — after I/O callbacks. Order: `nextTick` → Promise microtasks → `setImmediate` → `setTimeout(0)`. `nextTick` can starve the event loop if called recursively.",
    quickAnswer: "Order: `process.nextTick` → Promise `.then()` → `setImmediate` → `setTimeout(fn, 0)`. nextTick runs before all I/O. setImmediate runs after I/O callbacks in check phase.",
    example: `setTimeout(() => console.log('1: setTimeout'), 0);
setImmediate(() => console.log('2: setImmediate'));
Promise.resolve().then(() => console.log('3: Promise.then'));
process.nextTick(() => console.log('4: nextTick'));
console.log('5: synchronous');`,
    output: `// 5: synchronous
// 4: nextTick          ← runs before event loop resumes
// 3: Promise.then      ← microtask, after nextTick queue
// 2: setImmediate      ← check phase (usually before setTimeout)
// 1: setTimeout        ← timer phase
//
// Note: setImmediate vs setTimeout(0) order varies outside I/O callbacks`,
    explanation: "Node's event loop has 6 phases. Between each phase (and between each callback), Node drains the `nextTick` queue first, then the microtask queue (Promises). `setImmediate` runs in the check phase, after I/O callbacks. `setTimeout(fn, 0)` runs in the timer phase on the next tick. When called inside an I/O callback, `setImmediate` always runs before `setTimeout(fn, 0)`. Outside I/O, the order between them is implementation-dependent. Use `nextTick` sparingly — a recursive `nextTick` loop starves all I/O.",
    pitfall: "Overusing `process.nextTick` for recursion can starve the event loop and block I/O indefinitely. Example: a recursive function using `nextTick` for 'async' iteration will never yield to I/O callbacks. Use `setImmediate` for recursion that should yield to I/O between iterations. Also, `queueMicrotask()` is the standards-compliant way to queue microtasks (same queue as Promise.then).",
    interviewerExpectation: {
      junior: "Predict output of mixed setTimeout/Promise/nextTick code.",
      mid: "Explain event loop phases, why nextTick fires before Promises, and starvation risk.",
      senior: "Discuss `queueMicrotask`, `async_hooks` for tracking context across ticks, and libuv's internal phase ordering implementation.",
    },
    realWorldUse: "Understanding timing for: deferred callbacks that should fire before I/O, recursive async iteration, and debugging subtle ordering issues in complex async code.",
    estimatedTime: "4 min",
    interviewFrequency: "High",
    tags: ["event-loop", "nextTick", "setImmediate", "microtask", "setTimeout", "async"],
    followUp: [
      "Why can `process.nextTick` starve the event loop?",
      "What's the difference between `process.nextTick` and `queueMicrotask`?",
      "When would you prefer `setImmediate` over `process.nextTick`?",
    ],
    related: ["N001"],
  },

  {
    id: "N024",
    file: "node",
    tier: "bedrock",
    topic: "Memory Management",
    question: "How does V8's garbage collection work in Node.js?",
    answer: "V8 uses generational garbage collection with a young generation (Scavenger) and old generation (Mark-and-Sweep/Mark-Compact). New objects land in young gen's 'from-space' (1–8 MB). Surviving two GC cycles promotes them to old gen. Young gen GC is frequent and fast (<1ms). Old gen GC is infrequent but slow (mark-sweep can pause for 50–200ms). Large objects (>large_object_space threshold) go directly to old gen. V8 runs GC incrementally and concurrently to reduce pauses.",
    quickAnswer: "Generational GC: young gen (fast, frequent scavenges) → old gen (slow, mark-sweep). Young gen survivors promoted after 2 cycles. Old gen pauses are the expensive ones. `--max-old-space-size` controls heap limit.",
    example: `// Force GC (requires --expose-gc flag)
// node --expose-gc app.js
if (global.gc) {
  global.gc(); // useful in tests to verify memory cleanup
}

// Monitor GC
const v8 = require('v8');
console.log(v8.getHeapStatistics());
// { total_heap_size, used_heap_size, heap_size_limit, etc. }

// Tune heap size
// node --max-old-space-size=4096 app.js  (4GB old gen)

// GC-friendly patterns
// ✅ Pool objects instead of creating new ones in hot paths
// ✅ Use typed arrays for large numeric data (live outside GC heap)
// ✅ Avoid holding references to large objects in closures

// Track GC events (Node 16+)
const { PerformanceObserver } = require('perf_hooks');
const obs = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.entryType === 'gc') {
      console.log('GC:', entry.kind, Math.round(entry.duration), 'ms');
    }
  }
});
obs.observe({ entryTypes: ['gc'] });`,
    output: `// GC: 1 (Scavenge) 0 ms    ← young gen, fast
// GC: 2 (MarkSweepCompact) 87 ms  ← old gen, slow pause`,
    explanation: "Young gen uses a semi-space copy collector (Scavenge): live objects copied from 'from-space' to 'to-space', dead objects discarded. Very fast but requires 2x memory overhead. Old gen uses mark-sweep (find live objects, free dead ones) + mark-compact (defragment). Incremental marking spreads GC work across multiple event loop ticks. Concurrent marking (background threads) runs GC work without stopping JS. Despite this, 'stop-the-world' pauses still happen during finalization.",
    pitfall: "The default `--max-old-space-size` is 1.5GB on 64-bit (legacy: 1.4GB, recent: based on available RAM). A memory leak fills old gen, triggers frequent mark-sweep, and causes 'GC thrashing' — the server spends more time in GC than executing code. Monitor `v8.getHeapStatistics().used_heap_size` / `total_heap_size` ratio.",
    interviewerExpectation: {
      junior: "Know GC exists, that it can cause pauses, and that memory leaks prevent GC.",
      mid: "Explain young vs old gen, why old gen pauses are expensive, and how to tune `--max-old-space-size`.",
      senior: "Discuss incremental/concurrent marking, GC thrashing diagnosis, object pooling patterns, TypedArray for GC pressure reduction, and reading V8 GC traces (`--trace-gc`).",
    },
    realWorldUse: "Performance tuning for high-throughput Node APIs. GC pauses cause latency spikes; understanding them helps optimize object allocation patterns and tune Node's heap size.",
    estimatedTime: "4 min",
    interviewFrequency: "Low",
    tags: ["gc", "v8", "memory", "heap", "young-gen", "old-gen", "performance"],
    followUp: [
      "What is `--max-old-space-size` and how do you choose the right value?",
      "What is GC thrashing and how do you diagnose it?",
      "How do TypedArrays reduce GC pressure?",
    ],
    related: ["N019"],
  },

  {
    id: "N025",
    file: "node",
    tier: "bedrock",
    topic: "EventEmitter",
    question: "How does the EventEmitter max listeners warning work and how do you avoid listener memory leaks?",
    answer: "Node emits a `MaxListenersExceededWarning` when more than 10 listeners are added to a single event on one emitter. This warns of a likely memory leak — the most common cause is adding listeners in a loop or inside request handlers without removing them. Fix: call `emitter.setMaxListeners(n)` if you genuinely need more, remove listeners with `.off()` when done, or use `.once()` for one-time handlers. Track listeners with `.listenerCount()` and `.rawListeners()`.",
    quickAnswer: "Warning fires at >10 listeners on one event. Common cause: listener added per request without removal. Fix: `.once()`, `.off()` on cleanup, `setMaxListeners(n)` if legitimately needed. Check with `.listenerCount()`.",
    example: `import { EventEmitter } from 'events';
const emitter = new EventEmitter();

// ❌ Leak: listener added every request, never removed
app.get('/subscribe', (req, res) => {
  emitter.on('update', (data) => res.write(JSON.stringify(data)));
  // connection closes but listener persists!
});

// ✅ Fix: remove listener when connection closes
app.get('/subscribe', (req, res) => {
  const handler = (data: unknown) => res.write(JSON.stringify(data));
  emitter.on('update', handler);
  req.on('close', () => emitter.off('update', handler)); // cleanup!
  res.setHeader('Content-Type', 'text/event-stream');
});

// ✅ Use .once() for one-time listeners
emitter.once('ready', () => startProcessing());

// Check listener count
console.log(emitter.listenerCount('update'));

// Suppress warning for intentional high counts
emitter.setMaxListeners(50);

// Or globally (use with care)
EventEmitter.defaultMaxListeners = 20;`,
    output: `// (MaxListenersExceededWarning) if >10 listeners on 'update'
// After cleanup: listenerCount drops back to 0`,
    explanation: "The warning is a heuristic — it doesn't definitively mean there's a leak, but 10+ listeners on one event in a server is suspicious. The warning includes a stack trace pointing to where the 11th listener was added. Legitimate cases for high listener counts: a pub/sub hub with many subscribers, `process.on('SIGTERM', ...)` in a library that multiple modules register. WeakRef-based listeners: Node doesn't natively support weak references in EventEmitter — if you need GC-safe event subscriptions, use a WeakRef manually.",
    pitfall: "Server-Sent Events (SSE) and WebSocket servers are notorious for this leak — a listener per connected client, never cleaned up on disconnect. Always listen to `req.on('close', ...)` or `socket.on('disconnect', ...)` to clean up. Also, `EventEmitter.defaultMaxListeners = 0` disables the warning entirely — don't do this, you lose the leak detection.",
    interviewerExpectation: {
      junior: "Know the warning exists and that it signals a potential leak.",
      mid: "Debug where the leak occurs, fix with `.off()` on cleanup, and know when `.once()` vs `.on()` is appropriate.",
      senior: "Build a pub/sub system that properly tracks and cleans up subscriptions, implement WeakRef-based subscription patterns, and profile EventEmitter listener counts in production.",
    },
    realWorldUse: "SSE endpoints, WebSocket servers, event-driven microservices, and any long-lived server that attaches per-connection listeners to shared emitters.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["eventemitter", "memory-leak", "listeners", "once", "off", "sse", "cleanup"],
    followUp: [
      "How do you debug which listeners are attached to an emitter?",
      "How do you implement Server-Sent Events without leaking listeners?",
      "What's the difference between `removeListener` and `removeAllListeners`?",
    ],
    related: ["N005", "N019"],
  },

  {
    id: "N026",
    file: "node",
    tier: "bedrock",
    topic: "Debugging",
    question: "How do you debug a running Node.js application?",
    answer: "Node's built-in debugger uses V8 Inspector Protocol. Start with `node --inspect app.js` (or `--inspect-brk` to pause before first line). Open `chrome://inspect` in Chrome and attach. This gives: breakpoints, call stack, watch expressions, heap snapshots, CPU profiling, and the console. For production: `process.kill(pid, 'SIGUSR1')` activates the inspector on a running process. `clinic.js` for performance profiling, `0x` for flame graphs.",
    quickAnswer: "`node --inspect` → `chrome://inspect` → DevTools debugger. `--inspect-brk` pauses at start. SIGUSR1 activates on live process. `clinic.js` + `0x` for production profiling.",
    example: `# Start with debugger
node --inspect server.js
# → Debugger listening on ws://127.0.0.1:9229/...
# Open chrome://inspect → click "inspect"

# Pause before first line (attach before any code runs)
node --inspect-brk server.js

# Activate inspector on running process (safe, doesn't restart)
kill -SIGUSR1 <node-pid>

# Or via process in code:
process.kill(process.pid, 'SIGUSR1');

# Remote debugging (tunnel first!)
# ssh -L 9229:localhost:9229 user@server
node --inspect=0.0.0.0:9229 server.js  # expose to network (dangerous without tunnel!)

# Performance profiling
# npm install -g clinic
clinic doctor -- node server.js    # diagnose bottlenecks
clinic flame  -- node server.js    # flame graph (CPU)
clinic bubbleprof -- node server.js # async visualization

# Heap snapshot via code
import v8 from 'v8';
v8.writeHeapSnapshot(); // writes .heapsnapshot file`,
    output: `// Debugger listening on ws://127.0.0.1:9229/abc123
// Open chrome://inspect in Chrome to attach`,
    explanation: "The V8 Inspector Protocol is the same protocol Chrome DevTools uses for browser debugging. `--inspect` opens a WebSocket on port 9229. `chrome://inspect` discovers it and provides a full GUI debugger. For TypeScript debugging, source maps map breakpoints to TypeScript source. VS Code's `launch.json` can attach with `'type': 'node', 'request': 'attach', 'port': 9229`. The `--inspect-brk` flag is essential for debugging initialization code that runs before the server is ready.",
    pitfall: "Never expose `--inspect=0.0.0.0:9229` to the internet — the inspector allows arbitrary code execution. Always use `--inspect` (localhost only) or tunnel via SSH. Also, attaching a debugger to a production process is safe (SIGUSR1), but pausing with a breakpoint will stop all request handling — use watchpoints or conditional breakpoints carefully.",
    interviewerExpectation: {
      junior: "Know `node --inspect` and Chrome DevTools attachment.",
      mid: "Debug initialization issues with `--inspect-brk`, take heap snapshots, and set conditional breakpoints.",
      senior: "Use clinic.js and 0x for production profiling, SIGUSR1 for live debugging, remote debugging via SSH tunneling, and async_hooks for tracking context across promise chains.",
    },
    realWorldUse: "Debugging memory leaks, performance bottlenecks, race conditions, and startup issues. Every Node developer needs to know this toolkit.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["debugging", "inspect", "chrome-devtools", "profiling", "clinic", "flame-graph"],
    followUp: [
      "How do you debug TypeScript Node.js code with source maps?",
      "How do you take a CPU profile in production without restarting the server?",
      "What does clinic.js 'doctor' diagnose?",
    ],
    related: ["N019", "N024"],
  },

  {
    id: "N027",
    file: "node",
    tier: "bedrock",
    topic: "Process Lifecycle",
    question: "How do you implement graceful shutdown in a Node.js server?",
    answer: "Graceful shutdown: (1) Listen for `SIGTERM`/`SIGINT`, (2) Stop accepting new connections (`server.close()`), (3) Wait for in-flight requests to finish, (4) Close database connections and release other resources, (5) Exit. Without it, abrupt termination drops in-flight requests, corrupts database operations, and causes clients to see connection reset errors. Set a forced exit timeout (e.g., 10s) as a safety net.",
    quickAnswer: "SIGTERM handler: stop accepting new requests (`server.close()`), wait for in-flight to finish, close DB pools, then `process.exit(0)`. Set a max timeout to force exit if slow.",
    example: `import http from 'http';
import { pool } from './db';

const server = http.createServer(app);
let shuttingDown = false;

server.listen(3000, () => console.log('Server on :3000'));

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(\`\${signal} received. Starting graceful shutdown...\`);

  // Set safety timeout — force exit if shutdown takes too long
  const forceExit = setTimeout(() => {
    console.error('Forced exit after timeout');
    process.exit(1);
  }, 10_000);
  forceExit.unref(); // don't keep process alive just for this timer

  try {
    // 1. Stop accepting new connections
    await new Promise<void>((resolve) => server.close(() => resolve()));
    console.log('HTTP server closed');

    // 2. Close database pool
    await pool.end();
    console.log('DB pool closed');

    // 3. Flush logs, clear caches, etc.
    // await logger.flush();

    clearTimeout(forceExit);
    console.log('Graceful shutdown complete');
    process.exit(0);
  } catch (err) {
    console.error('Shutdown error:', err);
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM')); // k8s, PM2
process.on('SIGINT', () => shutdown('SIGINT'));   // Ctrl+C
process.on('SIGUSR2', () => shutdown('SIGUSR2')); // nodemon`,
    output: `// SIGTERM received. Starting graceful shutdown...
// HTTP server closed    ← after in-flight requests finish
// DB pool closed
// Graceful shutdown complete`,
    explanation: "`server.close()` stops accepting new connections but waits for existing connections to close. Persistent HTTP keep-alive connections can prevent server.close() from completing — some solutions: set `Connection: close` header during shutdown, use a connection tracking map to force-close persistent connections, or use `server.closeAllConnections()` (Node 18.2+). Kubernetes sends SIGTERM and waits `terminationGracePeriodSeconds` (default 30s) before SIGKILL — your graceful shutdown window is that period.",
    pitfall: "In Kubernetes, load balancers may continue sending traffic for a few seconds after SIGTERM due to endpoint removal delay. Add a small delay before closing the HTTP server, or return 503 for new requests during shutdown so load balancers route away. Also, `.unref()` on the force-exit timer prevents it from keeping the process alive if everything else closes cleanly.",
    interviewerExpectation: {
      junior: "Know SIGTERM exists and that graceful shutdown prevents dropped requests.",
      mid: "Implement the full shutdown sequence, explain `server.close()` behavior, and handle the force-exit timeout.",
      senior: "Handle keep-alive connections, Kubernetes termination grace period, health check returning 503 during shutdown, and multi-service orchestration (close dependents before dependencies).",
    },
    realWorldUse: "Any production Node server in a container (Docker, Kubernetes, ECS). Kubernetes deployments without graceful shutdown drop requests during every rolling update.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["graceful-shutdown", "SIGTERM", "process", "kubernetes", "lifecycle", "server"],
    followUp: [
      "How do you handle keep-alive connections during graceful shutdown?",
      "What is Kubernetes `terminationGracePeriodSeconds` and how does it relate to your shutdown logic?",
      "How do you prevent dropped requests during a rolling deployment?",
    ],
    related: ["N004", "N022", "N014"],
  },

  {
    id: "N028",
    file: "node",
    tier: "bedrock",
    topic: "Module System Internals",
    question: "How does `require()` work internally in Node.js?",
    answer: "`require(id)` follows 5 steps: (1) Resolve — find the absolute path (checks cache, core modules, node_modules with package.json `main`/`exports` field). (2) Check cache — return cached exports if path exists in `require.cache`. (3) Load — create a Module object, add to cache immediately (handles circular deps), wrap code in the module wrapper function. (4) Compile — V8 compiles and executes the wrapped code. (5) Return `module.exports`. The module wrapper gives each file its own scope.",
    quickAnswer: "require(id): resolve path → check cache → wrap in `(function(exports, require, module, __filename, __dirname) { ... })` → compile + execute → cache + return `module.exports`.",
    example: `// The module wrapper function Node wraps every file in:
(function(exports, require, module, __filename, __dirname) {
  // Your module code runs here
  const helper = require('./helper'); // relative resolve from __dirname
  module.exports = { greet: () => 'hello' };
  exports.greet = () => 'hello'; // same as module.exports shorthand
  // exports.greet = ... (assignment: OK, works)
  // exports = { ... } (reassignment: breaks! exports is a local var)
});

// Inspect what require does
const Module = require('module');
// require.resolve() does step 1 (path resolution only)
console.log(require.resolve('./utils')); // /abs/path/to/utils.js

// require.cache — all loaded modules
console.log(Object.keys(require.cache).length); // number of cached modules

// The resolution algorithm (simplified):
// 1. './foo' → relative path → add .js, .json, .node, /index.js
// 2. 'fs' → core module → return built-in
// 3. 'lodash' → node_modules: current dir → parent → ... → root`,
    output: `// /Users/mohsin/project/utils.js
// 247 (cached modules count)`,
    explanation: "The module wrapper is why `exports`, `require`, `module`, `__filename`, and `__dirname` are available in every module without importing them — they're parameters of the wrapper function. Assigning `exports = {}` breaks the reference because `exports` is a local variable pointing to `module.exports` — reassigning it only changes the local variable. Always use `module.exports = {...}` for full replacement. The package.json `exports` field (Node 12+) supersedes `main` and enables conditional exports for CJS/ESM.",
    pitfall: "The `exports` vs `module.exports` confusion is a frequent bug: `exports.foo = 1` works, `exports = { foo: 1 }` does NOT (exports is disconnected from module.exports). Also, `require` is synchronous — calling it inside an async function or conditional is technically valid but can cause performance issues if done in hot paths.",
    interviewerExpectation: {
      junior: "Know the module wrapper and why __dirname/__filename are available.",
      mid: "Explain `exports` vs `module.exports`, the resolution algorithm, and circular dependency behavior.",
      senior: "Discuss `package.json` `exports` field, conditional exports, `--experimental-require-module` (require ESM), and Module._resolveFilename internals.",
    },
    realWorldUse: "Understanding this explains: why module-level code runs once (caching), how circular deps produce partial results, why `exports =` doesn't work, and how monorepo tooling (yarn workspaces) symlinks into node_modules.",
    estimatedTime: "4 min",
    interviewFrequency: "Medium",
    tags: ["require", "module-system", "internals", "module-wrapper", "exports", "resolution"],
    followUp: [
      "What is the module wrapper function?",
      "Why does `exports = {}` not work but `exports.foo = 1` does?",
      "How does the `exports` field in package.json affect require resolution?",
    ],
    related: ["N002", "N003"],
  },

  {
    id: "N029",
    file: "node",
    tier: "bedrock",
    topic: "Streams",
    question: "How do you create a custom Transform stream in Node.js?",
    answer: "A Transform stream is a Duplex stream that modifies data as it passes through. Extend `Transform` and implement `_transform(chunk, encoding, callback)` (called per chunk) and optionally `_flush(callback)` (called when source ends, for outputting remaining buffered data). Call `this.push(transformedData)` to pass data downstream, then `callback()` to signal the chunk is done. Object mode streams skip binary encoding and work with any JavaScript value.",
    quickAnswer: "Extend `Transform`, implement `_transform(chunk, encoding, callback)` — call `this.push(result)` then `callback()`. `_flush(cb)` for final data after source ends. Object mode: pass `{ objectMode: true }`.",
    example: `import { Transform, TransformCallback } from 'stream';

// Byte stream Transform — uppercase text
class UpperCaseTransform extends Transform {
  _transform(chunk: Buffer, encoding: BufferEncoding, callback: TransformCallback) {
    this.push(chunk.toString().toUpperCase());
    callback(); // signal chunk done — next chunk can arrive
  }
}

// Object mode Transform — filter objects
class FilterTransform<T extends object> extends Transform {
  constructor(private predicate: (item: T) => boolean) {
    super({ objectMode: true });
  }

  _transform(item: T, _: BufferEncoding, callback: TransformCallback) {
    if (this.predicate(item)) this.push(item); // push if passes filter
    callback(); // always call, even if not pushing
  }
}

// Use in pipeline
import { createReadStream, createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';

await pipeline(
  createReadStream('./input.txt'),
  new UpperCaseTransform(),
  createWriteStream('./output.txt')
);

// Object mode example
import { Readable } from 'stream';
const source = Readable.from([{ id: 1, active: true }, { id: 2, active: false }]);
const filter = new FilterTransform<{ id: number; active: boolean }>(
  (item) => item.active
);
for await (const item of source.pipe(filter)) {
  console.log(item); // { id: 1, active: true }
}`,
    output: `// output.txt → uppercased content
// { id: 1, active: true }`,
    explanation: "`callback()` signals the transform is done with the current chunk and ready for the next. Pass an error as first arg (`callback(err)`) to signal failure. `_flush` is called once when the source ends — use it to push any buffered/aggregated data (e.g., if your transform accumulates lines and outputs parsed JSON objects). High-water mark applies to transforms: `readableHighWaterMark` for the output buffer, `writableHighWaterMark` for input. Object mode bypasses the 16KB default and uses a count of 16 objects.",
    pitfall: "Forgetting to call `callback()` stalls the entire pipeline — no more chunks will be read. This is a silent hang with no error message. Also, calling `this.push(null)` explicitly signals end-of-stream — don't do this inside `_transform`, only in `_flush` or never (the framework handles it when the source ends).",
    interviewerExpectation: {
      junior: "Know Transform streams exist and why they're used in pipelines.",
      mid: "Implement a basic Transform, explain `_transform` vs `_flush`, and use it in `pipeline()`.",
      senior: "Implement object-mode transforms for ETL pipelines, tune high-water mark for throughput, and handle async `_transform` (using async/await — return a Promise from `_transform` instead of calling callback).",
    },
    realWorldUse: "ETL pipelines (CSV → JSON), log parsers, compression/encryption in pipelines, protocol transformers (HTTP/2 frame parsing), and any streaming data modification.",
    estimatedTime: "4 min",
    interviewFrequency: "Low",
    tags: ["streams", "transform", "object-mode", "pipeline", "custom-streams", "etl"],
    followUp: [
      "How do you handle async operations inside `_transform`?",
      "When would you use object mode vs byte mode?",
      "How do you implement a line-splitting Transform stream?",
    ],
    related: ["N006", "N018"],
  },

  {
    id: "N030",
    file: "node",
    tier: "bedrock",
    topic: "Package Management",
    question: "What are npm workspaces and when would you use them for a monorepo?",
    answer: "npm workspaces (npm 7+) lets one `package.json` at the root manage multiple packages. Each workspace package in `packages/*` has its own `package.json`, but all dependencies are hoisted to a single root `node_modules`. Workspaces can cross-reference each other with `\"my-app\": \"*\"` — npm symlinks the local version. Use for: sharing code between frontend/backend, shared UI components, CLI tools that consume internal APIs.",
    quickAnswer: "Root package.json `workspaces: [\"packages/*\"]` → single `node_modules`, hoisted deps, cross-package symlinks. `npm run build --workspace=packages/shared`. Alternative: pnpm workspaces (stricter), Turborepo for caching.",
    example: `# Structure
my-monorepo/
├── package.json          ← root (workspaces config)
├── packages/
│   ├── shared/           ← shared utilities
│   │   └── package.json  ← "name": "@myapp/shared"
│   ├── api/              ← Express API
│   │   └── package.json  ← depends on @myapp/shared
│   └── web/              ← Next.js frontend
│       └── package.json  ← depends on @myapp/shared

# Root package.json
{
  "private": true,
  "workspaces": ["packages/*"],
  "scripts": {
    "build": "npm run build --workspaces",
    "dev": "npm run dev --workspace=packages/api & npm run dev --workspace=packages/web"
  }
}

# packages/api/package.json
{
  "name": "@myapp/api",
  "dependencies": {
    "@myapp/shared": "*"   // resolves to local packages/shared
  }
}

# Run commands
npm install                              # installs all workspaces
npm run build --workspace=packages/shared  # build one workspace
npm run test --workspaces                 # run tests in all`,
    output: `# Single node_modules at root (hoisted)
# packages/api/node_modules/@myapp/shared → symlink to packages/shared
# npm install runs once for entire monorepo`,
    explanation: "Without workspaces, sharing code requires publishing to npm or using `npm link` (fragile). Workspaces resolve local packages by name, making cross-package imports work like any npm package. Hoisting means shared dependencies (React, TypeScript) aren't duplicated across packages. Potential issues: hoisting conflicts (two packages need different versions of a dep — pnpm handles this better with its virtual store). Turborepo adds intelligent caching: skip rebuilding unchanged packages.",
    pitfall: "npm workspaces hoist aggressively — a dep of a sub-package may be accessible from another package's code that doesn't declare it (phantom dependencies). pnpm's strict mode prevents this. Also, `npm install` in a sub-package directory instead of the root breaks the hoisting and creates an isolated `node_modules` — always run install from the root.",
    interviewerExpectation: {
      junior: "Know monorepos exist and why they're useful (code sharing, single repo).",
      mid: "Set up npm workspaces, configure cross-package dependencies, and run workspace-scoped scripts.",
      senior: "Compare npm vs yarn vs pnpm workspaces (strictness, phantom deps), set up Turborepo for build caching, configure TypeScript path aliases for workspace packages, and publish workspace packages to npm.",
    },
    realWorldUse: "Full-stack apps sharing types between frontend and backend, design systems consumed by multiple apps, microservice repos with shared utilities. Monorepos are the dominant pattern for larger teams.",
    estimatedTime: "3 min",
    interviewFrequency: "Medium",
    tags: ["monorepo", "workspaces", "npm", "pnpm", "turborepo", "packages"],
    followUp: [
      "What's the difference between npm workspaces and pnpm workspaces?",
      "How do you configure TypeScript to resolve workspace packages?",
      "How does Turborepo's caching work?",
    ],
    related: ["N002", "N003"],
  },

];
