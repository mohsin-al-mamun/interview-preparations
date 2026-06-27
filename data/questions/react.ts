import type { Question } from "./types";

export const reactQuestions: Question[] = [
  // ─── Component Model & JSX ───────────────────────────────────────────────
  {
    id: "R001",
    file: "react",
    tier: "surface",
    topic: "Component Model & JSX",
    question: "What is JSX and what does it compile to?",
    quickAnswer:
      "JSX is syntactic sugar that compiles to `jsx()` calls from `react/jsx-runtime` (or `React.createElement` in older setups). No JSX in the browser — it's all compile-time.",
    answer:
      "JSX is a syntax extension that looks like HTML inside JavaScript. Babel (or the React compiler) transforms it into `React.createElement()` calls — or in the modern transform, `jsx()` from `react/jsx-runtime`. So `<div className=\"foo\">Hello</div>` becomes `jsx('div', { className: 'foo', children: 'Hello' })`. JSX is purely a compile-time convenience — there's no JSX in the browser. Understanding what it compiles to explains why you needed `import React from 'react'` in old codebases (the compiled output referenced `React.createElement`) and why the new JSX transform removed that requirement.",
    example: `// JSX
const el = <div className="foo">Hello</div>;

// Compiles to (new JSX transform):
import { jsx as _jsx } from 'react/jsx-runtime';
const el = _jsx('div', { className: 'foo', children: 'Hello' });

// Old transform (React 16 and below):
const el = React.createElement('div', { className: 'foo' }, 'Hello');`,
    output: "// (compile-time transform — no runtime output)",
    explanation:
      "The new JSX transform (React 17+) auto-imports `jsx` from `react/jsx-runtime`, so you no longer need `import React from 'react'` at the top of every file. The old transform called `React.createElement` directly, which required React to be in scope.",
    pitfall:
      "Using `class` instead of `className` or `for` instead of `htmlFor` — JSX maps to JS property names, not HTML attribute names. Also: JSX expressions must return a single root (or Fragment).",
    interviewerExpectation: {
      junior: "Knows JSX looks like HTML and gets compiled. Knows `className` vs `class`.",
      mid: "Explains the compilation output, distinguishes old vs new transform, explains why `import React` was once required.",
      senior: "Discusses the JSX pragma, custom `jsxImportSource` for libraries like Preact or Solid, and how the compiler optimizes static JSX subtrees.",
    },
    realWorldUse: "Every React component file. Understanding compilation helps debug Babel/TypeScript config issues and explains why certain syntax rules exist.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["jsx", "compilation"],
    followUp: ["R002"],
    related: ["R002", "R003", "R005"],
  },
  {
    id: "R002",
    file: "react",
    tier: "surface",
    topic: "Component Model & JSX",
    question: "What's the difference between a React element and a React component?",
    quickAnswer:
      "Element: plain object describing what to render — the output. Component: function (or class) that produces elements — the factory. `<MyButton />` calls `MyButton(props)` to get an element.",
    answer:
      "A React element is a plain object describing what to render: `{ type: 'div', props: { className: 'foo' }, ... }`. It's immutable and cheap to create. A component is a function (or class) that produces elements — it's the factory, not the product. When you write `<MyButton />`, React calls `MyButton(props)` to get an element tree. The distinction matters for reconciliation: React compares element types to decide whether to update or remount.",
    example: `// Component — a function
function MyButton({ label }) {
  return <button className="btn">{label}</button>;
}

// Element — what the component returns (plain object)
const el = <MyButton label="Click me" />;
// el is: { type: MyButton, props: { label: 'Click me' }, ... }

// React calls MyButton({ label: 'Click me' }) to get:
// { type: 'button', props: { className: 'btn', children: 'Click me' }, ... }

console.log(typeof el);       // 'object'
console.log(typeof MyButton); // 'function'`,
    output: "object\nfunction",
    explanation:
      "JSX always produces a plain object (element). The element's `type` field holds either a string (for DOM elements like `'div'`) or a function/class reference (for components). React walks the element tree calling components to get their element output, recursively resolving down to DOM element types.",
    pitfall:
      "Calling a component as a function (`MyButton(props)`) instead of rendering it as JSX (`<MyButton />`). Works but bypasses React's reconciler — hooks won't work correctly, and React DevTools won't show it as a component.",
    interviewerExpectation: {
      junior: "Knows components return JSX. May not distinguish element vs component.",
      mid: "Can explain the element as a plain object, component as a function, and what `type` field holds.",
      senior: "Discusses how React uses element type to determine remount vs update in reconciliation, and why changing a component's identity (e.g., defining inside render) forces remounts.",
    },
    realWorldUse: "Understanding this distinction explains why changing the type of an element (e.g., `<div>` to `<span>`) causes a remount, and why moving a component definition outside of another component prevents unnecessary remounts.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["components", "elements"],
    related: ["R001", "R003", "R005"],
  },
  {
    id: "R003",
    file: "react",
    tier: "midground",
    topic: "Component Model & JSX",
    question: "Why must a JSX expression have a single root element?",
    quickAnswer:
      "JSX compiles to a single function call — can only return one value. Adjacent elements would be multiple calls with no wrapper — invalid syntax. Use `<>...</>` (Fragment) to group without a DOM node.",
    answer:
      "Because JSX compiles to a single function call — `jsx(type, props)` — which can only return one value. Multiple adjacent elements would compile to multiple calls with no wrapper, which isn't valid JavaScript syntax for an expression. `<>...</>` (Fragment) is the escape hatch: it compiles to `jsx(Fragment, { children: [...] })`, which is still one element but renders nothing in the DOM. Class components have the same constraint via `render()`'s return value.",
    example: `// Invalid — two adjacent elements
// return <h1>Title</h1><p>Body</p>; // SyntaxError

// Fix 1: Fragment shorthand
return (
  <>
    <h1>Title</h1>
    <p>Body</p>
  </>
);

// Fix 2: explicit Fragment (needed when passing key)
import { Fragment } from 'react';
return items.map(item => (
  <Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.def}</dd>
  </Fragment>
));`,
    output: "// (JSX — renders to DOM)",
    explanation:
      "Shorthand `<>` can't accept props, including `key`. When mapping and needing a key on a Fragment, use the explicit `<Fragment key={...}>` form. Fragments produce no DOM node — useful in tables (`<tr>` can't have a `<div>` wrapper), lists, and anywhere wrapping would break HTML structure.",
    pitfall:
      "Using a `<div>` wrapper to avoid the single-root rule when the result breaks HTML semantics (e.g., wrapping `<td>` children of a `<tr>` in a div). Use Fragment instead.",
    interviewerExpectation: {
      junior: "Knows JSX needs one root. Uses `<>` wrapper.",
      mid: "Explains why (compilation to single function call), knows Fragment vs `<>` distinction, knows when explicit Fragment is needed (keys).",
      senior: "Discusses Fragment in context of valid HTML (tables, definition lists), and how React's compiler handles Fragment children internally.",
    },
    realWorldUse: "Table row components, definition list terms, returning multiple siblings from a component without adding DOM noise.",
    estimatedTime: "30 sec",
    interviewFrequency: "Medium",
    tags: ["jsx", "fragments"],
    related: ["R001", "R002"],
  },
  {
    id: "R004",
    file: "react",
    tier: "midground",
    topic: "Component Model & JSX",
    question: "What is the `key` prop, why does React require it in lists, and what makes a bad key?",
    quickAnswer:
      "`key` gives React a stable identity for list items so it can match elements across renders by key instead of position. Index as key is bad — reorder items and React remounts everything incorrectly.",
    answer:
      "During reconciliation, React needs to match elements in the new render output to elements from the previous render. Without keys, it matches by position — insert an item at the start and every element below shifts, causing unnecessary remounts. The `key` gives React a stable identity so it can map old elements to new elements by key, not position. A bad key: using the array index. If items are reordered or inserted, the index changes and React remounts components incorrectly — you lose local state, inputs reset, animations break. Keys should be stable, unique IDs from your data.",
    example: `// Bad — index as key
todos.map((todo, i) => <TodoItem key={i} todo={todo} />);
// Insert item at start: every TodoItem remounts (index 0 now different item)

// Good — stable ID from data
todos.map(todo => <TodoItem key={todo.id} todo={todo} />);

// Why it matters — local state lost with bad keys:
function TodoItem({ todo }) {
  const [checked, setChecked] = useState(false);
  // With index key + reorder: checked state assigned to wrong item
  return <div onClick={() => setChecked(!checked)}>{todo.text}</div>;
}`,
    output: "// (DOM behavior — requires browser)",
    explanation:
      "Keys are local to the parent — they don't need to be globally unique, just unique among siblings. React uses keys as hints for identity; if the key stays the same across renders, React assumes it's the same component instance and updates in place. If the key changes, React unmounts and remounts — resetting all local state.",
    pitfall:
      "Using random keys like `key={Math.random()}` — a new key every render forces remounting on every render, killing performance. Using index as key for static lists (never reordered) is fine; it's only problematic for dynamic lists.",
    interviewerExpectation: {
      junior: "Knows `key` is required in lists. May not know why index is bad.",
      mid: "Explains position-based vs key-based matching, why index causes state loss on reorder, what qualifies as a good key.",
      senior: "Discusses reconciliation algorithm in detail, the intentional use of changing `key` to force remount (resetting state), and performance implications of stable vs unstable keys.",
    },
    realWorldUse: "Todo lists, comment threads, data tables, any dynamic list. Deliberately using `key={someId}` to reset a form component when switching between records.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["keys", "reconciliation"],
    followUp: ["R012"],
    related: ["R005", "R012", "R013"],
  },
  {
    id: "R005",
    file: "react",
    tier: "bedrock",
    topic: "Component Model & JSX",
    question: "When React re-renders a component, trace exactly what happens from the function call to a DOM update.",
    quickAnswer:
      "Render phase: component function called → new element tree (plain objects). Reconcile: diff vs previous fiber tree. Commit phase: apply DOM mutations, run `useLayoutEffect`, then async `useEffect`. DOM touched once at commit.",
    answer:
      "React calls your component function with the current props, producing a new element tree (plain objects — no DOM yet). This is the \"render phase\". React then runs reconciliation: it diffs the new element tree against the previous one using the fiber tree. For each node, it compares type and key. Same type → update props on the existing fiber; different type → unmount old, mount new. This produces a list of effects (inserts, updates, deletions). Then the \"commit phase\" runs: React applies DOM mutations in a single synchronous pass, fires `useLayoutEffect` cleanups and setups, then asynchronously fires `useEffect` cleanups and setups. The DOM is only touched once, at commit time — not during diffing.",
    example: `function Counter({ count }) {
  // 1. Render phase: this function runs
  console.log('render', count);

  useLayoutEffect(() => {
    // 3. After DOM mutations, before paint
    console.log('layoutEffect', count);
    return () => console.log('layoutEffect cleanup', count);
  }, [count]);

  useEffect(() => {
    // 4. After paint (async)
    console.log('effect', count);
    return () => console.log('effect cleanup', count);
  }, [count]);

  // 2. React diffs the returned JSX against previous
  return <div>{count}</div>;
}
// On count 0→1:
// render 1
// layoutEffect cleanup 0
// layoutEffect 1
// effect cleanup 0
// effect 1`,
    output: "render 1\nlayoutEffect cleanup 0\nlayoutEffect 1\neffect cleanup 0\neffect 1",
    explanation:
      "The render phase is pure — no side effects, no DOM access. Reconciliation happens in memory. The commit phase is split: before-paint (mutation + `useLayoutEffect`) and after-paint (`useEffect`). Cleanup always runs before setup for the new value. In concurrent mode, the render phase can be interrupted and restarted — which is why it must be side-effect free.",
    pitfall:
      "Assuming `useEffect` runs synchronously after render. It doesn't — it runs after the browser paints, which can be several milliseconds later. For synchronous post-DOM measurements, use `useLayoutEffect`.",
    interviewerExpectation: {
      junior: "Knows render → DOM update → effects. Order may be fuzzy.",
      mid: "Distinguishes render phase vs commit phase, explains cleanup order, knows useEffect fires after paint.",
      senior: "Explains fiber work loop, render phase interruptibility in concurrent mode, why render must be pure, and the three sub-phases of commit (before-mutation, mutation, layout).",
    },
    realWorldUse: "Debugging unexpected effect timing. Understanding why DOM measurements in `useEffect` can see stale layout. Performance profiling render vs commit durations in React DevTools.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["reconciliation", "rendering", "fiber"],
    related: ["R007", "R010", "R013", "R016"],
  },

  // ─── Hooks Fundamentals ──────────────────────────────────────────────────
  {
    id: "R006",
    file: "react",
    tier: "surface",
    topic: "Hooks Fundamentals",
    question: "What does `useState` return and how does updating it work?",
    quickAnswer:
      "`useState(init)` returns `[value, setter]`. Setter schedules re-render — doesn't mutate mid-render. Use updater form `prev => next` to avoid stale closure bugs in async or batched updates.",
    answer:
      "`useState(initialValue)` returns a tuple: `[currentValue, setter]`. The setter either takes a new value directly or an updater function `(prev) => newValue`. Calling the setter schedules a re-render — React doesn't mutate the state variable; it stores the new value and re-invokes your component. The current value you read in the current render is frozen — calling the setter doesn't change it mid-render. If you need to derive the next value from the current one (especially in async contexts or event batching), always use the updater function form to avoid stale closure issues.",
    example: `function Counter() {
  const [count, setCount] = useState(0);

  function handleDirectSet() {
    setCount(count + 1); // uses current render's count
    setCount(count + 1); // still uses same count — net +1, not +2
  }

  function handleUpdaterForm() {
    setCount(prev => prev + 1); // queued: reads latest value
    setCount(prev => prev + 1); // queued: reads result of previous — net +2
  }

  return (
    <>
      <p>Count: {count}</p>
      <button onClick={handleDirectSet}>+1 (direct)</button>
      <button onClick={handleUpdaterForm}>+2 (updater)</button>
    </>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "Both `setCount(count + 1)` calls in `handleDirectSet` read the same `count` value from this render's closure — they both queue the same value, so the net effect is +1. The updater form `prev => prev + 1` receives the latest queued value — each call builds on the previous, giving +2.",
    pitfall:
      "Using direct value (`setCount(count + 1)`) inside async callbacks or event handlers with multiple state updates. The `count` in the closure may be stale by the time the callback runs. Always use the updater form when the new value depends on the previous value.",
    interviewerExpectation: {
      junior: "Knows `useState` returns `[value, setter]`. Calls setter to update.",
      mid: "Explains updater form vs direct, stale closure in async context, why two `setCount(count+1)` calls don't add 2.",
      senior: "Discusses React 18 automatic batching of state updates, `flushSync` to opt out of batching, and state initialization with a function argument `useState(() => expensiveCompute())`.",
    },
    realWorldUse: "Every stateful React component. The updater form is critical in `setTimeout`, `setInterval`, event handlers with multiple updates, and custom hooks that update state asynchronously.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["use-state", "state"],
    followUp: ["R007"],
    related: ["R007", "R009", "R018", "R020"],
  },
  {
    id: "R007",
    file: "react",
    tier: "surface",
    topic: "Hooks Fundamentals",
    question: "When does `useEffect` run?",
    quickAnswer:
      "After every render by default (post-paint). Empty `[]` → mount only. Non-empty array → mount + when listed deps change. Cleanup runs before next effect and on unmount.",
    answer:
      "`useEffect` runs after every render by default — after the DOM is painted. The dependency array changes this: an empty `[]` runs the effect only after the first render (mount). A non-empty array runs the effect after mount and again any time a listed dependency changes between renders. The cleanup function returned from the effect runs before the next effect fires (to clean up the previous one) and when the component unmounts. The key word is \"after\" — effects don't block painting, unlike `useLayoutEffect`.",
    example: `function Example({ userId }) {
  useEffect(() => {
    // Runs after every render (no dep array)
    document.title = 'Updated';
  });

  useEffect(() => {
    // Runs once on mount
    console.log('mounted');
    return () => console.log('unmounted');
  }, []);

  useEffect(() => {
    // Runs on mount and when userId changes
    console.log('fetching user', userId);
    const ctrl = new AbortController();
    fetch(\`/api/user/\${userId}\`, { signal: ctrl.signal });
    return () => ctrl.abort(); // cleanup: cancel previous fetch
  }, [userId]);
}`,
    output: "mounted\nfetching user 1\n// (on userId change) fetching user 2",
    explanation:
      "Effects without a dep array run after every render — rarely what you want. Empty `[]` is 'run once'. Non-empty `[userId]` re-runs whenever `userId` reference changes (via `Object.is`). The cleanup is critical: it cancels the previous effect before the new one starts, preventing race conditions.",
    pitfall:
      "Omitting a dependency from the array to 'avoid re-running'. This creates a stale closure — the effect reads an old value forever. The ESLint `exhaustive-deps` rule catches this. If you don't want to re-run on a value change, use a ref instead.",
    interviewerExpectation: {
      junior: "Knows the three dep array forms. Knows cleanup runs on unmount.",
      mid: "Explains post-paint timing, cleanup order, stale closure risk from missing deps.",
      senior: "Distinguishes from `useLayoutEffect` timing, discusses the React team's guidance to avoid effects for derived state/event responses, and `useEffectEvent` (React 19 API) for non-reactive effect logic.",
    },
    realWorldUse: "Data fetching, subscriptions (WebSocket, EventEmitter), syncing to external systems (DOM APIs, analytics), cleanup of timers and listeners.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["use-effect", "lifecycle"],
    followUp: ["R008", "R010"],
    related: ["R005", "R008", "R010", "R011"],
  },
  {
    id: "R008",
    file: "react",
    tier: "midground",
    topic: "Hooks Fundamentals",
    question: "Why can't you call Hooks inside a conditional or loop?",
    quickAnswer:
      "React tracks Hooks by call order — each Hook maps to a numbered slot. A conditional Hook changes the slot assignments on some renders, corrupting all subsequent Hook reads.",
    answer:
      "React tracks Hook calls by their call order within a render. Each Hook maps to a slot in an internal linked list — first `useState` gets slot 0, second gets slot 1, and so on. If a Hook is inside a conditional, it might be called on some renders and skipped on others, shifting every subsequent Hook to the wrong slot. React reads stale state for everything that follows. The rules of Hooks exist solely to guarantee stable call order across every render.",
    example: `// Broken — conditional Hook
function BadComponent({ isLoggedIn }) {
  if (isLoggedIn) {
    const [user, setUser] = useState(null); // slot 0 only when logged in!
  }
  const [count, setCount] = useState(0);
  // When isLoggedIn flips false:
  // count now reads slot 0 (which previously held user state)
  // React: "Error: Rendered more hooks than during the previous render"
}

// Fix — move the condition inside the Hook
function GoodComponent({ isLoggedIn }) {
  const [user, setUser] = useState(null);    // always slot 0
  const [count, setCount] = useState(0);     // always slot 1

  useEffect(() => {
    if (!isLoggedIn) return; // condition inside, not around the Hook
    fetchUser().then(setUser);
  }, [isLoggedIn]);
}`,
    output: "// Error: Rendered more hooks than during the previous render.",
    explanation:
      "Hooks are stored in a singly-linked list attached to the fiber node. React walks this list in order on every render. If a Hook is skipped, the list shifts — every subsequent Hook reads the wrong entry. React detects the mismatch and throws. The fix: always call every Hook unconditionally; put the condition inside the Hook's body.",
    pitfall:
      "Trying to work around the rule by putting a `return` before all Hooks (early return). This is equally broken — React sees fewer Hooks than expected. The `eslint-plugin-react-hooks` rule `rules-of-hooks` catches both patterns.",
    interviewerExpectation: {
      junior: "Knows the rule. May not know why.",
      mid: "Explains the linked-list slot mechanism and why order stability is required.",
      senior: "Describes the fiber's `memoizedState` linked list, discusses how the React compiler (React 19) potentially relaxes this constraint by statically analyzing the call graph.",
    },
    realWorldUse: "Any time conditional behavior is needed — put the condition inside the hook or in the JSX return, not around a hook call.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["hooks", "rules-of-hooks"],
    related: ["R006", "R007", "R011"],
  },
  {
    id: "R009",
    file: "react",
    tier: "midground",
    topic: "Hooks Fundamentals",
    question: "What happens if you set state inside `useEffect` with an empty dependency array?",
    quickAnswer:
      "Effect runs once on mount, triggers a re-render, but doesn't re-run (empty deps). Two renders on mount. No loop. Can cause a visible flash — prefer computing initial state synchronously when possible.",
    answer:
      "The effect runs once after mount, sets state, which triggers a re-render. That re-render doesn't re-run the effect (empty deps), so there's no loop. You get two renders on mount: the initial render and one triggered by the state update. This is fine but sometimes a smell — it can flash an incorrect initial render to the user before the state update. If the initial state can be computed synchronously, pass it directly to `useState`. If it requires async work (fetching data), the pattern is intentional but you should set loading state to avoid UI flicker.",
    example: `// Two renders on mount — may flash
function Component() {
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(fetchSyncData()); // triggers second render
  }, []);

  if (!data) return <p>Loading...</p>; // shown on first render briefly
  return <p>{data}</p>;
}

// Better — if synchronous, compute inline
function Component() {
  const [data] = useState(() => fetchSyncData()); // one render, no flash
  return <p>{data}</p>;
}

// If async, the double-render is unavoidable — show intentional loading state
function Component() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchAsync().then(d => { setData(d); setLoading(false); });
  }, []);
  if (loading) return <Spinner />;
  return <p>{data}</p>;
}`,
    output: "// Loading...\n// (after effect) actual data",
    explanation:
      "The `useState` initializer function (`useState(() => compute())`) runs once on mount — synchronously — so there's only one render. `useEffect` runs after paint, causing a second render. For async data, the second render is unavoidable, but providing an explicit loading state prevents flashing incorrect UI.",
    pitfall:
      "Reading from localStorage in `useEffect` with empty deps to 'hydrate' state. This causes a flash of the default state before the localStorage value loads. Prefer `useState(() => localStorage.getItem('key'))` — the initializer runs synchronously.",
    interviewerExpectation: {
      junior: "Knows no infinite loop with empty deps. May not know about the double render.",
      mid: "Explains double render, flash risk, the `useState` initializer function alternative.",
      senior: "Discusses React 18 Strict Mode double-invoking effects (for catching cleanup bugs), `useSyncExternalStore` for reading external storage without flash, and React 19 `use()` hook for async data.",
    },
    realWorldUse: "Data fetching on mount (very common). Reading localStorage for initial theme. Initializing third-party libraries after mount.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["use-effect", "state"],
    related: ["R006", "R007", "R011"],
  },
  {
    id: "R010",
    file: "react",
    tier: "midground",
    topic: "Hooks Fundamentals",
    question: "What's the difference between `useEffect` and `useLayoutEffect`?",
    quickAnswer:
      "`useEffect` fires after paint (async). `useLayoutEffect` fires after DOM mutations but before paint (sync). Use layout effect for DOM measurements or changes that must be invisible to users.",
    answer:
      "`useEffect` fires asynchronously after the browser has painted. `useLayoutEffect` fires synchronously after DOM mutations but before the browser paints. If you read layout metrics from the DOM (scrollHeight, getBoundingClientRect) or need to make DOM changes that must be invisible to the user (repositioning a tooltip), use `useLayoutEffect` — the browser won't paint until it's done, so there's no flicker. `useEffect` is right for everything else — data fetching, subscriptions, analytics — because blocking paint for those would hurt performance.",
    example: `function Tooltip({ target, children }) {
  const tooltipRef = useRef(null);

  // Must use useLayoutEffect — reads DOM layout, adjusts position
  // before browser paints (no flicker)
  useLayoutEffect(() => {
    const rect = target.getBoundingClientRect();
    tooltipRef.current.style.top = rect.bottom + 'px';
    tooltipRef.current.style.left = rect.left + 'px';
  });

  // useEffect would cause visible jump:
  // 1. Browser paints tooltip at default position (0,0)
  // 2. Effect fires, repositions it
  // 3. Browser paints again at correct position
  // User sees flash

  return <div ref={tooltipRef}>{children}</div>;
}`,
    output: "// (DOM positioning — requires browser)",
    explanation:
      "`useLayoutEffect` blocks the browser from painting until it completes. This is expensive if used for non-layout work, but necessary for DOM measurements. `useEffect` is non-blocking — the browser paints first, then the effect runs — which is better for performance but too late for layout-dependent calculations.",
    pitfall:
      "Using `useLayoutEffect` for data fetching. It blocks paint unnecessarily, making the page feel slow. Also: `useLayoutEffect` produces a server-side warning in Next.js — the DOM doesn't exist during SSR. Use `useEffect` or `useIsomorphicLayoutEffect` pattern for SSR-compatible code.",
    interviewerExpectation: {
      junior: "Knows `useLayoutEffect` is synchronous. May not know when to use it.",
      mid: "Explains the paint-blocking distinction, gives the tooltip repositioning use case, knows SSR warning.",
      senior: "Discusses the performance cost of blocking paint, the `useIsomorphicLayoutEffect` pattern for libraries, and React 19's `useFormStatus`/`useOptimistic` as higher-level alternatives for common patterns.",
    },
    realWorldUse: "Tooltip/popover positioning. Reading scrollHeight before a transition. Third-party library initialization that requires DOM dimensions. React-spring/Framer Motion animation setups.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["use-effect", "use-layout-effect"],
    related: ["R005", "R007", "R011"],
  },
  {
    id: "R011",
    file: "react",
    tier: "bedrock",
    topic: "Hooks Fundamentals",
    question: "Explain the stale closure problem in `useEffect` and how the dependency array is supposed to solve it.",
    quickAnswer:
      "Each effect captures variables from its render's closure. Omit a variable from deps and the effect forever sees the value from when it was registered. Fix: list every read variable in deps, or use a ref for values you want to read without re-registering.",
    answer:
      "Every render creates a new closure for each effect. If the effect captures a variable from the render scope — say a `count` value — it captures the value from that specific render. If you omit `count` from the dependency array, the effect always sees the `count` from the render it was first registered in, never updating as `count` changes. The fix: include all values the effect reads from the component scope in the dependency array. When a dependency changes, React re-runs the effect with a fresh closure that captures the new value. The exhaustive-deps ESLint rule catches this automatically. The alternative is to use a ref to store the latest value, which the effect reads without needing to re-register.",
    example: `function Timer() {
  const [count, setCount] = useState(0);

  // BAD — stale closure: count always 0 inside
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // always 0 — captured from first render
      setCount(count + 1); // always sets to 1
    }, 1000);
    return () => clearInterval(id);
  }, []); // eslint warns: count missing from deps

  // GOOD — updater form avoids needing count in deps
  useEffect(() => {
    const id = setInterval(() => {
      setCount(prev => prev + 1); // reads latest state via updater
    }, 1000);
    return () => clearInterval(id);
  }, []); // no stale closure — doesn't read count directly

  return <p>{count}</p>;
}`,
    output: "// count increments every second correctly with updater form",
    explanation:
      "The interval callback is created once (mount) and closes over `count = 0`. Every tick logs `0` and sets count to `1` — stuck. The updater form `prev => prev + 1` doesn't close over `count` at all — it receives the current queued value from React, avoiding the stale closure entirely. Alternatively, list `count` in deps — but then the interval is recreated on every count change.",
    pitfall:
      "Adding a function to deps that's recreated every render, causing the effect to re-run every render. Fix: wrap the function in `useCallback`, or move it inside the effect.",
    interviewerExpectation: {
      junior: "Knows stale closures exist. May struggle to explain the mechanism.",
      mid: "Explains closure capture per render, identifies the bug, knows the updater form and ref workarounds.",
      senior: "Discusses `useEffectEvent` (React 19) as a first-class solution for non-reactive effect logic, when to use refs vs deps, and how the React compiler handles deps automatically.",
    },
    realWorldUse: "Interval/timer bugs. WebSocket message handlers reading stale state. Analytics events capturing stale user data. Any long-lived async operation inside useEffect.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["use-effect", "stale-closure"],
    related: ["R007", "R008", "R009", "R010"],
  },

  // ─── Rendering & Reconciliation ──────────────────────────────────────────
  {
    id: "R012",
    file: "react",
    tier: "surface",
    topic: "Rendering & Reconciliation",
    question: "What triggers a re-render in React?",
    quickAnswer:
      "State update (`useState`/`useReducer` setter), context value change, or parent re-render. Parent re-render re-renders all children by default — `React.memo` is the opt-out.",
    answer:
      "Three things: a state update (via a setter from `useState` or `useReducer`), a context value change (for all consumers of that context), or a parent re-render. When a parent re-renders, all its children re-render by default — React calls their functions again regardless of whether props changed. `React.memo` is the opt-in to skip re-renders when props haven't changed shallowly. Force-updates from `useReducer` dispatching the same state reference may or may not re-render depending on whether React bails out via the object identity check.",
    example: `function Parent() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>+1</button>
      <Child />          {/* re-renders every time Parent does */}
      <MemoChild />      {/* skips if its props didn't change */}
    </>
  );
}

const Child = () => { console.log('Child render'); return <div />; };
const MemoChild = React.memo(() => { console.log('MemoChild render'); return <div />; });

// Click button: "Child render" logs every time
// "MemoChild render" logs only on mount (no props to change)`,
    output: "Child render\nMemoChild render\nChild render\nChild render\n...",
    explanation:
      "Every `setCount` call re-renders `Parent`, which re-invokes `Child` unconditionally. `MemoChild` has no props, so `React.memo`'s shallow comparison always sees equal props — it skips re-rendering after mount. `Child` has no such guard.",
    pitfall:
      "Calling `setState` with the same value still causes a re-render on the first call (React can't bail out until it runs the component), then bails out on the second. Two renders minimum for a same-value update.",
    interviewerExpectation: {
      junior: "Names state update and parent re-render as triggers.",
      mid: "Includes context, explains default child re-render behavior, knows `React.memo` opt-out.",
      senior: "Discusses React 18 bail-out heuristics, why same-value setState still renders once, `useMemo` for expensive child output, and the upcoming React compiler's automatic memoization.",
    },
    realWorldUse: "Performance debugging: identifying unnecessary re-renders with React DevTools Profiler. Knowing when to add `memo`/`useMemo`/`useCallback`.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["rendering", "re-render"],
    followUp: ["R013"],
    related: ["R013", "R014", "R021", "R022"],
  },
  {
    id: "R013",
    file: "react",
    tier: "midground",
    topic: "Rendering & Reconciliation",
    question: "How does React's reconciliation algorithm decide what to update in the DOM?",
    quickAnswer:
      "Two heuristics: different element type → unmount + remount entire subtree. Same type → update props in place, recurse into children. Lists use `key` to match siblings by identity, not position.",
    answer:
      "React diffs the new element tree against the previous one with two heuristics: first, elements of different types are completely replaced — React unmounts the old subtree and mounts the new one. This means changing `<div>` to `<span>` remounts everything inside. Second, elements of the same type update in place — React updates the changed props on the existing DOM node and recurses into children. For lists, the `key` prop is used to match children across renders. This makes reconciliation O(n) instead of O(n³) like a true tree diff, at the cost of these approximations.",
    example: `// Type change — full remount
// Before: <div><Input /></div>
// After:  <span><Input /></span>
// Result: Input unmounts (loses state), new Input mounts

// Same type — update in place
// Before: <div className="a"><Input /></div>
// After:  <div className="b"><Input /></div>
// Result: className updated, Input state preserved

// List reconciliation with keys
// Before: [<Item key="a"/>, <Item key="b"/>]
// After:  [<Item key="b"/>, <Item key="a"/>]
// Result: React reorders, no remounts (keys matched correctly)`,
    output: "// (DOM behavior — requires browser)",
    explanation:
      "The type-change heuristic makes reconciliation O(n) — React assumes elements at the same position with different types are unrelated and skips deep diffing. This is usually correct and very fast. The cost: wrapping a subtree in a new container type (e.g., adding a `<Suspense>`) causes all children to remount.",
    pitfall:
      "Defining components inside other components — each parent render creates a new function identity, making the child's type different every render. React sees a type change and remounts the child on every parent render, resetting all state.",
    interviewerExpectation: {
      junior: "Knows React diffs to minimize DOM updates. Knows key helps.",
      mid: "Explains the two heuristics, type-change remount, same-type update. Connects to key for lists.",
      senior: "Discusses the trade-offs of the two heuristics (false positives/negatives), fiber-level work, and how React 19's compiler enhances this with static analysis.",
    },
    realWorldUse: "Understanding why conditionally rendering different component types loses state. Why moving a component in JSX structure causes unexpected remounts. Optimizing list performance.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["reconciliation", "diffing"],
    related: ["R004", "R005", "R012", "R014", "R016"],
  },
  {
    id: "R014",
    file: "react",
    tier: "midground",
    topic: "Rendering & Reconciliation",
    question: "What does the \"virtual DOM\" actually do?",
    quickAnswer:
      "In-memory JS object representation of the UI. React diffs new vs previous, then applies only the minimal DOM mutations in one commit pass — avoiding repeated forced layouts from direct DOM mutation.",
    answer:
      "The virtual DOM is an in-memory representation of the UI as plain JavaScript objects — React elements and the fiber tree. Rather than directly mutating the real DOM on every state change (which is slow and forces full layout/paint), React builds the new UI as objects in memory, diffs against the previous representation, and only applies the minimal set of DOM mutations. The real DOM is touched once per commit. The benefit isn't the diff itself — DOM reads can be fast — it's that batching mutations and committing them in one pass avoids repeated forced layouts.",
    example: `// Without virtual DOM (naive approach):
// Every state change:
element.innerHTML = '';        // forced reflow
element.appendChild(newChild); // forced reflow again
element.style.color = 'red';   // another paint

// With React virtual DOM:
// 1. Build new vDOM in memory (fast JS objects)
// 2. Diff: "className changed, one child added"
// 3. Commit: apply all changes in ONE pass
//    - node.className = 'new'
//    - parent.appendChild(child)
// Only one reflow/repaint`,
    output: "// (browser rendering behavior)",
    explanation:
      "Each DOM mutation can trigger layout recalculation (reflow) and repaint. Batching them in one commit pass means the browser only needs to do layout once after all mutations are applied. The vDOM diff determines the minimum set of mutations needed.",
    pitfall:
      "Assuming virtual DOM is always faster than direct DOM manipulation. For very simple UIs or single mutations, direct DOM manipulation can be faster. React's value is in developer ergonomics and automatic batching/diffing for complex, frequently updating UIs.",
    interviewerExpectation: {
      junior: "Knows virtual DOM is an in-memory copy. Knows it makes DOM updates faster.",
      mid: "Explains the diff-then-commit flow, why batching mutations helps, the reflow/repaint cost of direct DOM manipulation.",
      senior: "Discusses that the vDOM diff itself has cost, when other approaches (signals, Svelte compilation, Solid.js) outperform vDOM, and React's plans to reduce vDOM overhead with the compiler.",
    },
    realWorldUse: "Foundation of how React works. Understanding this explains why React performs well for dynamic UIs and where its overhead comes from.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["virtual-dom", "rendering"],
    related: ["R005", "R012", "R013", "R016"],
  },
  {
    id: "R015",
    file: "react",
    tier: "bedrock",
    topic: "Rendering & Reconciliation",
    question: "Two components use the same data. One is wrapped in `React.memo`, the other isn't. The parent re-renders with `<Child config={{ theme: 'dark' }} />`. What happens and why?",
    quickAnswer:
      "Both re-render. Inline `{}` creates a new reference each render — `memo`'s shallow compare sees it as changed. `memo` adds comparison overhead with zero benefit. Stable references via `useMemo` are needed for `memo` to help.",
    answer:
      "`React.memo` performs a shallow comparison of old and new props. An inline object literal creates a new reference on every parent render — `{ theme: 'dark' } !== { theme: 'dark' }`, different object identities even with identical content. So `memo` sees the prop as changed and re-renders anyway. The unmemod component re-renders because its parent did. End result: both re-render, but the memo'd one adds the overhead of the comparison with no benefit. `memo` only saves you when prop references are stable — primitives, or objects and functions wrapped in `useMemo`/`useCallback`.",
    example: `const MemoChild = React.memo(({ config }) => {
  console.log('MemoChild render');
  return <div>{config.theme}</div>;
});

function Parent() {
  const [tick, setTick] = useState(0);

  // BAD: new object every render — memo is useless
  return <MemoChild config={{ theme: 'dark' }} />;

  // GOOD: stable reference — memo works
  const config = useMemo(() => ({ theme: 'dark' }), []);
  return <MemoChild config={config} />;
}`,
    output: "// BAD: 'MemoChild render' logs on every parent render\n// GOOD: 'MemoChild render' logs only on mount",
    explanation:
      "`Object.is({ theme: 'dark' }, { theme: 'dark' })` is `false` — two different object references. Memo's shallow compare calls `Object.is` on each prop value. The comparison fails, and memo re-renders. `useMemo` returns the same object reference across renders (deps didn't change), so memo correctly bails out.",
    pitfall:
      "Adding `React.memo` everywhere as a default optimization. Without stable prop references, it adds cost (the comparison) without savings. Profile first, then apply memo where re-renders are confirmed expensive.",
    interviewerExpectation: {
      junior: "Knows `memo` skips renders when props don't change.",
      mid: "Explains referential equality, why inline objects break memo, the `useMemo` fix.",
      senior: "Discusses the cost of memo itself, when NOT to use it, the React Compiler making manual memo unnecessary, and `React.memo` with a custom comparator function.",
    },
    realWorldUse: "Memoizing list item components in large lists. Stable callback refs for memoized children. Performance optimization after profiling identifies unnecessary re-renders.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["react-memo", "referential-equality"],
    related: ["R012", "R021", "R022", "R023"],
  },
  {
    id: "R016",
    file: "react",
    tier: "bedrock",
    topic: "Rendering & Reconciliation",
    question: "What is React's fiber architecture and why was it introduced?",
    quickAnswer:
      "Fiber is React's internal reconciler (React 16+). Replaced recursive synchronous tree walk with an interruptible linked list of work units. Enables pausing, prioritizing, and resuming renders — the foundation of all concurrent features.",
    answer:
      "Fiber is React's internal reconciliation engine, rewritten in React 16. Before Fiber, reconciliation was a single synchronous recursive tree walk — once started, it ran to completion and blocked the main thread. Fiber replaces that with a linked list of \"fiber nodes\" that can be processed incrementally. Each fiber node represents a unit of work. React can pause after any node, yield to the browser for higher-priority work (user input, animations), and resume later. This is the foundation for all concurrent features: time-slicing, priority scheduling, `startTransition`, and `Suspense`. The split between the render phase (interruptible) and the commit phase (synchronous, must complete) comes from this architecture.",
    example: `// Before Fiber (Stack reconciler):
// reconcile(<App />) → recursive call tree
// Cannot interrupt. 200ms render = 200ms frame drop

// With Fiber:
// Render phase: process one fiber node, check if browser needs frame
// → yield if needed, resume later
// Commit phase: synchronous, must complete atomically

// This enables:
startTransition(() => {
  setSearchResults(filter(data, query)); // low priority — can be interrupted
});
// High priority: user typing into input stays responsive`,
    output: "// (architectural behavior — no direct console output)",
    explanation:
      "Each fiber node is a JS object with pointers to parent, sibling, and child — a linked list instead of a call stack. React processes one fiber at a time, checks if a higher-priority update arrived (e.g., user input), and yields if needed. The commit phase can't be interrupted because partial DOM mutations would leave the UI in an inconsistent state.",
    pitfall:
      "Assuming the render phase runs exactly once per update. In concurrent mode, React may start a render, interrupt it, and restart it from scratch if a higher-priority update comes in. This is why render-phase side effects (mutations, network calls) are bugs.",
    interviewerExpectation: {
      junior: "Has heard of fiber. Knows React 16 rewrote internals.",
      mid: "Explains interruptible render phase vs synchronous commit, why it enables concurrent features.",
      senior: "Describes fiber node structure (memoizedState, pendingProps, alternate), work loop scheduler, lane-based priority model, and how Suspense integrates with the fiber commit phase.",
    },
    realWorldUse: "Foundation for `startTransition`, Suspense, streaming SSR, and React Server Components. Understanding fiber explains why concurrent mode makes UIs more responsive.",
    estimatedTime: "2 min",
    interviewFrequency: "Medium",
    tags: ["fiber", "concurrent-mode"],
    related: ["R005", "R013", "R033", "R035"],
  },

  // ─── State Management Patterns ───────────────────────────────────────────
  {
    id: "R017",
    file: "react",
    tier: "surface",
    topic: "State Management Patterns",
    question: "What's the difference between a controlled and an uncontrolled component?",
    quickAnswer:
      "Controlled: React state is the source of truth — `value` prop + `onChange` handler on every keystroke. Uncontrolled: DOM owns the value — read via `ref` on demand (e.g., submit). Controlled enables live validation; uncontrolled is simpler.",
    answer:
      "A controlled component's value is driven by React state — the input's `value` prop is set to a state variable, and an `onChange` handler updates state on every keystroke. React is the single source of truth. An uncontrolled component stores its own value in the DOM — you use a `ref` to read it when needed (e.g., on submit). Controlled gives you validation, conditional logic, and synchronized state on every keystroke. Uncontrolled is simpler and useful when you only need the value at form submit time or when integrating with non-React DOM libraries.",
    example: `// Controlled — React owns the value
function ControlledInput() {
  const [value, setValue] = useState('');
  return (
    <input
      value={value}
      onChange={e => setValue(e.target.value)}
      placeholder="controlled"
    />
  );
}

// Uncontrolled — DOM owns the value
function UncontrolledInput() {
  const inputRef = useRef(null);
  function handleSubmit() {
    console.log(inputRef.current.value); // read on demand
  }
  return (
    <>
      <input ref={inputRef} defaultValue="initial" placeholder="uncontrolled" />
      <button onClick={handleSubmit}>Submit</button>
    </>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "Controlled: every keystroke fires `onChange` → `setValue` → re-render. The `value` prop keeps the input in sync with state. Uncontrolled: `defaultValue` sets initial value; DOM handles changes internally. Only `ref.current.value` reads it. No re-renders on typing.",
    pitfall:
      "Switching between controlled and uncontrolled — passing `value={undefined}` makes an input uncontrolled, then passing a string makes it controlled. React warns: 'A component is changing an uncontrolled input to be controlled.' Always pick one mode.",
    interviewerExpectation: {
      junior: "Knows `value` + `onChange` = controlled. `ref` = uncontrolled.",
      mid: "Explains the source-of-truth difference, when each is appropriate, the `defaultValue` vs `value` distinction.",
      senior: "Discusses React Hook Form's uncontrolled approach for performance (no re-render per keystroke), `useImperativeHandle` for exposing imperative APIs, and file inputs which are always uncontrolled.",
    },
    realWorldUse: "Simple search boxes (controlled). Large forms with many fields (uncontrolled via React Hook Form for perf). File upload inputs (must be uncontrolled).",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["controlled", "forms"],
    related: ["R006", "R018"],
  },
  {
    id: "R018",
    file: "react",
    tier: "midground",
    topic: "State Management Patterns",
    question: "When would you reach for `useReducer` instead of `useState`?",
    quickAnswer:
      "`useReducer` wins when: multiple state values update together; next state depends on current state in complex ways; or you want testable, co-located update logic. `useState` for simple, independent values.",
    answer:
      "`useReducer` wins when: state transitions are complex and depend on multiple values at once; the next state depends on multiple pieces of current state in non-trivial ways; or you want to co-locate update logic with the state it manages. The reducer pattern also makes it easier to test state transitions in isolation — it's a pure function. `useState` is better for independent, simple values. A good heuristic: if you're managing a handful of `useState` calls that always update together, that's a reducer in disguise.",
    example: `// useState getting messy
const [loading, setLoading] = useState(false);
const [data, setData] = useState(null);
const [error, setError] = useState(null);
// Always update together — easy to forget one

// useReducer: cleaner, testable
const initialState = { loading: false, data: null, error: null };
function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':  return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS': return { loading: false, data: action.data, error: null };
    case 'FETCH_ERROR':  return { loading: false, data: null, error: action.error };
    default: return state;
  }
}
const [state, dispatch] = useReducer(reducer, initialState);
// dispatch({ type: 'FETCH_START' }) — atomic transition`,
    output: "// (state machine behavior — no console output)",
    explanation:
      "The reducer enforces atomic transitions — you can't accidentally leave `loading: true` while setting `data`. Each action produces a complete new state. The reducer is a pure function, so you can test every transition without React at all.",
    pitfall:
      "Over-engineering with `useReducer` for a single toggle or counter. `useState` is simpler and clearer for independent scalar values. Reach for `useReducer` when state transitions form a finite state machine.",
    interviewerExpectation: {
      junior: "Knows `useReducer` is an alternative to `useState`. May not know when to choose.",
      mid: "Explains the complex-transition use case, atomic updates benefit, testability of pure reducer functions.",
      senior: "Discusses Immer for immutable reducer patterns, how `useReducer` + context replaces Redux for medium-complexity apps, and the React team's recommendation to model state as finite state machines.",
    },
    realWorldUse: "Fetch state machines (idle/loading/success/error). Multi-step form wizards. Shopping cart state. Any case where multiple state variables always update atomically.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["use-reducer", "state"],
    related: ["R006", "R017", "R019", "R020"],
  },
  {
    id: "R019",
    file: "react",
    tier: "midground",
    topic: "State Management Patterns",
    question: "What is \"lifting state up\" and when is it the right move?",
    quickAnswer:
      "Move state to the closest common ancestor of all components that need it. Pass down as props + handler functions. Right when siblings need to share or influence the same value. Trade-off: more prop drilling, wider re-render scope.",
    answer:
      "Lifting state up means moving state from a child component to their closest common ancestor so that multiple components can share and stay in sync with the same value. The ancestor holds the state and passes it down as props, along with handler functions to update it. It's the right move when two sibling components need to read or influence the same piece of state. The trade-off: it can push state further from where it's used, and every component in between the ancestor and the consumer re-renders when the state changes.",
    example: `// Before — each child owns its own state, can't sync
function TempCelsius() {
  const [celsius, setCelsius] = useState(0);
  return <input value={celsius} onChange={e => setCelsius(e.target.value)} />;
}
function TempFahrenheit() {
  const [fahrenheit, setFahrenheit] = useState(32);
  return <input value={fahrenheit} onChange={e => setFahrenheit(e.target.value)} />;
}

// After — state lifted to parent, siblings stay in sync
function TempConverter() {
  const [celsius, setCelsius] = useState(0);
  const fahrenheit = (celsius * 9) / 5 + 32;

  return (
    <>
      <input value={celsius} onChange={e => setCelsius(+e.target.value)} />
      <input value={fahrenheit} onChange={e => setCelsius((+e.target.value - 32) * 5 / 9)} />
    </>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "With state in each child, they can't know about each other. Lifted to the parent, one value drives both — changing either input updates `celsius`, which re-derives `fahrenheit`. Both inputs always show consistent values.",
    pitfall:
      "Lifting state higher than the closest common ancestor. If state only needs to be shared between two siblings, lifting it to a grandparent adds unnecessary re-render scope. Lift to the lowest ancestor that covers all consumers.",
    interviewerExpectation: {
      junior: "Knows what lifting state means. Can do it for simple cases.",
      mid: "Explains when it's appropriate vs over-lifting, the prop drilling trade-off, when to reach for Context instead.",
      senior: "Discusses colocation (keeping state as close to use as possible), composition patterns, and when Context or an external store is better than lifting.",
    },
    realWorldUse: "Temperature converters, color pickers, tab/accordion synchronization, filter bars that affect sibling content panels.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["state", "prop-drilling"],
    followUp: ["R029"],
    related: ["R018", "R029", "R030"],
  },
  {
    id: "R020",
    file: "react",
    tier: "bedrock",
    topic: "State Management Patterns",
    question: "How does automatic batching work in React 18 and how does it differ from React 17?",
    quickAnswer:
      "React 17: batches updates only inside React event handlers. React 18: batches everywhere — `setTimeout`, Promises, native events. Fewer renders, no code change needed. Use `flushSync` to opt out.",
    answer:
      "In React 17, batching only happened inside React event handlers — multiple `setState` calls inside a single synthetic event were batched into one render. But in `setTimeout`, `Promise.then`, or native event listeners, each `setState` call triggered a separate render. React 18 introduced automatic batching: all state updates are batched regardless of where they originate — inside event handlers, `setTimeout`, Promises, or any other async context. The result is fewer renders with no code changes. If you need to force a synchronous flush in React 18, use `flushSync` from `react-dom`.",
    example: `// React 17 — two renders inside setTimeout
setTimeout(() => {
  setCount(c => c + 1); // render 1
  setFlag(f => !f);     // render 2
}, 1000);

// React 18 — one render inside setTimeout (automatic batching)
setTimeout(() => {
  setCount(c => c + 1); // batched
  setFlag(f => !f);     // batched → one render
}, 1000);

// Opt out of batching (React 18)
import { flushSync } from 'react-dom';
flushSync(() => setCount(c => c + 1)); // render immediately
flushSync(() => setFlag(f => !f));     // render immediately`,
    output: "// React 17: 2 renders. React 18: 1 render. flushSync: 2 renders.",
    explanation:
      "React 18's scheduler queues all state updates from a single task (event, timer, promise callback) and processes them together after the task completes. The same mechanism that powered batching in event handlers now applies universally. `flushSync` forces React to flush and commit synchronously before continuing.",
    pitfall:
      "Depending on React 17 behavior where async state updates render immediately (for reading updated DOM between them). In React 18, they're batched — you can't read the DOM between two `setState` calls in the same async callback without `flushSync`.",
    interviewerExpectation: {
      junior: "Knows React batches some setState calls.",
      mid: "Explains the React 17 vs 18 difference, names `flushSync`, knows automatic batching reduces renders.",
      senior: "Discusses the React 18 scheduler's task model, why `flushSync` is an escape hatch (not a normal tool), and how batching interacts with `startTransition`.",
    },
    realWorldUse: "Fetch callbacks, WebSocket handlers, `setTimeout` animations — all benefit from automatic batching without code changes when upgrading to React 18.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["batching", "react-18"],
    related: ["R006", "R018", "R033"],
  },

  // ─── Performance Optimization ─────────────────────────────────────────────
  {
    id: "R021",
    file: "react",
    tier: "surface",
    topic: "Performance Optimization",
    question: "What does `React.memo` do?",
    quickAnswer:
      "HOC that wraps a function component. If parent re-renders, React shallow-compares props first — skips the function call if equal. Only helps with referentially stable props.",
    answer:
      "`React.memo` is a higher-order component that wraps a function component. If the parent re-renders, React checks whether the props have changed using a shallow comparison before re-rendering the wrapped component. If props are shallowly equal to last render, React reuses the previous render output and skips the function call. It's an opt-in optimization — not a guarantee of correctness. It only helps when props are referentially stable between renders; if props are objects or functions created inline, `memo` adds comparison cost with no benefit.",
    example: `const ExpensiveList = React.memo(function ExpensiveList({ items, onSelect }) {
  console.log('ExpensiveList render');
  return items.map(item => (
    <div key={item.id} onClick={() => onSelect(item.id)}>{item.name}</div>
  ));
});

function Parent() {
  const [count, setCount] = useState(0);
  const [items] = useState([{ id: 1, name: 'A' }]);

  // onSelect recreated every render — memo is bypassed
  return <ExpensiveList items={items} onSelect={id => console.log(id)} />;

  // Fix: stable reference
  const onSelect = useCallback(id => console.log(id), []);
  return <ExpensiveList items={items} onSelect={onSelect} />;
}`,
    output: "// Without useCallback: 'ExpensiveList render' on every parent render\n// With useCallback: 'ExpensiveList render' only on mount",
    explanation:
      "`items` is stable (created once in `useState`). `onSelect` is recreated as a new function reference on every parent render. `memo`'s shallow compare sees a new function reference → re-renders. `useCallback` with `[]` deps returns the same function reference every render → memo correctly bails out.",
    pitfall:
      "Wrapping every component in `memo` by default. The shallow comparison runs on every parent render regardless — for cheap components, the comparison costs more than the render itself. Use `memo` only after profiling shows unnecessary expensive re-renders.",
    interviewerExpectation: {
      junior: "Knows `memo` prevents some re-renders. Can apply it.",
      mid: "Explains shallow comparison, referential stability requirement, the inline-function gotcha.",
      senior: "Discusses the cost of memo, custom comparator as second arg (`React.memo(Comp, arePropsEqual)`), and how React 19 compiler makes manual memo largely unnecessary.",
    },
    realWorldUse: "Large list items, expensive chart/table components, components in a frequently-updating parent where the specific child's props rarely change.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["react-memo", "performance"],
    followUp: ["R022"],
    related: ["R015", "R022", "R023", "R024"],
  },
  {
    id: "R022",
    file: "react",
    tier: "midground",
    topic: "Performance Optimization",
    question: "What's the difference between `useMemo` and `useCallback`?",
    quickAnswer:
      "`useMemo` caches a computed value. `useCallback` caches a function reference. `useCallback(fn, deps)` is literally `useMemo(() => fn, deps)`. Same mechanism, different intent.",
    answer:
      "`useMemo` memoizes a computed value — it runs the function and caches the result, re-computing only when dependencies change. `useCallback` memoizes a function reference itself — it returns the same function object across renders as long as dependencies don't change. Mechanically, `useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`. Use `useMemo` to avoid expensive recalculations; use `useCallback` to stabilize function references so they don't break `React.memo` comparisons or cause `useEffect` to re-fire.",
    example: `function SearchPage({ data, query }) {
  // useMemo: cache expensive computation
  const results = useMemo(
    () => data.filter(item => item.name.includes(query)),
    [data, query] // recomputes only when data or query changes
  );

  // useCallback: cache function reference
  const handleSelect = useCallback(
    (id) => console.log('selected', id),
    [] // same function reference every render
  );

  return <ResultList items={results} onSelect={handleSelect} />;
}`,
    output: "// (interactive — no direct console output)",
    explanation:
      "`useMemo` runs the filter and caches `results`. If `data` and `query` don't change, the filter doesn't run again. `useCallback` returns the same function object — so `ResultList` (if wrapped in `memo`) correctly skips re-renders because `onSelect` reference is stable.",
    pitfall:
      "Using `useMemo` for values that are cheap to compute (string concatenation, simple math). The dependency comparison runs every render — for cheap work, this is slower than just recomputing. `useMemo` is for genuinely expensive operations or for referential stability.",
    interviewerExpectation: {
      junior: "Knows both 'cache things'. May confuse which is for values vs functions.",
      mid: "Explains the value vs function distinction, knows they're mechanically equivalent, uses both correctly.",
      senior: "Discusses the runtime cost of both, when NOT to use them, and how the React Compiler automatically inserts equivalent memoization, making manual use less necessary.",
    },
    realWorldUse: "`useMemo`: filtering/sorting large datasets, deriving complex values from props. `useCallback`: stable event handlers passed to memoized children, functions in useEffect deps.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["use-memo", "use-callback", "performance"],
    related: ["R021", "R023", "R024"],
  },
  {
    id: "R023",
    file: "react",
    tier: "midground",
    topic: "Performance Optimization",
    question: "You're passing an `onClick` handler to a memoized child component, but the child still re-renders on every parent render. What's happening?",
    quickAnswer:
      "Inline handler is a new function reference every render. `memo` shallow-compares props — sees new function → re-renders. Fix: wrap handler in `useCallback` so reference is stable.",
    answer:
      "Every render of the parent creates a new function reference for the handler — even `() => doSomething()` produces a different object each time. `React.memo` does a shallow comparison; the new function reference doesn't equal the previous one, so memo sees a changed prop and re-renders the child. Fix: wrap the handler in `useCallback` with appropriate dependencies. Now the same function reference is passed across renders (unless the dependencies change), and `memo` can correctly bail out.",
    example: `const Child = React.memo(({ onClick }) => {
  console.log('Child render');
  return <button onClick={onClick}>Click</button>;
});

function Parent() {
  const [count, setCount] = useState(0);

  // BAD: new function every render
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>Inc</button>
      <Child onClick={() => console.log('clicked')} />
    </>
  );
  // Child re-renders on every Inc click — memo useless

  // GOOD: stable reference
  const handleClick = useCallback(() => console.log('clicked'), []);
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>Inc</button>
      <Child onClick={handleClick} />
    </>
  );
  // Child renders once — memo works
}`,
    output: "// BAD: 'Child render' on every Inc click\n// GOOD: 'Child render' only on mount",
    explanation:
      "`() => console.log('clicked')` creates a new Function object on every render. `Object.is(fn1, fn2)` is `false` even for identical function bodies — identity comparison, not structural. `useCallback` returns the exact same function object across renders when deps don't change.",
    pitfall:
      "Assuming memoizing the child is enough without also stabilizing its function props. Both halves are required: `memo` on the child AND `useCallback` on the handler. Missing either side breaks the optimization.",
    interviewerExpectation: {
      junior: "Can identify the problem. Knows to use `useCallback`.",
      mid: "Explains why identity comparison fails on inline functions, can implement the fix, knows both `memo` and `useCallback` are needed together.",
      senior: "Discusses the React Compiler automating this, when it's acceptable to not memoize (when re-renders are cheap), and `useCallback` with actual changing deps.",
    },
    realWorldUse: "Memoized list items with event handlers. Table row callbacks. Any component tree where a parent holds state unrelated to a child's props.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["use-callback", "react-memo", "performance"],
    related: ["R021", "R022", "R024"],
  },
  {
    id: "R024",
    file: "react",
    tier: "bedrock",
    topic: "Performance Optimization",
    question: "When can `useMemo` actually hurt performance instead of help?",
    quickAnswer:
      "`useMemo` runs dep comparison on every render and holds the cached value in memory. For cheap computations, the comparison cost exceeds the savings. Profiling should drive the decision — premature `useMemo` adds complexity and can slow things down.",
    answer:
      "`useMemo` has overhead: it runs the dependency comparison on every render, and it allocates memory to store the cached value. For cheap computations — adding two numbers, filtering a small array — the comparison cost exceeds the savings. It also keeps values alive in memory longer, which can hurt GC. The cases where it genuinely helps: referentially stable objects passed to memoized children (preventing needless re-renders), and genuinely expensive computations like sorting/filtering large datasets. Profiling should drive the decision — premature `useMemo` adds complexity and can reduce performance.",
    example: `// Hurts — cheap computation, useMemo overhead exceeds savings
const fullName = useMemo(
  () => \`\${firstName} \${lastName}\`,
  [firstName, lastName]
);
// Just write: const fullName = \`\${firstName} \${lastName}\`;

// Helps — expensive computation
const sortedRows = useMemo(
  () => [...rows].sort((a, b) => a.value - b.value),
  [rows]
);
// Avoids re-sorting 10,000 rows on every parent render

// Helps — referential stability for memoized child
const config = useMemo(() => ({ theme, locale }), [theme, locale]);
return <ExpensiveChart config={config} />;
// Without useMemo: new object every render → ExpensiveChart re-renders`,
    output: "// (performance behavior — no console output)",
    explanation:
      "`useMemo` always runs the dep comparison. If the computation itself is faster than that comparison (string template literal vs two `Object.is` calls), you've added overhead with no benefit. The two valid use cases: (1) expensive computation, (2) producing a stable object reference for `memo`'d children.",
    pitfall:
      "Adding `useMemo` everywhere as a 'just in case' optimization. It makes code harder to read, adds maintenance burden (deps must stay correct), and can actually slow down fast components. Use React DevTools Profiler to find actual bottlenecks first.",
    interviewerExpectation: {
      junior: "Thinks `useMemo` always helps. Adds it everywhere.",
      mid: "Knows the dep comparison overhead, can identify when it's wasteful vs useful.",
      senior: "Quantifies the threshold (rough: skip useMemo for sub-1ms operations), discusses how the React Compiler eliminates manual memoization decisions, and connects memory pressure from held values to GC pauses.",
    },
    realWorldUse: "Data grid with 10k rows — sort/filter worth memoizing. Theme config object — stabilize for memoized children. Simple derived string — don't memoize.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["use-memo", "performance"],
    related: ["R021", "R022", "R023"],
  },

  // ─── Custom Hooks ─────────────────────────────────────────────────────────
  {
    id: "R025",
    file: "react",
    tier: "surface",
    topic: "Custom Hooks",
    question: "What makes something a custom Hook?",
    quickAnswer:
      "Function named `use*` that calls other Hooks. The `use` prefix is the only contract — no registration API. Signals to the linter and runtime that rules of Hooks apply.",
    answer:
      "A custom Hook is a plain JavaScript function whose name starts with `use` and that calls other Hooks. The `use` prefix is the contract: it signals to React's linter and the runtime that this function participates in the Hooks system and must follow the rules of Hooks — no conditional calls, no calls from outside components or other Hooks. There's no special API to register a custom Hook; the naming convention is the entire mechanism. Any function that calls `useState`, `useEffect`, etc., and is named `useSomething` is a custom Hook.",
    example: `// Custom Hook — extracts fetch logic
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(url, { signal: ctrl.signal })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { if (e.name !== 'AbortError') setError(e); });
    return () => ctrl.abort();
  }, [url]);

  return { data, loading, error };
}

// Usage — clean, reusable
function UserProfile({ id }) {
  const { data, loading } = useFetch(\`/api/user/\${id}\`);
  if (loading) return <Spinner />;
  return <div>{data?.name}</div>;
}`,
    output: "// (async — requires network)",
    explanation:
      "`useFetch` is just a function — no React API to register it. It calls `useState` and `useEffect`, so it must be named `use*` and called at the top level of a component or another Hook. The linter enforces this automatically. Each component that calls `useFetch` gets its own isolated state.",
    pitfall:
      "Naming a Hook helper `fetchData` instead of `useFetchData` — the linter won't enforce rules of Hooks for it, and callers won't know it uses Hooks. Always name Hook-containing functions with the `use` prefix.",
    interviewerExpectation: {
      junior: "Knows custom Hooks are functions starting with `use`. Can implement a simple one.",
      mid: "Explains the naming convention as the sole mechanism, isolation of state per caller, and when to extract a custom Hook.",
      senior: "Discusses composition of multiple Hooks in one custom Hook, testing custom Hooks with `renderHook`, and how React 19's `use()` broadens what can be done inside custom Hooks.",
    },
    realWorldUse: "Data fetching, window resize listeners, localStorage sync, form validation logic, WebSocket connections — any stateful or effectful logic shared across components.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["custom-hooks"],
    followUp: ["R026", "R028"],
    related: ["R026", "R027", "R028"],
  },
  {
    id: "R026",
    file: "react",
    tier: "midground",
    topic: "Custom Hooks",
    question: "What problem do custom Hooks solve that render props and HOCs also tried to solve, and why do Hooks win?",
    quickAnswer:
      "All three share stateful logic. Render props nest JSX. HOCs wrap components and pollute DevTools. Custom Hooks share logic as a function call — no tree changes, no prop collisions, easier to compose and type.",
    answer:
      "All three patterns share stateful logic between components. Render props and HOCs work but have structural costs: render props create nesting that makes JSX hard to read and closures hard to trace; HOCs wrap components, obscuring the actual component in DevTools and creating prop collision risks. Custom Hooks share logic without touching the component tree — the consuming component stays flat, the logic is a normal function call, and the Hook's state is local to the component that calls it, not stored in a wrapper. Easier to compose, easier to type, easier to debug.",
    example: `// Render prop — nesting hell
<Mouse render={({ x, y }) =>
  <Keyboard render={({ key }) =>
    <Component x={x} y={y} key={key} />
  } />
} />

// HOC — DevTools shows MouseKeyboardComponent, not Component
const EnhancedComponent = withMouse(withKeyboard(Component));

// Custom Hook — flat, composable
function Component() {
  const { x, y } = useMouse();
  const { key } = useKeyboard();
  return <div>{x},{y} — {key}</div>;
}`,
    output: "// (component patterns — no console output)",
    explanation:
      "Render props produce a wrapper element for each HOC equivalent — deep nesting. HOCs produce anonymous wrapper layers in DevTools (hence the `displayName` hack). Custom Hooks compose at the function level, not the component level — the component tree stays flat and DevTools shows exactly the components you wrote.",
    pitfall:
      "Still reaching for HOCs or render props in new code. They're still valid (error boundaries require class components or a HOC/render prop), but for state/effect sharing, custom Hooks are almost always the better choice.",
    interviewerExpectation: {
      junior: "Knows Hooks are better but can't explain why.",
      mid: "Explains nesting/DevTools issues with old patterns, flatness benefit of Hooks, isolation of state.",
      senior: "Discusses residual cases where HOCs or render props are still appropriate (error boundaries, `react-spring`'s `animated` HOC), and how the React DevTools Hook inspector compensates for Hook opacity.",
    },
    realWorldUse: "Any shared stateful behavior: auth access checks (previously `withAuth` HOC), window size (previously render prop), data fetching (previously various patterns).",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["custom-hooks", "patterns"],
    related: ["R025", "R027", "R028"],
  },
  {
    id: "R027",
    file: "react",
    tier: "midground",
    topic: "Custom Hooks",
    question: "Can two components using the same custom Hook share state?",
    quickAnswer:
      "No. Each component call gets its own isolated state slots. Custom Hooks aren't singletons. To share state, use Context, lift it up, or an external store.",
    answer:
      "No. Each component that calls a custom Hook gets its own isolated state. Custom Hooks aren't singletons — every call to `useSomething()` runs the Hook's body in the context of the calling component, with that component's own state slots. Sharing state across components requires either lifting state up, Context, or an external store (Zustand, Redux, etc.). The Hook shares logic and behavior, not the state instance.",
    example: `function useCounter() {
  const [count, setCount] = useState(0);
  return { count, increment: () => setCount(c => c + 1) };
}

function ComponentA() {
  const { count, increment } = useCounter(); // own count
  return <button onClick={increment}>A: {count}</button>;
}

function ComponentB() {
  const { count, increment } = useCounter(); // separate count
  return <button onClick={increment}>B: {count}</button>;
}

// Clicking A's button doesn't affect B — each has count = 0 initially
// A's count and B's count are completely independent`,
    output: "// A: 0, B: 0 initially\n// Click A → A: 1, B: 0 (independent)",
    explanation:
      "Custom Hooks are plain functions. Each call creates new local state slots in the calling component's fiber. No singleton, no shared reference. To share, wrap the state in a Context Provider and consume via `useContext`, or use an external store module.",
    pitfall:
      "Creating a module-level variable inside a custom Hook file expecting it to be shared. Module scope is shared, but `useState` inside the Hook is per-component-call. Only the module-level variable would be shared — and that's a different pattern entirely (and generally fragile).",
    interviewerExpectation: {
      junior: "May incorrectly believe Hooks share state. Corrected when shown the example.",
      mid: "Clearly explains isolation, knows the alternatives for actual sharing.",
      senior: "Discusses the module-singleton pattern (using a module-level store + subscription for sharing without Context), and when that's appropriate vs Context vs external store.",
    },
    realWorldUse: "Misunderstanding this causes bugs where developers expect two components using the same Hook to stay in sync. The fix is always one of: Context, lifted state, or external store.",
    estimatedTime: "30 sec",
    interviewFrequency: "Medium",
    tags: ["custom-hooks", "state"],
    related: ["R025", "R026", "R029", "R030"],
  },
  {
    id: "R028",
    file: "react",
    tier: "bedrock",
    topic: "Custom Hooks",
    question: "Build the mental model for a `useDebounce(value, delay)` hook. What happens to the debounced value when the input changes rapidly?",
    quickAnswer:
      "Holds debounced value in state. Effect watches `value` — sets a timer to update debounced state after `delay` ms. Cleanup cancels the timer. Rapid changes keep resetting the timer; the debounced value only updates after `delay` ms of silence.",
    answer:
      "The hook holds a debounced value in state, initialized to the input. A `useEffect` watches the input value: when it changes, it sets a timeout to update the debounced state after `delay` ms. The cleanup function clears that timeout. So if the input changes again before the delay expires, the previous timeout is cancelled and a new one starts — the debounced value only updates after the input has been stable for `delay` ms. The component consuming `useDebounce` re-renders twice per \"settled\" input: once when the raw value changes (if passed as a prop), and once when the debounced state updates after the delay.",
    example: `function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer); // cancel on next change
  }, [value, delay]);

  return debouncedValue;
}

// Usage
function Search() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery) fetch(\`/search?q=\${debouncedQuery}\`);
  }, [debouncedQuery]); // only fires 300ms after typing stops

  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}`,
    output: "// Type 'react' quickly: fetch fires once after 300ms silence\n// Not once per keystroke",
    explanation:
      "Each keystroke: `query` changes → `useDebounce` effect cleanup cancels previous timer → new timer set for 300ms. If user types again within 300ms, the cycle repeats. Only when 300ms passes without a new keystroke does the timer fire, updating `debouncedValue`, triggering the fetch effect.",
    pitfall:
      "Not returning the cleanup from `useEffect` — without clearing the previous timer, every timer fires, and the fetch runs on every keystroke with a 300ms delay. The cleanup is the entire point.",
    interviewerExpectation: {
      junior: "Can describe debouncing conceptually. May struggle to implement the hook.",
      mid: "Implements correctly with cleanup, explains the reset-on-change behavior, knows the two renders per settled input.",
      senior: "Extends to leading-edge debounce (fires immediately, then waits), discusses `useDebounce` vs `useDeferredValue` (React 18 built-in, works with concurrent mode), and testing time-dependent hooks with `jest.useFakeTimers`.",
    },
    realWorldUse: "Search-as-you-type. Auto-save drafts. Resize event handlers. Any case where you want to react to a value only after it has stabilized.",
    estimatedTime: "2 min",
    interviewFrequency: "High",
    tags: ["custom-hooks", "debounce"],
    related: ["R025", "R026", "R007"],
  },

  // ─── Context & Prop Drilling ──────────────────────────────────────────────
  {
    id: "R029",
    file: "react",
    tier: "surface",
    topic: "Context & Prop Drilling",
    question: "What is prop drilling and when does it become a problem?",
    quickAnswer:
      "Passing data through intermediate components that don't use it — just to reach a deeply nested consumer. Problem when the chain is long enough that adding/renaming a prop requires touching many unrelated files.",
    answer:
      "Prop drilling is passing data through intermediate components that don't use it — just to get it to a deeply nested component that does. It becomes a problem when the chain is long enough that: adding or renaming a prop requires touching many files; intermediate components accumulate props they don't care about; and refactoring the component tree requires updating every layer. Shallow drilling (1-2 levels) is usually fine and keeps data flow explicit. Beyond that, Context or a state management library avoids the boilerplate.",
    example: `// Prop drilling — user passed through Layout and Sidebar just to reach Avatar
function App() {
  const user = { name: 'Alice' };
  return <Layout user={user} />;
}
function Layout({ user }) {
  return <Sidebar user={user} />; // Layout doesn't use user
}
function Sidebar({ user }) {
  return <Avatar user={user} />;  // Sidebar doesn't use user
}
function Avatar({ user }) {
  return <img src={user.avatar} alt={user.name} />; // finally used here
}

// Fix: Context — Avatar reads directly
const UserContext = createContext(null);
function App() {
  return <UserContext.Provider value={{ name: 'Alice' }}><Layout /></UserContext.Provider>;
}
function Avatar() {
  const user = useContext(UserContext); // no prop needed
  return <img src={user.avatar} alt={user.name} />;
}`,
    output: "// (component tree — no console output)",
    explanation:
      "1-2 levels of drilling is explicit and traceable — often preferred. Beyond that, intermediate components become bloated with props they forward but don't use, making the code brittle to refactoring. Context eliminates the forwarding chain.",
    pitfall:
      "Using Context for everything to avoid any prop drilling. Props are explicit and traceable — Context is implicit. For data used by 2-3 components in a shallow tree, props are better. Context shines for broadly-needed, slowly-changing data (auth, theme, locale).",
    interviewerExpectation: {
      junior: "Can identify prop drilling. Knows Context as the fix.",
      mid: "Explains the 1-2 level heuristic, distinguishes when props are better vs Context, knows composition as an alternative.",
      senior: "Discusses component composition (passing children/slots to avoid drilling entirely), Zustand for high-frequency updates, and `useContextSelector` patterns for granular subscriptions.",
    },
    realWorldUse: "Auth user data needed in nav, profile, settings pages. Theme tokens needed throughout a design system. Any deeply nested component needing app-level data.",
    estimatedTime: "30 sec",
    interviewFrequency: "High",
    tags: ["prop-drilling", "context"],
    followUp: ["R030"],
    related: ["R019", "R030", "R031", "R032"],
  },
  {
    id: "R030",
    file: "react",
    tier: "midground",
    topic: "Context & Prop Drilling",
    question: "How does React Context work?",
    quickAnswer:
      "`createContext` + `Provider` + `useContext`. Any component in the subtree reads the value without props. When Provider's `value` changes (by reference), all consumers re-render.",
    answer:
      "`createContext` creates a context object with a `Provider` component. Wrap any subtree with `<MyContext.Provider value={...}>` and any component inside that subtree can call `useContext(MyContext)` to read the value — no prop passing required. When the Provider's `value` prop changes, React re-renders all consumers of that context. The value comparison is referential — `Object.is` — so an inline object literal as value will cause all consumers to re-render on every parent render, even if the data didn't logically change.",
    example: `const ThemeContext = createContext('light'); // default value

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  // useMemo: stable reference — only changes when theme changes

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemedButton() {
  const { theme, setTheme } = useContext(ThemeContext);
  return (
    <button
      style={{ background: theme === 'dark' ? '#333' : '#fff' }}
      onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
    >
      Toggle
    </button>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "The default value passed to `createContext` is used when no Provider is found above in the tree — useful for testing components in isolation. `useMemo` on the context value prevents all consumers from re-rendering every time `ThemeProvider`'s parent re-renders (only re-renders when `theme` actually changes).",
    pitfall:
      "Passing an inline object as the context value: `<MyContext.Provider value={{ user, setUser }}>`. New object reference on every render → all consumers re-render on every render of the Provider's parent. Always memoize the value.",
    interviewerExpectation: {
      junior: "Can use createContext, Provider, useContext. Knows what each does.",
      mid: "Explains the referential comparison triggering re-renders, knows to memoize the value, knows the default value fallback.",
      senior: "Discusses context splitting (separate contexts for data vs setters), `useReducer` + context as a Redux alternative, and the upcoming React `use()` as a more flexible context reading API.",
    },
    realWorldUse: "Auth context (current user, login/logout functions). Theme context. I18n locale context. Any application-wide data that many components need.",
    estimatedTime: "1 min",
    interviewFrequency: "Very High",
    tags: ["context", "provider"],
    followUp: ["R031"],
    related: ["R029", "R031", "R032"],
  },
  {
    id: "R031",
    file: "react",
    tier: "midground",
    topic: "Context & Prop Drilling",
    question: "When does Context cause unnecessary re-renders and how do you fix it?",
    quickAnswer:
      "All consumers re-render when Provider's `value` changes — React doesn't diff context object properties. Fix: memoize the value, split into multiple contexts, or use an external store with selector support.",
    answer:
      "Every consumer of a Context re-renders when the Provider's `value` changes — React doesn't do property-level diffing on the context value. Common cause: `<Provider value={{ user, setUser }}>` — a new object literal every render triggers all consumers. Fix: memoize the value with `useMemo`, or split into two contexts (one for rarely-changing data, one for setters). Another option: colocate context usage so fewer components consume it. The nuclear option: use `useSyncExternalStore` or a library with selector support so components only re-render when the specific slice they read changes.",
    example: `// Problem: inline value object — all consumers re-render every render
function Provider({ children }) {
  const [user, setUser] = useState(null);
  return (
    <UserContext.Provider value={{ user, setUser }}> {/* new object every render */}
      {children}
    </UserContext.Provider>
  );
}

// Fix 1: memoize value
function Provider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({ user, setUser }), [user]);
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// Fix 2: split contexts — setters never change, don't cause re-renders
const UserDataContext = createContext(null);
const UserActionsContext = createContext(null);
function Provider({ children }) {
  const [user, setUser] = useState(null);
  return (
    <UserActionsContext.Provider value={setUser}>
      <UserDataContext.Provider value={user}>
        {children}
      </UserDataContext.Provider>
    </UserActionsContext.Provider>
  );
}`,
    output: "// (render behavior — no console output)",
    explanation:
      "Splitting contexts is elegant: `setUser` never changes between renders (stable function reference from `useState`), so `UserActionsContext` consumers never re-render due to context changes. Only `UserDataContext` consumers re-render when `user` changes — which is exactly what you want.",
    pitfall:
      "Using Context for frequently-updating values (mouse position, scroll position, real-time data). Every consumer re-renders on every update. For high-frequency data, use an external store with selector support (Zustand, Jotai).",
    interviewerExpectation: {
      junior: "Knows Context causes re-renders. May not know why.",
      mid: "Identifies the inline object problem, knows `useMemo` fix and context splitting pattern.",
      senior: "Implements context splitting, discusses `useSyncExternalStore` as the low-level primitive, `useContextSelector` (unofficial but widely used), and when to abandon Context for an external store.",
    },
    realWorldUse: "Auth context with stable setters vs user data. Theme (theme value vs setTheme function). Any context where read-heavy and write-heavy consumers benefit from isolation.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["context", "performance"],
    related: ["R029", "R030", "R032"],
  },
  {
    id: "R032",
    file: "react",
    tier: "bedrock",
    topic: "Context & Prop Drilling",
    question: "Context vs an external store like Zustand — what problem does each solve that the other doesn't?",
    quickAnswer:
      "Context: built-in, zero-dep, great for low-frequency data (theme, auth). No selector-level granularity — all consumers re-render on any change. Zustand: pub-sub, selector support, one re-render per subscribed slice. Exists outside React tree. Complementary, not mutually exclusive.",
    answer:
      "Context is built-in, zero-dependency, and great for low-frequency updates: theme, locale, auth user. Its weakness is that every consumer re-renders on any change, with no selector-level granularity. An external store like Zustand uses a publish-subscribe model: components subscribe to slices of state and only re-render when their slice changes. This makes it efficient for high-frequency updates across many components — a game loop, live data, shopping cart shared across many widgets. Zustand also exists outside the React tree, so it can be read and written from non-component code. Context is colocated with your component tree; Zustand is global. They're not mutually exclusive — use Context for stable config, external store for dynamic shared data.",
    example: `// Context — theme (low frequency, all consumers update together)
const ThemeContext = createContext('light');

// Zustand — shopping cart (high frequency, selective re-renders)
const useCartStore = create(set => ({
  items: [],
  total: 0,
  addItem: item => set(state => ({
    items: [...state.items, item],
    total: state.total + item.price,
  })),
}));

// Component only subscribes to total — doesn't re-render on items change
function CartTotal() {
  const total = useCartStore(state => state.total); // selector
  return <div>Total: {total}</div>;
}`,
    output: "// (store behavior — no console output)",
    explanation:
      "`CartTotal` uses a selector `state => state.total` — Zustand only re-renders this component when `total` changes. If `items` changes but `total` stays the same, `CartTotal` skips. Context has no equivalent — all consumers re-render when any part of the value changes.",
    pitfall:
      "Replacing Context entirely with Zustand. Context is better for tree-scoped data (each page having its own auth scope, for example). Zustand is global — you can't easily have multiple independent instances like you can with multiple Context providers.",
    interviewerExpectation: {
      junior: "Knows both can share state globally. May not know which to choose.",
      mid: "Explains selector-based re-renders in Zustand, Context's all-or-nothing re-render, and picks appropriately for given use cases.",
      senior: "Discusses Jotai/Recoil as atom-based alternatives, `useSyncExternalStore` as the low-level API Zustand uses internally, and when to layer Context + Zustand (theme in Context, user-specific data in Zustand).",
    },
    realWorldUse: "Context: theme, locale, feature flags, user preferences. Zustand: shopping cart, notifications, real-time data feeds, form state in large apps.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["context", "state-management", "zustand"],
    related: ["R029", "R030", "R031"],
  },

  // ─── React 18+ Features ───────────────────────────────────────────────────
  {
    id: "R033",
    file: "react",
    tier: "surface",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "What is Concurrent Mode in React 18?",
    quickAnswer:
      "Set of capabilities letting React interrupt in-progress renders to handle higher-priority updates. Enabled via `createRoot`. Features are opt-in (`startTransition`, `Suspense`). UI stays responsive under load.",
    answer:
      "Concurrent Mode is a set of capabilities that let React work on multiple renders simultaneously, interrupt in-progress renders, and prioritize urgent updates over non-urgent ones. In practice it means: React can start rendering an update, get interrupted by a higher-priority update (e.g., a user typing), handle the urgent update first, and resume the lower-priority work. The UI stays responsive under load. Concurrent features are opt-in at the feature level (`startTransition`, `Suspense`) — switching to `createRoot` (required in React 18) enables the concurrent renderer, but behavior is backward-compatible unless you use concurrent APIs.",
    example: `// React 17: ReactDOM.render (synchronous, blocking)
ReactDOM.render(<App />, document.getElementById('root'));

// React 18: createRoot (concurrent renderer)
import { createRoot } from 'react-dom/client';
createRoot(document.getElementById('root')).render(<App />);

// Now you can use concurrent features:
function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  function handleSearch(q) {
    setQuery(q);                       // urgent — user sees immediately
    startTransition(() => {
      setResults(filterData(data, q)); // low priority — can be interrupted
    });
  }

  return (
    <>
      <input value={query} onChange={e => handleSearch(e.target.value)} />
      <Results items={results} />
    </>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "`createRoot` opts the entire app into the concurrent renderer. The API is backward-compatible — existing code works unchanged. Concurrent features like `startTransition` and `Suspense` only activate when explicitly used. The scheduler can now interrupt the expensive `filterData` render if the user types again.",
    pitfall:
      "Assuming `createRoot` alone makes everything concurrent. It enables the concurrent renderer, but renders are still synchronous unless you use `startTransition` or `Suspense`. `createRoot` is a prerequisite, not sufficient on its own.",
    interviewerExpectation: {
      junior: "Knows React 18 is concurrent. Knows to use `createRoot`.",
      mid: "Explains interruptible rendering, opt-in via `createRoot`, features are still explicit (`startTransition`, `Suspense`).",
      senior: "Discusses the fiber scheduler's lane system for priority, how concurrent mode enables streaming SSR and Server Components, and the render-phase purity requirement (renders may re-run on interrupt).",
    },
    realWorldUse: "All new React 18 apps should use `createRoot`. Needed to unlock `startTransition`, Suspense streaming, and Server Components.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["concurrent-mode", "react-18"],
    followUp: ["R035", "R016"],
    related: ["R016", "R034", "R035", "R036"],
  },
  {
    id: "R034",
    file: "react",
    tier: "surface",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "What does Suspense do?",
    quickAnswer:
      "Declarative loading state: wrap a subtree in `<Suspense fallback={<Spinner />}>`. If any child throws a Promise, React shows the fallback until it resolves. Decouples 'what shows while loading' from 'how data loads'.",
    answer:
      "Suspense lets you declaratively specify a loading state for any part of your component tree. Wrap a subtree in `<Suspense fallback={<Spinner />}>` and if any child throws a Promise (which is what data-fetching libraries integrated with Suspense do), React catches it, shows the fallback, and retries rendering the child when the Promise resolves. It decouples \"what to show while loading\" from \"how data is loaded\", moving loading state up to the layout level. In React 18 it also works with `lazy()` for code-splitting and with `startTransition` for deferred rendering.",
    example: `// Code splitting with lazy + Suspense
const HeavyChart = React.lazy(() => import('./HeavyChart'));

function Dashboard() {
  return (
    <Suspense fallback={<div>Loading chart...</div>}>
      <HeavyChart />
    </Suspense>
  );
}

// Data fetching (with a Suspense-compatible library like SWR or React Query)
function UserProfile({ id }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <UserData id={id} />  {/* throws Promise internally until data ready */}
    </Suspense>
  );
}

// Nested Suspense — granular loading states
function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Header />
      <Suspense fallback={<ContentSkeleton />}>
        <MainContent />
      </Suspense>
    </Suspense>
  );
}`,
    output: "// (async — requires browser/network)",
    explanation:
      "Suspense works by catching Promise throws from children (the 'suspend' mechanism). The nearest `Suspense` boundary catches it, shows the fallback, and re-renders the child when the Promise resolves. Nested boundaries give fine-grained control — the outer boundary covers the whole page; the inner one covers just the content area.",
    pitfall:
      "Using Suspense with plain `fetch` in `useEffect`. That doesn't suspend — the component renders with `null` data, then re-renders after the effect fires. Suspense requires Suspense-compatible data fetching (React Query, SWR with suspense mode, `React.lazy`, or `use()` in React 19).",
    interviewerExpectation: {
      junior: "Knows Suspense shows a fallback while loading. Can use it with `lazy()`.",
      mid: "Explains the Promise-throw mechanism, nested boundaries, knows which patterns trigger suspension.",
      senior: "Discusses streaming SSR with Suspense (HTML sent in chunks as data resolves), `use()` in React 19, and Suspense's role in React Server Components.",
    },
    realWorldUse: "Code splitting routes with `React.lazy`. Skeleton screens while data loads. Streaming SSR for improved TTFB. Progressive page hydration.",
    estimatedTime: "1 min",
    interviewFrequency: "High",
    tags: ["suspense", "loading"],
    related: ["R033", "R035", "R038"],
  },
  {
    id: "R035",
    file: "react",
    tier: "midground",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "What does `useTransition` do and when would you use it?",
    quickAnswer:
      "Returns `[isPending, startTransition]`. Updates wrapped in `startTransition` are low-priority — React can interrupt them for urgent work. `isPending` is true while the transition renders. Use for expensive non-urgent renders: filtering lists, route transitions.",
    answer:
      "`useTransition` returns `[isPending, startTransition]`. Wrapping a state update in `startTransition` marks it as non-urgent — React can interrupt and defer that render if a higher-priority update comes in. The UI stays responsive while the transition renders in the background. `isPending` is `true` while the transition is in progress, so you can show a loading indicator without replacing the current UI with a spinner. Use it for: filtering a large list, navigating between routes, re-sorting a table — anything where the update can be slow but you don't want to block user input.",
    example: `function FilterableList({ items }) {
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState(items);
  const [isPending, startTransition] = useTransition();

  function handleChange(e) {
    const q = e.target.value;
    setQuery(q);             // urgent — input updates immediately
    startTransition(() => {
      setFiltered(           // low priority — can be interrupted
        items.filter(item => item.name.includes(q))
      );
    });
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <span>Filtering...</span>}
      <List items={filtered} style={{ opacity: isPending ? 0.6 : 1 }} />
    </>
  );
}`,
    output: "// (interactive — requires browser)",
    explanation:
      "`setQuery` is urgent — the input updates immediately, giving instant feedback. `setFiltered` inside `startTransition` is low-priority — if the user types another character before the filter completes, React interrupts the old filter render and starts a fresh one with the new query. `isPending` dims the list while filtering, signaling stale content without hiding it.",
    pitfall:
      "Using `startTransition` for truly urgent updates (user login, error handling). Transitions can be interrupted and delayed — use them only for updates where showing stale UI briefly is acceptable.",
    interviewerExpectation: {
      junior: "Has heard of `startTransition`. May not know `useTransition`'s `isPending`.",
      mid: "Explains urgent vs non-urgent split, `isPending` for loading indication, correct use cases.",
      senior: "Discusses how `startTransition` interacts with Suspense (deferred rendering while transition is pending shows old content), `useDeferredValue` as an alternative, and the lane priority model.",
    },
    realWorldUse: "Search-as-you-type with large datasets. Route navigation (keep current page visible during transition). Tab switching with expensive tab content.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["use-transition", "concurrent-mode"],
    followUp: ["R036"],
    related: ["R033", "R034", "R036"],
  },
  {
    id: "R036",
    file: "react",
    tier: "midground",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "How does `startTransition` differ from `setTimeout` for deferring a render?",
    quickAnswer:
      "`setTimeout` delays then runs urgently — still blocks if expensive. `startTransition` marks the render as interruptible low-priority work inside React's scheduler. User input can interrupt it mid-render. `setTimeout` defers blocking; `startTransition` prevents blocking.",
    answer:
      "`setTimeout` defers work outside the React render cycle — it schedules a macrotask, which runs after painting. The problem: React still treats the update inside `setTimeout` as urgent when it eventually runs, and the deferred render can still block the UI if it's expensive. `startTransition` works inside the React scheduler: it marks the update as interruptible low-priority work. React can yield mid-render if a higher-priority update (like a keypress) arrives, handle that first, then resume. `setTimeout` just delays the blocking; `startTransition` makes the render non-blocking.",
    example: `// setTimeout — defers but still blocks when it runs
function handleSearch(q) {
  setQuery(q); // immediate
  setTimeout(() => {
    setResults(expensiveFilter(data, q)); // runs urgently after 0ms delay
    // If filter takes 200ms, main thread blocks for 200ms
  }, 0);
}

// startTransition — marks as interruptible
function handleSearch(q) {
  setQuery(q); // immediate, urgent
  startTransition(() => {
    setResults(expensiveFilter(data, q));
    // React can pause this mid-filter if user types again
    // Restarts with new query — no 200ms block
  });
}

// Key difference: type fast while filtering
// setTimeout: keystrokes queue up, input feels sluggish
// startTransition: input stays responsive, stale results dimmed`,
    output: "// (interactive — requires browser to observe difference)",
    explanation:
      "`setTimeout(..., 0)` is a macrotask — runs after the current task and painting. But when it runs, `setResults` is treated as a normal urgent update. If `expensiveFilter` is synchronous and slow, it blocks the main thread for its full duration. `startTransition` integrates with the fiber scheduler — React processes the update in small chunks, yielding between them.",
    pitfall:
      "Expecting `startTransition` to make synchronous work async. It doesn't — synchronous work still runs. It makes the render interruptible by React's scheduler, but JavaScript's single-threaded execution still applies within a single chunk of work.",
    interviewerExpectation: {
      junior: "Knows both defer work. May not know the 'still blocks' gotcha with setTimeout.",
      mid: "Explains the macrotask vs scheduler difference, why timeout still blocks, how startTransition enables interruption.",
      senior: "Discusses React scheduler's cooperative multitasking (yields every 5ms by default), how `useDeferredValue` differs from `startTransition`, and where Web Workers are needed for truly parallel JS.",
    },
    realWorldUse: "Any expensive synchronous render that should yield to user input. Search filtering, chart re-rendering, route content rendering.",
    estimatedTime: "1 min",
    interviewFrequency: "Medium",
    tags: ["start-transition", "concurrent-mode"],
    related: ["R033", "R035", "R037"],
  },
  {
    id: "R037",
    file: "react",
    tier: "bedrock",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "What is \"tearing\" in concurrent React, and how does `useSyncExternalStore` prevent it?",
    quickAnswer:
      "Tearing: interruptible render reads an external store at multiple points; store mutates between reads → different parts of the UI show different values. `useSyncExternalStore` forces synchronous rendering when the store changes — preventing interleaved reads.",
    answer:
      "Tearing happens when React reads from an external store at multiple points during a single interruptible render pass, and the store changes between those reads. The result: different parts of the same rendered UI show different values from the store — a visually inconsistent frame. This can't happen with React state (React owns it and freezes it for the render) but can happen with any mutable external store you read via ref or subscribe to manually. `useSyncExternalStore` solves it by telling React to always render the tree synchronously (not concurrently) when the store changes — preventing the interleaved reads. You pass it a subscribe function and a snapshot function; React ensures the snapshot stays consistent across the entire render.",
    example: `// useSyncExternalStore API
function useStore(selector) {
  return useSyncExternalStore(
    store.subscribe,     // called when store changes
    () => selector(store.getState()),   // snapshot for client
    () => selector(initialState),       // snapshot for SSR
  );
}

// Components using the store — no tearing
function CartCount() {
  const count = useStore(state => state.cart.length);
  return <span>{count}</span>;
}

function CartTotal() {
  const total = useStore(state => state.cart.reduce((s, i) => s + i.price, 0));
  return <span>{total}</span>;
}
// Both always see the same snapshot of cart — no inconsistency`,
    output: "// (store subscription behavior — no console output)",
    explanation:
      "Without `useSyncExternalStore`, if the store updates mid-render: `CartCount` reads count=3, then the store mutates (item removed), then `CartTotal` reads a different cart. The UI shows count=3 but total for 2 items — torn. `useSyncExternalStore` detects the store change and forces a synchronous re-render from scratch with the new snapshot, ensuring all reads see the same state.",
    pitfall:
      "Reading from a mutable external store via a ref (`storeRef.current`) in a concurrent app. This is the exact pattern that causes tearing. Even if it worked in React 17, concurrent mode makes it unsafe. Always use `useSyncExternalStore` for external store integration.",
    interviewerExpectation: {
      junior: "Hasn't encountered tearing. May not know useSyncExternalStore.",
      mid: "Can describe the tearing scenario, knows `useSyncExternalStore` as the fix, knows the three arguments.",
      senior: "Explains why React state can't tear (frozen per render), how Zustand uses `useSyncExternalStore` internally, the SSR snapshot parameter, and the trade-off (forced sync render = slightly less concurrent performance).",
    },
    realWorldUse: "Zustand, Redux, and all serious state managers use `useSyncExternalStore` internally. If you're building a custom store for React, this is the required integration API.",
    estimatedTime: "2 min",
    interviewFrequency: "Low",
    tags: ["use-sync-external-store", "concurrent-mode", "tearing"],
    related: ["R033", "R035", "R036", "R032"],
  },
  {
    id: "R038",
    file: "react",
    tier: "bedrock",
    topic: "React 18+ Features (Concurrent, Suspense)",
    question: "React 18 introduced `use()`. What is it and how does it differ from `await` in a Server Component?",
    quickAnswer:
      "`use(promise)` suspends a Client Component until the Promise resolves — integrates with Suspense. Can be called conditionally (unlike regular Hooks). Server Components use `await` directly — they're async functions on the server. `use()` is the client-side suspend mechanism.",
    answer:
      "`use(promise)` is a new Hook that lets you read a Promise's value inside a Client Component — it suspends the component (throws the Promise) until it resolves, integrating with Suspense. Unlike `await`, it can be called conditionally (inside `if` blocks) because it's not subject to the linear Hook ordering rules. In a Server Component, `await` works at the component level because Server Components are async functions — they render on the server and can truly await data. `use()` is the client-side equivalent: it doesn't `await`, it suspends — handing control back to React until the Promise settles, then resuming the render.",
    example: `// Server Component — async function, uses await
async function UserProfile({ id }) {
  const user = await fetchUser(id); // real await, blocks on server
  return <div>{user.name}</div>;
}

// Client Component — uses use() to suspend
'use client';
function UserCard({ userPromise }) {
  const user = use(userPromise); // suspends until promise resolves
  return <div>{user.name}</div>;
}

function Page({ id }) {
  const userPromise = fetchUser(id); // initiated on server, passed down
  return (
    <Suspense fallback={<Skeleton />}>
      <UserCard userPromise={userPromise} />
    </Suspense>
  );
}

// use() can be conditional — valid:
function Component({ condition, promise }) {
  if (condition) {
    const data = use(promise); // OK — not subject to Hook ordering rules
    return <div>{data}</div>;
  }
  return null;
}`,
    output: "// (async — requires server/network)",
    explanation:
      "Server Components truly `await` — they're async functions executing on the server, so awaiting is just normal JavaScript. Client Components can't be async functions (they run in the browser where Promises need a different model). `use()` is React's mechanism for the client side: it throws the Promise, the nearest Suspense boundary catches it, and React retries the component when it resolves.",
    pitfall:
      "Thinking `use()` makes Client Components async. It doesn't — the component function is still synchronous. `use()` causes a suspend (throw), which React handles. The component re-runs from the top when resumed — `use()` returns the resolved value on the second run.",
    interviewerExpectation: {
      junior: "May not know `use()` exists. Knows Server Components can await.",
      mid: "Explains the suspend mechanism, Suspense integration, conditional use advantage over other Hooks.",
      senior: "Discusses passing Promises from Server to Client Components (the intended pattern), `use()` with Context as an alternative to `useContext`, and the implications for data waterfalling.",
    },
    realWorldUse: "React Server Components pattern: server initiates fetch, passes Promise to Client Component, which suspends via `use()` until data arrives. Enables streaming without waterfall.",
    estimatedTime: "2 min",
    interviewFrequency: "Low",
    tags: ["use-hook", "suspense", "react-18"],
    related: ["R033", "R034", "R035"],
  },
];
